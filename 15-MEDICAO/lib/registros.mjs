import fs from 'node:fs/promises';
import path from 'node:path';
import { dentro, listar, linhasJSON, naJanela, instante } from './arquivos.mjs';

function sessaoNoCaminho(home, file, sessoes) {
  const parts = path.relative(path.join(home, 'projects'), file).split(path.sep);
  if (parts.length === 2) return sessoes.find(s => parts[1] === `${s}.jsonl`);
  if (parts.length >= 4 && parts[2] === 'subagents' && /^agent-.*\.jsonl$/.test(parts.at(-1))) return sessoes.find(s => parts[1] === s);
  return undefined;
}
export async function arquivosClaude(home, sessoes) {
  const lista = await listar(path.join(home, 'projects'));
  return { legivel: lista.legivel, files: lista.files.filter(file => {
    if (!file.endsWith('.jsonl')) return false;
    return !!sessaoNoCaminho(home, file, sessoes);
  }) };
}
export async function ultimaPergunta(home, sessao, agora) {
  if (!sessao) return '';
  const lista = await arquivosClaude(home, [sessao]);
  let ultima = '';
  for (const file of lista.files.filter(f => path.basename(f) === `${sessao}.jsonl`)) {
    try {
      await linhasJSON(file, r => {
        if (r.type === 'user' && r.origin?.kind === 'human' && instante(r.timestamp) <= instante(agora) && (!ultima || instante(r.timestamp) > instante(ultima))) ultima = r.timestamp;
      }, { aceitar: line => line.includes('"human"') });
    } catch { return ''; }
  }
  return ultima;
}
function consumo(usage, campos) {
  if (!usage || campos.some(c => !Number.isFinite(usage[c]) || usage[c] < 0)) return null;
  return campos.map(c => usage[c]);
}
const textoRegistro = v => typeof v === 'string' ? v.trim() : '';
const juntar = valores => [...valores].sort().join('+');
export async function claude(home, tarefa, sobreposta) {
  const vazio = { novos: '', reaproveitados: '', saida: '', modelo: '' };
  if (!tarefa.sessoes.length) return { ...vazio, motivo: 'Sessão Claude indisponível.' };
  if (sobreposta) return { ...vazio, motivo: 'Sessão Claude com tarefas sobrepostas.' };
  const lista = await arquivosClaude(home, tarefa.sessoes);
  if (!lista.legivel) return { ...vazio, motivo: 'Registros Claude indisponíveis.' };
  const encontrados = new Set(), consumidos = new Set(), respostas = new Map();
  const modelos = new Set(), comModelo = new Set();
  let invalido = false;
  for (const file of lista.files) {
    const sessao = sessaoNoCaminho(home, file, tarefa.sessoes);
    if (path.basename(file) === `${sessao}.jsonl`) encontrados.add(sessao);
    try {
      await linhasJSON(file, r => {
        if (r.type !== 'assistant' || !naJanela(r.timestamp, tarefa.inicio, tarefa.fim)) return;
        const id = r.message?.id;
        const modelo = textoRegistro(r.message?.model);
        if (modelo && modelo !== '<synthetic>') { modelos.add(modelo); if (id) comModelo.add(id); }
        if (!id || !Object.hasOwn(r.message || {}, 'usage')) return;
        const u = consumo(r.message?.usage, ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens']);
        if (!u) { invalido = true; return; }
        consumidos.add(sessao);
        const anterior = respostas.get(id);
        respostas.set(id, anterior ? u.map((valor, i) => Math.max(valor, anterior[i])) : u);
      }, { desde: tarefa.inicio, aceitar: line => line.includes('"assistant"') && (line.includes('"usage"') || line.includes('"model"')) });
    } catch { invalido = true; }
  }
  if (invalido || tarefa.sessoes.some(s => !encontrados.has(s) || !consumidos.has(s))) return { ...vazio, motivo: 'Sessão Claude sem registro ou consumo completo.' };
  let novos = 0, reaproveitados = 0, saida = 0;
  for (const u of respostas.values()) { novos += u[0] + u[1]; reaproveitados += u[2]; saida += u[3]; }
  const motivo = !modelos.size ? 'Modelo Claude indisponível.' : [...respostas.keys()].some(id => !comModelo.has(id)) ? 'Modelo Claude ausente em parte do consumo.' : '';
  return { novos, reaproveitados, saida, modelo: juntar(modelos), motivo };
}
export async function trabalhos(home) {
  const lista = await listar(path.join(home, 'plugins', 'data', 'codex-openai-codex', 'state'));
  const jobs = [];
  for (const file of lista.files.filter(f => /^task-.*\.json$/.test(path.basename(f)) && path.basename(path.dirname(f)) === 'jobs')) {
    try {
      const r = JSON.parse(await fs.readFile(file, 'utf8'));
      if (typeof r.id !== 'string') continue;
      jobs.push(Object.fromEntries(['id', 'jobClass', 'status', 'threadId', 'sessionId', 'workspaceRoot', 'createdAt', 'startedAt', 'completedAt'].map(k => [k, r[k] ?? ''])));
    } catch { return { jobs, legivel: false }; }
  }
  // Plugin não instalado ou trabalhos antigos apagados não provam consumo zero.
  // Rollouts do plugin sem vínculo são detectados separadamente.
  const existe = await fs.stat(path.join(home, 'plugins', 'data', 'codex-openai-codex', 'state')).then(() => true, e => e.code === 'ENOENT' ? false : true);
  return { jobs, legivel: lista.legivel || !existe };
}
export function unirTrabalhos(anteriores, atuais) {
  const map = new Map(anteriores.map(j => [j.id, j]));
  for (const job of atuais) map.set(job.id, job);
  return [...map.values()];
}
export function trabalhoDaTarefa(job, tarefa) {
  return tarefa.sessoes.includes(job.sessionId) && job.workspaceRoot && dentro(job.workspaceRoot, tarefa.projeto) && naJanela(job.startedAt, tarefa.inicio, tarefa.fim);
}
export function emAndamento(job, tarefa) {
  return ['running', 'queued'].includes(job.status) && tarefa.sessoes.includes(job.sessionId) && job.workspaceRoot && dentro(job.workspaceRoot, tarefa.projeto) && naJanela(job.startedAt || job.createdAt, tarefa.inicio, tarefa.fim);
}
export async function codex(home, tarefa, jobs, sobreposta, jobsLegiveis = true) {
  const vazio = { novos: '', reaproveitados: '', saida: '', rodadas: '', modelo: '', raciocinio: '' };
  const relevantes = jobs.filter(j => trabalhoDaTarefa(j, tarefa));
  const ids = new Set(relevantes.map(j => j.threadId));
  const antigos = new Set();
  let rodadas = relevantes.filter(j => j.jobClass === 'task').length;
  const arvores = await Promise.all([listar(path.join(home, 'sessions')), listar(path.join(home, 'archived_sessions'))]);
  const existentes = await Promise.all(['sessions', 'archived_sessions'].map(n => fs.stat(path.join(home, n)).then(() => true, e => e.code !== 'ENOENT')));
  if (!existentes[0] || arvores.some((a, i) => existentes[i] && !a.legivel)) return { ...vazio, motivo: 'Registros Codex indisponíveis.' };
  if (!jobsLegiveis) return { ...vazio, motivo: 'Trabalhos Codex indisponíveis.' };
  const threads = new Map();
  let falha = false;
  for (const file of arvores.flatMap(a => a.files).filter(f => /^rollout-.*\.jsonl$/.test(path.basename(f)))) {
    let meta, contexto;
    try {
      const lido = await linhasJSON(file, r => {
        if (r.type === 'session_meta') {
          contexto = undefined;
          const p = r.payload;
          if (p?.id && p?.cwd) {
            meta = { id: p.id, cwd: p.cwd, originator: p.originator };
            if (!threads.has(meta.id)) threads.set(meta.id, { ...meta, registros: new Map(), invalido: false });
          }
          return;
        }
        if (r.type === 'turn_context' && meta) {
          contexto = { modelo: textoRegistro(r.payload?.model), raciocinio: textoRegistro(r.payload?.effort), horario: instante(r.timestamp) };
          return;
        }
        if (r.type !== 'token_usage_record' || !meta || !naJanela(r.timestamp, tarefa.inicio, tarefa.fim)) return;
        const p = r.payload, t = threads.get(meta.id);
        if (p?.thread_id !== meta.id || !p.response_id) { t.invalido = true; return; }
        const u = consumo(p.usage, ['input_tokens', 'cached_input_tokens', 'output_tokens']);
        if (!u || u[1] > u[0]) { t.invalido = true; return; }
        const anterior = t.registros.get(p.response_id);
        const modelos = anterior?.modelos || new Set(), raciocinios = anterior?.raciocinios || new Set();
        // O contexto pode começar antes da janela, mas nunca depois do consumo.
        if (contexto && contexto.horario <= instante(r.timestamp)) {
          if (contexto.modelo) modelos.add(contexto.modelo);
          if (contexto.raciocinio) raciocinios.add(contexto.raciocinio);
        }
        t.registros.set(p.response_id, { uso: u, modelos, raciocinios });
      }, { desde: tarefa.inicio, aceitar: line => line.includes('"session_meta"') || line.includes('"turn_context"') || line.includes('"token_usage_record"') });
      // O nome também comprova que o rollout existe, mesmo quando é anterior à janela.
      if (!lido) for (const id of ids) if (path.basename(file).endsWith(`-${id}.jsonl`)) antigos.add(id);
    } catch { falha = true; }
  }
  if (falha) return { ...vazio, motivo: 'Registros Codex indisponíveis.' };
  let novos = 0, reaproveitados = 0, saida = 0, direto = false, orfao = false, desconhecido = false, pastaIncerta = false;
  const respostasVistas = new Map();
  for (const id of ids) if (!threads.has(id) && !antigos.has(id)) desconhecido = true;
  for (const t of threads.values()) {
    if (!ids.has(t.id)) {
      const noProjeto = dentro(t.cwd, tarefa.projeto);
      if ((!noProjeto && !dentro(tarefa.projeto, t.cwd)) || !t.registros.size) continue;
      const vinculos = jobs.filter(j => j.threadId === t.id);
      if (vinculos.length) continue; // Outra conversa ou trabalho fora da janela.
      if (t.originator === 'Claude Code') { orfao = true; continue; }
      direto = true;
      if (!noProjeto) { pastaIncerta = true; desconhecido = true; continue; }
      if (sobreposta) { desconhecido = true; continue; }
    }
    if (t.invalido) desconhecido = true;
    for (const [id, registro] of t.registros) {
      const anterior = respostasVistas.get(id);
      if (anterior) {
        for (const modelo of registro.modelos) anterior.modelos.add(modelo);
        for (const raciocinio of registro.raciocinios) anterior.raciocinios.add(raciocinio);
        continue;
      }
      respostasVistas.set(id, registro);
      const u = registro.uso;
      novos += u[0] - u[1]; reaproveitados += u[1]; saida += u[2];
    }
  }
  if (orfao) return { ...vazio, motivo: 'Consumo do plugin sem trabalho correspondente.' };
  if (desconhecido) return { ...vazio, rodadas, motivo: pastaIncerta ? 'Pasta do rollout não permite atribuir consumo ao projeto.' : direto && sobreposta ? 'Codex direto com tarefas sobrepostas.' : 'Rollout Codex ausente ou incompleto.' };
  const modelos = new Set(), raciocinios = new Set(), motivos = direto ? ['Consumo de Codex direto incluído sem rodada.'] : [];
  for (const registro of respostasVistas.values()) {
    for (const modelo of registro.modelos) modelos.add(modelo);
    for (const raciocinio of registro.raciocinios) raciocinios.add(raciocinio);
  }
  if (rodadas || respostasVistas.size) {
    if (!modelos.size) motivos.push('Modelo Codex indisponível.');
    else if ([...respostasVistas.values()].some(r => !r.modelos.size)) motivos.push('Modelo Codex ausente em parte do consumo.');
    if (!raciocinios.size) motivos.push('Raciocínio Codex indisponível.');
    else if ([...respostasVistas.values()].some(r => !r.raciocinios.size)) motivos.push('Raciocínio Codex ausente em parte do consumo.');
  }
  return { novos, reaproveitados, saida, rodadas, modelo: juntar(modelos), raciocinio: juntar(raciocinios), motivo: motivos.join(' ') };
}
