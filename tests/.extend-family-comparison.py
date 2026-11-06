from pathlib import Path
p=Path('tests/compare-family-serif.py');s=p.read_text();s=s.replace("('Times bold','C:/Windows/Fonts/timesbd.ttf')","('Times bold','C:/Windows/Fonts/timesbd.ttf'),('Garamond bold','C:/Windows/Fonts/GARABD.TTF'),('Garamond regular','C:/Windows/Fonts/GARA.TTF')");p.write_text(s)
