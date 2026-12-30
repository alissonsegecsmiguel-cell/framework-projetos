import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { claude, codex } from '../lib/registros.mjs';
import { fixture, hora, jsonl, humano, resposta, claudeFile, job, uso, rollout, iniciar, fechar, hashes } from './apoio.mjs';

const tarefa = f => ({ projeto: f.p, sessoes: ['sessao-a'], inicio: hora(0), fim: hora(20) });
function respostaModelo(id, seconds, modelo) {
  const r = resposta(id, seconds);
  r.message.model = modelo;
  return r;
}
const contexto = (seconds, model, effort) => ({ type: 'turn_context', timestamp: hora(seconds), payload: { model, effort } });

test('Claude reúne modelos da janela, sessões e subagentes, em ordem estável e sem repetição', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [
    humano(), respostaModelo('antes', -1, 'claude-ficticio-fora'),
    respostaModelo('a', 0, 'claude-ficticio-z'), respostaModelo('a', 1, 'claude-ficticio-z'),
    { type: 'assistant', timestamp: hora(2), message: { model: 'claude-ficticio-b' } },
    { type: 'assistant', timestamp: hora(3), message: { model: '<synthetic>' } },
    { type: 'user', timestamp: hora(4), message: { model: 'claude-ficticio-usuario' } },
    respostaModelo('depois', 21, 'claude-ficticio-fora'),
  ]);
  await jsonl(claudeFile(f, 'sessao-b'), [respostaModelo('b', 20, ' claude-ficticio-a ')]);
  await jsonl(path.join(f.ch, 'projects/pasta-ficticia/sessao-a/subagents/nivel/agent-ficticio.jsonl'), [respostaModelo('sub', 5, 'claude-ficticio-c')]);
  await jsonl(claudeFile(f, 'outra-sessao'), [respostaModelo('outra', 5, 'claude-ficticio-outra-sessao')]);
  const antes = await hashes(f.ch), janela = { ...tarefa(f), sessoes: ['sessao-a', 'sessao-b'] };
  for (let i = 0; i < 2; i++) {
    const c = await claude(f.ch, janela, false);
    assert.equal(c.modelo, 'claude-ficticio-a+claude-ficticio-b+claude-ficticio-c+claude-ficticio-z');
    assert.equal(c.novos, 36); assert.equal(c.reaproveitados, 9); assert.equal(c.saida, 12);
    assert.equal(c.motivo, '');
  }
  assert.deepEqual(await hashes(f.ch), antes);
});

for (const modelo of [undefined, '', '  ', '<synthetic>', 42]) {
  test(`Claude sem modelo válido (${JSON.stringify(modelo)}) preserva tokens e avisa`, async t => {
    const f = await fixture(t);
    await jsonl(claudeFile(f), [humano(), respostaModelo('a', 5, modelo)]);
    const c = await claude(f.ch, tarefa(f), false);
    assert.equal(c.modelo, ''); assert.match(c.motivo, /Modelo Claude indisponível/);
    assert.equal(c.novos, 12); assert.equal(c.reaproveitados, 3); assert.equal(c.saida, 4);
  });
}

test('Claude resolve modelo em duplicata e avisa quando parte das respostas ainda está sem modelo', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 1), respostaModelo('a', 2, 'claude-ficticio-a')]);
  let c = await claude(f.ch, tarefa(f), false);
  assert.equal(c.modelo, 'claude-ficticio-a'); assert.equal(c.novos, 12); assert.equal(c.motivo, '');
  await jsonl(claudeFile(f), [humano(), respostaModelo('a', 1, 'claude-ficticio-a'), resposta('b', 2)]);
  c = await claude(f.ch, tarefa(f), false);
  assert.equal(c.modelo, 'claude-ficticio-a'); assert.equal(c.novos, 24); assert.match(c.motivo, /Modelo Claude ausente em parte/);
});

test('Codex associa contexto anterior à janela, trocas de modelo e esforço, ignorando turnos sem consumo', async t => {
  const f = await fixture(t), { j } = await job(f);
  await rollout(f, [
    contexto(-60, 'codex-ficticio-antigo', 'low'), uso('fora-antes', -50),
    contexto(-1, 'codex-ficticio-z', 'high'), uso('a', 0), uso('a', 1),
    contexto(2, 'codex-ficticio-a', 'medium'), uso('b', 3),
    contexto(4, 'codex-ficticio-z', 'high'), uso('c', 20),
    contexto(21, 'codex-ficticio-depois', 'low'), uso('fora-depois', 21),
  ]);
  // Um contexto sem consumo e outra conversa no mesmo projeto não entram.
  const { j: outro } = await job(f, { id: 'outro', threadId: 'thread-outra', sessionId: 'outra-sessao' });
  await rollout(f, [contexto(1, 'codex-ficticio-outra-conversa', 'low'), uso('outra', 3, 'thread-outra')], { id: 'thread-outra' });
  await rollout(f, [contexto(5, 'codex-ficticio-sem-consumo', 'low')], { id: 'thread-sem-consumo', originator: 'codex_cli_rs' });
  // A cópia arquivada sem contexto não apaga os modelos nem duplica tokens.
  await rollout(f, [uso('a', 0), uso('b', 3), uso('c', 20)], { archive: true });
  const antes = await hashes(f.cx);
  for (let i = 0; i < 2; i++) {
    const x = await codex(f.cx, tarefa(f), [j, outro], false);
    assert.equal(x.modelo, 'codex-ficticio-a+codex-ficticio-z'); assert.equal(x.raciocinio, 'high+medium');
    assert.equal(x.novos, 180); assert.equal(x.reaproveitados, 120); assert.equal(x.saida, 60);
    assert.equal(x.rodadas, 1); assert.equal(x.motivo, '');
  }
  assert.deepEqual(await hashes(f.cx), antes);
});

test('Codex direto registra modelo e raciocínio mesmo sem rodada', async t => {
  const f = await fixture(t);
  await rollout(f, [contexto(-1, 'codex-ficticio-direto', 'high'), uso()], { originator: 'codex_cli_rs' });
  const x = await codex(f.cx, tarefa(f), [], false);
  assert.equal(x.modelo, 'codex-ficticio-direto'); assert.equal(x.raciocinio, 'high');
  assert.equal(x.novos, 60); assert.equal(x.rodadas, 0); assert.match(x.motivo, /direto incluído/);
  assert.doesNotMatch(x.motivo, /indisponível|ausente/);
});

test('Codex usa só o contexto vigente e informa metadados parcialmente ausentes sem apagar consumo', async t => {
  const f = await fixture(t), { j } = await job(f);
  await rollout(f, [
    contexto(-1, 'codex-ficticio-a', 'high'), uso('a', 1),
    contexto(2, '', ''), uso('b', 3),
    contexto(4, 'codex-ficticio-b', undefined), uso('c', 5),
    contexto(6, undefined, 'medium'), uso('d', 7),
    contexto(8, 'codex-ficticio-sem-consumo', 'low'),
  ]);
  const x = await codex(f.cx, tarefa(f), [j], false);
  assert.equal(x.modelo, 'codex-ficticio-a+codex-ficticio-b'); assert.equal(x.raciocinio, 'high+medium');
  assert.equal(x.novos, 240); assert.equal(x.reaproveitados, 160); assert.equal(x.saida, 80);
  assert.match(x.motivo, /Modelo Codex ausente em parte/); assert.match(x.motivo, /Raciocínio Codex ausente em parte/);
});

test('Codex não aplica contexto posterior ao consumo ou de outra thread', async t => {
  const f = await fixture(t), { j } = await job(f);
  await rollout(f, [contexto(5, 'codex-ficticio-futuro', 'high'), uso('a', 3)]);
  await rollout(f, [contexto(1, 'codex-ficticio-outra', 'medium')], { id: 'thread-outra' });
  const x = await codex(f.cx, tarefa(f), [j], false);
  assert.equal(x.modelo, ''); assert.equal(x.raciocinio, ''); assert.equal(x.novos, 60);
  assert.match(x.motivo, /Modelo Codex indisponível/); assert.match(x.motivo, /Raciocínio Codex indisponível/);
});

test('sem rodada nem consumo do Codex deixa metadados vazios sem aviso; rodada sem consumo avisa', async t => {
  const f = await fixture(t);
  await rollout(f, [contexto(-1, 'codex-ficticio-sem-consumo', 'high')]);
  let x = await codex(f.cx, tarefa(f), [], false);
  assert.equal(x.modelo, ''); assert.equal(x.raciocinio, ''); assert.equal(x.motivo, ''); assert.equal(x.rodadas, 0);
  const { j } = await job(f);
  x = await codex(f.cx, tarefa(f), [j], false);
  assert.equal(x.modelo, ''); assert.equal(x.raciocinio, ''); assert.equal(x.novos, 0); assert.equal(x.rodadas, 1);
  assert.match(x.motivo, /Modelo Codex indisponível/); assert.match(x.motivo, /Raciocínio Codex indisponível/);
});

test('fechamento grava modelos e raciocínio lidos dos registros, sem aceitar informação manual', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), respostaModelo('a', 5, 'claude-ficticio-a')]);
  await job(f); await rollout(f, [contexto(-1, 'codex-ficticio-a', 'high'), uso()]);
  await iniciar(f); await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.claude_modelo, 'claude-ficticio-a'); assert.equal(r.codex_modelo, 'codex-ficticio-a'); assert.equal(r.codex_raciocinio, 'high');
  assert.equal(r.claude_novos, '12'); assert.equal(r.codex_novos, '60');
  assert.doesNotMatch(r.observacao, /Modelo|Raciocínio/);
  for (const flag of ['claude-modelo', 'codex-modelo', 'codex-raciocinio']) await assert.rejects(f.run(['iniciar', '--projeto', f.p, '--nome', 'Fictícia', `--${flag}`, 'manual']), /opções do comando/);
});

test('fechamento sem metadados mantém os tokens e registra os três avisos em observacao', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await job(f); await rollout(f); await iniciar(f); await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.claude_modelo, ''); assert.equal(r.codex_modelo, ''); assert.equal(r.codex_raciocinio, '');
  assert.equal(r.claude_novos, '12'); assert.equal(r.codex_novos, '60');
  assert.match(r.observacao, /Modelo Claude indisponível/); assert.match(r.observacao, /Modelo Codex indisponível/); assert.match(r.observacao, /Raciocínio Codex indisponível/);
});
