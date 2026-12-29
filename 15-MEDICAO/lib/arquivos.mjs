import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const igual = (a, b) => chave(a) === chave(b);
export function chave(p) {
  const s = path.resolve(p);
  return process.platform === 'win32' ? s.toLowerCase() : s;
}
export function dentro(p, raiz) {
  const r = path.relative(chave(raiz), chave(p));
  return r === '' || (!r.startsWith(`..${path.sep}`) && r !== '..' && !path.isAbsolute(r));
}
export async function canonico(p) {
  return fs.realpath(path.resolve(p));
}
export async function destinoReal(p) {
  try { return await fs.realpath(p); } catch (e) {
    if (e.code !== 'ENOENT') throw e;
    const pai = path.dirname(p);
    if (pai === p) throw e;
    return path.join(await destinoReal(pai), path.basename(p));
  }
}
export const hash = b => createHash('sha256').update(b).digest('hex');
export async function atomico(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  try {
    const f = await fs.open(tmp, 'wx');
    try { await f.writeFile(data, 'utf8'); await f.sync(); } finally { await f.close(); }
    await fs.rename(tmp, file);
  } finally { await fs.rm(tmp, { force: true }).catch(() => {}); }
}
export async function json(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return fallback; throw e; }
}
export async function trava(file, fn) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  try { await fs.mkdir(file); } catch (e) {
    if (e.code === 'EEXIST') throw new Error('Há outra operação em andamento. Tente novamente.');
    throw e;
  }
  try { return await fn(); } finally { await fs.rmdir(file); }
}
// A leitura nunca guarda o conteúdo de uma conversa: cada linha é descartada.
export async function linhasJSON(file, consume, { desde, aceitar = () => true } = {}) {
  if (Number.isFinite(instante(desde)) && (await fs.stat(file)).mtimeMs < instante(desde) - 60000) return false;
  const stream = createReadStream(file, { encoding: 'utf8' });
  const reader = createInterface({ input: stream, crlfDelay: Infinity });
  try {
    for await (const line of reader) {
      if (!aceitar(line)) continue;
      let value;
      try { value = JSON.parse(line); } catch { continue; }
      consume(value);
    }
  } finally { reader.close(); stream.destroy(); }
  return true;
}
export async function listar(raiz) {
  const files = [];
  let legivel = true;
  async function walk(dir) {
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); }
    catch { legivel = false; return; }
    for (const ent of entries) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) await walk(p);
      else if (ent.isFile()) files.push(p);
    }
  }
  await walk(raiz);
  return { files, legivel };
}
export function nomeSeguro(nome) {
  if (!nome?.trim()) throw new Error('Informe o nome da tarefa.');
  if (/[\r\n]/.test(nome) || /[^\s@]+@[^\s@]+/.test(nome) || /(?:\d[\s().+\-/]*){8,}/.test(nome)) {
    throw new Error('Use um nome sem e-mail, telefone, CPF, CNPJ ou quebra de linha.');
  }
  return /^\s*[=+@-]/.test(nome) ? `'${nome}` : nome;
}
export const instante = value => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? Date.parse(value) : NaN;
export const naJanela = (value, inicio, fim) => instante(value) >= instante(inicio) && instante(value) <= instante(fim);
export function dataLocal(value) {
  const d = new Date(value), dois = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}
