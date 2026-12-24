// 三國入卷多人連線：使用老師伺服器的原版 MP 全域介面，與 3D 小島相同。
// 不修改 mp.js，不自建 Socket.IO。
const MP = globalThis.MP;
const SERVER_URL = 'https://cfchen58.synology.me:3443';
const GAME = 'sanguo-book';
const bridge = window.SGOnlineBridge;
if (!bridge) throw new Error('遊戲主程式尚未初始化');
const $ = id => document.getElementById(id);
const safe = v => String(v ?? '').replace(/[<>\r\n]/g, '').trim().slice(0, 200);
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = v => String(v ?? '').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const peers = new Map();
const salt = Math.random().toString(36).slice(2,10);
let roster = [], joined = false, connecting = false, connectedName = '', lastJoin = 0, lastSync = 0;
const room = 'sanguo'; // 三國全體共用，不需房間代號
let lastServerNote = '', pendingChallenge = null, duel = null;
let extra = new Map();
const meId = () => String(MP?.me ?? '');
const isSelf = r => Boolean(r?.me) || (meId() && String(r?.id) === meId());
const nameTaken = name => roster.some(r => !isSelf(r) && norm(r.name) === norm(name));
const visible = () => [...peers.values()];
const modeLabel = () => ['魏','蜀','吳'][bridge.snapshot().faction] || '遊俠';
const root = document.createElement('section'); root.id = 'sgOnline';
root.innerHTML = `<button id="sgToggle" type="button" aria-expanded="false">多人連線 <span id="sgDot">○</span></button>
<div id="sgBody" hidden><header><strong>三國入卷・多人</strong><span id="sgStatus">等待連線</span></header>
<div class="sgModes"><button type="button" id="sgWorldTab">世界聊天</button><button type="button" id="sgFriendsTab">好友與私聊</button></div>
<p id="sgSelf">進入遊戲後自動加入</p><p id="sgDiagnostics" aria-live="polite">尚未接收玩家名單</p>
<div id="sgPeers" aria-live="polite">尚無其他玩家</div><div id="sgChatLog" role="log" aria-live="polite"></div>
<button type="button" id="sgChallengeDM" hidden>邀請目前私聊好友對戰</button><form id="sgChatForm"><input id="sgChatInput" maxlength="150" placeholder="輸入群聊訊息" aria-label="群聊訊息"><button type="submit">發送</button></form>
<p class="sgTip">雙人對戰：雙方各回答三題，勝者獲得2點。</p></div>`;
document.body.append(root);
const modal = document.createElement('section');modal.id = 'sgDuelModal';modal.hidden = true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');document.body.append(modal);
$('sgToggle').onclick = () => {const b=$('sgBody');b.hidden=!b.hidden;$('sgToggle').setAttribute('aria-expanded',String(!b.hidden));};
function status(s){$('sgStatus').textContent=s;$('sgDot').textContent=MP?.joined?'●':'○';}
function appendChat(who,content){const log=$('sgChatLog'),line=document.createElement('div');line.className='sgLine';const b=document.createElement('b');b.textContent=safe(who)+': ';line.append(b,document.createTextNode(String(content).slice(0,300)));log.append(line);while(log.children.length>45)log.firstChild.remove();log.scrollTop=log.scrollHeight;}
function diagnostics(){$('sgDiagnostics').textContent=`伺服器名單 ${roster.length} 人／同房其他玩家 ${peers.size} 人`+(lastServerNote?'｜'+lastServerNote:'');}
function renderPeers(){const host=$('sgPeers');host.replaceChildren();const header=document.createElement('div');header.textContent=`同房玩家 ${peers.size} 人`;host.append(header);for(const p of peers.values()){const row=document.createElement('div');row.className='sgPeer';const label=document.createElement('span');label.textContent=p.name+'・'+(p.faction||'遊俠');const inviteButton=document.createElement('button');inviteButton.textContent='查看史冊';inviteButton.disabled=false;inviteButton.onclick=()=>openPeerBook(p.id);row.append(label,inviteButton);host.append(row);}}
function clearPeers(){for(const p of peers.values())p.model?.parent?.remove(p.model);peers.clear();renderPeers();diagnostics();}
function createModel(look){const num=Math.max(0,Math.min(3,Number(look)||0)),model=bridge.createPlayerAvatar(num);model.userData.look=num;return model;}
function join(name){
 if(!MP||connecting || (joined && connectedName===name && MP.joined))return;
 connecting=true;connectedName=name;lastJoin=Date.now();status('正在連接老師伺服器');
 try{MP.connect(SERVER_URL,{name,look:Math.max(0,Math.min(3,Number(bridge.snapshot().look)||0)),room});}
 catch(err){connecting=false;status('伺服器連接失敗');lastServerNote=String(err.message||err);diagnostics();}
}
// 玩家名稱在開始遊戲之前驗證；不要進入地圖後才彈出改名視窗。
let admission = null;
let rosterReceived = false;
function admissionError(name) {
  alert(`「${name}」已被使用，請先在姓名欄改名，才能進入遊戲。`);
  const input = $('nm');
  if (input) { input.focus(); input.select(); }
  else if (typeof window.newGame === 'function') window.newGame();
}
function settleAdmission(){
  if(!admission)return;
  const pending=admission;
  if(nameTaken(pending.name)){
    clearTimeout(pending.timer);admission=null;connecting=false;
    status('名字已被使用');admissionError(pending.name);return;
  }
  // roster 中須包含本人，而且 MP.joined 成功，才算完成線上名稱驗證。
  if(MP?.joined && rosterReceived && roster.some(isSelf)){
    clearTimeout(pending.timer);admission=null;connecting=false;joined=true;
    pending.continueGame();
  }
}
function admitBeforeEntry(name, continueGame){
  name=safe(name).slice(0,16);
  if(!name){alert('請先輸入名字。');$('nm')?.focus();return;}
  if(admission)return;
  if(nameTaken(name)){admissionError(name);return;}
  if(!MP){continueGame();return;}
  if(MP.joined && connectedName===name && rosterReceived && roster.some(isSelf)){
    continueGame();return;
  }
  const button=$('nm')?.closest('.bookPages')?.querySelector('button');
  status('確認名字是否有人使用');
  admission={name,continueGame,timer:null};
  // 不能讓網路逾時卡死整個遊戲；伺服器無回應時退回單人模式。
  admission.timer=setTimeout(()=>{
    if(!admission || admission.name!==name)return;
    admission=null;connecting=false;
    if(nameTaken(name)){admissionError(name);return;}
    lastServerNote='連線逾時，暫以單人模式進入';diagnostics();
    continueGame();
  },6500);
  if(!MP.joined || connectedName!==name){
    connecting=false;joined=false;rosterReceived=false;
    join(name);
  }else settleAdmission();
}
function updatePlayers(rows){
 if(!Array.isArray(rows))return;
 roster=rows.filter(r=>r&&r.id!==undefined).map(r=>({...r,id:String(r.id),name:String(r.name??'玩家')}));
 rosterReceived=true;
 const myself=roster.find(isSelf);
 if(myself){
   connecting=false;joined=Boolean(MP?.joined);
   if(joined && !nameTaken(connectedName) && norm(myself.name)===norm(connectedName)){
      status('已連線');lastServerNote='';
   }
 }
 settleAdmission();
 const seen=new Set();
 for(const r of roster){
   if(isSelf(r))continue;
   const state=extra.get(r.id);
   // 老師原版 MP.connect 已用 room 隔離 players 名單；自訂狀態僅做補充，
   // 不可以因為狀態封包較晚到就隱藏已在線的角色。
   if(state && state.room!==room)continue;
   if(!Number.isFinite(Number(r.x))||!Number.isFinite(Number(r.z)))continue;
   seen.add(r.id);
   const look=Math.max(0,Math.min(3,Number(state?.look ?? r.look)||0));
   let peer=peers.get(r.id);
   if(!peer){peer={id:r.id,model:createModel(look)};bridge.scene.add(peer.model);peers.set(r.id,peer);}
   if(peer.model.userData.look!==look){peer.model.parent?.remove(peer.model);peer.model=createModel(look);bridge.scene.add(peer.model);}
   peer.name=r.name;peer.faction=state?.faction||'遊俠';peer.progress=state?.progress||[0,0,0];peer.collected=state?.collected||0;peer.x=Number(r.x);peer.z=Number(r.z);
   peer.model.position.set(peer.x,bridge.groundY(peer.x,peer.z),peer.z);
   peer.model.rotation.y=Number(r.r)||0;
 }
 for(const [id,p] of peers)if(!seen.has(id)){p.model?.parent?.remove(p.model);peers.delete(id);}
 renderPeers();diagnostics();
}
function refreshExtra(){updatePlayers(roster);}
function publishExtra(){if(!MP?.joined)return;const a=bridge.snapshot();MP.send('sanguo_book_state_v2',{room,look:a.look,faction:modeLabel(),progress:a.progress,collected:a.collected||0,time:Date.now()});}
function message(kind,payload,to=null){if(!MP?.joined)return false;MP.send('sanguo_book_duel_v2',{room,kind,to,who:bridge.snapshot().name,...payload});return true;}
if(MP){
 MP.on('status',(state,text)=>{status(text||state);if(state!=='online'){joined=false;connecting=false;clearPeers();}else settleAdmission();});
 MP.on('players',updatePlayers);
 MP.on('chat',(sender,content)=>{const msg=typeof content==='undefined'?sender:content;const text=typeof msg==='string'?msg:msg?.text??msg?.message??'';if(text){const who=typeof sender==='object'?sender?.name??'同學':typeof content==='undefined'?'同學':sender;appendChat(who,text);showIncomingWorldChat(who,text);}});
 MP.onMessage('sanguo_book_state_v2',(data,from)=>{
   const id=String(from?.id??from??'');if(!id||id===meId()||!data||data.room!==room)return;
   extra.set(id,{...data,time:Date.now()});refreshExtra();
 });
 MP.onMessage('sanguo_book_duel_v2',(m,from)=>{
   const id=String(from?.id??from??'');if(!m||m.room!==room||id===meId()||(m.to&&String(m.to)!==meId()))return;
   const packet={...m,from:id};if(m.kind==='invite')onInvite(packet);else if(m.kind==='accept')onAccept(packet);else if(m.kind==='decline')onDecline(packet);else if(m.kind==='score')onScore(packet);else if(m.kind==='duel_done')onDuelDone(packet);
 });
}else status('老師的 mp.js 尚未載入，單人模式可用');
$('sgWorldTab').onclick=()=>{chatTarget=null;setChatMode();renderPeers();};
$('sgFriendsTab').onclick=showFriendList;
$('sgChallengeDM').onclick=()=>{if(chatTarget!==null)invite(chatTarget);};

// 多人社交：好友為本機記錄，私聊訊息透過老師既有 MP.send 接口傳送。
let chatTarget=null;
const friendStorageKey=()=>`sanguoFriends:${norm(bridge.snapshot().name)}`;
const friends=()=>{try{return JSON.parse(localStorage.getItem(friendStorageKey())||'{}')}catch{return {}}};
function saveFriend(name){const obj=friends();obj[norm(name)]=name;localStorage.setItem(friendStorageKey(),JSON.stringify(obj));}
function isFriend(name){return Boolean(friends()[norm(name)]);}
function sendSocial(kind,payload,to=null){if(!MP?.joined)return false;try{MP.send('sanguo_social_v1',{kind,to,fromName:bridge.snapshot().name,...payload});return true;}catch(e){console.warn(e);return false;}}
function setChatMode(){const p=chatTarget&&peers.get(chatTarget);$('sgChallengeDM').hidden=!p;$('sgChatInput').placeholder=p?`私訊 ${p.name}`:'輸入世界聊天訊息';$('sgWorldTab').textContent=p?`返回世界聊天`:'世界聊天';$('sgSelf').textContent=p?`正在與 ${p.name} 私聊`:'世界聊天';$('sgBody').hidden=false;$('sgToggle').setAttribute('aria-expanded','true');}
function showFriendList(){
 chatTarget=null;setChatMode();const all=Object.values(friends()),active=visible().filter(p=>isFriend(p.name));const host=$('sgPeers');host.replaceChildren();
 const head=document.createElement('strong');head.textContent=`好友 ${all.length} 位（在線 ${active.length} 位）`;host.append(head);
 for(const name of all){const row=document.createElement('div');row.className='sgPeer';const p=active.find(v=>norm(v.name)===norm(name));const label=document.createElement('span');label.textContent=name+(p?'・在線':'・離線');row.append(label);if(p){const btn=document.createElement('button');btn.textContent='私聊';btn.onclick=()=>openDirectMessage(p.id);row.append(btn);}host.append(row);}
 if(!all.length)appendChat('系統','尚未加入好友；靠近玩家按 E 查看個人史冊。');
}
function profileHTML(p){const prog=p.progress||[0,0,0],items=Number(p.collected)||0;return `<div class="sgProfileBook"><div class="sgProfilePage"><h3>${esc(p.name)}</h3><p>陣營：${esc(p.faction||'遊俠')}</p><p>角色外觀：${['短髮裙袍','長髮裙袍','短髮束袖','長髮束袖'][Math.max(0,Math.min(3,Number(p.model?.userData?.look)||0))]}</p></div><div class="sgProfilePage"><h3>公開探索進度</h3><p>魏 ${Number(prog[0])||0}／蜀 ${Number(prog[1])||0}／吳 ${Number(prog[2])||0}</p><p>已收集古物：${items} 件</p><p>${isFriend(p.name)?'已是好友':'尚未成為好友'}</p></div></div>`;}
function openPeerBook(id){const p=peers.get(String(id));if(!p)return;const friend=isFriend(p.name);dialogHTML(`${p.name} 的個人史冊`,profileHTML(p),`<button id="sgFriend">${friend?'已加好友':'加好友'}</button><button id="sgDM">私聊</button><button id="sgClose">關閉</button>`);$('sgFriend').disabled=friend;$('sgFriend').onclick=()=>{if(sendSocial('friend_request',{},id)){appendChat('系統',`已向 ${p.name} 發出好友邀請`);closeDuel();}};$('sgDM').onclick=()=>{if(!isFriend(p.name)){appendChat('系統','請先加好友並等待對方接受');return;}chatTarget=id;closeDuel();setChatMode();$('sgBody').hidden=false;};$('sgClose').onclick=closeDuel;}
function openDirectMessage(id){const p=peers.get(String(id));if(!p)return;chatTarget=id;setChatMode();$('sgBody').hidden=false;}
MP?.onMessage?.('sanguo_social_v1',(m,from)=>{if(!m)return;const id=String(from?.id??from??'');if(id===meId())return;if(m.to&&String(m.to)!==meId())return;const person=peers.get(id)?.name||safe(m.fromName)||'玩家';if(m.kind==='friend_request'){dialogHTML('好友邀請',`<p>${esc(person)} 想加入你的好友名單。</p>`,`<button id="sgYes">接受</button><button id="sgNo">拒絕</button>`);$('sgYes').onclick=()=>{saveFriend(person);sendSocial('friend_accept',{},id);appendChat('系統',`已與 ${person} 成為好友`);closeDuel();};$('sgNo').onclick=()=>closeDuel();}else if(m.kind==='friend_accept'){saveFriend(person);appendChat('系統',`${person} 接受了好友邀請`);}else if(m.kind==='dm'){appendChat(`${person}（私聊）`,safe(m.text));setBubble(id,m.text);if(chatTarget===null)appendChat('系統',`可點選 ${person} 的史冊繼續私聊`);}});
const bubbles=new Map();
function setBubble(id,text){bubbles.set(String(id),{text:safe(text).slice(0,44),until:Date.now()+5200});}
function showIncomingWorldChat(sender,text){const name=typeof sender==='object'?sender?.name:sender;const p=[...peers.values()].find(v=>norm(v.name)===norm(name));if(p)setBubble(p.id,text);}
// 共用 E 鍵與手機的互動按鈕：維持原本近距離玩家優先規則。
bridge.interactNearbyPlayer=()=>{
  if(bridge.snapshot().mode!=='map'||!modal.hidden)return false;
  const a=bridge.snapshot();
  const nearest=[...peers.values()].map(p=>({p,d:Math.hypot(p.x-a.x,p.z-a.z)})).filter(t=>t.d<17).sort((v,w)=>v.d-w.d)[0];
  if(!nearest)return false;
  openPeerBook(nearest.p.id);return true;
};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()!=='e'||e.repeat||e.target?.closest?.('input,textarea,select'))return;if(bridge.interactNearbyPlayer()){e.preventDefault();e.stopImmediatePropagation();}},true);
$('sgChatForm').onsubmit=e=>{e.preventDefault();const input=$('sgChatInput'),text=safe(input.value).slice(0,150);if(!text)return;if(!MP?.joined){appendChat('系統','尚未加入伺服器');return;}if(chatTarget){const p=peers.get(chatTarget);if(!p||!isFriend(p.name)){appendChat('系統','請先與對方成為好友');return;}if(sendSocial('dm',{text},chatTarget)){appendChat(`${bridge.snapshot().name} → ${p.name}`,text);setBubble(meId(),text);}}else{MP.chat(text);setBubble(meId(),text);}input.value='';};
let previousProgress='';
setInterval(()=>{
 if(admission){settleAdmission();return;}
 const a=bridge.snapshot();if(a.mode==='menu')return;
 if(!MP)return;
 if(!MP.joined){if(!connecting&&Date.now()-lastJoin>6000)join(a.name);return;}
 joined=true;connecting=false;
 // 與 3D 小島完全相同：三個數值參數，而不是物件。
 MP.move(a.x,a.z,a.facing);
 if(Date.now()-lastSync>1000){lastSync=Date.now();publishExtra();const summary=a.progress.join(',')+'|'+a.points;if(summary!==previousProgress){MP.progress({correct:a.progress.reduce((n,v)=>n+v,0),firstCorrect:a.points});previousProgress=summary;}}
 $('sgSelf').textContent=`${a.name}・${modeLabel()}｜進度 ${a.progress.join('/')}｜點數 ${a.points}`;
},140);
bridge.remoteLabels=()=>{const out=visible().flatMap(p=>{const v=[{name:p.name,x:p.x,z:p.z,y:bridge.groundY(p.x,p.z)+23}];const b=bubbles.get(p.id);if(b&&b.until>Date.now())v.push({name:'💬 '+b.text,x:p.x,z:p.z,y:bridge.groundY(p.x,p.z)+36});return v;});const own=bubbles.get(meId());const a=bridge.snapshot();if(own&&own.until>Date.now())out.push({name:'💬 '+own.text,x:a.x,z:a.z,y:bridge.groundY(a.x,a.z)+36});return out;};
// 進入前：只要最新的伺服器玩家名單已知有人同名，就先阻止進入。
const originalStart=window.start;
if(typeof originalStart==='function')window.start=function(){
  const name=safe($('nm')?.value);
  admitBeforeEntry(name,()=>originalStart());
};
const originalEnter=window.enter;
if(typeof originalEnter==='function')window.enter=function(){
  const name=bridge.snapshot().name;
  admitBeforeEntry(name,()=>originalEnter());
};

function dialogHTML(title,html,buttons){modal.hidden=false;modal.innerHTML=`<div class="sgDuelCard"><h2>${esc(title)}</h2>${html}<div class="sgDuelButtons">${buttons||''}</div></div>`;}
function closeDuel(){modal.hidden=true;modal.replaceChildren();}
function invite(peerId){const p=peers.get(peerId);if(!p||duel||pendingChallenge||!MP?.joined){appendChat('系統','暫時無法邀請');return;}const id='sg'+Date.now().toString(36)+salt;pendingChallenge={id,peer:peerId,name:p.name,time:Date.now()};if(!message('invite',{id},peerId)){pendingChallenge=null;return;}
 dialogHTML('等待對方回應',`<p>已邀請 ${esc(p.name)}，請對方在多人面板接受。</p>`,`<button id="sgCancel">取消</button>`);$('sgCancel').onclick=()=>{message('decline',{id},peerId);pendingChallenge=null;closeDuel();};setTimeout(()=>{if(pendingChallenge?.id===id){pendingChallenge=null;closeDuel();appendChat('系統','對戰邀請逾時')}} ,25000);}
function onInvite(m){if(!m.id||duel||pendingChallenge)return;dialogHTML('收到雙人對戰邀請',`<p>${esc(m.who||'同學')} 邀請你進行三題歷史問答。</p>`,`<button id="sgAccept">接受</button><button id="sgDecline">拒絕</button>`);$('sgAccept').onclick=()=>{duel={id:m.id,peer:m.from,name:m.who,myScore:0,theirScore:null,done:false};message('accept',{id:m.id},m.from);launchQuiz();};$('sgDecline').onclick=()=>{message('decline',{id:m.id},m.from);closeDuel();};}
function onAccept(m){if(!pendingChallenge||pendingChallenge.id!==m.id||pendingChallenge.peer!==m.from)return;duel={id:m.id,peer:m.from,name:pendingChallenge.name,myScore:0,theirScore:null,done:false};pendingChallenge=null;launchQuiz();}
function onDecline(m){if(pendingChallenge?.id===m.id){pendingChallenge=null;closeDuel();appendChat('系統','對方拒絕或取消對戰');}}
let questions=[],idx=0;
function launchQuiz(){questions=bridge.getQuestions(3);idx=0;if(!questions.length){appendChat('系統','沒有可用題庫');duel=null;closeDuel();return;}showQuiz();}
function showQuiz(){const q=questions[idx];if(!q){endQuiz();return;}dialogHTML(`雙人對戰｜第 ${idx+1} / ${questions.length} 題`,`<small>${esc(q.event)}</small><p>${esc(q.q)}</p><div class="sgQuizOptions">${q.opts.map((a,i)=>`<button data-opt="${i}">${esc(a)}</button>`).join('')}</div>`,``);modal.querySelectorAll('[data-opt]').forEach(btn=>btn.onclick=()=>{const correct=q.opts[Number(btn.dataset.opt)]===q.a;bridge.playAnswerSound?.(correct);if(correct)duel.myScore++;dialogHTML(correct?'答對了':'答錯了',`<p>${esc(q.explain)}</p>`,`<button id="sgNext">${idx===questions.length-1?'送出成績':'下一題'}</button>`);$('sgNext').onclick=()=>{idx++;showQuiz();};});}
function endQuiz(){if(!duel)return;duel.done=true;message('score',{id:duel.id,score:duel.myScore,qty:questions.length},duel.peer);showOutcome();}
function onScore(m){if(!duel||m.id!==duel.id||m.from!==duel.peer)return;duel.theirScore=Math.max(0,Math.min(3,Number(m.score)||0));if(duel.done)showOutcome();else appendChat('系統','對手已完成三題，等你答完就結算');}
function showOutcome(){if(!duel||!duel.done)return;const d=duel;if(d.theirScore===null){dialogHTML('等待對手完成',`<p>你的分數：${d.myScore} / ${questions.length}</p>`,`<button id="sgClose">關閉並等待</button>`);$('sgClose').onclick=()=>closeDuel();return;}
const won=d.myScore>d.theirScore;const tied=d.myScore===d.theirScore;const got=won?2:0;const recorded=bridge.awardDuel(d.id,got);dialogHTML(tied?'平手':won?'獲勝！':'對手獲勝',`<p>你 ${d.myScore} 題 ／ ${esc(d.name)} ${d.theirScore} 題</p><p>${won?'獎勵點數 +2':tied?'平手不加點數':'本次沒有增加點數'}${!recorded?'（獎勵已結算）':''}</p>`,`<button id="sgClose">返回遊戲</button>`);$('sgClose').onclick=()=>{message('duel_done',{id:d.id},d.peer);duel=null;closeDuel();renderPeers();};}
function onDuelDone(m){if(duel?.id===m.id&&duel.done&&duel.theirScore!==null){/* 對手關閉不影響本地顯示 */}}

