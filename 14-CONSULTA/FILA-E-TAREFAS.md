# Fila e tarefas escritas

Consulte para trabalho longo, várias tarefas seguidas ou execução sem o Alisson.

## Anatomia de um prompt para o executor

Todo prompt sai completo, pronto para colar, sem depender de contexto do chat. Estrutura fixa:

1. **Pedido de estimativa:** "Antes de começar, me diga quanto tempo vai levar."
2. **Título e objetivo** em uma linha.
3. **Diagnóstico** com nomes reais de arquivos, classes, tokens e valores encontrados no código.
4. **Leitura obrigatória antes de começar:** `AGENTS.md`, `HANDOFF.md`, a fila (`00-LEIA-PRIMEIRO.md`), o design system e os relatórios das tarefas relacionadas. Rodar `git status` e `git log`.
5. **Especificação**, em blocos:
   - layout desktop e mobile;
   - conteúdo exato (textos prontos, em português revisado);
   - de onde vêm os dados (sempre dos JSON em `dados/`, nunca escritos à mão no HTML);
   - movimento (só transform e opacity, easing único, pausa fora da tela, respeito a movimento reduzido);
   - acessibilidade (papéis ARIA, teclado, foco visível, contraste AA);
   - o que criar como componente novo no design system;
   - se o site tem idiomas: a mudança vale para todas as versões.
6. **Proibições específicas**: não inventar dados, não usar imagens geradas por IA de pessoas reais, não copiar código de terceiros, não rodar processos lentos que não foram pedidos.
7. **Critério de aceite**: o que precisa ser verdade para a tarefa estar pronta.
8. **Finalização padrão** (sempre igual):
   1. rodar o script de montagem e confirmar que roda de novo sem gerar diferença;
   2. testar em 1440, 1024, 760 e 390px, com prints antes e depois;
   3. atualizar o `HANDOFF.md` antes do commit;
   4. commit adicionando arquivo por arquivo (nunca `git add .`) e push na branch principal;
   5. confirmar a publicação;
   6. relatório final e linha no RESUMO.
9. **Revisão final**, quando o pedido vem do cliente: depois de publicar, conferir item por item na página publicada ("Revisão final obrigatória" em [PEDIDOS-DO-CLIENTE.md](PEDIDOS-DO-CLIENTE.md)).
10. **Roteiro de teste do Alisson**: 3 a 6 passos para ele fazer no celular depois da entrega, com o que observar em cada um ("Teste de verdade" em [05-PROGRESSAO.md](../05-PROGRESSAO.md)).
11. **Relatório final no chat** sempre com: arquivos alterados, testes, migrações aplicadas e resultado do dry-run (quando houver banco), status do push com o hash, decisões tomadas sem o Alisson e inconsistências encontradas.

Preferências do Alisson para prompts:
- sempre completos ("não, pô, traga completo");
- sempre lembrando o design system;
- sempre com HANDOFF atualizado e enviado ao GitHub (é o backup do projeto);
- sem travessões, linguagem direta;
- um prompt só por pedido: quando chegam vários ajustes seguidos, o Claude junta tudo num único prompt e avisa qual prompt anterior deixou de valer;
- quando o Alisson cola um prompt para conferir, o Claude aponta exatamente o que trocar.

## A fila de tarefas em arquivos

Criada porque os executores atingem limite de uso em momentos diferentes. Com a fila, o trabalho passa de um para o outro sem o Alisson precisar reexplicar nada.

**Onde fica:** `referencias/fila-.../` (pasta fora do Git e do deploy).

**O que tem:**
- `00-LEIA-PRIMEIRO.md`: as regras da fila.
- `12-nome-curto.md`, `13-nome-curto.md`, etc.: uma tarefa por arquivo, numerada, completa e independente.

**Ordem de execução escrita.** Quando a ordem não segue a numeração (ex.: a tarefa 07 de backup rodou depois da 10), o `00-LEIA-PRIMEIRO.md` diz a ordem por extenso. Correção pequena de uma tarefa usa letra (`07a`, `09b`) em vez de renumerar tudo.

**Versões que sobem.** Tarefa que sobe a versão de alguma coisa (termo de uso, esquema, API, service worker) confere antes qual versão a última entrega usou. No app da Kemuel, duas tarefas reivindicaram o termo v1.2; a segunda foi corrigida para v1.3 antes de rodar.

**O que não depende do Alisson vem primeiro.** Quando ele pede "faça o que não precisa de mim", a fila põe antes tudo que o executor faz sozinho e por último as tarefas que dependem dele (cadastrar segredo, aprovar, testar no celular). A tarefa que depende dele diz "pare no passo N e me avise". Melhor ainda: quando dá, o Alisson faz o passo dele antes (ex.: cadastrar as chaves), e o Claude manda o executor pular a espera.

**Pedido adiado não se perde.** Ideia que o Alisson deixa para depois vai para `referencias/ideias-para-depois.md`, com a data, a recomendação do Claude e o que conferir antes de retomar. Não vira tarefa enquanto ele não pedir.

**Como o Claude cria as tarefas:** escreve cada prompt completo como arquivo `.md` e grava direto na pasta do computador do Alisson pela conexão do app de desktop. Também atualiza a tabela do `00-LEIA-PRIMEIRO.md` a cada tarefa nova. Prints e documentos que originaram o pedido vão junto, numa pasta de referência datada, e a tarefa aponta para eles.

**Regras permanentes no topo do 00-LEIA-PRIMEIRO.md.** Toda vez que o Alisson define algo que vale para sempre ("aplique também nas traduções", "não rode a exportação sem eu pedir", "diga quanto tempo vai levar"), o Claude grava como regra permanente, com data, no topo do arquivo. Assim vale mesmo quando um prompt esquece de repetir, e um prompt antigo que contradiz a regra perde força.

**Conteúdo do 00-LEIA-PRIMEIRO.md:**
- regras permanentes, com data;
- tabela das tarefas com peso (leve, médio, pesado);
- "antes de começar": ler AGENTS e HANDOFF, rodar `git status` e `git log`, terminar trabalho sem commit de uma tarefa anterior, conferir o RESUMO para saber onde retomar, informar a estimativa de tempo;
- "para cada tarefa": ler inteira, design system, testes, HANDOFF, commit e push, relatório, linha no RESUMO;
- "trabalhar sem o Alisson": não perguntar, decidir pelo mais coerente com o HANDOFF e registrar a decisão para revisão;
- "se travar": desfazer só o que for daquela tarefa e não tiver commit, registrar no Backlog, seguir para a próxima;
- "se atrasar": avisar quando for passar de 1,5 vez o tempo estimado, com nova previsão e motivo;
- dependências entre tarefas;
- proibições (ações irreversíveis, force push, `git add .`, inventar dados, imagens não autorizadas, tirar o noindex);
- "ao terminar": resumo final e último push do HANDOFF.

**Comando para iniciar ou retomar:**
```
Leia referencias/fila-.../00-LEIA-PRIMEIRO.md e execute a fila de tarefas 12 a 22 seguindo exatamente as instruções desse arquivo, sem parar para perguntar.
```
