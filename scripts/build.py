"""Build two static editions. Run from the repository root."""
import json
import explore
import re
from pathlib import Path
from shutil import copytree, copyfile
from locale_text import translate

src, site = Path('src'), Path('dist')
def read(path):
    return json.loads(Path(path).read_text())

def build(lang):
    ru = lang == 'ru'
    folder = site / lang if ru else site
    copytree('public', folder, dirs_exist_ok=True)
    copyfile(src / 'style.css', folder / 'style.css')
    (folder / 'sources.txt').write_text(Path('THIRD_PARTY.md').read_text()+'\n'+Path('LICENSE').read_text())
    words = read(src / 'en.json')
    def local(s):
        return s if ru else translate(s, words).replace('«','“').replace('»','”')
    page = local((src / 'index.html').read_text())
    if not ru:
        page = page.replace('lang="ru"', 'lang="en"').replace('lang=ru','lang=en').replace('ru/index.html','ru/index.html').replace('>English</a>', '>Русский</a>')
    else:
        page = page.replace('ru/index.html','../index.html')
    rows = read('data/phones.json')
    updates = read('data/updates.json')
    extra = Path('generated/lineage.json')
    if extra.exists():
        updates['models'] += read(extra)
    hardware = local(Path('data/hardware.json').read_text())
    core = read('data/core.json')
    data = {'catalogRows':rows, 'weeklyData':updates, 'supplements':json.loads(hardware), 'corePhones':core}
    (folder/'catalog.js').write_text(''.join('const '+k+'='+json.dumps(v,ensure_ascii=False)+';\n' for k,v in data.items()))
    files = ['vendor/three.min.js','catalog.js']
    for f in sorted(src.glob('*.js')):
        if f.name.startswith('05-') and f.stem != '05-'+lang:
            continue
        (folder/f.name).write_text(local(f.read_text()))
        files.append(f.name)
    explore.publish(folder,core+rows+updates['models'],updates['scores'],page.replace('<!-- scripts -->','\n'.join(f'<script src="{f}"></script>' for f in files)),ru)

if __name__ == '__main__':
    for lang in ['en','ru']:
        build(lang)
    explore.sitemap()
