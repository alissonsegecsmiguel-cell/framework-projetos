# Framework de projetos do Alisson

Versão 1.16, de 02/01/2027. Vale para páginas, sites, sistemas, apps, dashboards e documentos feitos com IA.

**Todo projeto começa por este arquivo.** Ele resume cada parte e diz o que ler em cada situação. Leia só o que a tarefa pede: abrir tudo gasta limite à toa.

## Antes de começar qualquer trabalho

1. Leia esta página e a parte [13-COMO-CONDUZIR.md](13-COMO-CONDUZIR.md), que ensina a planejar e conversar com o Alisson.
2. O projeto já existe? Siga "Projeto em andamento", na parte 13.
3. O projeto é novo? Siga o [prompt de início](12-MODELOS/PROMPT-INICIAR-PROJETO.md). **Sem a ficha `docs/PROJETO.md` preenchida e aprovada, não se escreve código.**
4. Veja em que fase o projeto está ([05-PROGRESSAO.md](05-PROGRESSAO.md)) e abra as partes da tabela "O que ler".
5. Diga em até três linhas a fase, as partes que leu e quanto tempo a tarefa vai levar.

## As partes

| Parte | Resumo |
|---|---|
| [01-FILOSOFIA.md](01-FILOSOFIA.md) | Os princípios que decidem quando nenhuma regra resolve: simples para quem usa, pronto antes de construir, nada inventado, aprovado pelo uso. |
| [02-INTEGRACAO-DE-IA.md](02-INTEGRACAO-DE-IA.md) | Quem faz o quê entre Alisson, Claude, Claude Code e Codex. Como ligar os dois no VS Code, passar trabalho, retomar quando o limite acaba e gastar menos. |
| [03-ORGANIZACAO.md](03-ORGANIZACAO.md) | Pastas, nomes, Git e os arquivos que guardam a memória do projeto: `AGENTS.md`, `HANDOFF.md`, fila e relatórios. |
| [04-COMO-TRABALHAR.md](04-COMO-TRABALHAR.md) | O caminho de um pedido: diagnóstico, opções, tarefa, execução, conferência. Como escrever a tarefa e revisar a entrega. |
| [05-PROGRESSAO.md](05-PROGRESSAO.md) | As nove fases, da ideia ao uso, com o que precisa estar pronto para passar de uma para outra. Muda conforme o tipo de projeto. |
| [06-BANCO-DE-DADOS.md](06-BANCO-DE-DADOS.md) | Quando usar banco, como desenhar tabelas, permissões e mudanças seguras. |
| [07-PAGINAS-E-DESIGN.md](07-PAGINAS-E-DESIGN.md) | Como criar uma página, o design system, cores, fotos, depoimentos e sites em vários idiomas. |
| [08-SISTEMAS.md](08-SISTEMAS.md) | Telas que uma pessoa leiga usa sozinha, estados de tela, números e dinheiro. |
| [09-SEGURANCA.md](09-SEGURANCA.md) | O que nunca vai para o chat ou para o Git, e o que exige autorização do Alisson. |
| [10-LICOES.md](10-LICOES.md) | Erros que já aconteceram e a regra que saiu de cada um. |
| [11-MELHORIA-CONTINUA.md](11-MELHORIA-CONTINUA.md) | Como cada projeto melhora este framework, quem aprova e o histórico de versões. |
| [12-MODELOS](12-MODELOS/00-LEIA-PRIMEIRO.md) | Arquivos prontos para copiar e prompts prontos para colar. |
| [13-COMO-CONDUZIR.md](13-COMO-CONDUZIR.md) | **Sempre.** Como o Claude Code planeja, conversa, repassa ao Codex e entrega. O que fazer quando o Alisson diz "leia essa pasta". |
| [14-CONSULTA](14-CONSULTA/00-LEIA-PRIMEIRO.md) | Guias para casos específicos: Supabase, Vercel, Cloudflare Pages, sistemas financeiros, fila de tarefas, pedidos de cliente, plugin do Codex, IA que travou. **Só quando o caso aparecer.** |
| [15-MEDICAO](15-MEDICAO/LEIA-ME.md) | Mede tokens, tempo e retrabalho por tarefa. Para ver: `node 15-MEDICAO/medir.mjs relatorio`. |

## O que ler

| Trabalho | Leia |
|---|---|
| Projeto novo | 13, 14 "Projeto novo", 01, 03, 05 e o prompt de início |
| Página ou site | 07 |
| Tela de sistema ou app | 08; e 07 se mexer no design system |
| Tabela, login, permissão ou integração | 06 e 09 |
| Valores em dinheiro ou indicadores | 08, "Sistemas com dinheiro e números" |
| Sistema financeiro com comprovante, fatura ou lançamento pelo celular | 14, "Sistemas financeiros" |
| Conferir entrega | 04 |
| Fila de tarefas ou trabalho sem o Alisson | 14, "Fila e tarefas escritas" |
| Ajustes pedidos por cliente | 14, "Pedidos do cliente" |
| Alisson vai sair ou só responde pelo celular | 14, "Controle remoto" |
| Passar trabalho entre Claude Code e Codex, ou retomar | 02 |
| Publicar ou liberar para pessoas | 05 (fase 7) e 09; com login, o checklist de 14, "Supabase" |
| Escolher a hospedagem | **Pergunte sempre ao Alisson: Vercel ou Cloudflare.** Comparação em 14, "Cloudflare Pages" |
| Publicar na Vercel, guardar dados nela ou criar app instalável | 14, "Vercel" |
| Script do Google (planilha, agenda, e-mail) | 14, "Google Apps Script": o Claude altera sozinho |
| Correção pequena | só o `AGENTS.md` e o `HANDOFF.md` do projeto |
| Fim de fase ou de projeto | 11 |

## Quando duas regras não combinam

Vale esta ordem:
1. Segurança ([09-SEGURANCA.md](09-SEGURANCA.md)).
2. O que o Alisson acabou de pedir.
3. O `AGENTS.md` do projeto.
4. Este framework.

Uma regra do projeto pode ser diferente do framework. Nesse caso, o motivo fica escrito no `AGENTS.md`. A IA não muda o framework no meio de um projeto: registra a sugestão, como explica a parte 11.
