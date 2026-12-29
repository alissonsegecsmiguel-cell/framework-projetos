import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { executar } from '../lib/comandos.mjs';
import { abrirCSV, salvarCSV, escreverCSV, lerCSV, colunas } from '../lib/csv.mjs';
import { dentro, hash, listar, nomeSeguro, dataLocal, linhasJSON } from '../lib/arquivos.mjs';
import { git, refeita, codigo, textoOuCodigo, fotografia, diferencas } from '../lib/git.mjs';
import { mediana, primeira, relatorio } from '../lib/relatorio.mjs';
import { dia, hora, gravar, jsonl, g, commit, projeto, fixture, humano, resposta, claudeFile, job, uso, rollout, iniciar, fechar, hashes } from './apoio.mjs';
import { claude, codex, ultimaPergunta } from '../lib/registros.mjs';

for (const saidas of [[3, 3, 619], [3, 619, 3]]) {
  test(`Claude conserva a maior saída por resposta na ordem ${saidas.join(', ')}`, async t => {
    const f = await fixture(t);
    const rows = saidas.map((saida, i) => {
      const r = resposta('mesma-resposta', i + 1);
      r.message.usage.output_tokens = saida;
      return r;
    });
    await jsonl(claudeFile(f), [humano(), ...rows]);
    const c = await claude(f.ch, { sessoes: ['sessao-a'], inicio: hora(0), fim: hora(20) }, false);
    assert.equal(c.saida, 619); assert.equal(c.novos, 12); assert.equal(c.reaproveitados, 3);
  });
}

test('Claude combina máximos de campos em linhas, arquivos e sessões diferentes antes de somar', async t => {
  const f = await fixture(t);
  const r = (seconds, campos) => {
    const row = resposta('compartilhada', seconds);
    Object.assign(row.message.usage, campos);
    return row;
  };
  await jsonl(claudeFile(f), [humano(), r(1, { input_tokens: 30, cache_creation_input_tokens: 2, cache_read_input_tokens: 3, output_tokens: 3 })]);
  await jsonl(claudeFile(f, 'sessao-b'), [r(2, { input_tokens: 10, cache_creation_input_tokens: 20, cache_read_input_tokens: 7, output_tokens: 3 })]);
  await jsonl(path.join(f.ch, 'projects/pasta-ficticia/sessao-a/subagents/agent-ficticio.jsonl'), [r(3, { input_tokens: 15, cache_creation_input_tokens: 5, cache_read_input_tokens: 70, output_tokens: 619 }), resposta('outra-resposta', 4, 1)]);
  const antes = await hashes(f.ch);
  const c = await claude(f.ch, { sessoes: ['sessao-a', 'sessao-b'], inicio: hora(0), fim: hora(20) }, false);
  assert.equal(c.novos, 53); assert.equal(c.reaproveitados, 73); assert.equal(c.saida, 623);
  assert.deepEqual(await hashes(f.ch), antes);
});

test('Claude ignora máximos anteriores e posteriores à janela da tarefa', async t => {
  const f = await fixture(t);
  const maior = seconds => {
    const row = resposta('mesma-resposta', seconds);
    row.message.usage = { input_tokens: 9999, cache_creation_input_tokens: 9999, cache_read_input_tokens: 9999, output_tokens: 9999 };
    return row;
  };
  await jsonl(claudeFile(f), [humano(), maior(-1), resposta('mesma-resposta', 5), maior(21)]);
  const c = await claude(f.ch, { sessoes: ['sessao-a'], inicio: hora(0), fim: hora(20) }, false);
  assert.equal(c.novos, 12); assert.equal(c.reaproveitados, 3); assert.equal(c.saida, 4);
});

test('seleção de linhas evita JSON.parse de conteúdo irrelevante e mantém as somas', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5), { type: 'user', origin: { kind: 'tool' } }, { type: 'assistant', message: { content: 'Sem consumo.' } }, { type: 'ignorado', texto: 'conteúdo fictício' }]);
  const { j } = await job(f);
  await rollout(f, [uso(), { type: 'event_msg', payload: { type: 'token_count', total: 999999 } }, { type: 'ignorado' }]);
  const antes = { ch: await hashes(f.ch), cx: await hashes(f.cx) };
  const parse = JSON.parse, lidas = [];
  const mock = t.mock.method(JSON, 'parse', (s, ...args) => { lidas.push(s); return parse(s, ...args); });
  const tarefa = { projeto: f.p, sessoes: ['sessao-a'], inicio: hora(0), fim: hora(20) };
  assert.equal(await ultimaPergunta(f.ch, 'sessao-a', hora(10)), hora(0));
  const c = await claude(f.ch, tarefa, false), x = await codex(f.cx, tarefa, [j], false);
  mock.mock.restore();
  assert.equal(lidas.length, 4);
  assert.equal(c.novos, 12); assert.equal(c.reaproveitados, 3); assert.equal(c.saida, 4);
  assert.equal(x.novos, 60); assert.equal(x.reaproveitados, 40); assert.equal(x.saida, 20);
  assert.deepEqual({ ch: await hashes(f.ch), cx: await hashes(f.cx) }, antes);
});

test('mtime antigo pula arquivos Claude e Codex; limite da folga de um minuto é incluído', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  const velho = path.join(f.ch, 'projects/pasta-ficticia/sessao-a/subagents/agent-antigo.jsonl');
  const perto = path.join(f.ch, 'projects/pasta-ficticia/sessao-a/subagents/agent-perto.jsonl');
  await jsonl(velho, [resposta('antiga', 5, 999)]);
  await jsonl(perto, [resposta('perto', 5)]);
  await fs.utimes(velho, new Date(hora(-61)), new Date(hora(-61)));
  await fs.utimes(perto, new Date(hora(-60)), new Date(hora(-60)));
  let callbacks = 0;
  assert.equal(await linhasJSON(velho, () => callbacks++, { desde: hora(0) }), false);
  assert.equal(callbacks, 0);
  const { j } = await job(f); await rollout(f);
  const oldRollout = await rollout(f, [uso('antiga', 5, 'thread-antiga')], { id: 'thread-antiga' });
  await fs.utimes(oldRollout, new Date(hora(-61)), new Date(hora(-61)));
  const tarefa = { projeto: f.p, sessoes: ['sessao-a'], inicio: hora(0), fim: hora(20) };
  const parse = JSON.parse;
  const mock = t.mock.method(JSON, 'parse', (s, ...args) => {
    assert.ok(!s.includes('antiga'), 'Arquivo anterior à folga não deve ser interpretado.');
    return parse(s, ...args);
  });
  const c = await claude(f.ch, tarefa, false), x = await codex(f.cx, tarefa, [j], false);
  mock.mock.restore();
  assert.equal(c.novos, 24); assert.equal(x.novos, 60); assert.equal(x.rodadas, 1);
  const anterior = await rollout(f, [uso('anterior', -120)]);
  await fs.utimes(anterior, new Date(hora(-61)), new Date(hora(-61)));
  const semConsumo = await codex(f.cx, tarefa, [j], false);
  assert.equal(semConsumo.novos, 0); assert.equal(semConsumo.rodadas, 1);
});

test('busca da última pergunta preserva pergunta antiga, pois ainda não há início de janela', async t => {
  const f = await fixture(t), file = claudeFile(f);
  await fs.utimes(file, new Date(hora(-600)), new Date(hora(-600)));
  assert.equal(await ultimaPergunta(f.ch, 'sessao-a', hora(600)), hora(0));
  await iniciar(f); assert.equal((await f.state()).tarefas[0].inicio, hora(0));
});

test('fluxo: duplicatas, janela inclusiva, subagente, falha, revisão e registros intactos', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), { ...humano(9), origin: { kind: 'tool' } }, resposta('fora-antes', -1), resposta('a', 0), resposta('a', 1), resposta('b', 20), resposta('fora-depois', 21)], '{incompleta');
  await jsonl(path.join(f.ch, 'projects/pasta-ficticia/sessao-a/subagents/nivel/agent-ficticio.jsonl'), [resposta('sub', 5)]);
  await job(f, { status: 'failed' });
  await job(f, { id: 'revisao', jobClass: 'review', threadId: 'thread-b' });
  await rollout(f, [uso(), uso(), uso('fora', 21), { type: 'event_msg', timestamp: hora(3), payload: { type: 'token_count', total_tokens: 999999 } }]);
  await rollout(f, [uso('revisao', 5, 'thread-b')], { id: 'thread-b' });
  await rollout(f, [uso()], { archive: true });
  const antes = { claude: await hashes(f.ch), codex: await hashes(f.cx) };
  await iniciar(f);
  assert.equal((await f.state()).tarefas[0].inicio, hora(0));
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 2;\n');
  await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.claude_novos, '36'); assert.equal(r.claude_reaproveitados, '9'); assert.equal(r.claude_saida, '12');
  assert.equal(r.codex_novos, '120'); assert.equal(r.codex_reaproveitados, '80'); assert.equal(r.codex_saida, '40');
  assert.equal(r.rodadas_codex, '1'); assert.equal(r.tempo_min, '0'); assert.equal(r.linhas, '1'); assert.equal(r.tamanho, 'pequena'); assert.equal(r.commit, ''); assert.equal(r.correcoes, '');
  assert.ok(!JSON.stringify(r).includes('TEXTO FICTÍCIO'));
  assert.deepEqual({ claude: await hashes(f.ch), codex: await hashes(f.cx) }, antes);
});

test('resposta Claude repetida em sessões da tarefa conta uma vez e comprova consumo nas duas', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('compartilhada', 5)]);
  await jsonl(claudeFile(f, 'sessao-b'), [resposta('compartilhada', 5)]);
  await iniciar(f); await f.run(['fechar', '--projeto', f.p], 20, 'sessao-b');
  assert.equal((await f.rows())[0].claude_novos, '12');
});

test('rollout ausente, pasta ausente, ausência legítima e Claude sem consumo distinguem vazio de zero', async t => {
  const f = await fixture(t);
  await job(f); await iniciar(f); await fechar(f);
  let r = (await f.rows())[0];
  assert.equal(r.claude_novos, ''); assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '1');
  await fs.rm(path.join(f.ch, 'plugins/data/codex-openai-codex/state'), { recursive: true });
  // Outro estado não conhece o trabalho antigo: nenhum Codex é zero legítimo.
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-vazio');
  await iniciar(f); await fechar(f);
  r = (await f.rows())[1]; assert.equal(r.codex_novos, '0'); assert.equal(r.rodadas_codex, '0');
  await fs.rm(f.cx, { recursive: true });
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Sem pasta'], 30); await f.run(['fechar', '--projeto', f.p], 40);
  r = (await f.rows())[2]; assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '');
});

test('plugin sem job é desconhecido; job de outra conversa é ignorado; Codex direto soma sem rodada', async t => {
  const f = await fixture(t);
  await rollout(f); await iniciar(f); await fechar(f);
  let r = (await f.rows())[0]; assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, ''); assert.match(r.observacao, /sem trabalho correspondente/);
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-outro');
  await job(f, { sessionId: 'outra-sessao' }); await iniciar(f); await fechar(f);
  r = (await f.rows())[1]; assert.equal(r.codex_novos, '0'); assert.equal(r.rodadas_codex, '0');
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-direto');
  await rollout(f, [uso('direto', 4, 'thread-direto')], { id: 'thread-direto', originator: 'codex_cli_rs' });
  await iniciar(f); await fechar(f);
  r = (await f.rows())[2]; assert.equal(r.codex_novos, '60'); assert.equal(r.rodadas_codex, '0'); assert.match(r.observacao, /direto/);
});

test('Codex direto em duas tarefas sobrepostas é desconhecido', async t => {
  const f = await fixture(t);
  await rollout(f, [uso()], { originator: 'codex_cli_rs' });
  await iniciar(f); await f.run(['iniciar', '--projeto', f.p, '--nome', 'Segunda'], 11, 'sessao-b');
  await fechar(f);
  const [r] = await f.rows(); assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '0'); assert.match(r.observacao, /direto com tarefas sobrepostas/);
});

test('rollout na pasta-mãe sem vínculo fica desconhecido; pasta irmã não se confunde com projeto', async t => {
  const f = await fixture(t);
  await rollout(f, [uso()], { cwd: `${f.p}-2` });
  await iniciar(f); await fechar(f);
  assert.equal((await f.rows())[0].codex_novos, '0');
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-mae');
  await rollout(f, [uso()], { cwd: f.root });
  await iniciar(f); await fechar(f);
  let r = (await f.rows())[1]; assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '');
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-mae-direto');
  await rollout(f, [uso()], { cwd: f.root, originator: 'codex_cli_rs' });
  await iniciar(f); await fechar(f);
  r = (await f.rows())[2]; assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '0'); assert.match(r.observacao, /não permite atribuir/);
});

test('trabalhos apagados pelo plugin continuam conhecidos', async t => {
  const f = await fixture(t), { file } = await job(f);
  await rollout(f); await iniciar(f); await fs.rm(file); await fechar(f);
  assert.equal((await f.rows())[0].codex_novos, '60');
});

test('deduplica response_id entre rollouts; rodada cancelada conta; pasta não define sessão de subagente', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await jsonl(path.join(f.ch, 'projects/sessao-a/sessao-b/subagents/agent-outra.jsonl'), [resposta('outra', 5, 999)]);
  await job(f);
  await job(f, { id: 'cancelada', status: 'cancelled', threadId: 'thread-b' });
  await rollout(f, [uso()]);
  await rollout(f, [uso('resposta-a', 4, 'thread-b')], { id: 'thread-b' });
  await iniciar(f); await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.claude_novos, '12'); assert.equal(r.codex_novos, '60'); assert.equal(r.rodadas_codex, '2');
});

test('sessions ausente não é confundida com consumo zero mesmo havendo arquivo arquivado', async t => {
  const f = await fixture(t);
  await job(f); await rollout(f, [uso()], { archive: true });
  await fs.rm(path.join(f.cx, 'sessions'), { recursive: true });
  await iniciar(f); await fechar(f);
  const [r] = await f.rows(); assert.equal(r.codex_novos, ''); assert.equal(r.rodadas_codex, '');
});

test('arquivo acima de 30 MB é lido em fluxo, com linha inválida no final', async t => {
  const f = await fixture(t), file = claudeFile(f);
  await jsonl(file, [humano(), resposta('a', 5)]);
  const filler = JSON.stringify({ type: 'ignorado', texto: 'x'.repeat(512 * 1024) }) + '\n';
  const fd = await fs.open(file, 'a');
  try { for (let i = 0; i < 61; i++) await fd.write(filler); await fd.write('{incompleta'); } finally { await fd.close(); }
  const antes = hash(await fs.readFile(file));
  await iniciar(f); await fechar(f);
  assert.equal((await f.rows())[0].claude_novos, '12'); assert.equal(hash(await fs.readFile(file)), antes);
});
