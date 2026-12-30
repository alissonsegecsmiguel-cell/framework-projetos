import { igual, instante, dataLocal } from './arquivos.mjs';
import { claude, codex, trabalhoDaTarefa } from './registros.mjs';
import { fotografia, correcoes, linhasTarefa, refeita } from './git.mjs';

export function sobrepoe(a, b) {
  return !a.cancelada && !b.cancelada && a.id !== b.id && instante(a.inicio) < instante(b.fim || '9999-01-01T00:00:00Z') && instante(b.inicio) < instante(a.fim || '9999-01-01T00:00:00Z');
}
export async function medirTarefa(tarefa, contexto) {
  const { claudeHome, codexHome, jobs, tarefas, jobsLegiveis = true } = contexto;
  const outras = tarefas.filter(t => sobrepoe(tarefa, t));
  const c = await claude(claudeHome, tarefa, outras.some(t => t.sessoes.some(s => tarefa.sessoes.includes(s))));
  const x = await codex(codexHome, tarefa, jobs, outras.some(t => igual(t.projeto, tarefa.projeto)), jobsLegiveis);
  const compartilhada = !tarefa.commit && outras.some(t => igual(t.projeto, tarefa.projeto));
  const l = compartilhada ? { linhas: '', tamanho: '', motivo: 'Tarefas sobrepostas no mesmo projeto impedem medir linhas, tamanho e correções.' } : await linhasTarefa(tarefa.projeto, tarefa.base, tarefa.commit, tarefa.commit ? null : tarefa.anteriores);
  const motivos = [c.motivo, x.motivo, l.motivo].filter(Boolean);
  let corrigidos = '';
  if (!tarefa.commit && !compartilhada) {
    const entrega = tarefa.entrega;
    if (!entrega) motivos.push('Sem fotografia de entrega.');
    else if (!entrega.confiavel || !entrega.arquivos) motivos.push('Fotografia de entrega não confiável.');
    else if (x.rodadas === '' || x.rodadas === 0) motivos.push('Correções sem rodada Codex conhecida.');
    else if (jobs.filter(j => trabalhoDaTarefa(j, tarefa)).some(j => instante(j.startedAt) > instante(entrega.horario) || !j.completedAt || instante(j.completedAt) > instante(entrega.horario))) motivos.push('Trabalho Codex posterior à entrega.');
    else {
      try { corrigidos = correcoes(entrega.arquivos, await fotografia(tarefa.projeto)); }
      catch { motivos.push('Arquivos para correções indisponíveis.'); }
    }
  }
  const row = {
    id: tarefa.id, data: dataLocal(tarefa.fim), tarefa: tarefa.nome, tamanho: l.tamanho, linhas: l.linhas,
    claude_novos: c.novos, claude_reaproveitados: c.reaproveitados, claude_saida: c.saida,
    codex_novos: x.novos, codex_reaproveitados: x.reaproveitados, codex_saida: x.saida,
    tempo_min: Math.round((instante(tarefa.fim) - instante(tarefa.inicio)) / 60000),
    rodadas_codex: x.rodadas, correcoes: corrigidos, refeita: '', base: tarefa.base ?? '', commit: tarefa.commit ?? '', observacao: '',
    claude_modelo: c.modelo, codex_modelo: x.modelo, codex_raciocinio: x.raciocinio,
  };
  const r = await refeita(tarefa.projeto, row, contexto.agora || new Date(), Object.keys(tarefa.anteriores || {}));
  row.refeita = r.valor;
  motivos.push(r.motivo);
  row.observacao = [...new Set(motivos.filter(Boolean))].join(' ');
  return row;
}
