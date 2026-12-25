# 07. Páginas e design

## Ordem para criar uma página

1. **Objetivo**: uma ação principal. Comprar, chamar no WhatsApp, inscrever-se.
2. **Público e objeção**: quem chega, de onde vem e o que faz a pessoa desistir.
3. **Conteúdo real**: oferta, provas, fotos e perguntas frequentes. O que faltar entra na lista de pendências.
4. **Texto antes do layout.** A ordem das seções sai do argumento.
5. **Design system**: cores, letra, espaços e componentes aprovados no catálogo.
6. **Primeira dobra**: aprovada no celular e no computador antes do resto.
7. **Página inteira**, com os componentes do design system.
8. **Teste e publicação** pela [fase 7](05-PROGRESSAO.md).

## Primeira dobra

Em cinco segundos a pessoa precisa entender para quem é, qual é a promessa, por que importa e o que fazer agora. Confira no celular com 390 px: título e botão aparecem sem rolar.

## Página de venda: ordem de partida

Título, subtítulo e botão. Depois o problema, a solução, o que a pessoa recebe, provas, quem ensina ou atende, oferta, garantia, perguntas e chamada final. Mude a ordem quando a objeção principal pedir, e diga o motivo.

## Regras de construção

- Informação do cliente fica em `dados/*.json`; o HTML só mostra.
- Cabeçalho, rodapé e blocos repetidos existem uma vez só.
- Um título principal por página e botões com verbo claro.
- Imagem no tamanho certo, com descrição. Nada de vídeo pesado abrindo sozinho no celular.
- Animação com `transform` e `opacity`, respeitando quem pede menos movimento.
- Contraste AA, foco visível, funciona pelo teclado.
- Sem promessa absoluta, urgência falsa ou prova sem fonte.

## Design system

**Antes de desenhar, veja onde a peça vai ficar** e o que a pessoa quer saber ali: área de trabalho, celular ou navegador. Visual copiado de outro lugar foi refeito em dois projetos.

Vem antes das telas e fica em três lugares: os valores (tokens) e componentes no código, as regras em `docs/DESIGN-SYSTEM.md` e o **catálogo HTML que abre com dois cliques**, com visão geral e componentes na barra lateral numerada.

Toda tela usa só o design system do projeto. Peça nova entra primeiro nele, com exemplo no catálogo.

## Dois jeitos de partir de um site pronto

| Situação | Caminho |
|---|---|
| O site é do Alisson ou do cliente, ou a licença permite reaproveitar | [Prompt para extrair o design system](12-MODELOS/PROMPT-EXTRAIR-DESIGN-SYSTEM.md), que reaproveita classes, animações e primeira dobra com fidelidade |
| O site é de outra empresa e serve de inspiração | "Design system a partir de sites de referência", abaixo: mede e reconstrói com identidade própria |

O prompt de extração copia a aparência exata. **Não use em site de terceiros sem permissão.** Ele gera uma página de mostruário com menu no topo; para o Alisson avaliar, leve o resultado ao formato de catálogo com barra lateral.

## Texto sem cara de IA

Vale para página, interface e mensagem. Leia em voz alta: uma pessoa falaria assim?

- Sem travessão, sem "não é X, é Y" e sem pergunta que o próprio texto responde.
- Sem abertura de aquecimento nem fechamento com moral.
- Sem "jornada", "transformar", "potencializar", "robusto", "essencial", "experiência única", "na prática", "vale lembrar".
- Sem três itens por hábito nem frases curtas em série só para dar ritmo.
- Prefira a palavra comum e o fato que dá para imaginar.

## Design system a partir de sites de referência

Quando o Alisson quer o visual "do jeito do site X" (ex.: Apple, Notion):

1. **O Claude mede o site de verdade.** Abre o site no navegador do app e extrai os valores calculados dos elementos visíveis (`getComputedStyle`), em 1440 e 1024 px: escala de tipografia com espaçamento entre letras, cores (incluindo as variáveis CSS do próprio site), botões com altura e espaçamento interno, raios, sombras, vidro e desfoque, curvas e durações de animação, larguras de layout. Grava em `referencias/design-<site>/medidas.md`. O executor constrói com números reais, sem chutar.
2. **Inspirar, nunca copiar.** Nada de fonte, logo, imagem, ícone, texto ou código da marca. Fontes de marca costumam ter licença restrita (a SF Pro da Apple só vale para plataformas Apple): usar uma gratuita equivalente (Inter variável, por exemplo) com as mesmas medidas. Ilustrações próprias de uma marca não se usam nem se imitam.
3. **Um catálogo por referência**, no formato de dois cliques ("Estrutura de projeto que sustenta o método" em [03-ORGANIZACAO.md](03-ORGANIZACAO.md)), com a mesma ordem de grupos nos dois, para comparar lado a lado. O último grupo mostra os componentes do próprio projeto naquele estilo: é ele que ajuda a decidir.
4. **Junção com tabela "de onde veio".** Quando o Alisson aprova mais de uma referência, o Claude escreve uma tabela por fundamento (neutros, escala de números, texto de interface, cor de ação, botão principal, status, raios, sombras, vidro, movimento) dizendo de qual referência vem e por quê. Fica registrado como revisável e aparece no catálogo final.
5. **Aplicar e limpar.** Uma tarefa cria o design system único e o catálogo; a seguinte troca o visual de todas as telas, apaga o design system provisório e as páginas de referência de dentro do sistema (os catálogos ficam em `referencias/`), e grava no `AGENTS.md` e no topo do `00-LEIA-PRIMEIRO.md` a regra permanente: "toda tela usa exclusivamente o design system único".
6. **A identidade vem antes das telas.** Se o protótipo for feito com cores provisórias, tudo precisa usar tokens, para a troca depois ser automática.

## Cores

- **A cor do logo é a fonte da verdade.** Quando o cliente reclamar de um tom, medir a cor do próprio logo e usar em tudo encerra a discussão.
- **Paleta fechada de 4 a 5 cores por página**, documentada no manual. Cor fora da paleta é erro; o executor lista no relatório o que encontrar.
- **Tom claro de uma cor se faz mudando só a luminosidade**, mantendo matiz e saturação (HSL). Misturar com branco deixa a cor acinzentada. Usar outro matiz "parecido" o cliente percebe como outra cor.
- Toda cor nova vem com o contraste do texto calculado (AA) e com uma imagem de comparação para o Alisson escolher.

## Fotos de pessoas

- **O Claude prepara a imagem; o executor só encaixa.** Recortes feitos com cuidado (cabelo separado fio a fio, sem cor do fundo antigo nos fios) vão prontos para a pasta, e o prompt diz "use como está, sem limpeza automática da máscara". A "limpeza" automática do executor costuma estragar o cabelo.
- **Foto cortada nas laterais parece recortada com tesoura** quando fica solta sobre um fundo. Saídas, em ordem de preferência: moldura que esconde as laterais; foto mais aberta pedida ao cliente; expansão com IA só da roupa e dos ombros.
- **Expansão com IA, do jeito seguro:** a IA redesenha a imagem inteira e muda detalhes do rosto. O Claude devolve o rosto real por cima da expansão; da IA ficam só a roupa e o fundo. Avisar o que a IA mudou (ex.: estampa da roupa).
- **Efeito de estilo** (aquarela, textura) se faz com partes reais de uma referência aprovada, não com formas desenhadas em código. Comparar lado a lado com a referência antes de publicar e procurar padrão repetido.
- **Enquadramento padronizado entre páginas:** olhos na mesma altura, respiro acima da cabeça, mesma moldura.
- **Nunca ampliar foto pequena.** Pedir o original ao cliente.
- Quando há várias fotos para escolher, o Claude escolhe a que fica melhor no site e diz por quê.

## Depoimentos e provas

- Texto de depoimento é sagrado: corte com "[...]" pode, reescrever não. Erro de digitação óbvio pode ser corrigido e registrado.
- Respostas anônimas entram como anônimas, sem nome, foto ou país inventados.
- A mesma pessoa nunca aparece duas vezes como se fossem pessoas diferentes.
- Números e resultados só da fonte (vídeo, print, confirmação do cliente). Fonte ambígua: mostrar o que é certo até o cliente confirmar.
- Resumo de vídeo vem da transcrição. Ficam de fora detalhes que atrapalham a venda ou expõem a pessoa.
- Textos tirados da página a pedido do cliente ficam guardados nos dados, só escondidos: podem voltar.

## Sites em vários idiomas

- Toda mudança feita no idioma principal vale para os outros, mesmo que a tarefa não diga. Regra permanente da fila.
- Texto novo traduzido pelo executor fica marcado para revisão de alguém fluente, numa lista de pendências.
- Fala de cliente, aluno ou depoente nunca é substituída pela tradução: fica o original e a tradução menor, marcada como tradução.
- De tempos em tempos, uma tarefa só de conferência: cada página nos outros idiomas ao lado da principal, seção por seção.
