# Abre um projeto no VS Code com uma conversa nova do Claude Code.
# Chamado por C:\projetos claude\ABRIR-PROJETO.bat. Não altera nenhum projeto.
$raiz = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$perfil = 'IA'
$espera = 5

$code = @(
  "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe",
  "$env:ProgramFiles\Microsoft VS Code\Code.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $code) { Write-Host 'Não encontrei o VS Code neste computador.'; Read-Host 'Enter para fechar'; exit 1 }

$projetos = @(Get-ChildItem -LiteralPath $raiz -Directory |
  Where-Object { $_.Name -ne '00-FRAMEWORK' -and (Test-Path -LiteralPath (Join-Path $_.FullName 'AGENTS.md')) } |
  Sort-Object Name)

Write-Host ''
Write-Host '  QUAL PROJETO VAMOS ABRIR?'
Write-Host ''
Write-Host '   0  Criar um projeto novo'
Write-Host '   P  Abrir a pasta projetos claude no VS Code'
Write-Host '   E  Abrir a pasta projetos claude no Explorador de Arquivos'
Write-Host '   Q  Abrir o Quick Share (enviar e receber do celular)'
Write-Host '   A  Abrir o Acervo intelectual'
Write-Host '   G  Abrir o Gather'
for ($i = 0; $i -lt $projetos.Count; $i++) { Write-Host ('  {0,2}  {1}' -f ($i + 1), $projetos[$i].Name) }
Write-Host ''

$numero = -1
$geral = $false
while (-not $geral -and ($numero -lt 0 -or $numero -gt $projetos.Count)) {
  $texto = Read-Host '  Digite o número ou a letra e aperte Enter (só Enter para sair)'
  if ([string]::IsNullOrWhiteSpace($texto)) { exit 0 }
  if ($texto.Trim() -eq 'E') { Start-Process -FilePath explorer.exe -ArgumentList ('"' + $raiz + '"'); exit 0 }
  if ($texto.Trim() -eq 'Q') {
    $app = Get-StartApps | Where-Object { $_.Name -like '*Quick Share*' } | Select-Object -First 1
    if ($app) { Start-Process -FilePath explorer.exe -ArgumentList ('shell:AppsFolder\' + $app.AppID); exit 0 }
    Write-Host '  Não encontrei o Quick Share. Instale por android.com/quick-share e tente de novo.'
    continue
  }
  if ($texto.Trim() -eq 'A') {
    $acervo = Join-Path $raiz 'acervo-intelectual\ABRIR-ACERVO.bat'
    if (Test-Path -LiteralPath $acervo) { Start-Process -FilePath $acervo -WorkingDirectory (Split-Path $acervo -Parent); exit 0 }
    Write-Host '  Não encontrei o Acervo intelectual neste computador.'
    continue
  }
  if ($texto.Trim() -eq 'G') {
    $app = Get-StartApps | Where-Object { $_.Name -like 'Gather*' } | Select-Object -First 1
    if ($app) { Start-Process -FilePath explorer.exe -ArgumentList ('shell:AppsFolder\' + $app.AppID) }
    else { Start-Process -FilePath explorer.exe -ArgumentList '"https://app.gather.town"' }
    exit 0
  }
  if ($texto.Trim() -eq 'P') { $geral = $true; break }
  if (-not [int]::TryParse($texto.Trim(), [ref]$numero)) { $numero = -1 }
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
$codeCmd = Join-Path (Split-Path $code -Parent) 'bin\code.cmd'
if (-not (Test-Path -LiteralPath $codeCmd)) { Write-Host '  Não encontrei o arquivo que abre o VS Code: ' $codeCmd; Read-Host '  Enter para fechar'; exit 1 }
Start-Process -FilePath $codeCmd -ArgumentList @('--profile', $perfil, ('"' + $pasta + '"')) -WindowStyle Hidden
Write-Host ''
Write-Host '  Abrindo...'
# Para continuar, basta abrir a pasta: o VS Code traz de volta a aba da última conversa.
if ($continuar) { exit 0 }
Start-Sleep -Seconds $espera
Start-Process -FilePath explorer.exe -ArgumentList ('"vscode://anthropic.claude-code/open?prompt=' + [uri]::EscapeDataString($pedido) + '"')
