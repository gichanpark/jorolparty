/* =====================================================================
   조롤 파티 · 방 / 상태 / 진행
   방장만 상태(PT.st)를 바꾸고 통째로 보냄. 나머지는 받아서 그리기만 함. (설명: dev/PARTY.md)
   ===================================================================== */
const PTC_={hp:1.8,/* 배틀 체력 배수: 브롤은 3판 2선승이라 단판에 그대로 쓰면 3초 만에 끝남 */start:10,plus:3,minus:3,lap:5,bet:3,steal:.3,stealMin:3,lv:9,inv:3,last:2,prize:{4:[10,5,3,0],3:[10,5,0],2:[10,3]}};
const PTI={speed:{nm:'스피드업',c:6,ds:'주사위를 2개 굴려요'},loaded:{nm:'속임수주사위',c:8,ds:'1~6 중 원하는 눈이 나와요'},
  smoke:{nm:'연막탄',c:5,ds:'다음 내 차례까지 배틀을 피해요'},eject:{nm:'탈출버튼',c:7,ds:'고른 상대와 자리를 바꿔요'}};
/* 색약이어도 구분되게 색 + 모양 + 번호를 같이 씀 */
const PTM=[{c:'#3b82f6',d:'#1e3a8a',s:'●'},{c:'#f59e0b',d:'#78350f',s:'▲'},{c:'#f1f5f9',d:'#475569',s:'■'},{c:'#ec4899',d:'#831843',s:'◆'}];
const PTX={ptCancel:1};
const PT={q:[],gh:{},seen:{},bye:{},lost:0,hm:0,on:false,solo:false,st:null,run:0,ck:null,wait:null,multi:null,lastH:0,M:null,key:'',batN:'',noSeat:0,V:null};
const ptHost=()=>PT.solo||(NET.on&&NET.host);
const ptMe=()=>PT.st?PT.st.pl.findIndex(p=>!p.bot&&(p.id===NET.id)):-1;
/* 화면이 가려진 탭에서도 제때 도는 타이머 (브라우저가 setTimeout 을 늦춤 → 아래 일꾼이 대신 깨움) */
function ptLater(f,ms){const q={at:performance.now()+ms,x:0,run(){if(q.x)return;ptStop(q);f();}};if(!PT.pz)q.t=setTimeout(q.run,ms);PT.q.push(q);return q;}
function ptStop(q){if(!q||q.x)return;q.x=1;clearTimeout(q.t);const i=PT.q.indexOf(q);if(i>=0)PT.q.splice(i,1);}
const ptSleep=ms=>new Promise(r=>ptLater(r,ms));
const ptPor=(k,sk)=>sk==='s'?(PORS[k]||POR[chOf(k).id]):sk&&SKINX[k+'_'+sk]?SKINX[k+'_'+sk].por:POR[chOf(k).id];
const ptPick=()=>{if(!PT.ck||!owns(PT.ck))PT.ck=owns(SAVE.sel)?SAVE.sel:(SAVE.own||['pikachu'])[0];return PT.ck;};
const ptName=()=>SAVE.nick||SAVE.name||'트레이너';
function ptMeta(){const k=ptPick();return {kind:'party',id:NET.id,user:ACC.user||null,name:ptName(),ck:k,sk:skinId(k)||0,host:NET.host,t:NET.joinT,gv:PTGV,dv:ptDev()};}
/* 로그인 안 한 사람도 새로고침 뒤 자기 자리로 돌아오게 하는 기기 표시 */
function ptDev(){if(!PT.dv){PT.dv=jpLS.get('jp_dev')||Math.random().toString(36).slice(2,12);jpLS.set('jp_dev',PT.dv);}return PT.dv;}
/* 미니게임 묶음 버전: 방에 옛 버전으로 들어온 사람이 있으면 그 사람도 가진 게임만 뽑음 */
const PTGV=3;/* 3: 연결 확인 신호(gh)를 보냄 */
function ptGv(){if(PT.solo)return PTGV;const ms=members();return Math.min(PTGV,...PT.st.pl.filter(p=>!p.bot).map(p=>{const m=ms.find(m=>m.id===p.id);return m?m.gv||1:PTGV;}));}
function ptSend(ev,p){if(!PT.solo&&NET.on)bc(ev,p);}

/* ---------- 들어가기 / 나가기 ---------- */
function ptOpen(){ptPick();openRoom(genCode(),true,'party');}
function ptSolo(){closeModal();if(NET.on)netLeave();ptReset();PT.on=true;PT.solo=true;PT.st=ptLobby();ptPick();ptLobbyUI();}
function ptReset(){PT.run++;PT.on=false;PT.solo=false;PT.st=null;PT.wait=null;PT.multi=null;PT.M=null;PT.V=null;PT.noSeat=0;PT.key='';ptStop(PT.vsT);clearInterval(PT.sayT);PT.gh={};PT.seen={};PT.bye={};PT.lost=0;PT.hm=0;PT.aw='';PT.pz=0;ptNote(null);ptSpecTag(null);}
function ptLobby(){return {ep:PT.st?PT.st.ep:1,sq:PT.st?PT.st.sq+1:1,h:NET.id,ph:'lobby',d:{},sec:0,t:0,T:PT.st?PT.st.T:10,ai:PT.st?PT.st.ai:1,stage:'',cur:0,ord:[],pl:[],bag:PT.st?PT.st.bag||[]:[],pn:PT.st?(PT.st.pn||0)+1:1};}
/* 채널에 파티용 수신기 붙이기 (openRoom 에서 구독 전에 호출) */
function ptHook(ch){
  ch.on('broadcast',{event:'pt'},({payload})=>ptRecv(payload));
  ch.on('broadcast',{event:'pa'},({payload})=>{if(ptHost())ptAct(payload);});
  ch.on('broadcast',{event:'m'},({payload})=>{if(PT.M)ptMRecv(payload);});
  ch.on('broadcast',{event:'ph'},({payload:p})=>{const S=PT.st;if(!S)return;
    if(NET.host){if(p.ep<S.ep)ptPush();/* 끊겼다 돌아온 옛 방장에게 지금 상태를 알려 줌 */else if(p.ep===S.ep&&p.h&&p.h<NET.id)ptYield();/* 둘이 동시에 이어받았으면 한 명만 남김 */return;}
    if(p.ep>=S.ep){PT.lastH=performance.now();PT.hm=0;if(p.ep>S.ep||p.sq>S.sq)bc('rq',{id:NET.id});/* 빠진 소식이 있으면 다시 받음 */}});
  ch.on('broadcast',{event:'rq'},()=>{if(NET.host&&PT.on)ptPush();});
  ch.on('broadcast',{event:'gh'},({payload})=>{PT.gh[payload.id]=performance.now();});
  ch.on('broadcast',{event:'bye'},({payload})=>{PT.bye[payload.id]=performance.now();ptGone(payload.id);});
}
function ptHosted(){ptReset();PT.on=true;PT.st=ptLobby();PT.lastH=performance.now();ptLobbyUI();}
function ptJoin(ms,h){
  const others=ms.filter(m=>m.id!==NET.id);
  if(others.length>=4&&!others.some(m=>m.user&&m.user===ACC.user)){netLeave('방이 가득 찼어요 (최대 4명)');return;}
  ptReset();PT.on=true;PT.lastH=performance.now();NET.hostId=h.id;NET.myTeam=0;
  NET.ch.track(ptMeta()).then(()=>{closeModal();if(!PT.st)PT.st=Object.assign(ptLobby(),{ep:0,sq:0,h:h.id});ptApply();bc('rq',{id:NET.id});});
}
function ptLeave(msg){
  if(!msg&&PT.st&&PT.st.ph!=='lobby'&&PT.st.ph!=='final'&&!PT.leaveOk){
    modal(`<h2>파티에서 나갈까요?</h2><div style="font-size:11px;margin:6px 0">${PT.solo?'지금까지 한 이 판은 사라져요':'내 자리는 AI가 이어받아요 · 같은 코드로 다시 들어오면 돌아올 수 있어요'}</div><div class="mrow"><button class="btn sm" id="ptY">나가기</button><button class="btn b2 sm" onclick="closeModal()">계속하기</button></div>`);
    $('#ptY').onclick=()=>{PT.leaveOk=1;ptLeave();PT.leaveOk=0;};return;}
  const solo=PT.solo;if(!solo)try{bc('bye',{id:NET.id});}catch(e){}
  ptReset();
  if(solo){G=null;refreshMenu();showScr('menu');closeModal();return;}
  const chs=[NET.ch,NET.myIn,...Object.values(NET.inCh)].filter(Boolean);
  setTimeout(()=>chs.forEach(c=>{try{SBC.removeChannel(c);}catch(e){}}),250);
  Object.assign(NET,{myBots:[],kind:null,bet:null,duel:null,on:false,host:false,code:null,ch:null,inCh:{},myIn:null,ev:[],snaps:[],started:false,hostId:null,members:[]});
  G=null;refreshMenu();showScr('menu');
  if(msg&&msg!=='_')modal(`<h2>알림</h2><div style="font-size:11px;margin:6px 0 4px">${msg}</div><div class="mrow"><button class="btn sm" onclick="closeModal()">확인</button></div>`);else closeModal();
}

/* ---------- 접속 상태 ---------- */
function ptPresence(ms){
  if(!PT.on||!PT.st||PT.lost)return;
  if(!NET.host&&NET.hostId&&!ms.some(m=>m.id===NET.hostId)){if(!PT.hm)PT.hm=performance.now();return;/* 잠깐 끊긴 걸 수 있으니 몇 초 기다림 (ptBeat) */}
  PT.hm=0;
  if(NET.host)ptSeats(ms);
  if(PT.st.ph==='lobby')ptLobbyUI();
}
/* 이 자리 주인이 지금 있는지: 있으면 접속 정보, 잠깐 끊긴 거면 'wait', 없으면 null */
function ptHere(ms,p){const S=PT.st,now=performance.now();if(p.id===NET.id)return document.hidden&&PT.hidT&&now-PT.hidT>9000?null:{id:NET.id};
  const fr=m=>!S.pl.some(q=>q!==p&&q.id===m.id),gone=m=>PT.bye[m.id]&&now-PT.bye[m.id]<3000;
  const m=ms.find(m=>m.id===p.id&&!gone(m))||(p.user&&ms.find(m=>m.user===p.user&&fr(m)&&!gone(m)))||(!p.user&&p.dv&&ms.find(m=>!m.user&&m.dv===p.dv&&fr(m)&&!gone(m)));
  if(m){if((m.gv||1)>=3){if(PT.gh[m.id]==null)PT.gh[m.id]=now;if(now-PT.gh[m.id]>9000)return null;/* 접속은 돼 있지만 화면이 멈춤 */}PT.seen[p.i]=now;return m;}
  return !PT.bye[p.id]&&now-(PT.seen[p.i]||0)<4500?'wait':null;}
/* 방장: 나간 사람 자리는 AI로, 돌아온 사람은 다시 사람으로 */
function ptSeats(ms,quiet){
  const S=PT.st;if(!S||S.ph==='lobby'){if(S&&!quiet)ptPush();return;}
  let ch=false;const busy=S.ph==='mg'||S.ph==='battle';
  for(const p of S.pl){if(p.ai)continue;const here=ptHere(ms,p);if(here==='wait')continue;
    if(here){if(p.id!==here.id&&!busy){p.id=here.id;ch=true;}/* 미니게임·배틀 도중에 돌아오면 끝날 때까지는 AI가 이어서 함 */if(p.bot&&!busy){p.bot=0;ch=true;}}else if(!p.bot){p.bot=1;ch=true;ptSeatBot(p.i);}}
  if(G&&NET.started)for(const e of G.ents)if(e.remote){const p=S.pl.find(q=>q.id===e.owner);if(!p||p.bot){e.remote=false;e.isP=false;ev('T',e.x,e.y-90,'연결 끊김 · AI가 이어받음','#fca5a5',0);}}
  if(ch||!quiet)ptPush();if(ch)ptCards();
}
/* 기다리던 사람이 나가면 AI가 대신 고름 */
function ptSeatBot(i){const w=PT.wait;if(w&&w.s===i)ptLater(()=>{if(PT.wait===w)w.res(w.bot());},700);const m=PT.multi;if(m&&m.need.includes(i))ptLater(()=>{if(PT.multi===m)m.put(i,m.bot(i));},600);}
/* 방장이 사라짐: 남은 사람 중 가장 먼저 들어온 사람이 이어받음 */
function ptGone(id,ms){
  if(!PT.on||!PT.st||id===NET.id)return;ms=(ms||members()).filter(m=>m.id!==id);
  if(id!==NET.hostId&&id!==PT.st.h){if(NET.host)ptSeats(ms);return;}
  if(ms.length&&ms[0].id===NET.id)ptClaim(ms);else{NET.hostId=null;PT.lastH=performance.now();}
}
function ptClaim(ms){
  if(NET.host||!PT.on)return;const S=PT.st;
  if(S.ph!=='lobby'&&!S.pl.some(p=>p.id===NET.id))return;
  NET.host=true;NET.hostId=NET.id;S.h=NET.id;S.ep=(S.ep||0)+1;S.sq=0;PT.lastH=performance.now();
  try{NET.ch.track(ptMeta());}catch(e){}
  if(G){G=null;NET.started=false;}ptStop(PT.vsT);PT.M=null;PT.key='';
  if(S.ph==='lobby'){ptPush();ptLobbyUI();toast('방장이 나가서 내가 방장이 됐어요');return;}
  ptSeats(ms||members());toast('방장이 나가서 내가 이어서 진행해요');
  if(S.ph==='final'){ptPush();ptApply();return;}
  ptSkip();ptGo();
}
/* 둘이 동시에 방장이 됐을 때 물러남 */
function ptYield(){NET.host=false;PT.run++;PT.wait=PT.multi=null;PT.st.sq=-1;PT.lastH=performance.now();if(G){G=null;NET.started=false;}try{NET.ch.track(ptMeta());}catch(e){}bc('rq',{id:NET.id});}
/* ---------- 연결이 끊겼다 다시 붙을 때 ---------- */
function ptNote(t){const e=$('#ptNote');if(!e)return;e.textContent=t||'';e.style.display=t?'':'none';}
/* 방에 들어온 뒤의 채널 상태. 끊겨도 나가지 않고, 다시 붙으면 이어서 함 */
function ptLink(st){
  if(st!=='SUBSCRIBED'){if(!PT.lost){PT.lost=performance.now();ptNote('연결이 끊겼어요 · 다시 잇는 중...');}return;}
  PT.lost=0;PT.hm=0;PT.lastH=performance.now();for(const k in PT.gh)PT.gh[k]=PT.lastH;for(const p of PT.st?PT.st.pl:[])PT.seen[p.i]=PT.lastH;ptNote(null);PT.aw='';
  try{NET.ch.track(ptMeta());}catch(e){}if(NET.host)ptPush();else bc('rq',{id:NET.id});
}
/* 1초마다: 서로 살아 있는지 알리고 확인 */
function ptBeat(){
  const now=performance.now();if(now-(PT.bt||-9999)<950)return;PT.bt=now;
  if(!PT.on||PT.solo||!NET.on||!PT.st)return;
  if(PT.lost){if(now-PT.lost>60000)ptLeave('연결이 오래 끊겨서 나왔어요. 같은 코드로 다시 들어오면 이어서 할 수 있어요');return;}
  if(NET.host){if((PT.bn=(PT.bn||0)+1)%2)bc('ph',{ep:PT.st.ep,sq:PT.st.sq,h:NET.id});ptSeats(members(),true);ptAway();return;}
  /* 다른 탭을 보는 동안은 신호를 멈춤 → 9초 뒤부터 AI 가 대신 하고, 돌아오면 다시 내가 함 */if((PT.bn=(PT.bn||0)+1)%2&&!document.hidden)bc('gh',{id:NET.id});
  ptAway();
  if(PT.hm&&NET.hostId&&now-PT.hm>7000&&now-PT.lastH>7000){PT.hm=0;const ms=members();if(!ms.some(m=>m.id===NET.hostId)){ptGone(NET.hostId,ms);return;}}
  /* 방장 소식이 끊긴 채 오래 지나면 이어받기 (화면이 멈춘 경우) */
  if(!PT.st.ep)return;const late=now-PT.lastH;if(late<9000)return;
  const ms=members().filter(m=>m.id!==PT.st.h),k=ms.findIndex(m=>m.id===NET.id);if(k>=0&&late>9000+k*3500)ptClaim(ms);
}
setInterval(ptBeat,1000);
function ptAway(){const S=PT.st,p=S&&S.ph!=='lobby'&&S.pl.find(p=>p.id===NET.id),a=p&&p.bot&&!p.ai?'자리를 비운 동안 AI가 대신 하고 있어요 · 곧 돌아와요':!NET.host&&S&&S.ep&&performance.now()-PT.lastH>3800?'방장 연결을 기다리는 중...':'';if(a!==(PT.aw||'')){PT.aw=a;ptNote(a);}}
/* 혼자 하기: 다른 탭을 보는 동안 멈춰 둠 */
function ptPause(h){const now=performance.now();if(h){PT.hidT=now;if(PT.on&&PT.solo&&!PT.pz){PT.pz=now;for(const q of PT.q)clearTimeout(q.t);}return;}
  PT.hidT=0;if(!PT.pz)return;const d=now-PT.pz;PT.pz=0;if(PT.phT)PT.phT+=d;if(PT.phT0)PT.phT0+=d;for(const q of PT.q.slice()){q.at+=d;q.t=setTimeout(q.run,Math.max(0,q.at-now));}}
document.addEventListener('visibilitychange',()=>ptPause(document.hidden));
/* 탭이 가려지면 브라우저가 화면 갱신과 타이머를 멈춤 → 방장이 다른 탭을 봐도 모두의 게임이 멈추지 않게 일꾼(Worker)이 대신 돌림 */
function ptBg(){
  ptBeat();if(!document.hidden||!PT.on||PT.solo)return;const now=performance.now();
  for(const q of PT.q.slice())if(q.at<=now)q.run();
  try{if(G){let d=Math.min(3,(now-last)/1000);last=now;while(d>.001&&G){const k=Math.min(.05,d);d-=k;if(NET.on&&!NET.host)clientUpdate(k);else update(k);if(G&&NET.on&&NET.host&&!(G.over&&G.shown))netHostTick(k);}}
    else{last=now;if(PT.M&&PT.st.ph==='mg'){PT.M.me=ptMe();ptMSim(PT.M);}}}catch(e){console.error(e);}
}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),100)'],{type:'text/javascript'})));w.onmessage=ptBg;}catch(e){}
/* 창을 닫으면 바로 알림 */
addEventListener('pagehide',e=>{if(!e.persisted&&PT.on&&!PT.solo&&NET.on)try{bc('bye',{id:NET.id});}catch(_){}});
/* 창을 벗어나면 누르고 있던 키를 놓은 것으로 (안 그러면 캐릭터가 계속 걸어감) */
const ptKeysUp=()=>{IN.keys={};IN.mv=IN.atk=IN.sup=null;PIN.mv=null;PIN.hold=0;};addEventListener('blur',ptKeysUp);document.addEventListener('visibilitychange',()=>{if(document.hidden)ptKeysUp();});

/* ---------- 상태 주고받기 ---------- */
function ptPush(){const S=PT.st;S.sq++;S.h=NET.id;S.el=PT.phT0?Math.round(performance.now()-PT.phT0):0;/* 이 단계가 시작된 지 몇 ms: 늦게 받은 사람도 시간을 맞춤 */ptSend('pt',S);}
function ptRecv(s){
  if(!PT.on||!s)return;const o=PT.st;
  if(o&&(s.ep<o.ep||(s.ep===o.ep&&s.sq<=o.sq)))return;
  if(NET.host){if(s.ep<=o.ep)return;/* 다른 사람이 이어받았음 → 방장 내려놓기 */NET.host=false;PT.run++;PT.wait=PT.multi=null;try{NET.ch.track(ptMeta());}catch(e){}if(G){G=null;NET.started=false;}}
  NET.hostId=s.h;PT.lastH=performance.now();PT.st=s;
  if(s.ph!=='lobby'&&!s.pl.some(p=>p.id===NET.id)){/* 이미 시작한 판: 자리 복귀를 잠깐 기다림 */
    if(!PT.noSeat){PT.noSeat=1;setTimeout(()=>{if(PT.on&&PT.st&&PT.st.ph!=='lobby'&&!PT.st.pl.some(p=>p.id===NET.id))ptLeave('이미 시작한 파티예요');PT.noSeat=0;},5000);}
    return;}
  ptApply();
}
function ptChk(run){if(run!==PT.run)throw PTX;}
/* 방장: 단계 바꾸기 → 모두에게 보내고 sec초 기다림 */
function ptSet(ph,d,sec){const S=PT.st;S.ph=ph;S.d=d||{};S.sec=sec||0;S.pn=(S.pn||0)+1;PT.phT0=performance.now();ptPush();ptApply();}
async function ptPh(ph,d,sec){const run=PT.run;ptSet(ph,d,sec);if(sec)await ptSleep(sec*1000);ptChk(run);}
/* 한 사람에게 묻기 */
function ptAsk(s,ph,d,sec,bot,def){const run=PT.run;ptSet(ph,Object.assign({s},d),sec);
  return new Promise(res=>{let t=null;const w={s,ph,bot,res:v=>{if(PT.wait!==w)return;PT.wait=null;ptStop(t);res(v);}};PT.wait=w;
    t=ptLater(()=>{if(PT.wait===w)w.res(def!==undefined?def:bot());},(sec+.7)*1000);if(PT.st.pl[s].bot)ptLater(()=>{if(PT.wait===w)w.res(bot());},800+Math.random()*600);}).then(v=>{ptChk(run);return v;});}
/* 여러 사람에게 묻기: 사람이 모두 답하거나 시간이 다 되면 끝 */
function ptAskAll(need,ph,d,sec,min,bot){const run=PT.run;ptSet(ph,d,sec);const t0=performance.now();
  return new Promise(res=>{const got={};let t=null,fin=false;const end=()=>{if(fin)return;fin=true;ptStop(t);PT.multi=null;const left=min*1000-(performance.now()-t0);ptLater(()=>res(got),Math.max(0,left));};
    const m={ph,need,got,bot,put:(i,v)=>{if(!need.includes(i)||got[i]!==undefined)return;got[i]=v;PT.st.d.got=Object.keys(got).map(Number);if(PT.st.ph===ph){ptPush();ptApply();}if(need.every(x=>got[x]!==undefined))end();}};
    PT.multi=m;t=ptLater(end,(sec+.6)*1000);if(!need.length){end();return;}
    need.forEach(i=>{if(PT.st.pl[i].bot)ptLater(()=>{if(PT.multi===m)m.put(i,bot(i));},700+Math.random()*900);});}).then(v=>{ptChk(run);return v;});}
/* 참가자 → 방장 */
function ptSay(v){const S=PT.st,s=ptMe();if(!S||s<0)return;const p={id:NET.id,s,ph:S.ph,pn:S.pn,v};if(ptHost()){ptAct(p);return;}
  /* 전달이 안 됐으면 다시 보냄 */clearInterval(PT.sayT);let n=0;const go=()=>{const q=PT.st;if(!PT.on||!q||q.pn!==p.pn||(q.d&&q.d.got||[]).includes(s)||n++>20){clearInterval(PT.sayT);return;}bc('pa',p);};go();PT.sayT=setInterval(go,1000);}
function ptAct(p){const S=PT.st;if(!S||S.ph==='lobby')return;if(p.pn!=null&&p.pn!==S.pn)return;const q=S.pl[p.s];if(!q||q.id!==p.id||q.bot)return;
  const w=PT.wait;if(w&&w.s===p.s&&w.ph===p.ph){w.res(p.v);return;}
  const m=PT.multi;if(m&&m.ph===p.ph)m.put(p.s,p.v);}

/* ---------- 시작 ---------- */
function ptCanStart(){const n=PT.solo?1:members().length;return PT.st.ai?n>=1:n>=2;}
function ptStart(){
  if(!ptHost()||!ptCanStart())return;const S=PT.st;
  const L=PT.solo?[ptMeta()]:members().slice(0,4);
  if(!PT.solo){const h=L.findIndex(m=>m.id===NET.id);if(h>0)L.unshift(L.splice(h,1)[0]);}
  S.pl=L.map((m,i)=>({i,id:m.id,user:m.user||null,dv:m.dv||null,nm:String(m.name||'').slice(0,12),k:chOf(m.ck).k,sk:m.sk||0,bot:0,ai:0}));
  const used=new Set(S.pl.map(p=>p.k)),pool=shuffle(CH.filter(c=>!used.has(c.k)&&!LTD(c.gr)&&!c.paid));
  if(S.ai)while(S.pl.length<4){const c=pool.pop();S.pl.push({i:S.pl.length,id:'ai'+S.pl.length,user:null,nm:'AI '+c.nm.split('/')[0].trim(),k:c.k,sk:0,bot:1,ai:1});}
  S.pl.forEach(p=>Object.assign(p,{cap:PTC_.start,it:[],nd:0,win:0,mg:0,lap:0,hide:0}));
  S.t=1;S.stage='turn';S.cur=0;S.ord=shuffle(S.pl.map(p=>p.i));S.neu=1;S.skipMg=0;ptGo();
}
function ptGo(){PT.run++;const run=PT.run;PT.wait=PT.multi=null;ptMain(run).catch(e=>{if(e!==PTX){console.error(e);try{errLog('party',{m:String(e&&e.message),s:String(e&&e.stack||'').slice(0,1200)});}catch(_){}
  /* 오류가 나도 판이 멈추지 않게 다음 순서로 */if(run===PT.run&&PT.on&&(PT.errN=(PT.errN||0)+1)<20)setTimeout(()=>{if(run!==PT.run)return;ptSkip();ptGo();},1200);}});}
function ptSkip(){const S=PT.st;if(S.stage==='turn'&&S.ph!=='order'&&S.ph!=='tstart'&&S.cur<S.ord.length)S.cur++;else if(S.stage==='mg')S.skipMg=S.ph==='mgr'?1:0;}
async function ptMain(run){
  const S=PT.st;
  if(S.neu){S.neu=0;await ptPh('order',{o:S.ord},3.6);}
  while(S.t<=S.T){
    if(S.stage==='turn'){
      if(S.cur===0){const left=S.T-S.t+1;await ptPh('tstart',{left,x2:left===PTC_.last&&S.T>PTC_.last},left===PTC_.last&&S.T>PTC_.last?3.2:1.7);}
      while(S.cur<S.ord.length){await ptTurn(S.ord[S.cur]);S.cur++;}
      S.stage='mg';}
    if(!S.skipMg)await ptMini();S.skipMg=0;
    S.t++;S.cur=0;S.stage='turn';ptChk(run);
  }
  await ptFinal();
}
const ptMul=()=>PT.st.T-PT.st.t<PTC_.last&&PT.st.T>PTC_.last?2:1;
const ptRank=()=>{const S=PT.st;return S.pl.map(p=>p.i).sort((a,b)=>S.pl[b].cap-S.pl[a].cap||S.pl[b].win-S.pl[a].win||a-b);};
const ptGain=(i,n)=>{const p=PT.st.pl[i],b=p.cap;p.cap=Math.max(0,p.cap+n);return p.cap-b;};
const R6=()=>1+Math.floor(Math.random()*6);

/* ---------- 한 사람의 차례 ---------- */
async function ptTurn(i){
  const S=PT.st,p=S.pl[i];p.hide=0;
  await ptPh('turn',{s:i},1.2);
  let dice=1,fix=0,used=0;
  for(;;){
    const a=await ptAsk(i,'act',{dice,fix,used},25,()=>ptBotAct(i,used),{a:'roll'})||{};
    if(a.a==='item'&&!used&&p.it.includes(a.it)){
      const it=a.it,n=clamp(Math.floor(+a.n||0),1,6),to=S.pl[a.to];if(it==='eject'&&(!to||to.i===i))continue;
      p.it.splice(p.it.indexOf(it),1);used=1;const d={s:i,it,n,to:to?to.i:-1};
      if(it==='speed')dice=2;else if(it==='loaded')fix=n;else if(it==='smoke')p.hide=1;else{d.a=p.nd;d.b=to.nd;[p.nd,to.nd]=[to.nd,p.nd];}
      await ptPh('use',d,1.8);continue;}
    break;}
  const r=fix?[fix]:dice===2?[R6(),R6()]:[R6()];
  await ptPh('roll',{s:i,r},r.length>1?2.5:2.0);
  await ptMove(i,r.reduce((a,b)=>a+b,0));
  await ptLand(i);
}
async function ptMove(i,n){
  const S=PT.st,p=S.pl[i];let fought=false;
  while(n>0){
    const nx=PTB.N[p.nd].n;let to=nx[0];
    if(nx.length>1){const c=await ptAsk(i,'fork',{nd:p.nd,left:n},12,()=>Math.random()<.45?1:0,0);to=nx[c?1:0];}
    const f=p.nd;p.nd=to;n--;await ptPh('mv',{s:i,f,to,left:n},.36);
    if(to===0){ptGain(i,PTC_.lap);p.lap++;await ptPh('lap',{s:i,v:PTC_.lap},1.2);}
    if(PTB.N[to].k==='shop')await ptShop(i);
    if(!fought&&!p.hide){const o=S.pl.filter(q=>q.i!==i&&q.nd===to&&!q.hide).sort((a,b)=>b.cap-a.cap)[0];if(o){fought=true;await ptBattle(i,o.i,n);}}
  }
}
async function ptLand(i){
  const S=PT.st,p=S.pl[i],k=PTB.N[p.nd].k,x=ptMul();
  if(k==='plus'){const v=ptGain(i,PTC_.plus*x);await ptPh('land',{s:i,k,v},1.3);}
  else if(k==='minus'){const v=ptGain(i,-PTC_.minus*x);await ptPh('land',{s:i,k,v},1.3);}
  else if(k==='event')await ptEvent(i);
}
async function ptShop(i){
  const S=PT.st,p=S.pl[i];if(p.cap<Math.min(...Object.values(PTI).map(x=>x.c))||p.it.length>=PTC_.inv){await ptPh('shopno',{s:i,full:p.it.length>=PTC_.inv},1.3);return;}
  const v=await ptAsk(i,'shop',{},18,()=>{const ks=Object.keys(PTI).filter(k=>PTI[k].c+5<=p.cap&&!p.it.includes(k));return ks.length&&Math.random()<.55?pick(ks):null;},null);
  if(v&&PTI[v]&&p.cap>=PTI[v].c){p.cap-=PTI[v].c;p.it.push(v);await ptPh('buy',{s:i,it:v},1.4);}
}
function ptBotAct(i,used){
  const S=PT.st,p=S.pl[i];if(used||!p.it.length||Math.random()<.35)return {a:'roll'};
  const it=pick(p.it);
  if(it==='loaded'){let best=R6(),bs=-9;for(let n=1;n<=6;n++){let nd=p.nd;for(let j=0;j<n;j++)nd=PTB.N[nd].n[0];const k=PTB.N[nd].k,s=(k==='plus'?3:k==='minus'?-3:k==='event'?1:2)+Math.random();if(s>bs){bs=s;best=n;}}return {a:'item',it,n:best};}
  if(it==='eject'){const o=S.pl.filter(q=>q.i!==i&&q.nd!==p.nd);if(!o.length)return {a:'roll'};return {a:'item',it,to:pick(o).i};}
  return {a:'item',it};
}

/* ---------- 이벤트 칸 ---------- */
const PTE=[
 {id:'pay',w:16,m:'meowth',nm:'나옹의 고양이돈받기'},{id:'metro',w:14,m:'togepi',nm:'토게피의 손가락흔들기'},{id:'tele',w:12,m:'abra',nm:'캐이시의 순간이동'},
 {id:'present',w:12,m:'delibird',nm:'딜리버드의 프레젠트'},{id:'thief',w:13,m:'rattata',nm:'꼬렛의 도둑질'},{id:'gas',w:11,m:'koffing',nm:'또가스의 독가스'},
 {id:'surf',w:11,m:'lapras',nm:'라프라스의 파도타기'},{id:'gift',w:11,m:'kecleon',nm:'켈리몬의 덤'},{id:'dig',w:8,m:'diglett',nm:'디그다의 구멍파기'}];
async function ptEvent(i){
  const S=PT.st,p=S.pl[i],x=ptMul(),others=S.pl.filter(q=>q.i!==i);
  let L=PTE.slice();if(p.it.length>=PTC_.inv)L=L.filter(e=>e.id!=='gift');if(!others.some(q=>q.cap>p.cap))L=L.filter(e=>e.id!=='thief');
  let r=Math.random()*L.reduce((a,e)=>a+e.w,0),E=L[0];for(const e of L){r-=e.w;if(r<=0){E=e;break;}}
  const d={s:i,e:E.id};let fight=-1;
  await ptPh('evq',{s:i,e:E.id},1.7);
  if(E.id==='pay')d.v=ptGain(i,6*x);
  else if(E.id==='metro')d.v=ptGain(i,pick([-5,-3,2,5,8,12])*x);
  else if(E.id==='tele'){d.a=p.nd;const C=PTB.N.map((_,k)=>k).filter(k=>k!==p.nd&&k!==0);p.nd=pick(C);d.b=p.nd;}
  else if(E.id==='present'){d.v=ptGain(i,5*x);others.forEach(q=>ptGain(q.i,2*x));d.o=2*x;}
  else if(E.id==='thief'){const top=others.slice().sort((a,b)=>b.cap-a.cap)[0],n=-ptGain(top.i,-4*x);ptGain(i,n);d.to=top.i;d.v=n;}
  else if(E.id==='gas')d.v=ptGain(i,-4*x);
  else if(E.id==='surf'){const o=pick(others);d.a=p.nd;d.to=o.i;p.nd=o.nd;d.b=o.nd;if(!o.hide)fight=o.i;}
  else if(E.id==='gift'){const it=pick(Object.keys(PTI));p.it.push(it);d.it=it;}
  else if(E.id==='dig'){const from=S.pl.map(q=>q.nd);let to=shuffle(from.slice());for(let k=0;k<8&&to.every((v,j)=>v===from[j]);k++)to=shuffle(from.slice());S.pl.forEach((q,j)=>q.nd=to[j]);d.mv=S.pl.map((q,j)=>[from[j],to[j]]);}
  await ptPh('ev',d,3);
  if(fight>=0)await ptBattle(i,fight,0);
}

/* ---------- 만남 배틀 ---------- */
async function ptBattle(a,b,left,fin){
  const S=PT.st,A=S.pl[a],B=S.pl[b],obs=S.pl.filter(p=>p.i!==a&&p.i!==b).map(p=>p.i);
  const bets=await ptAskAll(obs,'meet',{a,b,fin:fin?1:0},8,3.2,()=>Math.random()<.5?a:b);
  let w=-1;
  if(A.bot&&B.bot){w=Math.random()<.5?a:b;await ptPh('clash',{a,b},2.6);}
  else{
    const mk=p=>({k:p.k,lv:PTC_.lv,ld:null,owner:p.bot?null:p.id,name:p.nm,sk:p.sk||0,tt:0}),run=PT.run;
    const R={kind:'ko',party:1,n:Math.random().toString(36).slice(2),mapId:Math.floor(Math.random()*KOMAPS.length),blue:[mk(A)],red:[mk(B)],bets:Object.entries(bets).map(([i,v])=>[+i,v])};
    const pr=new Promise(r=>PT.batRes=r);ptSet('battle',{a,b,R,fin:fin?1:0},0);
    const t=await Promise.race([pr,ptSleep(150000).then(()=>-1)]);ptChk(run);PT.batRes=null;if(G)G=null;NET.started=false;w=t===0?a:t===1?b:-1;}
  if(fin&&w<0)w=Math.random()<.5?a:b;
  const d={a,b,w,fin:fin?1:0,left:left||0,ok:[]};
  if(w>=0){const l=w===a?b:a;S.pl[w].win++;
    if(!fin){const c=S.pl[l].cap,n=Math.min(c,Math.max(PTC_.stealMin,Math.round(c*PTC_.steal)));ptGain(l,-n);ptGain(w,n);d.v=n;}
    for(const i of obs)if(bets[i]===w){if(!fin)ptGain(i,PTC_.bet);d.ok.push(i);}}
  await ptPh('bres',d,3.4);
  return w;
}
/* 배틀 화면 시작 (모두) */
function ptBatStart(R){
  if(PT.batN===R.n)return;PT.batN=R.n;
  const mine=[...R.blue,...R.red],conv=x=>({c:chOf(x.k),lv:x.lv,ld:x.ld,owner:x.owner,name:x.name,sk:x.sk||0,me:x.owner===NET.id});
  Object.assign(NET,{started:!PT.solo,snaps:[],ev:[],acc:0,inAcc:0,fol:0,lastFz:-1,last:{}});
  if(!PT.solo){
    if(NET.host)for(const x of mine)if(x.owner&&x.owner!==NET.id&&!NET.inCh[x.owner]){const c=SBC.channel('pb-in-'+NET.code+'-'+x.owner,{config:{broadcast:{self:false}}});
      c.on('broadcast',{event:'i'},({payload})=>onInput(x.owner,payload));c.on('broadcast',{event:'a'},({payload})=>onAction(x.owner,payload));c.subscribe();NET.inCh[x.owner]=c;}
    if(!NET.host&&!NET.myIn){NET.myIn=SBC.channel('pb-in-'+NET.code+'-'+NET.id,{config:{broadcast:{self:false}}});NET.myIn.subscribe();}}
  const Q={mode:'ko',party:1,mapId:R.mapId,blue:R.blue.map(conv),red:R.red.map(conv)};
  showScr('mm');$('#mmIn').innerHTML=`<div class="vs"><div class="team">${tmHTML(Q.blue[0],'b')}</div><div class="vsx">VS</div><div class="team">${tmHTML(Q.red[0],'r')}</div></div>`;sfx('bigboom');
  ptStop(PT.vsT);PT.vsT=ptLater(()=>{if(!PT.on||!PT.st||PT.st.ph!=='battle')return;startGame(Q);const me=ptMe(),b=(R.bets||[]).find(x=>x[0]===me);if(G&&G.spec)ptSpecTag(b?`관전 중 · 내 예상: ${esc(PT.st.pl[b[1]].nm)}`:'관전 중');},1500);
}
/* startGame 끝에서 호출: 단판 설정, 싸우지 않으면 관전 카메라 */
function ptBatInit(){G.party=1;G.tour=0;G.tourT=9;G.ko.need=1;G.names=[G.ents[0].name,G.ents[1].name];G.zk=.92;
  for(const e of G.ents){e.maxHp=Math.round(e.maxHp*PTC_.hp);e.hp=e.maxHp;}
  for(const e of G.ents)if(!e.owner&&!e.me){e.ai.err=.16;e.ai.react=.28;e.ai.supP=.7;}
  if(!G.ents.some(e=>e.me)){G.spec=1;const c=G.map.center||{x:G.map.C*T/2,y:G.map.R*T/2};P=makeB(G.ents[0].ch,0,c.x,c.y,true,1);P.alive=false;P.respawn=1e9;P.gadMax=0;G.cam.x=c.x;G.cam.y=c.y;G.zk=.86;}}
/* 관전 카메라: 두 포켓몬 가운데 */
function ptSpecCam(){const a=G.ents.filter(e=>e.alive);if(!a.length)return;P.x=a.reduce((s,e)=>s+e.x,0)/a.length;P.y=a.reduce((s,e)=>s+e.y,0)/a.length;}
/* 배틀이 끝나 결과를 보여 줄 때 (showResult 에서 호출) */
function ptBatEnd(){const g=G;setTimeout(()=>{if(G===g)ptBatEnd0();},0);}/* update() 도중에 G 를 지우지 않게 다음 틱에 */
function ptBatEnd0(){const r=G.result,t=r.res==='draw'?-1:r.res==='win'?P.team:1-P.team;G=null;NET.started=false;ptSpecTag(null);IN.mv=IN.atk=IN.sup=null;showScr('party');if(ptHost()&&PT.batRes)PT.batRes(t);}
function ptSpecTag(h){let e=$('#ptSpec');if(!h){if(e)e.style.display='none';return;}e.innerHTML=h;e.style.display='';}

/* ---------- 미니게임 ---------- */
async function ptMini(){
  const S=PT.st,run=PT.run;S.bag=(S.bag||[]).filter(k=>PMG[k]);const gv=ptGv(),ok=k=>(PMG[k].gv||1)<=gv;if(!S.bag.some(ok))S.bag=S.bag.concat(shuffle(Object.keys(PMG).filter(k=>ok(k)&&!S.bag.includes(k))));
  const g=S.bag.splice(S.bag.findIndex(ok),1)[0],seed=Math.floor(Math.random()*1e9);
  await ptAskAll(S.pl.map(p=>p.i),'mgi',{g,seed},20,2.5,()=>1);
  const pr=new Promise(r=>PT.mgRes=r);ptSet('mg',{g,seed},0);
  const R=await Promise.race([pr,ptSleep((PMG[g].dur+14)*1000).then(()=>PT.M?ptMRank(PT.M):null)]);ptChk(run);PT.mgRes=null;
  const n=S.pl.length,pz=PTC_.prize[n]||PTC_.prize[4],L=(R||S.pl.map(p=>({s:p.i,r:1,x:'-'}))).map(o=>Object.assign(o,{p:pz[Math.min(o.r,pz.length)-1]||0}));
  for(const o of L){ptGain(o.s,o.p);if(o.r===1)S.pl[o.s].mg++;}
  await ptPh('mgr',{g,L},4.8);
}
/* ---------- 마무리 ---------- */
async function ptFinal(){
  const S=PT.st;let top=Math.max(...S.pl.map(p=>p.cap)),L=S.pl.filter(p=>p.cap===top).sort((a,b)=>b.win-a.win),champ=L[0].i;
  if(L.length>1){await ptPh('tie',{L:L.map(p=>p.i)},2.8);for(let k=1;k<L.length;k++)champ=await ptBattle(champ,L[k].i,0,1);}
  const rk=ptRank().filter(i=>i!==champ);rk.unshift(champ);
  await ptPh('drum',{},2.6);ptSet('final',{rk},0);
}
function ptAgain(){if(!ptHost())return;PT.run++;PT.wait=PT.multi=null;PT.st=ptLobby();if(!PT.solo)ptPush();ptApply();}
