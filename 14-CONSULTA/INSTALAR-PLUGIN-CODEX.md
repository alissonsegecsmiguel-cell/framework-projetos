# Instalar o plugin do Codex

O plugin oficial da OpenAI faz isso. Precisa do Node 18.18 ou mais novo, do Codex instalado e do login do ChatGPT. O uso conta no limite do Codex.

1. No VS Code, abra **a pasta do projeto**, e não `C:\projetos claude` inteira.
2. No painel do Claude, envie `/plugins`. Em **Marketplaces**, adicione `openai/codex-plugin-cc`. Em **Plugins**, instale **codex** para o usuário, assim vale em todos os projetos.
3. Reabra o VS Code e envie `/codex:setup`. Ele precisa dizer que o Codex está pronto e com login.
4. Teste a leitura e depois a gravação de um arquivo em `relatorios/`.
5. Deixe desligada a revisão automática ("review gate"). Ela pode criar uma conversa longa entre as duas IAs e consumir os limites.

Testado no computador do Alisson em 25/12/2026, pela extensão: leitura e gravação funcionaram. Se o painel não aceitar um comando, rode `claude` no terminal do VS Code e use `/plugin marketplace add openai/codex-plugin-cc` e `/plugin install codex@openai-codex`.
