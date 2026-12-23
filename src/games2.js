/* =====================================================================
   조롤 파티 · 미니게임 11~20  (틀과 규칙은 games.js, gv:2 = 0.2.0 부터 있는 게임)
   ===================================================================== */
PTL.snow=['#c3d8e9','#dfeaf4','#ebf3fa','#ffffff'];
const PTARW=['...k...','..kkk..','.kkkkk.','kkkkkkk','..kkk..','..kkk..','..kkk..'];
/* 화살표 도트: d = 1왼 2아래 3위 4오른 */
function ptArrow(c,cx,cy,d,s,col){for(let j=0;j<7;j++)for(let i=0;i<7;i++){if(PTARW[j][i]!=='k')continue;let x=i-3,y=j-3;if(d===2)y=-y;else if(d===1){const t=x;x=y;y=t;}else if(d===4){const t=x;x=-y;y=t;}ptRect(c,cx+(x-.5)*s,cy+(y-.5)*s,s,s,col);}}
const ptTone=(f,d)=>{try{if(AC&&VOL().s>0)osc('square',f,f,d||.16,.1);}catch(e){}};
const ptGau=()=>(Math.random()+Math.random()+Math.random()-1.5)/.5;/* 대략 표준정규 */

/* 11. 눈싸움 */
PMG.snow={gv:2,nm:'눈싸움',ds:'보는 방향으로 눈덩이를 던져 맞히세요! 세 번 맞으면 탈락. 눈더미 뒤에 숨으면 막아 줘요.',ct:'move',act:'던지기',pos:1,dur:45,ic:'delibird',W:[[98,84],[222,84],[160,112],[98,142],[222,142]],
  init(M){M.B=[];M.pl.forEach((p,j)=>{p.x=[46,274,274,46][j];p.y=[62,160,62,160][j];p.hp=3;p.cd=.4;p.fx=p.x<160?1:-1;p.fy=0;p.dir=p.fx;p.iv=-9;p.n=0;p.tt=-9;});},
  ev(M,i,k,v){const p=M.pl[i];if(k==='th'){M.B.push({i,id:i*1000+v[0],x:v[1],y:v[2],dx:v[3]/100,dy:v[4]/100,t:0});p.tt=M.t;if(Math.abs(v[3])>10)p.dir=v[3]>0?1:-1;if(!M.demo)sfx('leap');}
    else if(k==='ht'){p.hp--;p.st=.4;p.iv=M.t+1.3;const b=M.B.find(o=>o.id===v);if(b)b.hit=1;ptMFx(M,p.x,p.y-10,['#fff','#dbeafe','#93c5fd'],14,70);ptMPop(M,p.x,p.y-30,'퍽!','#fff');if(!M.demo){sfx('hit');if(i===M.me){sfx('hurt');M.shake=.2;}}}},
  tick(M,dt,over){for(const o of M.B){if(o.hit)continue;o.t+=dt;o.x+=o.dx*155*dt;o.y+=o.dy*155*dt;if(o.t>1.15||o.x<6||o.x>314||o.y<38||o.y>180){o.hit=1;ptMFx(M,o.x,o.y-4,['#fff','#cfe2f1'],4,30);continue;}
      for(const w of this.W)if(Math.pow((o.x-w[0])/15,2)+Math.pow((o.y-w[1])/8,2)<1){o.hit=1;ptMFx(M,o.x,o.y-8,['#fff','#cfe2f1'],6,40);break;}if(o.hit||over)continue;
      for(const p of M.pl)if(p.alive&&p.i!==o.i&&M.t>p.iv&&ptMLoc(M,p.i)&&Math.abs(o.x-p.x)<10&&Math.abs(o.y-p.y)<9){ptE(M,p.i,'ht',o.id);if(p.hp<=0)ptE(M,p.i,'die',Math.round(M.t*10)/10);break;}}
    M.B=M.B.filter(o=>!o.hit);},
  own(M,p,dt,I){p.cd=Math.max(0,p.cd-dt);ptWalk(p,dt,I,66,18,46,302,172);const m=Math.hypot(I.mx,I.my);if(m>.2){p.fx=I.mx/m;p.fy=I.my/m;}
    for(const w of this.W){const dx=(p.x-w[0])/19,dy=(p.y-w[1])/11,l=Math.hypot(dx,dy)||.01;if(l<1){p.x=w[0]+dx/l*19;p.y=w[1]+dy/l*11;}}
    if(!I.press||p.cd>0)return;let fx=p.fx,fy=p.fy;if(I.ax!=null){fx=I.ax;fy=I.ay;}else{/* 보는 쪽 가까이에 상대가 있으면 살짝 맞춰 줌 */let b=.55;for(const q of M.pl){if(q===p||!q.alive)continue;const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1;if(l>180)continue;const a=Math.acos(clamp((dx*p.fx+dy*p.fy)/l,-1,1));if(a<b){b=a;fx=dx/l;fy=dy/l;}}}
    p.cd=.7;ptE(M,p.i,'th',[p.n++,Math.round(p.x),Math.round(p.y),Math.round(fx*100),Math.round(fy*100)]);},
  bot(M,p,dt){const b=p.b;b.t=(b.t||0)-dt;if(b.o==null||b.t<=0||!M.pl[b.o].alive){let bs=1e9;for(const q of M.pl)if(q!==p&&q.alive){const s=Math.hypot(q.x-p.x,q.y-p.y)+Math.random()*90;if(s<bs){bs=s;b.o=q.i;}}b.t=1.5+Math.random();b.s=Math.random()<.5?1:-1;b.w=.2+Math.random()*.8;}
    const o=M.pl[b.o==null?p.i:b.o],dx=o.x-p.x,dy=o.y-p.y,l=Math.hypot(dx,dy)||1;let mx=-dy/l*b.s*.7,my=dx/l*b.s*.7;const k=(l-85)/50;mx+=dx/l*clamp(k,-1,1);my+=dy/l*clamp(k,-1,1);
    for(const q of M.B){if(q.i===p.i)continue;const ex=p.x-q.x,ey=p.y-q.y,al=ex*q.dx+ey*q.dy;if(al<0||al>75)continue;const pr=ex*-q.dy+ey*q.dx;if(Math.abs(pr)<15&&M.h(q.id+p.i*7,3)<.62){const g=pr>=0?1:-1;mx+=-q.dy*g*2.4;my+=q.dx*g*2.4;}}
    if(p.x<34)mx+=1;if(p.x>286)mx-=1;if(p.y<56)my+=1;if(p.y>162)my-=1;const m=Math.hypot(mx,my)||1,r={mx:mx/m*.9,my:my/m*.9,press:0};
    if(p.cd<=0&&l<165){b.w-=dt;if(b.w<=0){b.w=.15+Math.random()*.9;const a=Math.atan2(dy,dx)+ptGau()*.13;r.press=1;r.ax=Math.cos(a);r.ay=Math.sin(a);}}return r;},
  val(M,p){return p.alive?1e6+p.hp:p.dt||0;},txt(M,p){return p.alive?'체력 '+p.hp+' 남음':(p.dt||0).toFixed(1)+'초';},tag(M,p){return p.hp;},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.snow,5);ptTrees(c,x-6,x+w+8,26);ptTrees(c,x,x+w+8,35);for(let k=0;k<26;k++)ptRect(c,x+ptH(k,1,7)*w,44+ptH(k,2,7)*130,5,1,'#c3d8e9');},
  draw(M,c){const L=this.W.map(w=>({y:w[1]+3,w}));for(const p of M.pl)if(p.alive)L.push({y:p.y,p});for(const o of M.B)L.push({y:o.y,o});L.sort((a,b)=>a.y-b.y);
    for(const q of L){if(q.w){const [x,y]=q.w;ptEl(c,x,y+2,18,9,'rgba(60,90,120,.35)');ptEl(c,x,y-1,17,9,'#7d9ab3');ptEl(c,x,y-2,16,8,'#b4cde0');ptEl(c,x,y-6,13,8,'#dbe8f3');ptEl(c,x-2,y-9,9,5,'#fff');}
      else if(q.o){const o=q.o,z=9+Math.sin(Math.min(1,o.t/1.15)*3.14)*4;ptEl(c,o.x,o.y,3,1,'rgba(40,60,90,.4)');ptEl(c,o.x,o.y-z,3,3,'#334155');ptEl(c,o.x,o.y-z,2,2,'#fff');}
      else{const p=q.p,iv=M.t<p.iv;ptMS(M,c,p,{al:iv&&Math.floor(M.t*14)%2?.45:1});for(let k=0;k<3;k++)ptPx(c,['.oo.oo.','oxxoxxo','oxxxxxo','.oxxxo.','..oxo..','...o...'],Math.round(p.x-11+k*7),Math.round(p.y+7),{o:'#111',x:k<p.hp?'#ef4444':'#e2e8f0'});
        if(p.i===M.me&&M.t>0)for(let k=0;k<3;k++)ptRect(c,p.x+p.fx*(15+k*5)-1,p.y-6+p.fy*(15+k*5)-1,2,2,'#1e293b');}}},
  hi(M){ptMTagAll(M);}};

/* 12. 루브도 땅따먹기 */
PMG.paint={gv:2,nm:'루브도 땅따먹기',ds:'밟은 칸이 내 색으로 칠해져요. 루브도를 만나면 주변까지 한꺼번에 칠해요. 가장 넓게 칠하면 승리!',ct:'move',pos:1,dur:30,ic:'smeargle',W:20,H:9,S:14,X:20,Y:42,
  init(M){const n=this.W*this.H;M.c=new Int8Array(n).fill(-1);M.wt=new Float32Array(n).fill(-9);M.L=[];M.tk={};for(let k=0;k<9;k++)M.L.push({n:k,t:3+k*2.8,x:this.X+this.S*(2.5+Math.floor(M.h(k,1)*(this.W-4))),y:this.Y+this.S*(1.8+Math.floor(M.h(k,2)*(this.H-3)))});
    M.pl.forEach((p,j)=>{p.x=this.X+this.S*[1.5,18.5,18.5,1.5][j];p.y=this.Y+this.S*[1.7,7.7,1.7,7.7][j];p.on=-1;});},
  at(x,y){const i=Math.floor((x-this.X)/this.S),j=Math.floor((y-3-this.Y)/this.S);return i<0||j<0||i>=this.W||j>=this.H?-1:j*this.W+i;},
  live(M,o){return M.t>o.t+.3&&M.t<o.t+6&&!M.tk[o.n];},
  set(M,q,i){if(M.c[q]!==i){M.c[q]=i;M.wt[q]=M.t;}},
  ev(M,i,k,v){if(k==='sys'){for(let q=0;q<M.c.length;q++)this.set(M,q,v.charCodeAt(q)-49);for(const p of M.pl)if(ptMLoc(M,p.i))p.on=-1;return;}
    if(k==='pt'){this.set(M,v,i);if(!M.demo&&i===M.me)sfx('ui');}
    else if(k==='bk'&&!M.tk[v]){M.tk[v]=1;const o=M.L[v],a=this.at(o.x,o.y),x=a%this.W,y=a/this.W|0;for(let j=-2;j<=2;j++)for(let q=-2;q<=2;q++){if(Math.abs(j)+Math.abs(q)>3)continue;const X=x+q,Y=y+j;if(X>=0&&Y>=0&&X<this.W&&Y<this.H)this.set(M,Y*this.W+X,i);}ptMFx(M,o.x,o.y-8,[PTM[i].c,'#fff',PTM[i].d],30,110);if(!M.demo)sfx('cube');}},
  tick(M,dt,over){for(const p of M.pl)p.sc=0;for(const v of M.c)if(v>=0&&M.pl[v])M.pl[v].sc++;
    if(M.demo||M.syF||!ptHost()||PT.solo)return;M.sy=(M.sy||0)-dt;if(M.sy<=0||over&&M.t>M.fin+.6){M.sy=1;if(over&&M.t>M.fin+.6)M.syF=1;let s='';for(const v of M.c)s+=String.fromCharCode(49+v);M.out.push([0,'sys',s]);}},
  own(M,p,dt,I){ptWalk(p,dt,I,80,this.X+2,this.Y+4,this.X+this.W*this.S-2,this.Y+this.H*this.S+2);const a=this.at(p.x,p.y);if(a>=0&&M.c[a]!==p.i&&(a!==p.on||M.t-M.wt[a]>.35))ptE(M,p.i,'pt',a);p.on=a;for(const o of M.L)if(this.live(M,o)&&Math.hypot(o.x-p.x,o.y-p.y)<13)ptE(M,p.i,'bk',o.n);},
  bot(M,p,dt){const b=p.b;b.t=(b.t||0)-dt;if(!b.g||b.t<=0||Math.hypot(b.g[0]-p.x,b.g[1]-p.y)<5){let bs=1e9;for(let k=0;k<16;k++){const i=Math.floor(Math.random()*this.W),j=Math.floor(Math.random()*this.H),v=M.c[j*this.W+i],x=this.X+(i+.5)*this.S,y=this.Y+(j+.7)*this.S,s=Math.abs(Math.hypot(x-p.x,y-p.y)-34)+(v===p.i?70:v<0?0:-12)+Math.random()*22;if(s<bs){bs=s;b.g=[x,y];}}b.t=1.1;
      for(const o of M.L)if(this.live(M,o)&&Math.hypot(o.x-p.x,o.y-p.y)<120&&Math.random()<.6){b.g=[o.x,o.y];b.t=1.6;}}return ptAim(p,b.g[0],b.g[1],.86);},
  done(){return false;},val(M,p){return p.sc;},txt(M,p){return p.sc+'칸';},tag(M,p){return p.sc;},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-6,x+w+8,30);ptRect(c,this.X-4,this.Y-4,this.W*this.S+8,this.H*this.S+11,'#111');ptRect(c,this.X-3,this.Y-3,this.W*this.S+6,this.H*this.S+9,'#7a5a34');ptRect(c,this.X-3,this.Y-3,this.W*this.S+6,this.H*this.S+6,'#c0965f');},
  /* 색약이어도 구분되게 칸마다 모양을 새김 */
  tile(i){const T=this.tl||(this.tl={});if(T[i])return T[i];const S=this.S,o=document.createElement('canvas');o.width=o.height=S;const c=o.getContext('2d');if(i<0){ptRect(c,0,0,S,S,'#332d48');ptRect(c,0,0,S-1,S-1,'#463e60');}else{ptRect(c,0,0,S,S,PTM[i].d);ptRect(c,0,0,S-1,S-1,PTM[i].c);ptPx(c,[['.kkk.','kkkkk','kkkkk','kkkkk','.kkk.'],['..k..','.kkk.','.kkk.','kkkkk','kkkkk'],['kkkkk','kkkkk','kkkkk','kkkkk','kkkkk'],['..k..','.kkk.','kkkkk','.kkk.','..k..']][i],4,4,{k:PTM[i].d});}return T[i]=o;},
  draw(M,c){const S=this.S;for(let q=0;q<M.c.length;q++){const x=this.X+(q%this.W)*S,y=this.Y+(q/this.W|0)*S;c.drawImage(this.tile(M.c[q]),x,y);if(M.t-M.wt[q]<.1)ptRect(c,x,y,S-1,S-1,'rgba(255,255,255,.6)');}
    const L=M.pl.map(p=>({y:p.y,p}));for(const o of M.L)if(M.t>o.t&&M.t<o.t+6&&!M.tk[o.n])L.push({y:o.y,o});L.sort((a,b)=>a.y-b.y);
    for(const q of L){if(q.p){ptMS(M,c,q.p);continue;}const o=q.o,a=M.t-o.t,z=a<.3?(1-a/.3)*60:Math.abs(Math.sin(M.t*6))*3;ptEl(c,o.x,o.y,8,3,'rgba(10,6,20,.45)');ptRing(c,o.x,o.y,11+Math.sin(M.t*6)*2,5,'#fde047',1);ptSpr(c,PTIM.smeargle,o.x,o.y-z,-1,a>5&&Math.floor(M.t*10)%2?.35:1);}},
  hi(M){ptMTagAll(M);const l=30-M.t;if(l<5.2&&l>0&&M.fin==null)M.T(String(Math.ceil(l)),160,40,3,'#fde047');}};

/* 13. 켄타로스 떼 건너기 */
PMG.road={gv:2,nm:'켄타로스 떼 건너기',ds:'달려오는 켄타로스를 피해 길을 건너세요. 반대편에 닿을 때마다 1점! 부딪치면 처음 자리로 돌아가요.',ct:'move',pos:1,dur:35,ic:'tauros',LY:[73,96,119,142],SP:440,
  init(M){M.V=this.LY.map((y,j)=>{const n=2+Math.floor(M.h(j,4)*2),X=[];for(let k=0;k<n;k++)X.push(k*this.SP/n+M.h(j*9+k,2)*this.SP/n*.45);return {d:(j+Math.floor(M.h(9,9)*2))%2?1:-1,v:86+M.h(j,1)*44,X};});M.pl.forEach((p,j)=>{p.x=160+(j-(M.pl.length-1)/2)*56;p.y=168;p.x0=p.x;p.sd=0;p.dir=1;});},
  tx(M,j,k,t){const L=M.V[j];const s=((L.X[k]+L.v*(t+.009*t*t))%this.SP)-60;return L.d>0?s:320-s;},
  hot(M,x,y,t,m){t=Math.max(0,t);for(let j=0;j<4;j++){if(Math.abs(y-this.LY[j]-5)>10)continue;for(let k=0;k<M.V[j].X.length;k++)if(Math.abs(this.tx(M,j,k,t)-x)<16+(m||0))return true;}return false;},
  ev(M,i,k,v){const p=M.pl[i];if(k==='cr'){p.sc=v;ptMPop(M,p.x,p.y-26,'+1','#fde047');if(!M.demo&&i===M.me)sfx('gem');}else if(k==='ht'){p.st=.8;ptMFx(M,v[0],v[1]-10,['#fff','#fde047','#fb923c'],14,80);if(!M.demo){sfx('hit');if(i===M.me){sfx('hurt');M.shake=.2;}}}},
  own(M,p,dt,I){ptWalk(p,dt,I,64,20,48,300,174);if(p.st>0)return;if(!p.sd&&p.y<=56){p.sd=1;ptE(M,p.i,'cr',p.sc+1);}else if(p.sd&&p.y>=161){p.sd=0;ptE(M,p.i,'cr',p.sc+1);}
    if(this.hot(M,p.x,p.y,M.t)){ptE(M,p.i,'ht',[Math.round(p.x),Math.round(p.y)]);p.y=p.sd?51:168;}},
  bot(M,p,dt){const b=p.b,g=p.sd?1:-1;b.t=(b.t||0)-dt;if(b.t<=0){b.t=.3;b.m=Math.random()<.05+b.r*.06;}const ok=(d,n)=>{for(let s=1;s<=n;s++)if(this.hot(M,p.x,p.y+d*60*s*.08,M.t+s*.08,b.m?-4:5))return false;return true;};const mx=clamp((p.x0-p.x)/20,-1,1)*.3;if(b.m||ok(g,6))return {mx,my:g*.95};if(ok(0,4))return {mx:0,my:0};return {mx:0,my:ok(-g,4)?-g:g};},
  done(){return false;},val(M,p){return p.sc*100+clamp(p.sd?(p.y-51)/117:(168-p.y)/117,0,1)*50;},txt(M,p){return p.sc+'번 건넘';},tag(M,p){return p.sc+'번';},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-6,x+w+8,34);for(const Y of this.LY){ptTex(c,x,Y-8,w,18,PTL.dirt,Y);ptRect(c,x,Y+9,w,1,'#8a6538');for(let k=0;k<w;k+=9)if(ptH(k,Y,3)<.5)ptRect(c,x+k,Y-4+ptH(k,Y,4)*10,3,1,'#a27c49');}},
  draw(M,c){const t=Math.max(0,M.t),L=M.pl.map(p=>({y:p.y,p}));for(let j=0;j<4;j++)for(let k=0;k<M.V[j].X.length;k++){const x=this.tx(M,j,k,t);if(x>-60&&x<380)L.push({y:this.LY[j]+6,x,d:M.V[j].d,s:j*3+k});}L.sort((a,b)=>a.y-b.y);
    for(const q of L){if(q.p){ptMS(M,c,q.p);continue;}const b=Math.round(Math.abs(Math.sin(t*12+q.s))*3);ptEl(c,q.x,q.y,15,3,'rgba(30,16,6,.4)');ptSpr(c,PTIM.tauros,q.x,q.y-b,q.d);for(let k=0;k<3;k++){const f=(t*3+k*.33+q.s*.2)%1;c.globalAlpha=.7*(1-f);ptEl(c,q.x-q.d*(18+f*16),q.y-2-f*4,2+f*3,1+f*2,'#ecd9b0');c.globalAlpha=1;}}
    const me=M.pl[M.me];if(me&&M.fin==null){const y=me.sd?170:44,b=Math.round(Math.sin(M.t*7)*2);ptArrow(c,me.x,y+b,me.sd?2:3,2,'#111');ptArrow(c,me.x,y+b,me.sd?2:3,1,'#fde047');}},
  hi(M){ptMTagAll(M);}};

/* 14. 구름 비행 */
PMG.fly={gv:2,nm:'구름 비행',ds:'누르고 있으면 위로, 떼면 아래로! 먹구름 기둥 사이로 빠져나가세요. 점점 빨라져요.',ct:'hold',pos:1,dur:45,ic:'pidgey',
  init(M){M.O=[];let s=310,n=0,g=100;while(n<70){const h=Math.max(48,82-n*1.5);g=clamp(g+(M.h(n,1)-.5)*96,34+h/2,166-h/2);M.O.push({s,a:g-h/2,b:g+h/2,n});s+=100-Math.min(16,n);n++;}M.pl.forEach((p,j)=>{p.x=64+j*17;p.y=104+(j%2?9:-9);p.dir=1;p.vy=0;p.o0=p.x-64;});},
  sc(t){t=Math.max(0,t);return 72*t+.75*t*t;},
  own(M,p,dt,I){p.vy=clamp(p.vy+(I.hold?-330:300)*dt,-98,104);p.y+=p.vy*dt;if(p.y<36){p.y=36;p.vy=0;}if(p.y>174){p.y=174;p.vy=0;}const S=this.sc(M.t);
    for(const o of M.O){const x=o.s-S;if(x>p.x+16)break;if(x<p.x-16)continue;if(p.y-15<o.a||p.y-3>o.b){ptE(M,p.i,'die',Math.round((M.t-p.o0/(72+1.5*M.t))*10)/10);return;}}},
  bot(M,p){const S=this.sc(M.t),b=p.b,o=M.O.find(q=>q.s-S>p.x-17);if(!o)return {hold:false};if(b.n!==o.n){b.n=o.n;b.e=ptGau()*(4+o.n*.42)*(.75+b.r*.6);}return {hold:p.y+p.vy*.17>(o.a+o.b)/2+9+b.e};},
  bg(M,c,x,y,w,h){for(let j=0;j<h;j++){const k=j/h;ptRect(c,x,y+j,w,1,k<.25?'#5b8fd0':k<.5?'#7caee0':k<.75?'#a0cbee':'#c6e2f7');}},
  pil(){if(this.im)return this.im;const o=document.createElement('canvas');o.width=36;o.height=280;const c=o.getContext('2d');for(const [dx,r,f] of [[0,0,'#120e26'],[0,-1,'#3d3663'],[-3,-5,'#5b5289'],[-5,-9,'#7a70ac']])for(let y=9,k=0;y<272;y+=11,k++)ptEl(c,18+dx+(k%2?2:-2),y+(r<-1?-1:0),15+r,Math.max(2,9+r*.8),f);return this.im=o;},
  draw(M,c){const S=this.sc(M.t),im=this.pil();for(let k=0;k<9;k++){const v=.25+ptH(k,1,4)*.3,x=((ptH(k,2,4)*460-S*v)%460+460)%460-70,y=36+ptH(k,3,4)*130;c.globalAlpha=.75;ptEl(c,x,y,15,5,'#e8f4fd');ptEl(c,x-6,y-4,8,5,'#e8f4fd');ptEl(c,x+6,y-5,9,6,'#e8f4fd');c.globalAlpha=1;}
    for(const o of M.O){const x=Math.round(o.s-S);if(x<-90)continue;if(x>420)break;c.drawImage(im,x-18,Math.round(o.a)-280);c.drawImage(im,x-18,Math.round(o.b));if(Math.floor(M.t*7+o.n*3)%5===0)for(const [y,d] of [[o.a-12,1],[o.b+4,1]])ptPx(c,['..kk','.kk.','kkkk','.kk.','kk..','k...'],x-3,Math.round(y),{k:'#fde047'});}
    for(const p of M.pl){let y=p.y,x=p.x,al=1;if(!p.alive){const k=(M.t-(p.dt||0))/1.1;if(k>1||p.dt==null)continue;x-=k*70;y+=k*k*90;al=1-k*.6;}c.globalAlpha=al;ptEl(c,x,y+2,12,5,'#111');ptEl(c,x,y+2,11,4,PTM[p.i].c);ptEl(c,x-5,y,6,4,'#fff');ptEl(c,x+4,y,7,4,'#fff');ptEl(c,x,y-1,6,3,'#fff');c.globalAlpha=1;ptMS(M,c,p,{ns:1,x,y,al,dir:1});}},
  hi(M){ptMTagAll(M);}};

/* 15. 줄다리기 (팀전) */
PMG.tug={gv:2,nm:'줄다리기',ds:'두 편으로 나눠 줄을 당겨요. 줄어드는 고리가 가운데 고리와 겹치는 순간 누르세요! 딱 맞을수록 세게 당겨요.',ct:'tap',dur:36,ic:'machop',
  init(M){const N=M.pl.length,o=M.pl.map(p=>p.i).sort((a,b)=>M.h(a,1)-M.h(b,1)),A=o.slice(0,N>>1),B=o.slice(N>>1);M.tm=[A,B];M.npc=A.length<B.length?1:0;M.sum=0;M.rp=0;M.win=N>2?20:14;M.nb=0;M.B=[];let t=1.6,n=0;while(t<36){M.B.push(t);t+=Math.max(.56,1-n*.016);n++;}
    M.tm.forEach((L,s)=>L.forEach((i,k)=>{const p=M.pl[i];p.sd=s;p.sl=k;p.dir=s?-1:1;p.y=112;p.g={};p.pt=-9;p.lk=0;p.x=p.x1=160+(s?1:-1)*(50+k*32);}));},
  ev(M,i,k,v){if(k!=='pl')return;const p=M.pl[i];if(v[0]<0||p.g[v[0]]){if(!v[1]&&v[0]<0){p.st=.3;if(i===M.me)sfx('hurt');}return;}p.g[v[0]]=1;p.pt=M.t;if(Math.abs(M.sum)<M.win)M.sum+=(p.sd?1:-1)*v[1];ptMPop(M,p.x,p.y-36,v[1]>2?'완벽!':'좋아!',v[1]>2?'#fde047':'#fff');if(!M.demo&&i===M.me)sfx(v[1]>2?'gem':'dash');},
  tick(M,dt,over){while(M.nb<M.B.length&&M.t>=M.B[M.nb]){const n=M.nb++;if(over)break;if(!M.demo)ptTone(n%4?330:440,.05);if(M.npc&&Math.abs(M.sum)<M.win){const u=M.h(n,7);M.sum-=u<.2?0:u<.62?2:3;M.mt=M.t;}}
    M.rp+=(clamp(M.sum,-M.win,M.win)-M.rp)*Math.min(1,dt*6);const lose=Math.abs(M.sum)>=M.win?(M.sum>0?0:1):-1;for(const p of M.pl){let x=p.x1+M.rp*31/M.win;if(lose===p.sd)x+=(p.sd?-1:1)*8;p.x=x;p.y=112;}M.lose=lose;},
  own(M,p,dt,I){if(!I.press||M.t<p.lk)return;let n=-1,d=9;for(let k=Math.max(0,M.nb-2);k<Math.min(M.B.length,M.nb+2);k++){const e=Math.abs(M.B[k]-M.t);if(!p.g[k]&&e<d){d=e;n=k;}}if(d<.075)ptE(M,p.i,'pl',[n,3]);else if(d<.16)ptE(M,p.i,'pl',[n,2]);else{p.lk=M.t+.3;ptE(M,p.i,'pl',[-1,0]);}},
  bot(M,p){const b=p.b,n=b.n==null?0:b.n;if(n>=M.B.length)return null;if(b.o==null){const u=Math.random();b.o=u<.4?(Math.random()-.5)*.12:u<.78?(Math.random()<.5?-1:1)*(.09+Math.random()*.05):9;}if(b.o>1){if(M.t>M.B[n]+.2){b.n=n+1;b.o=null;}return null;}if(M.t>=M.B[n]+b.o){b.n=n+1;b.o=null;return {press:1};}return null;},
  done(M){return Math.abs(M.sum)>=M.win||M.nb>=M.B.length;},val(M,p){const s=M.sum*(p.sd?1:-1);return s>0?1:s<0?-1:0;},txt(M,p){const s=M.sum*(p.sd?1:-1);return s>0?'승리':s<0?'패배':'무승부';},tag(M,p){return p.sd?'오른편':'왼편';},
  bg(M,c,x,y,w,h){for(let j=0;j<64-y;j++)ptRect(c,x,y+j,w,1,j<(64-y)*.5?'#7cc7f2':'#a7dbf7');ptEl(c,60,72,110,16,'#7fb877');ptEl(c,270,72,120,20,'#8cc282');ptGrass(c,x,66,w,h);ptTrees(c,x-6,x+w+8,74);ptTex(c,12,92,296,30,PTL.dirt,7);ptRect(c,12,121,296,1,'#8a6538');ptEl(c,160,113,17,7,'#4a3018');ptEl(c,160,113,15,5,'#6b4a26');ptEl(c,158,112,8,2,'#8a6538');for(const X of [160-31,160+31])for(let k=0;k<7;k++)ptRect(c,X-1,93+k*4,2,3,'#fff');},
  draw(M,c){const o=M.rp*31/M.win,x0=160-50-34*1.6+o,x1=160+50+34*1.6+o,q=M.nb&&M.t-M.B[M.nb-1]<.12?1:0;ptRect(c,x0,101-q,x1-x0,4,'#3b2a10');ptRect(c,x0,102-q,x1-x0,2,'#d6b06a');for(let x=x0;x<x1;x+=5)ptRect(c,x,102-q,2,1,'#8a6538');
    if(M.npc){const y=112,x=160-50-(M.tm[0].length)*32+o,k=M.t-(M.mt||-9)<.18?3:0;ptEl(c,x,y+1,8,3,'rgba(10,6,20,.35)');ptSpr(c,PTIM.machop,x-k,y,1);}
    for(const p of M.pl){const k=M.t-p.pt<.18?4:0,x=p.x+(p.sd?1:-1)*k;ptMS(M,c,p,{x,y:p.y+(M.lose===p.sd?3:0)});p.lx=x;}
    const X=160+o;ptRect(c,X-1,96,3,16,'#111');ptPx(c,['kkkkkkkk','kyyyyyyk','kyyyyyyk','kyyyyyk.','kkkkkk..'],Math.round(X),92,{k:'#111',y:'#facc15'});
    /* 박자 고리 */ptEl(c,160,152,26,20,'rgba(12,8,30,.72)');ptRing(c,160,152,11,11,'#111',4);ptRing(c,160,152,10,10,q?'#fde047':'#fff',2);for(let k=M.nb;k<Math.min(M.B.length,M.nb+2);k++){const d=M.B[k]-M.t;if(d>1||d<0)continue;const r=10+d*30;c.globalAlpha=clamp(1.2-d,0,1);ptRing(c,160,152,r,r,'#67e8f9',2);c.globalAlpha=1;}if(q)ptEl(c,160,152,6,6,'#fde047');},
  hi(M){ptMTagAll(M);const me=M.pl[M.me];if(me&&M.t<1.4)M.T((me.sd?'오른편':'왼편')+'이에요!',160,60,2,'#67e8f9');if(M.npc)M.T('알통몬',160-50-M.tm[0].length*32+M.rp*31/M.win,86,1,'#e2e8f0');if(M.lose>=0)M.T((M.lose?'왼편':'오른편')+' 승리!',160,60,3,'#fde047');}};

/* 16. 꼬마돌 컬링 */
PMG.curl={gv:2,nm:'꼬마돌 컬링',ds:'누르고 있으면 힘이 차오르고, 떼면 꼬마돌이 미끄러져요. 과녁 한가운데에 멈출수록 높은 점수! 세 번 던져요.',ct:'hold',dur:26,not:1,ic:'geodude',R:8.4,
  init(M){M.X=[0,1,2].map(r=>[150,206,262][(r+Math.floor(M.h(5,5)*3))%3]+Math.round((M.h(r,1)-.5)*34));const N=M.pl.length;M.pl.forEach((p,j)=>{p.x=36;p.y=(N>3?64:N>2?72:84)+j*(N>3?31:N>2?38:52);p.dir=1;p.s=[];p.hd=0;p.pw=0;p.ld=[];p.r0=-1;});},
  at(M){const t=Math.max(0,M.t),r=Math.min(2,Math.floor(t/this.R));return {r,t:t-r*this.R};},
  px(M,s,t){const u=clamp((t-s.t)/1.9,0,1);return 56+s.w*236*(1-Math.pow(1-u,2.2));},
  ev(M,i,k,v){if(k!=='sh')return;const p=M.pl[i];if(p.s[v[0]])return;const w=v[1]/1000;p.s[v[0]]={t:M.t,w,p:w<0?0:Math.max(0,Math.round(100-Math.abs(56+w*236-M.X[v[0]])*1.7))};if(w>=0&&!M.demo)sfx(i===M.me?'dash':'leap');},
  tick(M,dt,over){const a=this.at(M);for(const p of M.pl){if(p.r0!==a.r){p.r0=a.r;p.hd=0;p.pw=0;p.rdy=0;}p.s.forEach((s,r)=>{if(!s||p.ld[r]||M.t<s.t+1.95)return;p.ld[r]=1;p.sc+=s.p;if(s.w>=0){ptMPop(M,56+s.w*236,p.y-20,s.p+'점',s.p>=80?'#fde047':'#fff');if(!M.demo&&p.i===M.me)sfx(s.p>=80?'win':s.p>=40?'gem':'lose');}});
      if(a.t>5.3&&!p.s[a.r]&&ptMLoc(M,p.i))ptE(M,p.i,'sh',[a.r,p.hd>0?Math.round(p.pw*1000):-1]);}},
  own(M,p,dt,I){const a=this.at(M);if(p.s[a.r]||a.t<.5)return;if(!I.hold){if(p.hd>0){ptE(M,p.i,'sh',[a.r,Math.round(p.pw*1000)]);return;}p.rdy=1;return;}if(!p.rdy)return;p.hd+=dt;const u=(p.hd/1.25)%2;p.pw=u<1?u:2-u;},
  bot(M,p){const a=this.at(M),b=p.b;if(b.q!==a.r){b.q=a.r;b.w=.9+Math.random()*1.8;b.g=clamp((M.X[a.r]-56)/236+ptGau()*.06,.08,.98);}if(a.t<b.w)return {hold:false};return {hold:p.pw<b.g};},
  done(M){return M.pl.every(p=>p.ld[2]);},val(M,p){return p.sc;},txt(M,p){return p.sc+'점';},tag(M,p){return p.sc+'점';},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.snow,3);ptTrees(c,x-6,x+w+8,30);for(const p of M.pl){const Y=p.y;ptRect(c,24,Y-9,284,20,'#6fa4c4');ptTex(c,24,Y-8,284,17,PTL.ice,p.i+3);ptRect(c,24,Y-8,284,1,'#fff');}},
  draw(M,c){const a=this.at(M),X=M.X[a.r];for(const p of M.pl){const Y=p.y;ptEl(c,X,Y,18,8,'#1d4ed8');ptEl(c,X,Y,13,6,'#fff');ptEl(c,X,Y,8,4,'#111');ptEl(c,X,Y,3,1,'#fde047');
      const s=p.s[a.r];ptMS(M,c,p,{y:Y+3});if(!s||s.w<0){const k=p.i===M.me||M.demo?p.pw:0;ptEl(c,56,Y+3,8,2,'rgba(20,40,60,.35)');ptSpr(c,PTIM.geodude,56-k*5,Y+3,1);}else{const x=this.px(M,s,M.t),v=M.t<s.t+1.9;ptEl(c,x,Y+3,8,2,'rgba(20,40,60,.35)');ptSpr(c,PTIM.geodude,x,Y+3,1);if(v)for(let k=1;k<4;k++)ptRect(c,x-12-k*6,Y-2+k%2*4,4,1,'#fff');}
      if(!s&&(p.i===M.me||M.demo)){ptRect(c,74,Y-8,64,9,'#111');ptRect(c,75,Y-7,62,7,'#2a2140');ptRect(c,75,Y-7,62*p.pw,7,p.pw>.66?'#fb923c':p.pw>.33?'#facc15':'#4ade80');for(let k=1;k<4;k++)ptRect(c,75+k*15.5,Y-7,1,7,'#111');}}},
  hi(M){const a=this.at(M);if(M.t>=.8)M.T(`${a.r+1} / 3`,160,34,2,'#fde047');for(const p of M.pl){p.lx=p.x;p.ly=p.y+3;const s=p.s[a.r];if(s&&s.w<0)M.T('못 던짐',80,p.y+4,1,'#fca5a5');}ptMTagAll(M);const me=M.pl[M.me];if(me&&!me.s[a.r]&&a.t>.8&&!me.hd&&Math.floor(M.t*4)%2)M.T('꾹 눌렀다 떼세요',150,me.y+14,1,'#fff');}};

/* 17. 디그다 잡기 */
PMG.mole={gv:2,nm:'디그다 잡기',ds:'튀어나온 디그다를 톡! 디그다 1점, 닥트리오 3점. 찌리리공을 누르면 2점을 잃어요.',ct:'pick',nk:9,how:['클릭 또는 숫자키 1~9 (키패드 배치)','튀어나온 디그다를 터치'],dur:30,ic:'diglett',HX:[96,160,224],HY:[78,120,162],
  init(M){M.L=[];const bz=new Array(9).fill(0);let t=.6,n=0;while(t<28.6){let h=Math.floor(M.h(n,1)*9);for(let k=0;k<9&&bz[h]>t;k++)h=(h+1)%9;const u=M.h(n,2),k=u<.12?'dugtrio':u<.32?'voltorb':'diglett',d=Math.max(.85,1.35-t*.018)*(k==='dugtrio'?.85:1);if(bz[h]<=t){M.L.push({n,t,h,k,d});bz[h]=t+d+.25;}n++;t+=Math.max(.42,.86-t*.018)*(.7+M.h(n,3)*.6);}
    M.pl.forEach((p,j)=>{p.x=[34,286,34,286][j];p.y=[100,100,156,156][j];p.dir=p.x<160?1:-1;p.ht={};p.lk=0;p.sm=0;p.jt=-9;});},
  ev(M,i,k,v){if(k!=='wk')return;const p=M.pl[i],o=M.L[v[0]];if(!o||p.ht[o.n])return;p.ht[o.n]=M.t;p.jt=M.t;const s=o.k==='voltorb'?-2:o.k==='dugtrio'?3:1,x=this.HX[o.h%3],y=this.HY[o.h/3|0];p.sc=Math.max(0,p.sc+s);p.sm+=v[1];ptMPop(M,x+[-20,20,-20,20][i],y-[26,26,14,14][i],PTM[i].s+(s>0?'+':'')+s,PTM[i].c);
    if(s<0){p.st=.7;p.lk=M.t+.7;ptMFx(M,x,y-8,['#fde047','#dc2626','#fff'],18,90);}else if(i===M.me||M.demo)ptMFx(M,x,y-12,['#fff','#fde047'],8,60);if(!M.demo&&i===M.me){sfx(s<0?'boom':s>1?'cube':'hit');if(s<0)M.shake=.25;}},
  own(M,p,dt,I){let h=-1;if(I.num){h=(2-((I.num-1)/3|0))*3+(I.num-1)%3;}else if(I.tap)for(let k=0;k<9;k++)if(Math.abs(I.tap.x-this.HX[k%3])<30&&I.tap.y>this.HY[k/3|0]-32&&I.tap.y<=this.HY[k/3|0]+10)h=k;if(h<0||M.t<p.lk)return;
    const o=M.L.find(q=>q.h===h&&M.t>=q.t&&M.t<q.t+q.d&&!p.ht[q.n]);if(o)ptE(M,p.i,'wk',[o.n,Math.round((M.t-o.t)*1000)]);else{p.lk=M.t+.28;if(p.i===M.me)sfx('ui');}},
  bot(M,p){const b=p.b;b.m=b.m||{};for(const o of M.L){if(M.t<o.t)break;if(M.t>o.t+o.d||p.ht[o.n])continue;if(b.m[o.n]==null)b.m[o.n]=Math.random()<(o.k==='voltorb'?.07:.8)?.42+b.r*.12+Math.random()*.55:9;if(M.t-o.t>b.m[o.n])return {num:(2-(o.h/3|0))*3+o.h%3+1};}return null;},
  done(){return false;},val(M,p){return p.sc*1e6-p.sm;},txt(M,p){return p.sc+'점';},tag(M,p){return p.sc+'점';},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-6,x+w+8,32);ptRect(c,60,42,200,136,'#6b4a26');ptTex(c,62,44,196,132,PTL.dirt,9);},
  draw(M,c){for(let h=0;h<9;h++){const x=this.HX[h%3],y=this.HY[h/3|0];ptEl(c,x,y,20,7,'#6b4a26');ptEl(c,x,y,18,6,'#2a1808');const o=M.L.find(q=>q.h===h&&M.t>=q.t&&M.t<q.t+q.d+.12);if(o){const a=M.t-o.t,me=M.pl[M.me],hit=me?me.ht[o.n]:Math.max(0,...M.pl.map(p=>p.ht[o.n]||0)),up=hit?Math.max(0,1-(M.t-hit)/.16):Math.min(1,a/.1,Math.max(0,(o.d+.12-a)/.12)),im=PTIM[o.k];
        if(up>0){c.save();c.beginPath();c.rect(x-26,y-60,52,63);c.clip();ptSpr(c,im,x,y+3+Math.round((1-up)*(im.height+4)),-1,1,hit?1.15:1,hit?.7:1);c.restore();}}
      for(let k=-18;k<=18;k+=2){const Y=Math.sqrt(Math.max(0,1-k*k/361))*6;ptRect(c,x+k,y+Y-1,2,3,ptH(k,h,3)<.5?'#a27c49':'#8a6538');}}
    for(const p of M.pl){const k=(M.t-p.jt)/.25;ptMS(M,c,p,{z:k>=0&&k<1?Math.sin(k*3.14)*8:0});}},
  hi(M){if(!(('ontouchstart' in window)||navigator.maxTouchPoints>0))for(let h=0;h<9;h++)M.T(String((2-(h/3|0))*3+h%3+1),this.HX[h%3]-25,this.HY[h/3|0]+7,1,'#fff4d6');ptMTagAll(M);}};

/* 18. 따라 춤춰요 */
PMG.dance={gv:2,nm:'따라 춤춰요',ds:'푸린이 추는 춤의 순서를 외웠다가 똑같이 따라 하세요. 틀리면 그 판은 끝! 점점 길어져요.',ct:'pick',dk:1,how:['방향키 또는 클릭','화살표를 터치'],dur:41,not:1,ic:'jigglypuff',N:[3,4,5,6],
  init(M){let t=0;M.R=this.N.map((n,r)=>{const q=[];for(let k=0;k<n;k++){let d=1+Math.floor(M.h(r*20+k,1)*4);if(k>1&&q[k-1]===d&&q[k-2]===d)d=d%4+1;q.push(d);}const o={t,q,s:1.1+n*.56,i:0,e:0};o.i=o.s+.3+n*.62+1.7;o.e=o.i+1.5;t+=o.e;return o;});M.end=t;M.pl.forEach((p,j)=>{p.x=[92,228,44,276][j];p.y=122;p.dir=p.x<160?1:-1;p.d=M.R.map(()=>({n:0,x:0}));p.sm=0;p.mt=-9;p.md=0;});},
  at(M){const t=Math.max(0,M.t);let r=0;while(r<M.R.length-1&&t>=M.R[r+1].t)r++;const o=M.R[r],u=t-o.t,k=Math.floor((u-1.1)/.56);return {r,o,t:u,s:u<1.1?0:u<o.s+.3?1:u<o.i?2:3,k,f:(u-1.1)/.56-k};},
  ev(M,i,k,v){if(k!=='st')return;const p=M.pl[i],d=p.d[v[0]],q=M.R[v[0]];if(!d||d.x||d.n>=q.q.length)return;p.mt=M.t;p.md=v[2];if(v[1]){d.n++;p.sc++;if(d.n>=q.q.length){p.sm-=v[3];ptMFx(M,p.x,p.y-20,['#fde047','#fff','#f9a8d4'],14,70);if(!M.demo&&i===M.me)sfx('win');}if(!M.demo&&i===M.me)ptTone([392,494,587,784][v[2]-1]);}else{d.x=1;p.st=.6;if(!M.demo&&i===M.me)sfx('lose');}},
  tick(M){const a=this.at(M),id=a.r*100+(a.s===1?a.k:50+a.s);if(M.s0!==id){M.s0=id;if(!M.demo&&M.t>0){if(a.s===1&&a.k<a.o.q.length)ptTone([392,494,587,784][a.o.q[a.k]-1],.22);if(a.s===2)sfx('ready');}}},
  own(M,p,dt,I){const a=this.at(M);if(a.s!==2)return;const d=p.d[a.r];if(d.x||d.n>=a.o.q.length)return;let c=I.num||0;if(!c&&I.tap)for(let k=0;k<4;k++)if(Math.abs(I.tap.x-64-k*64)<31&&I.tap.y>134)c=k+1;if(c)ptE(M,p.i,'st',[a.r,c===a.o.q[d.n]?1:0,c,Math.round((a.t-a.o.s-.3)*100)/100]);},
  bot(M,p,dt){const a=this.at(M),b=p.b;if(a.s!==2)return null;const d=p.d[a.r],id=a.r*10+d.n;if(b.q!==id){b.q=id;b.w=M.t+(d.n?.24:.5)+Math.random()*.34;b.x=Math.random()<.02+a.o.q.length*.013+d.n*.012;}if(M.t<b.w)return null;const g=a.o.q[d.n];return {num:b.x?g%4+1:g};},
  done(M){return M.t>M.end;},val(M,p){return p.sc*1e3+p.sm;},txt(M,p){return `${p.sc} / 18 동작`;},tag(M,p){return p.sc;},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.night,6);for(let k=0;k<50;k++)ptRect(c,x+ptH(k,1,5)*w,y+ptH(k,2,5)*80,1,1,'#c7d2fe');for(const [a,b] of [[-10,1],[330,-1]])for(let j=0;j<h;j++)ptRect(c,b>0?x:a-6-Math.round(Math.sin(j/9)*3),y+j,b>0?26-x+Math.round(Math.sin(j/9)*3):x+w-a+20,1,j%14<7?'#9d174d':'#831843');ptRect(c,x,96,w,h,'#3b2410');for(let k=0;k<w;k+=24)ptRect(c,x+k,96,23,h,k/24%2?'#8a5a2e':'#9b6a38');ptRect(c,x,96,w,2,'#d9a867');ptEl(c,160,118,46,9,'#c98f4e');ptRect(c,x,132,w,h,'#1a1030');ptRect(c,x,132,w,2,'#6b4a26');},
  draw(M,c){const a=this.at(M),q=a.o.q,on=a.s===1&&a.k>=0&&a.k<q.length&&a.f<.72?q[a.k]:0;ptRect(c,104,28,112,48,'#111');ptRect(c,106,30,108,44,'#fde047');ptRect(c,108,32,104,40,'#171130');if(on)ptArrow(c,160,50,on,4,['#67e8f9','#fdba74','#f1f5f9','#f9a8d4'][on-1]);
    for(let k=0;k<q.length;k++){const X=160+(k-(q.length-1)/2)*12;ptRect(c,X-3,66,6,4,a.s===1&&k<=a.k?'#fde047':'#4b4470');}
    if(a.s===3)q.forEach((d,k)=>{const X=160+(k-(q.length-1)/2)*16;ptArrow(c,X,50,d,2,'#fde047');});
    const J=on||0;ptEl(c,160,117,10,3,'rgba(20,8,20,.4)');ptSpr(c,PTIM.jigglypuff,160+(J===1?-6:J===4?6:0),117-(J===3?8:0),J===4?1:-1,1,1,J===2?.72:1);
    for(const p of M.pl){const k=M.t-p.mt<.22?p.md:0;ptMS(M,c,p,{x:p.x+(k===1?-4:k===4?4:0),z:k===3?6:0,y:p.y+(k===2?3:0)});if(a.s>=2){const d=p.d[a.r];for(let z=0;z<q.length;z++)ptRect(c,p.x+(z-(q.length-1)/2)*5-2,p.y+5,4,3,z<d.n?'#4ade80':z===d.n&&d.x?'#dc2626':'#4b4470');}}
    const me=M.pl[M.me],mk=me&&M.t-me.mt<.18?me.md:0;for(let k=0;k<4;k++){const X=64+k*64,L=mk===k+1||on===k+1,ac=a.s===2;ptRect(c,X-30,138,60,38,'#111');ptRect(c,X-28,140+(L?2:0),56,32,L?'#fde047':ac?'#fff4d6':'#6b6284');if(!L)ptRect(c,X-28,170,56,4,ac?'#d6c49a':'#4b4470');ptArrow(c,X,156+(L?2:0),k+1,3,ac||L?'#3b2a1a':'#2a2140');}},
  hi(M){const a=this.at(M),me=M.pl[M.me];if(a.s===0)M.T(`${a.r+1}번째 춤`,160,56,2,'#fde047');if(a.s===2){const d=me&&me.d[a.r];M.T(d&&d.x?'틀렸어요':d&&d.n>=a.o.q.length?'성공!':'따라 하세요!',160,52,2,d&&d.x?'#fca5a5':'#fde047');M.T(String(Math.max(0,Math.ceil(a.o.i-a.t))),160,64,1,'#fff');}ptMTagAll(M);}};

/* 19. 마음속 시계 */
PMG.clock={gv:2,nm:'마음속 시계',ds:'시계가 곧 가려져요. 정해진 시간이 됐다고 생각하면 누르세요! 가장 가까운 사람이 승리. 두 번 해요.',ct:'tap',dur:28,not:1,ic:'hoothoot',
  init(M){let t=0;M.R=[4+Math.floor(M.h(1,1)*3),7+Math.floor(M.h(2,1)*3)].map(g=>{const o={t,g,z:1.6,e:1.6+g+2.6};o.x=o.e+2.6;t+=o.x;return o;});M.end=t;M.pl.forEach((p,j)=>{p.x=[86,234,34,286][j];p.y=164;p.dir=p.x<160?1:-1;p.r=[];p.sm=0;});},
  at(M){const t=Math.max(0,M.t),r=t>=M.R[1].t?1:0,o=M.R[r],u=t-o.t;return {r,o,t:u,c:u-o.z,s:u<o.z?0:u<o.e?1:2};},
  ev(M,i,k,v){if(k!=='sp')return;const p=M.pl[i];if(p.r[v[0]]!=null)return;p.r[v[0]]=v[1];p.sm+=v[1]<0?3:Math.min(3,Math.abs(v[1]/1000-M.R[v[0]].g));if(!M.demo&&i===M.me&&v[1]>=0)sfx('shield');},
  tick(M){const a=this.at(M),id=a.r*4+a.s;if(M.s0!==id){M.s0=id;if(!M.demo&&M.t>0){if(a.s===0)sfx('found');if(a.s===1)sfx('go');if(a.s===2)sfx('ready');}}if(a.s===2)for(const p of M.pl)if(p.r[a.r]==null&&ptMLoc(M,p.i))ptE(M,p.i,'sp',[a.r,-1]);},
  own(M,p,dt,I){const a=this.at(M);if(I.press&&a.s===1&&a.c>.6&&p.r[a.r]==null)ptE(M,p.i,'sp',[a.r,Math.round(a.c*1000)]);},
  bot(M,p){const a=this.at(M),b=p.b;if(a.s!==1)return null;if(b.q!==a.r){b.q=a.r;b.v=a.o.g*(1+ptGau()*.085)+ptGau()*.1;}return {press:a.c>=b.v?1:0};},
  done(M){return M.t>M.end;},val(M,p){return -Math.round(p.sm*1000);},txt(M,p){return '오차 '+p.sm.toFixed(2)+'초';},tag(){return '';},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.night,12);for(let k=0;k<70;k++)ptRect(c,x+ptH(k,1,8)*w,y+ptH(k,2,8)*110,1,1,ptH(k,3,8)<.3?'#fde68a':'#c7d2fe');ptGrass(c,x,132,w,h);ptTrees(c,x-6,x+w+8,138);c.globalAlpha=.5;ptRect(c,x,y,w,h,'#0c0826');c.globalAlpha=1;ptEl(c,284,44,13,13,'#fef3c7');ptEl(c,289,40,11,11,'#171140');},
  draw(M,c){const a=this.at(M),X=160,Y=80;ptEl(c,X,Y,37,37,'#111');ptEl(c,X,Y,35,35,'#b45309');ptEl(c,X,Y,33,33,'#f59e0b');ptEl(c,X,Y,29,29,'#111');ptEl(c,X,Y,28,28,'#fff8e7');for(let k=0;k<12;k++){const q=k*Math.PI/6;ptRect(c,X+Math.sin(q)*25-1,Y-Math.cos(q)*25-1,k%3?2:3,k%3?2:3,'#3b2a1a');}
    const hide=a.s===1&&a.c>1.6;if(!hide){const v=a.s===2?a.o.g:Math.max(0,a.c),q=v*Math.PI/6;for(let k=0;k<22;k++)ptRect(c,X+Math.sin(q)*k-1,Y-Math.cos(q)*k-1,2,2,'#dc2626');ptEl(c,X,Y,3,3,'#111');}else{ptEl(c,X,Y,28,28,'#2a2352');ptEl(c,X,Y,26,26,'#3a3170');}
    ptSpr(c,PTIM.hoothoot,X,Y-34,-1);for(const p of M.pl)ptMS(M,c,p,{y:p.y-(p.i===M.me&&p.r[a.r]>0&&a.s===1?3:0)});},
  hi(M){const a=this.at(M),me=M.pl[M.me];if(a.s===0)M.T(`${a.o.g}초에 멈추세요!`,160,137,3,'#fde047');else M.T(`목표 ${a.o.g}초`,160,135,2,'#fde047');M.T(`${a.r+1} / 2`,236,60,1,'#c4b5fd');if(a.s===1){if(a.c<1.6)M.T(a.c.toFixed(1),160,100,2,'#3b2a1a',null,'#fff8e7');else M.T('?',160,94,5,'#fde047');}
    if(a.s===2){const b=Math.min(...M.pl.map(p=>p.r[a.r]<0||p.r[a.r]==null?9:Math.abs(p.r[a.r]/1000-a.o.g)));for(const p of M.pl){const v=p.r[a.r];if(v==null)continue;M.T(v<0?'안 누름':(v/1000).toFixed(2)+'초',p.x,p.y-(p.ih||22)-13,v>=0&&Math.abs(v/1000-a.o.g)===b?2:1,v<0?'#fca5a5':Math.abs(v/1000-a.o.g)===b?'#fde047':'#fff');}}
    else if(me&&me.r[a.r]!=null)M.T('멈췄어요!',me.x,me.y-(me.ih||22)-14,1,'#fde047');for(const p of M.pl){p.lx=p.x;p.ly=p.y;}ptMTagAll(M);}};

/* 20. 저 포켓몬은 누구? */
PMG.who={gv:2,nm:'저 포켓몬은 누구?',ds:'그림자만 보고 포켓몬 이름을 맞혀 보세요. 네 문제, 점수가 같으면 빨리 맞힌 사람이 이겨요!',ct:'pick',dur:30,not:1,ic:'ditto',R:7.3,
  pool(){return this.pl||(this.pl=CH.filter(c=>!/[\/ ]/.test(c.nm)&&!/^(steve|megacharx)$/.test(c.k)));},
  init(M){const P=this.pool(),u=[];M.Q=[0,1,2,3].map(r=>{const c=[];for(let k=0;c.length<4;k++){const q=P[Math.floor(M.h(r*50+k,1)*P.length)];if(!c.includes(q)&&!u.includes(q))c.push(q);}const ok=Math.floor(M.h(r,2)*4);u.push(c[ok]);return {c,ok};});M.pl.forEach((p,j)=>{p.x=[72,248,36,284][j];p.y=104;p.dir=p.x<160?1:-1;p.a=[];p.sm=0;});},
  at(M){const t=Math.max(0,M.t),r=Math.min(3,Math.floor(t/this.R)),u=t-r*this.R;return {r,q:M.Q[r],t:u,s:u<.8?0:u<5.5?1:2};},
  ev(M,i,k,v){if(k!=='an')return;const p=M.pl[i];if(p.a[v[0]]!=null)return;p.a[v[0]]=v[1];const ok=v[1]===M.Q[v[0]].ok;if(ok)p.sc++;p.sm+=ok?v[2]:5;if(!M.demo&&i===M.me)sfx('count');},
  tick(M){const a=this.at(M),id=a.r*4+a.s;if(M.s0!==id){M.s0=id;if(!M.demo&&M.t>0){if(a.s===0)sfx('found');if(a.s===2){const me=M.pl[M.me];sfx(me&&me.a[a.r]===a.q.ok?'win':'lose');}}}},
  own(M,p,dt,I){const a=this.at(M);if(a.s!==1||p.a[a.r]!=null)return;let c=I.num||0;if(!c&&I.tap)for(let k=0;k<4;k++)if(Math.abs(I.tap.x-(k%2?232:88))<69&&Math.abs(I.tap.y-(k>1?162:133))<14)c=k+1;if(c)ptE(M,p.i,'an',[a.r,c-1,Math.round((a.t-.8)*100)/100]);},
  bot(M,p){const a=this.at(M),b=p.b;if(a.s!==1)return null;if(b.q!==a.r){b.q=a.r;b.w=1.9+Math.random()*2.4;b.c=Math.random()<.6?a.q.ok+1:1+Math.floor(Math.random()*4);}return {num:a.t>b.w?b.c:0};},
  done(M){return M.t>this.R*4;},val(M,p){return p.sc*100-p.sm;},txt(M,p){return p.sc+'문제 정답';},tag(M,p){return p.sc+'점';},
  sil(k){const S=this.sl||(this.sl={});if(S[k])return S[k];const im=ptNat(k,0);if(!im)return null;const o=document.createElement('canvas');o.width=im.width;o.height=im.height;const c=o.getContext('2d');c.drawImage(im,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#0b1a3a';c.fillRect(0,0,o.width,o.height);o.rf=im.rf;return S[k]=o;},
  bg(M,c,x,y,w,h){ptRect(c,x,y,w,h,'#1e3a8a');for(let k=0;k<24;k++){const a=k/24*6.283;if(k%2)continue;for(let r=30;r<330;r+=2){const X=160+Math.cos(a)*r,Y=74+Math.sin(a)*r,s=2+r*.13;ptRect(c,X-s/2,Y-s/2,s,s,'#2563eb');}}ptEl(c,160,74,64,40,'#93c5fd');ptEl(c,160,74,60,37,'#dbeafe');ptRect(c,x,114,w,h,'#172554');ptRect(c,x,114,w,2,'#facc15');},
  draw(M,c){const a=this.at(M),k=a.q.c[a.q.ok].k,im=a.s===2?ptNat(k,0):this.sil(k);if(im&&a.s){const z=Math.min(2,70/im.height,100/im.width),h=im.height*z,y=Math.round(76+h/2),v=a.s===2?1:clamp((a.t-.8)/2.4,.12,1);c.save();c.beginPath();c.rect(90,y-Math.ceil(h*v),140,Math.ceil(h*v)+1);c.clip();ptSpr(c,im,160,y,-1,1,z,z);c.restore();if(a.s===1&&v<1)ptRect(c,110,y-Math.ceil(h*v)-1,100,1,'#facc15');}
    for(const p of M.pl){const w=p.a[a.r];ptMS(M,c,p,{z:a.s===2&&w===a.q.ok?Math.abs(Math.sin(M.t*8))*6:0});if(a.s===1&&w!=null){ptRect(c,p.x-5,p.y+3,10,5,'#111');ptRect(c,p.x-4,p.y+4,8,3,'#fde047');}}
    const me=M.pl[M.me];for(let j=0;j<4;j++){const X=j%2?232:88,Y=j>1?162:133,ok=a.s===2&&j===a.q.ok,mine=me&&me.a[a.r]===j;ptRect(c,X-68,Y-13,136,26,'#111');ptRect(c,X-66,Y-11,132,22,ok?'#facc15':mine?'#93c5fd':a.s?'#fff4d6':'#64748b');ptRect(c,X-66,Y+8,132,3,ok?'#b45309':mine?'#3b82f6':a.s?'#d6c49a':'#475569');}},
  hi(M){const a=this.at(M);if(a.s===0){M.T(`문제 ${a.r+1}`,160,82,3,'#fde047');}else a.q.c.forEach((q,j)=>{const X=j%2?232:88,Y=j>1?162:133,ok=a.s===2&&j===a.q.ok,L=ok?'#78350f':'#3b2a1a',B=ok?'#fde68a':'#fff4d6';M.T(q.nm,X,Y+4,1.5,L,null,B);M.T(String(j+1),X-59,Y+3,1,'#8a6538',null,B);});
    if(a.s===1)M.T(String(Math.ceil(5.5-a.t)),160,34,2,'#fde047');if(a.s===2){for(const p of M.pl){const w=p.a[a.r];M.T(w===a.q.ok?'정답!':w==null?'시간 끝':'땡',p.x,p.y-(p.ih||22)-14,1,w===a.q.ok?'#fde047':'#fca5a5');}M.T(a.q.c[a.q.ok].nm+'!',160,34,2,'#fde047');}for(const p of M.pl){p.lx=p.x;p.ly=p.y;}ptMTagAll(M);}};
