"""Extract only selected Pixel facts from a local LineageOS Wiki checkout."""
from pathlib import Path
import json
import re
import sys
import yaml

def pixel(path):
    if path.is_symlink() or path.stat().st_size > 50000:
        return
    text = path.read_text()
    if 'vendor: Google' not in text:
        return
    a = yaml.safe_load(text)
    name = a['name']
    if a['type'] != 'phone' or not re.fullmatch(r'Pixel (?:9|[1-9][0-9])(?:a| Pro| Pro XL)?',name):
        return
    if not re.fullmatch('[a-z0-9_]+',path.stem) or not re.fullmatch(r'Google Tensor G[0-9]+',a['soc']):
        return
    screen = a['screen']
    cameras = [m[1] for c in a['cameras'] if 'front' not in c['info'].lower()
               if (m := re.match(r'([0-9]+(?:\.[0-9]+)?) MP', c['info']))]
    if not cameras or not re.fullmatch(r'\d+x\d+', screen['resolution']):
        return
    return dict(n=name,b='Google',year=int(str(a['release'])[:4]),d=float(screen['size']),
                w=None,h=int(screen.get('refresh_rate',0)),c=a['soc'],mp=cameras,
                bat=int(a['battery']['capacity']),usb='',five='5G NR' in a['network'],
                dim=' x '.join(str(float(a['dimensions'][k])) for k in ('height','width','depth')),
                res=screen['resolution'].replace('x',' x '),
                url='https://wiki.lineageos.org/devices/'+path.stem+'/')

if __name__ == '__main__':
    phones = {}
    known = {a['n'] for f in [json.load(open('data/phones.json')),json.load(open('data/updates.json'))['models']] for a in f}
    for path in sorted(Path(sys.argv[1]).glob('*.yml')):
        try:
            row = pixel(path)
            if row and row['n'] not in known:
                phones[row['n']] = row
        except (TypeError,ValueError,KeyError,yaml.YAMLError):
            print('Skipped incompatible record',path.name)
    if not phones:
        sys.exit('No matching phones. Check upstream format.')
    Path('generated').mkdir(exist_ok=True)
    Path('generated/lineage.json').write_text(json.dumps(list(phones.values()),indent=2))
    print('Additional models:',sorted(phones))
