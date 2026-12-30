"""Look up exact Wikimedia Commons categories. Never publish a search result."""
import json
import os
import time
from pathlib import Path
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

def catalog():
    data = json.loads(Path('data/updates.json').read_text())['models']
    for file in ['data/core.json','data/phones.json','generated/lineage.json']:
        if Path(file).is_file():
            data += json.loads(Path(file).read_text())
    return data

def title(a):
    name = a['n']
    if a['b'] in ('Samsung','Google'):
        name = a['b']+' '+name
    if name.startswith('iPhone'):
        name = 'I'+name[1:]
    return 'Category:'+name

def fetch(**args):
    query = urlencode(dict(action='query',format='json',formatversion=2,**args))
    req = Request('https://commons.wikimedia.org/w/api.php?'+query,
                  headers={'User-Agent':'TechnoScope/0.1 (https://github.com/Janna62/TechnoScope/issues)'})
    for i in range(3):
        time.sleep(.6 if not i else 5*i)
        try:
            with urlopen(req,timeout=20) as response:
                return json.load(response)['query']
        except (OSError,KeyError,ValueError):
            if i==2:
                raise

def scan():
    names={title(a):a['n'] for a in catalog()}
    result={n:[] for n in names.values()}
    for start in range(0,len(names),50):
        group=list(names)[start:start+50]
        pages=fetch(titles='|'.join(group),prop='categoryinfo')['pages']
        for page in pages:
            if page.get('categoryinfo',{}).get('files',0) and page['title'] in names:
                result[names[page['title']]].append('https://commons.wikimedia.org/wiki/'+quote(page['title'].replace(' ','_'),safe=':'))
    Path('generated').mkdir(exist_ok=True)
    Path('generated/photo-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
    report(result)
    print(len(result),'catalog entries,',sum(map(bool,result.values())),'categories with files')

def report(result):
    reviewed=json.loads(Path('data/photos.json').read_text())
    rows=['# Wikimedia Commons review','',f'{len(result)} devices checked. Only reviewed photographs are shown in the app.','']
    for model,links in result.items():
        if not links:
            continue
        views={a['view'] for a in reviewed.get(model,[])}
        if 'both' in views or {'front','rear'} <= views:
            continue
        missing=', '.join(sorted({'front','rear'}-views))
        rows.append(f'- [{model}]({links[0]}) · check {missing}')
    output=Path(os.environ.get('GITHUB_STEP_SUMMARY','generated/photo-review.md'))
    with output.open('a',encoding='utf-8') as out:
        out.write('\n'.join(rows)+'\n')

if __name__=='__main__':
    scan()
