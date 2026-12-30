# Medição local de tarefas

Precisa de Node 24 e Git no Windows. Não instala pacotes, não chama modelo nem usa rede. Lê os registros locais em fluxo; não copia conversas para o CSV. Use nomes de tarefa sem dados pessoais.

Na conversa do Claude Code, `CLAUDE_CODE_SESSION_ID` identifica a sessão. Execute na pasta do framework:

```powershell
node 15-MEDICAO/medir.mjs iniciar --projeto "../exemplo" --nome "Ajustar formulário"
node 15-MEDICAO/medir.mjs entrega --projeto "../exemplo"
node 15-MEDICAO/medir.mjs fechar --projeto "../exemplo"
node 15-MEDICAO/medir.mjs relatorio --pasta ".."
```

Registre `entrega` assim que o Codex devolver, antes de corrigir arquivos. Se os arquivos já tiverem sido alterados depois do término do trabalho, a fotografia fica não confiável. Sem entrega confiável, correções ficam vazias.

Pode continuar em outra conversa. Havendo várias tarefas abertas no projeto, informe `--id` em `entrega`, `fechar` ou `cancelar`. O id aparece ao iniciar. Não abra outra tarefa do mesmo projeto na mesma sessão. Para retirar uma tarefa aberta por engano, use `node 15-MEDICAO/medir.mjs cancelar --projeto "../exemplo"`: não grava CSV e ela deixa de contar como sobreposta. Isso não interrompe trabalhos do Codex.

O fechamento acrescenta uma linha em `docs/MEDIDAS.csv`, com BOM e separador `;`. A data usa o horário local no formato `AAAA-MM-DD HH:mm`. O tempo é arredondado para minutos inteiros; menos de meio minuto vira zero. O início e o fim do estado continuam em ISO, inclusive ao retomar uma gravação interrompida. Falha na gravação mantém a tarefa aberta. Uma repetição após falha não duplica o id. Campo vazio significa desconhecido; zero significa que foi possível medir e nada foi contado.

As três últimas colunas são `claude_modelo`, `codex_modelo` e `codex_raciocinio`, preenchidas automaticamente pelos registros: `message.model` das respostas `assistant` do Claude, incluindo subagentes, e `payload.model` / `payload.effort` dos `turn_context` do Codex associados ao consumo atribuído à tarefa. O contexto pode ser anterior ao início da tarefa. Valores distintos são unidos por `+`, em ordem alfabética; o Claude ignora vazios e `<synthetic>`. Informação ausente gera aviso em `observacao`, sem apagar tokens; sem rodada nem consumo do Codex, seus campos ficam vazios sem aviso. O formato desses registros não é garantido pelas ferramentas.

CSV antigo com as 18 colunas originais continua legível, com os campos novos vazios. Na próxima gravação, passa a 21 colunas preservando todos os valores antigos; nesse fechamento, as linhas antigas não têm o retrabalho recalculado. Outros cabeçalhos são recusados sem gravar.

Se duas tarefas se sobrepõem no mesmo projeto, compartilham os arquivos: linhas, tamanho e correções ficam vazios no fechamento. Os tokens continuam seguindo as sessões e os trabalhos de cada tarefa.

Para medir uma tarefa passada, escolha os commits e um intervalo ISO com fuso. A saída deve ficar fora do projeto; correções ficam vazias:

```powershell
node 15-MEDICAO/medir.mjs medir --projeto "../exemplo" --nome "Ajuste passado" --sessao "sessao-ficticia" --desde "2020-01-02T12:00:00Z" --ate "2020-01-02T13:00:00Z" --base HEAD~1 --commit HEAD --saida "../medidas-passadas.csv"
node 15-MEDICAO/medir.mjs relatorio --arquivo "../medidas-passadas.csv" --projeto "../exemplo"
```

Para um CSV fora de `docs`, use `--projeto` junto de `--arquivo`: o relatório usa esse nome e o Git desse projeto para recalcular o retrabalho. Sem essa opção, tenta deduzir o projeto pelo caminho `<projeto>/docs`. O relatório é só leitura, mostra inteiros com separador de milhar e informa quantas tarefas entraram em cada mediana. A espera de sete dias para avaliar retrabalho aparece em uma linha, separada dos campos que não deram para medir.

Nos grupos por tamanho e projeto, cada medida aparece em sua linha. “Tokens novos + saída por 100 linhas” é o consumo de cada tarefa dividido pelas linhas e multiplicado por 100; o grupo mostra a mediana desses valores. Entram apenas tarefas com linhas maiores que zero e tokens novos e de saída conhecidos nas duas IAs. Os tokens reaproveitados ficam fora dessa conta.

“Parte de cada IA” mostra o percentual do Claude e do Codex sobre a soma dos tokens novos + saída das tarefas com esses quatro campos conhecidos, mesmo que as linhas não estejam medidas. Os percentuais são arredondados juntos para somar 100. Consumo total zero fica como “sem medida”. “Por tarefa” apresenta essas duas medidas e os modelos e o raciocínio conhecidos; campos vazios continuam desconhecidos. O relatório lê os dois cabeçalhos sem regravar o CSV.

Padrões: registros em `~/.claude` e `~/.codex`; estado em `15-MEDICAO/.estado`. Para testes ou outra instalação, configure `MEDICAO_CLAUDE_HOME`, `MEDICAO_CODEX_HOME` e `MEDICAO_ESTADO`. Essas pastas de registros são apenas lidas. O estado guarda metadados, hashes, arquivos já alterados e vínculos de trabalhos já vistos, inclusive quando o plugin os apaga depois. Trabalhos apagados antes da primeira leitura podem deixar consumo sem atribuição. Consumo sem vínculo com o projeto e aberto na pasta-mãe fica desconhecido.

O Git é usado só para leitura. Linhas e tamanho incluem código e documentos `.md`, `.mdx` e `.txt`. Correções e retrabalho consideram somente código. Locks, saídas de compilação, arquivos gerados identificáveis, binários, dados e `docs/MEDIDAS.csv` ficam fora. SQL de migração e código em pastas `data` ou `dados` entram. Sem Git ou com alterações anteriores modificadas novamente, linhas e tamanho ficam vazios. Isso vale também para documentos. Arquivos de código são reconhecidos por extensão ou nome conhecido.

Tamanhos: pequena até 100 linhas; média de 101 a 600; grande de 601 a 1.500; muito grande acima de 1.500. No relatório, tarefas antigas registradas como grandes acima de 1.500 linhas aparecem como muito grandes; o CSV continua intacto.

Para ler menos, arquivos de registros com modificação anterior ao início da janela, com folga de um minuto, são pulados. Só linhas com os campos necessários são interpretadas como JSON. A busca da última pergunta humana ainda não tem uma janela conhecida e preserva perguntas antigas. Os objetos de arquivos no Git são lidos em lote.

O Claude pode registrar a mesma resposta com consumo parcial várias vezes. Para cada `message.id`, a ferramenta guarda o maior valor de entrada, criação de cache, leitura de cache e saída encontrado dentro da janela da tarefa, inclusive entre arquivos e sessões. Soma esses valores ao terminar a leitura. Assim, saídas 3, 3 e 619 contam 619. O Claude Code não grava junto das respostas parte do consumo interno, provavelmente a do resumo automático de conversa longa. Por isso o total do Claude é um piso: nas conversas comparadas com o total do próprio programa, a saída ficou de 0 a 14% abaixo.

`refeita` acompanha as linhas atribuídas à tarefa por `git blame -w`, seguindo renomeação. Metade alterada já marca “sim”; “não” exige sete dias. A tarefa precisa estar em um commit que inclua seu id no CSV, ou ter `commit` preenchido por `medir`. O relatório recalcula sem gravar. O fechamento também resolve linhas antigas quando já há evidência.

Se um processo for interrompido e deixar uma pasta `.trava`, confira se nenhum comando está rodando antes de removê-la. Não apague `tarefas.json`: ele permite retomar tarefas e atribuir trabalhos antigos.

Testes, somente com registros fictícios em pastas temporárias:

```powershell
node --test "15-MEDICAO/testes/*.test.mjs"
```
