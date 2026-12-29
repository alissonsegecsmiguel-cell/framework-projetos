import fs from 'node:fs/promises';
import { atomico } from './arquivos.mjs';

export const colunas = 'id;data;tarefa;tamanho;linhas;claude_novos;claude_reaproveitados;claude_saida;codex_novos;codex_reaproveitados;codex_saida;tempo_min;rodadas_codex;correcoes;refeita;base;commit;observacao'.split(';');
export function lerCSV(texto) {
  const rows = [];
  let row = [], field = '', quoted = false;
  const s = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      if (quoted && s[i + 1] === '"') { field += '"'; i++; }
      else quoted = !quoted;
    } else if (c === ';' && !quoted) { row.push(field); field = ''; }
    else if ((c === '\n' || c === '\r') && !quoted) {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(field); if (row.some(Boolean)) rows.push(row); row = []; field = '';
    } else field += c;
  }
  if (quoted) throw new Error('O CSV está incompleto. Nenhuma linha foi gravada.');
  if (field || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];
  const header = rows.shift();
  if (header.join(';') !== colunas.join(';') || rows.some(r => r.length !== colunas.length)) {
    throw new Error('O CSV tem colunas diferentes. Nenhuma linha foi gravada.');
  }
  return rows.map(r => Object.fromEntries(header.map((c, i) => [c, r[i]])));
}
export function escreverCSV(rows) {
  const cell = v => {
    const s = String(v ?? '');
    return /[;"\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return '\uFEFF' + [colunas.join(';'), ...rows.map(r => colunas.map(c => cell(r[c])).join(';'))].join('\r\n') + '\r\n';
}
export async function abrirCSV(file) {
  try { return lerCSV(await fs.readFile(file, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return []; throw e; }
}
export async function salvarCSV(file, rows) { await atomico(file, escreverCSV(rows)); }
