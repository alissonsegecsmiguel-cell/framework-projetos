# AGENTS.md: regras do projeto

> Modelo. Copie para a raiz do projeto como `AGENTS.md`, preencha os colchetes e apague esta linha.

**Projeto:** [nome]. **Para quem:** [quem usa]. **Tipo:** [site, sistema...]. **Framework:** versão [1.0].

## Antes de qualquer tarefa

1. Leia este arquivo e a parte "Em andamento" do `HANDOFF.md`.
2. Projeto novo, fase nova ou tarefa média ou grande: leia `../00-FRAMEWORK/00-LEIA-PRIMEIRO.md` e só as partes que ele indicar. Se a pasta não existir neste computador, siga este arquivo e avise.
3. Rode `git status` e `git log --oneline -10`. Termine ou registre o que ficou sem commit.
4. Diga quanto tempo vai levar.

## Quem coordena

- O Claude Code planeja, confere e faz o commit, como em `../00-FRAMEWORK/13-COMO-CONDUZIR.md`.
- O Codex chamado por ele só executa: não faz commit, push nem chama outra IA. Devolve arquivos alterados, testes e dúvidas.
- O Codex aberto direto pelo Alisson coordena sozinho e segue este arquivo inteiro.

## Produto

- [O que o projeto precisa fazer bem, em uma linha.]
- Tarefas principais e metas de uso: [ação: até N toques].
- Palavras da interface: [use / evite].

## Código

- Tecnologia: [ ]. Abrir: [comando ou atalho]. Testar: [comandos].
- Fuso: [America/Fortaleza].
- Toda tela usa só o design system do projeto (`docs/DESIGN-SYSTEM.md`). Peça nova entra primeiro nele, com exemplo no catálogo.
- Dependência nova só quando o que existe não resolve; registre o motivo.
- Nada pago sem autorização.

## Segurança

- Repositório [privado/público]. Nunca enviar `.env`, chave, senha ou dado real de pessoa.
- Apagar, publicar, mudar permissão ou estrutura com dado real: só com autorização do Alisson.

## Git

- Arquivo por arquivo, nunca `git add .`. Sem force push.
- Atualize o `HANDOFF.md` antes do commit e envie no mesmo push, na `main`.
- Tarefa média ou grande: feche a medição antes do commit (parte 13, "Medir").

## Testes antes do commit

1. [build e verificação] sem erro.
2. Telas em 1440, 1024, 760 e 390 px.
3. Vazio, erro e valor extremo.
4. Favicon próprio e título certo na aba.

## Diferenças em relação ao framework

- [Regra diferente e o motivo. Se não houver, escreva "nenhuma".]
