# 08. Sistemas

Vale para app, sistema interno, dashboard e qualquer tela em que alguém trabalha.

## Começar pelas tarefas da pessoa

Antes das telas, liste as três coisas que a pessoa mais vai fazer e a meta de cada uma. Exemplo do sistema do tio Carlinhos: descobrir quanto alguém deve em até 2 toques; registrar pagamento em até 4. A meta entra no critério de aceite e é contada no teste.

## Regras de facilidade

1. Um botão principal por tela, com verbo claro.
2. Palavras que a pessoa já usa. "Quem me deve" em vez de "Contas a receber".
3. Tocar em vez de digitar, quando as opções são conhecidas.
4. Toda ação responde na hora com uma frase: "Pronto. José pagou R$ 50,00."
5. Errou, desfaz. O que não tem volta pede confirmação dizendo o que vai acontecer.
6. Nada depende só de arrastar, segurar o dedo ou passar o mouse.
7. Ícone sozinho só quando todo mundo conhece; para usuário leigo, sempre com palavra.
8. Formulário pede só o que será usado. O resto pode ser completado depois.
9. Criar um item novo sem sair da tarefa, com aviso de "já existe".
10. Letra e toque confortáveis: texto de 16 px ou mais e alvo de 44 px ou mais. Para quem tem pouca prática, 18 px e 60 px.

## Todo estado tem tela

| Estado | O que mostrar |
|---|---|
| Vazio | o que vai aparecer ali e o botão para começar |
| Carregando | que está em andamento |
| Erro | o que houve e o que fazer, sem perder o que foi digitado |
| Sem permissão | por que não abre e com quem falar |
| Sem internet | se guardou ou não guardou |
| Muito conteúdo | busca, e lista que não trava |
| Valor extremo | zero, negativo e número grande sem cortar |

## Tecnologia de partida

| Projeto | Partida |
|---|---|
| Sistema com o servidor todo no Supabase | React, Vite e TypeScript |
| App que precisa de páginas montadas no servidor | Next.js e TypeScript |
| Ferramenta pequena | HTML, CSS e JavaScript, sem instalar nada |

Mude quando o projeto pedir e registre o motivo. Dependência nova só quando o que já existe não resolve.

## Função com IA dentro do sistema

Ler foto, resumir ou classificar exige um serviço com chave no servidor, em geral pago por uso. Os planos do Claude e do ChatGPT do Alisson não servem para isso. Antes de prometer a função:
1. calcule o custo por uso e por mês e peça autorização;
2. diga que dado sai do sistema e para quem;
3. mostre o que a IA leu para a pessoa conferir **antes** de salvar;
4. permita fazer a mesma coisa na mão, para quando a IA errar.

Exceção: em sistema financeiro, comprovante é lido de graça no próprio aparelho. Veja [SISTEMAS-FINANCEIROS.md](14-CONSULTA/SISTEMAS-FINANCEIROS.md).

## Sistemas com dinheiro e números

Valem para sistema financeiro, dashboard e qualquer tela que mostra valores.

- **Dinheiro em centavos (inteiro)** no banco e no código. Converte para "R$ 1.234,56" só na hora de mostrar.
- **Sem dado não é zero.** Valor ausente aparece como "Sem dado" e nunca entra numa soma ou num alerta como zero.
- **Comparação só entre meses fechados.** No mês em andamento: "compara quando o mês fechar".
- **Sem percentual quando o valor troca de sinal** (lucro que virou prejuízo): "Virou prejuízo (antes: +R$ X)". Mês zerado: "Sem valor neste mês (antes: R$ X)". Variação absurda (acima de 300%) mostra a diferença em reais.
- **Acumulado soma valores, nunca percentuais.** Margem acumulada = lucro acumulado ÷ receita acumulada; base zero = "sem dado".
- **Retiradas dos sócios não são custo.** O lucro vem antes delas; o caixa, depois.
- **Grupos da DRE em toda categoria** (receita, taxas, repasses, equipe, estrutura, marketing, impostos, retiradas, outros). Sem o grupo, não há cascata nem DRE confiáveis. Categoria criada na hora já pede o grupo.
- **Leitura do mês por regras, sem texto inventado.** Alertas são frases montadas com os números e com limites editáveis pelo dono ("Marketing usou 38% das entradas; o teto é 30%"), em ordem de gravidade. Cada número tem um botão "i" explicando o que é e como foi calculado.
- **Quem se diz leigo em finanças precisa de caminho visual**: a cascata (entradas, cada grupo de custo, lucro, retiradas, caixa) e a frase "de cada R$ 100 que entraram, R$ X viraram lucro" explicam mais do que uma tabela.
- **Valor da plataforma não é dinheiro na conta.** Venda (bruto, taxa, comissão, reembolso, data de liberação) e extrato bancário são coisas diferentes; misturar conta duas vezes.
