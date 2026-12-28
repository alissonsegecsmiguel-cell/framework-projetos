# 06. Banco de dados

## O que é, em palavras simples

Banco é onde o sistema guarda o que não pode se perder. Uma **tabela** é parecida com uma aba de planilha: cada **linha** é um registro (um cliente) e cada **coluna** é uma informação (o nome). Uma linha pode apontar para outra: o pedido aponta para o cliente que pediu. Essa ligação permite montar o histórico de uma pessoa sem copiar o nome dela em todo lugar.

A diferença para a planilha é que o banco **recusa o que está errado**: pagamento negativo, pedido sem cliente, pessoa sem permissão.

## Precisa mesmo de banco?

| Situação | Use |
|---|---|
| Conteúdo que só a equipe muda, como textos e preços do site | arquivos em `dados/*.json` |
| Protótipo com dado fictício | o próprio navegador |
| Números que já vivem numa planilha | a planilha como fonte, com leitura pelo servidor |
| Várias pessoas ou aparelhos, login, histórico, dado que não pode sumir | banco (Supabase) |

O navegador não serve para dado real: limpar o histórico ou trocar de celular apaga tudo.

## Ordem de construção

1. **Protótipo aprovado.** As telas mostram quais dados existem. Banco antes disso é refeito.
2. **`docs/BANCO.md`** pelo [modelo](12-MODELOS/BANCO-MODELO.md): tabelas em português simples, ligações e quem pode o quê.
3. **Alisson aprova** as permissões e o que será guardado sobre pessoas.
4. **Migração**, que é o arquivo com a receita das mudanças, testada no computador.
5. **Testes**: sem login, com login sem permissão, com cada papel, envio repetido e falha no meio.
6. **Ensaio** com `--dry-run` e, depois do aceite, aplicação no banco de verdade.
7. **Backup restaurado** uma vez, antes de entrar dado real.

## Como desenhar as tabelas

- **Uma tabela por assunto.** Cliente, pedido, item e pagamento são quatro assuntos.
- **Nomes em português**, minúsculos, sem acento, no plural: `clientes`, `itens_do_pedido`.
- **Toda linha tem `id` próprio** (`uuid`). Nome, telefone e e-mail mudam e podem repetir.
- **Ligação de verdade entre tabelas** (chave estrangeira), para não existir pedido sem dono.
- **O que dá para calcular não se guarda.** Quanto a pessoa deve = compras menos pagamentos. Um campo de saldo editável, cedo ou tarde, fica errado.
- **O que era verdade no dia fica gravado.** O preço da venda vai no item; mudar o preço do produto não muda a venda antiga.
- **Dinheiro em centavos e peso em gramas**, números inteiros.
- **Dia sem hora é `date`; momento exato é `timestamptz`.** O fuso do projeto fica no `AGENTS.md`.
- **Registro importante se cancela com data**, sem apagar.
- **O banco faz a regra valer**: obrigatório, maior que zero, uma das opções. A tela ajuda, mas não protege.
- **Tudo ou nada.** Entrega e pagamento feitos juntos entram numa função única. Se um falhar, nenhum fica.
- **Toque duplo não duplica.** O `id` nasce no aparelho e o banco recusa o repetido.
- **`criado_em` em tudo**; quem criou e o histórico de mudanças onde houver dinheiro ou mais de uma pessoa.

Exemplo de leitura: `clientes` → `pedidos` → `itens_do_pedido`, e `clientes` → `pagamentos`. O histórico de um cliente é uma consulta que junta pedidos e pagamentos por data. Não precisa de uma tabela "histórico do cliente".

## Quem pode o quê

Todo projeto com login tem esta tabela preenchida **antes** de criar o banco:

| Ação | Sem entrar | Usuário | Dono | Alisson |
|---|---|---|---|---|
| Ver | | | | |
| Criar e corrigir | | | | |
| Cancelar | | | | |
| Dar acesso | | | | |

A regra é aplicada no banco (RLS), em toda tabela. Esconder um botão não impede ninguém.

## Mudar um banco que já tem dados

1. Backup recente e restaurável.
2. Acrescentar primeiro: coluna nova, sem mexer na antiga.
3. Copiar os dados e conferir a contagem.
4. Trocar o sistema para usar a nova.
5. Remover a antiga só em outra tarefa, com autorização do Alisson.

A migração já aplicada não se edita. Correção é uma migração nova.

**Planilha, agenda ou outro lugar com dado real em uso** segue a mesma ideia:
1. Cópia de segurança com a data no nome.
2. Ensaio completo em outra cópia, sem tocar na verdadeira.
3. Totais e quantidades anotados antes e comparados depois. Só pode mudar o que foi pedido.
4. Se os dois lados se atualizam sozinhos, atualize de novo e confira que nada voltou, duplicou ou ficou pendente.
5. Só então a mudança vai para a verdadeira, igual à ensaiada.

## Supabase

Contas, chaves, e-mail, backup, convites, notificações, integrações e a lista de conferência antes de liberar estão em [SUPABASE.md](14-CONSULTA/SUPABASE.md). Leia só o título que a tarefa pede. O mínimo que vale sempre:

- RLS em toda tabela e nada liberado para quem não entrou.
- Chave `secret` nunca no navegador nem no Git.
- Banco com dado real recebe só mudança que acrescenta, com `--dry-run` antes.
- Backup restaurado uma vez antes de entrar dado real.
