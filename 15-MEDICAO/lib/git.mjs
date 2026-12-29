import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { hash } from './arquivos.mjs';
import { lerCSV } from './csv.mjs';

export function git(projeto, args, { entrada, buffer = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = execFile('git', ['--no-optional-locks', '-c', 'core.quotepath=false', '-c', 'core.fsmonitor=false', '-C', projeto, ...args], {
      encoding: buffer ? null : 'utf8', maxBuffer: 64 * 1024 * 1024, windowsHide: true,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_PAGER: 'cat' },
    }, (error, stdout) => error ? reject(error) : resolve(stdout));
    child.stdin.on('error', () => {}); // A falha do processo é devolvida pelo callback.
    child.stdin.end(entrada);
  });
}
export async function commitValido(projeto, ref) {
  if (!ref || ref.startsWith('-')) throw new Error('Informe um commit válido.');
  return (await git(projeto, ['rev-parse', '--verify', `${ref}^{commit}`])).trim();
}
export const codigo = (file, buffer) => classificar(file, buffer, false);
export const textoOuCodigo = (file, buffer) => classificar(file, buffer, true);
function classificar(file, buffer, documentos) {
  const f = file.replaceAll('\\', '/').toLowerCase();
  const base = path.posix.basename(f);
  if (/(^|\/)(node_modules|dist|build|coverage|\.next|\.vercel|generated|__generated__|gerados)(\/|$)/.test(f) || f === 'docs/medidas.csv') return false;
  if (/(^|[.\-])lock([.\-]|$)/.test(base) || /\.(min\.[^/]+|map|csv|tsv)$/.test(base) || /(?:^|[._-])generated(?:[._-]|$)/.test(base)) return false;
  if (f.endsWith('.json') && !(base === 'package.json' || /^tsconfig.*\.json$/.test(base) || base === 'vercel.json')) return false;
  if (f.endsWith('.sql') && (/(^|\/)(dumps?|backups?)(\/|$)/.test(f) || /(?:dump|backup|\.data)\.sql$/.test(base))) return false;
  const allowed = /\.(m?[jt]sx?|cjs|[ch](pp|xx)?|cc|cs|py|rb|go|rs|java|kt|kts|swift|php|vue|svelte|html?|css|scss|sass|less|sh|ps1|bat|cmd|sql|ya?ml|toml|xml|graphql|gql|prisma|r|lua|exs?|erl|hrl|dart|fs|fsx|vb|clj|cljs|edn|ini|conf|config|json)$/;
  if (!allowed.test(base) && !(documentos && /\.(md|mdx|txt)$/.test(base)) && !/^(dockerfile(?:\..*)?|makefile|cmakelists\.txt|\.gitignore|\.gitattributes|\.editorconfig)$/.test(base)) return false;
  if (buffer && (buffer.includes(0) || /(?:@generated|code generated[^\n]*do not edit|auto[- ]generated|automatically generated|this file (?:was|is|has been) generated)/i.test(buffer.subarray(0, 4096).toString('utf8')))) return false;
  if (f.endsWith('.sql') && buffer && /(?:PostgreSQL database dump|MySQL dump|^COPY .+ FROM stdin;)/im.test(buffer.subarray(0, 8192).toString('utf8'))) return false;
  return true;
}
const listaZ = text => text.split('\0').filter(Boolean);
export async function fotografia(projeto, documentos = false, selecionados) {
  const incluir = documentos ? textoOuCodigo : codigo;
  const files = selecionados ?? listaZ(await git(projeto, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']));
  const result = {};
  for (const file of new Set(files)) {
    if (!incluir(file)) continue;
    try {
      const p = path.join(projeto, file), stat = await fs.lstat(p);
      if (!stat.isFile()) continue;
      const b = await fs.readFile(p);
      if (incluir(file, b)) result[file] = { hash: hash(b), mtime: stat.mtimeMs, linhas: contarLinhas(b) };
    } catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
  return result;
}
export const contarLinhas = b => {
  const s = b.toString('utf8');
  return s ? s.split('\n').length - (s.endsWith('\n') ? 1 : 0) : 0;
};
export function numstat(text) {
  const fields = text.split('\0'), rows = [];
  for (let i = 0; i < fields.length; i++) {
    if (!fields[i]) continue;
    const m = /^(\d+|-)\t(\d+|-)\t([\s\S]*)$/.exec(fields[i]);
    if (!m) throw new Error('Não foi possível ler as diferenças do Git.');
    let antigo = m[3], file = m[3];
    if (!file) { antigo = fields[++i]; file = fields[++i]; }
    rows.push({ file, antigo, adicionadas: m[1] === '-' ? null : Number(m[1]), removidas: m[2] === '-' ? null : Number(m[2]) });
  }
  return rows;
}
// Um processo lê os objetos de todos os arquivos. NUL preserva espaços e quebras de linha nos nomes.
export async function objetosGit(projeto, refs) {
  const unicas = [...new Set(refs)];
  const result = new Map();
  if (!unicas.length) return result;
  const out = await git(projeto, ['cat-file', '--batch', '-Z'], { entrada: unicas.join('\0') + '\0', buffer: true });
  let offset = 0;
  for (const ref of unicas) {
    const end = out.indexOf(0, offset);
    if (end < 0) throw new Error('Não foi possível ler os arquivos do Git.');
    const header = out.subarray(offset, end).toString('utf8');
    offset = end + 1;
    if (header.endsWith(' missing')) { result.set(ref, null); continue; }
    const match = /^[0-9a-f]+ blob (\d+)$/.exec(header);
    if (!match) throw new Error('Não foi possível ler os arquivos do Git.');
    const size = Number(match[1]);
    if (out[offset + size] !== 0) throw new Error('Não foi possível ler os arquivos do Git.');
    result.set(ref, out.subarray(offset, offset + size)); offset += size + 1;
  }
  return result;
}
export async function diferencas(projeto, base, final, documentos = false) {
  const incluir = documentos ? textoOuCodigo : codigo;
  const rows = numstat(await git(projeto, ['diff', '--no-ext-diff', '--no-textconv', '--numstat', '-z', '-M', base, ...(final ? [final] : []), '--']));
  const candidates = rows.filter(r => r.adicionadas !== null && incluir(r.file));
  const objetos = await objetosGit(projeto, candidates.flatMap(r => [ ...(final ? [`${final}:${r.file}`] : []), `${base}:${r.antigo}` ]));
  const accepted = [];
  for (const row of candidates) {
    let b;
    if (final) b = objetos.get(`${final}:${row.file}`);
    else try { b = await fs.readFile(path.join(projeto, row.file)); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    b ??= objetos.get(`${base}:${row.antigo}`);
    if (b && incluir(row.file, b)) accepted.push(row);
  }
  if (!final) {
    for (const file of listaZ(await git(projeto, ['ls-files', '-z', '--others', '--exclude-standard']))) {
      if (!incluir(file)) continue;
      const stat = await fs.lstat(path.join(projeto, file));
      if (!stat.isFile()) continue;
      const b = await fs.readFile(path.join(projeto, file));
      if (incluir(file, b)) accepted.push({ file, antigo: file, adicionadas: contarLinhas(b), removidas: 0 });
    }
  }
  return accepted;
}
export async function inicioGit(projeto) {
  try {
    const base = await commitValido(projeto, 'HEAD');
    const dirty = listaZ(await git(projeto, ['diff', '--no-ext-diff', '--no-textconv', '--name-only', '-z', 'HEAD', '--']));
    dirty.push(...listaZ(await git(projeto, ['ls-files', '-z', '--others', '--exclude-standard'])));
    const foto = await fotografia(projeto, true, dirty);
    return { base, anteriores: Object.fromEntries(dirty.filter(f => textoOuCodigo(f)).map(f => [f, foto[f] ?? null])) };
  } catch { return { base: '', anteriores: null }; }
}
export function correcoes(antes, depois) {
  return [...new Set([...Object.keys(antes), ...Object.keys(depois)])].filter(f => antes[f]?.hash !== depois[f]?.hash).length;
}
export async function linhasTarefa(projeto, base, final, anteriores) {
  if (!base) return { linhas: '', tamanho: '', motivo: 'Git indisponível.' };
  try {
    const rows = await diferencas(projeto, base, final, true);
    const excluded = new Set();
    if (anteriores && Object.keys(anteriores).length) {
      const atual = await fotografia(projeto, true, Object.keys(anteriores));
      for (const [file, old] of Object.entries(anteriores)) {
        if ((old?.hash ?? null) !== (atual[file]?.hash ?? null)) return { linhas: '', tamanho: '', motivo: 'Arquivo alterado antes da tarefa mudou novamente.' };
        excluded.add(file);
      }
    }
    const linhas = rows.filter(r => !excluded.has(r.file) && !excluded.has(r.antigo)).reduce((n, r) => n + Math.max(r.adicionadas, r.removidas), 0);
    return { linhas, tamanho: linhas <= 100 ? 'pequena' : linhas <= 600 ? 'média' : linhas <= 1500 ? 'grande' : 'muito grande', motivo: '' };
  } catch { return { linhas: '', tamanho: '', motivo: 'Diferenças do Git indisponíveis.' }; }
}
async function commitDaLinha(projeto, row) {
  if (row.commit) return commitValido(projeto, row.commit);
  const commits = (await git(projeto, ['log', '--reverse', '--format=%H', 'HEAD', '--', 'docs/MEDIDAS.csv'])).trim().split('\n').filter(Boolean);
  const tabelas = await objetosGit(projeto, commits.map(c => `${c}:docs/MEDIDAS.csv`));
  for (const c of commits) {
    try {
      const tabela = tabelas.get(`${c}:docs/MEDIDAS.csv`);
      if (!tabela) continue;
      const rows = lerCSV(tabela.toString('utf8'));
      if (rows.some(r => r.id === row.id)) return c;
    } catch { /* Histórico sem esta tabela. */ }
  }
  return '';
}
function atribuicoes(text, commits) {
  const out = new Map();
  let key = '', original = '', wanted = false;
  for (const line of text.split('\n')) {
    const m = /^([0-9a-f]{40,64}) (\d+) \d+(?: \d+)?$/.exec(line);
    if (m) { key = `${m[1]}:${m[2]}`; wanted = commits.has(m[1]); }
    else if (line.startsWith('filename ')) original = line.slice(9);
    else if (line.startsWith('\t') && wanted) out.set(`${key}:${original}`, (out.get(`${key}:${original}`) ?? 0) + 1);
  }
  return out;
}
export async function refeita(projeto, row, agora = new Date(), excluidos = []) {
  try {
    if (!row.base) return { valor: '', motivo: 'Base para retrabalho indisponível.' };
    const final = await commitDaLinha(projeto, row);
    if (!final) return { valor: '', motivo: 'Tarefa ainda sem commit final.' };
    await git(projeto, ['merge-base', '--is-ancestor', final, 'HEAD']);
    const base = await commitValido(projeto, row.base);
    const commits = new Set((await git(projeto, ['rev-list', `${base}..${final}`])).trim().split('\n').filter(Boolean));
    const inicio = Number((await git(projeto, ['show', '-s', '--format=%ct', final])).trim()) * 1000;
    const limite = inicio + 7 * 86400000;
    if (agora.getTime() < inicio) return { valor: '', motivo: 'Data do commit final no futuro.' };
    const ate = new Date(Math.min(limite, agora.getTime())).toISOString();
    const futuro = (await git(projeto, ['log', '-1', '--format=%H', `--before=${ate}`, 'HEAD'])).trim();
    if (!futuro) return { valor: '', motivo: 'Histórico para retrabalho indisponível.' };
    await git(projeto, ['merge-base', '--is-ancestor', final, futuro]);
    const ignorar = new Set(excluidos);
    const changes = (await diferencas(projeto, base, final)).filter(r => !ignorar.has(r.file) && !ignorar.has(r.antigo));
    const names = (await git(projeto, ['diff', '--no-ext-diff', '--no-textconv', '--name-status', '-z', '-M', final, futuro, '--'])).split('\0');
    const renames = new Map(), deleted = new Set();
    for (let i = 0; i < names.length && names[i];) {
      const status = names[i++], a = names[i++];
      if (status.startsWith('R') || status.startsWith('C')) { const b = names[i++]; if (status.startsWith('R')) renames.set(a, b); }
      else if (status === 'D') deleted.add(a);
    }
    let total = 0, restam = 0;
    for (const { file, adicionadas } of changes) {
      if (!adicionadas) continue;
      const original = atribuicoes(await git(projeto, ['blame', '-w', '-M', '--line-porcelain', final, '--', file]), commits);
      total += [...original.values()].reduce((a, b) => a + b, 0);
      if (deleted.has(file)) continue;
      const atual = atribuicoes(await git(projeto, ['blame', '-w', '-M', '--line-porcelain', futuro, '--', renames.get(file) ?? file]), commits);
      for (const [key, n] of original) restam += Math.min(n, atual.get(key) ?? 0);
    }
    if (!total) return { valor: '', motivo: 'Nenhuma linha atribuível à tarefa.' };
    if ((total - restam) / total >= 0.5) return { valor: 'sim', motivo: '' };
    if (agora.getTime() >= limite) return { valor: 'não', motivo: '' };
    return { valor: '', motivo: 'Aguardando sete dias.' };
  } catch { return { valor: '', motivo: 'Histórico para retrabalho indisponível.' }; }
}
