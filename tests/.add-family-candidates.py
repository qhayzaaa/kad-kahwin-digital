from pathlib import Path
p=Path('tests/compare-family-serif.py');s=p.read_text();s=s.replace("for text,box in", "import json\nfonts += [(r['name']+' '+r['weight'],r['path']) for r in json.loads(Path('tests/family-type-candidates.json').read_text(encoding='utf-8-sig')) if r['style']=='normal']\nfor text,box in");p.write_text(s)
