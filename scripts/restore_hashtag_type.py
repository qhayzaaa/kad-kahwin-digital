from PIL import Image,ImageFont
from pathlib import Path
import base64,re
im=Image.open('assets/video-cover-reference.png').convert('L').crop((212,746,365,772))
pts=[(x,y) for y in range(im.height) for x in range(im.width) if im.getpixel((x,y))<185]
h=max(y for x,y in pts)-min(y for x,y in pts)+1;w=max(x for x,y in pts)-min(x for x,y in pts)+1
font=ImageFont.truetype('C:/Windows/Fonts/timesbi.ttf',1000);word='#weddingHashtag';box=font.getbbox(word,anchor='ls');size=h/(box[3]-box[1])*1000
asc,desc=font.getmetrics();offset=((asc+1000-desc)/2+box[1])*size/1000;old_offset=h/.85*.075;delta=(old_offset-offset)/576*100
tracking=max(0,(w-(box[2]-box[0])*size/1000)/(len(word)-1)/size)
data=base64.b64encode(Path('assets/fonts/cover-hashtag-times-compatible.ttf').read_bytes()).decode()
file=Path('css/video-cover-details.css');css=file.read_text()
css=re.sub(r"@font-face\{font-family:'Video Cover Original Italic';[^\n]+\}\n",'',css)
css=re.sub(r"body\.ivory-invitation #invitation \.video-cover-hashtag::before\{[^\n]+\}\n",'',css)
css+=f"\n/* Original hashtag: Times-style bold italic, same measured size and baseline. */\n@font-face{{font-family:'Cover Hashtag Tinos';src:url('data:font/ttf;base64,{data}') format('truetype');font-weight:700;font-style:italic;font-display:block;}}\n"
css+=f"body.ivory-invitation #invitation .video-cover-hashtag::before{{content:attr(data-cover-value);display:block;position:relative;font:italic 700 {size/576*100:.6f}cqw/1 'Times New Roman','Cover Hashtag Tinos',Times,serif;top:{delta:.6f}cqw;letter-spacing:{tracking:.6f}em;padding-left:{tracking:.6f}em;color:#7d7063;font-synthesis:none;}}\n"
file.write_text(css)
print('Restored bold italic hashtag; source cap/descender height:',h,'px; original baseline preserved.')
