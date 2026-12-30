# Iniciador: abre os programas do dia a dia, os links e os projetos no VS Code.
# Chamado pelo atalho "Abrir projeto" e por C:\projetos claude\ABRIR-PROJETO.bat. Não altera nenhum projeto.
$raiz = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$perfil = 'IA'
$espera = 5

# Para trocar de navegador, mude só esta linha. Exemplo: 'Zen'
$navegador = 'Microsoft Edge'
$teclaDeAtalho = 'ALT+SHIFT+A'
# O endereço dos seus links fica fora do Git: a primeira linha deste arquivo, na pasta dos projetos.
$arquivoDosLinks = Join-Path $raiz 'LINKS-DO-INICIADOR.txt'
$links = if (Test-Path -LiteralPath $arquivoDosLinks) { [string](Get-Content -LiteralPath $arquivoDosLinks -TotalCount 1 -Encoding UTF8) } else { '' }
$links = $links.Trim()
$quantosRecentes = 6

$code = @(
  "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe",
  "$env:ProgramFiles\Microsoft VS Code\Code.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1

$projetos = @(Get-ChildItem -LiteralPath $raiz -Directory |
  Where-Object { $_.Name -ne '00-FRAMEWORK' -and (Test-Path -LiteralPath (Join-Path $_.FullName 'AGENTS.md')) } |
  Sort-Object Name)

# Último trabalho no projeto: a data mais nova entre o HANDOFF.md e os registros do Git.
function UltimoUso($pasta) {
  $datas = @('HANDOFF.md', '.git\index', '.git\logs\HEAD') | ForEach-Object { Join-Path $pasta $_ } |
    Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object { (Get-Item -LiteralPath $_ -Force).LastWriteTime }
  if ($datas) { return ($datas | Sort-Object -Descending | Select-Object -First 1) }
  return [datetime]::MinValue
}

# Os recentes vêm primeiro; os outros continuam em ordem alfabética e aparecem com V.
$recentes = @($projetos | Sort-Object @{ Expression = { UltimoUso $_.FullName }; Descending = $true }, Name | Select-Object -First $quantosRecentes)
$nomesRecentes = @($recentes | ForEach-Object { $_.Name })
$projetos = @($recentes) + @($projetos | Where-Object { $nomesRecentes -notcontains $_.Name })
$visiveis = $recentes.Count

function LerTecla { return [Console]::ReadKey($true) }

# Abre o programa instalado. Se não achar, abre o site. Devolve $false se não houver nenhum dos dois.
function AbrirPrograma($nome, $site) {
  $apps = @(Get-StartApps)
  $app = $apps | Where-Object { $_.Name -eq $nome } | Select-Object -First 1
  if (-not $app) { $app = $apps | Where-Object { $_.Name -like "$nome*" } | Sort-Object { $_.Name.Length } | Select-Object -First 1 }
  if ($app) { Start-Process -FilePath explorer.exe -ArgumentList ('shell:AppsFolder\' + $app.AppID); return $true }
  if ($site) { Start-Process -FilePath $site; return $true }
  Write-Host "  Não encontrei: $nome."
  return $false
}

# Liga a tecla de atalho ao "Abrir projeto" do menu Iniciar. Só grava se estiver diferente da escolhida acima.
function LigarAtalho {
  try {
    $lnk = Join-Path ([Environment]::GetFolderPath('Programs')) 'Abrir projeto.lnk'
    if (-not (Test-Path -LiteralPath $lnk)) { return }
    $atalho = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk)
    $atual = (@($atalho.Hotkey.ToUpperInvariant() -split '\+') | Sort-Object) -join '+'
    $querida = (@($teclaDeAtalho -split '\+') | Sort-Object) -join '+'
    if ($atual -ne $querida) { $atalho.Hotkey = $teclaDeAtalho; $atalho.Save() }
  } catch { }
}

$hora = (Get-Date).Hour
$saudacao = if ($hora -ge 5 -and $hora -lt 12) { 'Bom dia' } elseif ($hora -ge 12 -and $hora -lt 18) { 'Boa tarde' } else { 'Boa noite' }
Write-Host ''
Write-Host "  $saudacao, Alisson :)"
Write-Host ''
Write-Host '  TODO DIA' -ForegroundColor DarkGray
Write-Host '   D  Começar o dia (navegador e Gather)'
Write-Host '   N  Navegador'
Write-Host '   L  Meus links (Atalhos)'
Write-Host '   C  Claude'
Write-Host '   T  ChatGPT'
Write-Host '   G  Gather'
Write-Host ''
Write-Host '  FERRAMENTAS' -ForegroundColor DarkGray
Write-Host '   P  Pasta projetos claude no VS Code'
Write-Host '   E  Pasta projetos claude no Explorador'
Write-Host '   Q  Quick Share'
Write-Host '   A  Acervo intelectual'
Write-Host '   X  Desligar ou reiniciar'
Write-Host ''
Write-Host '  PROJETOS (número e Enter)' -ForegroundColor DarkGray
Write-Host '   0  Criar um projeto novo'
for ($i = 0; $i -lt $visiveis; $i++) { Write-Host ('  {0,2}  {1}' -f ($i + 1), $projetos[$i].Name) }
if ($projetos.Count -gt $visiveis) { Write-Host ('   V  Ver os outros {0}' -f ($projetos.Count - $visiveis)) }
Write-Host ''
Write-Host '  Letra abre na hora. Esc fecha.' -ForegroundColor DarkGray
Write-Host -NoNewline '  > '

LigarAtalho

$numero = -1
$geral = $false
$digitos = ''
while (-not $geral -and $numero -lt 0) {
  $tecla = LerTecla
  if ($tecla.Key -eq 'Escape') { exit 0 }
  if ($tecla.Key -eq 'Backspace') {
    if ($digitos) { $digitos = $digitos.Substring(0, $digitos.Length - 1); Write-Host -NoNewline "`b `b" }
    continue
  }
  if ($tecla.Key -eq 'Enter') {
    if (-not $digitos) { exit 0 }
    if ([int]$digitos -le $visiveis) { $numero = [int]$digitos; Write-Host ''; break }
    Write-Host ''
    Write-Host '  Esse número não está na lista. V mostra todos os projetos.'
    Write-Host -NoNewline '  > '
    $digitos = ''
    continue
  }
  $letra = ([string]$tecla.KeyChar).ToUpperInvariant()
  if ($letra -match '^[0-9]$') {
    if ($digitos.Length -lt 3) { $digitos += $letra; Write-Host -NoNewline $letra }
    continue
  }
  # Com número já digitado, uma letra solta não abre nada por engano.
  if ($digitos) { continue }

  $abriu = $null
  switch ($letra) {
    'D' { $abriu = AbrirPrograma $navegador; $gather = AbrirPrograma 'Gather' 'https://app.gather.town'; $abriu = $abriu -and $gather }
    'N' { $abriu = AbrirPrograma $navegador }
    'L' { $abriu = AbrirPrograma 'Atalhos' $links }
    'C' { $abriu = AbrirPrograma 'Claude' 'https://claude.ai' }
    'T' { $abriu = AbrirPrograma 'ChatGPT' 'https://chatgpt.com' }
    'G' { $abriu = AbrirPrograma 'Gather' 'https://app.gather.town' }
    'E' { Start-Process -FilePath explorer.exe -ArgumentList ('"' + $raiz + '"'); $abriu = $true }
    'Q' {
      $abriu = AbrirPrograma 'Quick Share'
      if (-not $abriu) { Write-Host '  Instale por android.com/quick-share e tente de novo.' }
    }
    'A' {
      $acervo = Join-Path $raiz 'acervo-intelectual\ABRIR-ACERVO.bat'
      if (Test-Path -LiteralPath $acervo) { Start-Process -FilePath $acervo -WorkingDirectory (Split-Path $acervo -Parent); $abriu = $true }
      else { Write-Host '  Não encontrei o Acervo intelectual neste computador.'; $abriu = $false }
    }
    'P' { $geral = $true; Write-Host '' }
    'X' {
      # Sem forçar: programa com trabalho não salvo ainda pode segurar o desligamento e avisar.
      Write-Host ''
      Write-Host '  D desliga.  R reinicia.  Outra tecla cancela.'
      Write-Host -NoNewline '  > '
      $escolha = ([string](LerTecla).KeyChar).ToUpperInvariant()
      $acao = switch ($escolha) { 'D' { 'desligar', '/s /t 0' } 'R' { 'reiniciar', '/r /t 0' } }
      if ($acao) {
        Write-Host $escolha
        Write-Host ('  Salvou tudo? Enter confirma {0}. Outra tecla cancela.' -f $acao[0])
        Write-Host -NoNewline '  > '
        if ((LerTecla).Key -eq 'Enter') {
          Start-Process -FilePath "$env:SystemRoot\System32\shutdown.exe" -ArgumentList $acao[1] -WindowStyle Hidden
          exit 0
        }
      }
      Write-Host 'Cancelado.'
      Write-Host -NoNewline '  > '
    }
    'V' {
      if ($visiveis -lt $projetos.Count) {
        Write-Host ''
        for ($i = $visiveis; $i -lt $projetos.Count; $i++) { Write-Host ('  {0,2}  {1}' -f ($i + 1), $projetos[$i].Name) }
        $visiveis = $projetos.Count
        Write-Host ''
        Write-Host -NoNewline '  > '
      }
    }
  }
  if ($abriu -eq $true) { exit 0 }
  if ($abriu -eq $false) { Write-Host -NoNewline '  > ' }
}

if ($geral) {
  $pasta = $raiz
  $pedido = 'Leia a pasta 00-FRAMEWORK. Hoje eu quero: '
} elseif ($numero -eq 0) {
  $pasta = $raiz
  $pedido = 'Leia 00-FRAMEWORK/00-LEIA-PRIMEIRO.md e 00-FRAMEWORK/13-COMO-CONDUZIR.md e siga o passo a passo de "Projeto novo". Quero criar: '
} else {
  $pasta = $projetos[$numero - 1].FullName
  $pedido = 'Leia ../00-FRAMEWORK/00-LEIA-PRIMEIRO.md e ../00-FRAMEWORK/13-COMO-CONDUZIR.md e siga o passo a passo de "Projeto em andamento". Hoje eu quero: '
}

$continuar = $false
if (-not $geral -and $numero -gt 0) {
  Write-Host ''
  $resposta = Read-Host '  Enter: continuar de onde parou.  N: conversa nova'
  $continuar = $resposta.Trim() -ne 'N'
}

# O VS Code abre fora desta janela. Aberto direto pelo Code.exe, ele fica preso a ela e fecha junto.
if (-not $code) { Write-Host '  Não encontrei o VS Code neste computador.'; Read-Host '  Enter para fechar'; exit 1 }
$codeCmd = Join-Path (Split-Path $code -Parent) 'bin\code.cmd'
if (-not (Test-Path -LiteralPath $codeCmd)) { Write-Host '  Não encontrei o arquivo que abre o VS Code: ' $codeCmd; Read-Host '  Enter para fechar'; exit 1 }
Start-Process -FilePath $codeCmd -ArgumentList @('--profile', $perfil, ('"' + $pasta + '"')) -WindowStyle Hidden
Write-Host ''
Write-Host '  Abrindo...'
# Para continuar, basta abrir a pasta: o VS Code traz de volta a aba da última conversa.
if ($continuar) { exit 0 }
Start-Sleep -Seconds $espera
Start-Process -FilePath explorer.exe -ArgumentList ('"vscode://anthropic.claude-code/open?prompt=' + [uri]::EscapeDataString($pedido) + '"')
