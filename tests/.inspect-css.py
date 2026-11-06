from pathlib import Path
s=Path('css/video-cover-details.css').read_text(encoding='utf-8');print(repr(s[:380]));print('braces',s.count('{'),s.count('}'));print('ends',repr(s[-180:]));print('nulls',s.count('\x00'));print('prefix stylesheet',Path('index.html').read_text(encoding='utf-8').split('video-cover-details')[1][:80])
