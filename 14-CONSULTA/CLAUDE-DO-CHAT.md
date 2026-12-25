# Claude do chat

Consulte quando o planejamento acontece fora do VS Code.

## Os papéis

| Quem | Papel | O que NÃO faz |
|---|---|---|
| **Alisson** | Decide. Aprova visual, conteúdo e prioridades. Traz referências, prints e dados reais. Faz a ponte com o cliente. | Não precisa escrever código nem prompt técnico. |
| **Claude (chat)** | Editor sênior, estrategista e "arquiteto". Diagnostica, propõe opções com recomendação, escreve prompts completos, cria tarefas na fila, prepara materiais (textos, imagens tratadas) e confere o resultado. | Não edita o código do site diretamente nem faz commit. Não inventa dados do cliente. |
| **Executores (Codex, Claude Code)** | Implementam no projeto, testam, atualizam o HANDOFF, fazem commit e push. | Não decidem sozinhos o que muda no produto, exceto quando a fila autoriza (e aí registram a decisão para revisão). |
| **Cliente e equipe** | Aprovam e pedem ajustes, fornecem conteúdo (fotos, textos, depoimentos), revisam traduções. | Não recebem código nem prévias técnicas: veem as páginas publicadas num endereço de revisão. |

**Exceção de dados.** Em projetos onde o conteúdo vive num arquivo de dados (ex.: `dados/fluxo.json` do fluxo da LCC), o Alisson pode autorizar o Claude a editar e fazer commit **só nesse arquivo**. A exceção fica escrita no `AGENTS.md` com o caminho exato, e o executor passa a rodar `git pull` antes de cada tarefa e nunca sobrescreve esse arquivo. Código e design system continuam só com os executores.

A separação é proposital. O chat pensa e revisa; o executor constrói. Assim, quando um executor trava ou atinge o limite de uso, o outro continua sem perder nada, porque o "cérebro" do projeto está escrito em arquivos, não na memória de uma conversa.

## O que o Claude consegue acessar

1. **O repositório no GitHub (quando é público).** O Claude consulta o código real antes de propor qualquer coisa: procura o token ou a classe que causa um problema, lê os arquivos de dados, mede o peso das páginas, confere os últimos commits e procura no HTML publicado se uma mudança realmente entrou.
2. **A pasta do projeto no computador do Alisson, pelo app de desktop.** Por ela o Claude:
   - lê e grava arquivos de referência (prints, protótipos, PDFs);
   - cria e atualiza as tarefas da fila;
   - lê `git log`, `git status`, o HANDOFF e os relatórios dos executores para saber onde o trabalho está;
   - abre os prints que o executor gerou para revisar o visual;
   - grava materiais prontos (imagens tratadas, textos aprovados) para o executor só encaixar;
   - nunca edita o código do site por esse caminho e não faz commit.
3. **Arquivos enviados no chat** (prints, PDFs, documentos, transcrições). O Claude lê, extrai texto, separa o que é fato e o que é exemplo.
4. **Pesquisa na web**, para dúvidas técnicas e para conferir licenças de imagens.
5. **Tratamento de imagem e comparações visuais** no próprio ambiente do Claude: recortes, montagens, miniaturas, comparação de cores lado a lado.
6. **Protótipos publicados como página.** Quando um visual é difícil de descrever em texto, o Claude monta um protótipo navegável, o Alisson aprova, e o arquivo vai para `referencias/` para o executor reconstruir dentro do design system.
7. **Sites publicados e painéis abertos no navegador do app**, quando o Alisson permite: conferir uma página em produção, ler uma tela de configuração. O Claude não digita senha nem chave; quando o passo é do Alisson, ele preenche.

O que o Claude **não** alcança: o `localhost` do computador do Alisson e o terminal dele. Para o Alisson não precisar abrir terminal, o projeto ganha atalhos `.bat` de dois cliques em `referencias/` (ex.: abrir o projeto local no navegador).

Projeto com Vite, React ou Next não abre com dois cliques no `index.html`: a página fica em branco porque precisa de servidor. Isso não é defeito. O atalho `.bat` liga o servidor e abre o navegador, e o README avisa. Se o servidor recusar a ligar dizendo que outro já está rodando, pode ser uma trava antiga deixada por um teste do executor (no Vite, em `node_modules/.vite/lock/`): mover o arquivo da trava resolve.

**Projeto de outra pasta como referência.** O executor normalmente só enxerga a pasta do projeto em que está. Para reaproveitar código, regras ou fixtures de outro projeto, o Claude copia os arquivos necessários para `referencias/<projeto>-codigo/` (fora do Git), sem `.env`, chaves, planilhas ou valores reais, e a tarefa aponta para essa cópia.

Quando o passo é do Alisson (painel da Vercel, do Supabase, DNS no Registro.br, segredos no GitHub), "ajudar não é fazer, é trazer o que é para fazer": o Claude entrega o passo a passo com os nomes exatos dos campos e botões, um passo por vez quando for longo, e confere pelo print.
