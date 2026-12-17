"""Read-only HTTPS release verification. No forms submitted."""
import urllib.request as net,urllib.error,time,pathlib
def request(url):
 print("Checking",url,flush=True)
 req=net.Request(url,headers={"User-Agent":"RaidenLabs-ReleaseCheck/1.0 (+https://raiden-labs-hq.pages.dev/contact/)"})
 try:return net.urlopen(req,timeout=20)
 except urllib.error.HTTPError as e:
  print("HTTP",e.code,"server",e.headers.get("Server"),"ray",e.headers.get("CF-Ray"))
  raise
root=pathlib.Path(__file__).parent/'public'
base='https://raiden-labs-hq.pages.dev/'
def check(path):
 url=base+path.replace('index.html','')
 start=time.monotonic()
 with request(url) as r:
  data=r.read()
  assert r.status==200 and r.url==url,url
  assert r.headers.get('X-Content-Type-Options')=='nosniff',path
  assert "frame-ancestors 'none'" in r.headers.get('Content-Security-Policy',''),path
  if path.endswith('.html'):
   assert (root/path).read_text(encoding='utf8').split('<title>')[1].split('</title>')[0] in data.decode(),path
  else:assert data,path
  print(path,r.status,len(data),round(time.monotonic()-start,2))
files=[p.relative_to(root).as_posix() for p in root.rglob('*.*') if p.name!='404.html']
for path in sorted(files):
 check(path)
 time.sleep(0.6)
try:request(base+'missing-page-check/')
except urllib.error.HTTPError as e:assert e.code==404
else:raise AssertionError('Expected a 404')
print(len(files),'successful responses and correct 404')
