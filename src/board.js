/* =====================================================================
   조롤 파티 · 보드 그림과 화면(HUD)
   ===================================================================== */
/* 칸: [x, y, 종류, 다음 칸들] — 종류: start plus minus event shop */
const PTX0=96;/* 왼쪽 여백: 플레이어 카드가 길을 가리지 않게 */
const PTB=(()=>{const L=[
 [88,328,'start',[1]],[136,336,'plus',[2]],[184,328,'plus',[3]],[232,336,'minus',[4]],[280,328,'event',[5,29]],[328,336,'plus',[6]],[376,328,'shop',[7]],[424,336,'plus',[8]],
 [472,328,'event',[9]],[520,320,'minus',[10]],[558,286,'plus',[11]],[568,240,'plus',[12]],[554,194,'event',[13]],[568,146,'plus',[14]],[544,102,'minus',[15]],[500,78,'shop',[16]],
 [452,86,'plus',[17]],[404,74,'event',[18]],[356,82,'plus',[19]],[308,74,'minus',[20]],[260,84,'plus',[21,33]],[212,74,'event',[22]],[164,82,'plus',[23]],[118,76,'minus',[24]],
 [82,108,'plus',[25]],[66,154,'event',[26]],[80,200,'plus',[27]],[66,246,'minus',[28]],[80,290,'plus',[0]],
 [298,280,'minus',[30]],[322,232,'event',[31]],[312,182,'minus',[32]],[342,134,'plus',[18]],
 [246,136,'plus',[34]],[210,176,'shop',[35]],[164,206,'event',[36]],[114,226,'minus',[27]]];
 return {W:640+PTX0,H:400,N:L.map(([x,y,k,n])=>({x:x+PTX0,y,k,n})),img:null,trees:[]};})();
const PTK={start:{nm:'출발',c:'#16a34a',e:'#14532d'},plus:{nm:'획득',c:'#2f7de1',e:'#1e3a8a'},minus:{nm:'손실',c:'#b4232a',e:'#5f1217'},event:{nm:'이벤트',c:'#8b5cf6',e:'#4c1d95'},shop:{nm:'상점',c:'#f59e0b',e:'#92400e'}};
const PTIM={};for(const k in PTA){const im=new Image();im.src=PTA[k];PTIM[k]=im;}
const ptH=(x,y,s)=>{let h=(x*374761393+y*668265263+(s||0)*1274126177)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const ptHex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
/* 박스 스프라이트를 원본 해상도로 되돌리기 (게임 그림은 3~4배로 키운 것) */
const PTN={};
function ptNat(k,sk){const id=k+'|'+(sk||0);if(PTN[id])return PTN[id];const c=chOf(k),im=sk?(sk==='s'?IMGS[k]:IMGX[k+'_'+sk])||IMG[k]:IMG[k];if(!im||!im.ok)return null;
  const w=im.width,h=im.height,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');x.drawImage(im,0,0);const D=new Uint32Array(x.getImageData(0,0,w,h).data.buffer);
  let f=1;for(const q of [5,4,3,2]){if(w%q||h%q)continue;let ok=true;for(let j=0;j<h&&ok;j++)for(let i=0;i<w;i++)if(D[j*w+i]!==D[(j-j%q)*w+i-i%q]){ok=false;break;}if(ok){f=q;break;}}
  if(f===1)f=w>70?3:1;
  let of=.5;if(f===5){f=10/3;of=.2;}/* 5배 그림(스티브)은 원본이 12x16 뿐이라 너무 작음 → 다른 포켓몬과 비슷한 18x24 로. of 는 얼굴이 또렷하게 나오는 자리 */
  const nw=Math.round(w/f),nh=Math.round(h/f);let x0=nw,x1=0,y0=nh,y1=0;const at=(i,j)=>D[Math.min(h-1,Math.floor((j+of)*f))*w+Math.min(w-1,Math.floor((i+of)*f))];
  for(let j=0;j<nh;j++)for(let i=0;i<nw;i++)if(at(i,j)>>>24>40){x0=Math.min(x0,i);x1=Math.max(x1,i);y0=Math.min(y0,j);y1=Math.max(y1,j);}
  if(x1<x0)return null;const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;const oc=o.getContext('2d'),od=oc.createImageData(o.width,o.height),O=new Uint32Array(od.data.buffer);
  for(let j=0;j<o.height;j++)for(let i=0;i<o.width;i++)O[j*o.width+i]=at(i+x0,j+y0);oc.putImageData(od,0,0);o.rf=!!c.rface;return PTN[id]=o;}
/* 스프라이트 한 장: 발밑(x,y) 기준, dir 1=오른쪽 보기 */
function ptSpr(c,im,x,y,dir,al,sx,sy){if(!im||!im.width)return;const w=im.width*(sx||1),h=im.height*(sy||1),flip=dir>0?!im.rf:!!im.rf;c.save();if(al!=null)c.globalAlpha*=al;c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);c.drawImage(im,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));c.restore();}
const ptRect=(c,x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
/* 픽셀 타원 (안티에일리어싱 없음) */
function ptEl(c,cx,cy,rx,ry,f){c.fillStyle=f;cx=Math.round(cx);cy=Math.round(cy);for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.3)*(ry+.3)))));c.fillRect(cx-w,cy+y,w*2+1,1);}}
function ptRing(c,cx,cy,rx,ry,f,th){th=th||1;for(let y=-Math.floor(ry);y<=ry;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/((ry+.3)*(ry+.3))))),yi=y,ii=Math.abs(yi)<=ry-th?Math.floor((rx-th)*Math.sqrt(Math.max(0,1-(y*y)/((ry-th+.3)*(ry-th+.3))))):-1;c.fillStyle=f;if(ii<0)c.fillRect(Math.round(cx)-w,Math.round(cy)+y,w*2+1,1);else{c.fillRect(Math.round(cx)-w,Math.round(cy)+y,w-ii,1);c.fillRect(Math.round(cx)+ii+1,Math.round(cy)+y,w-ii,1);}}}
function ptPx(c,rows,x,y,pal){for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){const q=pal[rows[j][i]];if(q){c.fillStyle=q;c.fillRect(x+i,y+j,1,1);}}}
const PXI={minus:['.......','.......','wwwwwww','wwwwwww','.......','.......'],
 q:['.wwww..','ww..ww.','....ww.','...ww..','...ww..','.......','...ww..'],
 bag:['..kkk..','.k...k.','wwwwwww','wrrwrrw','wwwwwww','wrrwrrw','wwwwwww'],
 flag:['kwwww..','kwwwwww','kwwww..','k......','k......','k......']};
/* 주사위 도트 */
const PIPS={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
function ptDie(c,x,y,n,gold){x=Math.round(x);y=Math.round(y);const B=gold?['#a3e635','#65a30d','#d9f99d']:['#ffffff','#b8c0d0','#ffffff'];
  ptRect(c,x-8,y-9,16,18,'#16131f');ptRect(c,x-9,y-8,18,16,'#16131f');ptRect(c,x-8,y-8,16,16,B[1]);ptRect(c,x-8,y-8,15,13,B[0]);ptRect(c,x-7,y-7,13,1,B[2]);
  for(const [i,j] of PIPS[n]||[])ptRect(c,x-6+i*5,y-6+j*4,3,3,n===1?'#dc2626':'#16131f');}
const PTG={snow:['#a9c6dc','#c8deec','#e0edf6','#f6fafd'],sand:['#d3b67c','#e2c992','#eedaa9','#f6e8c2'],pg:['#a87f4c','#c59b63','#d6b27a','#e3c592'],ps:['#8fa9bf','#a9bfd1','#bccfde','#cfdee9'],pd:['#a27c49','#b8935c','#c8a66f','#d5b683']};
function ptBiome(x,y){x-=PTX0;const n=(ptH(x>>1,y>>1,3)-.5)*12+Math.sin(x/19)*5+Math.sin(y/15)*5;if(x-1.3*y+n>212)return 's';if(.35*x+y+n>438)return 'd';return 'g';}
function ptWater(x,y){x-=PTX0;const w=Math.sin(x/11)*2+Math.sin(y/9+x/23)*2;if(Math.pow((x-462)/76,2)+Math.pow((y-198)/44,2)<1+w*.02)return 1;if(.35*x+y>470&&(y+w>364||x+w>612))return 1;return 0;}
function ptBuild(){
  if(PTB.img)return true;if(!TI.g0.complete||!TI.g0.width||!TI.water.width)return false;
  const W_=PTB.W,H_=PTB.H,cv=document.createElement('canvas');cv.width=W_;cv.height=H_;const c=cv.getContext('2d'),px=im=>{const q=document.createElement('canvas');q.width=im.width;q.height=im.height;const x=q.getContext('2d');x.drawImage(im,0,0);return x.getImageData(0,0,im.width,im.height).data;};
  const T0=px(TI.g0),T1=px(TI.g1),TF=px(TI.gf),TW=px(TI.water);let lo=999,hi=0;for(const t of [T0,T1])for(let i=0;i<t.length;i+=4){const l=t[i]*.3+t[i+1]*.6+t[i+2]*.1;lo=Math.min(lo,l);hi=Math.max(hi,l);}
  /* 길까지의 거리 */
  const D=new Float32Array(W_*H_).fill(99);PTB.N.forEach(a=>a.n.forEach(j=>{const b=PTB.N[j],x0=Math.max(0,Math.min(a.x,b.x)-34),x1=Math.min(W_-1,Math.max(a.x,b.x)+34),y0=Math.max(0,Math.min(a.y,b.y)-34),y1=Math.min(H_-1,Math.max(a.y,b.y)+34),dx=b.x-a.x,dy=b.y-a.y,l2=dx*dx+dy*dy;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/l2,0,1),d=Math.hypot(x-a.x-dx*t,y-a.y-dy*t),i=y*W_+x;if(d<D[i])D[i]=d;}}));
  PTB.D=D;const G_={};for(const k in PTG)G_[k]=PTG[k].map(ptHex);const im=c.createImageData(W_,H_),o=im.data,WT=new Uint8Array(W_*H_);
  for(let y=0;y<H_;y++)for(let x=0;x<W_;x++)WT[y*W_+x]=ptWater(x,y);PTB.WT=WT;
  for(let y=0;y<H_;y++)for(let x=0;x<W_;x++){const i=y*W_+x,tx=x>>4,ty=y>>4,h=ptH(tx,ty,1),b=ptBiome(x,y),t=b==='g'&&h<.09?TF:h<.5?T0:T1,q=((y&15)*16+(x&15))*4;let r=t[q],g=t[q+1],bl=t[q+2];
    const L=clamp((r*.3+g*.6+bl*.1-lo)/(hi-lo||1),0,1);
    if(WT[i]){const w=((y&15)*16+(x&15))*4;r=TW[w];g=TW[w+1];bl=TW[w+2];const n=(dx,dy)=>{const X=x+dx,Y=y+dy;return X<0||Y<0||X>=W_||Y>=H_||WT[Y*W_+X];};
      if(!n(0,-1)||!n(0,-2)){r*=.55;g*=.6;bl*=.72;}else if(!n(0,-3)||!n(0,1)||!n(1,0)||!n(-1,0)){r=225;g=241;bl=252;}
    }else{const pn=D[i]+(ptH(x>>1,y>>1,9)-.5)*2.6;
      if(pn<9.5){const P=G_[b==='s'?'ps':b==='d'?'pd':'pg'],e=pn>8?0:ptH(x>>1,y>>1,5)<.12?1:ptH(x,y,6)<.05?3:2;[r,g,bl]=P[e];}
      else if(b!=='g'){const P=G_[b==='s'?'snow':'sand'],e=L<.28?1:L<.6?2:3;[r,g,bl]=P[ptH(x>>1,y>>1,8)<.02?0:e];}
      const sh=(X,Y)=>X>=0&&Y>=0&&X<W_&&Y<H_&&WT[Y*W_+X];if(sh(x,y+1)||sh(x,y+2)){r*=.78;g*=.78;bl*=.72;}}
    o[i*4]=r;o[i*4+1]=g;o[i*4+2]=bl;o[i*4+3]=255;}
  c.putImageData(im,0,0);PTB.N.forEach((n,i)=>ptPlate(c,n,i));
  /* 눈 쌓인 나무 */
  const sn=src=>{const q=document.createElement('canvas');q.width=src.width;q.height=src.height;const x=q.getContext('2d');x.drawImage(src,0,0);const d=x.getImageData(0,0,q.width,q.height),a=d.data;for(let k=0;k<a.length;k+=4){if(!a[k+3])continue;const l=a[k]*.3+a[k+1]*.6+a[k+2]*.1,g=a[k+1]>a[k]*.98&&a[k+1]>a[k+2]*.9;if(!g&&l<70)continue;const C=l>92?[244,250,253]:l>72?[196,217,230]:l>54?[118,156,168]:[a[k]*.8,a[k+1]*.85,a[k+2]*1.25+10];a[k]=C[0];a[k+1]=C[1];a[k+2]=C[2];}x.putImageData(d,0,0);return q;};
  const PN=[TI.pineA,TI.pineB,TI.pineC],PS=PN.map(sn),Q=[];const far=(x,y,r)=>{for(let a=-r;a<=r;a+=6)for(let b=-r;b<=r;b+=6){const X=x+a,Y=y+b;if(X>=0&&Y>=0&&X<W_&&Y<H_&&WT[Y*W_+X])return false;}return true;};
  const NP=[[462,204,'lapras',1],[124,168,'snorlax'],[560,44,'delibird'],[592,336,'squirtle'],[250,206,'oddish'],[402,262,'psyduck'],[34,60,'eevee'],[196,250,'togepi']].map(a=>(a[0]+=PTX0,a));
  for(let y=18;y<H_+16;y+=15)for(let x=6;x<W_;x+=19){const X=Math.round(x+(ptH(x,y,11)-.5)*12),Y=Math.round(y+(ptH(x,y,12)-.5)*8),i=clamp(Y,0,H_-1)*W_+clamp(X,0,W_-1),b=ptBiome(X,Y),cl=Math.sin(X/37)+Math.cos(Y/29)+(ptH(x,y,13)-.5)*1.7,ed=X<44+PTX0||Y<44||X>W_-34;
    if(D[i]<19||(Y<H_-4&&D[Math.min(H_-1,Y+2)*W_+clamp(X,0,W_-1)]<19)||!far(X,Math.min(Y,H_-1),8)||NP.some(n=>Math.hypot(n[0]-X,n[1]-Y)<30))continue;let dn=99;for(let k=4;k<26;k+=4){const j=(Y-k)*W_+X;if(Y-k>0)dn=Math.min(dn,D[j]);}if(dn<12)continue;
    if(b==='d'){if(ptH(x,y,14)<.16)Q.push({im:TI.rock,x:X,y:Y});continue;}
    if(cl>(ed?-.6:.35))Q.push({im:(b==='s'?PS:PN)[Math.floor(ptH(x,y,15)*3)],x:X,y:Y});else if(b==='g'&&ptH(x,y,16)<.1)Q.push({im:TI.bush,x:X,y:Y});}
  PTB.N.forEach((n,i)=>{if(n.k==='shop')Q.push({stall:1,x:n.x+(i===34?-34:0),y:n.y+(i===6?40:i===34?-2:-16)});});
  for(const [x,y,k,w] of NP)Q.push({npc:k,x,y,w});Q.sort((a,b)=>a.y-b.y);PTB.trees=Q;PTB.img=cv;return true;
}
function ptPlate(c,n,i){const K=PTK[n.k],x=n.x,y=n.y,rx=n.k==='start'?17:13,ry=n.k==='start'?11:8;
  ptEl(c,x,y+4,rx+1,ry+1,'rgba(20,16,30,.35)');ptEl(c,x,y+3,rx+1,ry+1,'#2a1d12');ptEl(c,x,y+2,rx,ry,'#a08a66');ptEl(c,x,y,rx+1,ry+1,'#2a1d12');ptEl(c,x,y,rx,ry,'#fff4d6');ptEl(c,x,y,rx-2,ry-2,K.e);ptEl(c,x,y-1,rx-2,ry-2,K.c);
  if(n.k==='plus'){ptCap(c,x-3,y-1);ptRect(c,x+4,y-2,5,1,'#fff');ptRect(c,x+6,y-4,1,5,'#fff');}
  else if(n.k==='minus')ptRect(c,x-5,y-2,11,3,'#fff');
  else if(n.k==='event')ptPx(c,PXI.q,x-3,y-5,{w:'#fff'});
  else if(n.k==='shop')ptPx(c,PXI.bag,x-3,y-5,{w:'#fff',k:'#3b1d06',r:'#dc2626'});
  else ptPx(c,PXI.flag,x-3,y-5,{w:'#fff',k:'#0b2a14'});}
/* 작은 금뚜껑 (7x7) */
function ptCap(c,x,y){ptPx(c,['..kkk..','.kYYYk.','kYyyYok','kYyYyok','kYYyook','.kooOk.','..kkk..'],x-3,y-3,{k:'#5b3a0a',Y:'#fde68a',y:'#f2b632',o:'#d18a1c',O:'#a86512'});}
function ptStall(c,x,y){x=Math.round(x)-17;y=Math.round(y)-30;ptRect(c,x+2,y+10,2,20,'#5b3a1e');ptRect(c,x+30,y+10,2,20,'#5b3a1e');ptRect(c,x,y,34,11,'#2a1d12');for(let i=0;i<8;i++){ptRect(c,x+1+i*4,y+1,4,8,i%2?'#f8fafc':'#0f8a7e');ptRect(c,x+1+i*4,y+9,4,1,i%2?'#cbd5e1':'#0b5f57');}
  ptSpr(c,PTIM.kecleon,x+17,y+27,-1);ptRect(c,x+1,y+22,32,9,'#2a1d12');ptRect(c,x+2,y+23,30,3,'#d8a566');ptRect(c,x+2,y+26,30,4,'#a8713c');for(const [i,q] of [[5,'#ef4444'],[13,'#facc15'],[21,'#38bdf8']])ptRect(c,x+i,y+20,4,3,q);}

/* ---------- 화면 ---------- */
let PTCV=null,ptx=null;const PLO=document.createElement('canvas');let plo=PLO.getContext('2d');let PK=1,PVW=320,PVH=180;
function ptSize(minW,minH){if(!PTCV){PTCV=$('#ptCv');ptx=PTCV.getContext('2d');ptInput();}
  const cw=Math.round(W*DPR),ch=Math.round(H*DPR);if(PTCV.width!==cw||PTCV.height!==ch){PTCV.width=cw;PTCV.height=ch;}
  const a=W/H;if(a>=minW/minH){PVH=minH;PVW=Math.ceil(minH*a);}else{PVW=minW;PVH=Math.ceil(minW/a);}
  if(PLO.width!==PVW||PLO.height!==PVH){PLO.width=PVW;PLO.height=PVH;}PK=H/PVH;plo.setTransform(1,0,0,1,0,0);plo.imageSmoothingEnabled=false;plo.globalAlpha=1;}
function ptBlit(){ptx.setTransform(1,0,0,1,0,0);ptx.imageSmoothingEnabled=PK*DPR<1;ptx.drawImage(PLO,0,0,PVW*PK*DPR,PVH*PK*DPR);ptx.setTransform(DPR,0,0,DPR,0,0);}
/* 글자는 화면 해상도로 위에 따로 그림 (x,y 는 저해상도 좌표) */
const ptU=()=>Math.max(1,Math.round(H/400));/* 도트 글꼴이라 정수배로만 키움 */
function ptT(s,x,y,n,col,al,ol){const o=ctx;ctx=ptx;ptext(s,x*PK,y*PK,11*(n||1)*ptU(),col||'#fff',al,ol);ctx=o;}
function ptView(){return PT.V||(PT.V={pos:[],cam:{x:88+PTX0,y:300},pop:[],fx:[],dice:null,map:false,left:null,shake:0,t:0});}
const PSLOT=[null,[[0,0]],[[-10,0],[10,0]],[[-12,3],[12,3],[0,-5]],[[-12,-4],[11,-4],[-6,6],[13,6]]];
function ptSlot(i){const S=PT.st,nd=S.pl[i].nd,L=S.pl.filter(p=>p.nd===nd).map(p=>p.i),s=PSLOT[L.length][L.indexOf(i)],n=PTB.N[nd];return [n.x+s[0],n.y+s[1]+2];}
function ptPop(i,txt,col,ic){const V=ptView();V.pop.push({i,txt,col,ic,t:0});}
function ptBoom(x,y,cols,n,v){const V=ptView();for(let k=0;k<(n||14);k++){const a=Math.random()*6.28,s=(v||60)*(.4+Math.random());V.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,g:160,t:.4+Math.random()*.4,c:pick(cols),r:Math.random()<.5?1:2});}}
/* 나무·상점·구경꾼 하나 그리기 */
function ptDeco(c,t,tm){
    if(t.stall){ptStall(c,t.x,t.y);return;}
    if(t.npc){const b=Math.round(Math.sin(tm*2+t.x)*.8);if(t.w){ptEl(c,t.x,t.y+1,17,4,'rgba(255,255,255,.35)');ptSpr(c,PTIM[t.npc],t.x,t.y+b,-1);}else{ptEl(c,t.x,t.y,8,3,'rgba(20,16,30,.3)');ptSpr(c,PTIM[t.npc],t.x,t.y+(t.npc==='snorlax'?0:Math.min(0,b)),-1);if(t.npc==='snorlax')for(let k=0;k<2;k++){const f=(tm*.6+k*.5)%1;c.globalAlpha=1-f;ptPx(c,['wwww','..w.','.w..','wwww'],Math.round(t.x-14-f*8),Math.round(t.y-30-f*14),{w:'#fff'});c.globalAlpha=1;}}return;}
    c.drawImage(t.im,Math.round(t.x-t.im.width/2),Math.round(t.y-t.im.height+3));}
function ptWaves(c,tm){
  for(let k=0;k<46;k++){const X=Math.floor(ptH(k,1,40)*PTB.W),Y=Math.floor(ptH(k,2,40)*PTB.H),f=(tm*.5+ptH(k,3,40)*3)%3;if(f>1.1)continue;const i=Y*PTB.W+X;if(!PTB.WT[i]||!PTB.WT[i-3*PTB.W]||!PTB.WT[i+8])continue;c.fillStyle='rgba(255,255,255,.5)';c.fillRect(X,Y,Math.round(3+f*4),1);}
}
function ptFrame(dt){
  if(!PT.on||G||!PT.st)return;const sc=$('#party');if(!sc.classList.contains('on'))return;
  if(PT.M&&/^mg/.test(PT.st.ph)){ptMFrame(dt);return;}
  const S=PT.st,V=ptView();V.t+=dt;if(!ptBuild())return;
  const z=V.map||S.ph==='final'?1:0;ptSize(z?PTB.W:300,z?PTB.H+(S.ph==='final'?0:62):220);
  const c=plo,el=(performance.now()-PT.phT)/1000;
  /* 말 위치 */
  S.pl.forEach((p,i)=>{const q=V.pos[i]||(V.pos[i]={x:0,y:0,h:0,dir:-1,new:1}),[tx,ty]=ptSlot(i);if(q.new){q.x=tx;q.y=ty;q.new=0;}
    if(q.tw){q.tw.t+=dt;const k=clamp(q.tw.t/q.tw.d,0,1);q.x=q.tw.x0+(tx-q.tw.x0)*k;q.y=q.tw.y0+(ty-q.tw.y0)*k;q.h=Math.sin(Math.PI*k)*q.tw.h;if(k>=1){q.tw=null;q.h=0;}}
    else{q.x+=(tx-q.x)*Math.min(1,dt*10);q.y+=(ty-q.y)*Math.min(1,dt*10);}q.gone=Math.max(0,(q.gone||0)-dt);});
  /* 카메라 */
  let foc=S.d&&S.d.s!=null?V.pos[S.d.s]:S.d&&S.d.a!=null&&V.pos[S.d.a]?V.pos[S.d.a]:S.stage==='turn'&&S.ord[S.cur]!=null?V.pos[S.ord[S.cur]]:null;if(!foc)foc={x:320+PTX0,y:200};
  const kx=1-Math.pow(.004,dt);V.cam.x+=(foc.x-V.cam.x)*kx;V.cam.y+=(foc.y-14-V.cam.y)*kx;
  const cx=PVW>=PTB.W?PTB.W-PVW:clamp(V.cam.x-PVW/2,0,PTB.W-PVW),cy=PVH>=PTB.H?0:clamp(V.cam.y-PVH*.46,0,PTB.H-PVH),sh=V.shake>0?(Math.random()-.5)*4:0;V.shake=Math.max(0,V.shake-dt);
  const ox=-Math.round(cx+sh),oy=-Math.round(cy);
  c.fillStyle='#1b4b73';c.fillRect(0,0,PVW,PVH);c.save();c.translate(ox,oy);c.drawImage(PTB.img,0,0);
  /* 물결 */
  ptWaves(c,V.t);
  /* 갈림길 화살표 */
  if(S.ph==='fork'){const n=PTB.N[S.d.nd];n.n.forEach((j,q)=>{const b=PTB.N[j],o=Math.floor(V.t*5)%2,sel=V.fork===q;ptRing(c,b.x,b.y,17+o,12+o,sel?'#fff':'#fde047',2);});}
  /* 정렬해서 그리기 */
  const L=[];for(const t of PTB.trees){if(t.x<cx-24||t.x>cx+PVW+24||t.y<cy-4||t.y>cy+PVH+34)continue;L.push(t);}
  S.pl.forEach((p,i)=>L.push({p,i,y:V.pos[i].y+(S.ph==='mv'&&S.d.s===i?1:0)}));L.sort((a,b)=>a.y-b.y);
  for(const t of L){
    if(t.p){ptPiece(c,t.p,V.pos[t.i],S);continue;}
    ptDeco(c,t,V.t);}
  /* 눈 내리기 */
  for(let k=0;k<40;k++){const X=(ptH(k,1,50)*420+240+PTX0+Math.sin(V.t+k)*6),Y=(ptH(k,2,50)*230+V.t*(14+ptH(k,3,50)*12))%230;if(X-PTX0-1.3*Y>200){c.fillStyle='rgba(255,255,255,.85)';c.fillRect(Math.round(X),Math.round(Y),1+(k%3===0?1:0),1+(k%3===0?1:0));}}
  /* 주사위 */
  if(S.ph==='roll'){const q=V.pos[S.d.s],r=S.d.r,stop=.95;r.forEach((n,j)=>{const T_=stop+j*.45,x=q.x+(r.length>1?(j?12:-12):0),im=ptNat(S.pl[S.d.s].k,S.pl[S.d.s].sk),y=q.y-(im?im.height:26)-24-(el<T_?Math.abs(Math.sin(el*11+j))*5:0);ptDie(c,x,y,el<T_?1+Math.floor(el*17+j*3)%6:n,V.fix);if(el>=T_&&!V['dk'+j]){V['dk'+j]=1;sfx('cube');ptBoom(x,y,['#fff','#fde047'],10,50);}});}
  for(const f of V.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.g||0)*dt;ptRect(c,f.x,f.y,f.r,f.r,f.c);}V.fx=V.fx.filter(f=>f.t>0);
  c.restore();
  /* 안내 창이 지금 움직이는 말을 가리면 아래쪽에 띄움 */const low=foc.y+oy<PVH*.5;if(low!==V.low){V.low=low;$('#ptMsg').classList.toggle('low',low);}
  if(S.ph==='clash'){const k=el;c.globalAlpha=.55;ptRect(c,0,0,PVW,PVH,'#0a0618');c.globalAlpha=1;const A=S.pl[S.d.a],B=S.pl[S.d.b],m=PVW/2,y=PVH/2+18,d=Math.abs(Math.sin(k*5))*34+16;ptSpr(c,ptNat(A.k,A.sk),m-d,y,1);ptSpr(c,ptNat(B.k,B.sk),m+d,y,-1);if(d<24)for(let j=0;j<7;j++){const a=j*.9+k*9;ptRect(c,m+Math.cos(a)*(8+j*2),y-14+Math.sin(a)*(8+j),2,2,j%2?'#fde047':'#fff');}}
  ptBlit();
  /* 글자 */
  const wx=x=>x+ox,wy=y=>y+oy;
  S.pl.forEach((p,i)=>{const q=V.pos[i],im=ptNat(p.k,p.sk),h=(im?im.height:24)+q.h;const cu=S.stage==='turn'&&S.ord[S.cur]===i&&S.pl.filter(o=>o.nd===p.nd).length===1;ptT(PTM[i].s+(i+1)+(S.pl.filter(o=>o.nd===p.nd).length>2?'':'P')+(cu&&!z?' '+p.nm:''),wx(q.x),wy(q.y-h-3),1,PTM[i].c);});
  if((S.ph==='mv'||S.ph==='fork')&&S.d.left>0){const q=V.pos[S.d.s],im=ptNat(S.pl[S.d.s].k);ptT(String(S.d.left),wx(q.x),wy(q.y-(im?im.height:24)-18),2,'#fde047');}
  if(S.ph==='roll'&&el>.95+(S.d.r.length-1)*.45){const q=V.pos[S.d.s],im=ptNat(S.pl[S.d.s].k);ptT(String(S.d.r.reduce((a,b)=>a+b,0)),wx(q.x),wy(q.y-(im?im.height:24)-40),4,'#fde047');}
  if(z)PTB.N.forEach(n=>{if(n.k==='shop'||n.k==='start')ptT(PTK[n.k].nm,wx(n.x),wy(n.y+20),1,'#fff');});
  for(const p of V.pop){p.t+=dt;const q=V.pos[p.i];if(!q)continue;const im=ptNat(S.pl[p.i].k),k=Math.min(1,p.t*5),y=wy(q.y-(im?im.height:24)-16-p.t*10);ptT(p.txt,wx(q.x),y,k<1?1:2,p.col);}V.pop=V.pop.filter(p=>p.t<1.4);
  if(S.sec)ptTimer(Math.max(0,S.sec-el));
}
function ptPiece(c,p,q,S){const im=ptNat(p.k,p.sk),M=PTM[p.i],cur=S.stage==='turn'&&S.ord[S.cur]===p.i&&S.ph!=='final',V=PT.V;if(q.gone>0)return;
  ptEl(c,q.x,q.y+1,9,4,'rgba(15,10,25,.4)');ptRing(c,q.x,q.y+1,10,5,'#16131f',2);ptRing(c,q.x,q.y,10,5,M.c,2);
  const b=cur&&!q.tw?Math.round(Math.abs(Math.sin(V.t*5))*2):0;ptSpr(c,im,q.x,q.y-q.h-b,q.dir,p.hide?.45:1);
  if(p.hide)for(let k=0;k<4;k++){const a=V.t*1.5+k*1.57;ptEl(c,q.x+Math.cos(a)*10,q.y-10+Math.sin(a)*6,4,3,'rgba(214,211,235,.55)');}
  if(cur){const y=q.y-(im?im.height:24)-q.h-16-Math.round(Math.sin(V.t*6)*1.5);if(S.ph==='turn'||S.ph==='act')ptPx(c,['kkkkkkkkk','kyyyyyyyk','.kyyyyyk.','..kyyyk..','...kyk...','....k....'],Math.round(q.x-4),Math.round(y-8),{k:'#16131f',y:M.c});}}

/* ---------- HUD (DOM) ---------- */
const ptImg=(k,cls)=>`<img class="px ${cls||''}" src="${PTA[k]}">`;
const ptTag=i=>`<i class="ptg" style="background:${PTM[i].c}">${PTM[i].s}${i+1}P</i>`;
const ptNm=i=>`${ptTag(i)} <b>${esc(PT.st.pl[i].nm)}</b>`;
function ptCards(){const S=PT.st;if(!S||!S.pl.length)return;const rk=S.pl.map(p=>1+S.pl.filter(q=>q.cap>p.cap).length),me=ptMe(),cur=S.stage==='turn'?S.ord[S.cur]:-1,ask=S.d&&S.d.got;
  const L=S.ord.length?S.ord:S.pl.map(p=>p.i);
  $('#ptCards').innerHTML=L.map(i=>{const p=S.pl[i];return `<div class="ptc${i===cur?' cur':''}${i===me?' me':''}" style="--c:${PTM[i].c}"><div class="ptc-s">${PTM[i].s}<br>${i+1}P</div><img class="px por" src="${ptPor(p.k,p.sk)}"><div class="ptc-m"><b>${esc(p.nm)}${p.bot&&!p.ai?' (AI)':''}</b><span>${ptImg('cap')}<em>${p.cap}</em><u>${rk[i]}위</u></span></div><div class="ptc-i">${p.it.map(k=>ptImg(k)).join('')}${p.hide?'<small>연막</small>':''}</div>${ask&&ask.includes(i)?'<div class="ptc-ok">✓</div>':''}</div>`;}).join('');
  $('#ptTurn').innerHTML=S.t?`턴 <b>${Math.min(S.t,S.T)}</b> / ${S.T}${ptMul()>1&&S.t<=S.T?' <i>×2</i>':''}`:'';}
function ptMsg(h,sub,big){const e=$('#ptMsg');if(!h){e.classList.remove('on');return;}e.innerHTML=`<div class="ptm-h${big?' big':''}">${h}</div>${sub?`<div class="ptm-s">${sub}</div>`:''}`;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}
function ptPanel(h){const e=$('#ptAct');e.innerHTML=h||'';e.classList.toggle('on',!!h);}
function ptTimer(s){const e=$('#ptTm');const S=PT.st,ask=['act','fork','shop','meet','mgi'].includes(S.ph);e.style.display=ask?'':'none';if(ask){e.textContent=Math.ceil(s);e.classList.toggle('hot',s<5);}}
/* 단계가 바뀌었을 때 */
function ptApply(){
  const S=PT.st;if(!S||!PT.on)return;const key=S.ep+'_'+(S.pn||0)+'_'+S.ph;
  if(PT.key===key){if(S.ph==='lobby')ptLobbyUI();else{ptCards();ptAskUI(1);}return;}
  PT.key=key;PT.phT=performance.now()-(ptHost()?0:S.el||0);
  if(S.ph==='lobby'){PT.M=null;PT.V=null;if(G)G=null;ptSpecTag(null);ptLobbyUI();return;}
  if(S.ph!=='battle'){ptStop(PT.vsT);if(G){G=null;NET.started=false;ptSpecTag(null);}}
  if(!/^mg/.test(S.ph)){PT.M=null;const h=$('#ptMH');if(h)h.style.display='none';}
  if(S.ph==='battle'){ptMsg();ptPanel();ptBatStart(S.d.R);return;}
  if(!$('#party').classList.contains('on')){closeModal();showScr('party');}
  $('#party').classList.toggle('mg',/^mg/.test(S.ph));ptTimer(0);ptCards();ptEnter(S.ph,S.d,S);
}
const ptJo=(w,a,b)=>{const c=w.charCodeAt(w.length-1);return w+((c>=0xac00&&c<=0xd7a3&&(c-0xac00)%28)?a:b);};
function ptEnter(ph,d,S){
  const V=ptView(),nm=i=>ptNm(i),pos=i=>V.pos[i]||{x:0,y:0},cap=ptImg('cap','ci');V.fork=0;
  const pn=(i,v)=>{if(v)ptPop(i,(v>0?'+':'')+v,v>0?'#fde047':'#fca5a5');};
  switch(ph){
    case 'order':sfx('found');ptPanel();ptMsg('차례를 정했어요!',d.o.map((i,k)=>`<span class="pto">${k+1}번째 ${nm(i)}</span>`).join(''),1);break;
    case 'tstart':ptPanel();if(d.x2){sfx('super');ptMsg('마지막 2턴!','획득 칸과 손실 칸, 이벤트가 모두 <b>2배</b>가 돼요',1);}else{sfx('go');ptMsg(`${S.t}번째 턴`,d.left===1?'마지막 턴이에요':`${d.left}턴 남았어요`,1);}break;
    case 'turn':ptPanel();V.map=false;V.fix=0;sfx('ready');ptMsg(`${nm(d.s)} 차례`,d.s===ptMe()?'내 차례예요!':'');break;
    case 'act':ptMsg();ptAskUI();break;
    case 'use':{ptPanel();const I=PTI[d.it];sfx(d.it==='eject'?'form':'gadget');ptMsg(`${ptImg(d.it,'ci')} ${I.nm}!`,d.it==='speed'?'주사위를 2개 굴려요':d.it==='loaded'?`눈 ${d.n}이 나올 거예요`:d.it==='smoke'?'다음 내 차례까지 배틀을 피해요':`${nm(d.to)} · 자리를 서로 바꿔요`);if(d.it==='loaded')V.fix=1;if(d.it==='eject')for(const i of [d.s,d.to]){const q=pos(i);ptBoom(q.x,q.y-10,['#67e8f9','#fff'],16,70);q.gone=.35;q.new=1;}if(d.it==='smoke'){const q=pos(d.s);ptBoom(q.x,q.y-8,['#d6d3eb','#a5a3c4','#fff'],24,50);}break;}
    case 'roll':ptPanel();ptMsg();V.dk0=V.dk1=0;sfx('dash');for(let k=0;k<7;k++)setTimeout(()=>{if(PT.st&&PT.st.ph==='roll')sfx('ui');},k*130);break;
    case 'mv':{ptPanel();ptMsg();const q=pos(d.s),a=PTB.N[d.f],b=PTB.N[d.to];q.tw={x0:q.x,y0:q.y,t:0,d:.33,h:9};q.dir=b.x>a.x?1:-1;osc&&AC&&VOL().s>0&&(()=>{try{osc('triangle',420+d.left*40,620+d.left*40,.07,.14);}catch(e){}})();break;}
    case 'fork':ptMsg();ptAskUI();break;
    case 'lap':sfx('cube');pn(d.s,d.v);ptMsg('출발 칸 통과!',`${cap} 금뚜껑 +${d.v}`);break;
    case 'land':{const q=pos(d.s);if(d.k==='plus'){sfx('gem');ptBoom(q.x,q.y-8,['#fde047','#f2b632','#fff'],14,60);}else{sfx('hurt');V.shake=.25;}pn(d.s,d.v);ptMsg(d.k==='plus'?'획득 칸':'손실 칸',`${cap} 금뚜껑 ${d.v>=0?'+':''}${d.v}`);break;}
    case 'shop':sfx('found');ptMsg();ptAskUI();break;
    case 'shopno':ptPanel();ptMsg(`${ptImg('kecleon','ci')} 켈리몬 상점`,d.full?'가방이 가득 찼어요':'살 수 있는 물건이 없어요');break;
    case 'buy':ptPanel();sfx('cube');pn(d.s,-PTI[d.it].c);ptMsg(`${ptImg(d.it,'ci')} ${ptJo(PTI[d.it].nm,'을','를')} 샀어요`,PTI[d.it].ds);break;
    case 'evq':ptPanel();sfx('confuse');ptMsg('<span class="ptq">?</span> 이벤트!','무슨 일이 일어날까요...',1);break;
    case 'ev':{ptPanel();const E=PTE.find(e=>e.id===d.e),v=d.v||0;let s='';sfx(v<0?'hurt':'form');const q=pos(d.s),bx=(i,cs)=>{const p=pos(i);ptBoom(p.x,p.y-10,cs||['#c4b5fd','#fff'],18,70);p.gone=.3;p.new=1;};
      if(d.e==='pay')s=`동전이 쏟아져요! ${cap} +${v}`;else if(d.e==='metro')s=v>=0?`좋은 기술이 나왔어요! ${cap} +${v}`:`이상한 기술이 나왔어요... ${cap} ${v}`;else if(d.e==='tele'){s='어딘가로 순간이동했어요!';bx(d.s);}
      else if(d.e==='present')s=`${nm(d.s)} ${cap} +${v} · 나머지 모두 +${d.o}`;else if(d.e==='thief')s=`${nm(d.to)} 에게서 ${cap} ${v}개를 가져왔어요!`;else if(d.e==='gas')s=`콜록콜록... ${cap} ${v}`;
      else if(d.e==='surf'){s=`${nm(d.to)} 옆으로 이동! 바로 배틀이에요`;bx(d.s,['#7dd3fc','#fff']);}else if(d.e==='gift')s=`${ptImg(d.it,'ci')} ${ptJo(PTI[d.it].nm,'을','를')} 그냥 줬어요!`;else if(d.e==='dig'){s='모두의 자리가 뒤섞였어요!';S.pl.forEach((p,i)=>bx(i,['#a87f4c','#d6b27a']));}
      pn(d.s,v);if(d.e==='present')S.pl.forEach((p,i)=>{if(i!==d.s)pn(i,d.o);});if(d.e==='thief')pn(d.to,-v);
      if(v>0)ptBoom(q.x,q.y-10,['#fde047','#fff'],14,60);ptMsg(`${ptImg(E.m,'cb')} ${E.nm}`,s,1);break;}
    case 'meet':sfx('super');V.shake=.3;ptAskUI();break;
    case 'clash':ptPanel();sfx('bigboom');ptMsg('AI끼리 배틀!',`${nm(d.a)} VS ${nm(d.b)}`);break;
    case 'bres':{ptPanel();if(d.w<0){ptMsg('무승부!','금뚜껑은 그대로예요',1);break;}const l=d.w===d.a?d.b:d.a;sfx('win');if(d.fin)ptMsg(`${nm(d.w)} 승리!`,'결승에서 이겼어요!',1);else{pn(d.w,d.v);pn(l,-d.v);ptMsg(`${nm(d.w)} 승리!`,`${nm(l)} 에게서 ${cap} ${d.v}개를 뺏었어요`+(d.ok.length?`<br>예상 적중 ${d.ok.map(i=>ptTag(i)).join(' ')} ${cap} +${PTC_.bet}`:''),1);d.ok.forEach(i=>pn(i,PTC_.bet));}break;}
    case 'mgi':case 'mg':case 'mgr':ptMsg();ptPanel();ptMEnter(ph,d,S);break;
    case 'tie':ptPanel();sfx('super');ptMsg('동점!',d.L.map(nm).join(' ')+' · 결승 배틀로 정해요',1);break;
    case 'drum':ptPanel();ptMsg('우승자는...','',1);for(let k=0;k<16;k++)setTimeout(()=>{if(PT.st&&PT.st.ph==='drum')sfx('beat');},k*150);break;
    case 'final':ptPanel();ptMsg();sfx('win');ptFinalUI(d.rk);break;
  }
}
/* 고르는 화면 (upd=1: 다시 그릴 필요 있는 것만) */
function ptAskUI(upd){
  const S=PT.st,d=S.d,me=ptMe(),V=ptView(),mine=d.s===me,who=d.s!=null?ptNm(d.s):'';
  if(S.ph==='act'){if(upd)return;if(!mine){ptPanel(`<div class="ptw">${who} · 고르는 중...</div>${ptMapBtn()}`);ptMapOn();return;}
    const p=S.pl[me];ptPanel(`<button class="btn" id="ptRoll">주사위 ${d.dice>1?'2개 ':''}굴리기</button>${d.used?'':p.it.map((k,j)=>`<button class="ptit" data-it="${k}" title="${PTI[k].ds}">${ptImg(k)}<span>${PTI[k].nm}</span></button>`).join('')}${ptMapBtn()}`);ptMapOn();
    $('#ptRoll').onclick=()=>{ptPanel();ptSay({a:'roll'});};
    document.querySelectorAll('#ptAct .ptit').forEach(b=>b.onclick=()=>ptUse(b.dataset.it));return;}
  if(S.ph==='fork'){if(upd)return;if(!mine){ptPanel(`<div class="ptw">${who} · 길을 고르는 중...</div>`);return;}
    const n=PTB.N[d.nd],ar=j=>{const b=PTB.N[j],a=Math.atan2(b.y-n.y,b.x-n.x);return ['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(a/(Math.PI/4))+8)%8];},tip=d.nd===4?['바닷가 길 · 상점 2곳','숲길 · 지름길, 손실 칸 많음']:['눈길 끝 · 돌아가는 길','숲속 샛길 · 상점 있음'];
    ptPanel(n.n.map((j,q)=>`<button class="btn${q?' b2':''} ptfk" data-q="${q}"><b>${ar(j)}</b><small>${tip[q]}</small></button>`).join('')+ptMapBtn());ptMapOn();
    document.querySelectorAll('#ptAct .ptfk').forEach(b=>{b.onclick=()=>{ptPanel();ptSay(+b.dataset.q);};b.onmouseenter=()=>V.fork=+b.dataset.q;});return;}
  if(S.ph==='shop'){if(upd)return;if(!mine){ptPanel(`<div class="ptw">${ptImg('kecleon','ci')} ${who} · 쇼핑 중...</div>`);return;}
    const p=S.pl[me];ptPanel(`<div class="ptshop"><div class="ptsh">${ptImg('kecleon','cb')} 켈리몬 상점 <span>${ptImg('cap','ci')} ${p.cap}</span></div><div class="ptsl">${Object.entries(PTI).map(([k,I])=>`<button class="ptsi" data-k="${k}" ${p.cap<I.c?'disabled':''}>${ptImg(k)}<b>${I.nm}</b><small>${I.ds}</small><em>${ptImg('cap')} ${I.c}</em></button>`).join('')}</div><button class="btn b2 sm" id="ptNo">안 살래요</button></div>`);
    $('#ptNo').onclick=()=>{ptPanel();ptSay(null);};document.querySelectorAll('#ptAct .ptsi').forEach(b=>b.onclick=()=>{ptPanel();ptSay(b.dataset.k);});return;}
  if(S.ph==='meet'){const A=S.pl[d.a],B=S.pl[d.b],ob=me>=0&&me!==d.a&&me!==d.b,done=(d.got||[]).includes(me);if(upd&&!done)return;
    ptMsg();ptPanel(`<div class="ptvs"><div class="ptvt">${d.fin?'결승 배틀!':'만났다! 배틀!'}</div><div class="ptvr">${[A,B].map((p,q)=>`<button class="ptvc" data-v="${p.i}" style="--c:${PTM[p.i].c}" ${ob&&!done?'':'disabled'}><img class="px" src="${ptPor(p.k,p.sk)}">${ptTag(p.i)}<b>${esc(p.nm)}</b><small>${chOf(p.k).nm}</small></button>`).join('<div class="ptvx">VS</div>')}</div><div class="ptvn">${ob?(done?'예상을 냈어요!':`누가 이길까요? 맞히면 ${d.fin?'박수':ptImg('cap','ci')+' +'+PTC_.bet}`):me===d.a||me===d.b?'이기면 상대 금뚜껑의 30%를 뺏어요':''}</div></div>`);
    if(ob&&!done)document.querySelectorAll('#ptAct .ptvc').forEach(b=>b.onclick=()=>{sfx('ui');ptSay(+b.dataset.v);b.classList.add('on');});return;}
  if(S.ph==='mgi')ptMReady();
}
const ptMapBtn=()=>`<button class="ptit" id="ptMap"><span>지도</span></button>`;
function ptMapOn(){const b=$('#ptMap');if(b)b.onclick=()=>{const V=ptView();V.map=!V.map;sfx('ui');b.classList.toggle('on',V.map);};}
function ptUse(it){sfx('ui');
  if(it==='loaded'){ptPanel(`<div class="ptw">어떤 눈을 낼까요?</div>${[1,2,3,4,5,6].map(n=>`<button class="btn sm ptn" data-n="${n}">${n}</button>`).join('')}<button class="btn b2 sm" id="ptBk">취소</button>`);
    document.querySelectorAll('#ptAct .ptn').forEach(b=>b.onclick=()=>{ptPanel();ptSay({a:'item',it,n:+b.dataset.n});});}
  else if(it==='eject'){const S=PT.st,me=ptMe();ptPanel(`<div class="ptw">누구와 바꿀까요?</div>${S.pl.filter(p=>p.i!==me).map(p=>`<button class="ptit ptn" data-n="${p.i}"><img class="px" src="${ptPor(p.k,p.sk)}"><span>${ptTag(p.i)} ${esc(p.nm)}</span></button>`).join('')}<button class="btn b2 sm" id="ptBk">취소</button>`);
    document.querySelectorAll('#ptAct .ptn').forEach(b=>b.onclick=()=>{ptPanel();ptSay({a:'item',it,to:+b.dataset.n});});}
  else{ptPanel();ptSay({a:'item',it});return;}
  $('#ptBk').onclick=()=>ptAskUI();}
function ptFinalUI(rk){const S=PT.st,V=ptView();V.map=true;
  ptPanel(`<div class="ptfin"><div class="ptfh">${ptTag(rk[0])} ${esc(S.pl[rk[0]].nm)} 우승!</div><div class="ptfl">${rk.map((i,k)=>{const p=S.pl[i];return `<div class="ptfr r${k+1}" style="--c:${PTM[i].c}"><b>${k+1}위</b><img class="px" src="${ptPor(p.k,p.sk)}"><span>${ptTag(i)} ${esc(p.nm)}</span><em>${ptImg('cap')} ${p.cap}</em><small>배틀 ${p.win}승 · 미니게임 ${p.mg}승</small></div>`;}).join('')}</div>
    <div class="mrow">${ptHost()?'<button class="btn sm" id="ptAg">방으로 돌아가기</button>':'<span class="ptw">방장이 다음 판을 준비하고 있어요</span>'}<button class="btn b2 sm" id="ptOut">나가기</button></div></div>`);
  if($('#ptAg'))$('#ptAg').onclick=()=>ptAgain();$('#ptOut').onclick=()=>ptLeave();
  for(let k=0;k<5;k++)setTimeout(()=>{if(PT.st&&PT.st.ph==='final'&&PT.V){const q=PT.V.pos[rk[0]];if(q)ptBoom(q.x+rnd(-40,40),q.y-30+rnd(-20,20),['#fde047','#3b82f6','#f59e0b','#fff','#ec4899'],26,110);}},k*500);}

/* ---------- 대기실 ---------- */
function ptLobbyUI(){
  const S=PT.st;if(!S||S.ph!=='lobby')return;if(!$('#ptRoom').classList.contains('on'))showScr('ptRoom');
  const ms=PT.solo?[Object.assign(ptMeta(),{host:true})]:members().slice(0,4),h=ptHost();
  $('#ptCode').innerHTML=PT.solo?'혼자 하기 · AI와 함께':`방 코드 <b>${NET.code}</b><button class="btn sm" id="ptCp">복사</button>`;if($('#ptCp'))$('#ptCp').onclick=()=>{try{navigator.clipboard.writeText(NET.code).catch(()=>{});}catch(e){}$('#ptCp').textContent='복사됨';};
  $('#ptSeats').innerHTML=[0,1,2,3].map(i=>{const m=ms[i],M=PTM[i];if(!m)return `<div class="pts em"><div class="pts-t" style="background:${M.c}">${M.s} ${i+1}P</div><div class="pts-q">${S.ai?'AI':'?'}</div><b>${S.ai?'AI가 들어와요':'빈 자리'}</b><small>&nbsp;</small></div>`;
    const me=m.id===NET.id;return `<div class="pts${me?' me':''}"><div class="pts-t" style="background:${M.c}">${M.s} ${i+1}P${m.id===S.h||m.host?' · 방장':''}</div><img class="px" src="${ptPor(m.ck,m.sk)}"><b>${esc(m.name)}</b><small>${esc(chOf(m.ck).nm)}</small>${me?'<button class="btn sm" id="ptPk">말 바꾸기</button>':''}</div>`;}).join('');
  if($('#ptPk'))$('#ptPk').onclick=ptPickUI;
  $('#ptOpt').innerHTML=`<span>턴 수</span>${[5,10,15].map(n=>`<button class="sl-bet${S.T===n?' on':''}" data-t="${n}" ${h?'':'disabled'}>${n}턴</button>`).join('')}${PT.solo?'':`<span style="margin-left:14px">빈자리</span>${[[1,'AI로 채우기'],[0,'비워 두기']].map(([v,t])=>`<button class="sl-bet${S.ai===v?' on':''}" data-ai="${v}" ${h?'':'disabled'}>${t}</button>`).join('')}`}`;
  document.querySelectorAll('#ptOpt [data-t]').forEach(b=>b.onclick=()=>{S.T=+b.dataset.t;ptPush();ptLobbyUI();});document.querySelectorAll('#ptOpt [data-ai]').forEach(b=>b.onclick=()=>{S.ai=+b.dataset.ai;ptPush();ptLobbyUI();});
  const g=$('#ptGo');g.style.display=h?'':'none';g.disabled=!ptCanStart();$('#ptInfo').textContent=!PT.solo&&ms.some(m=>(m.gv||1)!==PTGV)?'버전이 다른 친구가 있어요 · 모두 새로고침해 주세요':h?(ptCanStart()?'':'2명부터 시작할 수 있어요 (빈자리를 AI로 채우면 혼자도 가능)'):'방장이 시작하길 기다리는 중...';
}
/* 말 정하기: 저장해 두고, 지금 떠 있는 화면(타이틀·방)에 바로 반영 */
async function ptSetPiece(k){
  PT.ck=k;jpLS.set('jp_piece',k);if($('#jpHome').classList.contains('on'))jpFill();if(PT.solo||!NET.ch){ptLobbyUI();return;}
  for(let n=0;n<3&&NET.ch&&PT.ck===k;n++){const r=await NET.ch.track(ptMeta());if(r!=='timed out'&&r!=='error')break;await ptSleep(700);}ptLobbyUI();}
function ptPickUI(){const own=sortCH(CH.filter(c=>owns(c.k)));let sel=ptPick();
  modal(`<h2>말 고르기 <span class="cur">보드에서 움직이고 배틀에도 나가요 · 배틀은 모두 파워 ${PTC_.lv}</span></h2><div class="selg">${own.map(c=>`<div class="selc${c.k===sel?' on':''}" data-k="${c.k}"><img src="${porOf(c.k)}"><b>${c.nm}</b></div>`).join('')}</div><div class="mrow"><span class="pkn"></span><button class="btn sm" id="ptPO">이 포켓몬으로</button><button class="btn b2 sm" onclick="closeModal()">취소</button></div>`);
  /* 포켓몬이 많아도 확인 버튼이 화면 밖으로 밀리지 않게: 목록만 스크롤 */
  $('#mbox').classList.add('pk');const show=()=>{$('#mbox .pkn').innerHTML=`<img class="px" src="${porOf(sel)}"><b>${chOf(sel).nm}</b>`;};show();
  const g=$('#mbox .selg'),on=g.querySelector('.selc.on');if(on)g.scrollTop=on.offsetTop-(g.clientHeight-on.offsetHeight)/2;
  document.querySelectorAll('.selc').forEach(el=>el.onclick=()=>{sel=el.dataset.k;document.querySelectorAll('.selc').forEach(x=>x.classList.toggle('on',x===el));show();sfx('ui');});
  $('#ptPO').onclick=()=>{closeModal();sfx('found');ptSetPiece(sel);};}
TRACKS.party={bpm:124,ch:[[60,'M'],[65,'M'],[67,'M'],[60,'M'],[57,'m'],[62,'m'],[67,'M7'],[60,'M']],lead:'square',bass:'triangle',drum:1,mel:[4,7,12,11,9,7,4,2, 4,5,7,9,12,14,12,7],vol:.85};
TRACKS.pmini={bpm:152,ch:[[62,'M'],[59,'m'],[55,'M'],[57,'M'],[62,'M'],[66,'m'],[55,'M'],[57,'M7']],lead:'square',bass:'square',drum:2,arp:1,mel:[0,4,7,9,12,9,7,4, 2,5,9,12,14,12,9,5],vol:.75};
const ptMus=()=>PT.on&&PT.st&&!G?(PT.st.ph==='mg'?'pmini':PT.st.ph==='battle'?null:'party'):null;
