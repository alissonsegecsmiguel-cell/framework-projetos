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

test('refeita: aguardando, não após sete dias, sim com metade alterada e segue renomeação', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  const code = Array.from({ length: 10 }, (_, i) => `export const linha${i} = ${i};\n`).join('');
  await gravar(path.join(f.p, 'novo.ts'), code);
  const final = await commit(f.p, dia(2));
  const row = { id: 'id-ficticio', base, commit: final };
  assert.deepEqual(await refeita(f.p, row, new Date(dia(3))), { valor: '', motivo: 'Aguardando sete dias.' });
  assert.equal((await refeita(f.p, row, new Date(dia(10)))).valor, 'não');
  await fs.rename(path.join(f.p, 'novo.ts'), path.join(f.p, 'renomeado.ts')); await commit(f.p, dia(4));
  assert.equal((await refeita(f.p, row, new Date(dia(5)))).motivo, 'Aguardando sete dias.');
  await gravar(path.join(f.p, 'renomeado.ts'), code.split('\n').map((l, i) => i < 5 ? l.replace(`= ${i}`, `= ${i + 100}`) : l).join('\n'));
  await commit(f.p, dia(5));
  assert.equal((await refeita(f.p, row, new Date(dia(6)))).valor, 'sim');
  assert.equal((await refeita(f.p, row, new Date(dia(10)))).valor, 'sim');
});

test('refeita: exclusão conta todas, mudanças após sete dias ficam fora e sem linhas fica vazio', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  await gravar(path.join(f.p, 'novo.ts'), 'export const a = 1;\nexport const b = 2;\n');
  const final = await commit(f.p, dia(2)), row = { base, commit: final };
  await fs.rm(path.join(f.p, 'novo.ts')); await commit(f.p, dia(10));
  assert.equal((await refeita(f.p, row, new Date(dia(12)))).valor, 'não');
  const vazio = await refeita(f.p, { base, commit: base }, new Date(dia(12)));
  assert.equal(vazio.valor, ''); assert.match(vazio.motivo, /Nenhuma linha/);
  const p2 = await projeto(f.root, 'exclusao'), base2 = await g(p2, ['rev-parse', 'HEAD']);
  await gravar(path.join(p2, 'novo.ts'), 'export const a = 1;\n'); const final2 = await commit(p2, dia(2));
  await fs.rm(path.join(p2, 'novo.ts')); await commit(p2, dia(3));
  assert.equal((await refeita(p2, { base: base2, commit: final2 }, new Date(dia(4)))).valor, 'sim');
});

test('primeiro commit que introduziu id é usado; fechar preenche refeita antiga; relatório só lê', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  const row = Object.fromEntries(colunas.map(c => [c, '']));
  Object.assign(row, { id: 'id-ficticio-antigo', tarefa: 'Tarefa antiga', base, rodadas_codex: '0', tamanho: 'pequena', linhas: '1', claude_novos: '0', claude_saida: '0', claude_reaproveitados: '0', codex_novos: '0', codex_saida: '0', codex_reaproveitados: '0', tempo_min: '1', observacao: 'Tarefa ainda sem commit final.' });
  await gravar(path.join(f.p, 'novo.ts'), 'export const a = 1;\n');
  await salvarCSV(path.join(f.p, 'docs/MEDIDAS.csv'), [row]); await commit(f.p, dia(2));
  assert.equal((await refeita(f.p, row, new Date(dia(10)))).valor, 'não');
  await executar(['iniciar', '--projeto', f.p, '--nome', 'Tarefa nova'], f.env, new Date(dia(10)));
  await executar(['fechar', '--projeto', f.p], f.env, new Date(dia(11)));
  assert.equal((await f.rows())[0].refeita, 'não');
  const antes = await hashes(f.root);
  const texto = await relatorio({ pasta: f.root, agora: new Date(dia(12)) });
  assert.match(texto, /passaram de primeira: 1/); assert.match(texto, /1 tarefa/); assert.match(texto, /O que não deu para medir/);
  assert.deepEqual(await hashes(f.root), antes);
});

test('refeita exclui arquivo que já estava alterado antes da tarefa, no relatório e no fechamento', async t => {
  const f = await fixture(t);
  const anterior = Array.from({ length: 20 }, (_, i) => `export const anterior${i} = ${i};\n`).join('');
  await gravar(path.join(f.p, 'base.js'), anterior);
  await iniciar(f);
  await gravar(path.join(f.p, 'novo.ts'), 'export const novo = 1;\n');
  await fechar(f);
  assert.equal((await f.rows())[0].linhas, '1');
  await commit(f.p, dia(2));
  await gravar(path.join(f.p, 'base.js'), anterior.replaceAll('export const', 'export let'));
  await commit(f.p, dia(3));
  const texto = await executar(['relatorio', '--pasta', f.root], f.env, new Date(dia(10)));
  assert.match(texto, /passaram de primeira: 1/); assert.match(texto, /não passaram: 0/);
  await executar(['iniciar', '--projeto', f.p, '--nome', 'Próxima tarefa'], f.env, new Date(dia(10)));
  await executar(['fechar', '--projeto', f.p], f.env, new Date(dia(11)));
  assert.equal((await f.rows())[0].refeita, 'não');
});

