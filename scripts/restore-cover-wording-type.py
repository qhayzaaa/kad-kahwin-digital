from PIL import Image,ImageChops
from pathlib import Path
import subprocess,sys,base64
im=Image.open('assets/video-cover-reference.png').convert('L')
d=im.crop((291,458,341,511));an=im.crop((239,458,291,511))
canvas=Image.new('L',(95,53),255);canvas.paste(d,(0,0));layer=Image.new('L',canvas.size,255);layer.paste(an,(43,0));canvas=ImageChops.darker(canvas,layer)
canvas.save('tests/dan-source-letters.png')
builder=Path('tests/.dan-builder.py')
template=Path('scripts/build_inshaallah_font.py').read_text(encoding='utf-8').replace('InshaAllah Reference','Video Cover Dan').replace('InshaAllahReference','VideoCoverDan').replace('< 205','< 185')
builder.write_text(template,encoding='utf-8')
subprocess.run([sys.executable,str(builder),'tests/dan-source-letters.png','assets/fonts/video-cover-dan.ttf'],check=True,capture_output=True)
builder.unlink()
font=base64.b64encode(Path('assets/fonts/video-cover-dan.ttf').read_bytes()).decode()
p=Path('css/video-cover-details.css');css=p.read_text(encoding='utf-8');start=css.index('/* Editable cover wording;');end=css.index('body.ivory-invitation #invitation .video-cover-date::before')
css=css[:start]+'''/* Preserve the reference letter shapes when changing the cover wording. */
@font-face {font-family:'Video Cover Dan';src:url('data:font/ttf;base64,'''+font+'''') format('truetype');font-style:normal;font-weight:400;font-display:block;}
body.ivory-invitation #invitation .video-cover-caption::before {
  content: attr(data-cover-value);
  font: 400 3.399378cqw/1 'Video Cover Original Serif';
  letter-spacing: .18em; padding-left: .18em;
}
body.ivory-invitation #invitation .video-cover-and::before {
  content: '\\e001';
  font: 400 8.374183cqw/1 'Video Cover Dan';
}
'''+css[end:];p.write_text(css,encoding='utf-8')
