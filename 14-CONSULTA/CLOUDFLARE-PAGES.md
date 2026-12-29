# Publicar no Cloudflare Pages

Aprendido em um sistema de loja com Supabase, em 29/12/2026. O guia da Vercel continua valendo: [VERCEL.md](VERCEL.md).

## Pergunte sempre: Vercel ou Cloudflare?

Antes de criar a hospedagem de qualquer projeto, pergunte ao Alisson qual usar, com a recomendação e o motivo. Não escolha sozinho nem repita a do projeto anterior.

| Caso | Recomendação |
|---|---|
| Uso pessoal, teste ou demonstração | Vercel: publica a cada push, sem chave para criar |
| Empresa ou cliente, no plano grátis | Cloudflare: o grátis da Vercel não permite uso comercial |
| Next.js com servidor | Vercel. Se for comercial, plano pago ou estudar o Cloudflare Workers antes |
| Site estático com o servidor no Supabase | funciona nas duas |

As duas podem conviver: demonstração com dados fictícios na Vercel e sistema real no Cloudflare.

Em 29/12/2026 o Cloudflare indicava o **Workers** para projetos novos. O Pages funcionava normalmente. Confira a [página oficial](https://developers.cloudflare.com/pages/) antes de começar.

## Limites grátis em 29/12/2026

500 montagens por mês pelo Git, 20 mil arquivos por site, 25 MB por arquivo e 100 domínios por projeto. Confira de novo em [Limits](https://developers.cloudflare.com/pages/platform/limits/).

## O que o Alisson faz

Mande um passo por vez, com o link. A tela tem muitas opções.
1. Entrar em `dash.cloudflare.com`, com o e-mail de quem é dono do projeto.
2. Em `dash.cloudflare.com/profile/api-tokens`: **Create Token**, permissão **Cloudflare Pages: Edit** e mais nada. Na tela de modelos, é **Start from scratch**. O filtro de IP fica vazio.
3. Colar a chave e o código da conta em `.env.cloudflare.local`, fora do Git, que o Claude abre no Bloco de Notas. O código da conta é o que vem depois de `dash.cloudflare.com/` e não é secreto. A chave nunca vai no chat.

## O que o Claude faz

1. Confere a chave em `GET /user/tokens/verify` e lista os projetos da conta. Não toca nos outros.
2. Cria o projeto: `POST /accounts/CONTA/pages/projects`, com `name` e `production_branch`.
3. Monta o site com as variáveis públicas. No envio direto, elas entram na montagem feita no computador, e não no painel.
4. Cria `_headers` na pasta montada, com os mesmos cabeçalhos do `vercel.json`: CSP com o endereço do Supabase, `noindex` e os demais. O Cloudflare não lê o `vercel.json`.
5. Envia: `npx wrangler@4 pages deploy PASTA --project-name NOME --branch main`, com `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no ambiente.
6. Libera o endereço `.pages.dev` nas origens do servidor e em Auth > Site URL, no Supabase.

Deixe tudo em um comando do projeto que só publica com `--enviar`.

## Cuidados

- **Envio direto não vira automático.** Projeto criado assim não pode ser ligado ao Git depois: é preciso criar outro. Push não publica nele, o que é bom para sistema em uso.
- **Página sem `404.html` abre o início em qualquer endereço.** Serve para sistema de uma página só. O efeito ruim: arquivo que ainda não chegou volta como página, com código 200, e a tela fica em branco.
- **Espere depois de enviar.** O site falhou segundos depois do envio e voltou sozinho. O comando só termina quando o arquivo principal responder três vezes como JavaScript.
- Cada envio cria também um endereço próprio, `CODIGO.NOME.pages.dev`. Ele é público e não entra nas origens do servidor.

## Conferir depois de publicar

- [ ] Cabeçalhos no ar, com CSP e `noindex`.
- [ ] Login, gravação e leitura depois de atualizar a página, com pessoa inventada, em 1440 e 390.
- [ ] Servidor recusa outro endereço de origem.
- [ ] Nenhum erro no navegador.
- [ ] HANDOFF com conta, projeto, comando de publicar e **nomes** das variáveis.
