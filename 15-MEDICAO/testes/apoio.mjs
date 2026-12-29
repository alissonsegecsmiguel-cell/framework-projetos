import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { executar } from '../lib/comandos.mjs';
import { abrirCSV } from '../lib/csv.mjs';
import { hash, listar } from '../lib/arquivos.mjs';

const exec = promisify(execFile);
const dia = n => new Date(Date.UTC(2020, 0, n, 12)).toISOString();
const hora = n => new Date(Date.UTC(2020, 0, 2, 12, 0, n)).toISOString();
const gravar = async (file, text) => { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, text); };
const jsonl = async (file, rows, final = '') => gravar(file, rows.map(r => JSON.stringify(r)).join('\n') + '\n' + final);
async function g(projeto, args, data = dia(1)) {
  return (await exec('git', ['--no-optional-locks', '-c', 'core.quotepath=false', '-C', projeto, ...args], {
    env: { ...process.env, GIT_AUTHOR_DATE: data, GIT_COMMITTER_DATE: data, GIT_AUTHOR_NAME: 'Teste', GIT_COMMITTER_NAME: 'Teste', GIT_AUTHOR_EMAIL: 'teste@example.invalid', GIT_COMMITTER_EMAIL: 'teste@example.invalid', GIT_CONFIG_NOSYSTEM: '1' }, windowsHide: true,
  })).stdout.trim();
}
async function commit(p, data = dia(1)) {
  await g(p, ['add', '.']); await g(p, ['commit', '-m', 'Alteração fictícia'], data);
  return g(p, ['rev-parse', 'HEAD']);
}
async function projeto(root, nome = 'app Á') {
  const p = path.join(root, nome); await fs.mkdir(p, { recursive: true });
  await g(p, ['init', '-b', 'main']);
  await g(p, ['config', 'core.autocrlf', 'false']);
  await gravar(path.join(p, 'base.js'), 'export const base = 1;\n');
  await commit(p);
  return p;
}
async function fixture(t) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'medicao-ficticia-'));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const ch = path.join(root, 'claude'), cx = path.join(root, 'codex'), estado = path.join(root, 'estado');
  for (const p of [path.join(ch, 'projects'), path.join(ch, 'plugins/data/codex-openai-codex/state'), path.join(cx, 'sessions')]) await fs.mkdir(p, { recursive: true });
  const p = await projeto(root);
  await jsonl(path.join(ch, 'projects/pasta-ficticia/sessao-a.jsonl'), [humano()]);
  const env = { MEDICAO_CLAUDE_HOME: ch, MEDICAO_CODEX_HOME: cx, MEDICAO_ESTADO: estado, CLAUDE_CODE_SESSION_ID: 'sessao-a' };
  const run = (args, seconds = 10, session = 'sessao-a') => executar(args, { ...env, CLAUDE_CODE_SESSION_ID: session }, new Date(hora(seconds)));
  const state = () => fs.readFile(path.join(estado, 'tarefas.json'), 'utf8').then(JSON.parse);
  const rows = () => abrirCSV(path.join(p, 'docs/MEDIDAS.csv'));
  return { root, ch, cx, estado, p, env, run, state, rows };
}
const humano = (seconds = 0) => ({ type: 'user', origin: { kind: 'human' }, timestamp: hora(seconds) });
function resposta(id, seconds, novos = 10) {
  return { type: 'assistant', timestamp: hora(seconds), sessionId: 'sessao-a', requestId: 'pedido-ficticio', cwd: 'ignorado', message: { id, usage: { input_tokens: novos, cache_creation_input_tokens: 2, cache_read_input_tokens: 3, output_tokens: 4 }, content: 'TEXTO FICTÍCIO QUE NÃO DEVE IR AO CSV' } };
}
const claudeFile = (f, s = 'sessao-a') => path.join(f.ch, 'projects/pasta-ficticia', `${s}.jsonl`);
async function job(f, extra = {}) {
  const j = { id: 'trabalho-a', jobClass: 'task', status: 'completed', threadId: 'thread-a', sessionId: 'sessao-a', workspaceRoot: f.p, createdAt: hora(1), startedAt: hora(2), completedAt: hora(5), ...extra };
  const file = path.join(f.ch, 'plugins/data/codex-openai-codex/state/projeto-ficticio/jobs', `task-${j.id}.json`);
  await gravar(file, JSON.stringify(j)); return { file, j };
}
function uso(id = 'resposta-a', seconds = 3, thread = 'thread-a') {
  return { type: 'token_usage_record', timestamp: hora(seconds), payload: { thread_id: thread, response_id: id, usage: { input_tokens: 100, cached_input_tokens: 40, output_tokens: 20 } } };
}
async function rollout(f, rows = [uso()], extra = {}) {
  const id = extra.id || 'thread-a';
  const file = path.join(f.cx, extra.archive ? 'archived_sessions' : 'sessions/2020/01/02', `rollout-ficticio-${id}.jsonl`);
  await jsonl(file, [{ type: 'session_meta', payload: { id, cwd: f.p, originator: 'Claude Code', ...extra } }, ...rows], '{"linha":');
  return file;
}
const iniciar = f => f.run(['iniciar', '--projeto', f.p, '--nome', 'Ajustar exemplo']);
const fechar = f => f.run(['fechar', '--projeto', f.p], 20);
async function hashes(root) {
  const { files } = await listar(root);
  return Object.fromEntries(await Promise.all(files.map(async p => [path.relative(root, p), hash(await fs.readFile(p))])));
}

export { dia, hora, gravar, jsonl, g, commit, projeto, fixture, humano, resposta, claudeFile, job, uso, rollout, iniciar, fechar, hashes };
