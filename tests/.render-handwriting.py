from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
rows=json.loads(Path('tests/handwriting-candidates.json').read_text(encoding='utf-8-sig'));out=Image.new('RGB',(1000,500),'white');d=ImageDraw.Draw(out)
for i,r in enumerate(rows):
 d.text((5,i*155+5),r['name'],fill='black');f=ImageFont.truetype(r['path'],70);d.text((15,i*155+25),'bersama pilihan hatinya',font=f,fill='black');print(r)
out.save('tests/handwriting-comparison.png')
