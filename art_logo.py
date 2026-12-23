# 타이틀 로고·아이콘 도트 만들기 → src/art.js
import base64,io,sys,os
from PIL import Image,ImageFont,ImageDraw
D=os.path.dirname(os.path.abspath(__file__));NAME=sys.argv[1] if len(sys.argv)>1 else '조롤 파티'
BR=os.environ.get('BRAWL',os.path.join(D,'..','brawlpokemons'))
F=ImageFont.truetype(os.path.join(BR,'dev/assets/gfont.ttf'),44)
def glyph(ch):
    im=Image.new('L',(60,60),0);d=ImageDraw.Draw(im);d.fontmode='1';d.text((6,6),ch,font=F,fill=255);b=im.getbbox();return im.crop(b)
C=[('#ffe27a','#f5a623','#b45309'),('#8fd0ff','#2f7de1','#1e3a8a'),('#ffb3d1','#ec4899','#831843'),('#b9f0a0','#3faa4b','#14532d')]
h=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
gs=[glyph(c) if c!=' ' else None for c in NAME];w=sum((g.width+9) if g else 14 for g in gs)+16;im=Image.new('RGBA',(w,72),(0,0,0,0));P=im.load();x=8;k=0;oy=[4,0,3,1,4,0]
for g in gs:
    if g is None:x+=14;continue
    c=C[k%4];y0=8+oy[k%6]+(44-g.height)//2;M=g.load()
    pts=[(i,j) for j in range(g.height) for i in range(g.width) if M[i,j]]
    for r,col in ((6,h('#1a1030')),(5,h('#ffffff')),(2,h('#2a1748'))):
        for i,j in pts:
            for a in range(-r,r+1):
                for b in range(-r,r+1+(4 if r==6 else 0)):
                    if a*a+b*b<=r*r+2 or (r==6 and b>0 and abs(a)<=r-1):
                        X,Y=x+i+a,y0+j+b
                        if 0<=X<w and 0<=Y<72 and (r<6 or P[X,Y][3]==0 or P[X,Y]==h('#1a1030')):P[X,Y]=col
    for i,j in pts:
        t=j/g.height;P[x+i,y0+j]=h(c[0]) if t<.36 else h(c[1]) if t<.8 else h(c[2])
    for i,j in pts:
        if (j==0 or not M[i,j-1]) and j/g.height<.8:P[x+i,y0+j]=(255,250,230,255) if j/g.height<.36 else h(c[0])
    x+=g.width+9;k+=1
im=im.crop(im.getbbox());im.save(os.path.join(D,'logo.png'))
# 아이콘: 주사위 + 금뚜껑
ic=Image.new('RGBA',(32,32),(0,0,0,0));d=ImageDraw.Draw(ic)
d.rectangle((1,3,24,28),fill='#16131f');d.rectangle((0,5,25,26),fill='#16131f');d.rectangle((2,5,23,26),fill='#b8c0d0');d.rectangle((2,5,22,22),fill='#ffffff')
for a,b in ((5,8),(15,8),(10,12),(5,17),(15,17)):d.rectangle((a,b,a+3,b+3),fill='#2f7de1' if (a,b)!=(10,12) else '#dc2626')
d.ellipse((15,15,31,31),fill='#5b3a0a');d.ellipse((16,16,30,30),fill='#f2b632');d.ellipse((18,18,28,28),fill='#fde68a');d.ellipse((19,19,28,28),fill='#f2b632');d.rectangle((22,21,24,25),fill='#a86512')
ic8=ic.resize((192,192),0);bg=Image.new('RGBA',(256,256),h('#3faa9b'));bg.paste(ic8,(32,32),ic8);bg.save(os.path.join(D,'icon.png'))
def u(i):
    b=io.BytesIO();i.save(b,'PNG',optimize=True);return 'data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
open(os.path.join(D,'src','art.json'),'w').write('{"logo":"%s","icon":"%s"}'%(u(im),u(ic8)));print(im.size)
