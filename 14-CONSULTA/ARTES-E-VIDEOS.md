# Artes e vídeos de divulgação

Aprendido divulgando um app em 29/12/2026: arte para WhatsApp, arte para Instagram, foto de grupo e vídeo curto com música.

## Antes de criar

1. Pergunte **onde vai ser usado**. Cada canal tem uma chamada certa: "Clique no link" no WhatsApp, "Link na bio" no Instagram.
2. Leia o design system **do produto divulgado**. Cor, letra e logo vêm dele.
3. Escreva as frases antes da imagem. Na arte ficam só as necessárias; o texto longo vai num arquivo `.txt`, pronto para copiar.

## Quem faz o quê

| Parte | Como |
|---|---|
| Cenário (mesa, luz, objetos) | IA de imagem, **sem texto, sem logo e sem tela de app** |
| Texto, logo e telas | código, por cima do cenário, com as fontes e cores reais |
| Animação do vídeo | Codex, a partir do roteiro aprovado |
| Roteiro, telas reais e conferência | Claude |

- A IA erra letra e inventa tela. Peça o celular com a tela em verde liso, ou o cenário vazio, e encaixe a tela verdadeira depois.
- Efeito de luz e cor só no cenário. Por cima de tudo, ele lava a tela do app.
- Duas telas pedem um cenário pensado para duas. Não cole a segunda por cima da arte pronta.
- Fotografe as telas em 3x, com dados fictícios, e mostre a tela que combina com a frase.
- O logo tem espaço próprio, longe do título. Em fundo colorido, use a versão oficial de uma cor só.

## Vídeo curto

1. Aprove o roteiro com **quadros parados** antes de animar. Mudar um quadro é rápido; refazer a animação, não.
2. Anime em HTML, com uma função que desenha qualquer instante (`render(t)`). O Chrome fotografa cada quadro e o FFmpeg monta o MP4. A gravação roda no computador e não gasta tokens.
3. **Tempo de leitura:** cada tela com frase fica cerca de 2 a 3 segundos. Seis cenas couberam em 17 segundos; em 10 ficou corrido. Público mais velho precisa de mais tempo.
4. Para alongar, dê tempo aos momentos parados e mantenha a velocidade das passagens. Deixar tudo lento cansa.
5. O **primeiro quadro já vem completo**, com título e produto: ele pode virar a capa na conversa.
6. O último quadro fica parado por pelo menos 1,5 segundo, com logo e chamada.
7. Padrão para celular: 1080x1920, 30 quadros por segundo, MP4 H.264, entendível sem som.

IA de vídeo serve para fundo sem texto. Para mostrar telas de um produto, prefira o caminho acima: ela deforma letras e botões.

## Som do vídeo

O som entra depois da imagem aprovada, sem gravar os quadros de novo. O vídeo precisa funcionar também no mudo.

1. A IA sugere 3 músicas instrumentais com licença livre, com link, e diz qual prefere. O Pixabay é grátis e não exige citar o autor; confira a licença no dia. Nada de música conhecida sem autorização.
2. **O Alisson escolhe de ouvido** e baixa o arquivo. A IA não ouve: ela escolhe pela descrição e diz isso.
3. Se ele não disser o minuto, a IA mede volume e batidas e acha o trecho. A nota mais forte do final cai quando o logo aparece.
4. Sons discretos feitos por código, só onde há ação na tela: toque em botão e troca de tela. Bem mais baixos que a música.
5. O FFmpeg junta tudo sem mexer na imagem: volume perto de -18 LUFS (medida de volume percebido), pico abaixo de -2 dB, entrada e saída suaves.
6. Guarde a versão sem som, a música original e o link dela, que serve de comprovante se a rede social reclamar de direitos autorais.

Narração, se precisar: prefira a voz de alguém do cliente. Voz ou música por IA paga não compensa para um vídeo só.

## Conferir antes de entregar

- [ ] Uma folha com quadros do vídeo inteiro e outra só das passagens: nada cortado ou sobrando.
- [ ] A arte em tamanho de miniatura. Foto de grupo também dentro do círculo.
- [ ] Texto sem frase genérica, com a chamada do canal certo.
- [ ] Nenhum nome, telefone ou dado real nas telas.
- [ ] Som medido (duração, volume e pico), e o Alisson ouviu no alto-falante do celular.
- [ ] O link da legenda abre.
- [ ] O que não foi testado no celular está dito na entrega.
