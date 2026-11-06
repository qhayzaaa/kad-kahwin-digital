from pathlib import Path
import re
p=Path('index.html');s=p.read_text(encoding='utf-8')
for cls,delay in [('caption',300),('alia',750),('and',750),('nasser',750),('weekday',1300),('date',1300),('hashtag',1900)]:
 s=re.sub(r'(class="video-reference-line video-cover-'+cls+r'" data-video-delay=")\d+',lambda m:m[1]+str(delay),s)
s=s.replace('v=20261106-original-type','v=20261106-video-motion');p.write_text(s,encoding='utf-8')
