$fontCss = (Invoke-WebRequest -Uri 'https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@1,400;1,500;1,600&display=swap').Content
$index = 0
$rows = @()
foreach ($block in [regex]::Matches($fontCss, '@font-face\s*\{[^}]+\}')) {
  $weight = [regex]::Match($block.Value, 'font-weight: (\d+)').Groups[1].Value
  $url = [regex]::Match($block.Value, 'url\(([^)]+)\)').Groups[1].Value
  if (([uri]$url).Host -ne 'fonts.gstatic.com') { throw 'Unexpected font host' }
  $file = "assets/fonts/video-cover-italic-$weight.ttf"
  Invoke-WebRequest -Uri $url -OutFile $file
  $rows += [PSCustomObject]@{weight=$weight;path=$file}
  $index++
}
$rows | ConvertTo-Json | Set-Content tests/cover-italic-fonts.json
Write-Output "Saved $index matching italic font styles."
