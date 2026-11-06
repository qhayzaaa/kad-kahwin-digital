from pathlib import Path
p=Path('tests/compare-brittany.py');s=p.read_text();s=s.replace("['tests/brittany", "['tests/amsterdam-reference/Amsterdam.ttf','tests/brittany");p.write_text(s)
