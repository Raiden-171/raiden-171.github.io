from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
import xml.etree.ElementTree as ET
import json,zipfile
root=Path(__file__).parent.resolve()
out=root/'public'
files=list(out.rglob('*.*'))+[out/'_headers']
class Check(HTMLParser):
 def handle_starttag(self,tag,attr):
  a=dict(attr)
  assert not any(k.startswith('on') or k=='style' for k in a)
  if tag=='img':assert 'alt' in a
  for key in ['href','src']:
   if key not in a:continue
   u=urlsplit(urljoin('/'+str(p.relative_to(out)).replace(chr(92),'/'),a[key]))
   if u.scheme:assert u.scheme in ['https','mailto']
   else:
    target=out/u.path.lstrip('/')
    if target.is_dir():target=target/'index.html'
    assert target in files,(p,u)
titles=set()
for p in files:
 assert p.suffix in ['.txt','.xml','.css','.js','.html','.svg'] or p.name=='_headers'
 assert p.stat().st_size<100000
 if p.suffix!='.html':continue
 s=p.read_text(encoding='utf8')
 Check().feed(s)
 t=s.split('<title>')[1].split('</title>')[0]
 assert t not in titles and s.count('<h1')==1 and 'name="description"' in s
 titles.add(t)
 if 'ld+json' in s:json.loads(s.split('ld+json">')[1].split('</script>')[0])
assert len(ET.parse(out/'sitemap.xml').getroot())==len(titles)-1
assert 'USD 149 build' in (out/'pricing/index.html').read_text(encoding='utf8')
assert 'SAR 5,619' in (out/'pricing/index.html').read_text(encoding='utf8')
with zipfile.ZipFile(root/'release.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in files:z.write(p,p.relative_to(out))
print(len(titles),'unique HTML documents',len(files),'assets',sum(p.stat().st_size for p in files),'bytes')
