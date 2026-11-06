from pathlib import Path
import re
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('#AdawiyahAzimsBestChapter','#RabiatulAzimsBestChapter');s=re.sub(r'href="(css/[^"?]+)(?:\?[^\"]*)?"',r'href="\1?v=20261106-cover-details"',s);p.write_text(s,encoding='utf-8')
