from PIL import ImageFont
for p in ['assets/fonts/video-cover-original-serif.ttf','assets/fonts/video-cover-italic-600.ttf','assets/fonts/cover-caption-times.ttf']:
 f=ImageFont.truetype(p,100)
 try:print(p,f.get_variation_axes())
 except Exception:print(p,'static',f.getname())
