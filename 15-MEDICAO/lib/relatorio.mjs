import fs from 'node:fs/promises';
import path from 'node:path';
import { abrirCSV } from './csv.mjs';
import { refeita } from './git.mjs';

export const numero = v => v !== '' && v !== undefined && v !== null && Number.isFinite(Number(v)) ? Number(v) : null;
export function somar(row, fields) {
  const values = fields.map(f => numero(row[f]));
  return values.includes(null) ? null : values.reduce((a, b) => a + b, 0);
}
export function mediana(values) {
  const a = values.filter(v => v !== null).sort((a, b) => a - b), n = a.length;
  return { valor: n ? (a[Math.floor((n - 1) / 2)] + a[Math.floor(n / 2)]) / 2 : null, n };
}
export function primeira(row, motivo = row.observacao) {
  const r = numero(row.rodadas_codex), c = numero(row.correcoes);
  if ((r !== null && r > 1) || (c !== null && c > 0) || row.refeita === 'sim') return 'não passaram';
  const pronto = r !== null && r <= 1 && (r === 0 || c === 0);
  if (pronto && row.refeita === 'não') return 'passaram de primeira';
  if (pronto && motivo?.includes('Aguardando sete dias.')) return 'aguardam 7 dias';
  return 'não dá para saber';
}
const custo = row => somar(row, ['claude_novos', 'claude_saida', 'codex_novos', 'codex_saida']);
const reuso = row => somar(row, ['claude_reaproveitados', 'codex_reaproveitados']);
const inteiro = n => Math.round(n).toLocaleString('pt-BR');
const quantidade = n => `${inteiro(n)} ${n === 1 ? 'tarefa' : 'tarefas'}`;
const formatar = m => `${m.valor === null ? 'sem medida' : inteiro(m.valor)} (${quantidade(m.n)})`;
function por100Linhas(row) {
  const linhas = numero(row.linhas), tokens = custo(row);
  return linhas !== null && linhas > 0 && tokens !== null ? tokens / linhas * 100 : null;
}
function parteDasIAs(rows) {
  let claude = 0, codex = 0, n = 0;
  for (const row of rows) {
    if (custo(row) === null) continue;
    claude += somar(row, ['claude_novos', 'claude_saida']);
    codex += somar(row, ['codex_novos', 'codex_saida']);
    n++;
  }
  const total = claude + codex;
  const percentualClaude = total > 0 ? Math.round(claude / total * 100) : null;
  return { claude: percentualClaude, codex: percentualClaude === null ? null : 100 - percentualClaude, n };
}
function formatarParte(parte, mostrarQuantidade = true) {
  const valor = parte.claude === null ? `sem medida${parte.n ? ': consumo total zero' : ''}` : `Claude ${inteiro(parte.claude)}%; Codex ${inteiro(parte.codex)}%`;
  return valor + (mostrarQuantidade ? ` (${quantidade(parte.n)})` : '');
}
function grupo(label, rows) {
  return [
    `${label}:`,
    `  mediana de tokens novos + saída: ${formatar(mediana(rows.map(custo)))}`,
    `  mediana de tokens reaproveitados: ${formatar(mediana(rows.map(reuso)))}`,
    `  mediana do tempo em minutos: ${formatar(mediana(rows.map(r => numero(r.tempo_min))))}`,
    `  mediana de rodadas do Codex: ${formatar(mediana(rows.map(r => numero(r.rodadas_codex))))}`,
    `  mediana de tokens novos + saída por 100 linhas: ${formatar(mediana(rows.map(por100Linhas)))}`,
    `  parte de cada IA: ${formatarParte(parteDasIAs(rows))}`,
  ].join('\n');
}
const rotulos = {
  tamanho: 'tamanho da tarefa', linhas: 'linhas alteradas', tempo_min: 'tempo em minutos', rodadas_codex: 'rodadas do Codex',
  correcoes: 'correções na conferência', refeita: 'retrabalho após a entrega',
  claude_novos: 'tokens novos do Claude', claude_reaproveitados: 'tokens reaproveitados do Claude', claude_saida: 'tokens de saída do Claude',
  codex_novos: 'tokens novos do Codex', codex_reaproveitados: 'tokens reaproveitados do Codex', codex_saida: 'tokens de saída do Codex',
};
function camposAusentes(row, espera) {
  const campos = new Set(Object.keys(rotulos).filter(f => row[f] === '' || row[f] == null));
  if (espera) campos.delete('refeita');
  const labels = [];
  for (const [prefix, nome] of [['claude', 'Claude'], ['codex', 'Codex']]) {
    const trio = ['novos', 'reaproveitados', 'saida'].map(f => `${prefix}_${f}`);
    if (trio.every(f => campos.has(f))) {
      labels.push(`consumo do ${nome} (tokens novos, reaproveitados e de saída)`);
      for (const f of trio) campos.delete(f);
    }
  }
  return [...labels, ...[...campos].map(f => rotulos[f])];
}
function motivosUnicos(t) {
  const antigos = (t.row.observacao || '').split(/(?<=\.)\s+/).filter(s => s && !/^(Base para retrabalho|Tarefa ainda sem commit final|Data do commit final|Histórico para retrabalho|Nenhuma linha atribuível|Aguardando sete dias)/.test(s));
  const atual = !t.row.refeita && !t.espera ? t.motivo : '';
  return [...new Set([...antigos, atual].filter(Boolean))].join(' ');
}
export async function relatorio({ pasta, arquivo, projeto: projetoInformado, agora = new Date(), tarefasConhecidas = [] }) {
  if (projetoInformado && !arquivo) throw new Error('Use --projeto junto de --arquivo no relatório.');
  let files;
  if (arquivo) files = [path.resolve(arquivo)];
  else {
    const entries = await fs.readdir(pasta, { withFileTypes: true });
    files = entries.filter(e => e.isDirectory()).map(e => path.join(pasta, e.name, 'docs', 'MEDIDAS.csv'));
  }
  const tarefas = [];
  let errosCSV = 0;
  for (const file of files) {
    let rows;
    try { rows = await abrirCSV(file); } catch { errosCSV++; continue; }
    const projeto = projetoInformado ? path.resolve(projetoInformado) : path.dirname(path.dirname(file));
    for (const row of rows) {
      const anterior = tarefasConhecidas.find(t => t.id === row.id);
      const r = await refeita(projeto, row, agora, Object.keys(anterior?.anteriores || {}));
      const tamanho = row.tamanho === 'grande' && numero(row.linhas) > 1500 ? 'muito grande' : row.tamanho;
      const atual = { ...row, tamanho, refeita: r.valor || row.refeita };
      const motivo = atual.refeita ? '' : r.motivo;
      tarefas.push({ row: atual, projeto: path.basename(projeto), motivo, espera: !atual.refeita && motivo === 'Aguardando sete dias.' });
    }
  }
  const out = [`Tarefas: ${inteiro(tarefas.length)}.`, 'Tokens novos + saída somam os tokens novos e de resposta do Claude e do Codex; os reaproveitados ficam à parte.', 'Mediana é o valor do meio das tarefas com medida, sem contar campos vazios.', 'Por tamanho:'];
  for (const size of ['pequena', 'média', 'grande', 'muito grande', 'sem tamanho']) {
    const rows = tarefas.filter(t => (t.row.tamanho || 'sem tamanho') === size).map(t => t.row);
    if (rows.length) out.push(grupo(size, rows));
  }
  out.push('Por projeto:');
  for (const p of [...new Set(tarefas.map(t => t.projeto))].sort()) out.push(grupo(p, tarefas.filter(t => t.projeto === p).map(t => t.row)));
  const estados = ['passaram de primeira', 'não passaram', 'aguardam 7 dias', 'não dá para saber'];
  for (const e of estados) {
    const label = e === 'aguardam 7 dias' ? 'aguardam retrabalho para avaliar a primeira entrega' : e;
    out.push(`${label}: ${inteiro(tarefas.filter(t => primeira(t.row, t.motivo) === e).length)}.`);
  }
  out.push(`Retrabalho aguardando 7 dias: ${quantidade(tarefas.filter(t => t.espera).length)}.`);
  out.push('As 3 mais caras (tokens novos + saída):');
  const caras = tarefas.filter(t => custo(t.row) !== null).sort((a, b) => custo(b.row) - custo(a.row)).slice(0, 3);
  for (const t of caras) out.push(`${t.projeto} / ${t.row.tarefa}: ${inteiro(custo(t.row))}.`);
  if (!caras.length) out.push('Sem consumo completo para comparar.');
  out.push('Por tarefa:');
  for (const t of tarefas) {
    const normalizado = por100Linhas(t.row);
    out.push(`${t.projeto} / ${t.row.tarefa}:`);
    out.push(`  tokens novos + saída por 100 linhas: ${normalizado === null ? 'sem medida' : inteiro(normalizado)}`);
    out.push(`  parte de cada IA: ${formatarParte(parteDasIAs([t.row]), false)}`);
    if (t.row.claude_modelo) out.push(`  modelo do Claude: ${t.row.claude_modelo}`);
    if (t.row.codex_modelo) out.push(`  modelo do Codex: ${t.row.codex_modelo}`);
    if (t.row.codex_raciocinio) out.push(`  raciocínio do Codex: ${t.row.codex_raciocinio}`);
  }
  out.push('O que não deu para medir:');
  let faltam = false;
  for (const t of tarefas) {
    const fields = camposAusentes(t.row, t.espera);
    if (fields.length) { faltam = true; out.push(`${t.projeto} / ${t.row.tarefa}: ${fields.join(', ')}. ${motivosUnicos(t)}`.trim()); }
  }
  if (!faltam) out.push('Nenhum campo ausente.');
  if (errosCSV) out.push(`Arquivos CSV que não puderam ser lidos: ${inteiro(errosCSV)}.`);
  return out.join('\n');
}
