from pathlib import Path
p=Path('css/ivory-embossed.css');s=p.read_text(encoding='utf-8');s+='''
/* Page 2: match each typography style in the actual second video scene. */
body.ivory-invitation #names .family-copy .video-family-parents {
  font-family: 'Times New Roman', 'Cover Caption Times', Times, serif;
  font-weight: 700; font-style: normal; font-synthesis: none;
}
body.ivory-invitation #names .family-copy .video-family-message {
  font-family: 'Times New Roman', 'Cover Hashtag Tinos', Times, serif;
  font-weight: 700; font-style: italic; font-synthesis: none;
}
body.ivory-invitation #names .family-copy :is(.video-family-groom, .video-family-bride) {
  font-family: 'Video Cover Original Serif'; font-weight: 400;
  font-style: normal; font-synthesis: none;
}
body.ivory-invitation #names .family-copy .video-family-connector {
  font-size: 0; line-height: 1;
}
body.ivory-invitation #names .family-copy .video-family-connector::before {
  content: '\\e214'; display: block;
  font: 400 7.2cqw/1.15 'VideoFamily connector';
  color: inherit; font-synthesis: none;
}
''';p.write_text(s,encoding='utf-8')
p=Path('index.html');s=p.read_text(encoding='utf-8').replace('v=20261106-video-motion','v=20261106-family-type');p.write_text(s,encoding='utf-8')
