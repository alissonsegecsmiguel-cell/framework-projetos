# GitHub Actions pelo próprio Claude

Automações do GitHub (cópia semanal, banco ligado, verificações) são rodadas e conferidas pelo Claude, não pelo Alisson. O Alisson não copia erro de tela.
- **Preparar uma vez por computador:** instalar a ferramenta oficial (`winget install --id GitHub.cli -e`, uns 40 MB, não roda em segundo plano) e pedir ao Alisson o login pelo navegador (`gh auth login --web --scopes workflow`): ele abre `github.com/login/device`, cola o código e autoriza. Fica em `C:\Program Files\GitHub CLI\gh.exe`.
- **Ciclo:** `gh workflow run <arquivo>.yml --ref main`, `gh run watch <id> --exit-status`, e na falha `gh run view <id> --log-failed`. Corrigir, fazer commit e push, rodar de novo até ficar verde. Três tentativas sem progresso: parar e avisar.
- **Segredos:** os que o Claude pode saber (endereço do projeto, chave pública) ele mesmo grava com `gh secret set`. Senha de banco e senha de cópia o Alisson grava no painel ou com `gh secret set NOME` no terminal dele, que pede o valor sem mostrar. Ninguém consegue ler um segredo depois de gravado.
- Os logs do Actions aparecem para o Claude: script de automação nunca imprime conexão, senha ou dado de pessoa, só a etapa e a mensagem de erro.
