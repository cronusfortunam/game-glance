$ErrorActionPreference = 'Stop'
if ($env:USERNAME -ne 'WDAGUtilityAccount' -or !(Test-Path C:\Results)) {throw 'Expected Windows Sandbox'}
function Report([string]$message) {
    Add-Content -LiteralPath 'C:\Results\baseline.txt' -Value $message -Encoding UTF8
}
Report 'Guest online'
try {
    $root = 'C:\SteamLab'
    if (Test-Path $root) {throw 'SteamLab already exists'}
    $setup = Join-Path $env:TEMP 'SteamSetup.exe'
    Invoke-WebRequest -UseBasicParsing -Uri 'https://cdn.akamai.steamstatic.com/client/installer/SteamSetup.exe' -OutFile $setup
    $signature = Get-AuthenticodeSignature -FilePath $setup
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch '(^|, )O="?Valve Corp(oration)?\.?"?(,|$)') {
        throw 'Expected a valid Valve signature'
    }
    Report 'Valve installer verified'
    $p = Start-Process $setup -ArgumentList '/S','/D=C:\SteamLab' -Wait -PassThru
    if ($p.ExitCode -ne 0) {throw 'Installer failed'}
    $client = Join-Path $root 'steam.exe'
    if (!(Test-Path $client)) {throw 'Unexpected Steam path'}
    if (!(Get-Process steam -ErrorAction SilentlyContinue)) {Start-Process $client -ArgumentList '-bigpicture'}
    Report 'Clean Steam launch requested'
    for ($i=0; $i -lt 180; $i++) {
        $entry=Join-Path $root 'steamui\index.html'
        if ((Test-Path $entry) -and (Get-Process steamwebhelper -ErrorAction SilentlyContinue)) {
            $page=Get-Content -Raw -LiteralPath $entry
            if ($page -match 'CLSTAMP="(\d+)"') {
                Report ('Steam web helper running. UI stamp '+$Matches[1])
                exit 0
            }
        }
        Start-Sleep -Seconds 5
    }
    throw 'Steam UI timeout'
} catch {
    Report ('Stopped at line '+$_.InvocationInfo.ScriptLineNumber+' ('+$_.Exception.GetType().Name+')')
    exit 1
}
