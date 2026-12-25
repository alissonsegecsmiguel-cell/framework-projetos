# Executor travou

Consulte quando uma IA parou, pulou tarefa ou ficou sem limite.

## Quando um executor trava ou atinge o limite

1. O Alisson avisa no chat: "acabou o limite do Codex".
2. O Claude confere os últimos commits, o `git status` e o HANDOFF para saber exatamente o que foi publicado e o que ficou pela metade.
3. O Claude devolve o status e um **prompt de retomada** para o outro executor:
   - lista o que já está concluído (com o hash do commit);
   - lista o que falta, em ordem;
   - manda revisar as alterações sem commit (`git diff`), identificar de qual tarefa são, desfazer o que viola alguma regra e terminar o resto em vez de descartar;
   - repete as regras críticas do projeto.
4. **Tarefa nova no meio da fila:** o Claude grava o arquivo, atualiza o `00-LEIA-PRIMEIRO.md` e dá uma mensagem curta para colar no executor que já está rodando ("Acrescentei a tarefa 21; execute depois da 20").
5. **Tarefa executada errada:** o Claude não reescreve a anterior. Cria uma tarefa de correção pequena e específica.
6. **Tarefa enviada é tarefa congelada.** Não edite um arquivo de tarefa que o executor já pode ter lido: ele pode trabalhar com a versão antiga e a tarefa seguinte travar por falta de conteúdo. O que vier depois vira tarefa nova. **Exceção:** tarefa que está na fila mas que o executor ainda não começou (sem commit, sem relatório e sem alteração ligada a ela no `git status`) pode ser ampliada ou trocada, para juntar pedidos parecidos numa só. A versão antiga vai para `referencias/_substituidas/`, a tabela do `00-LEIA-PRIMEIRO.md` aponta para o arquivo novo, e o Alisson recebe a mensagem "atualizei a tarefa NN" para colar no executor.
7. **Executor pode pular tarefa.** Quando só o prompt da tarefa mais nova é enviado, a anterior pode ficar para trás. Depois de cada rodada, o Claude confere commits e relatório e devolve um prompt só com o que faltou.
8. **Executor parou dizendo que falta algo.** O Claude confere se a dependência existe mesmo e resolve a ordem. No app da Kemuel, o executor fez a parte do app antes da parte do site e parou porque o site ainda não estava atualizado; bastou mandar o prompt do site primeiro.
9. **Erro de ferramenta não é erro de tarefa.** "Queued follow-up changed before dispatch" no Codex quer dizer que a mensagem na fila não foi enviada. Reenviar, uma mensagem por vez.
10. **Erro escondido.** Quando um teste falha sem dizer o motivo (comum no GitHub Actions, porque os logs escondem segredos), a correção começa por uma tarefa que só faz o erro aparecer, sem expor valores. Depois vem a correção de verdade. Antes dessa tarefa, vale uma conferência rápida pelo Alisson das causas mais comuns (senha, porta, colchetes que sobraram), que muitas vezes resolve sem gastar executor.
11. **O que faltou foi só registro.** Se o executor parou depois do commit e antes de escrever o relatório e a linha no RESUMO (arquivos locais, fora do Git), o Claude escreve os dois a partir do commit e do HANDOFF, avisando que foi ele. Não vale gastar o limite do executor com isso.
12. **Tarefa pausada com alteração sem commit.** Quando o Alisson pausa uma tarefa pela metade, o RESUMO registra "pausada" com a lista exata dos arquivos alterados, para o próximo executor não descartar nada.
