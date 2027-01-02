# 11. Melhoria contínua

Cada projeto termina deixando o framework um pouco melhor. A IA sugere, o Alisson aprova.

## Durante o projeto: anotar

O `HANDOFF.md` de todo projeto tem a seção **"Aprendizados para o framework"**. A IA anota na hora quando:
- o Alisson corrigiu a mesma coisa duas vezes;
- uma tarefa foi refeita;
- uma regra do framework atrapalhou, faltou ou foi ignorada;
- um componente, texto ou prompt funcionou tão bem que serve para outros;
- algo levou mais que o dobro do tempo previsto.

Uma linha basta:

`25/12/2026 | o que aconteceu | prova (commit, print, relatório) | sugestão | parte do framework`

A IA **não edita o framework** durante o projeto. Assim uma sessão não muda a regra que outra está usando.

## Quando revisar

- **Fim das fases 4 e 7** e no encerramento do projeto.
- **Na hora**, se o problema envolver segurança, perda de dado ou dinheiro.
- **A cada três meses**, uma limpeza geral.

Use o [prompt de melhoria](12-MODELOS/PROMPT-MELHORAR-FRAMEWORK.md).

## O que merece virar regra

A sugestão entra se responder "sim" às quatro:
1. Aconteceu em dois projetos, ou uma vez com prejuízo grande?
2. Serve para outros projetos? Se é só deste, vai para o `AGENTS.md` dele.
3. Dá para conferir se foi cumprida? "Capriche no visual" não dá; "testar em 390 px" dá.
4. Vale o que custa? Toda regra ocupa leitura em todos os projetos.

| O que aprendemos | Para onde vai |
|---|---|
| Regra de decisão | parte 01 a 09 |
| Erro com história | [10-LICOES.md](10-LICOES.md) |
| Pergunta que faltou no começo | [ficha do projeto](12-MODELOS/PROJETO-MODELO.md) |
| Algo que se repete | novo arquivo em `12-MODELOS` |
| Preferência de um cliente | `AGENTS.md` do projeto |

## Como aplicar

1. A IA mostra uma tabela: sugestão, prova, texto atual, texto novo e efeito esperado.
2. O Alisson aprova, muda ou recusa cada linha.
3. A IA altera **a regra antiga** em vez de escrever outra parecida.
4. Confere os links, o resumo no `00-LEIA-PRIMEIRO.md` e se nenhuma outra parte ficou contradizendo.
5. Sobe a versão e escreve uma linha no histórico.
6. Faz o commit e o push do framework.
7. No projeto de origem, marca o aprendizado como "aplicado na versão X" ou "recusado: motivo".

**Versão:** texto e correção sobem o último número (1.0.1). Regra nova sobe o do meio (1.1). Mudança que obriga projetos a se adaptarem sobe o primeiro (2.0).

Projeto em andamento continua com a versão anotada na ficha. Regra de segurança vale para todos na hora.

## Para não inchar

- `00-LEIA-PRIMEIRO.md` e a parte 13 até 8 mil caracteres cada. Partes 01 a 10, até 10 mil. O que é raro vai para `14-CONSULTA`.
- Regra que ninguém usou em três projetos é candidata a sair.
- Duas regras que dizem quase o mesmo viram uma.
- Exemplo só fica se explicar melhor do que a regra.

## Como saber se está melhorando

No encerramento, a IA responde na ficha, com dado do projeto:
1. Quantas tarefas foram refeitas, e por quê?
2. O que o Alisson precisou repetir?
3. Em que fase o projeto ficou parado, e esperando o quê?
4. Que parte do framework foi útil e qual foi ignorada?

Se as tarefas refeitas não diminuírem de um projeto para o outro, o framework está crescendo sem ajudar.

## Histórico de versões

| Versão | Data | Mudança | Origem |
|---|---|---|---|
| 1.16 | 02/01/2027 | Guia novo em `14-CONSULTA` para quando o Alisson está fora: o que fazer antes de ele sair, controle remoto e como mostrar as coisas no celular | Pedido do Alisson, no começo do sistema da Marizete |
| 1.15 | 30/12/2026 | Sonnet como padrão, `revisor-de-risco` em Opus, tarefa grande quebrada em partes (parte 02) e o medidor registrando modelo e raciocínio | Em 15 tarefas medidas, 41 das 45 correções vieram de 6 tarefas difíceis ou grandes |
| 1.14 | 30/12/2026 | A IA avisa quando a conversa fica longa e pede para abrir outra, com critério: já resumida, mais de três entregas ou assunto novo. Também no `CLAUDE.md` da pasta de projetos | Pedido do Alisson, depois de uma conversa longa no Atalhos |
| 1.13 | 29/12/2026 | O guia de artes e vídeos ganhou a parte de som: música livre, trecho certo, sons discretos e volume | Pedido do Alisson, depois do vídeo com música |
| 1.12 | 29/12/2026 | Guia novo em `14-CONSULTA` para arte e vídeo curto de divulgação: quem faz o quê, tempo de leitura e conferência | Pedido do Alisson, depois de divulgar um app |
| 1.11 | 29/12/2026 | Favicon próprio e título da aba entram na definição de pronto, no checklist de publicação e no modelo de `AGENTS.md`, que o Codex lê | O Claude e o Codex esqueciam em todo projeto |
| 1.10 | 29/12/2026 | Guia novo do Cloudflare Pages em `14-CONSULTA`, ao lado do da Vercel. A IA sempre pergunta ao Alisson qual hospedagem usar | Pedido do Alisson, depois de publicar um sistema de loja |
| 1.9 | 29/12/2026 | Medição de tokens, tempo e retrabalho por tarefa, feita por script em `15-MEDICAO`, sem IA; só informa até 10 tarefas reais. GitHub Actions e "Projeto novo" saíram da parte 13 para `14-CONSULTA` | Pedido do Alisson, testado em 8 tarefas já prontas |
| 1.8 | 28/12/2026 | Geral: ensaio numa cópia antes de mudar planilha em uso, busca de dado real antes do commit e conferência de teste antigo alterado. Só para sistema financeiro: guia novo com leitura grátis de comprovante e Compartilhar no Android e no iPhone | Projeto financeiro pessoal, aprovado pelo Alisson |
| 1.7 | 26/12/2026 | Novo guia em `14-CONSULTA`: o Claude altera e confere o Google Apps Script sozinho, pelo `clasp` | Pedido do Alisson, depois de funcionar no projeto financeiro pessoal |
| 1.6 | 25/12/2026 | Limite claro do que vai para o Codex, na parte 13 e no `CLAUDE.md` da pasta de projetos, que carrega em toda conversa | O Claude Code fazia código que era do Codex |
| 1.5 | 25/12/2026 | Novo guia da Vercel em `14-CONSULTA`; conferir se o repositório é privado antes do primeiro push; ver onde a peça vai ficar antes de desenhar; "Quem faz" em todo plano | `medidor-planos` e `medidor-celular` |
| 1.4 | 25/12/2026 | Passo a passo de projeto em andamento na parte 13; o iniciador usa um pedido para projeto novo e outro para projeto existente | Pedido do Alisson |
| 1.3 | 25/12/2026 | Tom de voz no `CLAUDE.md` da pasta de projetos, com cópia nos modelos para entrar no backup | Pedido do Alisson |
| 1.2 | 25/12/2026 | Menos gasto: casos raros das partes 02, 04 e 06 foram para `14-CONSULTA`; regras de economia na parte 13; limite para o HANDOFF; prompts de continuar projeto e enxugar HANDOFF | HANDOFFs com mais de 100 mil caracteres em três projetos |
| 1.1 | 25/12/2026 | Nova parte 13: como o Claude Code planeja, conversa e entrega, e o que faz com "leia essa pasta". Parte 02 com o plugin do Codex testado e a rotina no VS Code | Pedido do Alisson depois do teste no projeto do tio Carlinhos |
| 1.0 | 25/12/2026 | Primeira versão. O `metodo-de-trabalho-ia.md` foi dividido por assunto. Novas: filosofia, fases, desenho de banco, páginas, facilidade de uso, repasse entre Claude Code e Codex, melhoria contínua | Método e projetos até dez/2026 |
