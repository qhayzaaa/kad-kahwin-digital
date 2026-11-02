"""Build vector phrase fonts from the first video scene, with its original placement.
Only font outlines are emitted: the website's visible words remain real HTML text.
"""
from pathlib import Path
from PIL import Image
import subprocess, sys, json, base64
source=Path('assets/video-family-reference.png')
image=Image.open(source)
regions=[
 ('salam','السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',(154,104,380,158)),
 ('parents','BAPA PENGANTIN & IBU PENGANTIN',(145,181,388,251)),
 ('message','Dengan penuh rasa syukur ke hadrat Allah SWT, kami menjemput untuk menghadiri majlis perkahwinan anak kami yang tercinta:',(63,278,469,353)),
 ('groom','NAMA PENGANTIN LELAKI',(53,395,485,425)),
 ('connector','bersama pilihan hatinya',(109,432,425,479)),
 ('bride','NAMA PENGANTIN PEREMPUAN',(19,480,537,512)),
 ('divider','',(147,551,385,577)),
 ('details','Butiran Majlis',(184,603,395,650)),
 ('date','SABTU | 01 DISEMBER 2026, 11.00AM - 4.00PM',(189,653,486,695)),
 ('venue','RIMBUNAN GALSS HALL, JALAN KANTAN, 09000 IPOH, PERAK',(188,701,468,780)),
 ('contact-heading','Hubungi',(201,806,335,857)),
 ('contacts','CONTACT (XXXXXXX) CONTACT (XXXXXXX) CONTACT (XXXXXXX)',(145,860,393,918)),
]
template=Path('scripts/build_inshaallah_font.py').read_text(encoding='utf-8')
css=['/* Actual letter outlines and proportions sampled from the supplied video. */']
report=[]
for index,(name,word,box) in enumerate(regions):
 code=0xE210+index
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
 builder.write_text(template.replace('InshaAllah Reference','VideoFamily '+name).replace('InshaAllahReference','VideoFamily'+name).replace('0xE001',hex(code)).replace('\\ue001',f'\\u{code:04x}').replace('< 205','< 185'),encoding='utf-8')
 dest=Path(f'assets/fonts/video-family-{name}.ttf')
 subprocess.run([sys.executable,str(builder),str(crop_path),str(dest)],check=True,capture_output=True)
 font_data=base64.b64encode(dest.read_bytes()).decode()
 css.append(f"@font-face {{font-family:'VideoFamily {name}';src:url('data:font/ttf;base64,{font_data}') format('truetype');font-style:normal;font-weight:400;font-display:block;}}")
 center=(box[0]+(x0+x1)/2)/576*100
 css.append(f".ivory-invitation #names .video-family-{name} {{left:{center:.6f}%;top:calc({top:.6f}% - {font_size*.075:.6f}cqw);}}")
 css.append(f".ivory-invitation #names .video-family-{name}::before {{content:'\\{code:04x}';font:400 {font_size:.6f}cqw/1 'VideoFamily {name}';}}")
 report.append({'line':name,'text':word,'fontSizeCqw':font_size,'topPercent':top})
 crop_path.unlink(); builder.unlink()
Path('css/video-family-fonts.css').write_text('\n'.join(css)+'\n',encoding='utf-8')
Path('tests/video-family-font-metrics.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('PASS: twelve outline fonts created, preserving original letterforms and placement.')
