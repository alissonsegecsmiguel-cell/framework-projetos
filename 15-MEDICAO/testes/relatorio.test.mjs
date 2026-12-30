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
  for (const trecho of ['Tarefas: 1.234.', 'tokens novos + saída: 4.600 (1.234 tarefas)', 'tokens reaproveitados: 1.500', 'tempo em minutos: 2', 'passaram de primeira: 1.234.', 'Tarefa fictícia: 4.600.']) assert.ok(texto.includes(trecho), trecho);
  assert.match(texto, /Tokens novos \+ saída somam/);
  assert.doesNotMatch(texto, /1,5|tempo_min|claude_novos|n=/);
});

test('grupos usam mediana por 100 linhas e participação sobre a soma, com duas medidas por tarefa', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, [
    linha({ id: 'id-a', tarefa: 'Primeira fictícia', linhas: '100', claude_novos: '80', claude_saida: '20', codex_novos: '0', codex_saida: '0' }),
    linha({ id: 'id-b', tarefa: 'Segunda fictícia', linhas: '300', claude_novos: '0', claude_saida: '0', codex_novos: '700', codex_saida: '200' }),
    linha({ id: 'id-incompleta', tarefa: 'Consumo incompleto', linhas: '1', claude_novos: '9999', codex_saida: '' }),
  ]);
  const antes = await hashes(f.root);
  const texto = await relatorio({ arquivo: file });
  const blocos = [texto.split('pequena:\n')[1].split('Por projeto:')[0], texto.split(`Por projeto:\n${path.basename(f.p)}:\n`)[1].split('passaram de primeira:')[0]];
  for (const bloco of blocos) {
    assert.match(bloco, /mediana de tokens novos \+ saída por 100 linhas: 200 \(2 tarefas\)/);
    assert.match(bloco, /parte de cada IA: Claude 10%; Codex 90% \(2 tarefas\)/);
    assert.equal(bloco.trim().split('\n').length, 6);
    for (const l of bloco.trim().split('\n')) assert.equal(l.includes(';'), l.includes('parte de cada IA'));
  }
  const porTarefa = texto.split('Por tarefa:\n')[1].split('O que não deu para medir:')[0];
  assert.ok(porTarefa.includes(`${path.basename(f.p)} / Primeira fictícia:\n  tokens novos + saída por 100 linhas: 100\n  parte de cada IA: Claude 100%; Codex 0%`));
  assert.ok(porTarefa.includes(`${path.basename(f.p)} / Segunda fictícia:\n  tokens novos + saída por 100 linhas: 300\n  parte de cada IA: Claude 0%; Codex 100%`));
  assert.match(porTarefa, /Consumo incompleto:\n  tokens novos \+ saída por 100 linhas: sem medida\n  parte de cada IA: sem medida/);
  assert.deepEqual(await hashes(f.root), antes);
});

test('por 100 linhas exclui linhas vazias e zero, mantém consumo zero e não exige tokens de cache', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, [
    linha({ id: 'id-zero', tarefa: 'Consumo zero', linhas: '100', claude_novos: '0', claude_saida: '0', codex_novos: '0', codex_saida: '0' }),
    linha({ id: 'id-cache', tarefa: 'Sem cache informado', linhas: '100', claude_novos: '25', claude_saida: '25', codex_novos: '25', codex_saida: '25', claude_reaproveitados: '', codex_reaproveitados: '' }),
    linha({ id: 'id-sem-linhas', tarefa: 'Linhas vazias', linhas: '', claude_novos: '100', claude_saida: '0', codex_novos: '0', codex_saida: '0' }),
    linha({ id: 'id-linhas-zero', tarefa: 'Linhas zero', linhas: '0', claude_novos: '0', claude_saida: '0', codex_novos: '100', codex_saida: '0' }),
    linha({ id: 'id-vazio', tarefa: 'Novos vazios', linhas: '100', claude_novos: '' }),
  ]);
  const texto = await relatorio({ arquivo: file });
  assert.match(texto, /mediana de tokens novos \+ saída por 100 linhas: 50 \(2 tarefas\)/);
  assert.match(texto, /parte de cada IA: Claude 50%; Codex 50% \(4 tarefas\)/);
  const porTarefa = texto.split('Por tarefa:\n')[1].split('O que não deu para medir:')[0];
  assert.match(porTarefa, /Consumo zero:\n  tokens novos \+ saída por 100 linhas: 0\n  parte de cada IA: sem medida: consumo total zero/);
  for (const nome of ['Linhas vazias', 'Linhas zero', 'Novos vazios']) assert.ok(porTarefa.includes(`${nome}:\n  tokens novos + saída por 100 linhas: sem medida`));
  assert.match(porTarefa, /Sem cache informado:\n  tokens novos \+ saída por 100 linhas: 100\n  parte de cada IA: Claude 50%; Codex 50%/);
});

test('percentuais arredondados somam 100 e grupos sem consumo não inventam percentuais', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, [linha({ claude_novos: '1', claude_saida: '0', codex_novos: '7', codex_saida: '0' })]);
  let texto = await relatorio({ arquivo: file });
  for (const match of texto.matchAll(/Claude (\d+)%; Codex (\d+)%/g)) assert.equal(Number(match[1]) + Number(match[2]), 100);
  assert.match(texto, /Claude 13%; Codex 87%/);
  await salvarCSV(file, [linha({ claude_novos: '', codex_saida: '' })]);
  texto = await relatorio({ arquivo: file });
  assert.match(texto, /mediana de tokens novos \+ saída por 100 linhas: sem medida \(0 tarefas\)/);
  assert.match(texto, /parte de cada IA: sem medida \(0 tarefas\)/);
  assert.doesNotMatch(texto, /\d+%/);
  await salvarCSV(file, [linha({ claude_novos: '0', claude_saida: '0', codex_novos: '0', codex_saida: '0' })]);
  texto = await relatorio({ arquivo: file });
  assert.match(texto, /parte de cada IA: sem medida: consumo total zero \(1 tarefa\)/);
  assert.doesNotMatch(texto, /\d+%/);
});

test('relatório lista os tamanhos na ordem pequena, média, grande, muito grande e sem tamanho', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, ['muito grande', '', 'grande', 'média', 'pequena'].map((tamanho, i) => linha({ id: `id-ficticio-${i}`, tamanho })));
  const texto = await relatorio({ arquivo: file });
  const tamanhos = texto.split('Por tamanho:\n')[1].split('Por projeto:')[0];
  const labels = tamanhos.split('\n').filter(l => l && !l.startsWith(' '));
  assert.deepEqual(labels, ['pequena:', 'média:', 'grande:', 'muito grande:', 'sem tamanho:']);
});

test('relatório separa tarefas antigas acima de 1500 linhas sem regravar o CSV', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, [linha({ id: 'id-1500', tamanho: 'grande', linhas: '1500' }), linha({ id: 'id-1501', tamanho: 'grande', linhas: '1501' })]);
  const antes = await fs.readFile(file);
  const texto = await relatorio({ arquivo: file });
  const tamanhos = texto.split('Por tamanho:\n')[1].split('Por projeto:')[0];
  assert.match(tamanhos, /^grande:\n  mediana de tokens novos \+ saída: 4\.600 \(1 tarefa\)/);
  assert.match(tamanhos, /\nmuito grande:\n  mediana de tokens novos \+ saída: 4\.600 \(1 tarefa\)/);
  assert.deepEqual(await fs.readFile(file), antes);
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

test('relatório mostra modelos e raciocínio conhecidos por tarefa e lê CSV antigo sem gravar', async t => {
  const f = await fixture(t), file = path.join(f.p, 'docs/MEDIDAS.csv');
  await salvarCSV(file, [
    linha({ id: 'id-modelos', tarefa: 'Modelos conhecidos', claude_modelo: 'claude-ficticio-a+claude-ficticio-b', codex_modelo: 'codex-ficticio-a+codex-ficticio-b', codex_raciocinio: 'high+medium' }),
    linha({ id: 'id-vazios', tarefa: 'Sem modelos' }),
    linha({ id: 'id-parcial', tarefa: 'Somente raciocínio', codex_raciocinio: 'high' }),
  ]);
  const antes = await fs.readFile(file), texto = await relatorio({ arquivo: file });
  const porTarefa = texto.split('Por tarefa:\n')[1].split('O que não deu para medir:')[0];
  const conhecidos = porTarefa.split('Modelos conhecidos:\n')[1].split(' / Sem modelos:')[0];
  assert.match(conhecidos, /modelo do Claude: claude-ficticio-a\+claude-ficticio-b/);
  assert.match(conhecidos, /modelo do Codex: codex-ficticio-a\+codex-ficticio-b/);
  assert.match(conhecidos, /raciocínio do Codex: high\+medium/);
  const vazios = porTarefa.split('Sem modelos:\n')[1].split(' / Somente raciocínio:')[0];
  assert.doesNotMatch(vazios, /modelo do|raciocínio do/);
  const parcial = porTarefa.split('Somente raciocínio:\n')[1];
  assert.match(parcial, /raciocínio do Codex: high/); assert.doesNotMatch(parcial, /modelo do/);
  assert.deepEqual(await fs.readFile(file), antes);
  const antiga = linha({ tarefa: 'Tarefa antiga' }), cs = colunas.slice(0, 18);
  const legado = '\uFEFF' + cs.join(';') + '\r\n' + cs.map(c => antiga[c]).join(';') + '\r\n';
  await gravar(file, legado);
  const rel = await relatorio({ arquivo: file });
  assert.match(rel, /Tarefas: 1\./); assert.match(rel, /Tarefa antiga/); assert.match(rel, /tokens novos \+ saída: 4\.600/);
  assert.doesNotMatch(rel, /modelo do|raciocínio do|CSV que não puderam/);
  assert.equal(await fs.readFile(file, 'utf8'), legado);
});

