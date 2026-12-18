[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$folder= Join-Path $env:LOCALAPPDATA 'JiangAnWalk'
[void][IO.Directory]::CreateDirectory($folder)
$key=Read-Host 'Server key (hidden)' -AsSecureString
if ($key.Length -lt 16) { throw 'Missing key' }
$secure=$key | ConvertFrom-SecureString
[IO.File]::WriteAllText((Join-Path $folder 'deepseek.dpapi'),$secure)
Write-Output 'Stored for current Windows user only (DPAPI).'
