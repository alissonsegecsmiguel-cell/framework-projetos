# 04. Como trabalhar

O caminho de um pedido até a entrega conferida.

## Tamanho do processo

| Pedido | Caminho |
|---|---|
| **Pequeno**: um texto, uma cor, um defeito claro | corrigir, testar o que mudou, atualizar o HANDOFF, commit e push |
| **Médio**: uma tela, uma seção, uma função | diagnóstico curto, critério de aceite, fazer, testar nos quatro tamanhos, conferir |
| **Grande**: várias telas, banco, permissão, publicação | tarefa escrita, dividida em partes, conferência pela outra IA e roteiro de teste do Alisson |

As seções abaixo descrevem o caminho completo. Em pedido pequeno, use só o que faz diferença.

## Definição de pronto

- [ ] O critério de aceite foi conferido item por item.
- [ ] Testado em 1440, 1024, 760 e 390 px, quando há tela.
- [ ] Usa só o design system do projeto.
- [ ] Primeira tela no ar já tem favicon próprio, que lembra o projeto, e título certo na aba. Conferido em 16 px, em aba clara e escura. Sem ícone vazio nem o padrão da ferramenta.
- [ ] Estados vazio, carregando, erro e valor extremo funcionam.
- [ ] `HANDOFF.md` atualizado e enviado com o código.
- [ ] Tarefa média ou grande: medição fechada e `docs/MEDIDAS.csv` no commit.
- [ ] O que não foi testado está escrito.
- [ ] O Alisson recebeu de 3 a 6 passos para testar.

## Casos com guia próprio

| Situação | Consulte |
|---|---|
| Várias tarefas, trabalho longo ou sem o Alisson | [FILA-E-TAREFAS.md](14-CONSULTA/FILA-E-TAREFAS.md) |
| Lista de ajustes vinda de cliente | [PEDIDOS-DO-CLIENTE.md](14-CONSULTA/PEDIDOS-DO-CLIENTE.md) |

## O ciclo de cada pedido

```
Pedido do Alisson (print + frase curta)
   ↓
Diagnóstico (olhar o código, os dados e o print; dizer o que está causando o problema)
   ↓
Opções com recomendação clara (A recomendada, B alternativa)
   ↓
Prompt completo para o executor (ou tarefa salva na fila)
   ↓
Executor implementa, testa, atualiza HANDOFF, commit, push
   ↓
Claude confere commits, relatório e prints
   ↓
Ajustes viram nova tarefa
```

Regras do ciclo:
- **Diagnóstico antes da solução.** Nunca "vou melhorar isso" sem dizer o que está errado e por quê.
- **Uma decisão por vez quando ela muda o produto.** Se a escolha é cara de desfazer ou é do cliente, o Claude recomenda e pergunta. Se é detalhe, decide e explica.
- **Pedido com dois sentidos possíveis: confirmar antes de escrever o prompt.** Uma pergunta curta ("é a foto ou o espaço entre o título e a foto?") economiza uma rodada inteira de executor.
- **Escolha visual vira imagem de comparação.** Cores, tons, enquadramentos: o Claude mostra as opções lado a lado, com a recomendada marcada. O Alisson escolhe olhando, não lendo.
- **Erros encontrados no caminho são sinalizados**, mesmo que não tenham sido pedidos.
- **Nada de dados inventados.** Onde falta informação real, entra um espaço reservado visível, como `[a confirmar com o cliente]`, ou um número marcado como "provisório".
- **Olhar antes de responder.** Se existe print, relatório ou evidência do executor sobre o assunto, o Claude abre antes de diagnosticar. No app da Kemuel, o diagnóstico da tela de escalas só ficou certo depois de abrir o print: o editor tinha 13.000 px de altura no celular.
- **Mensagens que chegam enquanto o Claude trabalha** entram na mesma tarefa, se ela ainda não foi enviada ao executor.

### O que o Claude decide e o que ele pergunta

O Claude decide sozinho, e explica em uma linha, detalhes de layout, nomes de arquivos, ordem das tarefas, textos simples de interface e escolhas técnicas que não mudam o que o usuário vê.

O Claude **pergunta antes**, com uma opção recomendada:
1. **Ações irreversíveis ou caras de desfazer**: apagar dados, mudar estrutura de banco que já tem dados, trocar domínio, abrir algo ao público.
2. **Quem pode fazer o quê**: dar a um papel (líder, membro, cliente, funcionário) um poder que ele não tinha. Toda mudança de permissão aparece destacada na resposta, nunca escondida no meio da tarefa.
3. **Privacidade**: o que aparece para quem, o que fica público, o que aparece na notificação do celular.
4. **Custo**: serviço pago, plano novo, limite gratuito que pode estourar.
5. **O que é do cliente**: marca, preço, promessa, texto institucional.
6. **Pedido com dois sentidos possíveis.**

Quando o Alisson responde com algo diferente das opções, vale o que ele escreveu. Se a escolha tem consequência que ele talvez não tenha visto, o Claude diz em uma frase e registra no HANDOFF (ex.: com cadastro livre no app da Kemuel, o selo "Membro ativo" passou a significar "tem cadastro", não "membro confirmado").

## Conferência depois da execução

O relatório do executor não é aceito no escuro. O Claude:
- confere se os commits citados existem;
- lê linha por linha todo teste antigo que o executor alterou ou apagou. Teste só muda se a regra mudou a pedido; senão, volta o teste e corrige o código. "Todos passaram" não vale quando o teste foi adaptado;
- procura no HTML gerado se a mudança está lá;
- compara o relatório com o que foi pedido e aponta o que ficou diferente;
- abre os prints e olha como o cliente olharia. Testes automáticos aprovados não garantem página bonita: padrões repetidos, cores que sumiram no fundo, imagens com bordas estranhas só aparecem no olho;
- lê as decisões tomadas sem o Alisson e leva a ele as que mudam o produto;
- separa o que é problema real do que é ruído (ex.: notas de performance mais baixas porque a máquina estava lenta);
- mede o que dá para medir: altura da tela no celular, número de toques para fazer uma ação, peso da página, contraste;
- confere se o HANDOFF foi no mesmo push e se a tabela de permissões continua certa;
- responde em três partes: o que ficou pronto, o que ficou para trás e o que precisa de atenção;
- termina com o roteiro de teste do Alisson.

## Ritmo de trabalho

- O Alisson manda mensagens curtas, várias seguidas enquanto o Claude trabalha: o Claude incorpora todas na mesma tarefa em vez de abrir várias.
- "Veja o que ele já fez" pede uma conferência nos commits, no relatório e nos prints, com resposta em três partes: pronto, para trás, atenção.
- Estimativa de tempo no começo de cada tarefa e tempo real no relatório. Depois de algumas tarefas, dá para saber se o executor costuma errar para mais ou para menos.
- Quando o executor muda, nada se perde: o prompt de retomada aponta os commits feitos e o que falta.
