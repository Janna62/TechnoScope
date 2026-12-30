"""Smoke checks for the published artifact, including both locale bundles."""
import json
import re
import subprocess
from pathlib import Path

for root in [Path('dist'), Path('dist/ru')]:
    html = (root/'index.html').read_text()
    for file in re.findall(r'(?:src|href)="([^"]+)"',html):
        if not file.startswith('https:'):
            assert (root/file).is_file() or (root/file/"index.html").is_file(), file
    for file in root.glob('*.js'):
        subprocess.run(['node','--check',file],check=True)
    rows, updates, hardware, core = [json.loads(line.split('=',1)[1][:-1]) for line in (root/'catalog.js').read_text().splitlines()]
    records = rows + updates['models']
    names = {a['n'] for a in records}
    assert len(names)==len(records)>=2437
    assert 'RedMagic 10 Pro' in names
    for a in records:
        assert a['mp'] and a['d'] and a['bat']
        assert not a['url'] or a['url'].startswith('https://')
        assert not {'score','v','testURL'} & a.keys()
    for a in [records,updates,hardware]:
        assert not re.search('[<>]',json.dumps(a))
    battle = set()
    for name,a in updates['scores'].items():
        assert name in names and re.fullmatch('V[0-9]+',a['v'])
        assert a['origin'] and a['testURL'].startswith('https://') and a['score']>0
        if a['v']=='V12':
            battle.add(a['score'])
    assert len(battle)>=2
    print(root, len(names)+13, 'models,',len(updates['scores']),'scores')

assert len(core)==13
import xml.etree.ElementTree as ET
urls = [e.text for e in ET.parse('dist/sitemap.xml').iterfind('.//{*}loc')]
assert len(set(urls)) == len(urls) == (len(records)+len(core)+7)*2
for url in urls:
    target = Path('dist') / url.split('/TechnoScope/')[1]
    assert target.is_file() or (target/'index.html').is_file()

images = json.loads(Path('data/photos.json').read_text())
all_names = names | {row['n'] for row in core}
assert set(images) <= all_names
for model, photos in images.items():
    assert photos and len({p['view'] for p in photos}) == len(photos)
    for p in photos:
        assert p['view'] in ('front','rear','both')
        assert p['artist'] and p['source'].startswith('https://commons.wikimedia.org/wiki/File:')
        assert p['license'].rstrip('/') in ('https://creativecommons.org/licenses/by/4.0','https://creativecommons.org/licenses/by-sa/4.0')
        assert re.fullmatch('[a-z0-9-]+[.]jpg',p['file'])
        for root in [Path('dist'),Path('dist/ru')]:
            assert (root/'assets'/p['file']).read_bytes().startswith(b'\xff\xd8')
print(len(images),'models with photographs')
