from pathlib import Path
p=Path('css/video-cover-details.css');s=p.read_text(encoding='utf-8');import re
s,n=re.subn(r"(url\('data:font/ttf;base64,[A-Za-z0-9+/=]+)\) format",r"\1') format",s);p.write_text(s,encoding='utf-8');print('Fixed font URLs:',n)
p=Path('scripts/restore-cover-wording-type.py');s=p.read_text(encoding='utf-8');s=s.replace("+font+''') format", "+font+'''') format");p.write_text(s,encoding='utf-8')
