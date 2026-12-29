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

test('árvore compartilhada entre sessões deixa linhas, tamanho e correções vazios, preservando tokens', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await jsonl(claudeFile(f, 'sessao-b'), [humano(1), resposta('b', 6)]);
  await job(f); await rollout(f);
  await iniciar(f); await f.run(['iniciar', '--projeto', f.p, '--nome', 'Outra tarefa'], 11, 'sessao-b');
  await fs.utimes(path.join(f.p, 'base.js'), new Date(hora(1)), new Date(hora(1)));
  await f.run(['entrega', '--projeto', f.p], 12);
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 1;\n');
  await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.linhas, ''); assert.equal(r.tamanho, ''); assert.equal(r.correcoes, '');
  assert.equal(r.claude_novos, '12'); assert.equal(r.codex_novos, '60');
  assert.equal(r.observacao.match(/Tarefas sobrepostas no mesmo projeto/g)?.length, 1);
  await f.run(['fechar', '--projeto', f.p], 30, 'sessao-b');
  assert.equal((await f.rows())[1].linhas, '');
});

test('cancelar por id ou sessão não grava CSV nem lê registros e deixa de causar sobreposição', async t => {
  const f = await fixture(t);
  await job(f); await rollout(f); await iniciar(f);
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Aberta por engano'], 11, 'sessao-b');
  const id = (await f.state()).tarefas[1].id;
  await assert.rejects(f.run(['cancelar', '--projeto', f.p], 12, 'sessao-c'), /--id/);
  const mock = t.mock.method(fs, 'readdir', async () => { throw new Error('Cancelamento não precisa de registros.'); });
  await f.run(['cancelar', '--projeto', f.p, '--id', id], 12, 'sessao-c');
  mock.mock.restore();
  assert.equal((await f.state()).tarefas[1].cancelada, hora(12));
  assert.deepEqual(await f.rows(), []);
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Outro engano'], 13, 'sessao-b');
  await f.run(['cancelar', '--projeto', f.p], 14, 'sessao-b');
  await fs.utimes(path.join(f.p, 'base.js'), new Date(hora(1)), new Date(hora(1)));
  await f.run(['entrega', '--projeto', f.p], 15);
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 1;\n');
  await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.linhas, '1'); assert.equal(r.tamanho, 'pequena'); assert.equal(r.correcoes, '1');
  assert.doesNotMatch(r.observacao, /sobrepostas/);
  const csvAntes = await fs.readFile(path.join(f.p, 'docs/MEDIDAS.csv'));
  await assert.rejects(f.run(['cancelar', '--projeto', f.p, '--id', id], 30), /não encontrada/);
  assert.deepEqual(await fs.readFile(path.join(f.p, 'docs/MEDIDAS.csv')), csvAntes);
});

test('tarefas em projetos diferentes não tornam a árvore compartilhada', async t => {
  const f = await fixture(t), p2 = await projeto(f.root, 'outro Á');
  await iniciar(f); await f.run(['iniciar', '--projeto', p2, '--nome', 'Outra pasta'], 11, 'sessao-b');
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 1;\n');
  await fechar(f);
  const [r] = await f.rows(); assert.equal(r.linhas, '1'); assert.equal(r.tamanho, 'pequena');
});

test('início respeita fechamento anterior; sem sessão usa agora; nome seguro', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await iniciar(f);
  await assert.rejects(iniciar(f), /Já há tarefa/);
  await fechar(f);
  await f.run(['iniciar', '--projeto', f.p, '--nome', '=SOMA(1;2)'], 30);
  const s = await f.state();
  assert.equal(s.tarefas[1].inicio, hora(20)); assert.equal(s.tarefas[1].nome, "'=SOMA(1;2)");
  for (const nome of ['a@exemplo.invalid', 'telefone 11 99999-9999', '123.456.789-00', '12.345.678/0001-00', 'duas\nlinhas', 'duas\rlinhas']) assert.throws(() => nomeSeguro(nome));
  assert.equal(nomeSeguro('  +1'), "'  +1");
  const p2 = await projeto(f.root, 'outro');
  await f.run(['iniciar', '--projeto', p2, '--nome', 'Sem sessão'], 31, '');
  assert.equal((await f.state()).tarefas[2].inicio, hora(31));
});

test('duas conversas no mesmo projeto: atribuição separada e retomada por id', async t => {
  const f = await fixture(t);
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await jsonl(claudeFile(f, 'sessao-b'), [humano(1), resposta('b', 6, 20)]);
  await jsonl(claudeFile(f, 'sessao-c'), [resposta('c', 7, 30)]);
  await job(f, { sessionId: 'sessao-b' }); await rollout(f);
  await iniciar(f);
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Segunda tarefa'], 11, 'sessao-b');
  await assert.rejects(f.run(['entrega', '--projeto', f.p], 12, 'sessao-c'), /--id/);
  const id = (await f.state()).tarefas[0].id;
  await f.run(['fechar', '--projeto', f.p, '--id', id], 20, 'sessao-c');
  let [r] = await f.rows();
  assert.equal(r.claude_novos, '44'); assert.equal(r.codex_novos, '0'); assert.equal(r.rodadas_codex, '0');
  await f.run(['fechar', '--projeto', f.p], 21, 'sessao-b');
  r = (await f.rows())[1];
  assert.equal(r.claude_novos, '22'); assert.equal(r.codex_novos, '60'); assert.equal(r.rodadas_codex, '1');
  assert.deepEqual((await f.state()).tarefas[0].sessoes, ['sessao-a', 'sessao-c']);
});

test('mesma sessão em projetos simultâneos torna Claude desconhecido e app não casa com app-2', async t => {
  const f = await fixture(t), p2 = await projeto(f.root, 'app Á-2');
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await job(f, { workspaceRoot: p2 }); await rollout(f, [uso()], { cwd: p2 });
  await iniciar(f); await f.run(['iniciar', '--projeto', p2, '--nome', 'Outra pasta'], 11);
  await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.claude_novos, ''); assert.match(r.observacao, /sobrepostas/); assert.equal(r.codex_novos, '0');
  assert.equal(dentro(p2, f.p), false);
});

test('conversas em projetos diferentes: workspace do job prevalece sobre cwd da pasta-mãe', async t => {
  const f = await fixture(t), p2 = await projeto(f.root, 'app Á-2');
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  await jsonl(claudeFile(f, 'sessao-b'), [humano(), resposta('b', 5, 20)]);
  await job(f, { sessionId: 'sessao-b', workspaceRoot: path.join(p2, 'src') });
  await rollout(f, [uso()], { cwd: f.root });
  await iniciar(f);
  await f.run(['iniciar', '--projeto', p2, '--nome', 'Outra pasta'], 11, 'sessao-b');
  await fechar(f);
  await f.run(['fechar', '--projeto', process.platform === 'win32' ? p2.toUpperCase() : p2], 20, 'sessao-b');
  assert.equal((await f.rows())[0].claude_novos, '12'); assert.equal((await f.rows())[0].codex_novos, '0');
  const [r] = await abrirCSV(path.join(p2, 'docs/MEDIDAS.csv'));
  assert.equal(r.claude_novos, '22'); assert.equal(r.codex_novos, '60');
});

test('alteração prévia inalterada é excluída; se mudar, linhas e tamanho ficam vazios', async t => {
  const f = await fixture(t);
  await gravar(path.join(f.p, 'base.js'), 'export const base = 2;\n');
  await gravar(path.join(f.p, 'anterior.js'), 'export const anterior = 3;\n');
  await iniciar(f);
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 4;\n');
  await fechar(f);
  assert.equal((await f.rows())[0].linhas, '1');
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Mudar anterior'], 30);
  await gravar(path.join(f.p, 'base.js'), 'export const base = 5;\n');
  await f.run(['fechar', '--projeto', f.p], 40);
  const r = (await f.rows())[1]; assert.equal(r.linhas, ''); assert.equal(r.tamanho, ''); assert.match(r.observacao, /antes da tarefa/);
});

test('entrega confiável conta arquivos modificados, criados e apagados, sem contar dados', async t => {
  const f = await fixture(t);
  await gravar(path.join(f.p, 'apagar.ts'), 'export const apagar = 1;\n'); await commit(f.p);
  await job(f); await rollout(f); await iniciar(f);
  for (const file of ['base.js', 'apagar.ts']) await fs.utimes(path.join(f.p, file), new Date(hora(1)), new Date(hora(1)));
  assert.equal(await f.run(['entrega', '--projeto', f.p], 10), 'Entrega registrada.');
  await gravar(path.join(f.p, 'base.js'), 'export const base = 2;\n');
  await fs.rm(path.join(f.p, 'apagar.ts')); await gravar(path.join(f.p, 'criar.ts'), 'export const criar = 1;\n');
  await gravar(path.join(f.p, 'dados.json'), '{"a":1}'); await fechar(f);
  assert.equal((await f.rows())[0].correcoes, '3');
});

test('mtime posterior ao completedAt torna entrega não confiável; novo job invalida correções', async t => {
  const f = await fixture(t);
  await job(f); await rollout(f); await iniciar(f);
  const msg = await f.run(['entrega', '--projeto', f.p], 10); assert.match(msg, /não confiável/);
  await fechar(f); assert.equal((await f.rows())[0].correcoes, '');
  f.env.MEDICAO_ESTADO = path.join(f.root, 'estado-novo');
  await fs.utimes(path.join(f.p, 'base.js'), new Date(hora(1)), new Date(hora(1)));
  await iniciar(f); await f.run(['entrega', '--projeto', f.p], 10);
  await job(f, { id: 'trabalho-b', threadId: 'thread-b', startedAt: hora(12), completedAt: hora(15) });
  await rollout(f, [uso('b', 14, 'thread-b')], { id: 'thread-b' });
  await fechar(f);
  const r = (await f.rows())[1]; assert.equal(r.correcoes, ''); assert.match(r.observacao, /posterior à entrega/);
});

test('rodando/na fila impede fechar; CSV inválido preservado e estado continua aberto', async t => {
  const f = await fixture(t);
  await job(f, { status: 'running', completedAt: '' }); await iniciar(f);
  await assert.rejects(fechar(f), /rodando/); assert.equal((await f.state()).tarefas[0].fim, '');
  await job(f, { status: 'queued', startedAt: '', completedAt: '' });
  await assert.rejects(fechar(f), /na fila/);
  await job(f); await rollout(f);
  const csv = path.join(f.p, 'docs/MEDIDAS.csv'), original = '\uFEFFcolunas;incompatíveis\r\nconteúdo;preservado\r\n';
  await gravar(csv, original); const antes = hash(await fs.readFile(csv));
  await assert.rejects(fechar(f), /colunas diferentes/);
  assert.equal(hash(await fs.readFile(csv)), antes); assert.equal((await f.state()).tarefas[0].fim, '');
});

