from html import escape as esc
from urllib.parse import quote
from pathlib import Path
import re

BASE = 'https://janna62.github.io/TechnoScope/'
SITE = Path('dist')
urls = []

def metadata(path, title, summary, ru):
    en = BASE + path
    alt = BASE + 'ru/' + path
    url = alt if ru else en
    urls.append(url)
    return f'''<title>{esc(title)}</title>
<meta name="description" content="{esc(summary)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{en}">
<link rel="alternate" hreflang="ru" href="{alt}">
<link rel="alternate" hreflang="x-default" href="{en}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="TechnoScope">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(summary)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}assets/preview.jpg">
<meta name="twitter:card" content="summary_large_image">'''

def publish(folder, phones, scores, page, ru):
    def tr(en, russian):
        return russian if ru else en
    lang = tr('en','ru')
    lab = tr('Open 3D lab','Открыть 3D-лабораторию')
    directory = tr('Phone guide','Справочник смартфонов')
    intro = tr('Explore phone parts in 3D, compare specifications and play six engineering games.',
               'Изучайте детали смартфонов в 3D, сравнивайте характеристики и играйте в шесть инженерных игр.')
    page = re.sub('<title>.*?</title>',metadata('',tr('Inside a smartphone in 3D','Как устроен смартфон в 3D')+' · TechnoScope',intro,ru),page)
    page = page.replace('</footer>',f'<a href="guide/">{directory}</a></footer>')
    (folder/'index.html').write_text(page)
    guide = folder/'guide'
    guide.mkdir(exist_ok=True)
    def write(file, title, summary, body):
        path = 'guide/'+file
        alt = ('../../' if ru else '../../ru/')+path
        head = metadata(path,title+' · TechnoScope',summary,ru)
        (guide/(file or 'index.html')).write_text(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">{head}
<link rel="stylesheet" href="../guide.css"><link rel="icon" href="../assets/icon.svg">
<header><a href="../"><img src="../assets/icon.svg" alt="">TechnoScope</a>
<a href="./">{directory}</a><a href="{alt}">{tr('Русский','English')}</a></header>
<main><h1>{esc(title)}</h1><p>{esc(summary)}</p>{body}</main></html>''')
    def href(a):
        return '../?phone='+quote(a['n'],safe='')
    def facts(a):
        specs=[(tr('Chip','Чип'),a['c']),(tr('Screen','Экран'),str(a['d'])+'″'),
               (tr('Battery','Батарея'),str(a['bat'])+tr(' mAh',' мА·ч') if a['bat'] else ''),
               (tr('Weight','Масса'),format(a['w'],'g')+tr(' g',' г') if a['w'] else ''),
               (tr('Resolution','Разрешение'),a.get('res'))]
        data=''.join(f'<dt>{k}</dt><dd>{esc(v)}</dd>' for k,v in specs if v)
        score=scores.get(a['n'])
        if score:
            data+=f"""<dt>AnTuTu {score['v']}</dt><dd><a aria-label="{tr('Test source','Источник теста')} {score['score']}" href="{esc(score['testURL'])}">{score['score']:,} ↗</a></dd>"""
        source=a.get('url') or 'https://www.kaggle.com/datasets/madajaswanth/phone-dataset-8461-phones'
        if ru:
            data = re.sub(r'(?<=\d),(?=\d{3}\b)', ' ', data)
            data = re.sub(r'(?<=\d)\.(?=\d)', ',', data)
        return f'<dl>{data}</dl><a href="{esc(source)}">{tr("Source","Источник")} ↗</a>'
    groups={}
    slugs={}
    for a in sorted(phones,key=lambda a:a['n']):
        n=a['n']
        slug=re.sub('[^a-z0-9]+','-',n.lower().replace('+',' plus ')).strip('-')
        while slug in slugs:
            slug+='-variant'
        slugs[slug]=a
        groups.setdefault(a['b'],[]).append(f'<li><a href="{slug}.html">{esc(n)}</a></li>')
        dims=a.get('dim','')
        fig=''
        if re.fullmatch(r'[\d.]+ x [\d.]+ x [\d.]+',dims):
            h,w,t=dims.split(' x ')
            fig=f'<figure><div style="aspect-ratio:{w}/{h}">{a["d"]}″</div><figcaption>{dims} {tr("mm","мм")}</figcaption></figure>'
        summary=tr(f'Explore the {a["c"]} chip and {a["d"]}″ display in a teaching model. Internal layout is approximate.',f'Внутри {n} установлен {a["c"]}. Диагональ экрана — {a["d"]}″. Расположение деталей на учебной модели условное.')
        if ru:
            summary = re.sub(r'(?<=\d)\.(?=\d)', ',', summary)
            if fig:
                opening, text = fig.split('>',2)[1:]
                fig = '<figure>'+opening+'>'+text.replace('.', ',')
        write(slug+'.html',n,summary,f'<a class="start" href="{href(a)}">{lab}</a><section>{fig}<article>{facts(a)}</article></section>')
    links=[]
    for left,right in [('Nothing Phone (3a)','Nothing Phone (3a) Pro'),('POCO F8 Ultra','OnePlus 15'),('iPhone 15','iPhone 15 Pro')]:
        a,b=[next(x for x in phones if x['n']==n) for n in (left,right)]
        name=left+tr(' vs ',' и ')+right
        file='compare-'+left.lower().replace(' ','-').replace('(','').replace(')','')+'.html'
        write(file,name,tr('Compare battery capacity, screen size and chips. Battery life also depends on usage.','Сравните ёмкость батарей, экраны и чипы. Время работы зависит и от нагрузки.'),'<section>'+''.join(f'<article><h2>{x["n"]}</h2>{facts(x)}</article>' for x in (a,b))+f'</section><a class="start" href="{href(a)}&amp;vs={quote(right)}">{tr("Compare in 3D","Сравнить в 3D")}</a>')
        links.append(f'<li><a href="{file}">{name}</a></li>')
    for file,part,title,summary,body in [
        ('camera',5,tr('How does a camera capture light?','Как камера ловит свет?'),tr('A lens focuses light onto a sensor.','Объектив фокусирует свет на матрице.'),tr('Each tiny photosite converts light into charge. The phone reads these signals and combines them into a picture. In low light, a longer exposure collects more light but moving subjects can blur.','Каждый чувствительный элемент превращает свет в заряд. Телефон считывает сигналы и собирает снимок. В темноте длинная выдержка помогает собрать больше света, но движущиеся предметы могут получиться смазанными.')),
        ('battery',6,tr('Why do games use more charge?','Почему игры быстрее разряжают батарею?'),tr('Every new frame takes work.','На каждый новый кадр нужна энергия.'),tr('The processor calculates motion and the graphics unit draws the scene. Reducing the frame limit can save energy. Try comparing the same game at 30 and 60 frames per second with screen brightness fixed.','Процессор рассчитывает движение, а графический блок рисует сцену. Снижение частоты кадров может сэкономить заряд. Сравните одну игру при 30 и 60 кадрах в секунду, сохранив одинаковую яркость.'))]:
        write(file+'.html',title,summary,f'<p>{body}</p><a class="start" href="../?part={part}">{lab}</a>')
        links.append(f'<li><a href="{file}.html">{title}</a></li>')
    write('',directory,intro,'<ul>'+''.join(links)+'</ul>'+''.join(f'<details><summary>{esc(b)} ({len(items)})</summary><ul>{"".join(items)}</ul></details>' for b,items in sorted(groups.items())))

def sitemap():
    (SITE/'sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+url+'</loc></url>' for url in urls)+'</urlset>')
