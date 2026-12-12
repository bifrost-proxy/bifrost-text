param([Parameter(Mandatory = $true)][string]$OutputDirectory)
$ErrorActionPreference = 'Stop'
if ($env:BIFROST_TEXT_CI_ASSETS -ne '1') {
    throw 'Windows CI packaging requires reviewed Web assets and notices.'
}
$Verifier = Join-Path $PSScriptRoot '../../Desktop/Windows/verify.py'
python $Verifier --native --output $OutputDirectory
if ($LASTEXITCODE -ne 0) { throw "Windows native verification failed ($LASTEXITCODE)." }
$ExpectedAsset = Join-Path $OutputDirectory 'bifrost-text-windows-x64.zip'
if (-not (Test-Path -LiteralPath $ExpectedAsset -PathType Leaf)) {
    throw 'Windows smoke did not produce the required native ZIP.'
}
