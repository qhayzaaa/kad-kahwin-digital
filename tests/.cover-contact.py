from PIL import Image,ImageDraw
out=Image.new('RGB',(1440,1440),'#ddd');d=ImageDraw.Draw(out)
for k,i in enumerate(range(0,36,3)):
 im=Image.open(f'tests/cover-motion-reference/{i}.png').resize((240,427));x=(k%6)*240;y=(k//6)*480;out.paste(im,(x,y+25));d.text((x+10,y+5),f'{i*.2:.1f}s',fill='black')
out.crop((0,0,1440,960)).save('tests/cover-motion-contact.jpg')
