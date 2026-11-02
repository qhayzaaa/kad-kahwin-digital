"""Build vector phrase fonts from the first video scene, with its original placement.
Only font outlines are emitted: the website's visible words remain real HTML text.
"""
from pathlib import Path
from PIL import Image
import subprocess, sys, json, base64
source=Path('assets/video-prayer-reference.png')
image=Image.open(source)
regions=[
 ('basmala','بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',(184,205,389,274)),
 ('opening','Ya Allah, satukanlah hati mereka dalam cinta yang diredai-Mu.',(132,295,446,383)),
 ('marriage','Limpahkanlah rumah tangga mereka dengan sakinah, mawaddah wa rahmah, luaskanlah rezeki, kurniakanlah kesihatan dan zuriat yang soleh dan solehah.',(113,408,463,585)),
 ('hope','Semoga cinta mereka mekar hingga ke syurga-Mu.',(146,610,436,675)),
 ('ending',"Aamiin Ya Rabbal ‘Alamin",(187,697,391,760)),
]
template=Path('scripts/build_inshaallah_font.py').read_text(encoding='utf-8')
css=['/* Actual letter outlines and proportions sampled from the supplied video. */']
report=[]
for index,(name,word,box) in enumerate(regions):
 code=0xE310+index
 crop=image.crop(box)
 # Determine the original ink bounds for proportionate responsive placement.
 gray=crop.convert('L')
 points=[(x,y) for y in range(gray.height) for x in range(gray.width) if gray.getpixel((x,y))<185]
 x0=min(x for x,y in points); y0=min(y for x,y in points)
 x1=max(x for x,y in points)+1; y1=max(y for x,y in points)+1
 h=y1-y0
 font_size=h/.85/576*100
 top=(box[1]+y0)/1024*100
 crop_path=Path('tests/.video-font-region.png'); crop.save(crop_path)
 builder=Path('tests/.video-font-builder.py')
 builder.write_text(template.replace('InshaAllah Reference','VideoPrayer '+name).replace('InshaAllahReference','VideoPrayer'+name).replace('0xE001',hex(code)).replace('\\ue001',f'\\u{code:04x}').replace('< 205','< 185'),encoding='utf-8')
 dest=Path(f'assets/fonts/video-prayer-{name}.ttf')
 subprocess.run([sys.executable,str(builder),str(crop_path),str(dest)],check=True,capture_output=True)
 font_data=base64.b64encode(dest.read_bytes()).decode()
 css.append(f"@font-face {{font-family:'VideoPrayer {name}';src:url('data:font/ttf;base64,{font_data}') format('truetype');font-style:normal;font-weight:400;font-display:block;}}")
 center=(box[0]+(x0+x1)/2)/576*100
 css.append(f".ivory-invitation #thanks .video-prayer-{name} {{left:{center:.6f}%;top:calc({top:.6f}% - {font_size*.075:.6f}cqw);}}")
 css.append(f".ivory-invitation #thanks .video-prayer-{name}::before {{content:'\\{code:04x}';font:400 {font_size:.6f}cqw/1 'VideoPrayer {name}';}}")
 report.append({'line':name,'text':word,'fontSizeCqw':font_size,'topPercent':top})
 crop_path.unlink(); builder.unlink()
Path('css/video-prayer-fonts.css').write_text('\n'.join(css)+'\n',encoding='utf-8')
Path('tests/video-prayer-font-metrics.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('PASS: five prayer outline fonts created, preserving original letterforms and placement.')
