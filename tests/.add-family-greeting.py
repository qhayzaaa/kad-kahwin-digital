from pathlib import Path
p=Path('css/video-family-original-type.css');s=p.read_text(encoding='utf-8');s+='''
body.ivory-invitation #names .family-copy .video-family-greeting {
  font-family: 'Video Family Original'; font-weight: 600; font-style: normal;
  font-size: 4.2cqw; line-height: 1.35; letter-spacing: 0;
  text-transform: none; font-synthesis: none;
}
''';p.write_text(s,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('video-family-original-type.css?v=20261106-600','video-family-original-type.css?v=20261106-greeting');p.write_text(s,encoding='utf-8')
