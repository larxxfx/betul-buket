import json,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
F='/home/user/betul-cicek/node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin%s-%s.woff'
EXT=set('ğĞşŞİ')
def fonts(size,style='500-italic'):
    return ImageFont.truetype(F%('',style),size),ImageFont.truetype(F%('-ext',style),size)
def text(d,xy,s,size,fill,style='500-italic'):
    a,b=fonts(size,style); x,y=xy
    for ch in s:
        f=b if ch in EXT else a
        d.text((x,y),ch,font=f,fill=fill); x+=f.getlength(ch)
    return x
def width(s,size,style='500-italic'):
    a,b=fonts(size,style); return sum((b if c in EXT else a).getlength(c) for c in s)

S=2  # süper örnekleme
W,H=1200*S,630*S
img=Image.new('RGB',(W,H),(5,2,3))
# hafif pembe ışıltı
glow=Image.new('RGB',(W,H),(0,0,0)); gd=ImageDraw.Draw(glow)
gd.ellipse([W*0.48,-H*0.25,W*1.1,H*1.15],fill=(46,10,22)); glow=glow.filter(ImageFilter.GaussianBlur(120*S))
img=Image.blend(img,glow,0.9)
# üç buket: kendi motorundan, açılmış halleri (ortadaki önde ve büyük)
import os
d=ImageDraw.Draw(img)
def bouquet(kind,BW,BH,cw,ch,ox,oy,yaw):
    env=dict(os.environ,KIND=kind)
    data=json.loads(subprocess.check_output(['node','preview.js',str(BW),str(BH),str(cw),str(ch),'18',str(yaw)],env=env))[0]
    mono=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf',max(6,int(ch*S*0.95)))
    g=data['glyph'];c=data['col']
    for k in range(len(g)//3):
        x,y=ox+g[k*3]*cw*S,oy+g[k*3+1]*ch*S
        d.rectangle([x,y,x+cw*S+1,y+ch*S+1],fill=tuple(int(v*0.46) for v in c[k*3:k*3+3]))
    for k in range(len(g)//3):
        x,y=ox+g[k*3]*cw*S,oy+g[k*3+1]*ch*S
        d.text((x,y-ch*S*0.12),g[k*3+2],font=mono,fill=tuple(c[k*3:k*3+3]))
bouquet('lily',300,460,2.6,4.4,int(W*0.515),int(150*S),0.5)
bouquet('mix',300,460,2.6,4.4,int(W*0.745),int(150*S),-0.4)
bouquet('rose',380,600,3.0,5.0,int(W*0.615),int(8*S),0.2)
# yazılar
mono_s=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',15*S)
d.text((84*S,150*S),'betul-hocam / buket.js',font=mono_s,fill=(150,115,128))
text(d,(80*S,190*S),"Betül Hocam'a",82*S,(247,233,238))
text(d,(84*S,300*S),'kodla yazılmış üç buket',38*S,(255,209,222),'400-italic')
text(d,(84*S,350*S),'ve birkaç mektup',38*S,(255,209,222),'400-italic')
d.line([(86*S,430*S),(200*S,430*S)],fill=(243,127,166),width=2*S)
text(d,(84*S,450*S),'İyi ki yollarımız kesişmiş.',30*S,(185,147,159),'400-italic')
img=img.resize((1200,630),Image.LANCZOS)
img.save('/home/user/betul-buket/dist/thumb.png',optimize=True)
import os;print(os.path.getsize('/home/user/betul-buket/dist/thumb.png'))
