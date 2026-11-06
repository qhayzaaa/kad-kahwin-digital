from pathlib import Path
import base64,shutil
out=['/* Page 2: EB Garamond Semibold, compared against the actual video letterforms. */']
for source,target,style in [('tests/font-candidates/family-2.ttf','assets/fonts/video-family-serif-600.ttf','normal'),('assets/fonts/video-cover-italic-600.ttf','assets/fonts/video-family-italic-600.ttf','italic')]:
 shutil.copyfile(source,target);data=base64.b64encode(Path(target).read_bytes()).decode();out.append(f"@font-face {{font-family:'Video Family Original';src:url('data:font/ttf;base64,{data}') format('truetype');font-style:{style};font-weight:600;font-display:block;}}")
out.append('''body.ivory-invitation #names .family-copy .video-family-parents {
  font-family: 'Video Family Original'; font-weight: 600; font-style: normal;
}
body.ivory-invitation #names .family-copy .video-family-message {
  font-family: 'Video Family Original'; font-weight: 600; font-style: italic;
}
''')
Path('css/video-family-original-type.css').write_text('\n'.join(out),encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8');s=s.replace('</head>','  <link rel="stylesheet" href="css/video-family-original-type.css?v=20261106-600">\n</head>');p.write_text(s,encoding='utf-8')
