# Prompt: retomar trabalho parado

Use quando um executor atingiu o limite. Preencha os colchetes.

```
O [executor] atingiu o limite no meio da fila. Continue de onde ele parou.

1. Leia AGENTS.md, HANDOFF.md e referencias/fila-.../00-LEIA-PRIMEIRO.md e siga todas as regras, inclusive as permanentes do topo.
2. Situação conferida: concluídas [lista com commits]. Faltam: [lista em ordem].
3. Rode git status, git diff --stat e git log --oneline -5. Alterações sem commit: identifique a tarefa, desfaça o que viola regra, termine, teste e faça o commit. Origem desconhecida: não descarte, registre e siga.
4. Execute, nesta ordem: [arquivos].
5. [Regras críticas do projeto.]
6. Ao fim de cada tarefa, uma linha em relatorios/fila/RESUMO.md. Ao final, resumo completo e último push do HANDOFF.md.
```
