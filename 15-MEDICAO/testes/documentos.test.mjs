import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { hash } from '../lib/arquivos.mjs';
import { abrirCSV } from '../lib/csv.mjs';
import { refeita } from '../lib/git.mjs';
import { dia, hora, gravar, g, commit, fixture, job, rollout, iniciar, fechar } from './apoio.mjs';

test('md, mdx e txt entram nas linhas; documentos não afetam fotografia ou correções', async t => {
  const f = await fixture(t);
  await job(f); await rollout(f); await iniciar(f);
  await fs.utimes(path.join(f.p, 'base.js'), new Date(hora(1)), new Date(hora(1)));
  await gravar(path.join(f.p, 'README.md'), 'Texto fictício.\n'.repeat(100));
  await gravar(path.join(f.p, 'guia.mdx'), 'Texto fictício.\n');
  await gravar(path.join(f.p, 'Notas.TXT'), 'Texto fictício.\n');
  assert.equal(await f.run(['entrega', '--projeto', f.p], 10), 'Entrega registrada.');
  const foto = (await f.state()).tarefas[0].entrega.arquivos;
  assert.deepEqual(Object.keys(foto), ['base.js']);
  await gravar(path.join(f.p, 'guia.mdx'), 'Outro texto fictício.\n');
  await fechar(f);
  const [r] = await f.rows();
  assert.equal(r.linhas, '102'); assert.equal(r.tamanho, 'média'); assert.equal(r.correcoes, '0');
});

test('documento alterado antes do início guarda hash, é excluído se igual e invalida se mudar', async t => {
  const f = await fixture(t), file = path.join(f.p, 'Guia.md');
  await gravar(file, 'Original fictício.\n'); await commit(f.p);
  await gravar(file, 'Alteração anterior fictícia.\n');
  await iniciar(f);
  assert.equal((await f.state()).tarefas[0].anteriores['Guia.md'].hash, hash(await fs.readFile(file)));
  await gravar(path.join(f.p, 'notas.txt'), 'Um.\nDois.\nTrês.\n');
  await fechar(f); assert.equal((await f.rows())[0].linhas, '3');
  await f.run(['iniciar', '--projeto', f.p, '--nome', 'Outra tarefa'], 30);
  await gravar(file, 'Alterado durante a tarefa.\n');
  await f.run(['fechar', '--projeto', f.p], 40);
  const r = (await f.rows())[1];
  assert.equal(r.linhas, ''); assert.equal(r.tamanho, ''); assert.match(r.observacao, /antes da tarefa mudou novamente/);
});

test('medir conta documentos no tamanho e refeita ignora a reescrita deles', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  await gravar(path.join(f.p, 'novo.ts'), 'export const novo = 1;\n');
  await gravar(path.join(f.p, 'guia.md'), 'Texto fictício.\n'.repeat(600));
  const final = await commit(f.p, dia(2)), saida = path.join(f.root, 'saida.csv');
  await f.run(['medir', '--projeto', f.p, '--nome', 'Documentar exemplo', '--sessao', 'sessao-a', '--desde', hora(0), '--ate', hora(20), '--base', base, '--commit', final, '--saida', saida]);
  const [r] = await abrirCSV(saida);
  assert.equal(r.linhas, '601'); assert.equal(r.tamanho, 'grande'); assert.equal(r.correcoes, '');
  await gravar(path.join(f.p, 'guia.md'), 'Documento todo reescrito.\n'); await commit(f.p, dia(3));
  assert.equal((await refeita(f.p, r, new Date(dia(10)))).valor, 'não');
});
