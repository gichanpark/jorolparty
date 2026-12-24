/* =====================================================================
   조롤 파티 · 미니게임 1~10  (무대 320x180 저해상도 도트)
   장애물 일정은 시드로 모두 같게, 각자 자기 캐릭터만 계산해서 보냄. AI 는 방장이 계산.
   ===================================================================== */
const PMG={};
const PIN={mv:null,hold:0,press:0,k:{},tap:null};
/* ---------- 입력 ---------- */
function ptInput(){
  const cv=PTCV,xy=ev=>{const p=pt(ev);return p;};
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',ev=>{if(!PT.M||PT.st.ph!=='mg')return;ev.preventDefault();const p=xy(ev),ct=PT.M.G.ct;PIN.tap={x:p.x/PK-PT.M.ox,y:p.y/PK-PT.M.oy};
    if(ct==='move'&&(p.x<W*.6||!PT.M.G.act)&&!PIN.mv&&ev.pointerType!=='mouse'){PIN.mv={id:ev.pointerId,sx:p.x,sy:p.y,x:p.x,y:p.y};}
    else if(ct==='move'&&ev.pointerType==='mouse'&&!PT.M.G.act){PIN.mv={id:ev.pointerId,sx:p.x,sy:p.y,x:p.x,y:p.y};}
    else{PIN.press++;PIN.hold=ev.pointerId+1;}
    try{cv.setPointerCapture(ev.pointerId);}catch(e){}});
  cv.addEventListener('pointermove',ev=>{if(PIN.mv&&PIN.mv.id===ev.pointerId){const p=xy(ev),m=PIN.mv;m.x=p.x;m.y=p.y;const dx=p.x-m.sx,dy=p.y-m.sy,l=Math.hypot(dx,dy);if(l>56){m.sx=p.x-dx/l*56;m.sy=p.y-dy/l*56;}}});
  const up=ev=>{if(PIN.mv&&PIN.mv.id===ev.pointerId)PIN.mv=null;if(PIN.hold===ev.pointerId+1)PIN.hold=0;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
}
addEventListener('keydown',e=>{if(!PT.on||G||!PT.st||e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(PT.st.ph==='mg'&&PT.M){const dk=PT.M.G.dk&&{ArrowLeft:1,KeyA:1,ArrowDown:2,KeyS:2,ArrowUp:3,KeyW:3,ArrowRight:4,KeyD:4}[e.code];if(dk){e.preventDefault();if(!e.repeat)PIN.num=dk;return;}if(/^(Space|Enter|KeyE|KeyJ)$/.test(e.code)||(PT.M.G.ct!=='move'&&/^(ArrowRight|ArrowUp|KeyD|KeyW)$/.test(e.code))){e.preventDefault();if(!e.repeat)PIN.press++;}const m=/^(Digit|Numpad)([1-9])$/.exec(e.code);if(m&&+m[2]<=(PT.M.G.nk||4))PIN.num=+m[2];if(/^Arrow/.test(e.code))e.preventDefault();return;}
  if(e.repeat||!/^(Space|Enter)$/.test(e.code))return;const b=PT.st.ph==='act'?$('#ptRoll'):PT.st.ph==='mgi'?$('#ptRd'):null;if(b&&!b.disabled){e.preventDefault();b.click();}});
function ptIn(){let mx=0,my=0;const K=IN.keys;if(PIN.mv){const dx=PIN.mv.x-PIN.mv.sx,dy=PIN.mv.y-PIN.mv.sy,l=Math.hypot(dx,dy);if(l>5){const k=Math.min(1,l/38)/l;mx=dx*k;my=dy*k;}}
  if(K.KeyW||K.ArrowUp)my-=1;if(K.KeyS||K.ArrowDown)my+=1;if(K.KeyA||K.ArrowLeft)mx-=1;if(K.KeyD||K.ArrowRight)mx+=1;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;}
  const key=K.Space||K.Enter||K.KeyE||K.KeyJ||(PT.M&&PT.M.G.ct==='hold'&&(K.ArrowRight||K.KeyD));const r={mx,my,hold:!!(PIN.hold||key),press:PIN.press>0?1:0,n:PIN.press,num:PIN.num||0,tap:PIN.tap};PIN.press=0;PIN.num=0;PIN.tap=null;return r;}

/* ---------- 틀 ---------- */
function ptMNew(k,seed,demo){const S=PT.st,g=PMG[k],M={k,G:g,seed,demo:demo?1:0,t:demo?0:-3.2,out:[],acc:0,ox:0,oy:0,fin:null,parts:[],pops:[],shake:0};
  M.h=(n,s)=>ptH(n|0,s|0,seed%99991);
  M.pl=S.pl.map(p=>({i:p.i,k:p.k,sk:p.sk,x:160,y:100,vx:0,vy:0,dir:p.i<2?1:-1,walk:0,alive:1,sc:0,dt:null,ft:null,st:0,b:{r:Math.random()}}));
  const N=M.pl.length;M.pl.forEach((p,j)=>{const a=-Math.PI/2+(j+.5)*6.283/N;p.x=160+Math.cos(a)*56;p.y=104+Math.sin(a)*34;});
  M.T=(s,x,y,n,c,al,ol)=>ptT(s,x+M.ox,y+M.oy,n,c,al,ol);g.init(M);return M;}
const ptMLoc=(M,i)=>M.demo?2:i===M.me?1:PT.st.pl[i].bot&&ptHost()?2:0;
/* 사건: 바로 적용하고 모아서 보냄 */
function ptE(M,i,k,v){if(!M.demo)M.out.push([i,k,v]);ptEv(M,i,k,v);}
function ptEv(M,i,k,v){const p=M.pl[i];if(!p)return;
  if(k==='die'){if(!p.alive)return;p.alive=0;p.dt=v;if(!M.demo)sfx(i===M.me?'ko':'hit');ptMFx(M,p.x,p.y-8,['#fff',PTM[i].c,'#fca5a5'],16,70);if(M.G.ev)M.G.ev(M,i,k,v);return;}
  if(k==='fin'){if(p.ft!=null)return;p.ft=v;if(!M.demo)sfx(i===M.me?'win':'kill');ptMFx(M,p.x,p.y-10,['#fde047','#fff'],16,70);if(M.G.ev)M.G.ev(M,i,k,v);return;}
  if(M.G.ev)M.G.ev(M,i,k,v);}
function ptMFx(M,x,y,cols,n,v){for(let k=0;k<n;k++){const a=Math.random()*6.28,s=v*(.4+Math.random());M.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-20,g:140,t:.35+Math.random()*.4,c:pick(cols),r:Math.random()<.5?1:2});}}
function ptMPop(M,x,y,s,c){M.pops.push({x,y,s,c,t:0});}
function ptMRecv(d){const M=PT.M;if(!M||M.demo||d.id!==M.seed)return;
  for(const a of d.p||[]){const p=M.pl[a[0]];if(!p||ptMLoc(M,a[0]))continue;p.tx=a[1]/4;p.ty=a[2]/4;if(a.length>3){p.vx=a[3];p.vy=a[4];}p.lt=0;}
  for(const a of d.k||[]){const p=M.pl[a[0]];if(!p||ptMLoc(M,a[0]))continue;if(a[1]&&p.alive&&!(M.fin!=null&&ptHost()))ptEv(M,a[0],'die',a[1]);if(a[2]!=null&&p.ft==null)ptEv(M,a[0],'fin',a[2]);}
  if(d.f&&M.fin==null&&!ptHost())M.fin=M.t;
  /* 끝난 뒤 늦게 온 것: 탈락은 무시, 점수는 잠깐만 받아 줌 */const late=M.fin!=null&&ptHost();
  for(const e of d.e||[])if(late&&(e[1]==='die'||M.t>M.fin+.5))continue;else if(!ptMLoc(M,e[0])||e[1]==='sys'||M.G.auth)ptEv(M,e[0],e[1],e[2]);}
function ptMTick(M,dt){
  const g=M.G,t0=M.t;M.t+=dt;
  if(t0<0){const a=Math.ceil(-t0),b=Math.ceil(-M.t);if(a!==b&&a<=3||t0===-3.2)sfx(b>0?'count':'go');if(M.t<0){PIN.press=0;return;}}
  const over=M.fin!=null;if(g.tick)g.tick(M,dt,over);const inp=M.demo||over?null:ptIn();
  for(const p of M.pl){p.st=Math.max(0,p.st-dt);const L=ptMLoc(M,p.i);
    if(!L){if(p.tx!=null){const ox=p.x,k=Math.min(1,dt*13);p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;const m=Math.hypot(p.tx-ox,p.ty-p.y);p.walk=m>.6?p.walk+dt*11:0;if(Math.abs(p.x-ox)>.12)p.dir=p.x>ox?1:-1;}continue;}
    if(!p.alive||p.ft!=null||over)continue;
    const I=L===1?inp:g.bot(M,p,dt)||{mx:0,my:0};if(p.st>0&&g.ct==='move'){I.mx=I.my=0;I.press=0;}g.own(M,p,dt,I);}
  for(const f of M.parts){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=f.g*dt;}M.parts=M.parts.filter(f=>f.t>0);for(const p of M.pops)p.t+=dt;M.pops=M.pops.filter(p=>p.t<.9);M.shake=Math.max(0,M.shake-dt);
  if(M.demo){if(M.t>g.dur||(g.done?g.done(M):M.pl.filter(p=>p.alive).length<=1)){M.dn=(M.dn||0)+dt;if(M.dn>1)PT.M=ptMNew(M.k,Math.floor(Math.random()*1e6),1);}return;}
  /* 보내기 */
  M.acc+=dt;const mine=M.pl.filter(p=>ptMLoc(M,p.i));if(M.acc>(M.out.length?.05:.1)&&!PT.solo&&!PT.lost){const o={id:M.seed};
    /* 1초에 한 번은 탈락·도착을 통째로 다시 알림 (빠진 소식 메우기) */M.ka=(M.ka||0)+1;if(M.ka%10===0)o.k=mine.filter(p=>!p.alive||p.ft!=null).map(p=>[p.i,p.alive?0:p.dt||.1,p.ft]);if(ptHost()&&M.fin!=null)o.f=1;if(g.pos)o.p=mine.filter(p=>p.alive).map(p=>g.pos===2?[p.i,Math.round(p.x*4),Math.round(p.y*4),Math.round(p.vx),Math.round(p.vy)]:[p.i,Math.round(p.x*4),Math.round(p.y*4)]);
    if(M.out.length){o.e=M.out;M.out=[];}if(o.e||o.k&&o.k.length||o.f||o.p&&o.p.length){M.acc=0;ptSend('m',o);}}
  if(!ptHost()){if(M.fin==null&&M.t>g.dur)M.fin=M.t;/* 시간이 끝나면 방장이 아니어도 바로 멈춤 */return;}
  if(M.fin==null){const al=M.pl.filter(p=>p.alive).length;if(M.t>g.dur||(g.done?g.done(M):al<=1))M.fin=M.t;}
  else if(M.t>M.fin+1.2&&PT.mgRes&&!M.sent){M.sent=1;PT.mgRes(ptMRank(M));}
}
const ptSurv=(M,p)=>p.alive?1e6:p.dt||0,ptSurvT=(M,p)=>p.alive?'끝까지 생존':(p.dt||0).toFixed(1)+'초';
function ptMRank(M){const v=M.pl.map(p=>(M.G.val||ptSurv).call(M.G,M,p));return M.pl.map((p,i)=>({s:p.i,r:1+v.filter(x=>x>v[i]+1e-6).length,x:(M.G.txt||ptSurvT).call(M.G,M,p)})).sort((a,b)=>a.r-b.r);}
/* 시간은 시계 기준: 느린 기기나 늦게 들어온 사람도 모두와 같은 시각 */
function ptMSim(M){const want=-3.2+(performance.now()-PT.phT)/1000;let n=0;while(PT.M===M&&M.t<want-.001&&n++<80)ptMTick(M,Math.min(.05,want-M.t));}
function ptMFrame(dt){
  const M=PT.M,ph=PT.st.ph;if(!M)return;M.me=M.demo?-1:ptMe();
  if(ph!=='mgr'){try{if(M.demo)ptMTick(M,dt);else ptMSim(M);}catch(e){console.error(e);try{errLog('mg_'+M.k,{m:String(e&&e.message),s:String(e&&e.stack||'').slice(0,900)});}catch(_){}}if(PT.M!==M)return;}
  const di=ph==='mgi';if(di){ptSize(560,240);M.ox=12;M.oy=Math.round((PVH-180)/2)+6;}else{ptSize(320,180);M.ox=(PVW-320)>>1;M.oy=(PVH-180)>>1;}
  const c=plo,g=M.G;c.fillStyle='#0f0b1f';c.fillRect(0,0,PVW,PVH);
  if(di){for(let y=0;y<PVH;y+=12)for(let x=(y/12%2)*12;x<PVW;x+=24)ptRect(c,x,y,12,12,'#171130');ptRect(c,M.ox-4,M.oy-4,328,188,'#111');ptRect(c,M.ox-2,M.oy-2,324,184,'#facc15');c.save();c.beginPath();c.rect(M.ox,M.oy,320,180);c.clip();}else c.save();
  const sh=M.shake>0?Math.round((Math.random()-.5)*4):0;c.translate(M.ox+sh,M.oy);
  const id=M.k+(di?'d':PVW+'x'+PVH);if(!M.bg||M.bgi!==id){const b=document.createElement('canvas');b.width=di?320:PVW;b.height=di?180:PVH;const x=b.getContext('2d');x.imageSmoothingEnabled=false;M.bx=di?0:M.ox;M.by=di?0:M.oy;x.translate(M.bx,M.by);g.bg(M,x,-M.bx,-M.by,b.width,b.height);M.bg=b;M.bgi=id;}
  c.drawImage(M.bg,-M.bx,-M.by);g.draw(M,c);for(const f of M.parts)ptRect(c,f.x,f.y,f.r,f.r,f.c);c.restore();
  if(ph==='mgr'){c.globalAlpha=.5;ptRect(c,0,0,PVW,PVH,'#0a0618');c.globalAlpha=1;}
  ptBlit();if(di)ptTimer(Math.max(0,PT.st.sec-(performance.now()-PT.phT)/1000));
  if(ph!=='mgr'){if(g.hi)g.hi(M);for(const p of M.pops)M.T(p.s,p.x,p.y-p.t*16,p.t<.15?2:1,p.c||'#fde047');
    if(ph==='mg'){if(M.t<0&&M.t>-3)M.T(String(Math.ceil(-M.t)),160,100,8,'#fde047');else if(M.t>=0&&M.t<.8)M.T('시작!',160,96,4,'#fde047');if(M.fin!=null)M.T('끝!',160,96,5,'#fde047');
      const me=M.pl[M.me];if(me&&M.t<0){const b=Math.round(Math.sin(performance.now()/120)*2);if(g.ct==='move')M.T('▼ 나',me.x,me.y-32+b,1,'#67e8f9');}
      const touch=('ontouchstart' in window)||navigator.maxTouchPoints>0;if(touch&&g.ct==='move'&&me&&me.alive){const o=ctx;ctx=ptx;const m=PIN.mv;if(m)stick(m.sx,m.sy,m.x,m.y,'rgba(255,255,255,.2)','rgba(255,255,255,.75)',54);else{ctx.globalAlpha=.35;stick(96,H-96,96,H-96,'rgba(255,255,255,.15)','rgba(255,255,255,.5)',50);ctx.globalAlpha=1;}
        if(g.act){const rd=!(me.cd>0);ctx.fillStyle='#111';ctx.beginPath();ctx.arc(W-92,H-92,46,0,7);ctx.fill();ctx.fillStyle=rd?'#fb923c':'#2a2140';ctx.beginPath();ctx.arc(W-92,H-92,42,0,7);ctx.fill();ptext(g.act,W-92,H-84,22,rd?'#fff':'#a1a1aa');}ctx=o;}}}
  ptMHud(M,ph);
}
function ptMHud(M,ph){const e=$('#ptMH');if(ph!=='mg'){e.style.display='none';return;}e.style.display='';const now=performance.now();if(M.hudT&&now-M.hudT<180)return;M.hudT=now;const g=M.G,S=PT.st;
  e.innerHTML=`<div class="mh-n">${g.nm}</div>${g.not?'':`<div class="mh-t">${Math.max(0,Math.ceil(g.dur-Math.max(0,M.t)))}</div>`}<div class="mh-p">${M.pl.map(p=>`<span class="${p.alive?'':'out'}${p.i===M.me?' me':''}">${ptTag(p.i)}${p.alive?(g.tag?g.tag(M,p):''):'탈락'}</span>`).join('')}</div>`;}
/* 캐릭터 그리기 */
function ptMS(M,c,p,o){o=o||{};const im=ptNat(p.k,p.sk),x=o.x!=null?o.x:p.x,y=o.y!=null?o.y:p.y,z=o.z||0,C=PTM[p.i];
  if(!o.ns){ptEl(c,x,y+1,8,3,'rgba(10,6,20,.35)');ptRing(c,x,y+1,9,4,'#16131f',2);ptRing(c,x,y,9,4,C.c,1);}
  const b=p.walk&&!z?Math.round(Math.abs(Math.sin(p.walk))*2):0;ptSpr(c,im,x,y-z-b,o.dir||p.dir,p.st>0&&Math.floor(M.t*16)%2?.5:o.al);p.ih=im?im.height:22;
  if(p.st>0){for(let k=0;k<3;k++){const a=M.t*6+k*2.1;ptRect(c,x+Math.cos(a)*8,y-p.ih-z-2+Math.sin(a)*2,2,2,'#fde047');}}}
const ptMTagAll=(M,f)=>{for(const p of M.pl){if(!p.alive&&!f)continue;M.T(PTM[p.i].s+(p.i+1)+'P'+(p.i===M.me?' 나':''),p.lx!=null?p.lx:p.x,(p.ly!=null?p.ly:p.y)-(p.ih||22)-(p.lz||0)-3,1,PTM[p.i].c);}};
const ptWalk=(p,dt,I,sp,x0,y0,x1,y1)=>{const m=Math.hypot(I.mx,I.my);p.vx=I.mx*sp;p.vy=I.my*sp;p.x=clamp(p.x+p.vx*dt,x0,x1);p.y=clamp(p.y+p.vy*dt,y0,y1);if(m>.1){p.walk+=dt*11;if(Math.abs(I.mx)>.1)p.dir=I.mx>0?1:-1;}else p.walk=0;};
/* 바탕 무늬 */
function ptTex(c,x,y,w,h,L,s){for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){const n=ptH(i>>1,j>>1,s||7),m=ptH(i>>3,j>>3,(s||7)+1);ptRect(c,x+i,y+j,Math.min(2,w-i),Math.min(2,h-j),n<.08?L[0]:n>.94?L[3]:m<.45?L[1]:L[2]);}}
function ptGrass(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let j=Math.floor(y/16)*16;j<y+h;j+=16)for(let i=Math.floor(x/16)*16;i<x+w;i+=16){const n=ptH(i,j,4);c.drawImage(n<.1?TI.gf:n<.55?TI.g0:TI.g1,i,j);}c.restore();}
function ptTrees(c,x0,x1,y,sn){for(let x=x0,k=0;x<x1;x+=15,k++){const im=[TI.pineA,TI.pineB,TI.pineC][Math.floor(ptH(k,y,2)*3)];c.drawImage(im,Math.round(x+ptH(k,y,3)*6-11),Math.round(y-im.height+ptH(k,y,5)*5));}}
const PTL={dirt:['#a27c49','#c0965f','#cda673','#dcb988'],ice:['#9cc9e2','#bfe0f0','#d3ecf7','#f2fbff'],sea:['#174a72','#1d5b8a','#22689b','#3d86b8'],night:['#0c0826','#120d33','#171140','#221a5a']};
const ptAim=(p,x,y,s)=>{const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);return l<2?{mx:0,my:0}:{mx:dx/l*(s||1),my:dy/l*(s||1)};};

/* 1. 별똥별 피하기 */
PMG.meteor={nm:'별똥별 피하기',ds:'그림자가 커지면 별똥별이 떨어져요. 끝까지 살아남으세요!',ct:'move',pos:1,dur:45,ic:'eevee',
  init(M){M.L=[];let t=1,n=0;while(t<46){M.L.push({t,x:26+M.h(n,1)*268,y:46+M.h(n,2)*118,r:11+Math.min(8,t*.2)+M.h(n,3)*3});n++;t+=Math.max(.1,.6-t*.0145);}M.c=0;},
  tick(M,dt){for(const o of M.L){if(o.hit||M.t<o.t)continue;o.hit=M.t;ptMFx(M,o.x,o.y,['#fde047','#fb923c','#fff'],9,60);if(M.t-dt<=o.t&&!M.demo)sfx('hit');
    for(const p of M.pl)if(p.alive&&ptMLoc(M,p.i)&&M.fin==null&&Math.pow((p.x-o.x)/(o.r+4),2)+Math.pow((p.y-o.y)/(o.r*.7+4),2)<1)ptE(M,p.i,'die',Math.round(M.t*10)/10);}},
  own(M,p,dt,I){ptWalk(p,dt,I,76,20,40,300,168);},
  bot(M,p){let ax=0,ay=0;for(let n=0;n<M.L.length;n++){const o=M.L[n],d=o.t-M.t;if(d<=0||d>.75)continue;if(M.h(n*7+p.i,9)<.11)continue;const dx=p.x-o.x,dy=(p.y-o.y)*1.3,l=Math.hypot(dx,dy)||1;if(l<o.r+14){ax+=dx/l*2;ay+=dy/l*2;}}
    if(!ax&&!ay){const q=ptAim(p,160+Math.cos(p.b.r*6+M.t*.4)*70,104+Math.sin(p.b.r*9+M.t*.5)*34,.45);return q;}ax+=(160-p.x)*.006;ay+=(104-p.y)*.01;const l=Math.hypot(ax,ay);return {mx:ax/l,my:ay/l};},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.night,3);for(let k=0;k<70;k++)ptRect(c,x+ptH(k,1,9)*w,y+ptH(k,2,9)*h,1,1,ptH(k,3,9)<.3?'#fde68a':'#c7d2fe');ptRect(c,10,34,300,142,'#2a1d12');ptTex(c,12,32,296,140,PTL.dirt,5);ptRect(c,12,172,296,6,'#7a5a34');},
  draw(M,c){for(const o of M.L){const d=o.t-M.t;if(d>1||d<-.35)continue;if(d>0){const k=1-d;ptEl(c,o.x,o.y,o.r*(.3+.7*k),o.r*.7*(.3+.7*k),'rgba(30,8,20,.45)');ptRing(c,o.x,o.y,o.r,o.r*.7,Math.floor(M.t*10)%2?'#fff':'#dc2626',1);}else{const k=-d/.35;ptRing(c,o.x,o.y,o.r*(1+k*.4),o.r*.7*(1+k*.4),k<.5?'#fde047':'#fb923c',3);}}
    M.pl.filter(p=>p.alive).sort((a,b)=>a.y-b.y).forEach(p=>ptMS(M,c,p));
    for(const o of M.L){const d=o.t-M.t;if(d>.42||d<=0)continue;const z=d*330,x=o.x+d*120,y=o.y-z;for(let k=1;k<7;k++)ptRect(c,x+k*4,y-k*10,Math.max(1,5-k*.7),Math.max(1,5-k*.7),k<3?'#fde047':'#fb923c');ptEl(c,x,y-4,6,6,'#7c2d12');ptEl(c,x-1,y-5,4,4,'#fdba74');ptRect(c,x-3,y-8,3,3,'#fff7ed');}},
  hi(M){ptMTagAll(M);}};

/* 2. 살얼음판 */
PMG.ice={nm:'살얼음판',ds:'밟은 얼음은 금이 가고 세 번 밟으면 깨져요. 물에 빠지지 마세요!',ct:'move',pos:1,dur:60,ic:'snorunt',W:12,H:6,S:23,X:22,Y:34,
  init(M){const n=this.W*this.H;M.c=new Uint8Array(n);M.f=new Float32Array(n).fill(-1);M.pl.forEach((p,j)=>{p.x=this.X+this.S*([1.5,10.5,1.5,10.5][j]);p.y=this.Y+this.S*([1.5,4.5,4.5,1.5][j]);p.on=-1;p.ot=0;});M.n=0;},
  at(p){const i=Math.floor((p.x-this.X)/this.S),j=Math.floor((p.y-2-this.Y)/this.S);return i<0||j<0||i>=this.W||j>=this.H?-1:j*this.W+i;},
  ev(M,i,k,v){if(k==='ic'){if(M.c[v]>=3)return;M.c[v]++;if(M.c[v]===3)M.f[v]=M.t;if(!M.demo)sfx(M.c[v]===3?'crash':'shield');}},
  tick(M){while(M.t>18+M.n*.42){const c=Math.floor(M.h(M.n,5)*M.c.length);M.n++;if(M.c[c]<3)this.ev(M,0,'ic',c);}},
  own(M,p,dt,I){ptWalk(p,dt,I,66,this.X+3,this.Y+5,this.X+this.W*this.S-3,this.Y+this.H*this.S);const a=this.at(p);if(a!==p.on){p.on=a;p.ot=0;if(M.t>.4)ptE(M,p.i,'ic',a);}else{p.ot+=dt;if(p.ot>1.5&&M.t>.4){p.ot=0;ptE(M,p.i,'ic',a);}}
    if(M.c[a]>=3&&M.t-M.f[a]>.38)ptE(M,p.i,'die',Math.round(M.t*10)/10);},
  bot(M,p,dt){const a=this.at(p),x=a%this.W,y=a/this.W|0,b=p.b;b.t=(b.t||0)-dt;if(b.g==null||b.t<=0||M.c[b.g]>=3||b.g===a){let best=-1,bs=99;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=this.W||Y>=this.H)continue;const q=Y*this.W+X;if(M.c[q]>=3)continue;if(i&&j&&(M.c[y*this.W+X]>=2||M.c[Y*this.W+x]>=2))continue;let near=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const A=X+u,B=Y+v;near+=A<0||B<0||A>=this.W||B>=this.H||M.c[B*this.W+A]>=3?1:0;}const s=M.c[q]*2.4+near*.6+Math.random()*2;if(s<bs){bs=s;best=q;}}if(best>=0)b.g=best;b.t=.7;}
    if(b.g==null)return null;return ptAim(p,this.X+(b.g%this.W+.5)*this.S,this.Y+((b.g/this.W|0)+.6)*this.S);},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.sea,3);},
  draw(M,c){for(let k=0;k<26;k++){const X=ptH(k,1,6)*360-20,Y=ptH(k,2,6)*180;if((M.t*.4+ptH(k,3,6)*2)%2<.8)ptRect(c,X,Y,8,1,'rgba(255,255,255,.35)');}
    const S=this.S;for(let q=0;q<M.c.length;q++){const s=M.c[q],x=this.X+(q%this.W)*S,y=this.Y+(q/this.W|0)*S;if(s>=3){const k=(M.t-M.f[q])/.38;if(k>=1.4)continue;const d=Math.min(1,k)*5;c.globalAlpha=k>1?.4:1;ptRect(c,x+2+d/2,y+2+d,S-5-d,S-6-d,'#a8d3e8');c.globalAlpha=1;continue;}
      ptRect(c,x,y,S-1,S-1,'#7fb4d1');ptRect(c,x,y,S-1,S-4,'#5f9cbd');ptRect(c,x+1,y,S-3,S-5,s===0?'#dff3fb':s===1?'#c5e4f1':'#a9d0e3');ptRect(c,x+2,y+1,S-6,1,'#fff');if(ptH(q,1,8)<.5&&!s)ptRect(c,x+5,y+6,4,1,'#fff');
      if(s>=1){ptRect(c,x+6,y+4,1,5,'#3f7fa3');ptRect(c,x+7,y+8,5,1,'#3f7fa3');ptRect(c,x+11,y+9,1,4,'#3f7fa3');}if(s>=2){ptRect(c,x+3,y+12,6,1,'#1f5475');ptRect(c,x+8,y+9,1,7,'#1f5475');ptRect(c,x+13,y+3,1,7,'#1f5475');ptRect(c,x+13,y+9,5,1,'#1f5475');ptRect(c,x+15,y+12,3,1,'#1f5475');}}
    for(const p of M.pl)if(!p.alive&&p.dt!=null&&M.t-p.dt<.7){const k=(M.t-p.dt)/.7;ptRing(c,p.x,p.y,6+k*12,3+k*6,'#e0f2fe',1);ptSpr(c,ptNat(p.k,p.sk),p.x,p.y+k*8,p.dir,1-k,1-k*.6,1-k*.6);}
    M.pl.filter(p=>p.alive).sort((a,b)=>a.y-b.y).forEach(p=>ptMS(M,c,p));},
  hi(M){ptMTagAll(M);}};

/* 3. 찌리리공 돌리기 */
PMG.bomb={nm:'찌리리공 돌리기',ds:'찌리리공을 든 사람은 부딪쳐서 떠넘기세요. 터질 때 들고 있으면 탈락!',ct:'move',pos:1,dur:70,not:1,auth:1,/* 사건을 모두 방장이 정함 → 내 캐릭터 것도 받아야 함 */ic:'voltorb',
  init(M){M.o=-1;M.r=0;M.at=.6;M.ps=0;M.st0=0;},
  fuse(M){return 9.5-M.r*1.2+M.h(M.r,3)*5;},
  ev(M,i,k,v){if(k==='bm'){if(M.o<0)M.st0=M.t;M.o=i;M.ps=M.t;M.pl[i].st=v?.55:.3;if(!M.demo)sfx(i===M.me?'hurt':'dash');ptMPop(M,M.pl[i].x,M.pl[i].y-34,'!','#fca5a5');}
    else if(k==='bx'){const p=M.pl[i];M.o=-1;M.r++;M.at=M.t+1.5;M.shake=.4;ptMFx(M,p.x,p.y-14,['#fde047','#fb923c','#fff','#dc2626'],40,120);M.bx_=[p.x,p.y-12,M.t];if(!M.demo)sfx('bigboom');}},
  tick(M,dt,over){if(over||!(M.demo||ptHost()))return;const al=M.pl.filter(p=>p.alive);
    if(M.o<0){if(M.t>M.at&&al.length>1)ptE(M,al[Math.floor(Math.random()*al.length)].i,'bm',0);return;}
    const h=M.pl[M.o];if(M.t-M.st0>this.fuse(M)){const i=M.o;ptE(M,i,'bx',0);ptE(M,i,'die',Math.round(M.t*10)/10);return;}
    if(M.t-M.ps<.6)return;for(const p of al)if(p!==h&&Math.hypot(p.x-h.x,(p.y-h.y)*1.2)<16){ptE(M,p.i,'bm',1);break;}},
  own(M,p,dt,I){ptWalk(p,dt,I,M.o===p.i?84:70,22,44,298,166);},
  bot(M,p){const o=M.o>=0?M.pl[M.o]:null;if(!o)return ptAim(p,160+Math.cos(p.i*1.7)*80,104+Math.sin(p.i*1.7)*36,.5);
    if(o===p){let b=null,bd=999;for(const q of M.pl)if(q!==p&&q.alive){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=q;}}return b?ptAim(p,b.x+b.vx*.1,b.y+b.vy*.1):null;}
    const dx=p.x-o.x,dy=p.y-o.y,l=Math.hypot(dx,dy)||1;if(l>95)return ptAim(p,160,104,.3);let ax=dx/l,ay=dy/l;if(p.x<40||p.x>280)ax=(160-p.x)/90,ay=ay<0?-1:1;if(p.y<58||p.y>152)ay=(104-p.y)/30;const m=Math.hypot(ax,ay)||1;return {mx:ax/m*.96,my:ay/m*.96};},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-6,x+w+10,26);ptTrees(c,x-10,x+w+10,34);ptTex(c,14,38,292,134,PTL.dirt,6);for(let k=0;k<292;k+=2){const a=ptH(k,1,3)*3|0,b=ptH(k,2,3)*3|0;c.drawImage(TI.g0,2,2,2,a,14+k,38,2,a);c.drawImage(TI.g0,2,2,2,b,14+k,172-b,2,b);}},
  draw(M,c){M.pl.filter(p=>p.alive).sort((a,b)=>a.y-b.y).forEach(p=>{ptMS(M,c,p);if(M.o===p.i){const im=PTIM.voltorb,el=M.t-M.st0,f=el/this.fuse(M),b=Math.floor(M.t*(4+f*14))%2,y=p.y-(p.ih||22)-3;p.lz=16;ptSpr(c,im,p.x,y,-1);if(b){c.save();c.globalAlpha=.55;c.globalCompositeOperation='lighter';ptSpr(c,im,p.x,y,-1);c.restore();}for(let k=0;k<3;k++)ptRect(c,p.x-1+rnd(-3,3),y-15+rnd(-3,1),2,2,pick(['#fde047','#fff','#fb923c']));}else p.lz=0;});
    if(M.bx_&&M.t-M.bx_[2]<.4){const k=(M.t-M.bx_[2])/.4;ptRing(c,M.bx_[0],M.bx_[1],10+k*40,8+k*32,k<.4?'#fff':'#fb923c',4);}},
  hi(M){ptMTagAll(M);if(M.o>=0&&M.o===M.me)M.T('떠넘기세요!',160,30,2,'#fca5a5');}};

/* 4. 나무열매 줍기 */
PMG.berry={nm:'나무열매 줍기',ds:'나무열매는 1점, 자뭉열매는 3점! 또가스에 닿으면 2점을 잃고 어질어질해요.',ct:'move',pos:1,dur:30,ic:'sitrus',
  /* 점수는 방장 기준으로 1초마다 맞춤 */
  tick(M,dt,over){if(M.demo||M.syF||!ptHost())return;M.sy=(M.sy||0)-dt;if(M.sy<=0||over&&M.t>M.fin+.6){M.sy=1;if(over&&M.t>M.fin+.6)M.syF=1;M.out.push([0,'sys',M.pl.map(p=>p.sc)]);}},
  init(M){M.L=[];M.tk={};let t=.3,n=0;while(t<29){const h=M.h(n,4);M.L.push({n,t,x:28+M.h(n,1)*264,y:62+M.h(n,2)*100,k:h<.13?'sitrus':h<.34?'koffing':['oran','pecha','cheri'][Math.floor(M.h(n,5)*3)]});n++;t+=t>20?.2:.36;}},
  live(M,o){return M.t>o.t+.35&&M.t<o.t+(o.k==='koffing'?6.5:5)&&!M.tk[o.n];},
  ev(M,i,k,n){if(k==='sys'){n.forEach((v,j)=>{if(M.pl[j])M.pl[j].sc=v;});return;}if(k!=='gt'||M.tk[n])return;M.tk[n]=1;const o=M.L[n],p=M.pl[i];if(!o)return;const v=o.k==='koffing'?-2:o.k==='sitrus'?3:1;p.sc=Math.max(0,p.sc+v);ptMPop(M,o.x,o.y-14,(v>0?'+':'')+v,v>0?'#fde047':'#fca5a5');if(v<0){p.st=.8;ptMFx(M,o.x,o.y-6,['#a78bfa','#6b7280','#fde68a'],18,50);}else ptMFx(M,o.x,o.y-6,['#fff','#fde047'],7,45);if(!M.demo&&(i===M.me||v===3))sfx(v<0?'hurt':v===3?'cube':'gem');},
  own(M,p,dt,I){ptWalk(p,dt,I,82,22,50,298,170);for(const o of M.L)if(this.live(M,o)&&Math.hypot(o.x-p.x,(o.y-p.y)*1.2)<13&&!(p.st>0))ptE(M,p.i,'gt',o.n);},
  bot(M,p,dt){const b=p.b;b.t=(b.t||0)-dt;if(b.g==null||b.t<=0||M.tk[b.g]||!this.live(M,M.L[b.g])){let bs=1e9;b.g=null;for(const o of M.L){if(!this.live(M,o)||o.k==='koffing')continue;const s=Math.hypot(o.x-p.x,o.y-p.y)/(o.k==='sitrus'?2.2:1)+Math.random()*34;if(s<bs){bs=s;b.g=o.n;}}b.t=.8;}
    if(b.g==null)return ptAim(p,160,110,.4);const o=M.L[b.g],q=ptAim(p,o.x,o.y,.84);for(const z of M.L)if(z.k==='koffing'&&this.live(M,z)){const dx=p.x-z.x,dy=p.y-z.y,l=Math.hypot(dx,dy);if(l<24&&M.h(z.n*5+p.i,8)<.75){q.mx+=dx/l*1.3;q.my+=dy/l*1.3;}}const m=Math.max(1,Math.hypot(q.mx,q.my));return {mx:q.mx/m,my:q.my/m};},
  done(){return false;},val(M,p){return p.sc;},txt(M,p){return p.sc+'점';},tag(M,p){return p.sc;},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-8,x+w+8,24);ptTrees(c,x,x+w+8,33);ptTrees(c,x-8,x+w+8,42);for(let k=0;k<12;k++){const X=x+ptH(k,1,2)*w,Y=60+ptH(k,2,2)*110;c.drawImage(TI.gf,X&~15,Y&~15);}},
  draw(M,c){const L=[];for(const o of M.L){const a=M.t-o.t;if(a<0||M.tk[o.n]||a>(o.k==='koffing'?6.5:5))continue;L.push({y:o.y,o,a});}for(const p of M.pl)L.push({y:p.y,p});L.sort((a,b)=>a.y-b.y);
    for(const q of L){if(q.p){ptMS(M,c,q.p);continue;}const o=q.o,z=q.a<.35?(1-q.a/.35)*90:o.k==='koffing'?3+Math.sin(M.t*4+o.n)*2:Math.abs(Math.sin(M.t*3+o.n))*2;ptEl(c,o.x,o.y,6,2,'rgba(10,20,10,.35)');const left=(o.k==='koffing'?6.5:5)-q.a;ptSpr(c,PTIM[o.k],o.x,o.y-z,-1,left<1&&Math.floor(M.t*10)%2?.35:1);if(o.k==='sitrus'&&Math.floor(M.t*6+o.n)%3===0)ptRect(c,o.x+rnd(-8,8),o.y-rnd(4,18),2,2,'#fff');}},
  hi(M){ptMTagAll(M);if(M.t>20&&M.t<21.6)M.T('열매가 쏟아져요!',160,34,2,'#fde047');}};

/* 5. 쉿! 잠만보 */
PMG.snor={nm:'쉿! 잠만보',ds:'누르고 있으면 살금살금 걸어요. 잠만보가 눈을 뜨면 멈추세요! 움직이면 뒤로 밀려나요.',ct:'hold',pos:1,dur:50,ic:'snorlax',L:206,
  init(M){M.C=[];let t=1.2,n=0;while(t<60){const s=1.1+M.h(n,1)*2.2,o=.9+M.h(n,2)*.9,fk=M.h(n,3)<.22&&n>0;M.C.push({w:t+s-.42,o:t+s,e:t+s+(fk?.05:o),fk});t+=s+(fk?.4:o);n++;}M.pl.forEach((p,j)=>{p.x=34;p.y=66+j*31;p.dir=1;p.g=0;});},
  st(M,t){for(const c of M.C){if(t<c.w)return 0;if(t<c.o)return 1;if(t<c.e)return c.fk?0:2;}return 0;},
  ev(M,i,k){if(k==='ct'){const p=M.pl[i];p.st=1;ptMPop(M,p.x,p.y-26,'들켰다!','#fca5a5');if(!M.demo&&i===M.me){sfx('hurt');M.shake=.2;}}},
  tick(M){const s=this.st(M,M.t);if(s!==M.s0){if(!M.demo){if(s===1)sfx('confuse');if(s===2)sfx('super');}M.s0=s;M.s1=M.t;}},
  own(M,p,dt,I){if(p.st>0){p.x=Math.max(34,p.x-62*dt);p.walk=0;return;}const go=I.hold;if(go){p.x+=24*dt;p.walk+=dt*9;if(this.st(M,M.t)===2&&M.t-M.s1>.17){ptE(M,p.i,'ct',0);return;}}else p.walk=0;if(p.x>=34+this.L)ptE(M,p.i,'fin',Math.round(M.t*10)/10);},
  bot(M,p){const b=p.b,s=this.st(M,M.t);if(b.s!==s){b.s=s;b.d=.08+Math.random()*(s===1?.72:.5);b.at=M.t;}const late=M.t-b.at<b.d;return {hold:s===0?!late:late&&s===1?true:s===2?late&&b.d>.42&&M.t-b.at<.3:false};},
  done(M){return M.pl.every(p=>p.ft!=null);},val(M,p){return p.ft!=null?1e5-p.ft:p.x;},txt(M,p){return p.ft!=null?p.ft.toFixed(1)+'초':Math.round((p.x-34)/this.L*100)+'%';},tag(M,p){return p.ft!=null?'도착':Math.round((p.x-34)/PMG.snor.L*100)+'%';},
  bg(M,c,x,y,w,h){ptGrass(c,x,y,w,h);ptTrees(c,x-6,x+w+8,30);ptTrees(c,x,x+w+8,38);for(let j=0;j<4;j++){ptTex(c,22,54+j*31,232,20,PTL.dirt,j+3);ptRect(c,22,73+j*31,232,1,'#8a6538');}for(let k=0;k<30;k++)for(let q=0;q<2;q++)ptRect(c,238+q*4,50+k*4,4,4,(k+q)%2?'#111':'#fff');ptEl(c,284,142,30,9,'rgba(20,16,30,.35)');},
  draw(M,c){const s=this.st(M,Math.max(0,M.t)),im=PTIM.snorlax,x=284,y=142,w=s===1?Math.round(Math.sin(M.t*50)):0;ptSpr(c,im,x+w,y,-1);
    if(s===2){const X=x+w-19,Y=y-40;ptRect(c,X+15,Y+9,3,3,'#fff');ptRect(c,X+16,Y+10,2,2,'#dc2626');ptRect(c,X+22,Y+9,4,3,'#fff');ptRect(c,X+23,Y+10,2,2,'#dc2626');for(let k=0;k<5;k++)ptRect(c,x-30-k*2+(Math.floor(M.t*12)%2),y-46+k*9,5,2,'#fde047');}
    else if(s===0)for(let k=0;k<2;k++){const f=(M.t*.6+k*.5)%1;c.globalAlpha=1-f;ptPx(c,['wwww','..w.','.w..','wwww'],Math.round(x-16-f*8),Math.round(y-36-f*14),{w:'#fff'});c.globalAlpha=1;}
    for(const p of M.pl)ptMS(M,c,p,{dir:1});},
  hi(M){const s=this.st(M,Math.max(0,M.t));if(s===1)M.T('?',284,92,3,'#fde047');if(s===2)M.T('!',284,92,4,'#fca5a5');ptMTagAll(M);}};

/* 6. 덩굴 줄넘기 */
PMG.rope={nm:'덩굴 줄넘기',ds:'이상해씨들이 돌리는 덩굴을 뛰어넘으세요. 점점 빨라져요!',ct:'tap',dur:60,ic:'bulbasaur',
  init(M){M.P=[];let t=2.2,n=0;while(t<62){M.P.push(t);let g=Math.max(.6,1.5-n*.034);const h=M.h(n,2);if(n>6&&h<.16)g*=1.45;else if(n>10&&h>.88)g*=.8;t+=Math.max(.56,g);n++;}M.n=0;M.pl.forEach((p,j)=>{p.x=160+(j-(M.pl.length-1)/2)*34;p.y=138;p.jt=-9;p.dir=-1;});},
  ht(M,p){const k=(M.t-p.jt)/.5;return k<0||k>1?0:4*27*k*(1-k);},
  ev(M,i,k){if(k==='jp'){M.pl[i].jt=M.t;if(!M.demo&&i===M.me)sfx('leap');}},
  tick(M,dt,over){while(M.n<M.P.length&&M.t>=M.P[M.n]){const n=M.n++;if(!M.demo)sfx('hit');M.sc=n+1;if(over)continue;for(const p of M.pl)if(p.alive&&ptMLoc(M,p.i)&&this.ht(M,p)<6)ptE(M,p.i,'die',Math.round(M.t*10)/10);}},
  own(M,p,dt,I){if(I.press&&M.t-p.jt>.54)ptE(M,p.i,'jp',0);},
  bot(M,p){const nx=M.P[M.n],b=p.b;if(nx==null)return null;if(b.n!==M.n){b.n=M.n;const f=Math.random()<.008+M.n*.0038;b.o=f?(Math.random()<.5?.52:.01):.17+Math.random()*.12;}return {press:nx-M.t<b.o?1:0};},
  txt(M,p){return p.alive?'끝까지 성공':(p.dt||0).toFixed(1)+'초';},
  bg(M,c,x,y,w,h){for(let j=0;j<h;j++){const k=j/h;ptRect(c,x,y+j,w,1,k<.2?'#7cc7f2':k<.4?'#93d3f5':k<.6?'#b0e0f8':'#cdedfb');}for(const [a,b,s] of [[30,30,1],[230,22,1.3],[130,46,.8],[-30,50,1]]){ptEl(c,a,b,18*s,6*s,'#fff');ptEl(c,a-8*s,b-4*s,9*s,6*s,'#fff');ptEl(c,a+7*s,b-5*s,10*s,7*s,'#fff');}
    ptEl(c,60,132,120,22,'#7fb877');ptEl(c,290,134,130,26,'#8cc282');ptGrass(c,x,120,w,h-(120+y)+40);ptRect(c,x,119,w,2,'#3f7a43');ptTrees(c,x-6,60,124);ptTrees(c,266,x+w+10,124);},
  draw(M,c){const n=M.n,a=n>0?M.P[n-1]:M.P[0]-1.5,b=M.P[Math.min(n,M.P.length-1)],k=clamp((Math.max(0,M.t)-a)/((b-a)||1),0,1),th=k*6.283,cy=Math.cos(th),dp=Math.sin(th),x0=52,x1=268;
    /* th=0 바닥 → 뒤로 올라가 위 → 앞으로 내려옴 */
    const rope=()=>{let lx=x0,ly=112;for(let i=1;i<=54;i++){const u=i/54,s=Math.sin(Math.PI*u),x=x0+(x1-x0)*u,y=112+s*(cy>0?cy*30:cy*78);const st=Math.max(1,Math.ceil(Math.abs(y-ly)));for(let q=0;q<st;q++)ptRect(c,lx+(x-lx)*q/st,ly+(y-ly)*q/st,4,3,'#1c4a1f');for(let q=0;q<st;q++)ptRect(c,lx+(x-lx)*q/st+1,ly+(y-ly)*q/st,3,2,i%5===0?'#a3e635':'#3f9a46');lx=x;ly=y;}};
    ptEl(c,160,141,96*Math.max(.3,Math.abs(cy)),3,'rgba(10,30,10,.22)');if(dp>=0)rope();
    ptEl(c,44,140,10,3,'rgba(10,20,10,.35)');ptSpr(c,PTIM.bulbasaur,44,140+Math.round(cy),1);ptEl(c,276,140,10,3,'rgba(10,20,10,.35)');ptSpr(c,PTIM.bulbasaur,276,140+Math.round(cy),-1);
    for(const p of M.pl){if(!p.alive){if(M.t-p.dt<.9){const q=(M.t-p.dt)/.9;ptSpr(c,ptNat(p.k,p.sk),p.x-q*30,p.y+q*10,p.dir,1-q);}continue;}const z=this.ht(M,p);ptEl(c,p.x,p.y+1,8-z*.12,3,'rgba(10,20,10,.35)');ptRing(c,p.x,p.y+1,9,4,PTM[p.i].c,1);ptMS(M,c,p,{z,ns:1});p.lz=z;}
    if(dp<0)rope();},
  hi(M){ptMTagAll(M);if(M.sc)M.T(M.sc+'번',160,40,3,'#fff');}};

/* 7. 몇 마리일까? */
PMG.count={nm:'몇 마리일까?',ds:'지나가는 포켓몬 중 정해진 포켓몬만 세어 보세요. 세 문제, 빨리 맞힐수록 높은 순위!',ct:'pick',dur:39,not:1,ic:'psyduck',R:13,
  init(M){const P=['pikachu','eevee','psyduck','oddish','rattata','togepi','wooper','squirtle'];M.Q=[0,1,2].map(r=>{const L=P.slice();const a=[];for(let k=0;k<3;k++)a.push(L.splice(Math.floor(M.h(r*10+k,1)*L.length),1)[0]);const N=[4+Math.floor(M.h(r,2)*4)+r*2,3+Math.floor(M.h(r,3)*4)+r,2+Math.floor(M.h(r,4)*4)+r],A=[];
      N.forEach((n,k)=>{for(let j=0;j<n;j++){const q=r*200+k*40+j,dir=M.h(q,5)<.5?1:-1;A.push({k:a[k],t:.4+M.h(q,6)*(3.5+r*.3),y:74+M.h(q,7)*84,v:(95+M.h(q,8)*70+r*14)*dir});}});A.sort((x,y)=>x.y-y.y);
      const ok=N[0],pos=Math.floor(M.h(r,9)*4),base=Math.max(1,ok-pos);return {k:a[0],n:ok,A,c:[0,1,2,3].map(z=>base+z)};});M.pl.forEach(p=>{p.a=[null,null,null];p.sm=0;});},
  ph(M){const r=Math.min(2,Math.floor(Math.max(0,M.t)/this.R)),t=M.t-r*this.R;return {r,t,s:t<1.3?0:t<7.2?1:t<11.3?2:3};},
  ev(M,i,k,v){if(k!=='an')return;const p=M.pl[i];if(p.a[v[0]]!=null)return;p.a[v[0]]=v[1];p['z'+v[0]]=v[2];if(v[1]===M.Q[v[0]].n)p.sc++;p.sm+=v[1]===M.Q[v[0]].n?v[2]:5;if(!M.demo&&i===M.me)sfx('count');},
  own(M,p,dt,I){const s=this.ph(M);if(s.s!==2||p.a[s.r]!=null)return;let c=I.num||0;if(I.tap)for(let k=0;k<4;k++){const x=64+k*64;if(Math.abs(I.tap.x-x)<29&&Math.abs(I.tap.y-126)<24)c=k+1;}if(c)ptE(M,p.i,'an',[s.r,M.Q[s.r].c[c-1],Math.round((s.t-7.2)*100)/100]);},
  bot(M,p){const s=this.ph(M),b=p.b;if(s.s!==2)return null;if(b.r!==s.r){b.r=s.r;b.w=.8+Math.random()*2.4;const q=M.Q[s.r];b.c=Math.random()<.58-s.r*.06?q.c.indexOf(q.n)+1:1+Math.floor(Math.random()*4);}return {num:s.t-7.2>b.w?b.c:0};},
  tick(M){const s=this.ph(M);if(M.s0!==s.r*4+s.s){M.s0=s.r*4+s.s;if(!M.demo&&M.t>0){if(s.s===0)sfx('found');if(s.s===2)sfx('ready');if(s.s===3){const me=M.pl[M.me];sfx(me&&me.a[s.r]===M.Q[s.r].n?'win':'lose');}}}},
  done(){return false;},val(M,p){return p.sc*100-p.sm;},txt(M,p){return p.sc+'문제 정답';},tag(M,p){return p.sc+'점';},
  bg(M,c,x,y,w,h){for(let j=0;j<60-y;j++)ptRect(c,x,y+j,w,1,j<(60-y)*.4?'#7cc7f2':j<(60-y)*.7?'#93d3f5':'#b0e0f8');ptEl(c,70,64,110,18,'#7fb877');ptEl(c,270,64,120,22,'#8cc282');ptGrass(c,x,58,w,h);ptTrees(c,x-6,x+w+8,64);},
  draw(M,c){const s=this.ph(M),q=M.Q[s.r];if(s.s<=1){for(const a of q.A){const t=s.t-1.3-a.t;if(t<0)continue;const x=a.v>0?-30+a.v*t-M.ox*0:350+a.v*t;if(x<-40||x>360)continue;const im=PTIM[a.k],b=Math.round(Math.abs(Math.sin(t*13+a.y))*3);ptEl(c,x,a.y,7,2,'rgba(10,20,10,.3)');ptSpr(c,im,x,a.y-b,a.v>0?1:-1);}}
    if(s.s===0){ptRect(c,96,62,128,68,'#111');ptRect(c,98,64,124,64,'#fff4d6');ptEl(c,160,112,14,4,'rgba(20,16,30,.25)');ptSpr(c,PTIM[q.k],160,112,-1);}
    if(s.s>=2){for(let k=0;k<4;k++){const x=64+k*64,ok=s.s===3&&q.c[k]===q.n,me=M.pl[M.me],mine=me&&me.a[s.r]===q.c[k];ptRect(c,x-29,100,58,52,'#111');ptRect(c,x-26,103,52,46,ok?'#facc15':mine?'#93c5fd':'#fff4d6');ptRect(c,x-26,145,52,4,ok?'#d97706':mine?'#3b82f6':'#d6c49a');if(s.s===3)M.pl.filter(p=>p.a[s.r]===q.c[k]).forEach((p,j,L)=>ptSpr(c,ptNat(p.k,p.sk),x+(j-(L.length-1)/2)*14,101,-1));}ptSpr(c,PTIM[q.k],160,92,-1);}
    if(s.s===2)M.pl.forEach((p,i)=>{if(p.a[s.r]!=null)ptRect(c,118+i*24,160,14,4,PTM[i].c);});},
  hi(M){const s=this.ph(M),q=M.Q[s.r],J=chOf(q.k)&&PTNM[q.k];if(s.s===0){M.T(`문제 ${s.r+1}`,160,52,2,'#fde047');M.T(ptJo(J,'은','는')+' 몇 마리?',160,124,1,'#fff');}if(s.s===1)M.T(J+' 세는 중...',160,46,1,'#fff');if(s.s===2){M.T(J+' 몇 마리였나요? '+Math.ceil(11.3-s.t),160,58,2,'#fde047');}
    if(s.s>=2)q.c.forEach((n,k)=>{M.T(String(n),64+k*64,134,4,s.s===3&&n===q.n?'#fff':'#3b2a1a',null,s.s===3&&n===q.n?'#78350f':'#fff4d6');M.T(String(k+1),42+k*64,111,1,'#8a6538',null,'#fff4d6');});if(s.s===3)M.T('정답은 '+q.n+'마리!',160,58,2,'#fff');}};
const PTNM={pikachu:'피카츄',eevee:'이브이',psyduck:'고라파덕',oddish:'뚜벅쵸',rattata:'꼬렛',togepi:'토게피',wooper:'우파',squirtle:'꼬부기'};

/* 8. 번개 신호 */
PMG.react={nm:'번개 신호',ds:'피카츄가 번개를 치면 바로 누르세요! 따라큐에 속아서 누르면 실격이에요. 다섯 번 합계로 겨뤄요.',ct:'tap',dur:26,not:1,ic:'mimikyu',R:5.1,
  init(M){M.S=[0,1,2,3,4].map(r=>{const s=2+M.h(r,1)*1.9,f=M.h(r,2)<.55&&r>0?.9+M.h(r,3)*(s-1.7):null;return {s,f:f!=null&&f<s-.7?f:null};});M.pl.forEach((p,j)=>{p.r=[];p.x=160+(j-(M.pl.length-1)/2)*62;p.y=160;p.dir=j<M.pl.length/2?1:-1;p.sm=0;});},
  at(M){const r=Math.min(4,Math.floor(Math.max(0,M.t)/this.R));return {r,t:Math.max(0,M.t)-r*this.R,c:M.S[r]};},
  ev(M,i,k,v){if(k!=='rt')return;const p=M.pl[i];if(p.r[v[0]]!=null)return;p.r[v[0]]=v[1];p.sm+=v[1]<0?1500:v[1];if(!M.demo&&i===M.me)sfx(v[1]<0?'hurt':'shield');if(v[1]<0)p.st=.8;},
  tick(M){const a=this.at(M),s=a.t<a.c.s?(a.c.f&&a.t>a.c.f&&a.t<a.c.f+.55?1:0):a.t<a.c.s+.5?2:3;if(M.s0!==a.r*4+s){M.s0=a.r*4+s;if(s===2){M.shake=.25;if(!M.demo){sfx('bigboom');sfx('shot',null,null,'elec');}}if(s===1&&!M.demo)sfx('leap');}M.s=s;
    if(a.t>a.c.s+1.3)for(const p of M.pl)if(p.r[a.r]==null&&ptMLoc(M,p.i))ptE(M,p.i,'rt',[a.r,1500]);},
  own(M,p,dt,I){const a=this.at(M);if(p.r[a.r]!=null)return;if(I.press){if(a.t<.35)return;ptE(M,p.i,'rt',[a.r,a.t<a.c.s?-1:Math.round((a.t-a.c.s)*1000)]);}},
  bot(M,p){const a=this.at(M),b=p.b;if(b.q!==a.r){b.q=a.r;b.d=.26+Math.random()*.27;b.e=a.c.f&&Math.random()<.2?a.c.f+.2+Math.random()*.2:null;}return {press:(b.e&&a.t>b.e&&a.t<a.c.s)||a.t>a.c.s+b.d?1:0};},
  done(M){return M.pl.every(p=>p.r[4]!=null)&&M.t>this.R*4+M.S[4].s+1.2;},val(M,p){return -p.sm;},txt(M,p){return '합계 '+(p.sm/1000).toFixed(2)+'초';},tag(M,p){const n=p.r.filter(x=>x!=null).length;return n?(p.sm/1000).toFixed(2):'';},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.night,8);for(let k=0;k<5;k++){const X=30+k*66;ptEl(c,X,30+(k%2)*8,40,10,'#2a2352');ptEl(c,X+16,24+(k%2)*8,24,9,'#352c66');}ptGrass(c,x,118,w,h);c.globalAlpha=.45;ptRect(c,x,118,w,h,'#0c0826');c.globalAlpha=1;ptRect(c,x,117,w,2,'#1d3b2a');ptEl(c,160,118,38,9,'#4b4470');ptEl(c,160,116,36,8,'#6d64a0');},
  draw(M,c){const a=this.at(M),s=M.s||0;if(s===2){c.globalAlpha=.35;ptRect(c,-200,-60,800,320,'#fff');c.globalAlpha=1;for(const X of [92,160,228]){let x=X,y=-10;for(let k=0;k<9;k++){const nx=X+(ptH(k,X,Math.floor(M.t*20))-.5)*26,ny=y+14;for(let q=0;q<14;q++)ptRect(c,x+(nx-x)*q/14,y+q,4,2,'#fde047');for(let q=0;q<14;q++)ptRect(c,x+(nx-x)*q/14+1,y+q,2,2,'#fff');x=nx;y=ny;}}}
    if(s===1){const k=clamp((a.t-a.c.f)/.1,0,1);ptSpr(c,PTIM.mimikyu,160,118+Math.round((1-k)*12),-1);}
    else{ptSpr(c,PTIM.pikachu,160,116-(s===2?6:0),-1);if(s===0&&a.t>.5&&Math.floor(M.t*9)%4===0)for(const X of [149,172])ptRect(c,X+rnd(-2,2),104+rnd(-4,4),2,3,'#fde047');}
    for(const p of M.pl){ptMS(M,c,p,{y:p.y-(p.r[a.r]>0&&p.r[a.r]<1500&&a.t<a.c.s+1.1?4:0)});}},
  hi(M){const a=this.at(M);M.T(`${a.r+1} / 5`,160,30,1,'#c4b5fd');if(M.s===2)M.T('지금!',160,84,4,'#fde047');for(const p of M.pl){const v=p.r[a.r];p.lx=p.x;p.ly=p.y;if(v!=null)M.T(v<0?'실격!':v>=1500?'늦음':v+'ms',p.x,p.y-(p.ih||22)-14,1,v<0||v>=1500?'#fca5a5':'#fde047');}ptMTagAll(M);}};

/* 9. 밀어내기 한판 */
PMG.sumo={nm:'밀어내기 한판',ds:'얼음판 위에서 부딪쳐 상대를 밀어내세요. 버튼을 누르면 돌진! 얼음판은 점점 작아져요.',ct:'move',act:'돌진',pos:2,dur:50,ic:'hariyama',CX:160,CY:104,
  rad(M){return M.t<12?88:Math.max(26,88-(M.t-12)*2);},
  init(M){M.pl.forEach((p,j)=>{const a=-Math.PI/4+j*6.283/M.pl.length+(M.pl.length===2?Math.PI/4:0);p.x=160+Math.cos(a)*52;p.y=104+Math.sin(a)*52*.62;p.cd=0;p.vx=p.vy=0;});},
  ev(M,i,k){if(k==='ds'){const p=M.pl[i];p.dsT=M.t;ptMFx(M,p.x,p.y,['#fff','#bae6fd'],8,40);if(!M.demo)sfx('dash');}if(k==='bp'){const p=M.pl[i];if(!M.demo)sfx('hit');M.shake=Math.max(M.shake,.08);ptMFx(M,p.x,p.y-10,['#fff','#fde047'],8,70);}},
  own(M,p,dt,I){p.cd=Math.max(0,p.cd-dt);const A=230;p.vx+=I.mx*A*dt;p.vy+=I.my*A*dt;const d=Math.pow(.32,dt);p.vx*=d;p.vy*=d;const s=Math.hypot(p.vx,p.vy);if(s>165){p.vx*=165/s;p.vy*=165/s;}
    if(Math.hypot(I.mx,I.my)>.2){p.fx=I.mx;p.fy=I.my;}if(I.press&&p.cd<=0){/* 가만히 서 있어도 마지막으로 보던 쪽으로 돌진 */const mx=I.mx||I.my?I.mx:p.fx!=null?p.fx:p.dir,my=I.mx||I.my?I.my:p.fy||0,l=Math.hypot(mx,my)||1;p.vx+=mx/l*105;p.vy+=my/l*105;p.cd=1.5;ptE(M,p.i,'ds',0);}
    if(Math.abs(I.mx)>.1)p.dir=I.mx>0?1:-1;p.walk=I.mx||I.my?p.walk+dt*10:0;
    for(const o of M.pl){if(o===p||!o.alive)continue;const dx=p.x-o.x,dy=(p.y-o.y)/.62,l=Math.hypot(dx,dy)||1;if(l>=19)continue;const nx=dx/l,ny=dy/l,rel=(o.vx-p.vx)*nx+(o.vy-p.vy)*ny;p.x+=nx*(19-l)*.5;p.y+=ny*(19-l)*.5*.62;if(rel>0&&!(M.t-(p['h'+o.i]||-1)<.12)){p['h'+o.i]=M.t;p.vx+=nx*(rel*1.02+26);p.vy+=ny*(rel*1.02+26);if(rel>40)ptE(M,p.i,'bp',0);}}
    p.x+=p.vx*dt;p.y+=p.vy*dt*.62;if(Math.hypot(p.x-this.CX,(p.y-this.CY)/.62)>this.rad(M)+3)ptE(M,p.i,'die',Math.round(M.t*10)/10);},
  bot(M,p,dt){const b=p.b,R=this.rad(M),ex=p.x-this.CX,ey=(p.y-this.CY)/.62,er=Math.hypot(ex,ey);b.t=(b.t||0)-dt;if(b.o==null||b.t<=0||!M.pl[b.o].alive){let bs=1e9;for(const q of M.pl)if(q!==p&&q.alive){const s=Math.hypot(q.x-p.x,q.y-p.y)+Math.random()*40;if(s<bs){bs=s;b.o=q.i;}}b.t=1.2;}
    const out=er+(p.vx*ex+p.vy*ey)/(er||1)*.5;if(out>R*.78)return {mx:-ex/(er||1),my:-ey/(er||1),press:0};const o=M.pl[b.o||0],dx=o.x-p.x,dy=(o.y-p.y)/.62,l=Math.hypot(dx,dy)||1;return {mx:dx/l*.8,my:dy/l*.8,press:l<44&&Math.random()<dt*2.2&&er<R*.6?1:0};},
  bg(M,c,x,y,w,h){ptTex(c,x,y,w,h,PTL.sea,4);},
  draw(M,c){const R=this.rad(M),x=this.CX,y=this.CY;for(let k=0;k<26;k++){const X=ptH(k,1,6)*400-40,Y=ptH(k,2,6)*180;if((M.t*.4+ptH(k,3,6)*2)%2<.8)ptRect(c,X,Y,8,1,'rgba(255,255,255,.35)');}
    ptEl(c,x,y+7,R+1,R*.62+1,'#123c5c');ptEl(c,x,y+5,R,R*.62,'#5f9cbd');ptEl(c,x,y,R,R*.62,'#8fc3dc');ptEl(c,x,y-1,R-2,R*.62-2,'#d3ecf7');ptRing(c,x,y-1,R*.62,R*.38,'#a9d0e3',2);ptEl(c,x,y-1,4,3,'#a9d0e3');for(const [a,b] of [[-.5,-.4],[.2,-.6],[-.2,.5],[.55,.2]])ptRect(c,x+a*R,y+b*R*.62,9,1,'#fff');
    if(M.t>11&&M.t<50&&Math.floor(M.t*4)%2)ptRing(c,x,y,R,R*.62,'#fff',1);
    for(const p of M.pl)if(!p.alive&&M.t-p.dt<.7){const k=(M.t-p.dt)/.7;ptRing(c,p.x,p.y+4,6+k*12,3+k*6,'#e0f2fe',1);ptSpr(c,ptNat(p.k,p.sk),p.x,p.y+k*12,p.dir,1-k,1-k*.6,1-k*.6);}
    M.pl.filter(p=>p.alive).sort((a,b)=>a.y-b.y).forEach(p=>{if(p.dsT&&M.t-p.dsT<.25){c.globalAlpha=.35;ptSpr(c,ptNat(p.k,p.sk),p.x-p.vx*.05,p.y-p.vy*.03,p.dir);c.globalAlpha=1;}ptMS(M,c,p);});ptEl(c,292,84,10,3,'#5f9cbd');ptEl(c,292,82,14,5,'#d3ecf7');ptSpr(c,PTIM.hariyama,292,82,-1);},
  hi(M){ptMTagAll(M);if(M.t>10.5&&M.t<13)M.T('얼음이 녹기 시작해요!',160,44,2,'#fde047');}};

/* 10. 흔들풍손 띄우기 */
PMG.mash={nm:'흔들풍손 띄우기',ds:'마구 연타해서 흔들풍손을 별까지 띄우세요! 쉬면 내려와요.',ct:'tap',dur:18,ic:'drifloon',
  init(M){M.pl.forEach((p,j)=>{p.x=160+(j-(M.pl.length-1)/2)*70;p.y=166;p.v=0;p.vv=0;p.lp=-9;p.dir=j<M.pl.length/2?1:-1;});},
  ev(M,i,k,v){if(k==='v'){const p=M.pl[i];if(!ptMLoc(M,i)){if(v>p.v)p.lp=M.t;p.v=v;}}},
  own(M,p,dt,I){const n=Math.min(I.n||0,2);if(n&&M.t-p.lp>.055){p.v+=1.75*n;p.lp=M.t;if(p.i===M.me)sfx('ui');}p.v=Math.max(0,p.v-3.4*dt);p.sv=(p.sv||0)-dt;if(p.sv<=0){p.sv=.12;ptE(M,p.i,'v',Math.round(p.v*10)/10);}if(p.v>=100){p.v=100;ptE(M,p.i,'fin',Math.round(M.t*100)/100);}},
  bot(M,p,dt){const b=p.b;b.a=(b.a||0)+dt*(5.6+b.r*3.2+Math.sin(M.t*2+p.i)*1);if(b.a>=1){b.a-=1;return {n:1};}return {n:0};},
  done(M){return M.pl.every(p=>p.ft!=null);},val(M,p){return p.ft!=null?1e4-p.ft:p.v;},txt(M,p){return p.ft!=null?p.ft.toFixed(2)+'초':Math.round(p.v)+'%';},tag(M,p){return p.ft!=null?'도착':Math.round(p.v)+'%';},
  bg(M,c,x,y,w,h){const L=['#2b2a6b','#3a3f8f','#4c5fb0','#6484c9','#83a9de','#a9cbef','#cfe5f8'];for(let j=0;j<h;j++){const k=Math.min(6,Math.floor((j/h)*7+(ptH(j,1,2)-.5)*.3));ptRect(c,x,y+j,w,1,L[Math.max(0,k)]);}for(let k=0;k<40;k++)ptRect(c,x+ptH(k,1,3)*w,y+ptH(k,2,3)*h*.4,1,1,'#fff');for(const [a,b] of [[40,70],[250,86],[150,112],[-40,100],[340,60]]){ptEl(c,a,b,16,5,'#eef6fd');ptEl(c,a-6,b-4,8,5,'#eef6fd');ptEl(c,a+7,b-4,9,6,'#eef6fd');}ptGrass(c,x,158,w,h);ptRect(c,x,157,w,2,'#3f7a43');},
  draw(M,c){for(const p of M.pl){p.vv+=(p.v-p.vv)*.2;const y=136-p.vv/100*72,x=p.x,sw=Math.round(Math.sin(M.t*3+p.i)*2);ptRect(c,x+24,44,5,102,'#111');ptRect(c,x+25,45,3,100,'#2a2140');const h=Math.round(100*p.vv/100);ptRect(c,x+25,145-h,3,h,PTM[p.i].c);
      const st=p.ft!=null;ptPx(c,['....k....','...kyk...','kkkyyykkk','kyyyyyyyk','.kyyyyyk.','..kyyyk..','.kyykyyk.','.kyk.kyk.','.kk...kk.'],Math.round(x-4),33,{k:'#3b2a05',y:st&&Math.floor(M.t*8)%2?'#fff':'#fde047'});
      const push=M.t-p.lp<.07;for(let q=y+2;q<146;q+=3)ptRect(c,x+sw*(1-(q-y)/(146-y)),q,1,2,'#e5e7eb');ptSpr(c,PTIM.drifloon,x+sw,y+(push?-1:0),-1,1,push?1.12:1,push?.92:1);ptMS(M,c,p,{y:p.y+(push?1:0)});p.lx=p.x;p.ly=p.y;}},
  hi(M){ptMTagAll(M);const me=M.pl[M.me];if(me&&me.ft==null&&M.t>=0&&M.t<4&&Math.floor(M.t*6)%2)M.T('연타!',me.x,120,2,'#fde047');}};

/* ---------- 설명 · 결과 화면 ---------- */
const PTHOW={move:['움직이기: 방향키 / WASD','화면을 끌어서 움직이기'],tap:['스페이스바 또는 클릭','화면 아무 곳이나 터치'],hold:['스페이스바를 누르고 있기','화면을 누르고 있기'],pick:['클릭 또는 숫자 1~4','답을 터치']};
function ptMEnter(ph,d,S){
  if(ph==='mgi'){PT.M=ptMNew(d.g,d.seed%1000+7,1);sfx('super');ptMReady();return;}
  if(ph==='mg'){PIN.mv=null;PIN.hold=0;PIN.press=0;PIN.num=0;PIN.tap=null;PT.M=ptMNew(d.g,d.seed,0);return;}
  /* 결과 */
  const g=PMG[d.g],me=ptMe(),mr=d.L.find(o=>o.s===me);if(!PT.M)PT.M=ptMNew(d.g,d.L.length,0);$('#ptMH').style.display='none';sfx(mr&&mr.r===1?'win':'found');
  ptPanel(`<div class="ptfin sm"><div class="ptfh">${g.nm} 결과</div><div class="ptfl">${d.L.map((o,k)=>{const p=S.pl[o.s];return `<div class="ptfr r${o.r}" style="--c:${PTM[o.s].c};animation-delay:${k*.12}s"><b>${o.r}위</b><img class="px" src="${ptPor(p.k,p.sk)}"><span>${ptTag(o.s)} ${esc(p.nm)}</span><small>${esc(o.x)}</small><em>${ptImg('cap')} +${o.p}</em></div>`;}).join('')}</div></div>`);
}
function ptMReady(){const S=PT.st,d=S.d,g=PMG[d.g],me=ptMe(),ok=(d.got||[]).includes(me),touch=('ontouchstart' in window)||navigator.maxTouchPoints>0,how=(g.how||PTHOW[g.ct])[touch?1:0]+(g.act?(touch?` · 오른쪽 버튼: ${g.act}`:` · 스페이스바: ${g.act}`):'');
  ptPanel(`<div class="ptmi"><div class="ptmi-k">미니게임</div><div class="ptmi-n">${ptImg(g.ic,'cb')} ${g.nm}</div><div class="ptmi-d">${g.ds}</div><div class="ptmi-h">${how}</div><div class="ptmi-r">${S.pl.map(p=>`<span class="${(d.got||[]).includes(p.i)?'ok':''}">${ptTag(p.i)}${(d.got||[]).includes(p.i)?'✓':'…'}</span>`).join('')}</div><button class="btn sm" id="ptRd" ${ok||me<0?'disabled':''}>${ok?'기다리는 중':'준비 완료!'}</button></div>`);
  $('#ptRd').onclick=()=>{$('#ptRd').disabled=true;ptSay(1);};}
