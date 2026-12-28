# 10. Lições

O que já custou caro. Leia no início de um projeto parecido e no fim de cada fase. Para acrescentar, siga [11-MELHORIA-CONTINUA.md](11-MELHORIA-CONTINUA.md).

## Lições recentes

| Data | Projeto | O que houve | Regra que ficou |
|---|---|---|---|
| 28/12/2026 | Financeiro pessoal | A IA usou valores reais em exemplos e testes | Procurar dado real antes de cada commit (parte 09) |
| 28/12/2026 | Financeiro pessoal | O executor alterou um teste antigo e inverteu uma regra que já valia, com tudo passando | Teste antigo alterado é lido linha por linha (parte 04) |
| 24/12/2026 | INTEGREX.IA | A fila passou de 13 tarefas antes de compararmos com ferramentas prontas | A fase 0 pergunta o que já existe |
| 24/12/2026 | INTEGREX.IA | O agente não reconheceu o caminho citado e criou um projeto vazio | Na dúvida sobre o projeto, perguntar. Nunca criar pasta por falta de informação |
| 24/12/2026 | INTEGREX.IA | Cortar informações para gastar menos tirou a data, e a IA inventou o dia | Economia não remove o que a IA precisa para responder certo |
| 24/12/2026 | INTEGREX.IA | O agente foi testado criando coisas novas, e falhou no uso mais comum, melhorar projeto existente | O primeiro teste é a tarefa mais comum da pessoa, com as palavras dela |
| 25/12/2026 | Tio Carlinhos | No celular, o menu de baixo subia nas telas com pouco conteúdo | O menu de baixo fica sempre no pé da tela: a moldura do app ocupa a altura toda (`min-height: 100svh`, coluna flexível) e o conteúdo cresce. Testar com a tela vazia |
| 25/12/2026 | Tio Carlinhos | O projeto do Supabase foi criado nos EUA e só se notou na hora de aplicar o banco | Conferir a região antes da primeira migração ([SUPABASE.md](14-CONSULTA/SUPABASE.md)) |
| 25/12/2026 | Tio Carlinhos | O histórico do cliente foi pedido como novo, mas já existia dentro de "Quem me deve" | Olhar o que existe antes de planejar |
| 24/12/2026 | Tio Carlinhos | Leitura de foto pedida com o banco ainda desligado e sem custo previsto | Função com IA tem custo e fase certa (partes 05 e 08) |

## Lições aprendidas

- **O conteúdo real é o gargalo, não o código.** Ter cedo uma lista de perguntas para o cliente evita um site bonito cheio de "[a confirmar]".
- **Referências do cliente podem conter dados de outros.** Sinalizar e não usar.
- **Protótipo antes de prompt** para tudo que é visual e complexo. Economiza rodadas de executor.
- **Performance boa é suficiente.** Metas extremas custam muito e o visitante não percebe. A decisão de parar fica registrada no HANDOFF.
- **Ferramentas quebram.** Ter outro executor como plano B mantém o projeto andando.
- **Teste automático aprovado não é página bonita.** A última palavra é o olho.
- **Cliente pede padrão.** Quando um efeito ou estilo aparece em um lugar, ele vira componente único e vai para todos os lugares equivalentes ("em todas ou em nenhuma").
- **Processo lento só quando pedido.** Exportações e etapas demoradas que o Alisson não pediu atrasam tudo; viram regra permanente "só quando eu pedir".
- **Tela que funciona pode ser difícil de usar.** As escalas do app da Kemuel passaram em todos os testes e o Alisson achou complicado. Toda tela de cadastro ou edição precisa de uma meta de uso ("monta o mês em 3 telas", "3 toques para tornar alguém líder") no critério de aceite.
- **Permissão escorrega fácil.** Ao escrever uma tarefa, é fácil dar a um papel um poder que ninguém decidiu. Antes de enviar, o Claude relê a tarefa procurando "pode", "permite", "consegue" e confere com a tabela de quem pode o quê.
- **O serviço gratuito tem regras escondidas.** Supabase pausa o projeto parado, não dá backup baixável e limita o envio de e-mails. Tudo isso apareceu depois; agora está na parte "Apps com login, banco e dados de pessoas (Supabase)" em [SUPABASE.md](14-CONSULTA/SUPABASE.md) desde o começo.
- **Cache do navegador engana.** Um calendário apareceu sem estilo em produção porque o service worker guardou o CSS antigo. CSS e JS precisam de versão no endereço, e páginas logadas nunca vão para o cache. Também acontece sem service worker: uma aba aberta antes do deploy continua mostrando a versão velha. Antes de diagnosticar "não apareceu", o Claude confere se o código publicado tem a mudança e pede ao Alisson para recarregar com **Ctrl + Shift + R**.
- **Botão que não responde é o pior erro.** Um "Importar extrato" ficava clicável e sem efeito porque a tela parava cedo quando ainda não havia conta cadastrada. Todo botão responde em todos os cenários (vazio, só itens desativados, com dados); o estado vazio sempre traz o botão que resolve; e o teste cobre cada lugar onde o botão aparece em cada cenário.
- **Criar na hora, sem sair da tela.** Em sistema com cadastros, todo campo que escolhe um item (contato, categoria, conta) permite criar um novo ali mesmo, com busca, aviso de "já existe" e reativação do que estiver desativado. Mandar a pessoa para outra tela no meio de uma tarefa faz ela perder o lugar.
- **Valor grande quebra a tela.** Número com seis dígitos, sinal negativo e centavos vazou dos cartões, e uma tabela de oito colunas cortou na borda. Toda tela com números é testada com valores extremos (zero, `-R$ 9.999.999,99`, "Sem dado"), com verificação automática de que nada passa da borda. Tabela larga tem estratégia escrita: rolagem com primeira coluna fixa no computador, cartões no celular.
- **Pergunta de negócio cedo.** "De quem é este sistema?" e "esses números já existem em outro lugar (planilha)?" ficaram sem resposta por dias e mudaram o desenho depois. Perguntas que definem de quem é o dado entram na primeira conversa ("Começar um projeto" em [05-PROGRESSAO.md](05-PROGRESSAO.md)).
