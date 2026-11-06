from PIL import Image,ImageDraw,ImageFont
out=Image.new('RGB',(850,420),'white');d=ImageDraw.Draw(out)
for i,(n,p) in enumerate([('Brittany','tests/brittany-reference/BrittanySignature-MaZx.ttf'),('Allura','assets/fonts/cover-allura.ttf'),('Pinyon','assets/fonts/family-clear-6.ttf')]):
 d.text((5,i*130+5),n,fill='black');f=ImageFont.truetype(p,60);d.text((10,i*130+25),'bersama pilihan hatinya',font=f,fill='black')
out.save('tests/script-comparison.png')
