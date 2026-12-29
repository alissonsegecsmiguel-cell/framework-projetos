import { executar } from './lib/comandos.mjs';

try {
  console.log(await executar(process.argv.slice(2)));
} catch (error) {
  const conhecido = error instanceof Error && !error.code && !error.cmd && !error.stderr;
  console.error(conhecido ? error.message : 'Não foi possível concluir. Confira as pastas, os commits e a permissão de leitura ou gravação. A tarefa continua aberta se o fechamento falhou.');
  process.exitCode = 1;
}
