from pathlib import Path
import base64
font=base64.b64encode(Path('assets/fonts/details-handwriting.ttf').read_bytes()).decode()
css=f"@font-face {{font-family:'Details Reference Handwriting';src:url('data:font/ttf;base64,{font}') format('truetype');font-weight:400;font-style:normal;font-display:block;}}\n"
css+="body.ivory-invitation #details .love {font-family:'Details Reference Handwriting',cursive;font-size:32px;font-weight:400;font-style:normal;letter-spacing:0;line-height:1.2;font-synthesis:none;}\n"
Path('css/details-handwriting.css').write_text(css,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('</head>','  <link rel="stylesheet" href="css/details-handwriting.css?v=20261106-handwriting">\n</head>');p.write_text(s,encoding='utf-8')
