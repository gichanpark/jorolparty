/* =====================================================================
   조롤 파티 · 타이틀 / 계정 연동 / 설정
   브롤포켓몬즈 계정은 읽기만 함: 저장·선물·로그인 상태를 절대 바꾸지 않음 (ACC.token 을 비워 두어 브롤 쪽 저장·핑이 모두 꺼짐)
   ===================================================================== */
const JP={user:null,tok:null,guest:false,src:null,t:0,walk:null};
const jpLS={get:k=>{try{return localStorage.getItem(k);}catch(e){return null;}},set:(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}},del:k=>{try{localStorage.removeItem(k);}catch(e){}}};
/* 받은 계정 카드를 이 게임의 메모리에만 올림 */
function jpUse(r,src){
  const own=Array.isArray(r.own)?r.own.filter(k=>CH.some(c=>c.k===k)):[];
  const S={sel:r.sel||'pikachu',mode:'gem',tro:{},lv:{},coins:0,gems:0,own:own.length?own:STARTERS.slice(),nick:r.nick||r.user,name:r.nick||r.user,tmp:r.tmp||null,sk:r.sk||{},shy:r.shy||[],skn:r.skn||[],vol:SAVE.vol};
  if(r.admin){S.own=CH.map(c=>c.k);S.shy=Object.keys(SPRS);S.skn=Object.keys(THEMES).flatMap(k=>THEMES[k].map(t=>k+'_'+t.id));}
  SAVE=S;if(!owns(SAVE.sel))SAVE.sel=SAVE.own[0];JP.user=r.user;JP.guest=false;JP.src=src;JP.few=!own.length;ACC.user=r.user;ACC.token=null;ACC.admin=false;PT.ck=null;const k=jpLS.get('jp_piece');if(k&&owns(k))PT.ck=k;
}
function jpGuest(){const v=SAVE.vol;SAVE={sel:STARTERS[0],mode:'gem',tro:{},lv:{},coins:0,gems:0,own:STARTERS.slice(),nick:'손님'+(100+Math.floor(Math.random()*900)),sk:{},shy:[],skn:[],vol:v};JP.user=null;JP.guest=true;JP.src=null;ACC.user=null;PT.ck=null;const k=jpLS.get('jp_piece');if(k&&owns(k))PT.ck=k;jpHome();}
/* 같은 브라우저에 있는 브롤포켓몬즈 기록 (읽기 전용) */
function jpLocal(){try{const s=JSON.parse(jpLS.get('pokebrawl1')||'null');if(!s||!s.acct||!s.own||!s.sg||s.sg!==sealOf(s))return null;return {user:s.acct,nick:s.nick,own:s.own,sel:s.sel,tmp:s.tmp,sk:s.sk,shy:s.shy,skn:s.skn};}catch(e){return null;}}
async function jpBoot(){
  const vs=jpLS.get('jp_vol');if(vs)try{SAVE.vol=JSON.parse(vs);}catch(e){}
  if(!jpLS.get('jp_out')){
    const tk=jpLS.get('jp_token')||jpLS.get('pb_token');
    if(tk){try{const r=await rpc('jp_me',{p_token:tk});if(r&&r.ok){jpUse(r,'server');JP.tok=r.token;jpLS.set('jp_token',r.token);jpHome();return;}if(r&&r.ok===false)jpLS.del('jp_token');}catch(e){}}
    const l=jpLocal();if(l){jpUse(l,'local');jpHome();return;}}
  jpLogin();
}
function jpLogin(){JP.user=null;JP.guest=false;showScr('jpLogin');$('#jpErr').textContent='';}
async function jpDoLogin(){
  const u=$('#jpId').value.trim().toLowerCase(),p=$('#jpPw').value,er=t=>$('#jpErr').textContent=t;
  if(!/^[a-z0-9_]{3,12}$/.test(u))return er('브롤포켓몬즈 아이디를 적어 주세요 (영문 소문자·숫자·_)');if(p.length<4)return er('비밀번호를 적어 주세요');
  $('#jpIn').disabled=true;er('계정을 확인하는 중...');
  try{const r=await rpc('jp_login',{p_user:u,p_pw:p});
    if(r&&r.ok){$('#jpPw').value='';jpUse(r,'server');JP.tok=r.token;jpLS.set('jp_token',r.token);jpLS.del('jp_out');sfx('found');jpHome();}
    else er(r&&r.err==='wrong'?'아이디 또는 비밀번호가 틀렸어요':r&&r.err==='banned'?'이용이 정지된 계정이에요':'계정 연동 서버가 아직 준비되지 않았어요');
  }catch(e){er('서버에 연결하지 못했어요. 인터넷을 확인해 주세요');}
  $('#jpIn').disabled=false;}
function jpLogout(){jpLS.del('jp_token');jpLS.set('jp_out','1');closeModal();jpLogin();}
/* ---------- 타이틀 ---------- */
function jpHome(){if(!PT.on)showScr('jpHome');}
/* showScr('jpHome') 때마다 불려서 내용 채움 */
function jpFill(){
  const k=ptPick(),c=chOf(k);
  $('#jpPor').src=ptPor(k,skinId(k));$('#jpNm').textContent=ptName();$('#jpSub').textContent=JP.guest?'로그인 안 함 · 기본 포켓몬 3마리':`브롤포켓몬즈 연동됨 · 포켓몬 ${SAVE.own.length}마리`;
  $('#jpHero').src=sprOf(k);$('#jpPk').textContent=c.nm;$('#jpAcc').textContent=JP.guest?'로그인':'계정';
  if(JP.few&&!JP.told){JP.told=1;toast('브롤포켓몬즈에서 첫 포켓몬을 고르면 그 포켓몬을 말로 쓸 수 있어요');}
}
function jpAccUI(){sfx('ui');if(JP.guest){jpLogin();return;}
  modal(`<h2>계정</h2><div style="font-size:16px;margin-bottom:6px">${esc(ptName())} <span style="font-size:11px;opacity:.7">${esc(JP.user)}</span></div><div style="font-size:11px;line-height:1.8;opacity:.9">브롤포켓몬즈에서 가진 포켓몬과 스킨을 말로 쓸 수 있어요.<br>이 게임은 브롤포켓몬즈 기록을 읽기만 해요. 트로피나 금구슬은 바뀌지 않아요.</div><div class="mrow"><button class="btn sm" id="jpRe">포켓몬 새로 불러오기</button><button class="btn b2 sm" id="jpLo">로그아웃</button><button class="btn b2 sm" onclick="closeModal()">닫기</button></div>`);
  $('#jpLo').onclick=jpLogout;$('#jpRe').onclick=()=>{jpLS.del('jp_out');closeModal();jpBoot();};}
function jpHelp(){sfx('ui');const T=(k,t,d)=>`<div class="jph"><canvas width="36" height="26" data-k="${k}"></canvas><div><b>${t}</b><span>${d}</span></div></div>`;
  modal(`<h2>게임 방법</h2><div class="pkb"><div class="jphs">${T('start','출발','지날 때마다 금뚜껑 +'+PTC_.lap)}${T('plus','획득 칸','금뚜껑 +'+PTC_.plus)}${T('minus','손실 칸','금뚜껑 -'+PTC_.minus)}${T('event','이벤트 칸','포켓몬이 나타나 무슨 일이든 벌어져요')}${T('shop','상점','지나가기만 해도 도구를 살 수 있어요')}</div>
  <div class="jpht"><b>만나면 배틀!</b> 상대를 지나치거나 같은 칸에 서면 브롤포켓몬즈로 1대1 단판 배틀을 해요. 모두 같은 파워로 싸우고, 이기면 상대 금뚜껑의 30%를 뺏어요.<br><b>턴이 끝나면 미니게임!</b> 순위에 따라 금뚜껑 10 · 5 · 3개를 받아요.<br><b>마지막에</b> 금뚜껑이 가장 많은 사람이 우승이에요. 마지막 2턴은 칸 효과가 2배!</div></div><div class="mrow"><button class="btn sm" onclick="closeModal()">알겠어요</button></div>`);
  $('#mbox').classList.add('pk');document.querySelectorAll('.jph canvas').forEach(c=>ptPlate(c.getContext('2d'),{k:c.dataset.k,x:18,y:12},0));}
function jpSet(){sfx('ui');const v=VOL();modal(`<h2>설정</h2><div style="min-width:300px"><div class="arow"><span style="width:70px">효과음</span><input type="range" id="jvS" min="0" max="100" value="${v.s}" style="flex:1"></div><div class="arow"><span style="width:70px">배경음악</span><input type="range" id="jvM" min="0" max="100" value="${v.m}" style="flex:1"></div></div><div class="mrow"><button class="btn sm" onclick="closeModal()">닫기</button></div>`);
  const up=()=>{v.s=+$('#jvS').value;v.m=+$('#jvM').value;applyVol();jpLS.set('jp_vol',JSON.stringify(v));};$('#jvS').oninput=up;$('#jvM').oninput=up;$('#jvS').onchange=()=>sfx('gem');}
/* 타이틀 배경 그림은 타이틀·로그인·방 화면에서만 보임. 배틀·VS·보드에서는 숨겨야 함 (안 그러면 배틀 화면을 덮음) */
function jpBg(id){const c=$('#jpCv');if(c)c.style.display=id==='jpHome'||id==='jpLogin'||id==='ptRoom'?'block':'none';}
/* 타이틀 배경: 보드 위를 내 포켓몬들이 산책 */
let JCV=null;
function jpFrame(dt){
  const on=$('#jpHome').classList.contains('on')||$('#jpLogin').classList.contains('on')||$('#ptRoom').classList.contains('on');if(!on||G||!ptBuild())return;JP.t+=dt;
  if(!JCV)JCV=$('#jpCv');const cw=Math.round(W*DPR),ch=Math.round(H*DPR);if(JCV.width!==cw||JCV.height!==ch){JCV.width=cw;JCV.height=ch;}
  const vh=200,vw=Math.ceil(vh*W/H);if(PLO.width!==vw||PLO.height!==vh){PLO.width=vw;PLO.height=vh;}const c=plo;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.globalAlpha=1;
  const own=SAVE.own||['pikachu','charizard','gengar','snorlax','greninja','lucario','dragonite'].filter(k=>CH.some(c=>c.k===k)),wk=JP.user+'|'+own.length;
  if(!JP.walk||JP.wk!==wk){JP.wk=wk;const L=shuffle(own.slice()).slice(0,7);JP.walk=L.map((k,i)=>({k,sk:skinId(k)||0,nd:Math.floor(i*PTB.N.length/L.length),to:null,t:Math.random(),w:0}));}
  const cx=PTX0+20+(Math.sin(JP.t*.06-1)*.5+.5)*Math.max(0,PTB.W-PTX0-20-vw),cy=clamp(100+Math.sin(JP.t*.043)*100,0,PTB.H-vh);
  c.fillStyle='#1b4b73';c.fillRect(0,0,vw,vh);c.save();c.translate(-Math.round(cx),-Math.round(cy));c.drawImage(PTB.img,0,0);ptWaves(c,JP.t);
  const L=PTB.trees.filter(t=>t.x>cx-24&&t.x<cx+vw+24&&t.y>cy-4&&t.y<cy+vh+34).slice();
  for(const w of JP.walk){if(w.w>0){w.w-=dt;}else{if(w.to==null){w.to=pick(PTB.N[w.nd].n);w.t=0;}w.t+=dt*1.5;if(w.t>=1){w.nd=w.to;w.to=null;w.t=0;if(Math.random()<.3)w.w=.6+Math.random()*1.6;}}
    const a=PTB.N[w.nd],b=w.to!=null?PTB.N[w.to]:a,k=w.to!=null?w.t:0;L.push({pk:w,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k+2,h:w.to!=null?Math.abs(Math.sin(k*Math.PI*2))*5:0,d:b.x>=a.x&&b!==a?1:-1});}
  L.sort((a,b)=>a.y-b.y);for(const t of L){if(t.pk){ptEl(c,t.x,t.y,8,3,'rgba(15,10,25,.4)');ptSpr(c,ptNat(t.pk.k,t.pk.sk),t.x,t.y-t.h,t.d);}else ptDeco(c,t,JP.t);}
  c.restore();const x=JCV.getContext('2d');x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.drawImage(PLO,0,0,cw,ch);
}
$('#jpIn').onclick=jpDoLogin;$('#jpPw').addEventListener('keydown',e=>{if(e.key==='Enter')jpDoLogin();});$('#jpId').addEventListener('keydown',e=>{if(e.key==='Enter')$('#jpPw').focus();});$('#jpGu').onclick=()=>{sfx('found');jpGuest();};
$('#jpMk').onclick=()=>ptOpen();$('#jpSo').onclick=()=>ptSolo();/* 한글 자판 상태로 친 코드도 알아듣게: ㅁ→A, 뮤→AB... */
const JPKO={ㅂ:'Q',ㅈ:'W',ㄷ:'E',ㄱ:'R',ㅅ:'T',ㅛ:'Y',ㅕ:'U',ㅑ:'I',ㅐ:'O',ㅔ:'P',ㅁ:'A',ㄴ:'S',ㅇ:'D',ㄹ:'F',ㅎ:'G',ㅗ:'H',ㅓ:'J',ㅏ:'K',ㅣ:'L',ㅋ:'Z',ㅌ:'X',ㅊ:'C',ㅍ:'V',ㅠ:'B',ㅜ:'N',ㅡ:'M',ㅃ:'Q',ㅉ:'W',ㄸ:'E',ㄲ:'R',ㅆ:'T',ㅒ:'O',ㅖ:'P',ㅘ:'HK',ㅙ:'HO',ㅚ:'HL',ㅝ:'NJ',ㅞ:'NP',ㅟ:'NL',ㅢ:'ML',ㄳ:'RT',ㄵ:'SW',ㄶ:'SG',ㄺ:'FR',ㄻ:'FA',ㄼ:'FQ',ㄽ:'FT',ㄾ:'FX',ㄿ:'FV',ㅀ:'FG',ㅄ:'QT'};
function jpCodeFix(s){const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',Z=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];let o='';
  for(const ch of s.normalize('NFC')){const n=ch.charCodeAt(0)-0xac00;const L=n>=0&&n<11172?[C[n/588|0],V[(n%588)/28|0],Z[n%28]]:[ch];for(const j of L)o+=JPKO[j]||j;}return o.toUpperCase().replace(/[^A-Z0-9]/g,'');}
$('#jpCode').addEventListener('input',e=>{if(!e.isComposing){const v=jpCodeFix(e.target.value).slice(0,4);if(v!==e.target.value)e.target.value=v;}});$('#jpCode').addEventListener('compositionend',e=>{e.target.value=jpCodeFix(e.target.value).slice(0,4);});
$('#jpJo').onclick=()=>{const c=jpCodeFix($('#jpCode').value).slice(0,4);if(c.length===4){$('#jpCode').blur();openRoom(c,false);}else toast('방 코드 4글자를 적어 주세요');};
$('#jpCode').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('#jpJo').click();});$('#jpAcc').onclick=jpAccUI;$('#jpHe').onclick=jpHelp;$('#jpSe').onclick=jpSet;$('#jpPc').onclick=()=>{sfx('ui');ptPickUI();};
$('#ptBack').onclick=()=>ptLeave();$('#ptX').onclick=()=>ptLeave();$('#ptGo').onclick=()=>ptStart();
