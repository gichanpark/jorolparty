# 조롤 파티 빌드: python3 build.py [브롤포켓몬즈 저장소 경로]
# 배틀 엔진(포켓몬·기술·그림)은 브롤포켓몬즈 소스에서 그대로 가져오고, 그 위에 이 게임의 화면·보드·미니게임을 붙여 index.html 한 파일로 만든다.
# 브롤포켓몬즈 저장소는 읽기만 하고 고치지 않는다. 브롤에 새 포켓몬이 나오면 다시 빌드만 하면 말로 쓸 수 있다.
import os,sys,json,re
D=os.path.dirname(os.path.abspath(__file__));BR=sys.argv[1] if len(sys.argv)>1 else os.path.join(D,'..','brawlpokemons');A=os.path.join(BR,'dev','assets')
SITE='https://gichanpark.github.io/jorolparty/';VER='0.3.0';NAME='조롤 파티';DESC='주사위를 굴려 돌아다니다 만나면 배틀! 최대 4명이 함께하는 포켓몬 파티 게임'
rd=lambda p:open(p,encoding='utf-8').read()
s=rd(os.path.join(BR,'dev','game.src.html'));art=json.loads(rd(os.path.join(D,'src','art.json')))
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n:sys.exit(f'브롤 소스가 바뀌어 연결할 자리를 못 찾음 ({c}번): {a[:100]}')
    s=s.replace(a,b)
SRC=lambda *f:'\n'.join(rd(os.path.join(D,'src',x)) for x in f)
# ---- 이름·머리말
i,j=s.index('<title>'),s.index('<style>')
s=s[:i]+f'<title>{NAME}</title>\n<meta property="og:title" content="{NAME}">\n<meta property="og:description" content="{DESC}">\n<meta name="description" content="{DESC}">\n<meta property="og:image" content="{SITE}og.png">\n<meta property="og:url" content="{SITE}">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" href="{art["icon"]}">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="{NAME}">\n'+s[j:]
s=re.sub(r"const VER='[0-9.]+';",f"const VER='party {VER}';",s,count=1)
i=s.index('</style>');s=s[:i]+SRC('party.css')+'\n'+s[i:]
# ---- 화면: 브롤 로비·로그인 화면은 쓰지 않음
i,j=s.index('<div id="load" class="scr on">'),s.index('<div id="menu" class="scr lobby">')
s=s[:i]+f'<div id="load" class="scr on"><img id="ldLogo" class="px" alt="{NAME}" src="{art["logo"]}"><img id="ldBall" class="px ld-ball" alt=""><div class="ld-bar"><i id="ldFill"></i></div><div class="ld-pct" id="ldPct">불러오는 중... 0%</div><div id="ldEv"></div><div class="ld-tip" id="ldTip"></div></div>\n'+s[j:]
r('<div id="mm" class="scr"><div id="mmIn"></div></div>','<div id="mm" class="scr"><div id="mmIn"></div></div>\n'+SRC('party.html').replace('/*JPLOGO*/',art['logo']).replace('/*JPVER*/',VER))
r("function showScr(id){","function showScr(id){if(id==='menu')id=JP.user||JP.guest?'jpHome':'jpLogin';else if(id==='login'||id==='starter')id='jpLogin';jpBg(id);if(id==='jpHome')jpFill();")
r("function refreshMenu(){","function refreshMenu(){return;")
r("  $('#ldTip').textContent='TIP · '+pick(TIPS);","  $('#ldTip').textContent='브롤포켓몬즈 계정의 포켓몬으로 즐기는 파티 게임';")
r("setTimeout(()=>afterLoad(),250);","setTimeout(()=>jpBoot(),250);")
# ---- 브롤 저장·서버 기능 끄기 (계정 기록은 읽기만)
r("let SAVE={sel:'pikachu',mode:'gem',tro:{}};\ntry{","let SAVE={sel:'pikachu',mode:'gem',tro:{}};\nif(0)try{")
r("function saveLocal(){","function saveLocal(){return;")
r("function serverSave(){","function serverSave(){return;");r("function serverPush(){","function serverPush(){return;")
r("setTimeout(updPoll,8000);setInterval(updPoll,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)updPoll();});","")
r("setTimeout(devCheck,1500);","")
r("setInterval(()=>{try{if(!document.hidden)seasonShow();}catch(e){}},30000);","")
r("setInterval(()=>{if(ACC.token&&!document.hidden)pingNow();},7000);","")
# ---- 루프·음악
r('function recTick(){','const PTNAME='+json.dumps(NAME,ensure_ascii=False)+';\n'+SRC('assets.js','net.js','board.js','games.js','games2.js','home.js')+'\nfunction recTick(){')
r("  if(G){try{if(NET.on&&!NET.host)clientUpdate(dt);","  if(!G){try{if(PT.on)ptFrame(dt);jpFrame(dt);}catch(err){console.error(err);errLog('ptloop',{m:String(err&&err.message),s:String(err&&err.stack||'').slice(0,1500),ph:PT.st&&PT.st.ph});}}\n  if(G){try{if(NET.on&&!NET.host)clientUpdate(dt);")
r("function musWant(){if(!AC||AC.state!=='running')return;let w='lobby';","function musWant(){if(!AC||AC.state!=='running')return;let w=PT.on&&ptMus()||'party';")
# ---- 배틀: 단판·관전
r("  IN.mv=IN.atk=IN.sup=null;\n  showScr(null);\n}","  if(R.party)ptBatInit();\n  IN.mv=IN.atk=IN.sup=null;\n  showScr(null);\n}")
r("function visibleTo(e,team){\n","function visibleTo(e,team){\n  if(G.spec)return true;\n")
r("  if(w>=0&&G.ko.s[w]>=2){endMatch('ko'","  if(w<0&&G.party){endMatch('ko','draw');return;}\n  if(w>=0&&G.ko.s[w]>=(G.ko.need||2)){endMatch('ko'")
r("  const msg=w<0?'무승부 라운드':(w===P.team?'라운드 승리!':'라운드 패배');","  const msg=G.party?(w<0?'무승부!':G.names[w]+' 승리!'):w<0?'무승부 라운드':(w===P.team?'라운드 승리!':'라운드 패배');")
r(",msg,'#fde047',1);addText(G.cam.x,G.cam.y-60,msg,'#fde047',1);\n  if(w<0&&G.party)",",G.party?'':msg,'#fde047',1);if(!G.party)addText(G.cam.x,G.cam.y-60,msg,'#fde047',1);\n  if(w<0&&G.party)") # 단판이라 바로 결과 글자가 나옴 → 겹치지 않게
r("  if(mode==='ko'){big=res==='win'?'승리!':'패배...';","  if(mode==='ko'&&G.party){G.result={big:res==='draw'?'무승부!':G.spec?G.names[res==='win'?P.team:1-P.team]+' 승리!':res==='win'?'승리!':'패배...',sub:'',res,d:0,party:1};setTimeout(()=>sfx(res==='lose'?'lose':'win'),500);return;}\n  if(mode==='ko'){big=res==='win'?'승리!':'패배...';")
r("  if(G&&G.result&&G.result.hoopa){hrAfter(G.result.res);return;}","  if(G.party){ptBatEnd();return;}")
r("function updateCam(dt){\n","function updateCam(dt){\n  if(G.spec)ptSpecCam();\n")
r("  if(!P.alive&&(TM()||G.mode==='train')&&P.respawn<","  if(!P.alive&&!G.spec&&(TM()||G.mode==='train')&&P.respawn<")
r("tx('나',cx-84,72,11,'#bfdbfe');tx('상대',cx+84,72,11,'#fecaca');tx('라운드 '+G.ko.round+' · 2판 먼저 이기면 승리',cx,92,11,'#e9d5ff');\n","tx(G.names[me],cx-84,72,11,'#bfdbfe');tx(G.names[1-me],cx+84,72,11,'#fecaca');if(G.intro>0)tx('단판 승부 · 시간이 끝나면 남은 체력으로 결정',cx,92,11,'#e9d5ff');\n")
r("    for(let i=0;i<2;i++){const on0=sc[me]>i,on1=sc[1-me]>i;","    for(let i=0;i<1;i++){const on0=sc[me]>i,on1=sc[1-me]>i;")
r("  if(touch&&!(G.mode==='sd'&&!P.alive)){\n    if(IN.mv)stick","  if(G.spec){}else if(touch&&!(G.mode==='sd'&&!P.alive)){\n    if(IN.mv)stick")
r("  if(G.intro>0){tx(G.mode==='ko'?'라운드 '+G.ko.round:","  if(G.intro>0){if(!G.party)tx(G.mode==='ko'?'라운드 '+G.ko.round:")
r("  if(NET.inAcc>=1/ihz&&(changed||mx||my||NET.inAcc>1)){","  if(!G.spec&&NET.inAcc>=1/ihz&&(changed||mx||my||NET.inAcc>1)){")
# ---- 방 (브롤 방과 섞이지 않게 채널 이름을 따로 씀)
r("'pb-room-'","'jp-room-'");r("'pb-in-'","'jp-in-'",n=s.count("'pb-in-'"))
r("function modal(html){$('#mbox').classList.remove('wide');","function modal(html){$('#mbox').classList.remove('wide','pk');")
# 끊기면 0.6초부터 최대 3초 간격으로 다시 붙음 (라이브러리 기본은 최대 10초)
r("{realtime:{params:{eventsPerSecond:40}}}","{realtime:{params:{eventsPerSecond:40},reconnectAfterMs:n=>[600,1000,1500,2000][n-1]||3000}}")
# 방에 들어온 뒤에는 연결이 끊겨도 나가지 않음 (ptLink 가 처리)
r("  ch.subscribe(async st=>{\n    if(st==='SUBSCRIBED'){\n      if(asHost)","  ch.subscribe(async st=>{\n    if(NET.ch!==ch)return;if(PT.on){ptLink(st);return;}\n    if(st==='SUBSCRIBED'){\n      if(asHost)")
r("function bc(event,payload){if(NET.ch)NET","function bc(event,payload){if(NET.ch&&(!PT.on||NET.ch.state==='joined'))NET")
r("function sendIn(ev2,p){if(NET.myIn)","function sendIn(ev2,p){if(NET.myIn&&NET.myIn.state==='joined')")
# 연결이 느리면 방장이 늦게 보임 → 바로 '방 없음'으로 끝내지 않고 3초쯤 더 찾아봄
r("      else{setTimeout(()=>{if(!NET.on)return;const ms=members();const h=ms.find(m=>m.host);\n","      else{let tr=0;const chk=()=>{if(!NET.on||NET.ch!==ch)return;const ms=members();const h=ms.find(m=>m.host);\n        if(!h&&tr++<5){setTimeout(chk,600);return;}\n")
r("ch.track(myMeta(NET.myTeam)).then(()=>{closeModal();showRoom();});},1300);}","ch.track(myMeta(NET.myTeam)).then(()=>{closeModal();showRoom();});};setTimeout(chk,1300);}")
r("function myMeta(team){","function myMeta(team){if(NET.kind==='party')return ptMeta();")
r("  ch.on('presence',{event:'sync'},()=>onPresence());","  ptHook(ch);\n  ch.on('presence',{event:'sync'},()=>onPresence());")
r("await ch.track(myMeta(0));closeModal();showRoom();}","await ch.track(ptMeta());closeModal();ptHosted();return;}")
r("        NET.kind=h.kind||'gem';\n","        NET.kind='party';ptJoin(ms,h);return;\n")
r("  const ms=members();NET.members=ms;\n","  const ms=members();NET.members=ms;if(PT.on){ptPresence(ms);return;}\n")
r("function netLeave(msg){\n","function netLeave(msg){\n  if(PT.on){ptLeave(msg);return;}\n")
r("function showRoom(){G=null;","function showRoom(){ptLobbyUI();return;G=null;")
r("function quitGame(){if(NET.on)","function quitGame(){if(PT.on){ptLeave();return;}if(NET.on)")
# ---- 에셋
for k,f in [('SPRITES','icons.js'),('TILES','tiles.js'),('POR','por.js'),('SHINY','shiny.js'),('SKINS','skins.js'),('FONT','font.b64')]:s=s.replace('/*'+k+'*/',rd(os.path.join(A,f)))
for m in re.findall(r"\('([A-Z0-9]+)','([\w.]+)'\)",rd(os.path.join(BR,'dev','build.py'))):s=s.replace('/*'+m[0]+'*/',rd(os.path.join(A,m[1])))
left=[x for x in re.findall(r'/\*[A-Z0-9]{3,}\*/',s) if x!='/*PIMG*/']  # PIMG 는 브롤 소스에 원래 있는 주석
if left:sys.exit('안 채워진 자리: '+str(set(left)))
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(s);print('built index.html',len(s))
