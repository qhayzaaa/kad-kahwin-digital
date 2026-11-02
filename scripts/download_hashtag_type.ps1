$css = (Invoke-WebRequest -Uri 'https://fonts.googleapis.com/css2?family=Tinos:ital,wght@1,700&display=swap').Content
$url = [regex]::Match($css, 'url\(([^)]+)\)').Groups[1].Value
if (([uri]$url).Host -ne 'fonts.gstatic.com') { throw 'Unexpected font host' }
Invoke-WebRequest -Uri $url -OutFile assets/fonts/cover-hashtag-times-compatible.ttf
Invoke-WebRequest -Uri 'https://raw.githubusercontent.com/googlefonts/tinos/main/OFL.txt' -OutFile assets/fonts/tinos-OFL.txt
