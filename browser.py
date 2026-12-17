import tempfile,threading,subprocess,http.server,json,os
from pathlib import Path
root=Path(__file__).parent.resolve()/'public'
paths=['/'+p.parent.relative_to(root).as_posix()+'/' for p in root.rglob('index.html') if p.parent!=root]+['/']
js="""async function run(){
 let bad=[], count=0;
 for(let width of [360,768,1440]){
 for(let path of PATHS){
 let frame=document.createElement('iframe');frame.width=width;frame.height=900;
 let ready=new Promise(r=>frame.onload=r);frame.src=path+'?service=plan2&utm_source=linkedin&utm_campaign=intake01';document.body.append(frame);await ready;
 let d=frame.contentDocument;
 if(d.documentElement.scrollWidth>width||!d.querySelector('h1'))bad.push(path+width);
 if(path=='/'&&!d.querySelector('nav .btn').href.includes('utm_source=linkedin'))bad.push('source');if(path=='/quote/'){
 d.querySelector('#goal').value='Test a sample <form> & more';d.querySelector('button').click();
 if(!decodeURIComponent(d.querySelector('#send').href).includes('Small Business Website')||!d.querySelector('#draft').value.includes('linkedin / intake01')||!d.querySelector('#draft').value.includes('Package: small-business')||d.querySelector('#review').hidden)bad.push('quote');
 }
 if(path=='/demos/'&&!d.querySelector('#stage').children.length)bad.push('empty demo');
 frame.remove();count++;
 }}
 document.body.textContent=JSON.stringify({bad,count});}run().catch(e=>document.body.textContent=String(e));""".replace('PATHS',json.dumps(paths))
class Server(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args):super().__init__(*args,directory=str(root))
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path=='/qa':
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers()
   self.wfile.write(('<body><script>'+js+'</script>').encode());return
  super().do_GET()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=server.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as temp:
 r=subprocess.run([os.environ['PROGRAMFILES']+'/Google/Chrome/Application/chrome.exe','--headless','--disable-background-networking','--no-first-run','--disable-extensions','--user-data-dir='+temp,'--virtual-time-budget=30000','--dump-dom','http://127.0.0.1:%s/qa'%server.server_port],capture_output=True,timeout=80)
 result=r.stdout.decode().split('<body>')[-1].split('</body>')[0]
 print(result[:350],r.returncode)
 assert json.loads(result)=={'bad':[],'count':3*len(paths)}

