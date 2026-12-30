# 02. Integração de IA

Como Alisson, Claude, Claude Code e Codex trabalham juntos sem depender da memória de uma conversa.

## Escolha o modo

| Modo | Quando usar | Como funciona |
|---|---|---|
| **Direto no VS Code** | trabalho do dia a dia, com o Alisson por perto | Alisson conversa com o Claude Code na pasta do projeto. Ele diagnostica, faz ou repassa ao Codex, confere e envia. |
| **Fila** | várias tarefas seguidas, trabalho longo ou sem o Alisson | O Claude do chat escreve as tarefas em arquivos. O executor roda uma por vez. |

A separação da tabela "Os papéis" em [CLAUDE-DO-CHAT.md](14-CONSULTA/CLAUDE-DO-CHAT.md) vale para o **Claude do chat**, que pensa e confere. O Claude Code é executor e pode planejar e editar.

## Quem pega cada trabalho no modo direto

| Trabalho | Quem faz |
|---|---|
| Entender o projeto, planejar, texto de interface, decisão de tela | Claude Code |
| Ajuste pequeno | quem já está com o projeto aberto; repassar custa mais do que fazer |
| Código que passa do limite de "Quem escreve o código", na [parte 13](13-COMO-CONDUZIR.md) | Codex, com o Claude Code conferindo |
| Revisão antes de publicar, ou mudança em banco, dinheiro e permissão | a IA que **não** fez o código |
| Uma das duas sem limite | a outra continua pelo `HANDOFF.md` |

Regras do repasse:
1. Uma IA por vez altera a pasta. Duas ao mesmo tempo apagam o trabalho uma da outra.
2. O pedido leva objetivo, arquivos, regras do `AGENTS.md`, design system, proibições e critério de aceite. A outra IA não viu a conversa.
3. Quem repassou confere o `git diff` e os testes. "Feito" não é prova.
4. Só quem coordena faz o commit.
5. O Codex chamado pelo Claude Code é executor: não faz commit, não faz push e não chama outra IA.
6. No máximo duas idas e voltas no mesmo problema. Depois disso, mostre ao Alisson o que trava.

## Modelos, revisor de risco e tarefa grande

**Tarefa grande** (mais de umas 600 linhas) **ou que mexe em banco ou dado real** é quebrada em partes antes de ir para o Codex. Cada parte tem o seu critério de pronto, e a seguinte só vai depois de a anterior ser conferida.

**Modelo do Claude Code:** Sonnet é o padrão, nas configurações de usuário. Projeto de dinheiro ou dado sensível pode abrir em Opus, com `"model": "opus"` no `.claude/settings.json` dele. Trabalho simples pede modelo mais leve; sugira o mais forte para plano difícil, dinheiro, permissão e banco. Escolher com `/model` muda o padrão das próximas conversas. Não use `/advisor` nem `opusplan`.

**Em Sonnet:**
- Mudança em dinheiro, permissão, login, banco, dado real ou cópia de segurança: antes do commit, chame o agente `revisor-de-risco` (Opus, só leitura) e passe o pedido, os arquivos, o trecho alterado e as regras do projeto. Ele não roda o Git.
- Plano grande, defeito que já falhou uma vez ou código pesado sem o Codex: avise o Alisson para abrir a conversa em Opus.

**Em projeto que já abre em Opus,** não chame o revisor. **O Codex continua escrevendo o código pesado** nos dois casos.

O revisor mora na pasta de usuário (`~/.claude/agents/revisor-de-risco.md`). Cópia: [revisor-de-risco-MODELO.md](12-MODELOS/revisor-de-risco-MODELO.md).

## Usar o Codex pelo plugin

Instalar ou resolver problema: [INSTALAR-PLUGIN-CODEX.md](14-CONSULTA/INSTALAR-PLUGIN-CODEX.md). Não ligue a revisão automática ("review gate"): ela consome os dois limites.

| Para | Use |
|---|---|
| Passar uma tarefa | peça em português ou use `/codex:rescue` |
| Revisar o que mudou, sem alterar | `/codex:review` |
| Questionar uma decisão | `/codex:adversarial-review` |
| Ver andamento, resultado ou cancelar | `/codex:status`, `/codex:result`, `/codex:cancel` |

**Conversa nova ou a mesma?** Quando o plugin perguntar, tarefa nova começa conversa nova. Correção do que o Codex acabou de fazer continua a atual.

**Saber se o Codex trabalhou:** `/codex:status` mostra as tarefas e `/codex:result` mostra a resposta dele. O Claude também diz na entrega quem fez o quê.

## Dia de trabalho no VS Code

1. Abrir a pasta do projeto e uma conversa nova do Claude Code. Um assunto por conversa.
2. O Alisson diz o que quer, com as palavras dele e um print, se houver.
3. O Claude mostra o plano ([13-COMO-CONDUZIR.md](13-COMO-CONDUZIR.md)) e espera o "ok".
4. O Claude faz ou passa ao Codex, confere e testa.
5. O Claude atualiza o `HANDOFF.md`, faz o commit e o push, e entrega os passos de teste.
6. O Alisson testa. Ajuste continua na mesma conversa; assunto novo abre outra.

O Claude do chat continua útil para avaliar ideias, escrever copy, dar uma segunda opinião e revisar o framework. Tarefa clara de projeto vai direto ao VS Code: passar pelos dois gasta o limite duas vezes.

Sem o plugin, as duas extensões funcionam lado a lado no VS Code, uma por vez, com o `HANDOFF.md` no meio.

## Outros casos

| Situação | Consulte |
|---|---|
| Uma IA parou, pulou tarefa ou ficou sem limite | [EXECUTOR-TRAVOU.md](14-CONSULTA/EXECUTOR-TRAVOU.md) |
| O planejamento acontece no Claude do chat | [CLAUDE-DO-CHAT.md](14-CONSULTA/CLAUDE-DO-CHAT.md) |

## Como cada IA encontra este framework

- **Claude Code** lê os `CLAUDE.md` da pasta do projeto e das pastas acima. O `CLAUDE.md` de `C:\projetos claude` aponta para cá.
- **Codex** lê o `AGENTS.md` do projeto e um arquivo pessoal em `~/.codex/AGENTS.md`. Não lê o de `C:\projetos claude`. Por isso o `AGENTS.md` de todo projeto também aponta para cá.
- O `CLAUDE.md` do projeto usa `@AGENTS.md`, que carrega as regras direto. Só escrever "leia o AGENTS.md" depende de a IA resolver abrir o arquivo.
- O Codex para de carregar instruções perto de 32 KB somados. Mantenha o `AGENTS.md` abaixo de 10 KB e use links para o resto.

## Economizar o limite de uso dos executores

- **O que mais gasta é ler, não fazer.** Um HANDOFF de 400 linhas lido no começo de cada tarefa pesa mais do que a própria tarefa curta. Para tarefa pequena, o Claude escreve um **prompt enxuto**: ler só o `AGENTS.md`, a seção "Em andamento" do HANDOFF e o arquivo da tarefa; rodar só os testes que importam; relatório de até 10 linhas.
- **Registro local é com o Claude.** Relatório e linha no RESUMO que faltaram depois de um commit são escritos pelo Claude ("Quando um executor trava ou atinge o limite" em [EXECUTOR-TRAVOU.md](14-CONSULTA/EXECUTOR-TRAVOU.md), item 11).
- **Juntar pedidos parecidos numa tarefa só**, inclusive ampliando uma tarefa que ainda não começou ("Quando um executor trava ou atinge o limite" em [EXECUTOR-TRAVOU.md](14-CONSULTA/EXECUTOR-TRAVOU.md), item 6), em vez de abrir várias.
- **Melhoria que pode esperar, espera.** Quando a coisa já funciona e a tarefa só melhora uma mensagem ou um detalhe, o Claude diz isso e oferece deixar para quando o limite voltar.
- **Quando o limite acaba, nada se perde, só espera.** O Claude (chat) também para quando o limite dele acaba. Como tudo está em arquivos (fila, HANDOFF, RESUMO), a retomada começa conferindo commits e `git status`.
