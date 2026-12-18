# Offline bilingual guides. Run from any working directory with PowerShell 7 (pwsh).
[CmdletBinding()]
param([string]$Building='')

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$encoder = (Get-Command ffmpeg.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
$root = Split-Path -Parent $PSScriptRoot
$data = Get-Content -LiteralPath (Join-Path $root 'data.json') -Raw -Encoding UTF8 | ConvertFrom-Json -AsHashtable
$outDir = Join-Path $root 'public/audio'
$voices = [ordered]@{zh = 'Microsoft Huihui Desktop'; en = 'Microsoft Zira Desktop'}
$seen = @{}

# Validate all IDs and both language tracks before touching existing output.
if ($data.buildings -isnot [array] -or !$data.buildings.Count) { throw 'Expected a non-empty buildings array.' }
$tracks = foreach ($b in $data.buildings) {
    if ($Building -and $b.id -cne $Building) { continue }
    if ($b.id -isnot [string] -or $b.id -cnotmatch '\A[A-Za-z][A-Za-z0-9_-]{0,63}\z') {
        throw 'Invalid building ID. Use ASCII letters, digits, hyphens or underscores; start with a letter.'
    }
    if ($seen.ContainsKey($b.id)) { throw "Duplicate building ID: $($b.id)" }
    $seen[$b.id] = $true
    if ($b.story -isnot [array] -or !$b.story.Count) { throw "Missing story for $($b.id)" }
    foreach ($lang in $voices.Keys) {
        $index = if ($lang -eq 'zh') { 0 } else { 1 }
        $separator = if ($lang -eq 'zh') { '' } else { ' ' }
        $parts = foreach ($row in $b.story) {
            if ($row -isnot [array] -or $row.Count -lt 2 -or $row[$index] -isnot [string] -or
                [string]::IsNullOrWhiteSpace($row[$index])) { throw "Bad $lang story for $($b.id)" }
            $row[$index].Trim()
        }
        [pscustomobject]@{
            File = "$($b.id)-$lang.mp3"
            Voice = $voices[$lang]
            Text = $parts -join $separator
        }
    }
}

[void][IO.Directory]::CreateDirectory($outDir)
if ((Get-Item -LiteralPath $outDir).Attributes -band [IO.FileAttributes]::ReparsePoint) {
    throw 'The audio directory must not be a symbolic link or junction.'
}
$scratch = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString('N'))
$wav = "$scratch.wav"
$mp3 = "$scratch.mp3"
$tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
    foreach ($voice in $voices.Values) { $tts.SelectVoice($voice) }
    foreach ($track in $tracks) {
        $target = Join-Path $outDir $track.File
        if ((Test-Path -LiteralPath $target) -and
            ((Get-Item -LiteralPath $target).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw "Output must not be a link: $target"
        }
        $tts.SelectVoice($track.Voice)
        $tts.SetOutputToWaveFile($wav)
        try { $tts.Speak($track.Text) } finally { $tts.SetOutputToNull() }
        & $encoder -nostdin -hide_banner -loglevel error -y -i $wav -map_metadata -1 -ac 1 -ar 24000 -c:a libmp3lame -b:a 48k $mp3
        if ($LASTEXITCODE -ne 0 -or (Get-Item -LiteralPath $mp3).Length -lt 512) {
            throw "Encoding failed: $($track.File)"
        }
        [IO.File]::Copy($mp3, $target, $true)
        Write-Output "audio/$($track.File)"
    }
} finally {
    $tts.Dispose()
    [IO.File]::Delete($wav)
    [IO.File]::Delete($mp3)
}
Write-Output "Rendered $(@($tracks).Count) tracks."
