"""Build vector phrase fonts from the first video scene, with its original placement.
Only font outlines are emitted: the website's visible words remain real HTML text.
"""
from pathlib import Path
from PIL import Image
import subprocess, sys, json, base64
source=Path('assets/video-cover-reference.png')
image=Image.open(source)
regions=[
 ('caption','THE WEDDING OF',(180,280,420,309)),
 ('alia','ALIA',(200,390,380,443)),
 ('and','and',(230,458,345,511)),
 ('nasser','NASSER',(148,534,430,584)),
 ('weekday','SABTU',(240,670,338,695)),
 ('date','20 JANUARI 2027',(178,695,400,720)),
 ('hashtag','#weddingHashtag',(212,746,365,772)),
]
template=Path('scripts/build_inshaallah_font.py').read_text(encoding='utf-8')
css=['/* Actual letter outlines and proportions sampled from the supplied video. */']
report=[]
for index,(name,word,box) in enumerate(regions):
 code=0xE110+index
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
 builder.write_text(template.replace('InshaAllah Reference','VideoCover '+name).replace('InshaAllahReference','VideoCover'+name).replace('0xE001',hex(code)).replace('\\ue001',f'\\u{code:04x}').replace('< 205','< 185'),encoding='utf-8')
 dest=Path(f'assets/fonts/video-cover-{name}.ttf')
 subprocess.run([sys.executable,str(builder),str(crop_path),str(dest)],check=True,capture_output=True)
 font_data=base64.b64encode(dest.read_bytes()).decode()
 css.append(f"@font-face {{font-family:'VideoCover {name}';src:url('data:font/ttf;base64,{font_data}') format('truetype');font-style:normal;font-weight:400;font-display:block;}}")
 css.append(f".ivory-invitation #invitation .video-cover-{name} {{top:calc({top:.6f}% - {font_size*.075:.6f}cqw);}}")
 css.append(f".ivory-invitation #invitation .video-cover-{name}::before {{content:'\\{code:04x}';font:400 {font_size:.6f}cqw/1 'VideoCover {name}';}}")
 report.append({'line':name,'text':word,'fontSizeCqw':font_size,'topPercent':top})
 crop_path.unlink(); builder.unlink()
Path('css/video-cover-fonts.css').write_text('\n'.join(css)+'\n',encoding='utf-8')
Path('tests/video-cover-font-metrics.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('PASS: seven outline fonts created, preserving original letterforms and placement.')
