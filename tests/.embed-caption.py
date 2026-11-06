from pathlib import Path
import base64
p=Path('css/video-cover-details.css');s=p.read_text(encoding='utf-8');data=base64.b64encode(Path('assets/fonts/cover-caption-times.ttf').read_bytes()).decode();s+="\n@font-face {font-family:'Cover Caption Times';src:url('data:font/ttf;base64,"+data+") format('truetype');font-style:normal;font-weight:700;font-display:block;}\n";p.write_text(s,encoding='utf-8')
