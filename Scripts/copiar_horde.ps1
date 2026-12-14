# copiar_horde.ps1
# Copia a pasta de edicao do Horde (repositorio) para a pasta de addons do Dota 2.
# Antes de copiar, faz backup da versao que estiver no jogo (se existir).
# Log: C:\Horde Mode\copiar_horde_<data>.log

$ErrorActionPreference = "Stop"

$origem     = "C:\Projeto Custom Skills\Dota 2 Horde Mode"
$destino    = "C:\Program Files (x86)\Steam\steamapps\common\dota 2 beta\game\dota_addons\horde_mode_custom_habilities"
$pastaLog   = "C:\Horde Mode"
$pastaBkp   = "C:\Horde Mode\backup"
$carimbo    = Get-Date -Format "yyyyMMdd_HHmmss"
$arquivoLog = Join-Path $pastaLog "copiar_horde_$carimbo.log"

New-Item -ItemType Directory -Force -Path $pastaLog | Out-Null

function Escrever($mensagem) {
    $linha = "[" + (Get-Date -Format "HH:mm:ss") + "] " + $mensagem
    Write-Host $linha
    Add-Content -Path $arquivoLog -Value $linha
}

$codigoFinal = 0

try {
    Escrever "Inicio da copia."

    if (-not (Test-Path $origem)) {
        throw "Pasta de origem nao encontrada: $origem"
    }

    $pastaAddons = Split-Path $destino -Parent
    if (-not (Test-Path $pastaAddons)) {
        throw "Pasta dota_addons nao encontrada: $pastaAddons"
    }

    if (Test-Path $destino) {
        New-Item -ItemType Directory -Force -Path $pastaBkp | Out-Null
        $backup = Join-Path $pastaBkp "horde_$carimbo"
        Escrever "Fazendo backup de: $destino"
        Escrever "Backup em: $backup"
        robocopy $destino $backup /E /R:1 /W:1 | Add-Content -Path $arquivoLog
        if ($LASTEXITCODE -ge 8) {
            throw "Falha no backup (codigo robocopy $LASTEXITCODE)."
        }
    }
    else {
        Escrever "Nao existe versao anterior no jogo. Sem backup."
    }

    Escrever "Copiando de: $origem"
    Escrever "Para: $destino"
    robocopy $origem $destino /MIR /XD ".git" /R:1 /W:1 | Add-Content -Path $arquivoLog
    if ($LASTEXITCODE -ge 8) {
        throw "Falha na copia (codigo robocopy $LASTEXITCODE)."
    }

    Escrever "Concluido. Codigo robocopy $LASTEXITCODE (menor que 8 significa sucesso)."
}
catch {
    Escrever ("ERRO: " + $_.Exception.Message)
    $codigoFinal = 1
}

Write-Host ""
Write-Host "Log salvo em: $arquivoLog"
Read-Host "Pressione Enter para fechar"
exit $codigoFinal
