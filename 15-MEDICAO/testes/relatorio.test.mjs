import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { executar } from '../lib/comandos.mjs';
import { abrirCSV, salvarCSV, escreverCSV, lerCSV, colunas } from '../lib/csv.mjs';
import { dentro, hash, listar, nomeSeguro, dataLocal, linhasJSON } from '../lib/arquivos.mjs';
import { git, refeita, codigo, textoOuCodigo, fotografia, diferencas } from '../lib/git.mjs';
import { mediana, primeira, relatorio } from '../lib/relatorio.mjs';
import { dia, hora, gravar, jsonl, g, commit, projeto, fixture, humano, resposta, claudeFile, job, uso, rollout, iniciar, fechar, hashes } from './apoio.mjs';

function linha(extra = {}) {
  return { ...Object.fromEntries(colunas.map(c => [c, ''])), id: 'id-ficticio', tarefa: 'Tarefa fictícia', tamanho: 'pequena', linhas: '1', claude_novos: '1000', claude_reaproveitados: '600', claude_saida: '200', codex_novos: '3000', codex_reaproveitados: '900', codex_saida: '400', tempo_min: '1.5', rodadas_codex: '1', correcoes: '0', refeita: 'não', ...extra };
}

test('relatório apresenta inteiros e milhares pt-BR em totais, medianas, quantidades e tarefas caras', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, Array.from({ length: 1234 }, (_, i) => linha({ id: `id-ficticio-${i}` })));
  const texto = await relatorio({ arquivo: file, agora: new Date(dia(10)) });
  for (const trecho of ['Tarefas: 1.234.', 'tokens novos + saída 4.600 (1.234 tarefas)', 'tokens reaproveitados 1.500', 'tempo em minutos 2', 'passaram de primeira: 1.234.', 'Tarefa fictícia: 4.600.']) assert.ok(texto.includes(trecho), trecho);
  assert.match(texto, /Tokens novos \+ saída somam/);
  assert.doesNotMatch(texto, /1,5|tempo_min|claude_novos|n=/);
});

test('relatório externo usa --projeto, agrupa campos, deduplica motivos e resume espera em uma linha', async t => {
  const f = await fixture(t), base = await g(f.p, ['rev-parse', 'HEAD']);
  await gravar(path.join(f.p, 'novo.ts'), 'export const a = 1;\nexport const b = 2;\n');
  const final = await commit(f.p, dia(2)), file = path.join(f.root, 'externo.csv');
  await salvarCSV(file, [
    linha({ id: 'id-espera', tarefa: 'Somente espera', base, commit: final, refeita: '', observacao: 'Aguardando sete dias. Aguardando sete dias.' }),
    linha({ id: 'id-incompleta', tarefa: 'Medição incompleta', base, commit: final, refeita: '', claude_novos: '', claude_reaproveitados: '', claude_saida: '', codex_novos: '', correcoes: '', observacao: 'Registros Claude indisponíveis. Registros Claude indisponíveis. Aguardando sete dias.' }),
  ]);
  const antes = await hashes(f.root);
  const texto = await executar(['relatorio', '--arquivo', file, '--projeto', f.p], f.env, new Date(dia(3)));
  assert.match(texto, /Retrabalho aguardando 7 dias: 2 tarefas\./);
  assert.equal(texto.match(/aguardando 7 dias/g)?.length, 1);
  const faltou = texto.split('O que não deu para medir:')[1];
  assert.doesNotMatch(faltou, /Somente espera|retrabalho após a entrega|Aguardando sete dias/);
  assert.ok(faltou.includes(`${path.basename(f.p)} / Medição incompleta`));
  assert.match(faltou, /consumo do Claude \(tokens novos, reaproveitados e de saída\)/);
  assert.match(faltou, /tokens novos do Codex/); assert.match(faltou, /correções na conferência/);
  assert.equal(faltou.match(/Registros Claude indisponíveis\./g)?.length, 1);
  assert.deepEqual(await hashes(f.root), antes);
  await assert.rejects(executar(['relatorio', '--projeto', f.p], f.env), /junto de --arquivo/);
  await gravar(path.join(f.p, 'novo.ts'), 'export const a = 100;\nexport const b = 200;\n'); await commit(f.p, dia(4));
  const csvAntes = await fs.readFile(file);
  const atualizado = await executar(['relatorio', '--arquivo', file, '--projeto', f.p], f.env, new Date(dia(5)));
  assert.match(atualizado, /não passaram: 2\./); assert.match(atualizado, /Retrabalho aguardando 7 dias: 0 tarefas\./);
  assert.deepEqual(await fs.readFile(file), csvAntes);
});

test('medianas ignoram vazio, mantêm zero e primeira tentativa respeita desconhecidos', () => {
  assert.deepEqual(mediana([null, 0, 10]), { valor: 5, n: 2 });
  assert.equal(primeira({ rodadas_codex: '0', correcoes: '', refeita: 'não' }), 'passaram de primeira');
  assert.equal(primeira({ rodadas_codex: '1', correcoes: '0', refeita: '', observacao: 'Aguardando sete dias.' }), 'aguardam 7 dias');
  assert.equal(primeira({ rodadas_codex: '1', correcoes: '', refeita: 'não' }), 'não dá para saber');
  assert.equal(primeira({ rodadas_codex: '2', correcoes: '', refeita: '' }), 'não passaram');
  assert.equal(primeira({ rodadas_codex: '', correcoes: '1', refeita: '' }), 'não passaram');
  assert.equal(primeira({ rodadas_codex: '', correcoes: '', refeita: 'sim' }), 'não passaram');
});

