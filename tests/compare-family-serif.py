from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
im=Image.open('assets/video-family-reference.png').convert('L')
fonts=[('Original serif','assets/fonts/video-cover-original-serif.ttf'),('Cormorant 500','assets/fonts/family-clear-4.ttf'),('Cormorant 600','assets/fonts/family-clear-5.ttf'),('Times regular','C:/Windows/Fonts/times.ttf'),('Times bold','C:/Windows/Fonts/timesbd.ttf'),('Garamond bold','C:/Windows/Fonts/GARABD.TTF'),('Garamond regular','C:/Windows/Fonts/GARA.TTF')]
import json
fonts += [(r['name']+' '+r['weight'],r['path']) for r in json.loads(Path('tests/family-type-candidates.json').read_text(encoding='utf-8-sig')) if r['style']=='normal']
for text,box in [('BAPAPENGANTIN',(147,182,384,205)),('NAMAPENGANTINLELAKI',(53,395,485,425))]:
 crop=im.crop(box);cols=[x for x in range(crop.width) if any(crop.getpixel((x,y))<185 for y in range(crop.height))];groups=[]
 for x in cols:
  if not groups or x-groups[-1][-1]>1:groups.append([x])
  else:groups[-1].append(x)
 print(text,'letters',len(groups),'expected',len(text))
 if len(groups)!=len(text):continue
 for name,path in fonts:
  font=ImageFont.truetype(path,200);scores=[]
  for ch,g in zip(text,groups):
   a=crop.crop((g[0],0,g[-1]+1,crop.height)).point(lambda p:255 if p<185 else 0);a=a.crop(a.getbbox());b=Image.new('L',(400,400));ImageDraw.Draw(b).text((20,0),ch,font=font,fill=255);b=b.crop(b.getbbox());b=b.resize((round(b.width*a.height/b.height),a.height));w=max(a.width,b.width);aa=Image.new('L',(w,a.height));bb=aa.copy();aa.paste(a,((w-a.width)//2,0));bb.paste(b,((w-b.width)//2,0));av=list(aa.get_flattened_data());bv=list(bb.get_flattened_data());scores.append(sum(x>127 and y>127 for x,y in zip(av,bv))/sum(x>127 or y>127 for x,y in zip(av,bv)))
  print(name,round(sum(scores)/len(scores),3))

