from pathlib import Path
old="font: 700 3.497202cqw/1 'Times New Roman', 'Cover Caption Times', Times, serif;"
new="font: 400 3.399378cqw/1 'Video Cover Original Serif';"
for name in ['css/video-cover-details.css','scripts/restore-cover-wording-type.py']:
 p=Path(name);s=p.read_text(encoding='utf-8');assert old in s;s=s.replace(old,new).replace('letter-spacing: .14em; padding-left: .14em;','letter-spacing: .18em; padding-left: .18em;');p.write_text(s,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('v=20261106-cover-details','v=20261106-original-type');p.write_text(s,encoding='utf-8')
