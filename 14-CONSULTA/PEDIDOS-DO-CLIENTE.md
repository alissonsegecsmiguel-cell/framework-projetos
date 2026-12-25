# Pedidos do cliente

Consulte quando chegar print, documento ou lista de ajustes de cliente.

## Pedidos do cliente

1. O Alisson cola os prints da conversa ou o documento do cliente.
2. O Claude transcreve cada pedido com as palavras do cliente, numera os itens e salva os prints numa pasta datada de referência.
3. Onde o pedido conflita com uma regra do projeto, a regra vence e isso fica escrito na tarefa.
4. Onde o pedido é ambíguo, o Claude diz como interpretou e pede confirmação ao Alisson antes de mandar para o executor.
5. A tarefa termina com a **revisão final obrigatória** ("Revisão final obrigatória").
6. Quando o cliente fez uma pergunta no meio dos pedidos, o Claude sugere a resposta para o Alisson enviar.

## Revisão final obrigatória

Para todo pedido que veio do cliente, o prompt termina assim: depois de publicar, o executor reabre o documento do cliente e confere item por item na página publicada, em desktop e celular, em todos os idiomas, com print, numa tabela "Pedido | Página | Feito? | Print". Nenhum pedido pode ficar sem linha. O que não foi feito é corrigido e publicado de novo; o que não for possível vira pendência com o motivo.
