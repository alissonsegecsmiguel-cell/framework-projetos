# Sistemas financeiros

Só para sistema de dinheiro, pessoal ou de empresa, em que a pessoa lança gastos pelo celular. As regras de números ficam em "Sistemas com dinheiro e números", na [parte 08](../08-SISTEMAS.md).

## Ler comprovante sem IA paga

Para tirar valor, data, nome e forma de pagamento de um print, foto ou PDF, comece pela leitura no próprio aparelho (OCR: o programa que transforma imagem em texto). É grátis e a imagem não sai do celular. IA paga só entra se a tarefa pedir interpretação, com as regras de "Função com IA dentro do sistema".

- **Ferramentas que funcionaram:** `tesseract.js` para imagem e `pdfjs-dist` para PDF. Os arquivos ficam no próprio site e só baixam no primeiro anexo (cerca de 6 MB).
- **Campo em dúvida fica marcado para conferir.** Valor nunca é adivinhado. O que a pessoa digitou nunca é trocado pela leitura.
- **Data, nesta ordem:** a escrita no comprovante, inclusive sem ano ou com ano de dois números; a do ID do Pix, que traz dia e hora no horário UTC (`E` + 8 números do banco + `AAAAMMDDHHMM`); por último a de hoje, com o aviso para conferir. Usar sempre a de hoje erra o comprovante de ontem.
- **Nunca pegar o nome de quem pagou** como descrição. O nome certo está em "Destino", "Para" ou "Quem recebeu".
- **Nada se salva sozinho.** A pessoa confere e confirma.
- **Extrato e fatura:** some e compare com o total do arquivo, em centavos. Se não fechar, não importe. Pagamento de fatura e saldo da fatura anterior não são compra nova.

## Abrir o comprovante pelo Compartilhar

| | Android | iPhone |
|---|---|---|
| Como funciona | O app instalado pelo Chrome aparece na lista de Compartilhar e recebe o arquivo | O app instalado pelo Safari **não aparece** na lista. Usa um atalho do app Atalhos |
| O que construir | `share_target` no manifesto e o recebimento no service worker | Botão **Colar comprovante**, visível só em iPhone e iPad |
| O que a pessoa faz | Compartilhar e escolher o app | Compartilhar, tocar no atalho, tocar em **Colar comprovante** e confirmar em **Colar** |
| Limite | Quem já tinha o app precisa reinstalar para ele aparecer na lista | O Safari exige o toque em Colar, e colar PDF não funciona. A pessoa entra com o login no Safari, não no ícone |

**O atalho do iPhone, uma vez só** (os nomes mudam um pouco conforme a versão):
1. No app Atalhos, toque em **+** e dê um nome curto, como "Lançar gasto".
2. No botão **ⓘ**, ligue **Mostrar ao Compartilhar** (ou "Mostrar na Folha de Compartilhamento").
3. No bloco "Receber", deixe só **Imagens**.
4. Adicione **Copiar para a Área de Transferência**, com a "Entrada do Atalho".
5. Adicione **Abrir URLs**, com o endereço da tela de lançamento.

Não servem: "Compartilhar", "Compartilhar com apps", "Obter componentes do URL" e "Abrir app".

## Testar

- O computador simula o iPhone com o WebKit do Playwright, o motor do Safari: `npx playwright install webkit`, grátis. Ele não substitui o aparelho de verdade.
- Falhou no celular da pessoa: peça o comprovante que falhou antes de mexer no código, e leia só neste computador.
- Exemplos e testes usam comprovante inventado, como manda a [parte 09](../09-SEGURANCA.md).

Origem: projeto financeiro pessoal, dezembro de 2026. Conferido num iPhone real em 28/12/2026. O Compartilhar do Android só foi testado no computador.
