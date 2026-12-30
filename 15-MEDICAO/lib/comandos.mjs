import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { atomico, json, trava, canonico, destinoReal, dentro, igual, nomeSeguro, instante } from './arquivos.mjs';
import { abrirCSV, salvarCSV } from './csv.mjs';
import { inicioGit, fotografia, commitValido, refeita } from './git.mjs';
import { ultimaPergunta, trabalhos, unirTrabalhos, trabalhoDaTarefa, emAndamento } from './registros.mjs';
import { medirTarefa } from './medicao.mjs';
import { relatorio } from './relatorio.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const permitidos = {
  iniciar: ['projeto', 'nome'], entrega: ['projeto', 'id'], fechar: ['projeto', 'id'], cancelar: ['projeto', 'id'],
  medir: ['projeto', 'nome', 'sessao', 'desde', 'ate', 'base', 'commit', 'saida'], relatorio: ['pasta', 'arquivo', 'projeto'],
};
export function argumentos(args) {
  const comando = args[0], op = {};
  if (!permitidos[comando]) throw new Error('Use iniciar, entrega, fechar, cancelar, medir ou relatorio.');
  for (let i = 1; i < args.length; i += 2) {
    const flag = args[i];
    if (!flag?.startsWith('--') || !permitidos[comando].includes(flag.slice(2)) || !args[i + 1] || args[i + 1].startsWith('--') || flag.slice(2) in op) throw new Error('Confira as opções do comando no LEIA-ME.');
    op[flag.slice(2)] = args[i + 1];
  }
  return { comando, op };
}
function selecionar(estado, projeto, sessao, id) {
  const abertas = estado.tarefas.filter(t => !t.fim && !t.cancelada && igual(t.projeto, projeto));
  if (id) {
    const t = abertas.find(t => t.id === id);
    if (!t) throw new Error('Tarefa aberta não encontrada.');
    return t;
  }
  const daSessao = abertas.filter(t => sessao && t.sessoes.includes(sessao));
  if (daSessao.length === 1) return daSessao[0];
  if (!daSessao.length && abertas.length === 1) return abertas[0];
  if (!abertas.length) throw new Error('Não há tarefa aberta neste projeto.');
  throw new Error('Há mais de uma tarefa aberta. Informe --id.');
}
export async function executar(args, env = process.env, agora = new Date()) {
  const { comando, op } = argumentos(args);
  const claudeHome = env.MEDICAO_CLAUDE_HOME || path.join(os.homedir(), '.claude');
  const codexHome = env.MEDICAO_CODEX_HOME || path.join(os.homedir(), '.codex');
  const estadoDir = path.resolve(env.MEDICAO_ESTADO || path.join(raiz, '.estado'));
  const stateFile = path.join(estadoDir, 'tarefas.json');
  const sessao = env.CLAUDE_CODE_SESSION_ID || '';
  const horario = agora.toISOString();
  if (comando === 'relatorio') {
    if (op.projeto && !op.arquivo) throw new Error('Use --projeto junto de --arquivo no relatório.');
    const projeto = op.projeto ? await canonico(op.projeto) : undefined;
    if (projeto && !(await fs.stat(projeto)).isDirectory()) throw new Error('Informe uma pasta de projeto.');
    const estado = await json(stateFile, { tarefas: [] });
    return relatorio({ pasta: path.resolve(op.pasta || path.join(raiz, '..', '..')), arquivo: op.arquivo, projeto, agora, tarefasConhecidas: estado.tarefas });
  }
  if (!op.projeto) throw new Error('Informe --projeto com a pasta do projeto.');
  const projeto = await canonico(op.projeto);
  if (!(await fs.stat(projeto)).isDirectory()) throw new Error('Informe uma pasta de projeto.');
  if (comando === 'medir') {
    for (const k of ['nome', 'sessao', 'desde', 'ate', 'base', 'commit', 'saida']) if (!op[k]) throw new Error(`Informe --${k}.`);
    if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(op.desde) || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(op.ate) || !Number.isFinite(instante(op.desde)) || !Number.isFinite(instante(op.ate)) || instante(op.desde) > instante(op.ate)) throw new Error('Informe um intervalo ISO válido.');
    const saida = await destinoReal(path.resolve(op.saida));
    if (dentro(saida, projeto)) throw new Error('A saída precisa ficar fora do projeto.');
    const nome = nomeSeguro(op.nome);
    const base = await commitValido(projeto, op.base), commit = await commitValido(projeto, op.commit);
    const estado = await json(stateFile, { tarefas: [], jobs: [] });
    const atuais = await trabalhos(claudeHome), jobs = unirTrabalhos(estado.jobs, atuais.jobs);
    const t = { id: randomUUID(), nome, projeto, sessoes: [op.sessao], inicio: op.desde, fim: op.ate, base, commit };
    const row = await medirTarefa(t, { claudeHome, codexHome, jobs, tarefas: estado.tarefas, jobsLegiveis: atuais.legivel, agora });
    await trava(`${saida}.trava`, async () => {
      const rows = await abrirCSV(saida);
      await salvarCSV(saida, [...rows, row]);
    });
    return 'Tarefa passada medida. CSV gravado fora do projeto.';
  }
  return trava(path.join(estadoDir, 'operacao.trava'), async () => {
    const estado = await json(stateFile, { tarefas: [], jobs: [] });
    const salvar = () => atomico(stateFile, JSON.stringify(estado, null, 2) + '\n');
    if (comando === 'cancelar') {
      const t = selecionar(estado, projeto, sessao, op.id);
      t.cancelada = horario;
      await salvar();
      return 'Tarefa cancelada. Nenhuma linha foi gravada no CSV.';
    }
    const atuais = await trabalhos(claudeHome);
    estado.jobs = unirTrabalhos(estado.jobs, atuais.jobs);
    if (comando === 'iniciar') {
      const nome = nomeSeguro(op.nome);
      if (estado.tarefas.some(t => !t.fim && !t.cancelada && igual(t.projeto, projeto) && (sessao ? t.sessoes.includes(sessao) : t.sessoes.length === 0))) throw new Error('Já há tarefa aberta para este projeto e esta sessão.');
      const fechadas = estado.tarefas.filter(t => t.fim && !t.cancelada && sessao && t.sessoes.includes(sessao));
      const ultimoFim = fechadas.map(t => t.fim).sort((a, b) => instante(b) - instante(a))[0];
      let inicio = await ultimaPergunta(claudeHome, sessao, horario) || horario;
      if (ultimoFim && instante(ultimoFim) > instante(inicio)) inicio = ultimoFim;
      const git = await inicioGit(projeto);
      const t = { id: randomUUID(), nome, projeto, sessoes: sessao ? [sessao] : [], inicio, fim: '', ...git };
      estado.tarefas.push(t); await salvar();
      return `Tarefa iniciada. Id: ${t.id}`;
    }
    const t = selecionar(estado, projeto, sessao, op.id);
    if (sessao && !t.sessoes.includes(sessao)) t.sessoes.push(sessao);
    if (instante(horario) < instante(t.inicio)) throw new Error('O relógio está antes do início da tarefa.');
    // Preserva a conversa e os vínculos observados mesmo se a gravação do CSV falhar.
    await salvar();
    const janela = { ...t, fim: horario };
    if (comando === 'entrega') {
      let arquivos = null;
      try { arquivos = await fotografia(projeto); } catch { /* Sem Git: fotografia desconhecida. */ }
      const relevantes = estado.jobs.filter(j => trabalhoDaTarefa(j, janela));
      const ultimoFim = Math.max(...relevantes.map(j => instante(j.completedAt)).filter(Number.isFinite));
      const confiavel = !!arquivos && !relevantes.some(j => !j.completedAt) && (!Number.isFinite(ultimoFim) || !Object.values(arquivos).some(f => f.mtime > ultimoFim));
      t.entrega = { horario, arquivos, confiavel };
      await salvar();
      return confiavel ? 'Entrega registrada.' : 'Entrega registrada. Fotografia não confiável para contar correções.';
    }
    if (estado.jobs.some(j => emAndamento(j, janela))) throw new Error('Há trabalho Codex rodando ou na fila nesta tarefa. Aguarde terminar.');
    const csv = path.join(projeto, 'docs', 'MEDIDAS.csv');
    let fimRegistrado = horario;
    await trava(path.join(estadoDir, 'csv.trava'), async () => {
      const formato = {};
      const rows = await abrirCSV(csv, formato);
      const existente = rows.find(r => r.id === t.id);
      if (existente) fimRegistrado = t.fechamentoPendente || (existente.data.includes('T') && Number.isFinite(instante(existente.data)) ? existente.data : horario);
      else {
        t.fechamentoPendente = horario;
        await salvar();
        for (const row of rows) {
          // A migração do cabeçalho preserva todos os valores antigos.
          if (formato.antigo || row.refeita) continue;
          const anterior = estado.tarefas.find(t => t.id === row.id);
          const r = await refeita(projeto, row, agora, Object.keys(anterior?.anteriores || {}));
          if (r.valor) { row.refeita = r.valor; row.observacao = row.observacao.replaceAll('Aguardando sete dias.', '').replaceAll('Tarefa ainda sem commit final.', '').trim(); }
        }
        rows.push(await medirTarefa(janela, { claudeHome, codexHome, jobs: estado.jobs, tarefas: estado.tarefas, jobsLegiveis: atuais.legivel, agora }));
        await salvarCSV(csv, rows);
      }
    });
    t.fim = fimRegistrado;
    delete t.fechamentoPendente;
    await salvar();
    return 'Tarefa fechada. Uma linha foi registrada em docs/MEDIDAS.csv.';
  });
}
