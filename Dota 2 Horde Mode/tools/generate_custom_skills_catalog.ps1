param(
    [string]$GameDataRoot = (Join-Path $PSScriptRoot "..\..\Materiais importantes\Arquivos do jogo original\scripts\npc"),
    [string]$OutputFile = (Join-Path $PSScriptRoot "..\panorama\scripts\custom_game\custom_skills_catalog.js"),
    [string]$OutputKvFile = (Join-Path $PSScriptRoot "..\scripts\npc\custom_skills_catalog.txt")
)

$ErrorActionPreference = "Stop"

function Get-KvTokens([string]$Text) {
    $Text = [regex]::Replace($Text, '(?m)//.*$', '')
    $pattern = '"((?:\\.|[^"\\])*)"|''((?:\\.|[^''\\])*)''|([{}])|([^\s{}]+)'
    foreach ($m in [regex]::Matches($Text, $pattern)) {
        if ($m.Groups[1].Success) { [pscustomobject]@{ Value = $m.Groups[1].Value; Kind = 'word' } }
        elseif ($m.Groups[2].Success) { [pscustomobject]@{ Value = $m.Groups[2].Value; Kind = 'word' } }
        elseif ($m.Groups[3].Success) { [pscustomobject]@{ Value = $m.Groups[3].Value; Kind = $m.Groups[3].Value } }
        else { [pscustomobject]@{ Value = $m.Groups[4].Value; Kind = 'word' } }
    }
}

function Read-KvObject($Tokens, [ref]$Index) {
    $result = [ordered]@{}
    while ($Index.Value -lt $Tokens.Count) {
        $keyToken = $Tokens[$Index.Value]
        if ($keyToken.Kind -eq '}') { $Index.Value++; break }
        if ($keyToken.Kind -ne 'word') { $Index.Value++; continue }
        $key = $keyToken.Value
        $Index.Value++
        if ($Index.Value -ge $Tokens.Count) { break }
        if ($Tokens[$Index.Value].Kind -eq '{') {
            $Index.Value++
            $value = Read-KvObject $Tokens $Index
        } elseif ($Tokens[$Index.Value].Kind -eq 'word') {
            $value = $Tokens[$Index.Value].Value
            $Index.Value++
        } else {
            continue
        }
        if ($result.Contains($key)) {
            if ($result[$key] -isnot [System.Collections.IList]) { $result[$key] = [System.Collections.ArrayList]@($result[$key]) }
            [void]$result[$key].Add($value)
        } else { $result[$key] = $value }
    }
    return $result
}

function Read-Kv([string]$Path) {
    $tokens = @(Get-KvTokens (Get-Content -Raw -LiteralPath $Path))
    $index = 0
    return Read-KvObject $tokens ([ref]$index)
}

function Add-Ability([hashtable]$Catalog, [string]$Name, [string]$Source, [string]$SourceKind) {
    if ([string]::IsNullOrWhiteSpace($Name) -or $Name -match '^(special_bonus|generic_|attribute_bonus|default_attack|neutral_upgrade|ability_capture|ability_lamp_use|ability_pluck_lotus|twin_gate_portal_warp)') { return }
    if (-not $Catalog.ContainsKey($Name)) { $Catalog[$Name] = [ordered]@{ name = $Name; sources = [System.Collections.ArrayList]::new(); sourceKinds = [System.Collections.ArrayList]::new() } }
    if (-not $Catalog[$Name].sources.Contains($Source)) { [void]$Catalog[$Name].sources.Add($Source) }
    if (-not $Catalog[$Name].sourceKinds.Contains($SourceKind)) { [void]$Catalog[$Name].sourceKinds.Add($SourceKind) }
}

function Add-AssignedAbilities([hashtable]$Catalog, [string]$Path, [string]$Source, [string]$SourceKind) {
    $root = Read-Kv $Path
    foreach ($section in $root.Values) {
        if ($section -isnot [System.Collections.IDictionary]) { continue }
        foreach ($unit in $section.Values) {
            if ($unit -isnot [System.Collections.IDictionary]) { continue }
            foreach ($key in $unit.Keys) {
                if ($key -match '^Ability([1-8])$' -and $unit[$key] -is [string]) {
                    Add-Ability $Catalog $unit[$key] $Source $SourceKind
                }
            }
        }
    }
}

function Collect-AbilityDefinitions($Node, [hashtable]$Definitions) {
    if ($Node -isnot [System.Collections.IDictionary]) { return }
    foreach ($key in $Node.Keys) {
        $value = $Node[$key]
        if ($value -is [System.Collections.IDictionary]) {
            if ($key -match '^[a-z0-9_]+$' -and ($value.Contains('AbilityBehavior') -or $value.Contains('AbilityUnitDamageType'))) {
                $Definitions[$key] = $value
            }
            Collect-AbilityDefinitions $value $Definitions
        }
    }
}

if (-not (Test-Path -LiteralPath (Join-Path $GameDataRoot 'heroes'))) {
    throw "Game data not found: $GameDataRoot"
}

$catalog = @{}
foreach ($heroFile in Get-ChildItem -LiteralPath (Join-Path $GameDataRoot 'heroes') -Filter 'npc_dota_hero_*.txt' -File) {
    $hero = [regex]::Match($heroFile.BaseName, '^npc_dota_hero_(.+)$').Groups[1].Value
    Add-AssignedAbilities $catalog $heroFile.FullName $hero 'hero'
}

# Horde replaces many stock hero abilities with tuned variants. Include the
# currently assigned variants so partial drafts can fill from the real Horde kit.
$hordeHeroFile = Join-Path $PSScriptRoot '..\scripts\npc\npc_heroes_custom.txt'
if (Test-Path -LiteralPath $hordeHeroFile) {
    $hordeHeroes = Read-Kv $hordeHeroFile
    $heroTable = $hordeHeroes['DOTAHeroes']
    if ($heroTable -is [System.Collections.IDictionary]) {
        foreach ($heroName in $heroTable.Keys) {
            $heroData = $heroTable[$heroName]
            if ($heroData -isnot [System.Collections.IDictionary] -or $heroName -notmatch '^npc_dota_hero_') { continue }
            $source = $heroName -replace '^npc_dota_hero_', ''
            foreach ($key in $heroData.Keys) {
                if ($key -match '^Ability([1-8])$' -and $heroData[$key] -is [string]) {
                    Add-Ability $catalog $heroData[$key] $source 'hero'
                }
            }
        }
    }
}

$unitsFile = Join-Path $GameDataRoot 'npc_units.txt'
if (Test-Path -LiteralPath $unitsFile) {
    $units = Read-Kv $unitsFile
    foreach ($section in $units.Values) {
        if ($section -isnot [System.Collections.IDictionary]) { continue }
        foreach ($unitName in $section.Keys) {
            $unit = $section[$unitName]
            if ($unit -isnot [System.Collections.IDictionary] -or $unitName -notmatch '^npc_dota_neutral_') { continue }
            foreach ($key in $unit.Keys) {
                if ($key -match '^Ability([1-8])$' -and $unit[$key] -is [string]) {
                    Add-Ability $catalog $unit[$key] $unitName 'neutral'
                }
            }
        }
    }
}

$defs = @{}
Collect-AbilityDefinitions (Read-Kv (Join-Path $GameDataRoot 'npc_abilities.txt')) $defs
foreach ($hordeAbilityFile in @('npc_abilities_custom.txt', 'npc_abilities_override.txt')) {
    $path = Join-Path $PSScriptRoot (Join-Path '..\scripts\npc' $hordeAbilityFile)
    if (Test-Path -LiteralPath $path) { Collect-AbilityDefinitions (Read-Kv $path) $defs }
}
foreach ($heroFile in Get-ChildItem -LiteralPath (Join-Path $GameDataRoot 'heroes') -Filter 'npc_dota_hero_*.txt' -File) {
    Collect-AbilityDefinitions (Read-Kv $heroFile.FullName) $defs
}
if (Test-Path -LiteralPath $unitsFile) { Collect-AbilityDefinitions (Read-Kv $unitsFile) $defs }

foreach ($entry in $catalog.Values) {
    $def = $defs[$entry.name]
    $behavior = if ($def -and $def['AbilityBehavior']) { [string]$def['AbilityBehavior'] } else { '' }
    $damage = if ($def -and $def['AbilityUnitDamageType']) { [string]$def['AbilityUnitDamageType'] } else { '' }
    $entry['passive'] = $behavior -match 'DOTA_ABILITY_BEHAVIOR_PASSIVE' -and $behavior -notmatch 'DOTA_ABILITY_BEHAVIOR_HIDDEN'
    $entry['damage'] = if ($damage -match 'PURE') { 'pure' } elseif ($damage -match 'PHYSICAL') { 'physical' } elseif ($damage -match 'MAGICAL') { 'magical' } else { '' }
    $entry['hidden'] = $behavior -match 'DOTA_ABILITY_BEHAVIOR_HIDDEN|DOTA_ABILITY_BEHAVIOR_NOT_LEARNABLE'
    $entry['summon'] = $entry.name -match '(summon|spawn|conjure|familiars|spiderlings|call_of_the_wild|wolves|treants|tombstone|death_ward|serpent_ward|forge_spirit|eidolon|plague_ward|warlock_rain_of_chaos|undying_flesh_golem|spirit_bear|mirror_image|phantasm|doppelganger|tempest_double|split|divided_we_stand|skeleton|zombie|nature_prophet)' -or ($def -and (($def | ConvertTo-Json -Depth 20 -Compress) -match 'summon_duration|summon_units|summon_count|summon_abilities|summon_unit'))
}

$ordered = @($catalog.Values | Where-Object { -not $_.hidden } | Sort-Object name)
$json = ConvertTo-Json -InputObject $ordered -Depth 12 -Compress
$parent = Split-Path -Parent $OutputFile
New-Item -ItemType Directory -Path $parent -Force | Out-Null
Set-Content -LiteralPath $OutputFile -Value ("var CustomSkillsCatalog = " + $json + ";") -Encoding utf8
$kv = [System.Collections.Generic.List[string]]::new()
$kv.Add('"CustomSkillsCatalog"')
$kv.Add('{')
foreach ($entry in $ordered) {
    $kv.Add(('    "{0}"' -f $entry.name))
    $kv.Add('    {')
    $kv.Add(('        "sources" "{0}"' -f ($entry.sources -join ';')))
    $kv.Add(('        "source_kinds" "{0}"' -f ($entry.sourceKinds -join ';')))
    $kv.Add(('        "passive" "{0}"' -f [int]$entry.passive))
    $kv.Add(('        "damage" "{0}"' -f $entry.damage))
    $kv.Add(('        "summon" "{0}"' -f [int]$entry.summon))
    $kv.Add('    }')
}
$kv.Add('}')
$kvParent = Split-Path -Parent $OutputKvFile
New-Item -ItemType Directory -Path $kvParent -Force | Out-Null
Set-Content -LiteralPath $OutputKvFile -Value $kv -Encoding utf8
Write-Output "Catalog written: $($ordered.Count) abilities -> $OutputFile and $OutputKvFile"
