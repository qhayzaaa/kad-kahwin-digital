from PIL import Image,ImageFont,ImageDraw
from pathlib import Path
import json,base64
im=Image.open('assets/video-cover-reference.png').convert('RGB')
italic=json.loads(Path('tests/cover-italic-fonts.json').read_text(encoding='utf-8-sig'))
source=im.convert('L').crop((212,746,365,772)).point(lambda p:255 if p<185 else 0);source=source.crop(source.getbbox())
scores=[]
for row in italic:
 f=ImageFont.truetype(row['path'],1000);m=Image.new('L',(10000,2000));ImageDraw.Draw(m).text((50,0),'#weddingHashtag',font=f,fill=255);m=m.crop(m.getbbox());w=round(m.width*source.height/m.height);m=m.resize((w,source.height),Image.Resampling.LANCZOS).point(lambda p:255 if p>127 else 0)
 width=max(w,source.width);a=Image.new('L',(width,source.height));b=Image.new('L',a.size);a.paste(source,((width-source.width)//2,0));b.paste(m,((width-w)//2,0));av=list(a.get_flattened_data());bv=list(b.get_flattened_data());score=sum(x>0 and y>0 for x,y in zip(av,bv))/sum(x>0 or y>0 for x,y in zip(av,bv));scores.append((score,row))
scores.sort(key=lambda x:x[0],reverse=True);chosen=scores[0][1]
print('Hashtag italic match:',chosen['weight'],round(scores[0][0],4))
css=['/* Update only date, hashtag and the second monogram letter; retain video geometry. */']
font_data=base64.b64encode(Path(chosen['path']).read_bytes()).decode()
css.append("@font-face{font-family:'Video Cover Original Italic';src:url('data:font/ttf;base64,"+font_data+"') format('truetype');font-weight:400;font-style:normal;font-display:block;}")
for name,original,box,fontpath,family,tracked in [
 ('date','20 JANUARI 2027',(178,695,400,720),'assets/fonts/video-cover-original-serif.ttf','Video Cover Original Serif',True),
 ('hashtag','#weddingHashtag',(212,746,365,772),chosen['path'],'Video Cover Original Italic',False)]:
 crop=im.convert('L').crop(box);pts=[(x,y) for y in range(crop.height) for x in range(crop.width) if crop.getpixel((x,y))<185];x0=min(x for x,y in pts);x1=max(x for x,y in pts)+1;y0=min(y for x,y in pts);y1=max(y for x,y in pts)+1;h=y1-y0
 f=ImageFont.truetype(fontpath,1000);bb=f.getbbox(original,anchor='ls');size=h/(bb[3]-bb[1])*1000;asc,desc=f.getmetrics();native_offset=((asc+1000-desc)/2+bb[1])*size/1000;old_offset=h/.85*.075;delta=(old_offset-native_offset)/576*100
 tracking=max(0,((x1-x0)-(bb[2]-bb[0])*size/1000)/(len(original)-1)/size) if tracked else 0
 css.append(f"body.ivory-invitation #invitation .video-cover-{name}::before{{content:attr(data-cover-value);display:block;position:relative;font:400 {size/576*100:.6f}cqw/1 '{family}';top:{delta:.6f}cqw;letter-spacing:{tracking:.6f}em;padding-left:{tracking:.6f}em;color:#7d7063;font-synthesis:none;}}")
 print(name,'fontSize',round(size,3),'tracking',round(tracking,4),'offsetCqw',round(delta,4))
# Find actual brown A and N bounds, avoiding the green flower stem.
def brown_bounds(box):
 pts=[(x,y) for y in range(box[1],box[3]) for x in range(box[0],box[2]) if (lambda c:c[0]>c[1]+3 and c[0]>c[2]+10 and sum(c)/3<190)(im.getpixel((x,y))) ]
 return (min(x for x,y in pts)-2,min(y for x,y in pts)-2,max(x for x,y in pts)+3,max(y for x,y in pts)+3)
a=brown_bounds((258,196,290,231));n=brown_bounds((304,196,343,231));x,y,x1,y1=a;w=x1-x;h=y1-y;target_x=(n[0]+n[2])/2-w/2
right_clip=(255+92-(n[0]-1))/92*100
css.append("body.ivory-invitation #invitation .video-reference-monogram{background:none;}")
css.append(f"body.ivory-invitation #invitation .video-reference-monogram::before{{content:'';position:absolute;inset:0;background:url('../assets/video-cover-reference.png') 52.68595% 16.86359% / 626.086957% 1101.075269% no-repeat;clip-path:inset(0 {right_clip:.6f}% 0 0);}}")
css.append(f"body.ivory-invitation #invitation .video-reference-monogram::after{{content:'';position:absolute;left:{(target_x-255)/92*100:.6f}%;top:{(y-157)/93*100:.6f}%;width:{w/92*100:.6f}%;height:{h/93*100:.6f}%;background:url('../assets/video-cover-reference.png') {x/(576-w)*100:.6f}% {y/(1024-h)*100:.6f}% / {576/w*100:.6f}% {1024/h*100:.6f}% no-repeat;}}")
Path('css/video-cover-details.css').write_text('\n'.join(css)+'\n')
print('Monogram original A bounds:',a,'new A centered in original N position:',n)
