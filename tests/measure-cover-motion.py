from PIL import Image,ImageFilter
import numpy as np,json
from pathlib import Path
boxes={'monogram':(252,150,345,247),'caption':(175,270,425,312),'names':(145,383,435,588),'date':(176,663,402,724),'hashtag':(210,739,370,779)}
report={}
for name,box in boxes.items():
 base=Image.open('tests/cover-motion-reference/0.png').convert('L').crop(box);full=Image.open('tests/cover-motion-reference/30.png').convert('L').crop(box);b=np.array(base,dtype=float);models=[]
 for sigma in [0,.25,.5,.75,1,1.5,2,2.5,3,4,5,6,8]:
  f=np.array(full.filter(ImageFilter.GaussianBlur(sigma)),dtype=float)-b;models.append((sigma,f,(f*f).sum()))
 rows=[]
 for i in range(17):
  a=np.array(Image.open(f'tests/cover-motion-reference/{i}.png').convert('L').crop(box),dtype=float)-b;best=None
  for sigma,f,den in models:
   alpha=max(0,min(1,(a*f).sum()/den));err=((a-alpha*f)**2).mean()
   if best is None or err<best[0]:best=(err,sigma,alpha)
  rows.append({'time':round(i*.2,1),'blur':best[1],'opacity':round(best[2],2)})
 report[name]=rows
 print(name,rows)
Path('tests/cover-motion-measured.json').write_text(json.dumps(report,indent=2))
