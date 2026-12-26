# Supabase

Consulte ao criar, publicar ou integrar um projeto com login e banco. Procure o título de que precisa; não é para ler inteiro.

## Apps com login, banco e dados de pessoas (Supabase)

Aprendido no app da Igreja Kemuel. Vale para qualquer projeto com Supabase, Vercel e dados de pessoas.

### Antes de criar qualquer coisa
- **Conta de quem?** Supabase, Vercel, Resend e domínio criados com o e-mail do cliente ou da organização, não com o pessoal do Alisson, para o projeto poder ser entregue. Registrar no HANDOFF qual e-mail foi usado em cada serviço.
- **Região**: Supabase em São Paulo; na Vercel, Function Region também em São Paulo (`gru1`). Banco e servidor longe um do outro deixam toda tela lenta. A região não muda depois: conferir no painel (ou em `npx supabase projects list`) antes da primeira migração. No Tio Carlinhos o projeto nasceu nos EUA e só foi notado na aplicação.
- **Repositório privado** sempre que houver dados de pessoas, mesmo que o código pareça inofensivo.
- **Dado sensível?** Pela LGPD, alguns dados revelam mais do que parecem: ser membro de uma igreja revela religião; ser paciente revela saúde. Nesses casos o projeto ganha termo de uso com aceite registrado desde a primeira versão.
- **Uso comercial e hospedagem grátis.** O plano grátis da Vercel (Hobby) é só para uso pessoal e não comercial. Sistema de empresa, mesmo interno e sem cobrar nada, é uso comercial. A Cloudflare (Pages/Workers) tem plano grátis que permite uso comercial. Quando todo o servidor fica no Supabase, trocar de hospedagem não muda o código, só configurações. O Claude informa no começo, e a decisão é do Alisson. Se for trocar, que seja antes de mandar convites, porque o endereço vai no e-mail.

### Configuração do Supabase (no painel, pelo Alisson)
- Em Data API: **"Grant API access to new tables automatically" desligado** e **"Enable RLS on new tables automatically" ligado**. Assim nenhuma tabela nova nasce aberta.
- Usar as **chaves novas**: `publishable` (pode ir para o navegador) e `secret` (só no servidor). Não usar `anon` e `service_role` em projeto novo.
- A URL do projeto vai **sem** `/rest/v1/` no final. Esse erro já aconteceu e quebra tudo sem mensagem clara.
- Auth > URL Configuration: Site URL com o domínio final e redirecionamentos para o domínio, para o endereço `.vercel.app` e para o endereço local do projeto (`localhost:3000` no Next, `127.0.0.1:5173` no Vite), cada um com `/**`.
- O endereço publicado fica registrado no HANDOFF e no `docs/` assim que existir. Funções que conferem a origem (CORS) e convites dependem dele; quando ninguém anota, a tarefa trava procurando.
- Modelos de e-mail em português, escritos pelo Claude e colados pelo Alisson.
- **O executor pode fazer a parte do Auth pela CLI**, sem o Alisson clicar: `supabase init`, `supabase config pull --force`, editar `site_url`, `additional_redirect_urls` e `enable_signup` em `supabase/config.jsonc`, conferir com `supabase config diff` (só as mudanças esperadas) e aplicar com `supabase config push --yes`. O arquivo vai para o Git: os segredos aparecem como `env(...)`. O ajuste de Data API não vem por esse caminho; a migração cobre com `revoke all` e `grant` explícitos.

### Chaves e variáveis
- `.env.local` na máquina (fora do Git) e variáveis de ambiente na Vercel. O `.env.example` vai para o Git só com os **nomes**.
- A **publishable key** pode ser colada no chat. A **secret key**, a senha do banco e qualquer token nunca: o Alisson cola direto no `.env.local` ou na Vercel.
- A secret key nunca vai para variável com prefixo `NEXT_PUBLIC_` (Next) ou `VITE_` (Vite). O arquivo que a usa começa com `import 'server-only'`. A Vercel avisa quando uma variável com esses prefixos vai para o navegador: para a URL e a publishable key é esperado (marcar como "Config"), sem tirar o prefixo.
- **Segredo de um projeto para outro sem passar pelo chat.** Quando as chaves já existem no `.env.local` de outro projeto, o Alisson roda no PowerShell dele um comando que filtra só as linhas necessárias para um arquivo temporário, envia (ex.: `npx supabase secrets set --env-file`) e apaga o temporário. O Claude confere os **nomes** no arquivo de origem sem ler os valores.
- Segredos de Edge Functions (URLs e chaves de planilhas, APIs) ficam só nos segredos da função, nunca com prefixo de navegador. Chamar uma API com chave direto do navegador expõe a chave.
- Variáveis novas na Vercel só valem depois de um novo deploy.
- Segredos do GitHub Actions (backup, banco ativo) têm os nomes exatos escritos na tarefa. Nome errado ou faltando foi a primeira falha do backup da Kemuel. Rodar e conferir os workflows fica com o Claude, pela ferramenta do GitHub ("GitHub Actions pelo próprio Claude" em [13-COMO-CONDUZIR.md](../13-COMO-CONDUZIR.md)).

### Banco
- **RLS em toda tabela**, com permissões explícitas e nada liberado para quem não fez login, a não ser o que a tarefa disser.
- Ações de poder (aprovar, desativar, tornar líder, tornar administrador) passam por funções no banco (`security definer`) que conferem o papel de quem chamou. Esconder o botão na tela não protege nada.
- Um script de verificação (`scripts/verificar-banco.mjs`) testa que, sem login, cada tabela e cada função nova é negada. Toda tarefa que cria tabela ou função amplia esse script. Funções de gatilho (`returns trigger`) não são chamáveis de fora e respondem 404, não 401/403: o script aceita 404 só para elas.
- **Produção recebe só migrações novas e aditivas**, sempre com `supabase db push --dry-run` antes. Proibido no banco remoto: `db reset`, `DROP`, `TRUNCATE`, apagar coluna com dado, criar usuário de teste.
- Testes com dados ficam no Supabase local ou em prévias com pessoas claramente fictícias ("Maria Exemplo").
- A CLI roda com `npx supabase`. O primeiro login da CLI abre o navegador: a tarefa avisa que o Alisson precisa estar por perto.
- **Login da CLI numa janela do Alisson.** O terminal aberto pelo executor pode estar em modo automático e recusar perguntas ("Cannot prompt for input in JSON output mode"). Login e `supabase link`, que pede a senha do banco, rodam num PowerShell aberto pelo próprio Alisson; o executor só diz o comando. O código de verificação é digitado, não colado: colado, os caracteres se perdem. Plano B: token de acesso da conta (`sbp_...`), usado só no comando e apagado depois.
- **Primeiro administrador**: por um SQL curto, escrito pelo Claude e rodado pelo Alisson no SQL Editor, conferido com uma consulta logo depois. Do segundo em diante, pelo próprio app, com registro de quem fez. O SQL encontra a pessoa pelo e-mail (`select id from auth.users where email = '...'`): copiar UID à mão é onde mais se erra.
- **CLI 3.x em modo agente.** Depois do login feito pelo Alisson, o executor roda `link`, simulação e aplicação sem pedir senha. Dois cuidados: `db push` aponta para o banco **local** por padrão, então simulação e aplicação levam `--remote`; e a CLI recusa alterar o banco remoto sem `--yes`, que só entra depois do "sim" do Alisson à simulação mostrada.
- **Ordem para ligar o site ao banco:** contas criadas e acesso conferido **antes** de colocar as variáveis do banco na hospedagem. Com as variáveis e sem contas, o site publicado vira só uma tela de entrar que ninguém consegue usar.

### Arquivos e fotos
- Bucket **privado**, entregue por URL assinada de curta duração.
- Foto de pessoa é opcional sempre que der: exigir foto travou cadastros na Kemuel.
- Página pública (ex.: conferência de QR Code) mostra o mínimo (nome, foto, situação), tem `noindex` e usa um código aleatório próprio, nunca o id do usuário.

### E-mail
- O e-mail padrão do Supabase serve só para teste: o limite de envios é muito baixo e, **sem SMTP próprio, ele só entrega para quem faz parte da equipe do projeto no Supabase**. Por isso o "esqueci minha senha" funciona para o Alisson e o convite para outra pessoa falha. Configurar o SMTP **antes** do primeiro convite. Para valer, SMTP próprio (Resend), com o domínio verificado (DKIM, SPF e DMARC no DNS) e remetente do domínio (ex.: `nao-responda@dominio`).
- **Sem domínio próprio ou sem acesso ao DNS:** o Gmail do Alisson como SMTP, com uma senha de app (exige a verificação em duas etapas no Gmail). Host `smtp.gmail.com`, porta 465, remetente com o nome do sistema. Serve para o volume de um sistema interno.
- Nunca colocar alguém na equipe do Supabase só para o e-mail chegar: isso dá acesso ao painel do banco inteiro, passando por cima das regras do sistema.
- No Resend, desligar o rastreamento de cliques e de abertura: links reescritos ajudam o e-mail a cair no spam.
- Testar em Gmail **e** Hotmail/Outlook. Só está pronto quando chega na caixa de entrada.

### Plano gratuito: o que ele não faz
- **Pausa o projeto parado.** Um workflow do GitHub Actions chama uma função simples (`ping`) duas vezes por semana com a publishable key.
  - Em repositório **público**, o GitHub desliga workflows agendados depois de 60 dias sem commit. Repositório privado não tem esse problema. Se for público, o ping precisa avisar quando falhar, para alguém religar.
- **Não dá backup baixável.** Workflow semanal faz `supabase db dump` (papéis, estrutura e dados) e copia as fotos, criptografa com uma senha guardada nos segredos (`BACKUP_PASSPHRASE`) e guarda como artefato do Actions por 90 dias. Backup nunca vai para commit, branch ou release.
- Para o backup conectar no banco, usar a URL do **Session pooler (porta 5432)** do Supabase. A conexão direta não funciona no Actions. No painel, fica em Connect > Direct (Connection string) > método Session pooler.
- **Montar essa URL:** trocar `[YOUR-PASSWORD]`, com os colchetes, pela senha do banco. Senha com `@ # / : ? % &` quebra a URL: usar senha só com letras e números (ou codificar os caracteres). O GitHub nunca mostra o valor de um segredo salvo; para corrigir, montar a linha de novo e substituir. Trocar a senha do banco não derruba o sistema no ar; só a CLI vai pedir a senha nova.
- **Backup só vale com restauração testada.** O mesmo workflow restaura o dump num banco local descartável e confere tabelas e fotos. Imagens do Docker Hub podem bater no limite de download (`toomanyrequests`); usar a imagem do Postgres em `public.ecr.aws`.
  - Num Postgres comum faltam os papéis internos do Supabase (`anon`, `authenticated`, `authenticator`, `supabase_admin`, `supabase_auth_admin` e outros), e o dump de papéis cita alguns deles. Criar esses papéis **antes** de restaurar `papeis.sql`. Sem isso, a primeira cópia do Tio Carlinhos falhou só com "exit code 3".
  - A conferência por contagem ignora `auth.schema_migrations`: a exportação de dados não a inclui e um projeto novo já a traz. E compara as listas já ordenadas, porque o banco restaurado pode ordenar nomes de outro jeito. Com esses três ajustes, a cópia do Tio Carlinhos ficou verde em 26/12/2026.
  - Cada etapa da restauração diz o nome dela e as linhas de `ERROR` quando falha, sem dados. Um erro escondido num log interno não dá para consertar.
- Senha do backup guardada também fora do GitHub (gerenciador de senhas do Alisson). Sem ela, o backup não abre.
- O Alisson abre um backup na mão pelo menos uma vez, para saber que consegue.

### Limpeza automática
Qualquer rotina que apaga dados (cadastros recusados, contas paradas) começa só relatando o que apagaria. Apagar de verdade depende de uma variável ligada pelo Alisson (`LIMPEZA_ATIVA=true`), com prazos escritos no HANDOFF.

### App instalável (PWA) e notificações
- O service worker **nunca** guarda páginas logadas, telas de login, chamadas ao Supabase ou páginas públicas de conferência. CSS e JS com versão no endereço.
- Notificação no celular: permissão pedida só depois de um toque da pessoa; texto genérico, sem nomes nem conteúdo, porque aparece na tela bloqueada; chaves VAPID só na Vercel. No iPhone, só funciona com o app instalado na tela de início.
- Mandar notificação só para o que é importante. Notificação demais faz a pessoa desligar todas.

### Permissões e cadastro
- O HANDOFF tem a tabela de quem pode o quê ("O HANDOFF.md" em [03-ORGANIZACAO.md](../03-ORGANIZACAO.md)), e a tela de administração mostra os papéis de forma simples: tornar alguém líder ou administrador em poucos toques, a partir da pessoa ou do grupo.
- Cadastro com aprovação ou livre é decisão do Alisson, com a consequência dita antes: livre é mais fácil para as pessoas, mas o app deixa de saber quem é membro de verdade.
- Toda ação de administrador fica registrada (quem, o quê, quando).
- **Sistema pensado para uma pessoa só tem uma armadilha:** a função que, no primeiro login, cria a empresa de quem entra. Se outra pessoa for criada, ela entra num sistema vazio. Por isso o acesso é **por convite desde o começo**: a primeira empresa nasce para o primeiro usuário, e depois só entra quem tiver convite (papel definido, vinculado à mesma empresa). Quem não tem convite não ganha nada.
- **Convite sem e-mail:** se o SMTP ainda não estiver pronto, criar o usuário no painel do Supabase com "Auto Confirm User" e senha provisória, e depois fazer o convite no sistema, que só faz o vínculo. A ordem importa. A senha provisória vai por canal privado.
- Papel com acesso total (sócio) exige a verificação em duas etapas antes de ver qualquer dado.

### Checklist antes de liberar para as pessoas
- [ ] Domínio próprio ligado e redirecionamentos do Auth atualizados.
- [ ] E-mail chegando na caixa de entrada.
- [ ] Backup rodou e a restauração passou.
- [ ] Banco ativo rodando.
- [ ] `verificar-banco` passando.
- [ ] Termo de uso publicado, com aceite registrado.
- [ ] Teste completo no celular com a conta de teste e a de administrador.
- [ ] Revisão de segurança feita num projeto Supabase separado, nunca no de produção.
- [ ] Verificação em duas etapas ligada nas contas do Alisson: Gmail primeiro (recupera todas as outras), depois GitHub, Supabase e Vercel, com os códigos de recuperação guardados.

### Proteções que o executor faz sem depender do Alisson
- **Segundo fator no login** (app autenticador, nativo do Supabase), exigido também nas regras do banco, mas só para quem já ativou. Assim ninguém fica trancado para fora antes de ativar.
- **Cabeçalhos de segurança** no site (CSP restrita ao próprio site e ao Supabase, bloqueio de abrir dentro de outro site, `nosniff`, política de referência, HSTS), testados em todas as telas.
- **Saída automática por inatividade** e "sair de todos os aparelhos".
- **Funções do servidor aceitam só origens da lista** (site publicado e endereço local), nunca `*`.
- **Histórico de alterações** só de inserção: quem criou, mudou ou apagou, valor antes e depois. Ninguém altera nem apaga, nem pela tela.
- **Verificação a cada push** no GitHub (build, testes e auditoria de dependências) e alerta semanal de dependências vulneráveis.

### Integrações (planilhas, plataformas de venda, banco)
- **Chave só no servidor.** A integração roda numa Edge Function com os segredos dela; o navegador nunca chama a API com chave.
- **Cópia periódica, não consulta ao vivo.** A função busca os dados de hora em hora (e por um botão "Atualizar agora") e guarda uma cópia só de leitura em tabelas separadas. A tela abre rápido e continua funcionando se a fonte cair.
- **Não somar a mesma coisa duas vezes.** Dados de outra fonte sobre a mesma empresa ficam fora do caixa até o Alisson decidir qual é a fonte oficial e a partir de qual mês. Enquanto isso, uma tela de conferência mostra lado a lado, linha por linha, o que bate e o que difere.
- **Reaproveitar a validação que já existe.** Se outro projeto já valida o formato dos dados, a tarefa porta essa validação em vez de refazer.
- **Dados de terceiros (LGPD):** de vendas e extratos, guardar só o necessário (produto, data, valor, situação); nome, e-mail e documento de quem comprou ou pagou ficam de fora, e números de CPF e CNPJ nunca chegam à tela.
- **Extrato do banco:** ligar direto ao banco (Open Finance) exige um intermediário pago. O caminho grátis é importar o arquivo OFX ou CSV que o banco exporta, sem guardar o arquivo, sem duplicar ao importar de novo, e conciliar com os lançamentos. A conciliação feita assim serve depois para o Open Finance, se um dia for contratado.
