import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { linhasTarefa } from '../lib/git.mjs';
import { fixture, g, gravar } from './apoio.mjs';

test('tamanho respeita os limites 100/101, 600/601 e 1500/1501', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  for (const [linhas, tamanho] of [[100, 'pequena'], [101, 'média'], [600, 'média'], [601, 'grande'], [1500, 'grande'], [1501, 'muito grande']]) {
    await gravar(path.join(f.p, 'novo.ts'), 'export const item = 1;\n'.repeat(linhas));
    const resultado = await linhasTarefa(f.p, base, undefined, {});
    assert.equal(resultado.linhas, linhas);
    assert.equal(resultado.tamanho, tamanho);
    assert.equal(resultado.motivo, '');
  }
});
