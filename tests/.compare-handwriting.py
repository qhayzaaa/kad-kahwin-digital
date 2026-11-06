from pathlib import Path
p=Path('tests/compare-brittany.py');s=p.read_text();s=s.replace("['tests/amsterdam", "['tests/font-candidates/handwriting-0.ttf','tests/font-candidates/handwriting-1.ttf','tests/font-candidates/handwriting-2.ttf','tests/amsterdam");p.write_text(s)
