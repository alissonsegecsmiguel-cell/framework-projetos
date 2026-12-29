import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import childProcess from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
import { diferencas, inicioGit } from '../lib/git.mjs';
import { dia, gravar, g, commit, fixture } from './apoio.mjs';

test('fotografia inicial lê somente arquivos alterados, com hash de documentos e código', async t => {
  const f = await fixture(t);
  await gravar(path.join(f.p, 'inalterado.ts'), 'export const fixo = 1;\n');
  await gravar(path.join(f.p, 'guia.md'), 'Texto anterior.\n'); await commit(f.p);
  await gravar(path.join(f.p, 'base.js'), 'export const base = 2;\n');
  await gravar(path.join(f.p, 'guia.md'), 'Texto atualizado.\n');
  const read = fs.readFile.bind(fs), lidos = [];
  const mock = t.mock.method(fs, 'readFile', async (file, ...args) => {
    if (typeof file === 'string' && file.startsWith(f.p)) lidos.push(path.basename(file));
    return read(file, ...args);
  });
  const estado = await inicioGit(f.p);
  mock.mock.restore();
  assert.deepEqual(lidos.sort(), ['base.js', 'guia.md']);
  assert.deepEqual(Object.keys(estado.anteriores).sort(), ['base.js', 'guia.md']);
  assert.match(estado.anteriores['base.js'].hash, /^[a-f0-9]{64}$/);
  assert.match(estado.anteriores['guia.md'].hash, /^[a-f0-9]{64}$/);
});

test('Git lê vários arquivos, inclusive removidos e nomes com acento, em um cat-file --batch', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  for (let i = 0; i < 10; i++) await gravar(path.join(f.p, `pasta/Arquivo Á ${i}.JS`), `export const item = ${i};\n`);
  for (const name of ['Guia Á.MD', 'guia.mdx', 'guia.txt']) await gravar(path.join(f.p, name), 'Texto fictício.\n');
  await fs.rm(path.join(f.p, 'base.js')); const final = await commit(f.p, dia(2));
  const original = childProcess.execFile, comandos = [];
  const mock = t.mock.method(childProcess, 'execFile', (cmd, args, ...rest) => {
    if (cmd === 'git') comandos.push(args);
    return original(cmd, args, ...rest);
  });
  syncBuiltinESMExports();
  t.after(() => { mock.mock.restore(); syncBuiltinESMExports(); });
  const rows = await diferencas(f.p, base, final, true);
  assert.equal(rows.length, 14);
  assert.equal(rows.find(r => r.file === 'base.js').removidas, 1);
  assert.equal(comandos.filter(args => args.includes('cat-file') && args.includes('--batch')).length, 1);
  assert.equal(comandos.some(args => args.includes('show')), false);
  assert.equal(comandos.length, 2);
  for (const args of comandos) {
    assert.ok(args.includes('--no-optional-locks')); assert.ok(args.includes('core.quotepath=false'));
  }
});
