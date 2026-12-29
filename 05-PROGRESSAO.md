# 05. Progressão

O projeto anda por fases. Cada uma termina com algo que dá para ver e uma condição para passar. A fase atual fica escrita em `docs/PROJETO.md`.

## As nove fases

| Fase | O que acontece | Só passa quando | Quem libera |
|---|---|---|---|
| **0. Ideia** | Definir o problema e procurar solução pronta | está claro para quem é e por que construir | Alisson |
| **1. Descoberta** | Responder à ficha, juntar conteúdo real, listar o que falta | `docs/PROJETO.md` preenchido e aprovado | Alisson |
| **2. Estrutura** | Pasta, repositório, `AGENTS.md`, `HANDOFF.md`, atalho para abrir | projeto abre e o primeiro push foi feito | IA |
| **3. Design** | Design system e catálogo de dois cliques | visual aprovado no catálogo | Alisson |
| **4. Protótipo** | Telas ou página navegável, com dado fictício ou conteúdo real | quem vai usar testou e a lista de ajustes acabou | Alisson e usuário |
| **5. Construção** | Funções reais, banco, login, integrações | critérios de aceite e testes passam | IA, com conferência |
| **6. Teste real** | Uso no aparelho certo, com contas de teste | ninguém travou nas tarefas principais | Alisson e usuário |
| **7. Publicação** | Domínio, segurança, backup, endereço final | checklist de publicação completo | Alisson |
| **8. Uso e melhoria** | Acompanhar, corrigir, colher lições | revisão do framework feita | Alisson |

**Voltar é permitido, pular escondido não.** Se o teste mostrar que a tela está errada, o projeto volta para a fase 4. Quando uma fase não se aplica, a ficha diz por quê.

## Fases por tipo de projeto

| Tipo | Caminho |
|---|---|
| Site ou página | 0 a 4, depois 5 (formulários e medição), 6, 7 e 8 |
| App ou sistema com banco | todas |
| Dashboard sobre planilha | todas; a fase 5 inclui conferir os números com a planilha |
| Mapa, fluxo ou documento | 0, 1, 2, 3 se tiver visual próprio, 4, 6, 7 e 8 |
| Ferramenta pessoal | 0, 1 em meia página, 2, 4, uma semana de uso, e só então 5 |

## Fase 0: perguntas antes de construir

1. Que problema isso resolve, e de quem?
2. Como a pessoa faz hoje?
3. Já existe pronto, grátis ou no que o Alisson já paga? Por que não serve?
4. Qual é a menor versão que já ajuda?
5. Quem vai cuidar depois de pronto?
6. O que faria a gente parar?

Se a pergunta 3 não tiver resposta, a próxima tarefa é pesquisar.

## Fase 7: checklist de publicação

- [ ] Nenhum `[a confirmar]` ou dado de exemplo visível.
- [ ] Textos, links, formulários e botões conferidos no endereço publicado.
- [ ] Celular de verdade testado.
- [ ] Favicon próprio, ícone para a tela de início do celular, título, descrição e imagem de compartilhamento corretos.
- [ ] `noindex` retirado, se a página deve aparecer no Google.
- [ ] Hospedagem permite o uso: comercial ou pessoal.
- [ ] Contas e domínio no nome de quem é dono, registrados no HANDOFF.
- [ ] Com login ou banco: "Checklist antes de liberar para as pessoas" de [SUPABASE.md](14-CONSULTA/SUPABASE.md) completo.
- [ ] O Alisson sabe como voltar à versão anterior.

## Sinais de que é hora de parar e conversar

- A fila cresce mais rápido do que o uso.
- A mesma função foi refeita duas vezes.
- O projeto depende há semanas de um conteúdo que ninguém pediu.
- Apareceu uma solução pronta que resolve a maior parte.

## Começar um projeto

1. Abra o [prompt de início](12-MODELOS/PROMPT-INICIAR-PROJETO.md) e cole no Claude Code.
2. A IA entrevista, preenche a [ficha](12-MODELOS/PROJETO-MODELO.md) e espera a aprovação.
3. Ela diz o tipo do projeto e a estrutura que vai usar, cria a pasta e faz o primeiro push.
4. Com login ou dados de pessoas, segurança, backup, banco ativo e e-mail entram na fila desde o começo.

**Projeto que já existe:** use o [prompt de adoção](12-MODELOS/PROMPT-ADOTAR-FRAMEWORK.md). Ele compara e propõe, sem apagar o que funciona.

## Tipos de projeto

| Tipo | Exemplos | Estrutura | Pronto quando |
|---|---|---|---|
| **Site e página** | site da Kemuel, portfólio | HTML com partials, `dados/*.json`, design system, Vercel com deploy a cada push, `noindex` até o conteúdo ser real | publicado, conferido nos 4 tamanhos, sem `[a confirmar]` visível |
| **Página para outra ferramenta** | páginas da Marcia (Figma, GreatPages) | código como fonte, exportação só quando o Alisson pedir, idiomas sempre juntos ("Sites em vários idiomas" em [07-PAGINAS-E-DESIGN.md](07-PAGINAS-E-DESIGN.md)) | as versões de todos os idiomas iguais na estrutura |
| **App com login e banco** | app da Kemuel, sistema da Rose, sistema financeiro | Next.js + Supabase + Vercel, ou React + Vite como site estático quando todo o servidor fica no Supabase (banco, login, Edge Functions); repositório **privado**, "Apps com login, banco e dados de pessoas (Supabase)" em [SUPABASE.md](14-CONSULTA/SUPABASE.md) inteira | testado no celular com conta de teste, backup restaurado com sucesso |
| **Sistema interno sobre planilha** | dashboards financeiros | a planilha é a fonte; o sistema lê e nunca grava sem pedido; credenciais fora do Git | os números batem com a planilha, conferidos linha a linha numa amostra |
| **Mapa, fluxo, organograma** | fluxo da LCC | tudo em `dados/*.json` com validador; mudar conteúdo = mudar dados; o Claude pode ser autorizado a editar só o JSON ("Os papéis" em [CLAUDE-DO-CHAT.md](14-CONSULTA/CLAUDE-DO-CHAT.md)) | validador passa e uma mudança de conteúdo não exige mexer em código |
| **Documento e apostila** | apostila de discipulado | texto aprovado como fonte, PDF gerado por script, número de versão e data no nome do arquivo, revisão de quem aprova o conteúdo | PDF aberto e conferido página a página, versão anterior guardada |
| **Ferramenta pessoal** | ferramenta celular-PC | a menor estrutura que funcione; mesmo assim HANDOFF e repositório | o Alisson usou no dia a dia por uma semana |

Em todos: HANDOFF, fila, design system com catálogo, commit arquivo por arquivo, nada sensível no Git.

## Teste de verdade

Teste automático aprovado não prova que funciona para quem vai usar.
- O executor testa em 1440, 1024, 760 e 390 px, com prints antes e depois, e mede o que a meta de uso da tarefa pedir.
- Projetos com login: o Alisson tem uma **conta de teste** separada da conta de administrador, e o roteiro usa as duas.
- Recurso de celular (instalar, notificação, câmera, QR Code) só está pronto depois de testado num celular de verdade, Android e iPhone quando der.
- Toda entrega termina com o **roteiro de teste do Alisson**: 3 a 6 passos curtos, na ordem em que ele vai fazer, com o que observar. O passo mais importante é usar a tela nova sem ler a ajuda e anotar onde travou.
