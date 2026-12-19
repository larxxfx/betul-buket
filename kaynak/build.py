import re,os
d='/home/user/betul-buket/src/'
t=open(d+'template.html').read()
def js(f):
    s=open(d+f).read()
    s=re.sub(r"^if \(typeof module !== 'undefined'\).*$","",s,flags=re.M)
    return s
for k,f in [('ENGINE','engine.js'),('RENDER','render.js'),('CONTENT','content.js'),('APP','app.js')]:
    t=t.replace('/*%s*/'%k, js(f))
os.makedirs('/home/user/betul-buket/dist',exist_ok=True)
open('/home/user/betul-buket/dist/index.html','w').write(t)
open('/home/user/betul-buket/dist/_headers','w').write("/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n")
print(len(t))
