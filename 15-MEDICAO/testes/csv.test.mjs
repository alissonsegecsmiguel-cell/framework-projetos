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

test('CSV existente é preservado; aspas, BOM e repetição de fechamento não duplicam', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  const row = Object.fromEntries(colunas.map(c => [c, ''])); Object.assign(row, { id: 'id-ficticio-antigo', tarefa: 'Texto; "curto"', observacao: 'Git indisponível.' });
  await salvarCSV(file, [row]); await iniciar(f); await fechar(f);
  const rows = await abrirCSV(file); assert.equal(rows.length, 2); assert.deepEqual(rows[0], row);
  assert.equal((await fs.readFile(file))[0], 0xef);
  await assert.rejects(fechar(f), /Não há tarefa/); assert.equal((await abrirCSV(file)).length, 2);
  assert.deepEqual(lerCSV(escreverCSV(rows)), rows);
  assert.throws(() => lerCSV(escreverCSV(rows) + '"incompleto'), /incompleto/);
});

test('falha no rename atômico do CSV mantém linhas e tarefa aberta; falha posterior no estado é retomável', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  const antiga = Object.fromEntries(colunas.map(c => [c, ''])); antiga.id = 'id-antigo'; antiga.tarefa = 'Linha antiga';
  await salvarCSV(file, [antiga]); await iniciar(f);
  const original = await fs.readFile(file), rename = fs.rename.bind(fs);
  const falha = () => Object.assign(new Error('Falha fictícia de gravação.'), { code: 'EACCES' });
  const mock = t.mock.method(fs, 'rename', async (a, b) => {
    if (b === file) throw falha();
    return rename(a, b);
  });
  await assert.rejects(fechar(f), /Falha fictícia/);
  assert.deepEqual(await fs.readFile(file), original); assert.equal((await f.state()).tarefas[0].fim, '');
  mock.mock.restore();
  let escreveuCSV = false;
  const depois = t.mock.method(fs, 'rename', async (a, b) => {
    if (escreveuCSV && b === path.join(f.estado, 'tarefas.json')) throw falha();
    const resultado = await rename(a, b);
    if (b === file) escreveuCSV = true;
    return resultado;
  });
  await assert.rejects(fechar(f), /Falha fictícia/);
  assert.equal((await f.rows()).length, 2); assert.equal((await f.state()).tarefas[0].fim, '');
  assert.equal((await f.rows())[1].data, dataLocal(hora(20)));
  assert.equal((await f.state()).tarefas[0].fechamentoPendente, hora(20));
  depois.mock.restore();
  await f.run(['fechar', '--projeto', f.p], 30);
  assert.equal((await f.rows()).length, 2); assert.equal((await f.state()).tarefas[0].fim, hora(20));
});

test('CSV usa data local com mudança de dia, minutos inteiros e mantém fim ISO no estado', async t => {
  const f = await fixture(t), anterior = process.env.TZ;
  process.env.TZ = 'America/Sao_Paulo';
  t.after(() => { if (anterior === undefined) delete process.env.TZ; else process.env.TZ = anterior; });
  await jsonl(claudeFile(f), [{ type: 'user', origin: { kind: 'human' }, timestamp: '2020-01-01T23:58:15Z' }]);
  await executar(['iniciar', '--projeto', f.p, '--nome', 'Horário local'], f.env, new Date('2020-01-02T00:00:00Z'));
  await executar(['fechar', '--projeto', f.p], f.env, new Date('2020-01-02T00:01:35Z'));
  const [r] = await f.rows();
  assert.equal(r.data, '2020-01-01 21:01'); assert.equal(r.tempo_min, '3');
  assert.equal((await f.state()).tarefas[0].fim, '2020-01-02T00:01:35.000Z');
  assert.match(r.tempo_min, /^\d+$/);
});

test('medir recusa saída dentro do projeto; fora mede base..commit sem escrever no projeto', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  const files = {
    'dados/real.ts': 'export const a = 1;\n', 'data/real.js': 'export const b = 1;\n',
    'migrations/001.sql': 'CREATE TABLE ficticia (id INT);\n',
    'package.json': '{}\n', 'tsconfig.app.json': '{}\n', 'vercel.json': '{}\n',
    'dump.sql': 'INSERT INTO ficticia VALUES (1);\n', 'dados.json': '{}\n', 'base.csv': 'a;b\n',
    'dist/app.js': 'dist\n', 'build/app.js': 'build\n', 'coverage/app.js': 'cov\n', 'node_modules/a.js': 'dep\n',
    '.next/app.js': 'next\n', '.vercel/app.js': 'vercel\n', 'foo.min.js': 'min\n', 'foo.js.map': '{}\n',
    'package-lock.json': '{}\n', 'pnpm-lock.yaml': 'lock\n', 'gerado.js': '// @generated\nconst x = 1;\n',
    'binario.js': Buffer.from([0, 1, 2]), 'docs/MEDIDAS.csv': escreverCSV([]),
  };
  for (const [name, text] of Object.entries(files)) await gravar(path.join(f.p, name), text);
  const final = await commit(f.p, dia(2));
  await jsonl(claudeFile(f), [humano(), resposta('a', 5)]);
  const args = ['medir', '--projeto', f.p, '--nome', 'Tarefa passada', '--sessao', 'sessao-a', '--desde', hora(0), '--ate', hora(20), '--base', base, '--commit', final, '--saida'];
  await assert.rejects(f.run([...args, path.join(f.p, 'saida.csv')]), /fora do projeto/);
  const atalho = path.join(f.root, 'atalho');
  await fs.symlink(f.p, atalho, process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(f.run([...args, path.join(atalho, 'saida.csv')]), /fora do projeto/);
  const antes = await hashes(f.p), saida = path.join(f.root, 'fora.csv');
  await f.run([...args, saida]);
  const [r] = await abrirCSV(saida); assert.equal(r.linhas, '6'); assert.equal(r.commit, final); assert.equal(r.correcoes, '');
  assert.deepEqual(await hashes(f.p), antes);
  assert.equal(codigo('data/modulo.js'), true); assert.equal(codigo('dump.sql'), false);
  assert.equal(codigo('gerados/modulo.js'), false);
  assert.equal(codigo('modulo.js', Buffer.from('// This file was automatically generated.\n')), false);
  if (process.platform === 'win32') await assert.rejects(f.run([...args, path.join(f.p.toUpperCase(), 'saida.csv')]), /fora do projeto/);
});

test('sem Git deixa linhas e tamanho vazios', async t => {
  const f = await fixture(t); await fs.rm(path.join(f.p, '.git'), { recursive: true, force: true });
  await iniciar(f); await fechar(f); const [r] = await f.rows();
  assert.equal(r.linhas, ''); assert.equal(r.tamanho, ''); assert.match(r.observacao, /Git indisponível/);
});

const cabecalhoAntigo = 'id;data;tarefa;tamanho;linhas;claude_novos;claude_reaproveitados;claude_saida;codex_novos;codex_reaproveitados;codex_saida;tempo_min;rodadas_codex;correcoes;refeita;base;commit;observacao';
function csvAntigo(rows) {
  const cell = v => `"${String(v ?? '').replaceAll('"', '""')}"`;
  return '\uFEFF' + [cabecalhoAntigo, ...rows.map(r => cabecalhoAntigo.split(';').map(c => cell(r[c])).join(';'))].join('\r\n') + '\r\n';
}

test('CSV de 18 colunas lê campos novos vazios e migra no fechamento sem mudar valores antigos', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv'), base = await g(f.p, ['rev-parse', 'HEAD']);
  await gravar(path.join(f.p, 'novo.js'), 'export const novo = 1;\n');
  const final = await commit(f.p, dia(2));
  const antiga = Object.fromEntries(colunas.map(c => [c, '']));
  Object.assign(antiga, { id: 'id-antigo', data: '2020-01-02 12:00', tarefa: ' Texto; "fictício" ', tamanho: 'pequena', linhas: '001', claude_novos: '0', codex_saida: '2', tempo_min: '1.50', base, commit: final, observacao: 'Aguardando sete dias.\r\nTexto antigo; "preservado".' });
  const original = csvAntigo([antiga]);
  assert.equal(colunas.length, 21); assert.deepEqual(colunas.slice(18), ['claude_modelo', 'codex_modelo', 'codex_raciocinio']);
  assert.deepEqual(lerCSV(original), [antiga]);
  await gravar(file, original);
  assert.deepEqual(await abrirCSV(file), [antiga]); assert.equal(await fs.readFile(file, 'utf8'), original);
  // O fechamento normalmente preencheria refeita=não; a migração deve preservar o vazio.
  await executar(['iniciar', '--projeto', f.p, '--nome', 'Tarefa nova'], f.env, new Date(dia(10)));
  await executar(['fechar', '--projeto', f.p], f.env, new Date(dia(11)));
  const rows = await abrirCSV(file), texto = await fs.readFile(file, 'utf8');
  assert.equal(rows.length, 2); assert.deepEqual(rows[0], antiga);
  assert.equal(texto.split('\r\n')[0], '\uFEFF' + colunas.join(';'));
  assert.deepEqual(lerCSV(escreverCSV(rows)), rows);
});

test('CSV recusa cabeçalhos de 19, 20, 22 colunas, renomeados ou reordenados sem gravar', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await iniciar(f);
  const antigos = cabecalhoAntigo.split(';');
  const errados = [
    colunas.slice(0, 19), colunas.slice(0, 20), [...colunas, 'extra'],
    ['errada', ...colunas.slice(1)], ['data', 'id', ...colunas.slice(2)],
    ['errada', ...antigos.slice(1)], ['data', 'id', ...antigos.slice(2)],
    [`"${colunas.join(';')}"`],
  ];
  for (const cs of errados) {
    const original = '\uFEFF' + cs.join(';') + '\r\n' + cs.map(() => 'fictício').join(';') + '\r\n';
    await gravar(file, original);
    await assert.rejects(fechar(f), /colunas diferentes/);
    assert.equal(await fs.readFile(file, 'utf8'), original); assert.equal((await f.state()).tarefas[0].fim, '');
  }
  assert.throws(() => lerCSV(cabecalhoAntigo + '\n' + colunas.map(() => 'fictício').join(';')), /colunas diferentes/);
  assert.throws(() => lerCSV(colunas.join(';') + '\n' + antigos.map(() => 'fictício').join(';')), /colunas diferentes/);
});

