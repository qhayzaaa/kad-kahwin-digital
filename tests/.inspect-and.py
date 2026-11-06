from PIL import Image
im=Image.open('assets/video-cover-reference.png');im.crop((230,458,345,511)).resize((920,424)).save('tests/and-letter-analysis.png')
