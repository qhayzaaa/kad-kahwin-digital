from PIL import Image, ImageDraw, ImageFont
import json
from pathlib import Path
im=Image.open('assets/video-cover-reference.png').convert('L')
candidates=json.loads(Path('tests/font-candidates/index.json').read_text(encoding='utf-8-sig'))
candidates += [{'name':'Cormorant 500','path':'assets/fonts/family-clear-4.ttf'},{'name':'Cormorant 600','path':'assets/fonts/family-clear-5.ttf'},{'name':'Times New Roman','path':'C:/Windows/Fonts/times.ttf'}]
letters=[]
for word,box in [('ALIA',(200,390,380,443)),('NASSER',(148,534,430,584))]:
 crop=im.crop(box);cols=[x for x in range(crop.width) if any(crop.getpixel((x,y))<185 for y in range(crop.height))];groups=[]
 for x in cols:
  if not groups or x-groups[-1][-1]>1:groups.append([x])
  else:groups[-1].append(x)
 for ch,g in zip(word,groups):
  m=crop.crop((g[0],0,g[-1]+1,crop.height)).point(lambda p:255 if p<185 else 0); letters.append((ch,m.crop(m.getbbox())))
results=[]
for candidate in candidates:
 font=ImageFont.truetype(candidate['path'],200);scores=[]
 for ch,expected in letters:
  m=Image.new('L',(400,400));ImageDraw.Draw(m).text((20,0),ch,font=font,fill=255);m=m.crop(m.getbbox());w=round(m.width*expected.height/m.height)
  m=m.resize((w,expected.height),Image.Resampling.LANCZOS).point(lambda p:255 if p>127 else 0)
  width=max(w,expected.width);a=Image.new('L',(width,expected.height));b=Image.new('L',a.size);a.paste(expected,((width-expected.width)//2,0));b.paste(m,((width-w)//2,0))
  av=list(a.get_flattened_data());bv=list(b.get_flattened_data());scores.append(sum(x>0 and y>0 for x,y in zip(av,bv))/sum(x>0 or y>0 for x,y in zip(av,bv)))
 results.append({**candidate,'score':round(sum(scores)/len(scores),4)})
results.sort(key=lambda r:r['score'],reverse=True)
Path('tests/font-candidates/comparison.json').write_text(json.dumps(results,indent=2))
for row in results: print(row['name'],row['score'])
