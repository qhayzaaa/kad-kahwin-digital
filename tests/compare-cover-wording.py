from PIL import Image,ImageFont,ImageDraw,ImageChops
im=Image.open('assets/video-cover-reference.png').convert('L')
for word,box,fonts in [('and',(230,458,345,511),['assets/fonts/cover-allura.ttf','tests/cover-italianno.ttf','assets/fonts/family-clear-6.ttf']),('THE WEDDING OF',(180,280,420,309),['assets/fonts/video-cover-original-serif.ttf','assets/fonts/family-clear-5.ttf','C:/Windows/Fonts/timesbd.ttf','C:/Windows/Fonts/times.ttf'])]:
 a=im.crop(box).point(lambda p:255 if p<185 else 0);a=a.crop(a.getbbox())
 for path in fonts:
  f=ImageFont.truetype(path,200);b=Image.new('L',(3000,600));ImageDraw.Draw(b).text((20,100),word,font=f,fill=255);b=b.crop(b.getbbox());h=b.height;w=b.width
  b=b.resize((round(w*a.height/h),a.height));canvas=Image.new('L',(max(a.width,b.width),a.height));other=canvas.copy();canvas.paste(a,((canvas.width-a.width)//2,0));other.paste(b,((canvas.width-b.width)//2,0));av=list(canvas.getdata());bv=list(other.getdata());score=sum(x>127 and y>127 for x,y in zip(av,bv))/sum(x>127 or y>127 for x,y in zip(av,bv))
  print(word,path,round(score,4),'sourceHeight',a.height,'cqw',round(200*a.height/h/576*100,6))
