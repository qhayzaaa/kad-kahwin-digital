New-Item -ItemType Directory -Path tests/font-candidates -Force | Out-Null
$fontUrl = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500;600&family=Cinzel:wght@400;500;600&family=EB+Garamond:wght@400;500;600&family=Cormorant+SC:wght@400;500;600&family=Libre+Baskerville&display=swap'
$fontCss = (Invoke-WebRequest -Uri $fontUrl).Content
$rows = @()
$index = 0
foreach ($block in [regex]::Matches($fontCss, '@font-face\s*\{[^}]+\}')) {
  $family = [regex]::Match($block.Value, "font-family: '([^']+)'").Groups[1].Value
  $weight = [regex]::Match($block.Value, 'font-weight: (\d+)').Groups[1].Value
  $url = [regex]::Match($block.Value, 'url\(([^)]+)\)').Groups[1].Value
  if (([uri]$url).Host -ne 'fonts.gstatic.com') { throw 'Unexpected host' }
  $file = "tests/font-candidates/type-$index.ttf"
  Invoke-WebRequest -Uri $url -OutFile $file
  $rows += [PSCustomObject]@{name="$family $weight";family=$family;weight=$weight;path=$file}
  $index++
}
$rows | ConvertTo-Json | Set-Content tests/font-candidates/index.json
Write-Output "Prepared $index fonts for comparison with the video."
