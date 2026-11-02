$fontCss = Get-Content -LiteralPath assets/fonts/family-type-source.css -Raw
$fontBlocks = [regex]::Matches($fontCss, '@font-face\s*\{[^}]+\}')
$fontOutput = @('/* Original scalable fonts downloaded from Google Fonts, bundled for offline use. */')
$fontIndex = 0
foreach ($fontBlock in $fontBlocks) {
  $fontUrl = [regex]::Match($fontBlock.Value, 'url\(([^)]+)\)').Groups[1].Value
  if (([uri]$fontUrl).Host -ne 'fonts.gstatic.com') { throw 'Unexpected font host' }
  $fontFile = "assets/fonts/family-clear-$fontIndex.ttf"
  Invoke-WebRequest -Uri $fontUrl -OutFile $fontFile
  $fontData = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes((Join-Path (Get-Location) $fontFile)))
  $fontRule = $fontBlock.Value.Replace('Cormorant Garamond', 'Family Cormorant').Replace('Pinyon Script', 'Family Pinyon').Replace('Amiri', 'Family Amiri')
  $fontRule = $fontRule.Replace($fontUrl, "data:font/ttf;base64,$fontData").Replace('font-display: swap', 'font-display: block')
  $fontOutput += $fontRule
  $fontIndex++
}
[System.IO.File]::WriteAllText((Join-Path (Get-Location) 'css/family-clear-fonts.css'), ($fontOutput -join "`n"))
foreach ($fontLicense in @('cormorantgaramond','pinyonscript','amiri')) {
  Invoke-WebRequest -Uri "https://raw.githubusercontent.com/google/fonts/main/ofl/$fontLicense/OFL.txt" -OutFile "assets/fonts/$fontLicense-OFL.txt"
}
Write-Output "Downloaded $fontIndex original font files with their licenses."
