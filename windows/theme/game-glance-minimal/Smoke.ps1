$ErrorActionPreference='Stop'
$m='C:\SteamLab\millennium'
$b='C:\GameGlanceLabBackup'
$id='com.cronusfortunam.game-glance-windows'
$c=$m+'\config\config.json'
$t=$m+'\themes\game-glance-minimal'
$p=$m+'\plugins\'+$id+'.star'
if($env:USERNAME -ne 'WDAGUtilityAccount' -or (Get-Process steam,steamwebhelper -ErrorAction SilentlyContinue)){throw 'Requires stopped guest Steam'}
function Invoke-SetupCheck($version,$action,$expected=0) {
  $proc=Start-Process ($b+'\Setup'+$version+'.exe') -ArgumentList $action -Wait -PassThru
  if($proc.ExitCode -ne $expected){throw "Unexpected result for $version $action $($proc.ExitCode)"}
  Write-Output "PASS $version $action exit $expected"
}
function Get-Settings {Get-Content -Raw $c|ConvertFrom-Json}
function Compare-Settings($j){if(($j|ConvertTo-Json -Depth 50 -Compress) -ne $initial){throw 'Settings drift'}}
$j=Get-Settings
if($j.themes.activeTheme -ne 'default' -or (Test-Path $p) -or (Test-Path $t) -or $j.plugins.enabledPlugins -contains $id){throw 'Requires clean fixture'}
$initial=$j|ConvertTo-Json -Depth 50 -Compress
Invoke-SetupCheck 5 install
$h=(Get-FileHash $p).Hash
if($h -ne '7141EBF574A83617C94293256C268B67D5D5343B7A12DEDD2A02FD55DBC42BB1'){throw 'Wrong v5'}
$css=$t+'\bigpicture.custom.css'
$orig=[IO.File]::ReadAllBytes($css)
try {
  [IO.File]::AppendAllText($css,'/* local change */')
  Invoke-SetupCheck 7 install 1
  if((Get-FileHash $p).Hash -ne $h){throw 'Plugin changed after refusal'}
} finally {[IO.File]::WriteAllBytes($css,$orig)}
Invoke-SetupCheck 7 install
Invoke-SetupCheck 7 install
if((Get-FileHash $p).Hash -ne '89503FF5202496F1D0EA725E3A563E4886CA9338D07E70610FAB4611252A49C1'){throw 'Wrong v7'}
$now=Get-Settings
if($now.themes.activeTheme -ne 'game-glance-minimal' -or @($now.plugins.enabledPlugins|Where-Object {$_ -eq $id}).Count -ne 1){throw 'Activation failed'}
Invoke-SetupCheck 7 remove
if((Test-Path $p) -or (Test-Path $t) -or (Test-Path ($m+'\game-glance-lab.json'))){throw 'Residue'}
Compare-Settings (Get-Settings)
'PASS restoration'
Invoke-SetupCheck 7 install
