# 03. Organização

## Onde tudo fica

```
C:\projetos claude\
├── CLAUDE.md                 aponta para o framework
├── 00-FRAMEWORK\             este framework
├── nome-do-projeto\          um projeto por pasta, um repositório por projeto
└── ...
```

## Pasta de um projeto

```
nome-do-projeto\
├── AGENTS.md                 regras do projeto e link para o framework
├── CLAUDE.md                 só carrega o AGENTS.md
├── HANDOFF.md                memória: estado, decisões, pendências
├── README.md                 o que é e como abrir
├── .gitignore
├── docs\
│   ├── PROJETO.md            ficha: para quem, objetivo, tipo, fase
│   ├── DESIGN-SYSTEM.md      regras visuais
│   └── BANCO.md              só se houver banco
├── src\ ou páginas           o código
├── dados\                    conteúdo e informações públicas em JSON
├── referencias\              prints, arquivos do cliente, fila (fora do Git)
└── relatorios\               relatórios e prints dos testes (fora do Git)
```

Crie só o que o projeto usa. Página simples não precisa de `BANCO.md`.

## Nomes

| Item | Regra | Exemplo |
|---|---|---|
| Pasta de projeto nova | minúsculas, sem acento nem espaço | `sistema-tio-carlinhos` |
| Documento de regra | maiúsculas | `HANDOFF.md` |
| Código | o padrão da tecnologia | `contaDaPessoa.ts` |
| Rodada de pedidos do cliente | nome e data | `referencias/pedido-2026-12-25/` |
| Tarefa | número e assunto | `03-tela-de-clientes.md` |

Não renomeie projeto que já existe só para seguir a tabela: caminhos, atalhos e hospedagem podem quebrar.

## Git

1. Projeto novo nasce com repositório. **Privado** quando houver dado de pessoa, cliente ou dinheiro. Antes do primeiro push, abra o endereço sem login: se o repositório aparecer, está público. Os commits mostram o e-mail do autor.
2. `git status` antes de mexer. Alteração de origem desconhecida não se descarta.
3. Adicione arquivo por arquivo, nunca `git add .`.
4. Commit curto, em português, com um assunto só.
5. `HANDOFF.md` atualizado antes do commit e enviado no mesmo push.
6. Nada de force push nem reescrever histórico.

`referencias/` e `relatorios/` ficam fora do Git. Portanto **não têm backup no GitHub**: arquivo original que não dá para pedir de novo precisa de outra cópia.

## Um lugar para cada informação

| Informação | Lugar |
|---|---|
| Regra que vale sempre no projeto | `AGENTS.md` |
| O que está acontecendo e o que foi decidido | `HANDOFF.md` |
| Para quem é, objetivo e fase | `docs/PROJETO.md` |
| O que fazer agora, em detalhe | tarefa da fila |
| Prova do que foi feito | relatório |
| Ideia adiada | `referencias/ideias-para-depois.md` |
| Regra que serve para todos os projetos | este framework |

Não copie a mesma regra para dois lugares. Coloque um link.

**HANDOFF curto.** Ele é lido em toda conversa, então cada linha é paga várias vezes. Limite: 15 mil caracteres. No alto ficam "Estado atual" e "Em andamento". Tarefa terminada vira uma linha, e o detalhe vai para `docs/HISTORICO.md`, que ninguém lê sem motivo. Para arrumar um HANDOFF antigo, use o [prompt de enxugar](12-MODELOS/PROMPT-ENXUGAR-HANDOFF.md).

## Estrutura de projeto que sustenta o método

- `AGENTS.md` e `CLAUDE.md`: regras permanentes para qualquer executor.
- `HANDOFF.md`: memória do projeto.
- **Design system**: tokens, componentes, JS e um manual HTML com todos os componentes e a paleta. Toda mudança visual passa por ele.
- `partials/` e um script de montagem idempotente (gera as páginas finais a partir das partes).
- `dados/*.json`: fonte única de informações do cliente. O HTML nunca tem esses dados escritos à mão.
- Se houver idiomas: dicionários por idioma em `dados/` e uma lista de traduções pendentes de revisão.
- `referencias/` (com uma pasta datada para cada rodada de pedidos do cliente) e `relatorios/`: fora do Git e do deploy.
- Hospedagem com deploy automático a cada push na branch principal, com `noindex` controlado por um interruptor único nos dados enquanto houver conteúdo provisório.
- Uma página de revisão (mural) com os links das páginas para o cliente conferir, sem nada além disso.
- Todo projeto fica em `C:\projetos claude`, fora do OneDrive. A sincronização no meio de um `npm install` ou de um commit quebra arquivos.
- O design system, em qualquer tipo de projeto, tem um catálogo HTML que abre com dois cliques (visão geral e componentes, com barra lateral numerada, no formato do modelo da Kemuel), nunca uma rota dentro do sistema.

A estrutura acima é a de um site. Apps, sistemas, documentos e mapas têm variações na parte "Tipos de projeto" em [05-PROGRESSAO.md](05-PROGRESSAO.md).

## O HANDOFF.md

É a memória oficial do projeto, versionada no GitHub. Qualquer executor, em qualquer sessão, começa lendo esse arquivo.

**O que ele contém:**
- **Decisões registradas**, datadas e com o commit correspondente.
- **O que está concluído** e como foi testado.
- **Em andamento**, com detalhe suficiente para outra ferramenta retomar: linha de base, scripts criados, erro encontrado, causa provável, correção sugerida e plano restante.
- **Backlog**: o que parou, por quê, risco e como retomar.
- **Pendências do cliente**: dados, fotos, vídeos, aprovações.
- **Checklists**, como o de lançamento.
- **Quem pode o quê** (projetos com login): tabela com cada papel (visitante, cadastrado, membro, líder, administrador) e cada ação. Toda tarefa que mexe em permissão atualiza essa tabela.
- **Infraestrutura**: serviços usados (GitHub, Vercel, Supabase, Resend, domínio), em qual conta cada um foi criado, nomes das variáveis de ambiente e dos segredos, onde estão cadastrados. **Nunca os valores.**
- **Roteiro de teste atual**: o que o Alisson precisa testar no celular e com quais contas.

**Regras:**
- Atualizado antes de TODO commit.
- Sempre vai para o GitHub junto com a mudança.
- Decisões tomadas sem o Alisson ficam marcadas com "(decidido sem o Alisson, revisar)".
- Mudou uma decisão antiga? Atualiza a entrada, não deixa duas versões em conflito. Pendência resolvida sai do HANDOFF.

## O RESUMO.md e os relatórios

Ficam em `relatorios/fila/`, **fora do Git e do deploy** (pasta ignorada).

- `NN-relatorio.md`: relatório completo de cada tarefa (testes, medições, prints, evidências, tempo estimado e tempo real).
- `RESUMO.md`: uma linha por tarefa ("Tarefa 14 concluída", "Tarefa 07 no Backlog") e, no fim da fila, o resumo geral:
  - tarefas concluídas e no Backlog;
  - decisões tomadas sem o Alisson;
  - pendências que dependem dele;
  - o que olhar primeiro no site.

O RESUMO é o "marcador de página" da fila: se o limite de uso acabar no meio, a próxima sessão lê o RESUMO e começa da primeira tarefa que não está marcada como concluída.

Diferença prática: o **HANDOFF** é a memória do projeto (pública, permanente). O **RESUMO** é o diário da fila (local, operacional).
