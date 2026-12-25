# Prompt: enxugar o HANDOFF

Para HANDOFF acima de 15 mil caracteres. Use quando nenhuma outra IA estiver mexendo no projeto.

```
O HANDOFF.md deste projeto ficou grande e gasta limite em toda conversa. Quero encurtar sem perder nada. Faça você mesmo, sem o Codex. Só documentos: não mexa em código, telas, design system, dados, exportações nem prévias.

1. Rode git status. Se houver alteração sem commit ou outra tarefa em andamento, pare e me avise.
2. Crie docs/HISTORICO.md copiando o HANDOFF.md inteiro por comando de arquivo, sem reescrever o texto. Se docs/HISTORICO.md já existir, acrescente no fim. Confira que a cópia é idêntica.
3. Leia o HANDOFF em partes e separe o que ainda vale: estado atual, em andamento, decisões, permissões, infraestrutura, pendências, backlog e roteiro de teste. Quando duas anotações se contradizem, vale a mais nova. Na dúvida, mantenha e marque "(conferir)".
4. Reescreva o HANDOFF.md no formato de ../00-FRAMEWORK/12-MODELOS/HANDOFF-MODELO.md, com até 15 mil caracteres. Cada tarefa concluída que ainda importa vira uma linha. No alto, coloque o link para docs/HISTORICO.md com o aviso "detalhe antigo; ler só se precisar".
5. Regra permanente que só existia no HANDOFF vai para o AGENTS.md. Procure frases como "sempre", "nunca", "só quando o Alisson pedir" e "decisão".
6. Procure no projeto quem aponta para partes do HANDOFF e ajuste os links dos documentos.
7. Antes do commit, me mostre: tamanho antes e depois, decisões mantidas, pendências abertas e o que ficou em dúvida. Espere meu ok.
8. Depois do ok, faça o commit arquivo por arquivo e o push, com o HANDOFF.md e o docs/HISTORICO.md juntos.
```
