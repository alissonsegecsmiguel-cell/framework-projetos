# Publicar na Vercel

Aprendido no `medidor-celular`, em 25/12/2026. Leia antes de publicar, escolher onde guardar dados ou criar um app instalável. Projeto com login e banco lê também [SUPABASE.md](SUPABASE.md).

## O que é, em uma linha

A Vercel hospeda a página e roda pequenas funções no servidor. Ela **não guarda dados** entre uma visita e outra: isso pede um armazenamento ligado a ela.

## Antes de publicar

- **Uso.** O plano grátis (Hobby) é só para uso pessoal e não comercial. Projeto de cliente ou empresa: veja "Uso comercial e hospedagem grátis" em [SUPABASE.md](SUPABASE.md).
- **Autorização.** Primeira publicação, criar banco e aceitar termos dependem do Alisson, como na parte [09](../09-SEGURANCA.md). Termos quem aceita é ele, no navegador.
- **Endereço.** O `.vercel.app` é público, mesmo com o repositório privado. O que é pessoal precisa de chave ou login conferido no servidor. Esconder na tela não protege.
- **Google.** Para ficar fora da busca, envie o cabeçalho `X-Robots-Tag: noindex` pelo `vercel.json`.

## Onde guardar dados

Conte as gravações por mês antes de escolher. Uma a cada 5 minutos dá cerca de 9 mil. Limites grátis em 25/12/2026; confira de novo nas páginas oficiais:

| Opção | Limite grátis por mês | Serve para |
|---|---|---|
| [Upstash Redis](https://upstash.com/docs/redis/overall/pricing) | 500 mil comandos, um banco por conta | valor pequeno que muda muito |
| [Vercel Blob](https://vercel.com/docs/vercel-blob/usage-and-pricing) | 2 mil gravações, 1 GB | arquivos que mudam pouco |
| [Global Config](https://vercel.com/docs/edge-config/edge-config-limits), antigo Edge Config | 250 gravações | configuração quase fixa |
| Supabase | veja [SUPABASE.md](SUPABASE.md) | login, tabelas e histórico |

- Dado que muda nunca vira commit: cada push gera uma publicação.
- O único banco Upstash grátis da conta já é do `medidor-celular`. Outro projeto precisa de outra solução ou de decisão do Alisson.

## Publicar pelo programa da Vercel

Poupa cliques do Alisson. Ele só confirma o login e aceita os termos. Peça autorização antes: o login dá acesso à **conta inteira**.

1. Instale o pacote `vercel` numa pasta temporária, fora do projeto.
2. `vercel login` mostra um endereço e um código. O Alisson abre, confere o código e confirma.
3. `vercel project ls`: veja o que já existe e não toque nos outros projetos.
4. `vercel project create nome` e `vercel link --yes --project nome`. O `link` cria um `.env.local` com credencial e altera o `.gitignore`: confira que nada disso entra no Git.
5. Variáveis: `vercel env add NOME -e production --sensitive`, com o valor vindo de um arquivo. Nunca mostre o valor na conversa.
6. Banco: `vercel integration add upstash/upstash-kv --billing-plan free --meta autoUpgrade=false --no-env-pull`. Escreva sempre o plano grátis. Na primeira vez ele para e pede os termos.
7. `vercel deploy --prod --yes` e depois `vercel git connect`, para cada push na `main` publicar sozinho.
8. No fim, `vercel logout`. O site continua no ar.

Daí em diante, **push é publicação**. Mudança que espera aprovação fica sem push. Variável nova só vale na publicação seguinte.

## Projeto simples, sem Next.js

- Páginas em `public/`, funções em `api/` e lógica em `src/`. No `vercel.json`: `"framework": null` e `"outputDirectory": "public"`. Assim, documentos e código não ficam no ar.
- Um arquivo `api/nome.mjs` que exporta `GET` e `POST` já funciona, sem dependências.

## Chave de acesso, quando só uma pessoa usa

- Uma chave por aparelho, cada uma com um poder só: a que lê não grava.
- Um script sorteia as chaves e grava fora do projeto, sem mostrar na tela. A Vercel guarda só o SHA-256, que não permite descobrir a chave.
- Chave digitada no celular não usa letras que se confundem, como `l`, `i` e `o`.

## App instalável (PWA)

- O service worker busca primeiro na internet e usa a cópia guardada só se falhar. Dado pessoal nunca entra nessa cópia.
- Ponha prazo curto nessa busca. Com o celular conectado a uma internet travada, a página ficava uns 12 segundos em branco; com prazo de 3 segundos e uso da cópia, abriu em 3,2.
- Mudou o visual, mude o nome da cópia e apague a antiga.
- Teste sem internet, com internet travada e com erro do servidor, além do caso normal.

## Conferir depois de publicar

- [ ] Sem chave, ler e enviar respondem 401.
- [ ] `HANDOFF.md`, `AGENTS.md`, `package.json`, `.env.local` e arquivos de `src/` respondem 404.
- [ ] Os arquivos no ar são iguais aos do último commit.
- [ ] Os dados na página são iguais aos da fonte.
- [ ] O envio automático funcionou sozinho, e não só quando rodado à mão.
- [ ] Testado no celular do Alisson.
- [ ] HANDOFF com conta, plano, projeto, banco e **nomes** das variáveis.
