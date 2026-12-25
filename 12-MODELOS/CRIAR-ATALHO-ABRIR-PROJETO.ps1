# Cria o atalho "Abrir projeto", com ícone, na área de trabalho e no menu Iniciar.
$ErrorActionPreference = 'Stop'
$script = Join-Path $PSScriptRoot 'ABRIR-PROJETO.ps1'
$icone = Join-Path $PSScriptRoot 'ABRIR-PROJETO.ico'
$shell = New-Object -ComObject WScript.Shell
foreach ($lugar in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $atalho = $shell.CreateShortcut((Join-Path $lugar 'Abrir projeto.lnk'))
  $atalho.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  $atalho.Arguments = '-NoProfile -ExecutionPolicy Bypass -File "' + $script + '"'
  $atalho.WorkingDirectory = $PSScriptRoot
  $atalho.IconLocation = "$icone,0"
  $atalho.Description = 'Escolhe um projeto e abre no VS Code com o Claude Code'
  $atalho.Save()
}
Write-Host ''
Write-Host '  Pronto. O atalho "Abrir projeto" está na área de trabalho e no menu Iniciar.'
Write-Host ''
Read-Host '  Enter para fechar'
