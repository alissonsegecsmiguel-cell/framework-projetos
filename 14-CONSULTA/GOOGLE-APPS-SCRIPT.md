# Google Apps Script pelo próprio Claude

Apps Script é o lugar do Google onde ficam os scripts que ligam planilha, agenda, e-mail e Drive. **O Claude lê, altera e confere o script sozinho, pela ferramenta oficial do Google, o `clasp`.** O Alisson não copia nem cola código.

## O que ainda é do Alisson

| Passo | Quando |
|---|---|
| Entrar na conta: `npx @google/clasp login` no terminal dele, e autorizar no navegador | uma vez por computador |
| Ligar a "API do Google Apps Script" em `script.google.com/home/usersettings` | uma vez por conta, se o `clasp` reclamar que ela está desligada |
| Executar a primeira vez e aceitar as permissões | script novo, ou versão que passa a usar outro serviço do Google |

Antes de pedir o login, veja se ele já existe: `npx -y @google/clasp list` mostra os projetos da conta.

## Ciclo de cada mudança

1. **Achar o projeto certo.** O código dele fica no endereço, depois de `/projects/`. Sem o endereço, use `clasp list` e baixe o candidato para conferir. Nome parecido não é prova. Na dúvida, pergunte.
2. **Baixar** em uma pasta temporária vazia, fora do projeto: `npx -y @google/clasp clone <código>`.
3. **Comparar** com a versão nova. Só siga se a diferença for a esperada: o Alisson pode ter mexido direto no Google.
4. **Guardar a versão atual**, fora do Git se tiver dado real.
5. **Testar** o código neste computador antes de enviar. Se ele muda planilha em uso, ensaie numa cópia, como em "Mudar um banco que já tem dados", na [parte 06](../06-BANCO-DE-DADOS.md).
6. **Enviar** com `npx -y @google/clasp push`. Ele troca o projeto inteiro: arquivo que não estiver na pasta some do Google. Mantenha todos os arquivos, os mesmos nomes e o `appsscript.json`.
7. **Conferir**: baixar de novo em outra pasta e comparar.
8. **Avisar o Alisson** do que mudou e de como ver o resultado.

## Bom saber

- O gatilho de horário criado pelo próprio script passa a usar o código novo sem ninguém executar nada. Gatilho novo, ou horário diferente, exige executar de novo a função que liga.
- Aplicativo da web publicado continua na versão antiga até ser publicada uma nova. Isso é publicar: pede o ok do Alisson.
- `clasp deployments` mostra o que está publicado. Link aberto a qualquer pessoa sem necessidade: avise e sugira arquivar.
- O `clasp` envia o código, mas não mostra se a agenda ou a planilha mudou. Sem outra forma de conferir, diga que não foi testado e onde o Alisson olha.

## Segurança

- Mexa só no projeto do pedido. A conta tem outros scripts, e o login alcança todos.
- O login fica em `.clasprc.json`, na pasta do usuário do Windows. Vale como senha: nunca mostrar, copiar ou mandar para o Git.
- Código de projeto, código de planilha, nomes e dados reais não entram em repositório público.
- Script que apaga, envia e-mail ou grava em dado real pede autorização antes, como na [parte 09](../09-SEGURANCA.md).
- Para cortar o acesso: `npx @google/clasp logout`.
