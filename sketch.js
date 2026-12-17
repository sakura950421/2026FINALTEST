// 三國入卷：完整遊戲邏輯及背景整合。
const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d'),P=$('panel'),H=$('hud'),T=$('tools');const names=['魏','蜀','吳'],colors=['#527cae','#589568','#bd6262'];
// 年份、事件、指定人物、對手、史實摘要、問答型
const D=[[[184,'黃巾之亂','曹操','張角','東漢末年，張角領導黃巾起事，曹操參與鎮壓。',0],[190,'諸侯討董','曹操','董卓','關東諸侯起兵討伐控制朝廷的董卓。',0],[196,'迎奉漢獻帝','曹操','漢獻帝','曹操迎漢獻帝至許縣，取得政治優勢。',1],[198,'下邳之戰','曹操','呂布','曹操與劉備攻下下邳，呂布被俘。',0],[200,'官渡之戰','曹操','袁紹','曹操在官渡擊敗袁紹。',0],[208,'赤壁之戰','曹操','周瑜','孫劉聯軍在赤壁擊敗曹軍。',0],[220,'曹魏建立','曹丕','漢獻帝','曹丕接受漢獻帝禪讓，建立魏。',1],[234,'五丈原','司馬懿','諸葛亮','諸葛亮北伐，與司馬懿對峙於五丈原，病逝軍中。',0]],[[184,'桃園結義','劉備','關羽','演義描寫劉備、關羽、張飛桃園結義；正史記載三人關係親密。',1],[190,'三英戰呂布','劉備','呂布','三英戰呂布是三國演義的小說情節。',0],[200,'過五關斬六將','關羽','曹操','過五關斬六將是演義情節，正史記載關羽離曹歸劉。',0],[207,'三顧茅廬','劉備','諸葛亮','劉備多次拜訪諸葛亮，邀請他出山。',1],[208,'長坂坡','趙雲','曹操','趙雲在長坂保護劉禪與甘夫人。',0],[208,'赤壁之戰','諸葛亮','曹操','孫劉聯盟抵抗曹操；草船借箭是演義情節。',0],[214,'入主益州','劉備','劉璋','劉備取得益州，建立日後蜀漢的基礎。',0],[219,'荊州之戰','關羽','呂蒙','關羽攻樊城，孫權派呂蒙襲取荊州，關羽敗亡。',0],[223,'夷陵與白帝託孤','劉備','陸遜','劉備在夷陵敗於陸遜，223年託孤諸葛亮。',0],[225,'南征','諸葛亮','孟獲','諸葛亮南征；七擒孟獲的細節有不同史料與演義記述。',0],[228,'街亭之戰','諸葛亮','張郃','馬謖失守街亭，諸葛亮撤軍；空城計為演義情節。',0],[234,'五丈原','諸葛亮','司馬懿','諸葛亮最後一次北伐，病逝五丈原。',0]],[[184,'黃巾之亂','孫堅','張角','孫堅參與平定黃巾起事。',0],[190,'討伐董卓','孫堅','董卓','孫堅參與討董，後攻入洛陽。',0],[195,'經略江東','孫策','劉繇','孫策渡江拓展江東勢力。',0],[200,'孫權繼業','孫權','孫策','孫策去世後，孫權接掌江東。',1],[208,'赤壁之戰','周瑜','曹操','周瑜統率吳軍與劉備聯軍擊敗曹操。',0],[219,'白衣渡江','呂蒙','關羽','呂蒙襲取荊州，關羽敗亡。',0],[222,'夷陵之戰','陸遜','劉備','陸遜擊敗進攻的劉備軍。',0],[229,'孫權稱帝','孫權','孫權','孫權稱帝，建立吳。',1]]];
const fresh=()=>({name:'遊俠',look:0,role:'student',f:-1,p:[0,0,0],points:0,items:{},col:[],unlocked:[],invited:[],follow:[],stars:[],custom:{},ended:false});let s;try{s=JSON.parse(localStorage.getItem('threeBookV1'))||fresh()}catch{s=fresh()}const save=()=>{s.position={x,z,facing,angle,pitch,dist};s.quest=quest;s.itemPos=itemPos;localStorage.setItem('threeBookV1',JSON.stringify(s));};let mode='menu',x=0,z=0,rec=null,inside=-1,keys={},battle=null,tab='timeline',filter=[],review=null;const esc=v=>String(v).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));const btn=(t,a)=>`<button onclick="${a}">${t}</button>`;function panel(html){P.classList.toggle('compact',mode==='map'&&!html.includes('bookPages')&&!html.includes('遊俠指南'));P.classList.toggle("battlePanel",mode==="battle");P.hidden=false;P.innerHTML=html}function closeP(){P.hidden=true;if(mode==='dialogue'){mode='map';H.hidden=T.hidden=false;}}function hasSave(){try{const v=JSON.parse(localStorage.getItem("threeBookV1"));return !!(v&&typeof v.name==="string"&&Array.isArray(v.p)&&v.p.length===3&&v.p.every(Number.isFinite))}catch{return false}}function home(){mode='menu';H.hidden=T.hidden=true;panel('<div class=coverBook><div class=seal>漢末</div><h1>三國入卷</h1><p>魏・蜀・吳</p><small>一卷史書，三方天下</small><div class=menuActions>'+btn('翻開史書','newGame()')+(hasSave()?btn('繼續遊玩','enter()'):'')+'</div></div>')}function newGame(){if(hasSave()&&(!confirm('開始新遊戲？')||!confirm('確定清除原本遊戲進度？')))return;panel('<h2>選擇身分與外觀</h2><input id="nm" placeholder="名字" maxlength="16"><select id="role"><option value="student">我是學生</option><option value="teacher">我是老師</option></select><select id="look"><option value="0">短髮・裙袍</option><option value="1">長髮・裙袍</option><option value="2">短髮・束袖</option><option value="3">長髮・束袖</option></select>'+btn('翻開書本','start()'))}function start(){s=fresh();s.name=$('nm').value||'遊俠';s.role=$('role').value;s.look=+$('look').value;x=0;z=0;facing=0;angle=.75;pitch=.78;dist=360;quest=null;itemPos={};target=null;save();flash(enter)}function flash(fn){$('flash').style.opacity=1;setTimeout(()=>{fn();$('flash').style.opacity=0},750)}function enter(){if(!localStorage.getItem('threeBookV1')){newGame();return}let pos=s.position;if(pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)&&walk(pos.x,pos.z)){x=pos.x;z=pos.z;facing=pos.facing??0;angle=pos.angle??.75;pitch=pos.pitch??.78;dist=pos.dist??360;}quest=s.quest??null;itemPos=s.itemPos??{};target=null;mode='map';inside=-1;rec=null;battle=null;H.hidden=T.hidden=false;closeP();hud();if(!s.tutorialSeen)intro(0)}function year(f){return rec??D[f][Math.min(s.p[f],D[f].length-1)][0]}function hud(){H.style.background=colors[s.f]||'#777';H.textContent=s.name+'\n'+(names[s.f]||'自由遊俠')+'　'+(s.f<0?'184':year(s.f))+'年'+(rec!==null?'・回憶':'')+'\n點數 '+s.points}function leader(f){let y=year(f);return f===0?(y<220?'曹操':y<227?'曹丕':'曹叡'):f===1?(y<224?'劉備':'劉禪'):y<192?'孫堅':y<200?'孫策':'孫權'}function join(f){H.hidden=T.hidden=false;if(s.f!==f)s.follow=s.follow.filter(n=>dead(n,year(f)));s.f=f;rec=null;quest=null;save();hud();leaderFollow(f)}const deaths={'曹操':220,'曹丕':226,'劉備':223,'關羽':219,'張飛':221,'諸葛亮':234,'孫堅':191,'孫策':200,'周瑜':210,'呂蒙':220,'董卓':192,'呂布':198,'袁紹':202,'張角':184};function dead(n,y){return deaths[n]!==undefined&&y>deaths[n]}function npc(f,i){let d=D[f][i],n=d[2],ok=s.f===f&&i===s.p[f]&&rec===null;dialog(n,ok?'遊俠，下一站是「'+d[1]+'」。'+d[4]+'。可願與我同行？':'你好，遊俠。若想了解'+d[1]+'，我可以指引方向。',(ok?btn('邀請同行',`invite(${f},${i})`):'')+btn('取得任務方向',`guide(${f},${i})`)+btn('離開','closeP()'),f)}function leaderFollow(f){let n=leader(f);dialog(n,s.follow.includes(n)?'我已與你同行。':'遊俠，可願讓我與你同行？',(!s.follow.includes(n)?btn('邀請同行',`chooseFollow(${f},-1)`):'')+btn('離開','closeP()'),f,true)}function invite(f,i){chooseFollow(f,i)}function chooseFollow(f,i,replace=-1){let n=i<0?leader(f):D[f][i][2];if(!s.follow.includes(n)&&s.follow.length>=2&&replace<0){dialog(n,'同行人數已滿，你想與誰暫時分開？',s.follow.map((v,k)=>btn(esc(v),`chooseFollow(${f},${i},${k})`)).join('')+btn('取消','closeP()'),f,i<0);return}if(replace>=0)s.follow.splice(replace,1);if(!s.follow.includes(n))s.follow.push(n);if(!s.invited.includes(n))s.invited.push(n);if(!s.unlocked.includes(n))s.unlocked.push(n);save();guide(f,s.p[f])}
// 真正的 Three.js 場景；所有模型由幾何體組合
let W=0,V=0,scale=1,spots=[];function resize(){W=c.width=innerWidth;V=c.height=innerHeight;if(window.THREE&&typeof renderer!=='undefined'){renderer.setSize(W,V);camera.aspect=W/V;camera.updateProjectionMatrix()}}onresize=resize;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,2000),renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.domElement.style.cssText='position:fixed;inset:0;z-index:-1';document.body.prepend(renderer.domElement);c.style.background='transparent';scene.background=new THREE.Color(0xb9dce5);scene.fog=new THREE.Fog(0xb9dce5,350,950);const sun=new THREE.DirectionalLight(0xffe4bc,2.2);sun.position.set(-240,420,180);scene.add(sun,new THREE.HemisphereLight(0xfff4df,0x8aa6a1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-460;sun.shadow.camera.right=460;sun.shadow.camera.top=460;sun.shadow.camera.bottom=-460;sun.shadow.camera.far=1200;sun.shadow.bias=-.00035;sun.shadow.normalBias=.45;
const centers=[[0,-155],[-155,108],[155,108]],regions=[],blocks=[],labels=[];let pitch=.78;let angle=.75,dist=360,target=null,drag=null;const pal=[0x789dbb,0x82aa73,0xc98070];
function mesh(parent,geo,col,x,y,z){let m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:.92,flatShading:true}));m.position.set(x,y,z);m.userData.original=m.material.color.clone();m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}function box3(p,x,y,z,w,h,d,col){return mesh(p,new THREE.BoxGeometry(w,h,d),col,x,y,z)}function ball(p,x,y,z,r,col,sx=1,sy=1,sz=1){let m=mesh(p,new THREE.SphereGeometry(r,12,9),col,x,y,z);m.scale.set(sx,sy,sz);return m}function cyl(p,x,y,z,r,h,col,r2=r){return mesh(p,new THREE.CylinderGeometry(r,r2,h,12),col,x,y,z)}function group3(p,x=0,y=0,z=0){let q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q}function roof(p,x,y,z,w,d,col){let m=mesh(p,new THREE.CylinderGeometry(0.1,w*.72,9,4),col,x,y,z);m.rotation.y=Math.PI/4;m.scale.z=d/w;return m}function roofDetail(q,y,w,d,col){let half=w*.5,depth=d*.5;for(let side of [-1,1]){for(let j=0;j<=Math.ceil(d/2);j++){let z=-depth+j*d/Math.ceil(d/2);beam(q,[0,y+4,z],[side*half,y-3,z],.23,col);}beam(q,[side*half,y-3,-depth],[side*half,y-3,depth],.48,col);}beam(q,[0,y+4,-depth],[0,y+4,depth],.55,col);}
function house(p,x,z,w,d,f){let q=group3(p,x,0,z);const palace=w===34;box3(q,0,1,0,w+5,2,d+5,0xc9b99b);box3(q,0,9,0,w,14,d,0xf1dfb8);for(let a of [-1,1])for(let b of [-1,1])cyl(q,a*w*.44,9,b*d*.44,1.2,16,0x8c5340);roof(q,0,20,0,w+8,d+8,pal[f]);roof(q,0,26,0,w*.65,d*.65,pal[f]);box3(q,0,6,d/2+.2,6,10,.8,0x634c3e);for(let a of [-1,1])for(let side of [-1,1]){let win=box3(q,a*w*.29,9,side*(d/2+.4),5,6,.7,0x9c7955);win.userData.windowGlow=true;for(let k of [-1,1])box3(q,side*(w/2+.4),9,k*d*.27,.7,6,5,0x9c7955).userData.windowGlow=true;} for(let side of [-1,1]){for(let j=0;j<5;j++){let xx=-w*.43+j*w*.215;box3(q,xx,8,side*(d/2+.52),.48,12,.45,0x916747);}for(let j=0;j<4;j++){let zz=-d*.42+j*d*.28;box3(q,side*(w/2+.52),8,zz,.45,12,.48,0x916747);}box3(q,0,15,side*(d/2+.5),w+1,.8,.7,0x785437);box3(q,side*(w/2+.5),15,0,.7,.8,d+1,0x785437);for(let a of [-1,1]){box3(q,a*w*.29,9,side*(d/2+.85),.35,6.4,.35,0x654b34);box3(q,a*w*.29,9,side*(d/2+.85),5.4,.35,.35,0x654b34);}}box3(q,0,1.9,d/2+1.8,8,.8,3,0xc8a879);box3(q,0,6,d/2+.7,.35,10,.35,0xa68051);roofDetail(q,20,w+8,d+8,pal[f]);roofDetail(q,26,w*.65,d*.65,pal[f]);if(palace){const trim=[0x344d70,0x416b43,0x8b4031][f];box3(q,0,2,0,w+10,3,d+8,0xb7a58a);for(let j=0;j<3;j++)box3(q,0,.6+j*.55,d/2+4-j*.8,13,1.1+j*.7,3,0xd4bf9b);for(let side of [-1,1]){cyl(q,side*8,9,d/2+2,1,14,trim);ball(q,side*8,12,d/2+3,1.5,0xffb34b).userData.windowGlow=true;box3(q,side*11,10,d/2+1,4,9,.6,trim);}box3(q,0,14,d/2+1,12,3,.8,trim);box3(q,0,14,d/2+1.5,10,.35,.3,0xd5b46a);roof(q,0,32,0,w*.48,d*.55,trim);roofDetail(q,32,w*.48,d*.55,0xb49a61);for(let side of [-1,1]){beam(q,[side*w*.48,17,-d*.55],[side*w*.57,20,-d*.65],.7,trim);beam(q,[side*w*.48,17,d*.55],[side*w*.57,20,d*.65],.7,trim);}}else{q.scale.set(1.18,1.12,1.18);}blocks.push([p.position.x+x,p.position.z+z,w/2+2,d/2+2]);return q}function tree(p,x,z,f,k){let q=group3(p,x,0,z);if(f===1){for(let j=0;j<4;j++){let X=j*1.5-2;cyl(q,X,8,0,.55,16,0x739748);for(let h=3;h<15;h+=3)cyl(q,X,h,0,.62,.18,0x4f793a);for(let l=0;l<3;l++){let m=mesh(q,new THREE.IcosahedronGeometry(2.5,0),[0x6b9e48,0x94b956,0x4c843e][l],X+Math.cos(l*2.4)*1.7,13+l*1.2,Math.sin(l*2.4)*1.7);m.scale.set(1,.35,.7);}}}else{cyl(q,0,5,0,1.2,10,0x855633,.85);if(k%3===0){for(let j=0;j<3;j++)mesh(q,new THREE.ConeGeometry(6-j*1.3,7,7),[0x478b53,0x6da34f,0x9ac563][j],0,8+j*3.8,0);}else{for(let j=0;j<4;j++){let m=mesh(q,new THREE.IcosahedronGeometry(j?3.6:5.7,1),[0x579c49,0x78b451,0x468c43,0x91bf60][j],j?Math.cos(j*2.4)*3:0,11+(j%2)*2,j?Math.sin(j*2.4)*3:0);m.scale.y=1.05;}}}}// 共用海岸線，依勢力中心切割互不重疊的領土。
const coast=Array.from({length:240},(_,i)=>{let t=i*Math.PI/120,r=1+.14*Math.sin(3*t+.8)+.09*Math.cos(5*t)+.055*Math.sin(9*t);return [410*r*Math.cos(t),370*r*Math.sin(t)]});
function insideCoast(x,z){let ok=false;for(let i=0,j=coast.length-1;i<coast.length;j=i++){let [a,b]=coast[i],[u,v]=coast[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)ok=!ok}return ok}
function warp(a,b){return [a+25*Math.sin(b/43)+9*Math.sin(b/19),b+24*Math.sin(a/47)+8*Math.sin(a/21)]}function unwarp(a,b){let x=a,z=b;for(let i=0;i<18;i++){let [u,v]=warp(x,z);x+=(a-u)*.65;z+=(b-v)*.65}return [x,z]}function owner(a,b){let [u,v]=warp(a,b);let ds=centers.map(([x,z])=>(u-x)**2+(v-z)**2);return ds.indexOf(Math.min(...ds))}
function land(f,a,b){return insideCoast(a,b)&&owner(a,b)===f}
function walk(a,b){return insideCoast(a,b)&&insideCoast(a+2,b)&&insideCoast(a-2,b)&&insideCoast(a,b+2)&&insideCoast(a,b-2)&&!blocks.some(([x,z,w,d])=>Math.abs(a-x)<w+2&&Math.abs(b-z)<d+2)}
function region(){return owner(x,z)}
function clip(poly,f,j){let [a,b]=centers[f],[u,v]=centers[j],val=p=>2*(u-a)*p[0]+2*(v-b)*p[1]+a*a+b*b-u*u-v*v;let out=[];for(let i=0;i<poly.length;i++){let P=poly[i],Q=poly[(i+1)%poly.length],d=val(P),e=val(Q);if(d<=0)out.push(P);if((d<=0)!=(e<=0)){let t=d/(d-e);out.push([P[0]+t*(Q[0]-P[0]),P[1]+t*(Q[1]-P[1])])}}return out}
function shapeOf(poly,a=0,b=0){let sh=new THREE.Shape();poly.forEach(([x,z],i)=>i?sh.lineTo(x-a,-z+b):sh.moveTo(x-a,-z+b));sh.closePath();return sh}
let base=mesh(scene,new THREE.ExtrudeGeometry(shapeOf(coast),{depth:52,bevelEnabled:false}),0x665344,0,-52.9,0);base.rotation.x=-Math.PI/2;
let facing=0;function move(a,b){let ox=x,oz=z;let n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/1.2)),dx=(a-x)/n,dz=(b-z)/n;for(let i=0;i<n;i++){if(walk(x+dx,z))x+=dx;if(walk(x,z+dz))z+=dz;}if(x!==ox||z!==oz)facing=Math.atan2(x-ox,z-oz)}
for(let f=0;f<3;f++){let [a,b]=centers[f],q=group3(scene,a,0,b);regions.push(q);let poly=coast;for(let j=0;j<3;j++)if(j!==f)poly=clip(poly,f,j);let verts=[],edges=new Map();
function cut(points,fn){let out=[];for(let i=0;i<points.length;i++){let P=points[i],Q=points[(i+1)%points.length],d=fn(P),e=fn(Q);if(d>=0)out.push(P);if((d>=0)!=(e>=0)){let t=d/(d-e);out.push([P[0]+t*(Q[0]-P[0]),P[1]+t*(Q[1]-P[1])])}}return out}
function coastValue(p){let t=Math.atan2(p[1]/370,p[0]/410),r=1+.14*Math.sin(3*t+.8)+.09*Math.cos(5*t)+.055*Math.sin(9*t);return r-Math.hypot(p[0]/410,p[1]/370)}
function edgeKey(p){return p.map(v=>Math.round(v*10000)).join(',')}
function addEdge(P,Q){let u=edgeKey(P),v=edgeKey(Q);if(u===v)return;let key=u<v?u+'|'+v:v+'|'+u;if(edges.has(key))edges.delete(key);else edges.set(key,[P,Q])}
for(let X=-540;X<540;X+=8)for(let Z=-540;Z<540;Z+=8)for(let tri of [[[X,Z],[X,Z+8],[X+8,Z]],[[X+8,Z],[X,Z+8],[X+8,Z+8]]]){let pts=cut(tri,coastValue);for(let j=0;j<3&&pts.length;j++)if(j!==f){let [u,v]=centers[j];pts=cut(pts,p=>{let [A,B]=warp(...p);return (A-u)**2+(B-v)**2-(A-a)**2-(B-b)**2})}if(pts.length<3)continue;for(let i=1;i<pts.length-1;i++)for(let [u,v] of [pts[0],pts[i],pts[i+1]])verts.push(u-a,.35,v-b);for(let i=0;i<pts.length;i++)addEdge(pts[i],pts[(i+1)%pts.length])}
let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.computeVertexNormals();let ground=mesh(q,geo,[0x9ab968,0x91b95b,0xa5c578][f],0,0,0);ground.material.side=THREE.DoubleSide;ground.castShadow=false;
for(let [top,bottom,col] of [[.35,-4,0x98734d],[-4,-14,0x806047],[-14,-35,0x665344]]){let side=[];for(let [P,Q] of edges.values()){let [u,v]=P,[r,t]=Q;side.push(u-a,top,v-b,r-a,top,t-b,u-a,bottom,v-b,r-a,top,t-b,r-a,bottom,t-b,u-a,bottom,v-b)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(side,3));g.computeVertexNormals();let wall=mesh(q,g,col,0,0,0);wall.material.side=THREE.DoubleSide;wall.castShadow=false;}
house(q,0,-48,34,25,f);let seed=12345+f*7919;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}let used=[[a,b-48,35]];function place(gap=20){let best=null,score=-Infinity;for(let k=0;k<650;k++){let A=(rand()-.5)*900,B=(rand()-.5)*820;if(!land(f,A,B)||!walk(A,B)||![[gap,0],[-gap,0],[0,gap],[0,-gap]].every(([u,v])=>land(f,A+u,B+v)))continue;let clearance=Math.min(...used.map(([u,v,r])=>Math.hypot(A-u,B-v)-r-gap));if(clearance<0)continue;let rank=clearance+rand()*12;if(rank>score){score=rank;best=[A,B]}}if(!best)return null;used.push([...best,gap]);return [best[0]-a,best[1]-b]}for(let k=0;k<9;k++){let p=place(19);if(p)house(q,...p,13+k%3*3,12+k%2*4,f)}for(let k=0;k<15;k++){let p=place(13);if(!p)continue;for(let j=0;j<4;j++){let X=p[0]+Math.cos(j*2.4)*8,Z=p[1]+Math.sin(j*2.4)*8;if(land(f,a+X,b+Z)&&walk(a+X,b+Z))tree(q,X,Z,f,j)}}for(let k=0;k<12;k++){let p=place(8);if(p)mesh(q,new THREE.IcosahedronGeometry(3,0),0xa7a58c,p[0],2,p[1]).scale.set(1.5,.65,1)}for(let k=0;k<5;k++){let p=place(12);if(!p)continue;let [X,Z]=p;cyl(q,X,9,Z,.55,18,0x80664b);box3(q,X+3,15,Z,6,5,.3,pal[f]);if(f===0){box3(q,X+8,4,Z,12,8,5,0xb3a58d);roof(q,X+8,13,Z,13,13,0x657d95)}if(f===1)mesh(q,new THREE.ConeGeometry(9,22,6),0x819c72,X+8,11,Z);if(f===2){let boat=group3(q,X+8,0,Z);box3(boat,0,2,0,12,4,20,0x8d674c);cyl(boat,0,10,0,.5,17,0x745840);box3(boat,0,12,0,10,12,.5,0xf4e5c6)}}}
// 國界以相鄰勢力中心的等距線表示；不阻擋通行。
for(let a=-460;a<=460;a+=3)for(let b=-460;b<=460;b+=3){if(!centers.some((_,f)=>land(f,a,b)))continue;let [X,Z]=warp(a,b);let ds=centers.map(([u,v])=>Math.hypot(X-u,Z-v)).sort((u,v)=>u-v);if(ds[1]-ds[0]<2.1)box3(scene,a,.15,b,2.8,.15,2.8,0xe9d8a3).castShadow=false;}
const water=box3(scene,0,-39,0,1800,2,1800,0x58aeb1);const dynamic=group3(scene);const playerHalo=mesh(scene,new THREE.RingGeometry(4.5,5.7,48),0xffdc80,0,.12,0);playerHalo.rotation.x=-Math.PI/2;playerHalo.material.emissive.set(0xffc44c);playerHalo.material.transparent=true;playerHalo.material.depthWrite=false;let actors=new Map();function avatar(col,look=0){let q=new THREE.Group();ball(q,0,10,0,4.1,0xf0c9a6,1,1.05,.94);ball(q,0,12,-.5,4.25,0x453b38,1,.75,1);if(look%2)ball(q,0,7,-2.8,3,0x453b38,.85,1.8,.65);for(let a of [-1,1]){ball(q,a*1.35,10,3.65,.38,0x393334,1,1.2,.5);ball(q,a*2.9,5,0,1.1,col,.8,2,1);ball(q,a*1.25,1,0,1.05,0x65574b,1,1.4,1.3)}cyl(q,0,4,0,2.2,6,col,look<2?3:2.1);box3(q,0,4,0,4.6,.8,4.5,0xd5b16f);for(let j=0;j<5;j++){let m=ball(q,(j-2)*1.15,12.2,2.8,1.1,0x514039,.8,1.3,.65);m.rotation.z=(j-2)*.16;}for(let a of [-1,1]){ball(q,a*3.8,9.6,0,.65,0xeac09d);ball(q,a*2.9,3.2,.3,.65,0xf0c9a6);box3(q,a*1.25,1.1,.55,1.7,.6,2.1,0x514235);}let lap=box3(q,-.65,6.1,2.05,.65,3.1,.3,0xe7d6b0);lap.rotation.z=-.4;return q}function decorate(q,id){let n=id.replace(/^(follow|[012])/,'');if(id.startsWith('player'))return;let scholar=['諸葛亮','司馬懿','魯肅','馬謖'].includes(n),beard=['關羽','張飛','曹操','劉備','孫權','董卓'].includes(n);if(scholar){box3(q,0,14,0,5,2,4,0x344c50);box3(q,0,16,0,3,3,3,0x344c50);for(let i=0;i<7;i++){let m=ball(q,4+i*.45,7+Math.sin(i*.5)*2,2,.8,0xf5e9d0,.65,2,.4);m.rotation.z=-.7+i*.2;}}else{cyl(q,0,13,0,2.5,2,0x544a42);box3(q,0,14,0,4,.6,4,0xd3af67);if(['呂布','趙雲','張飛','孫策'].includes(n)){for(let i of [-1,1]){let m=ball(q,i*2,16,-1,1,0xa84740,.4,3,.4);m.rotation.z=i*.4;}}}if(beard){ball(q,0,8.3,3.1,1.3,0x3c302b,.85,n==='關羽'?3:1.3,.55);}if(n==='關羽'){let m=cyl(q,4,8,0,.35,17,0x765138);ball(q,4,16,0,1.8,0xb7c4c8,.4,2,1);}if(n==='曹操'||n==='劉備'||n==='孫權')box3(q,0,15,0,6,.6,4,0xe2b75c);}
function actor(id,a,b,col,look=0){let q=actors.get(id);if(!q){q=avatar(col,look);decorate(q,id);dynamic.add(q);actors.set(id,q)}q.visible=true;q.position.set(a,0,b);return q}function text(t,p,col='#fff',size=15){g.font=`${size}px system-ui`;g.textAlign='center';g.fillStyle=col;g.fillText(t,...p)}function label3(t,a,b,h=15){let v=new THREE.Vector3(a,h,b).project(camera);if(v.z>1)return;let u=(v.x+1)*W/2,w=(1-v.y)*V/2;g.font='13px system-ui';let width=g.measureText(t).width+18;g.fillStyle='#fff8e9e8';g.beginPath();g.roundRect(u-width/2,w-15,width,23,7);g.fill();text(t,[u,w+1],'#51483b',13)}let markers=new Map();function marker(id,a,b,col){let m=markers.get(id);if(!m){m=mesh(dynamic,new THREE.TorusGeometry(5,.65,8,32),col,a,.8,b);m.rotation.x=-Math.PI/2;markers.set(id,m)}m.visible=true;m.material.color.set(col);m.material.emissive.set(col);m.material.emissiveIntensity=.5;return m}let itemPos={},quest=null;const posCache=new Map();function storyPos(f,j){let key=f+":"+j;if(posCache.has(key))return posCache.get(key);let [a,b]=centers[f];for(let k=0;k<80;k++){let t=j*2.399+f*.8+k*.71,r=55+((j*j*17+j*37+k*19)%235),A=a+Math.cos(t)*r,B=b+Math.sin(t)*r;if(land(f,A,B)&&walk(A,B)&&Math.hypot(A-a,B-b+29)>30&&![...posCache.values()].some(p=>Math.hypot(A-p.a,B-p.b)<24)){let p={a:A,b:B};posCache.set(key,p);return p}}return {a,b:b+20}}function guide(f,i){let d=D[f][i];if(!d)return;let [a,b]=centers[f];quest=s.f!==f?{a,b:b-29,title:names[f]+'主公府',f,i,kind:'house'}:!s.follow.includes(d[2])?{title:d[2],f,i,kind:'npc'}:{...storyPos(f,i),title:d[1],f,i,kind:'story'};closeP()}function drawGuide(){if(!quest||rec!==null)return;let q=quest;if(q.kind==='npc'){let spot=spots.find(v=>v.npc===D[q.f][q.i][2]&&v.f===q.f);if(!spot){if(D[q.f][q.i][2]===leader(q.f)){q.a=centers[q.f][0];q.b=centers[q.f][1]-29}else return}else{q.a=spot.a;q.b=spot.b}}if(!Number.isFinite(q.a))return;let d=Math.hypot(q.a-x,q.b-z);if(d<9){quest=null;return}let v=new THREE.Vector3(q.a,3,q.b).project(camera),u=new THREE.Vector3(x,3,z).project(camera);let a=Math.atan2(-(v.y-u.y)*V,(v.x-u.x)*W);let px=W/2,py=V*.78;g.save();g.translate(px,py);g.rotate(a);g.fillStyle='#ffcf58';g.strokeStyle='#775327';g.lineWidth=3;g.beginPath();g.moveTo(32,0);g.lineTo(-12,-15);g.lineTo(-4,0);g.lineTo(-12,15);g.closePath();g.fill();g.stroke();g.restore();g.fillStyle='#fff5db';g.beginPath();g.roundRect(px-125,py+26,250,30,9);g.fill();text(q.title+'・'+Math.round(d)+' 步',[px,py+46],'#61452a',14)}function drawMap(){g.clearRect(0,0,W,V);spots=[];relicModels.forEach(q=>q.visible=false);actors.forEach(q=>q.visible=false);markers.forEach(q=>q.visible=false);let active=region(),t=Date.now()/1000;let hour=worldHour();let solar=Math.sin((hour-6)/24*Math.PI*2);let daylight=THREE.MathUtils.smoothstep(solar,-.22,.48);let twilight=Math.max(0,1-Math.abs(solar)*3.6);let dawn=hour<12;let night=1-daylight;sun.intensity=.72+1.35*daylight;sun.color.copy(new THREE.Color('#fff4df')).lerp(new THREE.Color(dawn?'#fff0cf':'#ffdab9'),twilight*.65);scene.children.filter(q=>q.isHemisphereLight).forEach(q=>{q.intensity=1.15+.45*daylight;q.color.copy(new THREE.Color('#aabde9')).lerp(new THREE.Color('#e8f4ff'),daylight)});paintSky(hour);renderer.toneMappingExposure=.95+.05*daylight;regions.forEach((q,f)=>{q.position.y+=( (f===active?9:0)-q.position.y)*.12;q.traverse(m=>{if(m.isMesh){let o=m.userData.original;if(!o)return;let gray=(o.r+o.g+o.b)/3;m.material.color.copy(o);if(f!==active)m.material.color.lerp(new THREE.Color(gray,gray,gray),.9);if(m.userData.windowGlow){m.material.emissive.setHex(0xffa52e);m.material.emissiveIntensity=night*1.65;m.material.color.lerp(new THREE.Color(0xffc66a),night)}}})});let labs=[];centers.forEach(([a,b],f)=>{let h=regions[f].position.y;labs.push([names[f]+'・主公府',a,b-29,28+h]);spots.push({a,b:b-29,fn:()=>houseIn(f)});let i=Math.min(s.p[f],D[f].length-1);let ids=rec!==null?D[f].map((d,j)=>d[0]===rec&&j<s.p[f]?j:-1).filter(j=>j>=0):Array.from({length:D[f].length},(_,j)=>j).filter(j=>j>=Math.max(0,s.p[f]-2)&&j<s.p[f]+3);ids.forEach((j,k)=>{let d=D[f][j],A=storyPos(f,j).a,B=storyPos(f,j).b,done=j<s.p[f],ok=done||(s.f===f&&s.follow.includes(d[2])&&j===s.p[f]&&rec===null);marker(f+'-'+j,A,B,done?0x75c98a:ok?0xffd56e:0x777777).position.y=h+1;labs.push([(done?'✓ ':'')+d[1],A,B,5+h]);spots.push({a:A,b:B,auto:true,fn:()=>{if(ok){quest=null;story(f,j)}else{let reason=s.f!==f?'請先前往主公府加入'+names[f]:j>s.p[f]?'請先完成「'+D[f][s.p[f]][1]+'」':!s.follow.includes(d[2])?'請先邀請'+d[2]+'同行':'請返回目前進度';dialog('史官',reason,btn('取得方向',`guide(${f},${s.p[f]})`)+btn('返回','closeP()'),f)}}})});let d=D[f][i];let roster=[...new Set(D[f].slice(0,i+3).map(v=>v[2]))].filter(n=>!dead(n,year(f))&&!s.follow.includes(n)&&n!==leader(f));roster.forEach((n,k)=>{let pos=storyPos(f,k+19),A=pos.a+5,B=pos.b+12;if(!walk(A,B)||!land(f,A,B)){A=pos.a;B=pos.b;}let w=roam(f,n,A,B,t);A=w.a;B=w.b;let wanderer=actor(f+n,A,B,pal[f],k%2);animateWalker(wanderer,w,h,t);spots.push({a:A,b:B,npc:n,f,fn:()=>n===d[2]?npc(f,i):dialog(n,D[f].find(v=>v[2]===n)[4]+' 接下來可去尋找'+d[2]+'，了解'+d[1]+'。',btn('取得任務方向',`guide(${f},${i})`)+btn('離開','closeP()'),f)})});for(let k=0;k<5;k++){let pos=storyPos(f,35+k),w=roam(f,'路人'+k,pos.a,pos.b,t);let q=actor('civil'+f+'-'+k,w.a,w.b,[0xb19a79,0x829a83,0xb19baf][k%3],k%4);animateWalker(q,w,h,t);spots.push({a:w.a,b:w.b,fn:()=>talkWalker(f,k)})}let item=chooseRelic(f);if(item!==undefined){let id=f+'-'+item;if(!itemPos[id]||!safeRelic(f,...itemPos[id],item)){itemPos[id]=randomRelicSite(f,item)}if(!itemPos[id])return;let [A,B]=itemPos[id];let q=relic(id,item);q.visible=true;q.position.set(A,h+2+Math.sin(t*2)*.5,B);q.rotation.y=t*.5;labs.push([objects[item],A,B,h+12]);spots.push({a:A,b:B,relic:true,label:objects[item],fn:()=>inspectRelic(f,item)})}});playerHalo.position.set(x,regions[active].position.y+.55,z);playerHalo.material.opacity=.7+.2*Math.sin(t*3);playerHalo.material.emissiveIntensity=1.2+.5*Math.sin(t*3);let player=actor('player'+s.look,x,z,0x769db1,s.look);player.rotation.y=facing;player.children.forEach((m,k)=>{if(k>=3&&k<=6)m.rotation.x=(k%2?1:-1)*Math.sin(t*10)*((keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||target)?.35:0)});player.position.y=regions[active].position.y;let moving=keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||target;player.position.y+=moving?Math.abs(Math.sin(t*9))*.7:0;s.follow.forEach((n,i)=>{let A=x-8-i*9,B=z+7;if(!walk(A,B)){A=x;B=z}let follower=actor('follow'+n,A,B,0xb39a73,i);follower.position.y=player.position.y;follower.rotation.y=facing;labs.push([n,A,B,17+player.position.y])});camera.position.set(x+Math.sin(angle)*dist,dist*pitch,z+Math.cos(angle)*dist);camera.lookAt(x,regions[active].position.y,z);renderer.render(scene,camera);labs.forEach(v=>label3(...v));landmarkLabels.forEach(([n,a,b,o,k])=>{if(Math.hypot(a-x,b-z)<100)label3(n,a,b,35+regions[o].position.y);let radius=k===5?29:k===6?18:k===2||k===4?22:10;let dx=x-a,dz=z-b,l=Math.hypot(dx,dz)||1;let A=a+dx/l*(radius+4),B=b+dz/l*(radius+4);if(Math.hypot(dx,dz)<radius+12)spots.push({a:x,b:z,label:n,fn:()=>inspectLandmark(n,k)})});drawGuide();worldOverlay(hour,active,t);}resize();
function houseIn(f){inside=f;dialog('史官','是否進入'+names[f]+'主公府？',btn('進入',`flash(()=>court(${f},0))`)+btn('取消','closeP()'),f)}function court(f,k){if(s.f===f){leaderFollow(f);return}let n=leader(f),lines=[[n,['漢室衰微，我欲招攬有志之士。','亂世之中，百姓流離，我願與志同道合之人共扶漢室。','江東之地尚待經營，我需要能共謀大業的人。'][f]],[s.name,'我是一名遊俠，想親眼看看這亂世中的各方選擇。'],[n,'那麼，你可願加入我方，與我們同行？']];dialog(...lines[k],k<2?btn('繼續',`court(${f},${k+1})`):btn('願意加入',`join(${f})`)+btn('容我再考慮','closeP()'),f,true)}const objects=['竹簡','銅錢','陶器','印章','箭鏃','漆器','瓦當','銅鏡','硯台','軍旗'];function collect(f,i){let id=f+'-'+i;if(s.col.includes(id))return;s.col.push(id);s.points+=2;save();hud();dialog('史官','取得'+objects[i]+'，獲得2點。',btn('收下','closeP()'),f)}
// 題庫：原型題目由事件資料組合，教師可本機修改
function pool(f,i){let d=D[f][i],id=f+'-'+i;if(s.custom[id])return s.custom[id];let others=D.flat().filter(v=>v[1]!==d[1]);let mk=(q,a,opts)=>({q,a,opts:[...new Set([a,...opts])].slice(0,4),e:d[4]});return [mk('此事件的名稱？',d[1],others.slice(0,3).map(v=>v[1])),mk('此關所標示的年份？',String(d[0]),[String(d[0]-4),String(d[0]+3),String(d[0]+8)]),mk('此關指定同行人物？',d[2],['張角','董卓','孫權','劉備'].filter(v=>v!==d[2])),mk('哪項敘述符合剛才的故事？',d[4],others.slice(0,3).map(v=>v[4])),mk('此故事屬於哪一方視角？',names[f],names),mk('此關對話中的另一位人物？',d[3],['袁紹','張角','曹丕','趙雲'].filter(v=>v!==d[3]))]};const shuffle=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);const scripts=[["朝廷徵召兵馬，黃巾軍已在各地起事。", "太平道聚集了許多困苦百姓，不能只看戰場上的勝負。"], ["董卓掌控朝廷，各路諸侯已經集結。", "聯軍各有盤算，討董並不意味天下就能安定。"], ["天子流離，我打算迎他至許縣。", "朝廷有了新的立足之地，我也因此取得政治上的優勢。"], ["呂布據守下邳，我們須與劉備合力。", "城破之後，呂布被俘，徐州局勢再度改變。"], ["袁紹兵力雄厚，官渡一戰不能只靠人數。", "糧草與補給攸關勝負，烏巢失守使袁軍陷入困境。"], ["大軍南下，江東與劉備已經聯手。", "水戰不利，赤壁失敗後，我軍只能北撤。"], ["父親已逝，漢魏之際的權力正在交替。", "漢獻帝禪讓之後，魏正式建立。"], ["蜀軍再次北伐，我軍在五丈原與其相持。", "諸葛亮病逝後，蜀軍撤退，這場對峙也告終。"], ["天下動盪，我與關羽、張飛志趣相投。", "桃園結義是後世小說的描寫，史書則記下我們親密的關係。"], ["諸侯討董，小說中有三人合戰呂布的故事。", "這是演義的精彩場面，不可當成正史記錄。"], ["我雖受曹操厚待，仍決意回到兄長身邊。", "過五關斬六將是小說情節，離曹歸劉則見於史書。"], ["我想請一位有遠見的先生出山。", "諸葛亮提出天下形勢與立足之策，我們有了新的方向。"], ["長坂局勢危急，我須保護幼主與甘夫人。", "史書記載我保護他們脫險，小說另有更戲劇化的描寫。"], ["曹軍南下，唯有與江東聯手才有機會。", "草船借箭是演義情節；孫劉聯軍的勝利則是史實。"], ["益州是我們立足西南的重要根基。", "取得益州後，日後蜀漢的基礎逐漸形成。"], ["我正攻樊城，荊州後方卻面臨威脅。", "呂蒙襲取荊州，我最終兵敗。"], ["夷陵失利，我已退至白帝城。", "我將後事託付諸葛亮，請他輔佐劉禪。"], ["南方局勢尚未安定，我將率軍南征。", "七擒孟獲的細節有不同記載，須區分小說與史料。"], ["街亭關係北伐補給，馬謖卻失守了。", "我不得不撤軍；空城計是演義的情節。"], ["這是我最後一次北伐，魏軍仍與我們相持。", "我病逝五丈原，蜀軍隨後撤回。"], ["黃巾起事，各地官軍正在集結。", "我參與平定起事，日後逐漸建立自己的聲望。"], ["董卓控制朝廷，我將參與討伐。", "我軍後來進入洛陽，但聯軍未能長久合作。"], ["我要渡江，在江東建立立足之地。", "江東勢力逐步擴張，為孫氏基業打下根基。"], ["兄長去世，江東重任如今落在我肩上。", "我須團結舊部，穩住江東局勢。"], ["曹軍勢大，但我軍熟悉水戰。", "與劉備聯軍合作，赤壁一戰改變天下局勢。"], ["關羽正在北攻，我軍將趁機取荊州。", "荊州易手後，孫劉關係也發生重大變化。"], ["劉備率軍東進，我軍須等待合適時機。", "夷陵一戰擊退蜀軍，江東得以保全。"], ["江東基業已穩，我將正式稱帝。", "吳國建立，三國鼎立的格局更加明確。"]];const extraContext=["朝廷派遣皇甫嵩等將領平亂，曹操當時以騎都尉身分參戰。", "聯軍內部缺乏統一指揮，董卓遷都長安。", "迎奉天子並不等於立即建立魏國，漢朝名義仍在。", "下邳之戰後曹操控制徐州，劉備與曹操的合作並未長久。", "許攸來投與烏巢糧草遭襲是戰局的重要轉折。", "曹軍撤退後仍控制北方，並非在此戰中滅亡。", "220年曹操去世，曹丕繼承魏王之位，隨後代漢。", "魏軍採取相持策略，蜀軍遠征的補給亦是重要問題。", "劉備起兵時關羽張飛追隨，三人並無可證實的桃園誓詞。", "史實中孫堅曾與董卓軍交戰，三英合戰則屬小說。", "關羽曾在白馬斬顏良，後來離開曹操回到劉備身邊。", "隆中對著眼荊州與益州，並提出聯合孫權的構想。", "劉備撤離新野後在當陽長坂遭曹軍追擊。", "諸葛亮出使江東，促成共同抗曹；借箭故事不能當作史實。", "劉璋邀劉備入蜀，雙方後來反目，成都於214年投降。", "關羽北攻時後方遭襲，荊州失守使蜀方失去重要基地。", "劉備於221年稱帝，222年夷陵失利，次年病逝。", "南征有助於穩定蜀漢南方，為後續北伐創造條件。", "馬謖違背部署，街亭失守使第一次北伐受挫。", "諸葛亮死後蜀軍撤退，北伐並未消滅魏國。", "孫堅曾隨朱儁參與平定黃巾。", "孫堅攻入洛陽，後來在與劉表勢力交戰時身亡。", "孫策渡江後逐步取得江東郡縣，並非一次戰役完成。", "孫權在張昭與周瑜等人支持下接掌江東。", "周瑜與黃蓋等參與赤壁戰事，火攻是重要環節。", "呂蒙襲取荊州，切斷關羽的後方支援。", "陸遜在夷陵擊敗劉備，之後孫劉關係逐步修復。", "孫權229年稱帝，後遷都建業。"];function story(f,i){storyPage(f,i,0)}const exchanges=[["張角", "百姓困苦，天下何以至此？", "曹操", "朝廷已命我出兵，但平亂之後，百姓仍須安生。"], ["袁紹", "諸侯既已會盟，當如何進兵？", "曹操", "若只議而不進，董卓便有喘息之機。"], ["漢獻帝", "朕輾轉流離，何處可以安身？", "曹操", "請陛下移駕許縣，臣當整頓朝政。"], ["劉備", "下邳尚未攻克，呂布仍在城中。", "曹操", "須設法破城，不能久耗軍糧。"], ["許攸", "袁軍糧草集中於烏巢。", "曹操", "若能截斷其糧道，戰局或可逆轉。"], ["曹操", "北方已定，江南尚未歸服。", "程昱", "水戰非我軍所長，還須慎重。"], ["漢獻帝", "漢室的天下，終究走到了這一步。", "曹丕", "今日受禪，往後便是魏的天下。"], ["司馬懿", "蜀軍遠道而來，不必急於交鋒。", "魏軍將士", "末將明白，當堅守營寨。"], ["關羽", "兄長既有救民之志，我願相隨。", "張飛", "俺也願同往！"], ["張飛", "那呂布勇猛，待我迎戰！", "關羽", "三弟，我來助你。"], ["曹操", "雲長當真要離去？", "關羽", "承蒙厚待，但我與兄長有約。"], ["劉備", "先生可願出山，助我一臂之力？", "諸葛亮", "將軍若欲成事，須先有立足之地。"], ["甘夫人", "孩子尚在亂軍之中！", "趙雲", "夫人莫慌，我必盡力護你們脫險。"], ["魯肅", "曹軍南下，兩家若各自為戰，恐難抵擋。", "諸葛亮", "正因如此，聯盟才有必要。"], ["劉璋", "昔日迎你入蜀，未料今日兵臨成都。", "劉備", "戰事已至此，願城中百姓免受兵禍。"], ["關羽", "樊城戰事未決，後方可有消息？", "蜀軍將士", "荊州傳來急報，吳軍已進。"], ["劉備", "我若不起，幼主便託付於你。", "諸葛亮", "臣當竭力輔佐。"], ["孟獲", "南中各部，未必願意歸服。", "諸葛亮", "若只靠兵威，恐怕難以長久安定。"], ["馬謖", "我願領兵守街亭。", "諸葛亮", "街亭關乎全軍進退，務必謹慎。"], ["姜維", "丞相，軍中糧運仍是難題。", "諸葛亮", "北伐艱難，須顧全將士。"], ["孫堅", "黃巾起事，軍情緊急。", "朱儁", "當整頓部伍，協力進兵。"], ["孫堅", "董卓據守洛陽，諸軍不可遲疑。", "黃蓋", "願隨將軍進兵。"], ["周瑜", "江東各地尚未平定。", "孫策", "我正要在此建立根基。"], ["張昭", "江東不可一日無主。", "孫權", "兄長留下的基業，我當竭力守住。"], ["黃蓋", "曹軍船艦相連，可考慮火攻。", "周瑜", "此計須待時機，方能奏效。"], ["陸遜", "關羽正專注於北方戰事。", "呂蒙", "我軍須隱蔽行動，方有機會取荊州。"], ["吳軍將士", "蜀軍沿江而來，何時出戰？", "陸遜", "先守住要地，待敵軍疲敝。"], ["陸遜", "江東基業至今已有多年。", "孫權", "今日稱帝，往後仍須守住這片土地。"]];
const playerExchanges=[["官軍平亂之後，百姓又該如何生活？", "若不能安定民生，今日平亂也難保明日太平。"], ["諸侯若各有打算，如何同心進兵？", "這正是我所憂慮的。軍令不一，便難以乘勝追擊。"], ["迎奉天子，便能安定天下嗎？", "至少能讓朝廷有立足之地，但天下尚未平定。"], ["若久攻不下，城中百姓怎麼辦？", "正因如此，才須尋求破城之策，不能無限拖延。"], ["烏巢若失守，袁軍會如何？", "糧草一斷，即使兵多，也難以維持軍心。"], ["北方將士不熟水戰，該如何應對？", "須先熟悉江上風勢與船艦，切不可輕敵。"], ["漢室禪讓之後，天下就統一了嗎？", "不，江東與蜀地仍有各自的勢力。"], ["為何不趁蜀軍遠來立即出戰？", "堅守可使對方補給更加困難，不必冒險。"], ["三位打算從何處開始救民？", "先召集志同道合之人，再尋出路。"], ["呂布如此勇猛，單獨迎戰豈不危險？", "所以我與三弟須彼此照應。"], ["既然曹公待你不薄，為何仍要離開？", "恩義不可忘，但我也不能背棄與兄長的約定。"], ["先生所說的立足之地在何處？", "荊州、益州皆值得考慮，亦須與江東相結。"], ["亂軍之中，應先護送誰？", "先護幼主與夫人脫險，再尋主公。"], ["兩家如何才能共同抗曹？", "須先認清共同的危局，再商議兵力與水戰之策。"], ["成都若降，能否讓百姓免於戰火？", "若能停止交戰，便可減少城中傷亡。"], ["後方失守，前線還能維持嗎？", "糧道與退路都將受到威脅，情勢十分危急。"], ["幼主年輕，往後該如何治理？", "我會盡力輔佐，維持國中安定。"], ["若只以武力征服，南中能長久安定嗎？", "還須使地方願意合作，才能減少後患。"], ["街亭為何如此重要？", "此地關乎軍隊進退與補給，失守便可能牽動全局。"], ["若糧運難以維持，北伐該如何繼續？", "須謹慎安排軍糧，不可讓將士陷入絕境。"], ["各地官軍如何共同平亂？", "先整頓軍伍，再依軍令協同行動。"], ["聯軍進兵後，洛陽就能恢復安定嗎？", "尚難預料，董卓仍有兵力，諸侯也未必同心。"], ["江東為何值得經營？", "此地可供立足，若能團結地方力量，便有長遠根基。"], ["兄長的舊部會願意追隨你嗎？", "須倚重諸位老臣，以信義穩定人心。"], ["火攻是否需要等待風勢？", "正是，風向與時機皆關乎成敗。"], ["若關羽察覺吳軍行動呢？", "因此須隱蔽行軍，避免對方提前戒備。"], ["為何不立即與蜀軍交鋒？", "敵軍初來氣勢正盛，待其疲憊再尋戰機。"], ["稱帝後，江東便沒有威脅了嗎？", "仍須防備魏國，並維持與蜀漢的關係。"]];
function storyPage(f,i,k){let d=D[f][i],idx=(f===0?0:f===1?8:20)+i,e=exchanges[idx],r=playerExchanges[idx],title=d[0]+'年・'+d[1];let seq=[['史官',d[0]+'年。'+extraContext[idx]],[e[0],e[1]],[e[2],e[3]],['__choice','眼前的交談仍在繼續。'],['史官',d[4]]];let next=`storyPage(${f},${i},${k+1})`;if(k===3){dialog(s.name,'……',btn(r[0],`storyReply(${f},${i},0)`)+btn('繼續聆聽',next),f,false,title);return}dialog(...seq[k],btn(k===4?'繼續':'下一段',k===4?`begin(${f},${i})`:next)+btn('返回','backMap()'),f,false,title)}
function storyReply(f,i,k){let d=D[f][i],idx=(f===0?0:f===1?8:20)+i,e=exchanges[idx],r=playerExchanges[idx];dialog(s.name,r[0],btn('繼續',`storyResponse(${f},${i})`),f,false,d[0]+'年・'+d[1])}
function storyResponse(f,i){let d=D[f][i],idx=(f===0?0:f===1?8:20)+i;dialog(exchanges[idx][2],playerExchanges[idx][1],btn('繼續',`storyPage(${f},${i},4)`),f,false,d[0]+'年・'+d[1])}
function backMap(){mode='map';battle=null;H.hidden=T.hidden=false;closeP();hud()}function begin(f,i){battle={f,i,qs:shuffle(pool(f,i)).slice(0,3),n:0,hp:2,hint:1,pos:0,goal:Math.max(240,W*.55),ready:false,enemies:[],answered:[]};battle.enemies=Array.from({length:3},(_,j)=>battle.goal*(j+1));mode='battle';H.hidden=T.hidden=true;closeP();}function question(){let b=battle,q=b.qs[b.n];if(!q)return;let opts=shuffle(q.opts);panel('<div class="lessonCard"><div class="eyebrow">歷史考驗・第'+(b.n+1)+'題　生命 '+ '♥'.repeat(b.hp)+'</div><h2>'+D[b.f][b.i][1]+'</h2><progress max="3" value="'+(b.n+1)+'"></progress><h3>'+esc(q.q)+'</h3><div class="options">'+opts.map(v=>btn(esc(v),`answer(${q.opts.indexOf(v)})`)).join('')+'</div>'+btn('☆ 收藏','star()')+btn('提示','hintQ()')+btn('使用金創藥','heal()')+'<div id=starStatus aria-live=polite></div></div>')}function star(){let q=battle.qs[battle.n];if(!s.stars.some(v=>v.q===q.q&&v.a===q.a))s.stars.push(q);save();$('starStatus').textContent='★ 已收藏'}function hintQ(){if(battle.hint>0)battle.hint--;else if(s.items.hint>0)s.items.hint--;else return alert('沒有提示');save();$('starStatus').textContent='提示：'+battle.qs[battle.n].e}function heal(){if(s.items.heal>0&&battle.hp<2){s.items.heal--;battle.hp++;save();question()}}function answer(k){let b=battle,q=b.qs[b.n],ok=q.opts[k]===q.a;if(ok&&b.n<2)b.soldierCorrect=true;if(!ok)b.hp=Math.max(0,b.hp-(b.n===2?2:1));effect(ok);panel('<h2>'+(ok?'答對！':'答錯')+'</h2><p>'+esc(q.e)+'</p>'+btn('繼續',`nextQ(${ok})`))}function nextQ(ok){let b=battle;if(b.hp<=0||(b.n===2&&(!ok||!b.soldierCorrect))){panel('<h2>挑戰失敗</h2>'+btn('重新閱讀',`story(${b.f},${b.i})`)+(s.items.revive>0?btn('回魂丹','revive()'):'')+btn('返回','backMap()'));return}b.n++;if(b.n>=3){complete();return}b.answered.push(b.n-1);b.ready=false;b.goal=b.enemies[b.n];closeP();}function revive(){s.items.revive--;let {f,i}=battle;save();begin(f,i)}function complete(){let {f,i}=battle,d=D[f][i];if(i===s.p[f]&&rec===null){s.p[f]++;s.points+=10;[d[2],d[3],exchanges[(f===0?0:f===1?8:20)+i][0],exchanges[(f===0?0:f===1?8:20)+i][2]].forEach(n=>{if(!s.unlocked.includes(n))s.unlocked.push(n)});save()}if(!s.ended&&s.p.every((v,j)=>v===D[j].length)){s.ended=true;save();flash(ending);return}dialog(d[1]==='三顧茅廬'?'諸葛亮':'史官',d[1]==='三顧茅廬'?'將軍三次屈尊來訪，亮願出山，共謀天下。':'這段往事已記入史冊。',btn('返回地圖','backMap()'),f)}function ending(){mode='ending';panel('<h1>三國入卷・封底</h1><p>製作者：凃喻婕</p><p>歷史內容：原型摘要，待教材核對</p><p>配樂：2_23 AM _ しゃろう</p><p>程式繪製暫代美術</p>');setTimeout(()=>panel('<h2>是否繼續遊玩？</h2>'+btn('是','enter()')+btn('否','home()')),4500)}
function help(first=false){panel('<h2>遊俠操作指南</h2><p>WASD／方向鍵：移動。點擊土地：前往指定位置。</p><p>左鍵拖曳：旋轉視角及俯角；滾輪：縮放。</p><p>E：與附近人物或主公府互動。走上劇情點：觸發故事或查看缺少條件。</p><p>與NPC交談取得任務箭頭；最多兩位同行人物。</p><p>2D對話：上下鍵選擇，Enter確認。戰鬥：左右鍵移動，接近敵人後答題，答完繼續向前。提示與收藏可用滑鼠操作。</p>'+btn(first?'開始探索／略過':'返回史冊',first?'finishHelp()':"book()"))}function finishHelp(){s.tutorialSeen=true;save();closeP()}function book(t='timeline'){tab=t;let total=D.reduce((a,v)=>a+v.length,0),done=s.p.reduce((a,v)=>a+v,0);let html='<h2>三國史冊</h2>'+['timeline','people','collection','stars','help',...(s.role==='teacher'?['teacher']:[])].map((v,i)=>btn(({timeline:'時間軸',people:'群英錄',collection:'收藏物',stars:'考題收藏',help:'操作說明',teacher:'教師題庫'})[v],`book('${v}')`)).join('')+btn('關閉','closeP()');if(t==='timeline'){let fs=filter.length?filter:[0,1,2];let a=done,b=total;html+=`<p>故事進度 ${a}/${b}</p><progress value="${a}" max="${b}"></progress>`+names.map((n,f)=>btn((filter.includes(f)?'✓ ':'')+n,`toggle(${f})`)).join('')+(rec!==null?btn('返回目前進度','rec=null;backMap()'):'');html+=D.flatMap((ds,f)=>ds.map((d,i)=>({d,f,i}))).sort((a,b)=>a.d[0]-b.d[0]).map(({d,f,i})=>`<div class="entry" style="${fs.includes(f)?'':'visibility:hidden;pointer-events:none'}">${i<s.p[f]?btn(d[0]+'年',`travel(${d[0]},${f})`):d[0]+'年'} ${names[f]} ${i<s.p[f]?btn('✓ '+d[1],`story(${f},${i})`):'🔒 '+d[1]}</div>`).join('')}if(t==='people')html+=btn('解散隊伍','s.follow=[];save();book(\'people\')')+[["曹操","曹丕","曹叡","司馬懿","張郃","許攸","程昱"],["劉備","關羽","張飛","趙雲","諸葛亮","馬謖","劉禪","姜維","甘夫人","劉璋"],["孫堅","孫策","孫權","周瑜","魯肅","黃蓋","呂蒙","陸遜","孫尚香","張昭","劉繇"],["張角","董卓","呂布","袁紹","漢獻帝","孟獲","朱儁"]].map((ns,f)=>`<h3>${names[f]||'其他人物'}</h3><div class="heroGrid">${ns.map(n=>{let ok=s.unlocked.includes(n),memory=ok&&dead(n,year(Math.max(0,s.f)));return `<div class="heroCard ${ok?'':'lockedHero'}"><div class="heroPortrait" data-name="${n}" data-f="${f}"></div><b>${n}</b><small>${ok?(memory?'回憶人物':s.follow.includes(n)?'同行中':'已解鎖'):'🔒 未解鎖'}</small>${ok&&(s.invited.includes(n)||memory)?btn(s.follow.includes(n)?'取消跟隨':'跟隨',`follow('${n}')`):''}</div>`}).join('')}</div>`).join('');if(t==='collection')html+=relicAlbum();if(t==='knowledge')html+=knowledgeAlbum();if(t==='stars')html+=btn('隨機複習','startReview()')+s.stars.map((q,i)=>'<div class="entry">'+esc(q.q)+btn('取消收藏',`s.stars.splice(${i},1);save();book('stars')`)+'</div>').join('');if(t==='teacher')html+=D.flatMap((ds,f)=>ds.map((d,i)=>btn(names[f]+'・'+d[1],`editQ(${f},${i})`))).join('');if(t==='help')html+=tutorialPages.map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('');panel('<div class=bookPages><aside>'+html.slice(0,html.indexOf('</h2>')+5)+'</aside><article>'+html.slice(html.indexOf('</h2>')+5)+'</article></div>')}function toggle(f){filter=filter.includes(f)?filter.filter(v=>v!==f):[...filter,f];book()}function travel(y,f){rec=y;s.f=f;hud();closeP();mode='map'}function follow(n){if(s.follow.includes(n))s.follow=s.follow.filter(v=>v!==n);else if(s.follow.length<2)s.follow.push(n);else return alert('最多兩位');save();book('people')}function startReview(){if(!s.stars.length)return alert('尚未收藏題目');review={qs:shuffle(s.stars).slice(0,5),i:0,score:0};reviewQ()}function reviewQ(){let q=review.qs[review.i];if(!q){panel('<h2>複習完成 '+review.score+'/'+review.qs.length+'</h2>'+btn('再次複習','startReview()')+btn('返回','book(\'stars\')'));return}panel('<h2>'+esc(q.q)+'</h2>'+shuffle(q.opts).map(v=>btn(esc(v),`reviewA(${q.opts.indexOf(v)})`)).join(''))}function reviewA(k){let q=review.qs[review.i],ok=q.opts[k]===q.a;if(ok)review.score++;review.i++;panel('<h2>'+(ok?'正確':'錯誤')+'</h2><p>'+esc(q.a)+'</p><p>'+esc(q.e)+'</p>'+btn('下一題','reviewQ()'))}function editQ(f,i){let id=f+'-'+i;panel('<h2>本機題庫・'+D[f][i][1]+'</h2><p>JSON 格式：q 題目、a 正解、opts 選項、e 解析。至少三題。</p><textarea id="edit" style="width:100%;height:55vh">'+esc(JSON.stringify(pool(f,i),null,2))+'</textarea>'+btn('儲存',`saveQ(${f},${i})`)+btn('返回',"book('teacher')"))}function saveQ(f,i){try{let a=JSON.parse($('edit').value);if(a.length<3||!a.every(q=>q.q&&Array.isArray(q.opts)&&q.opts.includes(q.a)))throw 0;s.custom[f+'-'+i]=a;save();book('teacher')}catch{alert('格式錯誤或不足三題')}}function shop(){panel('<h2>道具商店・'+s.points+'點</h2>'+[['heal','金創藥',5],['revive','回魂丹',12],['hint','錦囊妙計',3]].map(([id,n,p])=>`<p>${n} ${p}點・持有${s.items[id]||0} ${btn('購買',`buy('${id}',${p})`)}</p>`).join('')+btn('返回','closeP()'))}function buy(id,p){if(s.points<p)return alert('點數不足');s.points-=p;s.items[id]=(s.items[id]||0)+1;save();hud();shop()}
let lastAuto=null;onkeydown=e=>{if(!P.hidden&&(mode==='dialogue'||mode==='battle'||P.classList.contains('compact'))&&['ArrowUp','ArrowDown','Enter'].includes(e.key)){let bs=[...P.querySelectorAll('button:not(:disabled)')];if(bs.length){e.preventDefault();let i=bs.indexOf(document.activeElement);if(e.key==='Enter'){(bs[i]||bs[0]).click()}else bs[(i<0?0:(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length)].focus();return}}keys[e.key.toLowerCase()]=true;if(e.key==='Escape'){if(mode==='battle'||mode==='story')backMap();else if(mode==='map')closeP()};if(e.key.toLowerCase()==='e'&&mode==='map'&&P.hidden){let p=spots.filter(v=>Math.hypot(v.a-x,v.b-z)<14).sort((a,b)=>Math.hypot(a.a-x,a.b-z)-Math.hypot(b.a-x,b.b-z))[0];if(p)p.fn()}};onkeyup=e=>keys[e.key.toLowerCase()]=false;c.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:angle,p:pitch};c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){angle=drag.a-(e.clientX-drag.x)*.005;pitch=Math.max(.35,Math.min(1.5,drag.p-(e.clientY-drag.y)*.004))}};c.onpointerup=e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5&&mode==='map'&&P.hidden){let ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(e.clientX/W*2-1,1-e.clientY/V*2),camera);let v=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-regions[region()].position.y),v)&&walk(v.x,v.z))target=v}drag=null};c.onwheel=e=>{dist=Math.max(90,Math.min(520,dist+e.deltaY*.3));e.preventDefault()};let dialogueState=null;function dialog(n,t,buttons,f,court=false,title=''){mode='dialogue';dialogueState={n,f,court,title,text:t};H.hidden=T.hidden=true;panel('<div class="dialogue"><small>'+esc(title|| (court?names[f]+'・主公府':'歷史對話'))+'　｜　教學改編</small><h3>'+esc(n)+'</h3><p>'+esc(t)+'</p>'+'<div class=choices>'+buttons+'</div></div>')}
let shakeUntil=0;function effect(ok){if(!ok){shakeUntil=performance.now()+550;c.animate([{transform:'translateX(-15px)'},{transform:'translateX(15px)'},{transform:'translateX(-10px)'},{transform:'translateX(0)'}],{duration:550});P.animate([{marginLeft:'-12px'},{marginLeft:'12px'},{marginLeft:'-12px'},{marginLeft:'0px'}],{duration:500});return}for(let i=0;i<55;i++){let e=document.createElement('i');e.className='confetti';e.style.cssText=`left:50%;top:40%;background:${['#ef9eab','#f6d16e','#9bcba0','#9dc4e8'][i%4]};--dx:${(Math.random()-.5)*W}px;--dy:${(Math.random()-.2)*V}px`;document.body.append(e);setTimeout(()=>e.remove(),1200)}}
function figure(n,x,y,h,f,flip=false){g.save();g.translate(x,y);g.scale((flip?-1:1)*h/180,h/180);let col=colors[f]||'#7899a8';function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}function poly(p,c){g.fillStyle=c;g.beginPath();p.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill()}rect(-22,-40,15,40,'#39434b');rect(7,-40,15,40,'#39434b');poly([[-32,-105],[32,-105],[42,-35],[-42,-35]],col);poly([[-30,-105],[0,-70],[30,-105],[0,-92]],'#f3e5c7');rect(-40,-91,15,48,col);rect(25,-91,15,48,col);rect(-30,-55,60,8,'#80694c');rect(-24,-151,48,47,'#e6b58e');rect(-27,-160,54,18,'#34313a');rect(-22,-166,44,10,'#34313a');rect(-15,-132,7,4,'#3b3030');rect(10,-132,7,4,'#3b3030');rect(-5,-116,10,2,'#a36c57');if(['曹操','關羽','張飛','劉備','諸葛亮','司馬懿','孫堅'].includes(n))poly([[-17,-117],[17,-117],[n==='關羽'?7:0,n==='關羽'?-65:-95]],'#443632');if(n==='諸葛亮'){rect(-30,-172,60,14,'#e9e4d5');poly([[40,-55],[23,-105],[45,-115],[65,-100]],'#f7f1df')}else if(n==='呂布'){poly([[-15,-160],[-42,-205],[-5,-170],[15,-160],[42,-205],[5,-170]],'#ad514a')}else if(n==='關羽'){rect(48,-125,5,125,'#735b3f');poly([[48,-125],[75,-145],[70,-112],[48,-108]],'#c8d5d5')}else if(n==='張角'){rect(-30,-157,60,12,'#d6b94d')}g.restore()}
function backdrop(f,offset=0,court=false){g.fillStyle='#d9e4d2';g.fillRect(0,0,W,V);if(court){g.fillStyle='#d5bc91';g.fillRect(0,0,W,V*.73);for(let i=0;i<6;i++){g.fillStyle='#805746';g.fillRect(i*W/5,0,24,V*.73)}g.fillStyle=colors[f];g.fillRect(W*.42,0,W*.16,V*.38);text(names[f],[W*.5,V*.2],'#fff1ca',48)}else{for(let j=0;j<2;j++){g.fillStyle=j?'#829c80':'#aebda8';g.beginPath();g.moveTo(0,V*.73);for(let i=-2;i<W/100+3;i++){let a=i*100-(offset*(j+1)*.2)%100;g.lineTo(a,V*(.48-j*.03)-Math.sin(i*2.1)*V*.13);g.lineTo(a+50,V*.64)}g.lineTo(W,V*.73);g.fill()}for(let i=-1;i<W/160+2;i++){let a=i*160-(offset*.65)%160;g.fillStyle='#79694e';g.fillRect(a,V*.48,10,V*.24);g.fillStyle='#6c906b';g.beginPath();g.ellipse(a+5,V*.48,35,55,0,0,Math.PI*2);g.fill()}}g.fillStyle=court?'#a98a66':'#b5a17b';g.fillRect(0,V*.73,W,V*.27);g.fillStyle='#d3bd94';for(let i=-1;i<W/120+2;i++)g.fillRect(i*120-offset%120,V*.85,65,4)}
function drawDialogue(){let d=dialogueState;if(!d)return;backdrop(d.f,0,d.court);let me=d.n===s.name;if(d.n==='史官')return;figure(d.n,W*(me?.25:.75),V*.75,Math.min(V*.65,480),d.f,me);}
function drawBattle(){let b=battle;backdrop(b.f,b.pos);let px=W*.22, floor=V*.72,h=Math.min(V*.26,180);figure(s.name,px,floor,h,b.f);b.enemies.forEach((world,j)=>{let ex=px+world-b.pos;if(ex>-100&&ex<W+100)figure(j===2?D[b.f][b.i][3]:'士兵',ex,floor,h,(b.f+1)%3,true)});text('生命 '+ '♥'.repeat(Math.max(0,b.hp))+'　　敵人 '+(b.n+1)+' / 3',[W/2,65]);if(P.hidden){let gap=Math.max(85,h*.62);if(keys.arrowright||keys.d)b.pos=Math.min(b.goal-gap,b.pos+4);if(keys.arrowleft||keys.a)b.pos=Math.max(0,b.pos-4);if(b.pos>=b.goal-gap&&!b.ready){b.ready=true;question()}}}
function loop(){requestAnimationFrame(loop);if(mode!=='map')clockBox.hidden=true;if(mode==='map'){renderer.domElement.style.zIndex='0';c.style.position='fixed';c.style.zIndex='1';if(P.hidden){let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);if(dx||dz){target=null;move(x+(dx*Math.cos(angle)+dz*Math.sin(angle))*4.0,z+(dz*Math.cos(angle)-dx*Math.sin(angle))*4.0)}else if(target){let a=target.x-x,b=target.z-z,l=Math.hypot(a,b);if(l<0.15)target=null;else{let ox=x,oz=z,step=Math.min(l,4.0);move(x+a/l*step,z+b/l*step);if(ox===x&&oz===z||l<=4.0)target=null}}}drawMap();let p=spots.filter(v=>Math.hypot(v.a-x,v.b-z)<9).sort((a,b)=>Math.hypot(a.a-x,a.b-z)-Math.hypot(b.a-x,b.b-z))[0];$('hint').textContent=p?(p.label?'E 查看・'+p.label:'E 互動／站上劇情點'):'WASD 或方向鍵移動・E 互動';if(mode==='map'&&P.hidden&&p?.auto){let k=p.a+','+p.b;if(lastAuto!==k){lastAuto=k;p.fn()}}else if(!p)lastAuto=null}else if(mode==='battle'&&battle){g.save();if(performance.now()<shakeUntil)g.translate(Math.sin(performance.now()/18)*15,0);drawBattle();g.restore();$('hint').textContent='向右移動接近敵人'}else if(mode==='dialogue'){$('hint').textContent='';drawDialogue()}else{$('hint').textContent='';g.fillStyle='#504638';g.fillRect(0,0,W,V)}}const tutorialPages=[['探索','WASD 或方向鍵移動，點擊土地前往。左鍵拖曳旋轉，滾輪縮放。'],['加入陣營','靠近主公府按 E，確認進入後與主公對話，選擇加入。跨越國界不會自動加入。'],['同行','加入後主公會邀請同行；與指定 NPC 對話亦可邀請。最多兩人，滿員時選擇替換。史冊群英錄可取消同行或解散隊伍。'],['劇情','與 NPC 交談取得方向，沿箭頭走到劇情點。灰色代表條件不足，站上去才會提示。依序完成事件。'],['戰鬥','左右鍵或 A/D 前進，接近敵人會停下答題。每次兩名小兵與一名首領，共三題。答完繼續前進，不會重複觸發。'],['生命','初始兩點生命。小兵答錯扣一點，首領答錯扣兩點。至少答對一名小兵及首領才能通關；生命歸零即失敗。'],['道具與收藏','提示每次挑戰一次，錦囊可增加提示。金創藥恢復一點，回魂丹可重新挑戰。星號收藏題目，史冊可複習。'],['史冊與存檔','時間軸可重溫已完成故事或穿越年份。三方進度獨立，點數共享。本機自動存檔。']];
function intro(k){let seq=[[s.name,'……這是哪裡？我剛才不是還在看書嗎？'],['史官','白光散去，書頁化作山河。此乃東漢末年，184年，天下即將迎來黃巾之亂。'],[s.name,'難道我進入了書中的世界？'],['史官','你可作一名遊俠，親歷三方往事。先了解如何行走與交戰，再自行挑選一個陣營前往吧。']];dialog(...seq[k],btn('繼續',k<3?'intro('+(k+1)+')':'tutorial(0)'),1)}
function tutorial(k){mode='map';let [a,b]=tutorialPages[k];panel('<h2>遊俠指南 '+(k+1)+' / '+tutorialPages.length+'</h2><h3>'+a+'</h3><p>'+b+'</p>'+btn('上一頁','tutorial('+Math.max(0,k-1)+')')+btn(k===tutorialPages.length-1?'開始探索':'下一頁',k===tutorialPages.length-1?'finishHelp()':'tutorial('+(k+1)+')')+btn('跳過','finishHelp()'))}
finishHelp=function(){s.tutorialSeen=true;save();dialog('史官','魏、蜀、吳三方皆有各自的故事。挑選一個你感興趣的陣營，先去那裡的主公府吧。',btn('出發','closeP()'),1)};

// 統一介面、聲音及史冊
const audioSettings=Object.assign({music:true,sfx:true,musicVolume:50,sfxVolume:65},JSON.parse(localStorage.getItem('threeAudio')||'{}'));
let audioCtx;function tone(freq=440,d=.1){if(!audioSettings.sfx)return;try{audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();let o=audioCtx.createOscillator(),v=audioCtx.createGain();o.frequency.value=freq;v.gain.setValueAtTime(audioSettings.sfxVolume/100*.12,audioCtx.currentTime);v.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+d);o.connect(v);v.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+d)}catch(e){}}
function audioSet(k,v){audioSettings[k]=v;localStorage.setItem('threeAudio',JSON.stringify(audioSettings));if(k==='sfx'||k==='sfxVolume')tone()}
function soundUI(){return ['music','sfx'].map(k=>`<p><label><input type="checkbox" ${audioSettings[k]?'checked':''} onchange="audioSet('${k}',this.checked)">${k==='music'?'背景音樂（預留音檔）':'遊戲音效'}</label><input type="range" min="0" max="100" value="${audioSettings[k+'Volume']}" oninput="audioSet('${k}Volume',+this.value)"></p>`).join('')}
document.addEventListener('click',e=>{if(e.target.closest('button'))tone(520,.07)});const oldEffect=effect;effect=function(ok){oldEffect(ok);tone(ok?880:150,.25)};
const oldHome=home;home=function(){oldHome()};
T.innerHTML='<button onclick="book()">📖 史冊</button>';
const oldHud=hud;hud=function(){oldHud();H.innerHTML='<div class="hudFace"><canvas id="face" width="70" height="70"></canvas></div><div>'+esc(s.name)+'<br>'+(names[s.f]||'未加入陣營')+' ・ '+(s.f<0?184:year(s.f))+'年<br>點數 '+s.points+'</div>';let face=$('face'),tmp=document.createElement('canvas');tmp.width=W;tmp.height=V;g.save();g.clearRect(0,0,100,100);figure(s.name,50,170,180,Math.max(0,s.f));face.getContext('2d').drawImage(c,15,0,70,70,0,0,70,70);g.restore()};
const oldDialog=dialog;dialog=function(n,t,buttons,f,court=false,title=''){oldDialog(n,t,buttons,f,court,title);dialogueState.map=!court&&!title; if(dialogueState.map){H.hidden=T.hidden=false}P.querySelector('small').hidden=!title&&!court;};
const oldDrawDialogue=drawDialogue;drawDialogue=function(){let d=dialogueState;if(!d)return;if(d.map){drawMap();}else backdrop(d.f,0,d.court);let me=d.n===s.name;let h=Math.min(V*.95,650);g.save();g.beginPath();g.rect(0,0,W,V*.76);g.clip();figure(d.n,W*(me?.25:.75),V*.76+h*.46,h,d.f,me);g.restore()};
houseIn=function(f){inside=f;mode='map';panel('<div class="dialogue"><p>是否進入'+names[f]+'主公府？</p><div class="choices">'+btn('進入',`flash(()=>court(${f},0))`)+btn('取消','closeP()')+'</div></div>')};
const oldBook=book;book=function(t='timeline'){oldBook(t);let el=P.querySelector('.bookPages');if(!el)return;let art=el.querySelector('article'),aside=el.querySelector('aside');let tabs={timeline:'時間軸',people:'群英錄',collection:'古物圖鑑',knowledge:'小知識圖鑑',stars:'考題複習',shop:'商店',help:'操作說明',settings:'設定',...(s.role==='teacher'?{teacher:'教師題庫'}:{})};for(let b of [...art.children]){if(b.tagName==='BUTTON'&&([...Object.values(tabs),'考題收藏','關閉'].includes(b.textContent)))b.remove()};aside.innerHTML='<h2>三國史冊</h2><p>山河入卷・群英留名</p><p>魏・蜀・吳</p>'+btn('合上史冊','closeP()');let nav=document.createElement('nav');nav.className='bookTabs';nav.innerHTML=Object.entries(tabs).map(([k,v])=>`<button class="${t===k?'active':''}" onclick="book('${k}')">${v}</button>`).join('');el.append(nav);if(t==='timeline'){let entries=[...art.querySelectorAll('.entry')];let line=document.createElement('div');line.className='chronology';entries.forEach((e,i)=>{e.classList.add(i%2?'right':'left');line.append(e)});art.append(line)}if(t==='settings')art.innerHTML='<h2>聲音設定</h2>'+soundUI()+btn('返回主選單','home()');if(t==='shop'){art.innerHTML='<h2>道具商店・'+s.points+'點</h2>'+[['heal','金創藥',5],['revive','回魂丹',12],['hint','錦囊妙計',3]].map(([id,n,p])=>`<p>${n} ${p}點・持有${s.items[id]||0} ${btn('購買',`buy('${id}',${p})`)}</p>`).join('')}};
shop=function(){book('shop')};
// 史官具有專屬服飾與卷軸，人物仍是暫代繪圖。
const oldFigure=figure;figure=function(n,x,y,h,f,flip=false){oldFigure(n,x,y,h,f,flip);if(n==='史官'){g.save();g.translate(x,y);g.scale(h/180,h/180);g.fillStyle='#776044';g.fillRect(-30,-174,60,15);g.fillStyle='#e8d4a2';g.fillRect(24,-96,25,43);g.strokeStyle='#795f40';g.strokeRect(24,-96,25,43);g.restore()}};
const oldStart=start;start=function(){oldStart()};

// 開場設定書：切換書籤時保留尚未提交的角色資料。
let setupDraft={name:'',role:'student',look:'0'};
newGame=function(){setupDraft={name:'',role:'student',look:'0'};setupBook('basic')};
function setupBook(t){if($('nm'))setupDraft={name:$('nm').value,role:$('role').value,look:$('look').value};mode='menu';let basic=t==='basic';panel(`<div class="bookPages setupPages"><aside><div class="pageOrnament">卷 首</div><h2>三國入卷</h2><p>一卷史書，三方天下。</p><p>在踏入亂世之前，留下你的名字。</p>${btn('返回封面','home()')}</aside><article><h2>${basic?'基本設定':'聲音設定'}</h2>${basic?`<label>姓名<input id="nm" maxlength="16" placeholder="名字"></label><label>身分<select id="role"><option value="student">我是學生</option><option value="teacher">我是老師</option></select></label><label>外觀<select id="look"><option value="0">短髮・裙袍</option><option value="1">長髮・裙袍</option><option value="2">短髮・束袖</option><option value="3">長髮・束袖</option></select></label>${btn('翻開書本','start()')}`:soundUI()}</article><nav class="bookTabs"><button class="${basic?'active':''}" onclick="setupBook('basic')">基本設定</button><button class="${!basic?'active':''}" onclick="setupBook('sound')">聲音設定</button></nav></div>`);if(basic){$('nm').value=setupDraft.name;$('role').value=setupDraft.role;$('look').value=setupDraft.look}animateBook()}
// 單張紙頁翻動：固定書脊與封面，保留舊頁正面與新頁背面。
function animateBook(){} // 舊的整頁旋轉效果停用。
const integratedBook=book;
function captureSpread(){if(P.hidden)return null;const e=P.querySelector('.bookPages');if(!e)return null;return {left:e.querySelector('aside').innerHTML,right:e.querySelector('article').innerHTML,leftScroll:e.querySelector('aside').scrollTop,rightScroll:e.querySelector('article').scrollTop,tab:e.querySelector('.bookTabs .active')?.textContent,setup:e.classList.contains('setupPages'),order:[...e.querySelectorAll('.bookTabs button')].map(b=>b.textContent)}}
function turnSpread(old){const e=P.querySelector('.bookPages');if(!old||!e||old.setup!==e.classList.contains('setupPages')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const now=captureSpread();if(old.tab===now.tab)return;const forward=old.order.indexOf(now.tab)>old.order.indexOf(old.tab);const leaf=document.createElement('div');leaf.className='turnLeaf '+(forward?'forward':'backward');leaf.setAttribute('aria-hidden','true');leaf.inert=true;const face=(html,back)=>{const f=document.createElement('div');f.className='turnFace '+(back?'back':'');const d=document.createElement('div');d.innerHTML=html;d.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));f.append(d);return f};leaf.append(face(forward?old.right:old.left,false),face(forward?now.left:now.right,true));const stationary=face(forward?old.left:old.right,false);stationary.className='turnFace turnStationary';stationary.inert=true;stationary.setAttribute('aria-hidden','true');Object.assign(stationary.style,{left:forward?'0':'50%',right:forward?'50%':'0',zIndex:'6',pointerEvents:'none'});e.append(stationary);stationary.firstElementChild.scrollTop=forward?old.leftScroll:old.rightScroll;leaf.firstElementChild.firstElementChild.scrollTop=forward?old.rightScroll:old.leftScroll;const nav=e.querySelector('.bookTabs');if(nav)nav.inert=true;const shadow=document.createElement('div');shadow.className='turnShadow';e.append(shadow,leaf);const sign=forward?-1:1;const anim=leaf.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${sign*65}deg)`,offset:.38},{transform:`rotateY(${sign*115}deg)`,offset:.66},{transform:`rotateY(${sign*180}deg)`}],{duration:650,easing:'cubic-bezier(.35,.05,.25,1)',fill:'forwards'});shadow.animate([{opacity:0},{opacity:1},{opacity:0}],{duration:650});const cleanup=()=>{leaf.remove();shadow.remove();stationary.remove();if(nav)nav.inert=false};anim.onfinish=cleanup;anim.oncancel=cleanup;}
book=function(t='timeline'){const old=captureSpread();integratedBook(t);let a=P.querySelector('.bookPages article');if(a&&!a.textContent.trim())a.innerHTML='<h2>收藏物</h2><p>尚未收藏物品。探索地圖即可尋找歷史遺物。</p>';turnSpread(old)};
const originalSetup=setupBook;setupBook=function(t){const old=captureSpread();originalSetup(t);turnSpread(old)};

// 定期儲存探索位置，離開頁面時同步儲存。
function checkpoint(){if(mode==='map'||mode==='dialogue'||mode==='battle')save()}
setInterval(checkpoint,2000);window.addEventListener('pagehide',checkpoint);document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint()});
const saveHome=home;home=function(){checkpoint();saveHome()};
const rosterBook=book;book=function(t='timeline'){rosterBook(t);if(t==='people')P.querySelectorAll('.heroPortrait').forEach(el=>{let n=el.dataset.name,f=+el.dataset.f;el.innerHTML=`<svg viewBox="0 0 80 80"><rect width="80" height="80" rx="8" fill="#e7d9ba"/><path d="M8 80L14 58 30 48H50L66 58 72 80" fill="${colors[f]||'#8e8175'}"/><rect x="24" y="19" width="32" height="35" rx="12" fill="#e8bf98"/><path d="M21 34V15H59V34L49 25H30Z" fill="#443a35"/><path d="M29 12H51V21H29Z" fill="#443a35"/><circle cx="33" cy="36" r="2"/><circle cx="47" cy="36" r="2"/>${['關羽','曹操','張飛','劉備','孫權'].includes(n)?'<path d="M30 45L40 50 50 45 46 64 40 69 34 64Z" fill="#443a35"/>':''}${n==='諸葛亮'?'<path d="M57 70L48 53 75 46 70 66Z" fill="#fff6dc"/>':''}</svg>`})};
const aftermaths=[[["曹操", "各營清點傷者，勿擾村民。"], ["軍士李安", "遵命，已派人尋找失散百姓。"], ["曹操", "黃巾雖敗，天下的亂象卻未止息。"]], [["曹操", "聯軍各懷心思，追擊之事終究難成。"], ["袁紹", "各部尚須整頓，不能一概而論。"], ["曹操", "若不能同心，會盟又有何用？"]], [["漢獻帝", "總算有了安身之所。"], ["曹操", "臣請陛下重建朝廷秩序。"], ["漢獻帝", "但願百姓也能早日安居。"]], [["劉備", "城門已開，呂布被擒。"], ["曹操", "先收束軍隊，處置降兵。"], ["軍士陳平", "城中百姓正在離開積水之處。"]], [["曹操", "烏巢已破，袁軍陣勢大亂。"], ["軍士李安", "各營傳來捷報！"], ["曹操", "北方尚未盡定，不可就此鬆懈。"]], [["程昱", "江上火勢難止，須撤軍。"], ["曹操", "傳令各部退回北方。"], ["軍士李安", "我去通知尚未撤離的部隊。"]], [["漢獻帝", "自此朕不再居帝位。"], ["曹丕", "山陽公的安置，交由有司辦理。"], ["侍從阿福", "臣領命。"]], [["魏軍將士", "蜀營已撤，傳聞諸葛亮病逝。"], ["司馬懿", "先查明軍情，不可輕進。"], ["魏軍將士", "末將這便去傳令。"]], [["張飛", "大哥，從今往後咱們一道走！"], ["關羽", "既有此約，便當彼此扶持。"], ["劉備", "先召集鄉勇，救助受亂事所苦之人。"]], [["張飛", "那呂布終於退了！"], ["關羽", "三弟莫追，先與兄長會合。"], ["劉備", "今日三人合力，方能全身而退。"]], [["關羽", "終於可以與兄長相聚。"], ["劉備", "二弟一路辛苦。"], ["張飛", "回來便好，往後可別再走散了！"]], [["諸葛亮", "將軍三次來訪，亮願出山。"], ["劉備", "有先生相助，備如魚得水。"], ["張飛", "既然大哥如此看重先生，俺便聽先生安排。"]], [["趙雲", "幼主與甘夫人已脫離危地。"], ["劉備", "子龍辛苦，先安置眾人。"], ["軍士阿順", "我去尋找其他失散的隊伍。"]], [["魯肅", "曹軍已退，江上總算稍安。"], ["諸葛亮", "聯軍今日得勝，往後仍須商議荊州之事。"], ["劉備", "先安頓將士與百姓吧。"]], [["劉璋", "我願開城，免再傷百姓。"], ["劉備", "傳令各軍，不得擾民。"], ["軍士阿順", "城門已開，我去傳令。"]], [["蜀軍將士", "荊州已失，退路也被截斷。"], ["關羽", "事至如此，仍須尋找出路。"], ["史官", "關羽終被吳軍擒殺，蜀漢失去了荊州的重要據點。"]], [["劉備", "幼主與國事，便託付先生了。"], ["諸葛亮", "臣必竭力輔佐。"], ["劉禪", "往後還請丞相教導。"]], [["孟獲", "我願與丞相商議地方安定之事。"], ["諸葛亮", "南中安定，方能使百姓休養。"], ["地方使者阿木", "我會將消息帶回各部。"]], [["馬謖", "街亭失守，是我未能遵令。"], ["諸葛亮", "全軍須撤，軍法之事亦不能不處理。"], ["姜維", "我去協助各部撤回。"]], [["姜維", "丞相病勢日重，軍中如何安排？"], ["諸葛亮", "務必顧全將士，依部署撤軍。"], ["史官", "諸葛亮病逝五丈原，蜀軍隨後撤回。"]], [["孫堅", "各部清點人馬，救治傷者。"], ["朱儁", "此次平亂尚有諸多善後之事。"], ["軍士阿海", "我去安置受傷的鄉民。"]], [["黃蓋", "洛陽城中多處已遭焚毀。"], ["孫堅", "先收拾殘局，不可擾民。"], ["軍士阿海", "我去尋找城中倖存的人。"]], [["周瑜", "江東已有立足之地。"], ["孫策", "接下來須安撫地方，整頓兵馬。"], ["軍士阿海", "各部正在等候命令。"]], [["張昭", "請主公主持政務，安定人心。"], ["周瑜", "軍中之事，我願協助。"], ["孫權", "有諸位相助，我定當守住兄長基業。"]], [["黃蓋", "火勢已起，曹軍退走。"], ["周瑜", "各船依令行動，不可亂了陣形。"], ["魯肅", "我去與劉備軍聯絡。"]], [["陸遜", "荊州各地已陸續歸附。"], ["呂蒙", "約束士卒，勿取百姓財物。"], ["軍士阿海", "遵命，我去傳達軍令。"]], [["陸遜", "蜀軍已退，勿輕率深入。"], ["軍士阿海", "各營正在清點人馬。"], ["陸遜", "守住江東要地，才是當務之急。"]], [["陸遜", "今日大典已畢，邊境仍須防守。"], ["孫權", "魏蜀之間的局勢，仍要仔細權衡。"], ["侍從阿福", "臣這便傳達詔令。"]]];
const mainHeroes=new Set(['曹操','曹丕','曹叡','司馬懿','張郃','許攸','程昱','劉備','關羽','張飛','趙雲','諸葛亮','馬謖','劉禪','姜維','甘夫人','劉璋','孫堅','孫策','孫權','周瑜','魯肅','黃蓋','呂蒙','陸遜','孫尚香','張昭','劉繇','張角','董卓','呂布','袁紹','漢獻帝','孟獲','朱儁']);
const sceneIndex=(f,i)=>(f===0?0:f===1?8:20)+i;
let sceneNoticeTimer;
function sceneNotice(t){let el=document.getElementById('sceneNotice');if(!el){el=document.createElement('div');el.id='sceneNotice';document.body.append(el)}el.textContent=t;clearTimeout(sceneNoticeTimer);sceneNoticeTimer=setTimeout(()=>el.textContent='',3200)}
const sceneFigure=figure;figure=function(n,x,y,h,f,flip=false){let minor=n!==s.name&&n!=='史官'&&!mainHeroes.has(n);sceneFigure(minor?'路人':n,x,y,h,minor?3:f,flip);if(minor){g.save();g.translate(x,y);g.scale(h/180,h/180);g.fillStyle='#151515';g.fillRect(-23,-136,46,13);g.restore()}};
const sceneStory=story;story=function(f,i){sceneStory(f,i);sceneNotice('進入史冊・'+D[f][i][1])};
storyPage=function(f,i,k){let d=D[f][i],idx=sceneIndex(f,i),e=exchanges[idx],r=playerExchanges[idx],title=d[0]+'年・'+d[1];let seq=[['史官',d[0]+'年。'+extraContext[idx]],[e[0],e[1]],[e[2],e[3]],[s.name,r[0]],[e[2],r[1]],[e[0], '原來如此。此事還須仔細斟酌。'],['史官',d[4]]];if(k===3){dialog(s.name,'我望向正在交談的眾人。',btn(r[0],`storyPage(${f},${i},4)`)+btn('繼續聆聽',`storyPage(${f},${i},5)`),f,false,title);return}if(k===4){dialog(s.name,r[0],btn('繼續',`sceneAnswer(${f},${i})`),f,false,title);return}if(k===5){begin(f,i);return}if(k===6){begin(f,i);return}dialog(...seq[k],btn('繼續',`storyPage(${f},${i},${k+1})`)+btn('返回','backMap()'),f,false,title)};
function sceneAnswer(f,i){let idx=sceneIndex(f,i);dialog(exchanges[idx][2],playerExchanges[idx][1],btn('繼續',`begin(${f},${i})`),f,false,D[f][i][0]+'年・'+D[f][i][1])}
complete=function(){let {f,i}=battle;battle=null;aftermath(f,i,0)};
function aftermath(f,i,k){let d=D[f][i],idx=sceneIndex(f,i),a=aftermaths[idx],title=d[0]+'年・'+d[1];if(k===a.length){dialog(s.name,'我將眼前的經歷默默記在心中。',btn('結束劇情',`finishScene(${f},${i})`),f,false,title);return}dialog(...a[k],btn('繼續',`aftermath(${f},${i},${k+1})`),f,false,title)}
function finishScene(f,i){let d=D[f][i],idx=sceneIndex(f,i);if(i===s.p[f]&&rec===null){s.p[f]++;s.points+=10;[d[2],d[3],exchanges[idx][0],exchanges[idx][2],...aftermaths[idx].map(a=>a[0])].filter(n=>mainHeroes.has(n)).forEach(n=>{if(!s.unlocked.includes(n))s.unlocked.push(n)});save()}if(!s.ended&&s.p.every((v,j)=>v===D[j].length)){s.ended=true;save();flash(ending);return}backMap();sceneNotice('已記入史冊・'+d[1])}

const learningRows=[["東漢末年外戚與宦官爭權", "政治失序削弱朝廷治理", "黃巾起事反映民生困境", "太平道動員民眾"], ["諸侯聯軍缺乏統一指揮", "各方利益不同使合作困難", "董卓遷都長安", "洛陽與長安皆在北方"], ["漢獻帝遷至許縣", "掌握朝廷名義可增加政治影響力", "此時東漢尚未滅亡", "政治中心轉移不等於改朝換代"], ["曹操與劉備合作攻下邳", "短期共同利益可促成聯盟", "呂布被俘後徐州局勢改變", "城池與水源影響攻守"], ["烏巢是袁軍糧草重地", "補給中斷削弱軍隊持續作戰能力", "官渡勝利有利曹操統一北方", "兵力多不保證勝利"], ["孫劉聯軍抵抗曹操", "長江水域使水戰能力重要", "赤壁阻止曹操迅速統一南方", "火攻受到風向影響"], ["曹丕於220年代漢", "禪讓是政權移轉的形式", "魏建立早於蜀漢與吳", "稱帝不等於統一天下"], ["魏蜀在五丈原相持", "遠征增加糧運負擔", "諸葛亮病逝後蜀軍撤退", "防守可以消耗遠征者資源"], ["劉關張早年共同起兵", "桃園結義是小說情節", "史書與小說用途不同", "不能把虛構誓詞當作史料"], ["三英戰呂布屬演義", "文學可用誇張塑造英雄", "史實中諸侯曾討董", "應比較不同來源判斷可信度"], ["關羽離曹歸劉有史料依據", "過五關斬六將屬小說", "關羽曾斬顏良", "人物忠義是小說的重要主題"], ["隆中對著眼荊州益州", "地理位置影響政治策略", "聯合孫權抵抗曹操", "四川盆地可提供農業與防守基礎"], ["曹軍在當陽長坂追擊劉備", "戰亂造成民眾遷徙", "趙雲保護幼主與甘夫人", "小說可增添戲劇化細節"], ["諸葛亮出使江東", "共同威脅促成孫劉合作", "草船借箭屬演義", "赤壁勝利有利三國鼎立"], ["劉璋邀劉備入蜀後雙方反目", "四川盆地提供農業資源", "成都於214年投降", "山地阻隔影響交通"], ["關羽北攻樊城時荊州遭襲", "後方失守影響補給與退路", "荊州易手削弱蜀方", "長江中游具有交通價值"], ["劉備222年夷陵失利", "戰敗不等於政權立即滅亡", "223年白帝託孤", "諸葛亮輔佐劉禪"], ["南征有助穩定蜀漢南方", "地方合作有利長期治理", "七擒孟獲細節須辨別來源", "西南山地使交通較困難"], ["街亭失守使北伐受挫", "交通要地影響補給", "馬謖違背部署", "空城計屬演義"], ["諸葛亮234年病逝五丈原", "遠征須維持補給", "蜀軍撤退而魏仍存在", "地形與交通影響軍事活動"], ["孫堅參與平定黃巾", "民生困境可引發社會動盪", "東漢末年地方武力增強", "中央控制力下降有利地方勢力崛起"], ["孫堅曾進入洛陽", "聯軍內部利益不同", "董卓遷都長安", "戰亂破壞都市生活"], ["孫策逐步經營江東", "長江提供交通與水運", "地方合作有利政權建立", "江南濕潤氣候適合水稻"], ["孫權接掌孫策基業", "舊部支持有利政權穩定", "張昭周瑜協助孫權", "政權交接需要行政與軍事合作"], ["周瑜黃蓋參與赤壁", "風向影響火勢蔓延", "孫劉合作阻止曹軍南下", "長江水運影響軍事與經濟"], ["呂蒙襲取荊州", "隱蔽行動降低對手警覺", "關羽後方支援被切斷", "荊州位於長江中游"], ["陸遜在夷陵擊敗劉備", "等待敵軍疲憊是戰略選擇", "戰後孫劉關係逐步修復", "山地與河谷限制行軍"], ["孫權229年稱帝", "吳建立晚於魏與蜀漢", "建業位於長江下游", "三國鼎立並非天下統一"]];
const wrongFacts=['東漢以前已完成三國統一','各地地理環境完全相同','所有小說情節都是正史','政治與經濟毫無關係'];
pool=function(f,i){let id=f+'-'+i;if(s.custom[id])return s.custom[id];let r=learningRows[sceneIndex(f,i)],d=D[f][i];let mk=(q,a,w,e)=>({q,a,opts:[a,...w],e});let other=learningRows.filter(v=>v!==r);return [mk('關於'+d[1]+'，哪項敘述正確？',r[0],[other[(i+3)%27][0],other[(i+9)%27][0],other[(i+15)%27][0]],r[0]),mk('從本段事件可理解哪項因果關係？',r[1],['軍隊人數決定所有結果','地方環境不影響決策','任何聯盟都永久不變'],r[1]),mk('哪項是本事件的重要背景或結果？',r[2],[other[(i+5)%27][2],other[(i+11)%27][2],other[(i+17)%27][2]],r[2]),mk('從這段故事延伸，哪個觀念合理？',r[3],['只要年代相近便是同一事件','所有地區的交通條件相同','只憑一段小說即可確認史實'],r[3]),mk('若要查證本段故事，最合適的做法？','比較史書與其他可靠資料',['只看遊戲角色台詞','以小說情節直接代替史料','只採用自己喜歡的說法'],'史料須交叉查證，遊戲對話是改編。'),mk('哪一組敘述最符合本段的歷史與社會背景？',r[0]+'；'+r[1],[r[0]+'；所有政權皆已統一',r[2]+'；地理完全不影響人類活動','小說等同史書；戰爭沒有社會影響'],r[0]+'；'+r[1])];};
const prevStoryPage=storyPage;storyPage=function(f,i,k){if(k!==5&&k!==6){prevStoryPage(f,i,k);return}learningScene(f,i,0)};
sceneAnswer=function(f,i){dialog(exchanges[sceneIndex(f,i)][2],playerExchanges[sceneIndex(f,i)][1],btn('繼續',`learningScene(${f},${i},0)`),f,false,D[f][i][1])};
function learningScene(f,i,k){let r=learningRows[sceneIndex(f,i)],d=D[f][i],a=[[d[2],r[0]+'。'],[s.name,'這件事背後還有什麼值得留意的地方？'],[d[2],r[1]+'。'],['史官',r[2]+'。'+r[3]+'。']];if(k>=a.length){begin(f,i);return}dialog(...a[k],btn('繼續',`learningScene(${f},${i},${k+1})`),f,false,d[1])}
let rainUntil=0,nextWeather=Date.now()+90000;function worldOverlay(hour,f,t){let now=Date.now();if(now>nextWeather){nextWeather=now+90000+Math.random()*120000;if(Math.random()<[.08,.16,.22][f])rainUntil=now+12000+Math.random()*10000;}let rain=now<rainUntil;g.save();if(rain){g.strokeStyle='rgba(185,215,240,.45)';g.lineWidth=1;g.beginPath();for(let i=0;i<90;i++){let a=(i*137+t*180)%W,b=(i*83+t*540)%V;g.moveTo(a,b);g.lineTo(a-7,b+19)}g.stroke()}clockBox.hidden=mode!=='map'||!P.hidden;clockLabel.textContent=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0')+' ・ '+(rain?'小雨':hour<5||hour>=19?'夜晚':hour<7?'清晨':hour>=17?'黃昏':'白晝');if(!clockDragging)clockRange.value=Math.floor(hour*60);g.restore()}
const landmarkLabels=[];
// 實體地標：優先選擇空曠土地，避免與建築及事件重疊。
for(let f=0;f<3;f++)for(let j=0;j<D[f].length;j++)storyPos(f,j);
function landmarkSite(f,seed){let best=null,score=-Infinity;for(let a=-310;a<=310;a+=8)for(let b=-310;b<=310;b+=8){if(!walk(a,b)||!walk(a+12,b)||!walk(a-12,b)||!walk(a,b+12)||!walk(a,b-12))continue;if(f>=0&&(!land(f,a,b)||!land(f,a+10,b)||!land(f,a-10,b)))continue;if(f<0&&!(new Set([owner(a-12,b),owner(a+12,b),owner(a,b-12),owner(a,b+12)])).has(0))continue;if(f<0&&owner(a-12,b)===owner(a+12,b)&&owner(a,b-12)===owner(a,b+12))continue;let gap=Math.min(100,...[...posCache.values()].map(p=>Math.hypot(a-p.a,b-p.b)),...landmarkLabels.map(p=>Math.hypot(a-p[1],b-p[2])));if(gap<32)continue;let v=gap+18*Math.sin(a*.021+b*.013+seed*2.4);if(v>score){score=v;best=[a,b]}}return best}
function beam(q,a,b,r,col){let A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),m=cyl(q,...A.clone().add(B).multiplyScalar(.5).toArray(),r,d.length(),col);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
function ship(q){let hull=mesh(q,new THREE.CylinderGeometry(1,1,1,6),0x75462f,0,3,0);hull.scale.set(15,6,6);hull.rotation.y=Math.PI/2;box3(q,0,7,0,24,2,10,0xc49a60);for(let x of [-8,8]){box3(q,x,10,0,7,5,8,0xa36d42);roof(q,x,15,0,9,10,0x984e40)}for(let x of [-4,5]){cyl(q,x,17,0,.5,22,0x674b32);let sail=box3(q,x+3,20,0,7,13,.5,0xf2dfb6);sail.rotation.y=.2;for(let y of [15,19,23])box3(q,x+3,y,.4,7,.25,.3,0xb78c60)}for(let z of [-5,5])for(let x=-10;x<=10;x+=4)beam(q,[x,7,z],[x-3,2,z*1.8],.35,0x95683d)}
function landmark(n,f,k){let p=landmarkSite(f,k);if(!p)return;let [a,b]=p,o=owner(a,b),q=group3(regions[o],a-centers[o][0],0,b-centers[o][1]);if(k===2||k===4){let water=ball(q,0,.4,0,1,0x68a8b9,23,.5,14);ship(q);if(k===4){let r=group3(q,18,0,-12);r.scale.setScalar(.65);r.rotation.y=.6;ship(r)}}else if(k===5){for(let i=0;i<5;i++){let x=(i-2)*8;box3(q,x,5,0,7,10,8,0xb1a18a);for(let z of [-4,4])box3(q,x,11,z,3,3,2,0xb1a18a)}for(let x of [-22,22]){box3(q,x,9,0,10,18,12,0xc4b298);roof(q,x,22,0,14,15,0x526d83)}}else if(k===6){for(let i=0;i<3;i++){let r=group3(q,(i-1)*10,0,0);cyl(r,0,2,0,5,4,0xb6a187);cyl(r,0,7,0,4,7,0x987044);ball(r,0,11,0,5,0xb9894d,1,.5,1);for(let x of [-4,4])beam(r,[x,7,0],[x,12,0],.5,0x77502d)}}else{cyl(q,0,1,0,8,2,0xc4b092);cyl(q,0,3,0,6,2,0xe1d0a8);if(k===1){for(let j=-4;j<=4;j++){let m=ball(q,j*2,15-Math.abs(j)*.7,0,3,0xf6eed8,.55,2.2,.22);m.rotation.z=-j*.19;beam(q,[0,7,0],[j*2,15-Math.abs(j)*.7,0],.18,0xb4a38b)}cyl(q,0,6,0,.7,8,0x795333)}else if(k===3){cyl(q,0,13,0,.65,22,0x795334);let blade=ball(q,2,25,0,1,0xc6d6d9,4,7,.5);blade.rotation.z=-.35;ball(q,0,22,0,1,0xc5a04b,2,1,1)}else{cyl(q,0,7,0,.8,7,0x473d35);box3(q,0,11,0,7,1.2,1.4,0xd2ac55);box3(q,0,20,0,2.8,17,.8,0xc6d5df);let tip=mesh(q,new THREE.ConeGeometry(1.4,4,4),0xd6e0e6,0,30,0);tip.scale.z=.35}}landmarkLabels.push([n,a,b,o,k]);blocks.push([a,b,k===2||k===4?17:8,k===2||k===4?10:8])}
[['青釭劍（演義）',0,0],['諸葛亮羽扇（形象）',1,1],['江東樓船（復原示意）',2,2],['青龍偃月刀（演義）',1,3],['赤壁戰船（示意）',-1,4],['北方城牆（景觀）',0,5],['江東糧倉（景觀）',2,6]].forEach(v=>landmark(...v));

let clockBase=8,clockEpoch=performance.now(),clockDragging=false;
function worldHour(){return (clockBase+(clockDragging?0:(performance.now()-clockEpoch)*24/300000))%24}
const clockBox=document.createElement('div');clockBox.id='worldClock';clockBox.hidden=true;clockBox.innerHTML='<div id="clockLabel"></div><input id="clockRange" aria-label="調整遊戲時間" type="range" min="0" max="1439" step="1" value="480"><div class="clockTicks"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>';document.body.append(clockBox);const clockRange=document.getElementById('clockRange'),clockLabel=document.getElementById('clockLabel');
function setClock(){clockBase=Number(clockRange.value)/60;clockEpoch=performance.now()}
clockRange.addEventListener('pointerdown',()=>{clockDragging=true;setClock()});clockRange.addEventListener('input',setClock);function releaseClock(){if(clockDragging){setClock();clockDragging=false;clockRange.blur()}}window.addEventListener('pointerup',releaseClock);window.addEventListener('pointercancel',releaseClock);window.addEventListener('blur',releaseClock);clockRange.addEventListener('change',()=>{setClock();clockDragging=false});clockRange.addEventListener('keydown',e=>e.stopPropagation());clockRange.addEventListener('keyup',e=>e.stopPropagation());
const clockStyle=document.createElement('style');clockStyle.textContent='#worldClock{position:fixed;z-index:4;top:12px;left:50%;transform:translateX(-50%);width:min(290px,38vw);padding:8px 12px;background:#172337e8;color:#fff;border:1px solid #d9c69d;border-radius:9px;text-align:center;font-size:13px}#worldClock[hidden]{display:none}#clockRange{display:block;width:100%;margin:5px 0;padding:0;accent-color:#e7bd70;cursor:ew-resize}.clockTicks{display:flex;justify-content:space-between;font-size:10px;color:#e5d8bd}';document.head.append(clockStyle);

const roaming=new Map(),relicModels=new Map();
function roam(f,n,a,b,t){let id=f+':'+n,w=roaming.get(id);if(!w){w={a,b,tx:a,tz:b,last:t,dir:0,next:0,moving:false};roaming.set(id,w)}let dt=Math.min(.05,Math.max(0,t-w.last));w.last=t;let d=Math.hypot(w.tx-w.a,w.tz-w.b);if(d<1&&t>w.next){for(let i=0;i<30;i++){let u=w.a+(Math.random()-.5)*65,v=w.b+(Math.random()-.5)*65;if(land(f,u,v)&&walk(u,v)){w.tx=u;w.tz=v;break}}w.next=t+1+Math.random()*3}let dx=w.tx-w.a,dz=w.tz-w.b;d=Math.hypot(dx,dz);w.moving=false;if(d>1){let u=w.a+dx/d*dt*7,v=w.b+dz/d*dt*7;if(land(f,u,v)&&walk(u,v)){w.a=u;w.b=v;w.dir=Math.atan2(dx,dz);w.moving=true}else{w.tx=w.a;w.tz=w.b;w.next=t+.3}}return w}
function animateWalker(q,w,h,t){q.position.y=h+(w.moving?Math.abs(Math.sin(t*9))*.45:0);q.rotation.y=w.dir;q.children.forEach((m,k)=>{if(k>=3&&k<=6)m.rotation.x=w.moving?(k%2?1:-1)*Math.sin(t*9)*.32:0})}
function relic(id,i){if(relicModels.has(id))return relicModels.get(id);let q=group3(dynamic);let gold=0xc9a35b,bronze=0x73917c,wood=0x997044;switch(i){case 0:for(let k=-3;k<=3;k++)box3(q,k*1.15,3,0,1,6,.65,wood);for(let y of [1,5])box3(q,0,y,.5,8,.3,.3,0x59422d);break;case 1:for(let k=0;k<3;k++){let m=mesh(q,new THREE.TorusGeometry(2.4,.65,4,16),gold,k*1.7-2,3+k*.5,0);m.rotation.y=k*.3}break;case 2:ball(q,0,2.5,0,3,0xb47850,1,1.2,1);cyl(q,0,5,0,1.5,2,0xb47850);cyl(q,0,6,0,2,.6,0xd39b6a);break;case 3:box3(q,0,1.5,0,5,3,5,bronze);ball(q,0,4,0,1.8,gold);break;case 4:for(let k=-1;k<=1;k++){cyl(q,k*2,3,0,.25,6,wood);cyl(q,k*2,6.5,0,0,2,bronze,1)}break;case 5:cyl(q,0,2,0,3,3,0x833b32);cyl(q,0,4,0,3.2,.6,gold);break;case 6:cyl(q,0,3,0,3,1,0xa68a72).rotation.x=Math.PI/2;break;case 7:cyl(q,0,4,0,3,.7,bronze).rotation.x=Math.PI/2;ball(q,0,4,.5,2.5,gold,1,1,.15);break;case 8:box3(q,0,1,0,6,2,4,0x45454a);box3(q,0,2.1,0,4,.3,2,0x222229);break;case 9:cyl(q,0,4,0,.25,8,wood);box3(q,2,6,0,4,3,.25,0xa64c40);break}if(i>=10)extraModel(q,i);q.scale.setScalar(1.4);relicModels.set(id,q);return q}


const relicInfo=['紙張普及之前，竹簡是重要的書寫材料。人們將竹片削平、書寫，再以繩編連成冊，用來記錄政令與典籍。','漢末至三國使用銅錢等交換媒介，但戰亂也可能造成貨幣流通困難。不同政權的貨幣制度並不完全相同。','陶器可用於盛裝食物、飲水及烹煮。器物形制與出土環境能幫助研究者理解古人的生活。','印章用來表明身分或權限，官印也能證明官職。印文是研究古代制度的重要線索。','箭鏃是箭的尖端，常見金屬製品。其形狀與材料可反映製造技術及武器用途。','漆器以天然漆塗覆器物表面，可保護胎體並增加裝飾性，製作需要多道工序。','瓦當位於屋簷筒瓦的前端，可保護屋簷並裝飾建築，其紋樣也是考古研究的線索。','古代銅鏡以磨光的金屬表面反射光線，背面常有紋飾或銘文。','硯台用於研墨，配合毛筆書寫。它反映古代書寫工具與文化生活。','軍旗用於辨識隊伍、傳達號令與凝聚士氣。此處模型是示意，並非特定軍旗的復原。'];
const landmarkInfo=['《三國演義》中曹操的寶劍之一，小說描寫趙雲於長坂坡取得此劍；並非已確認的出土實物。','羽扇是後世諸葛亮形象的代表之一，不能據此認定他實際使用的扇子形制。','樓船是具有較高船上構造的船隻，反映水運與水戰的重要性；此模型並非考古復原。','《三國演義》中關羽的代表兵器，小說形象不能直接視為漢末武器的史實。','赤壁之戰涉及長江水域、船隻與火攻。此處為戰船景觀示意，不是原址復原。','城牆具有防禦及管控出入的功能，此模型為一般古代城防示意。','糧倉用來儲存糧食，供應軍隊與民眾。糧草運輸及保存會影響軍事行動。'];
function inspectRelic(f,i){target=null;Object.keys(keys).forEach(k=>keys[k]=false);panel('<div class="dialogue"><h3>'+esc(objects[i])+'</h3><p>'+esc(relicInfo[i])+'</p><div class="choices">'+btn('收藏（+2點）',`takeRelic(${f},${i})`)+btn('離開','closeP()')+'</div></div>')}
function takeRelic(f,i){let id=f+'-'+i;if(!hasRelic(i)){s.col.push(id);s.points+=2;save();hud()}closeP()}
function inspectLandmark(n,k){target=null;panel('<div class="dialogue"><h3>'+esc(n)+'</h3><p>'+esc(landmarkInfo[k])+'</p><div class="choices">'+btn('離開','closeP()')+'</div></div>')}


const extraRelics=[["毛筆", "以獸毛製成筆尖，配合墨書寫。"], ["紙張", "東漢蔡倫改進造紙技術，紙逐漸成為重要書寫材料。"], ["木牘", "木片可用來記錄文書、名籍與帳目。"], ["鐵劍", "鐵製兵器反映冶鐵與鍛造技術的發展。"], ["長矛", "長柄兵器可用於步兵與騎兵作戰。"], ["盾牌", "盾牌用於防護，材質與形制因時代而異。"], ["弩", "弩利用機械構造固定弓弦，便於瞄準。"], ["陶燈", "以油脂和燈芯照明，反映古代日常生活。"], ["陶甑", "帶孔的蒸食器具，利用水蒸氣加熱食物。"], ["木梳", "梳理頭髮的生活用品，也可反映工藝。"], ["陶俑", "墓葬中的陶製人像可提供服飾與生活線索。"], ["銅鈴", "可用於裝飾、儀式或傳遞聲響。"], ["秤砣", "配合衡器測量重量，與交易及度量衡有關。"], ["鐵犁", "農具可改善耕作效率，農業是古代經濟基礎。"], ["紡輪", "協助將纖維捻成線，是紡織技術的工具。"], ["漆盤", "天然漆可保護木胎，亦具裝飾用途。"], ["陶罐", "用於儲存糧食或液體，器形因用途而異。"], ["木桶", "用於盛裝與搬運物資，此模型為生活器具示意。"], ["陶井模型", "墓葬中的井模型可反映取水設施與生活。"], ["銅帶鉤", "用於扣繫衣帶，也可作為身分與工藝的線索。"]], facts=[["長江水運", "長江連接中國內陸與東部，水運有助於大量物資運輸。"], ["四川盆地", "四川盆地四周多山，盆地內有適合農業的平原。"], ["季風降雨", "東亞夏季季風常帶來水氣，降雨仍受地形與季節影響。"], ["屯田", "曹操推行屯田，以組織農業生產供應軍糧。"], ["史料辨別", "小說中的人物與事件須與史書等資料互相核對。"], ["火與風", "風會影響火勢蔓延方向，火攻也受濕度等條件影響。"], ["糧食保存", "乾燥與通風有助於降低糧食受潮發霉的風險。"], ["地形與交通", "山地使陸路交通較困難，河谷常成為交通通道。"], ["三國鼎立", "魏於220年建立，蜀漢221年建立，孫權229年稱帝。"], ["赤壁之戰", "208年孫劉聯軍擊敗曹操軍，影響其後政權分立。"], ["度量衡", "統一計量標準有助於交易與行政管理。"], ["金屬反光", "磨光金屬表面能反射光線，古代銅鏡利用這種性質。"]];objects.push(...extraRelics.map(v=>v[0]));relicInfo.push(...extraRelics.map(v=>v[1]));
function hasRelic(i){return s.col.some(id=>Number(id.split('-')[1])===i)}
function safeRelic(f,a,b,i){return walk(a,b)&&[[12,0],[-12,0],[0,12],[0,-12]].every(([u,v])=>insideCoast(a+u,b+v))&&land(f,a,b)&&((i===9||i===4||i===13||i===14||i===16)||new Set([[18,0],[-18,0],[0,18],[0,-18]].map(([u,v])=>owner(a+u,b+v))).size>1)&&![...posCache.values()].some(p=>Math.hypot(a-p.a,b-p.b)<14)}
function randomRelicSite(f,i){for(let k=0;k<4000;k++){let a=(Math.random()-.5)*780,b=(Math.random()-.5)*700;if(safeRelic(f,a,b,i))return [a,b]}return null}
function chooseRelic(f){s.relicActive??={};let i=s.relicActive[f];if(Number.isInteger(i)&&!hasRelic(i))return i;let pool=objects.map((_,i)=>i).filter(i=>!hasRelic(i)&&!Object.entries(s.relicActive).some(([k,v])=>+k!==f&&v===i));if(!pool.length)return;return s.relicActive[f]=pool[Math.floor(Math.random()*pool.length)]}
function extraModel(q,i){let wood=0x916b42,metal=0x84948e,clay=0xb77b50;switch(i){case 10: cyl(q,0,4,0,.35,7,wood);cyl(q,0,8,0,0,2,0x40332a,.6);break;case 11:case 12:box3(q,0,3,0,5,6,.5,i===11?0xe8d6ad:wood);for(let j=1;j<5;j++)box3(q,0,j,.3,3,.15,.1,0x655344);break;case 13:case 14:cyl(q,0,3,0,.35,6,wood);box3(q,0,7,0,i===13?1.5:.7,5,.5,metal);break;case 15:ball(q,0,4,0,3,wood,1,1.2,.25);ball(q,0,4,.8,1,metal);break;case 16:box3(q,0,3,0,1,1,7,wood);beam(q,[-4,3,1],[0,3,-1],.25,metal);beam(q,[4,3,1],[0,3,-1],.25,metal);break;case 17:cyl(q,0,1,0,3,1,clay);ball(q,0,2,0,1,0xffb34b);break;case 18:case 26:case 27:ball(q,0,3,0,3,i===27?wood:clay,1,1.2,1);cyl(q,0,6,0,2,.6,wood);break;case 19:box3(q,0,5,0,6,1,.5,wood);for(let j=-5;j<=5;j++)box3(q,j*.5,3,0,.25,3,.4,wood);break;case 20:ball(q,0,6,0,1.3,clay);cyl(q,0,2.5,0,2,5,clay,1);break;case 21:case 22:cyl(q,0,2,0,2,4,metal,3);ball(q,0,4,0,.7,metal);break;case 23:beam(q,[-3,1,0],[3,7,0],.4,wood);box3(q,-2,1,0,4,1,3,metal);break;case 24:cyl(q,0,3,0,2,.7,clay);cyl(q,0,4,0,.3,7,wood);break;case 25:cyl(q,0,1,0,4,.6,0x86392c);break;case 28:cyl(q,0,1,0,3,2,clay);for(let a of [-2,2])cyl(q,a,4,0,.3,6,wood);box3(q,0,7,0,6,.5,2,wood);break;case 29:beam(q,[-2,1,0],[2,5,0],.5,metal);ball(q,2,5,0,.8,metal);break;}}
function relicAlbum(){return '<h2>歷史物件圖鑑 '+objects.filter((_,i)=>hasRelic(i)).length+'/'+objects.length+'</h2><div class="heroGrid">'+objects.map((n,i)=>'<div class="heroCard '+(hasRelic(i)?'':'lockedHero')+'"><span style="font-size:28px">'+(hasRelic(i)?'◇':'🔒')+'</span><b>'+ (hasRelic(i)?esc(n):'未發現')+'</b>'+(hasRelic(i)?'<small>'+esc(relicInfo[i])+'</small>':'')+'</div>').join('')+'</div>'}
function knowledgeAlbum(){return '<h2>小知識圖鑑 '+(s.knowledge||[]).length+'/'+facts.length+'</h2>'+facts.map(([n,d],i)=>'<div class="entry"><b>'+((s.knowledge||[]).includes(i)?esc(n):'🔒 未解鎖')+'</b>'+((s.knowledge||[]).includes(i)?'<p>'+esc(d)+'</p>':'')+'</div>').join('')}
function talkWalker(f,k){let n=['村民','商販','旅人','農夫','巡邏軍士'][k];let unseen=facts.map((_,i)=>i).filter(i=>!(s.knowledge||[]).includes(i));if(unseen.length&&Math.random()<.45){let i=unseen[Math.floor(Math.random()*unseen.length)];(s.knowledge??=[]).push(i);save();dialog(n,facts[i][1]+'（已記入小知識圖鑑）',btn('離開','closeP()'),f)}else dialog(n,['近來往來的旅人多了。','沿路可留意散落的古物。','各地風土很不相同。','今日還得照料田地。','路上請多留心。'][k],btn('離開','closeP()'),f)}

// 擴大既有住宅的碰撞區，保持生成座標與數量不變。
for(const b of blocks){if(b[2]>=8.5&&b[2]<=11.5&&b[3]>=8&&b[3]<=10){b[2]=(b[2]-2)*1.18+2;b[3]=(b[3]-2)*1.18+2;}}
const openingNew=newGame;newGame=function(){const cover=P.querySelector('.coverBook');const markup=cover?.innerHTML;openingNew();const spread=P.querySelector('.setupPages');if(!markup||!spread)return;bindingMotion(spread,true,()=>{},markup);};
const originalStart=start;let openingBusy=false;start=function(){if(openingBusy)return;openingBusy=true;const spread=P.querySelector('.setupPages');if(!spread){openingBusy=false;originalStart();return}const layer=document.createElement('div');layer.className='inkPortal';layer.innerHTML='<div class="portalHalo"></div><div class="portalCore"></div>'+Array.from({length:36},(_,i)=>`<i style="--a:${i*137.5}deg;--r:${80+i%7*35}px;--delay:${i%6*35}ms"></i>`).join('');document.body.append(layer);const leaf=document.createElement('div');leaf.className='openingCover finalLeaf';leaf.innerHTML='<div class="openingFront">三國入卷</div><div class="openingBack"></div>';spread.append(leaf);leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-180deg)'}],{duration:600,easing:'ease-in-out'});spread.animate([{transform:'scale(1)'},{transform:'scale(.92)',offset:.35},{transform:'scale(.08) rotate(-8deg)',opacity:0}],{duration:1250,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'});setTimeout(()=>{const white=document.createElement('div');white.style.cssText='position:fixed;inset:0;background:#fff;z-index:1001;opacity:0;pointer-events:auto;transition:opacity 300ms ease-in';document.body.append(white);requestAnimationFrame(()=>requestAnimationFrame(()=>white.style.opacity='1'));setTimeout(()=>{leaf.remove();spread.getAnimations().forEach(a=>a.cancel());const previousFlash=flash;flash=fn=>fn();try{originalStart()}finally{flash=previousFlash;openingBusy=false}layer.remove();setTimeout(()=>{white.style.transition='opacity 650ms ease-out';white.style.opacity='0';setTimeout(()=>white.remove(),700)},220)},360)},1250)};
// 分散式景觀：不增加住宅，不改任務規則。
function addScenery(){for(let f=0;f<3;f++){let [a,b]=centers[f],q=regions[f],used=[];for(let j=0;j<D[f].length;j++)storyPos(f,j);let seed=9173+f*431;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let k=0;k<22;k++){let best=null,score=-1;for(let n=0;n<240;n++){let X=(rand()-.5)*850,Z=(rand()-.5)*780;if(!land(f,X,Z)||![[0,0],[12,0],[-12,0],[0,12],[0,-12]].every(([u,v])=>land(f,X+u,Z+v)&&walk(X+u,Z+v))||[...posCache.values()].some(p=>Math.hypot(X-p.a,Z-p.b)<20))continue;let d=Math.min(100,...used.map(p=>Math.hypot(X-p[0],Z-p[1])),...q.children.filter(o=>o.isGroup).map(o=>Math.hypot(X-a-o.position.x,Z-b-o.position.z)));if(d>score){best=[X,Z];score=d}}if(!best||score<14)continue;used.push(best);let r=group3(q,best[0]-a,0,best[1]-b);if(k<5&&f===0){box3(r,0,.55,0,18,.4,12,0xad8957);for(let j=-6;j<=6;j+=3){box3(r,j,.8,0,1.5,.3,11,0x87633e);for(let h=-4;h<=4;h+=2){cyl(r,j,1.5,h,.12,1.5,0x688b38);ball(r,j,2.2,h,.45,0xc8b65e,.5,1.5,.5)}}}else if(k<5&&f===2){ball(r,0,.55,0,1,0x8fc6c0,8,.12,5);for(let j=0;j<7;j++){let t=j*2.4;let u=Math.cos(t)*7,v=Math.sin(t)*4;cyl(r,u,1.5,v,.12,2.5,0x698c46);ball(r,u,2.8,v,.3,0x947344,.6,1.6,.6)}}else if(k<5&&f===1){for(let j=0;j<4;j++){let m=mesh(r,new THREE.IcosahedronGeometry(2+j*.4,0),0x8e9c78,Math.cos(j*2.4)*4,1.3,Math.sin(j*2.4)*4);m.scale.set(1.3,.7,1)}}else{for(let j=0;j<6;j++){let u=(rand()-.5)*10,v=(rand()-.5)*10;for(let l=0;l<3;l++){let m=mesh(r,new THREE.ConeGeometry(.32,1.5,3),0x618c43,u+l*.35,1,v);m.rotation.z=(l-1)*.3}if(j%2===0){cyl(r,u,1.2,v,.08,1.3,0x648b43);ball(r,u,1.9,v,.38,[0xffe1a0,0xe9a9ad,0xe5d9f5][j%3])}}}}}}
addScenery();
// 封面從左頁向右闔上，開書則反向；固定書脊及右側書頁。
const closeBeforeCover=closeP, bookBeforeBinding=book, newBeforeBinding=newGame;
let bindingBusy=false;
function bindingMotion(e,opening,done,markup=null){
 if(bindingBusy||!e)return;bindingBusy=true;
 e.querySelectorAll('.turnLeaf,.turnShadow,.openingCover').forEach(n=>n.remove());
 const left=e.querySelector('aside'),right=e.querySelector('article'),nav=e.querySelector('.bookTabs');
 const leaf=document.createElement('div');leaf.className='bindingLeaf';leaf.inert=true;
 const paper=left.cloneNode(true);paper.className='bindingPaper';paper.removeAttribute('id');paper.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 const cover=document.createElement('div');cover.className='bindingFront';cover.innerHTML=markup||'<span>三國史冊</span><small>山河入卷・群英留名</small>';if(markup)cover.classList.add('motionMenuCover');
 const rect=e.getBoundingClientRect(),dx=innerWidth/2-(rect.left+rect.width*.75);
 const shift=`translateX(${dx}px)`;let slide,turn,ended=false;
 const finish=()=>{if(ended)return;ended=true;slide?.cancel();turn?.cancel();leaf.remove();e.classList.remove('bindingMotion');P.classList.remove('bindingPanel');left.style.visibility='';if(nav)nav.style.visibility='';bindingBusy=false;if(!opening)done();};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
 leaf.append(paper,cover);e.append(leaf);e.classList.add('bindingMotion');P.classList.add('bindingPanel');left.style.visibility='hidden';if(nav)nav.style.visibility='hidden';
 const opts={duration:320,easing:'ease-in-out',fill:'both'};
 const rotate=(from,to)=>leaf.animate([{transform:`rotateY(${from}deg)`},{transform:`rotateY(${to}deg)`}],{duration:680,easing:'ease-in-out',fill:'both'});
 if(opening){leaf.style.transform='rotateY(180deg)';slide=e.animate([{transform:shift},{transform:'translateX(0)'}],opts);slide.onfinish=()=>{turn=rotate(180,0);turn.onfinish=finish;};}
 else{turn=rotate(0,180);turn.onfinish=()=>{slide=e.animate([{transform:'translateX(0)'},{transform:shift}],opts);slide.onfinish=finish;};}
 setTimeout(finish,1500);
}
book=function(t='timeline'){if(bindingBusy)return;const already=!P.hidden&&!!P.querySelector('.bookPages:not(.setupPages)');bookBeforeBinding(t);const e=P.querySelector('.bookPages:not(.setupPages)');if(!already&&e)bindingMotion(e,true,()=>{});};
closeP=function(){if(bindingBusy)return;const e=!P.hidden&&P.querySelector('.bookPages:not(.setupPages)');if(!e){closeBeforeCover();return;}bindingMotion(e,false,closeBeforeCover);};
newGame=function(){if(bindingBusy||openingBusy)return;if(hasSave()&&!confirm('已有遊戲存檔。是否覆蓋原本的存檔並開始新遊戲？（舊進度將在正式開始時才被覆蓋）'))return;newBeforeBinding();};
// Sky artwork only: screen-space sky, independent of map geometry and gameplay.
const skyCanvas=document.createElement('canvas'),skyCtx=skyCanvas.getContext('2d');skyCanvas.width=1280;skyCanvas.height=720;
const skyTexture=new THREE.CanvasTexture(skyCanvas);skyTexture.colorSpace=THREE.SRGBColorSpace;scene.background=skyTexture;
const skyStops=[ [0,'#344c82','#809ac2','#c0c8df'],[4.5,'#485d91','#9e9bc5','#f1b6ac'],[6,'#79b9e0','#f7c4b2','#ffe4ad'],[8,'#69b9e2','#a9dfed','#e3f4df'],[12,'#55afd9','#9edce9','#d8f3e9'],[16,'#72b9df','#b8ddeb','#f9e5c5'],[18,'#777fb8','#f3a5a0','#ffdc98'],[19.5,'#475d95','#9a91b8','#edb3b1'],[21,'#344c82','#809ac2','#c0c8df'],[24,'#344c82','#809ac2','#c0c8df'] ];
let lastSky=-100;
function paintSky(h){if(Math.abs(h-lastSky)<.025)return;lastSky=h;let i=skyStops.findIndex(v=>v[0]>h);if(i<1)i=skyStops.length-1;let a=skyStops[i-1],b=skyStops[i],u=THREE.MathUtils.clamp((h-a[0])/(b[0]-a[0]),0,1);let colors=[1,2,3].map(k=>new THREE.Color(a[k]).lerp(new THREE.Color(b[k]),u));let ctx=skyCtx,w=1280,H=720;let gr=ctx.createLinearGradient(0,0,0,H);colors.forEach((v,j)=>gr.addColorStop([0,.52,1][j],'#'+v.getHexString()));ctx.fillStyle=gr;ctx.fillRect(0,0,w,H);scene.fog.color.copy(colors[1]);let dark=1-THREE.MathUtils.smoothstep(Math.sin((h-6)*Math.PI/12),-.35,.05);ctx.save();ctx.globalAlpha=dark*.8;for(let j=0;j<65;j++){let X=(j*197.31+73)%w,Y=(j*j*17.37+19)%310;ctx.fillStyle='#fff5df';ctx.beginPath();ctx.arc(X,Y,j%7===0?1.8:.85,0,Math.PI*2);ctx.fill()}ctx.restore();let day=h>=5&&h<=19;let p=day?(h-5)/14:((h+5)%24)/10;let X=120+1040*p,Y=290-225*Math.sin(Math.PI*p);let glow=ctx.createRadialGradient(X,Y,12,X,Y,day?115:75);glow.addColorStop(0,day?'rgba(255,238,177,.85)':'rgba(222,235,255,.6)');glow.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=glow;ctx.fillRect(X-120,Y-120,240,240);ctx.fillStyle=day?'#fff2c2':'#f1f4e9';ctx.beginPath();ctx.arc(X,Y,day?29:21,0,Math.PI*2);ctx.fill();for(let j=0;j<7;j++){let cx=(j*213+ h*8)%1500-110,cy=55+(j*79)%205;ctx.save();ctx.globalAlpha=.19+.24*(1-dark);ctx.fillStyle=day?'#fff9ee':'#b6c9e4';ctx.beginPath();ctx.moveTo(cx-75,cy+15);ctx.quadraticCurveTo(cx-65,cy-10,cx-38,cy-8);ctx.quadraticCurveTo(cx-20,cy-40,cx+12,cy-21);ctx.quadraticCurveTo(cx+45,cy-35,cx+62,cy-4);ctx.quadraticCurveTo(cx+105,cy-5,cx+108,cy+15);ctx.closePath();ctx.fill();ctx.restore()}skyTexture.needsUpdate=true;}

const homeCheckpoint=checkpoint;
home=function(){if(bindingBusy||openingBusy)return;homeCheckpoint();mode='menu';H.hidden=T.hidden=true;P.classList.remove('bindingPanel','closingPanel');panel('<div class="coverBook"><div class="seal">漢末</div><h1>三國入卷</h1><p>魏・蜀・吳</p><small>一卷史書，三方天下</small><div class="menuActions">'+btn('翻開史書','newGame()')+(hasSave()?btn('繼續遊玩','enter()'):'')+'</div></div>');};

// Responsive book motion and in-page save confirmation.
const menuMarkup=()=>'<div class="seal">漢末</div><h1>三國入卷</h1><p>魏・蜀・吳</p><small>一卷史書，三方天下</small><div class="menuActions">'+btn('翻開史書','newGame()')+(hasSave()?btn('繼續遊玩','enter()'):'')+'</div>';
function askNew(){if(confirm('已有遊戲存檔。是否覆蓋原本的存檔並開始新遊戲？（舊進度將在正式開始時才被覆蓋）'))openNewBook();}
function openNewBook(){if(bindingBusy||openingBusy)return;const markup=menuMarkup();setupDraft={name:'',role:'student',look:'0'};setupBook('basic');bindingMotion(P.querySelector('.setupPages'),true,()=>{},markup);}
newGame=function(){if(bindingBusy||openingBusy)return;if(hasSave())askNew();else openNewBook()};
const responsiveHome=home;home=function(){if(bindingBusy||openingBusy)return;const spread=P.querySelector('.setupPages');if(spread&&!P.hidden){bindingMotion(spread,false,responsiveHome,menuMarkup());return}responsiveHome()};
// Draw the speaker in the actual space above the dialogue box.
drawDialogue=function(){const d=dialogueState;if(!d)return;if(d.map)drawMap();else backdrop(d.f,0,d.court);const me=d.n===s.name;const bottom=Math.max(0,Math.min(V,P.getBoundingClientRect().top));const h=Math.min(bottom*1.1,W*.72,650);g.save();g.beginPath();g.rect(0,0,W,bottom);g.clip();figure(d.n,W*(me?.25:.75),bottom+h*.38,h,d.f,me);g.restore()};


// ============================================================
// 三國入卷：場景背景整合（與主程式同層的 backgrounds/ 資料夾）
// 不接管 3D 大地圖；僅在既有劇情對話與橫向戰鬥畫面繪製背景。
// 加載失敗時退回原始繪製，避免素材遺失而中斷遊戲。
// ============================================================
const BG_BASE = 'backgrounds/';
const BG_PATHS = Object.freeze({
  story_camp:      BG_BASE + 'story/shu/bg_story_shu_camp.png',
  story_palace:    BG_BASE + 'story/common/bg_story_palace.png',
  story_strategy:  BG_BASE + 'story/common/bg_story_strategy_room.png',
  story_pass:      BG_BASE + 'story/common/bg_story_mountain_pass.png',
  battle_wei:      BG_BASE + 'battle/wei/bg_battle_city_wei.png',
  battle_shu:      BG_BASE + 'battle/shu/bg_battle_city_shu.png',
  battle_wu:       BG_BASE + 'battle/wu/bg_battle_city_wu.png',
  battle_grass:    BG_BASE + 'battle/common/bg_battle_grassland.png',
  battle_river:    BG_BASE + 'battle/common/bg_battle_river_walkway.png',
  battle_bamboo:   BG_BASE + 'battle/common/bg_battle_bamboo.png'
});
const BG_CACHE = Object.create(null);
for (const [key,src] of Object.entries(BG_PATHS)) {
  const img = new Image();
  BG_CACHE[key] = {img, status:'loading'};
  img.onload=()=>{BG_CACHE[key].status='ready'};
  img.onerror=()=>{BG_CACHE[key].status='missing';console.warn('背景無法載入：'+src)};
  img.src=src;
}
// 使用明確的歷史事件選擇場景，未列出的關卡以所屬陣營城池為主。
function bgStoryKey(d){
  if(d.court) return 'story_palace';
  const context=String(d.title||'')+' '+String(d.text||'');
  if(/稱帝|建立|登基|禪讓|主公府|宮殿|獻帝/.test(context)) return 'story_palace';
  if(/三顧|茅廬|託孤|謀略|軍議|計策|謀士|諸葛|司馬|許攸/.test(context)) return 'story_strategy';
  if(/長坂|街亭|五丈原|險|山|北伐|南征|過五關/.test(context)) return 'story_pass';
  return 'story_camp';
}
function bgBattleKey(b){
  const event=(D[b.f]&&D[b.f][b.i])?D[b.f][b.i][1]:'';
  if(/赤壁|渡江|夷陵|荊州/.test(event))return 'battle_river';
  if(/南征|三顧|白衣/.test(event))return 'battle_bamboo';
  if(/黃巾|諸侯|討董|三英|五丈原/.test(event))return 'battle_grass';
  return ['battle_wei','battle_shu','battle_wu'][b.f]||'battle_grass';
}
function bgCover(img){
  // cover 保持圖片原始比例，隨視窗長寬自適應。
  const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
  const k=Math.max(W/iw,V/ih),dw=iw*k,dh=ih*k;
  g.drawImage(img,(W-dw)/2,(V-dh)/2,dw,dh);
}
function bgScroll(img,pos){
  // 以圖片高度適配視窗、水平重複繪製，不拉伸變形。
  const iw=img.naturalWidth||img.width, ih=img.naturalHeight||img.height;
  const dw=iw*(V/ih); if(!(dw>0))return;
  const centerOffset=(dw-W)/2;
  const movement=Math.max(0,Number(pos)||0); // 背景和站位使用同一鏡頭位移量
  const shifted=((centerOffset+movement)%dw+dw)%dw;
  for(let x=-shifted;x<W;x+=dw){
    g.drawImage(img,Math.floor(x),0,Math.ceil(dw)+1,V);
  }
}
const bgOriginalBackdrop=backdrop;
backdrop=function(f,offset=0,court=false){
  // 邏輯維持原狀；依畫面狀態從獨立素材庫讀取。
  const key=(mode==='battle'&&battle)
    ? bgBattleKey(battle)
    : bgStoryKey(dialogueState||{court,title:'',text:''});
  const entry=BG_CACHE[key];
  if(entry&&entry.status==='ready'){
    g.save();
    try{
      if(mode==='battle')bgScroll(entry.img,offset);
      else bgCover(entry.img);
    }finally{g.restore()}
  }else{
    bgOriginalBackdrop(f,offset,court);
  }
};



// ================================================================
// 2026-12-14 修正：配樂、固定敵人、明顯戰鬥狀態、劇情長度及回饋
// ================================================================

// 音樂檔已由使用者放在 index.html 同層；注意 Windows 可能隱藏副檔名。
// 原版本把檔名錯認成「2_23 AM_しゃろう」，與使用者截圖的「2_23 AM _ しゃろう」不同。
// 先嘗試截圖顯示的完整空格形式，再相容前一版檔名；不要求使用者更名。
const bgmNameVariants = [
  '2_23 AM _ しゃろう',
  '2_23 AM_しゃろう',
  '2_23 AM _しゃろう',
  '2_23 AM_ しゃろう',
  '2_23 AM しゃろう',
  '2_23 AM - しゃろう'
];
const bgmExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.aac', '.flac', '.MP3', '.WAV', '.M4A', ''];
const bgmCandidates = [...new Set(bgmNameVariants.flatMap(name => bgmExtensions.map(ext => name + ext)))];
let bgmPlayer = null;
let bgmSourceIndex = 0;
let bgmLoaded = false;
let bgmMissing = false;
let bgmInit = false;
function musicStatus(message){
  const el=document.getElementById('musicStatus');
  if(el)el.textContent=message||'';
}
function tryNextMusicSource(){
  if(!bgmPlayer)return;
  if(bgmSourceIndex>=bgmCandidates.length){
    bgmMissing=true;
    musicStatus('音樂載入失敗：已嘗試截圖檔名與常見副檔名，請確認檔案格式（MP3、WAV、M4A、OGG 等）。');
    return;
  }
  bgmPlayer.src=bgmCandidates[bgmSourceIndex++];
  bgmPlayer.load();
}
function initMusic(){
  if(bgmInit)return;
  bgmInit=true;
  bgmPlayer=new Audio();
  bgmPlayer.loop=true;
  bgmPlayer.preload='auto';
  bgmPlayer.volume=Math.max(0,Math.min(1,audioSettings.musicVolume/100));
  bgmPlayer.addEventListener('canplay',()=>{
    bgmLoaded=true;
    bgmMissing=false;
    musicStatus('背景音樂已載入');
    if(audioSettings.music)playMusic();
  });
  bgmPlayer.addEventListener('error',()=>{
    if(bgmLoaded)return;
    tryNextMusicSource();
  });
  tryNextMusicSource();
}
function playMusic(){
  initMusic();
  if(!bgmLoaded||!audioSettings.music||audioSettings.musicVolume<=0)return;
  bgmPlayer.volume=Math.max(0,Math.min(1,audioSettings.musicVolume/100));
  if(bgmPlayer.paused){
    const p=bgmPlayer.play();
    if(p&&typeof p.catch==='function')p.catch(()=>musicStatus('點擊畫面後即可播放背景音樂'));
  }
}
const originalAudioSet=audioSet;
audioSet=function(k,v){
  originalAudioSet(k,v);
  if(k==='music'||k==='musicVolume'){
    initMusic();
    bgmPlayer.volume=Math.max(0,Math.min(1,audioSettings.musicVolume/100));
    if(audioSettings.music)playMusic();else bgmPlayer.pause();
  }
};
soundUI=function(){
  initMusic();
  return `<div class="audioSettings">
    <label class="audioLine"><input type="checkbox" ${audioSettings.music?'checked':''} onchange="audioSet('music',this.checked)">背景音樂</label>
    <label class="audioLine audioVolume">音樂音量<input type="range" aria-label="背景音樂音量" min="0" max="100" value="${audioSettings.musicVolume}" oninput="audioSet('musicVolume',+this.value)"></label>
    <label class="audioLine"><input type="checkbox" ${audioSettings.sfx?'checked':''} onchange="audioSet('sfx',this.checked)">遊戲音效</label>
    <label class="audioLine audioVolume">音效音量<input type="range" aria-label="遊戲音效音量" min="0" max="100" value="${audioSettings.sfxVolume}" oninput="audioSet('sfxVolume',+this.value)"></label>
    <p id="musicStatus" role="status">${bgmMissing?'音樂載入失敗：已嘗試截圖檔名與常見副檔名，請確認檔案格式（MP3、WAV、M4A、OGG 等）。':bgmLoaded?'背景音樂已載入':'正在確認背景音樂檔案…'}</p>
  </div>`;
};
// 瀏覽器通常禁止自動發聲，第一個真實操作才播放。
document.addEventListener('pointerdown',()=>{if(audioSettings.music)playMusic()},{passive:true});
document.addEventListener('keydown',()=>{if(audioSettings.music)playMusic()});
initMusic();

// 可變大小的戰鬥資訊：不依賴 canvas 字體，避免高解析度顯示時過小。
const battleStatus=document.createElement('div');
battleStatus.id='battleStatus';
battleStatus.hidden=true;
battleStatus.setAttribute('aria-live','polite');
document.body.appendChild(battleStatus);
function refreshBattleStatus(){
  const visible=mode==='battle'&&!!battle;
  battleStatus.hidden=!visible;
  if(!visible)return;
  const h=Math.max(0,battle.hp);
  const done=battle.n;
  const title=D[battle.f][battle.i][1];
  const type=battle.n===2?'首領':'小兵';
  const markup=`<div class="battleStatusTitle">${esc(title)}</div>
  <div class="battleStatusRow"><span class="battleHearts" aria-label="剩餘生命 ${h} 點">生命 ${'♥'.repeat(h)}${'♡'.repeat(2-h)}</span>
  <span class="battleCount">第 ${Math.min(done+1,3)} / 3 題・${type}</span></div>
  <div class="battleSteps" aria-hidden="true">${[0,1,2].map(i=>`<span class="${i<done?'passed':i===done?'current':''}">${i<done?'✓':i+1}</span>`).join('')}</div>`;
  if(battleStatus.innerHTML!==markup)battleStatus.innerHTML=markup;
}
// 戰鬥專屬的底部答題欄永遠保留固定高度；移動時僅顯示提示，碰到敵人才放入題目。
// 不是讓題目覆蓋人物，而是畫面上方專門留作戰場，下方專門留作答題。
function showBattleTravelPanel(){
  if(mode!=='battle'||!battle)return;
  panel('<div class="battleWaiting" role="status"><strong>沿著戰場前進</strong><span>按 ← → 或 A / D 移動，靠近敵人後，歷史題目會出現在這裡。</span></div>');
}

// 戰鬥的每個角色都有固定的「世界座標」。
// 鏡頭位置 cameraWorld 是唯一會移動背景與整組敵人的值。
// 玩家在畫面前段自己走，超過螢幕 40% 位置才由鏡頭跟隨。
const originalBegin=begin;
begin=function(f,i){
  originalBegin(f,i);
  const b=battle;
  if(!b)return;
  // 使用當下視窗大小決定各關的間距，之後不因更新題目而重設位置。
  const first=Math.max(W*.72,Math.max(74,W*.16)+Math.max(170,W*.38));
  const stride=Math.max(370,W*.78);
  // 從既有存檔讀取真正的同行名單；只建立本次戰鬥的顯示資料，不變更隊伍內容。
  const namesInParty=Array.isArray(s.follow)?[...new Set(s.follow.filter(n=>typeof n==='string'&&n&&n!==s.name))].slice(0,2):[];
  const partyGap=Math.max(34,Math.min(90,Math.min(V*.39,W*.19,260)*.44));
  // 小螢幕也要讓兩位跟隨者在一開始站得下，而不從左側畫面外瞬移出來。
  b.playerWorld=Math.max(74,W*.16,namesInParty.length?52+partyGap*namesInParty.length:0);
  b.party=namesInParty.map((name,index)=>({name,world:b.playerWorld-partyGap*(index+1),walking:false}));
  b.partyReaction=null;
  b.cameraWorld=0;
  b.enemies=[first,first+stride,first+2*stride];
  b.goal=b.enemies[0];
  b.pos=0;
  b.ready=false;
  b.answered=[];
  showBattleTravelPanel();
  refreshBattleStatus();
};
const originalNextQ=nextQ;
nextQ=function(ok){
  const b=battle;
  const keepPlayer=b?.playerWorld;
  const keepCamera=b?.cameraWorld;
  const prior=b?.n;
  originalNextQ(ok);
  if(battle===b && mode==='battle' && b.n!==prior){
    // 隊友、玩家、鏡頭均保留原座標，不因換下一題而重新排列或瞬移。
    b.playerWorld=keepPlayer;
    b.cameraWorld=keepCamera;
    b.pos=keepCamera;
    b.ready=false;
    b.partyReaction=null;
    showBattleTravelPanel();
  }
  refreshBattleStatus();
};
// 同行者陣營僅用於現有程式繪製的衣服顏色；角色名稱和數量直接來自存檔。
const battlePartyFactions=[
  ['曹操','曹丕','曹叡','司馬懿','張郃','許攸','程昱'],
  ['劉備','關羽','張飛','趙雲','諸葛亮','馬謖','劉禪','姜維','甘夫人','劉璋'],
  ['孫堅','孫策','孫權','周瑜','魯肅','黃蓋','呂蒙','陸遜','孫尚香','張昭','劉繇']
];
function battlePartyColor(name,defaultFaction){
  const faction=battlePartyFactions.findIndex(group=>group.includes(name));
  return faction>=0?faction:defaultFaction;
}
// 以同一套繪製方式顯示行走與答題反應，無須為每種同行組合額外寫程式。
function drawBattlePartyMember(b,member,sx,floor,h,index,isPlayer,moving){
  const now=performance.now();
  const reaction=b.partyReaction;
  const age=reaction?now-reaction.started:Infinity;
  let jump=0,lean=0;
  if(age>=0&&age<900){
    const t=age/900;
    if(reaction.correct){
      // 答對：玩家與隊友同步微微跳起、再落回原地。
      jump=-Math.abs(Math.sin(t*Math.PI*2))*Math.min(h*.10,20)*(1-t*.2);
      lean=Math.sin(t*Math.PI*2+index*.25)*.025;
    }else{
      // 答錯：一起搖頭／短暫低頭，腳下世界座標不受影響。
      jump=Math.sin(t*Math.PI)*Math.min(h*.035,7);
      lean=Math.sin(age*.035+index*.3)*.07*(1-t);
    }
  }else if(moving){
    jump=-Math.abs(Math.sin(now*.014+index*.6))*Math.min(h*.023,5);
    lean=Math.sin(now*.009+index)*.015;
  }
  g.save();
  g.translate(sx,floor+jump);
  g.rotate(lean);
  figure(member.name,0,0,h,isPlayer?b.f:battlePartyColor(member.name,b.f));
  g.restore();
  if(!isPlayer){
    // 小型姓名標籤避免兩名不同武將外觀相近時分不清；不占用下方答題區。
    const fs=Math.max(11,Math.min(17,h*.085));
    g.save();g.font=`${fs}px sans-serif`;g.textAlign='center';g.textBaseline='middle';
    const labelWidth=Math.ceil(g.measureText(member.name).width)+16;
    const labelY=Math.max(12,floor-h*.99);
    g.fillStyle='rgba(35,42,43,.75)';g.fillRect(sx-labelWidth/2,labelY-fs*.72,labelWidth,fs*1.45);
    g.fillStyle='#fff9e5';g.fillText(member.name,sx,labelY);g.restore();
  }
}
drawBattle=function(){
  const b=battle;
  if(!b)return;
  // 底部答題欄實際佔據的高度不是覆蓋層：Canvas 僅在它上方繪製戰場。
  const fullHeight=V;
  const box=P.getBoundingClientRect();
  const sceneHeight=Math.max(70,Math.min(fullHeight,Math.round(box.top)));
  g.save();
  g.beginPath();g.rect(0,0,W,sceneHeight);g.clip();
  V=sceneHeight;
  try {
  const floor=V*.84;
  const h=Math.min(V*.39,W*.19,260);
  // 在敵人前停下，保留正常的對戰間距，不把任何人物瞬移開。
  const gap=Math.max(64,Math.min(155,h*.64));
  const moveSpeed=Math.max(3.3,Math.min(5.8,W*.004));
  // 底部欄位現在始終顯示，因此不能再拿 P.hidden 判斷玩家可否移動。
  if(!b.ready){
    const direction=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);
    if(direction){
      const currentEnemy=b.enemies[b.n];
      const stopAt=Number.isFinite(currentEnemy)?currentEnemy-gap:Infinity;
      // 先前答過的小兵沒有碰撞／問答觸發區，可以直接穿過。
      b.playerWorld=Math.max(0,Math.min(stopAt,b.playerWorld+direction*moveSpeed));
      // 起步時 cameraWorld=0：角色先往前走，背景不會自己移動。
      b.cameraWorld=Math.max(0,b.playerWorld-W*.40);
      b.pos=b.cameraWorld;
      if(direction>0 && Number.isFinite(currentEnemy) && b.playerWorld>=stopAt-.01){
        b.ready=true;
        question();
      }
    }
  }
  // 同行者始終追隨前方角色的世界位置，保持隊形但不貼在同一個點。
  // 答題時各人保持站位；下一題從原地繼續，不刷新隊友座標。
  const partyGap=Math.max(34,Math.min(90,h*.44));
  const party=b.party||[];
  const characterMoving=!b.ready&&Boolean(keys.arrowright||keys.d||keys.arrowleft||keys.a);
  for(let i=0;i<party.length;i++){
    const member=party[i];
    const leaderWorld=i===0?b.playerWorld:party[i-1].world;
    const distance=leaderWorld-member.world;
    member.walking=false;
    if(!b.ready&&Math.abs(distance)>partyGap+.2){
      const step=Math.min(Math.abs(distance)-partyGap,moveSpeed*1.2);
      member.world+=Math.sign(distance)*step;
      member.walking=step>.1;
    }
  }
  // 所有角色都先計算世界座標，再統一減去鏡頭位置。
  // 鏡頭不移動時敵人和隊友都不會平白滑動；鏡頭移動時一起平移。
  backdrop(b.f,b.cameraWorld);
  const padding=Math.max(100,h);
  for(let j=0;j<b.enemies.length;j++){
    const sx=b.enemies[j]-b.cameraWorld;
    if(sx>=-padding&&sx<=W+padding){
      figure(j===2?D[b.f][b.i][3]:'士兵',sx,floor,h,(b.f+1)%3,true);
    }
  }
  for(let i=party.length-1;i>=0;i--){
    const member=party[i],sx=member.world-b.cameraWorld;
    if(sx>=-padding&&sx<=W+padding){
      drawBattlePartyMember(b,member,sx,floor,h,i+1,false,member.walking);
    }
  }
  const playerScreen=b.playerWorld-b.cameraWorld;
  drawBattlePartyMember(b,{name:s.name},playerScreen,floor,h,0,true,characterMoving);
  refreshBattleStatus();
  } finally { V=fullHeight;g.restore(); }
};
// 音效仍由 Web Audio 合成；答錯只震動畫面，不再使結果框從邊界滑入。
effect=function(ok){
  if(!ok){
    shakeUntil=performance.now()+310;
    tone(180,.18);
    return;
  }
  tone(660,.11);
  for(let i=0;i<35;i++){
    const e=document.createElement('i');e.className='confetti';
    e.style.cssText=`left:50%;top:40%;background:${['#ef9eab','#f6d16e','#9bcba0','#9dc4e8'][i%4]};--dx:${(Math.random()-.5)*W}px;--dy:${(Math.random()-.2)*V}px`;
    document.body.append(e);setTimeout(()=>e.remove(),1200);
  }
};
const previousAnswer=answer;
answer=function(k){
  const b=battle;
  if(!b)return;
  const q=b.qs[b.n];
  const correct=q.opts[k]===q.a;
  previousAnswer(k);
  // 回答後所有同行者與玩家一起做出短暫反應，絕不更動世界座標。
  if(battle===b)b.partyReaction={correct,started:performance.now()};
  if(!battle)return;
  // 把結果固定在原本答題面板的位置；不套用進場位移。
  P.classList.add('resultPanel');
  P.querySelector('h2')?.classList.add(correct?'correctLabel':'wrongLabel');
  const notice=P.querySelector('h2');
  if(notice)notice.textContent=correct?'答對！':'答錯了';
  refreshBattleStatus();
};
const originalPanel=panel;
panel=function(markup){
  originalPanel(markup);
  P.classList.toggle('resultPanel',mode==='battle'&&!markup.includes('lessonCard'));
  refreshBattleStatus();
};
const originalBackMap=backMap;
backMap=function(){originalBackMap();refreshBattleStatus();};
const originalHome=home;
home=function(){originalHome();refreshBattleStatus();};

// 每個事件增加「環境動作 → 人物對話 → 玩家選擇 → 學習脈絡」的敘事長度。
// 所有非台詞的行動敘述均用全形括號包住，與角色對白分辨。
const storyAtmospheres=[
  ['（城外陸續傳來急報，驛卒奔過官道，軍營裡的人正忙著整備。）','（遠處的村落還有炊煙，士兵們不約而同地望向城門。）','（各地雖在平亂，百姓的生活卻還沒有恢復平靜。）'],
  ['（會盟的旗幟連成一片，營帳外卻各有不同的號令。）','（議事的聲音逐漸高了起來，傳令兵仍守在門外等待。）','（聯軍能否協同，遠比旗幟數量更重要。）'],
  ['（輦車緩緩駛近許縣，隨行的人馬滿面風塵。）','（殿前群臣列班，對未來的政局各有憂慮。）','（朝廷暫得安頓，但各地割據的局面仍未消失。）'],
  ['（下邳城外水聲隆隆，營中有人正搬運箭矢與糧草。）','（城牆上的守軍久久不散，攻守雙方都已疲憊。）','（聯手破城只是眼前的選擇，徐州的局勢仍十分複雜。）'],
  ['（夜色覆住營寨，斥候帶回烏巢的最新消息。）','（將領們俯身看著地圖，手指停在糧道的位置。）','（補給線一旦出現破口，再多兵馬也難以長久維持。）'],
  ['（江風掠過船帆，水面上的軍旗在暮色中起伏。）','（北方將士望向陌生的江面，船隻也隨波搖晃。）','（水路、風向與聯盟，使這一戰不只是兵力較量。）'],
  ['（殿上的燭火微微搖動，侍臣捧著文書走近。）','（受禪儀式即將開始，殿中一時格外安靜。）','（改朝換代不等於天下統一，新的政權仍須面對其他勢力。）'],
  ['（五丈原的山風帶著寒意，遠處兩軍營火隔地相望。）','（將士清點糧袋，無人敢忽略漫長的補給線。）','（相持之中，時間與糧運同樣決定戰局。）'],
  ['（鄉間傳來招募義勇的消息，三人相約在樹下商談。）','（路過的百姓停下腳步，聽他們談起亂世的出路。）','（後世以桃園結義傳頌情義，史書則記載三人的密切關係。）'],
  ['（戰鼓聲從營外傳來，塵土遮住遠處的騎隊。）','（諸侯軍中議論紛紛，眾人凝神望向戰場。）','（這段激烈交鋒是演義的著名描寫，應與歷史記錄區分。）'],
  ['（軍帳外已備好行裝，關羽將舊日受贈之物妥善收起。）','（兩人沉默片刻，帳外只有馬匹踏地的聲音。）','（報答知遇與遵守舊約，成為這段故事的兩難。）'],
  ['（山間小路蜿蜒，茅屋外的竹影映在石階上。）','（劉備在門前整衣，等待屋內的人回應。）','（荊州、益州與江東的位置，逐漸化作一幅天下形勢圖。）'],
  ['（長坂的道路擠滿逃難的人群，車轍與腳印交錯。）','（馬蹄聲愈來愈近，護送隊伍不得不加快腳步。）','（戰亂中的民眾遷徙，也是這段歷史不可忽略的一部分。）'],
  ['（江邊水聲不斷，兩方使者輪流進出營帳。）','（桌上的地圖攤開，長江兩岸的兵力被仔細標示。）','（為了抵擋共同威脅，原本不同的勢力選擇合作。）'],
  ['（通往成都的道路上，士兵與商旅都在談論前線消息。）','（城內的居民緊閉門戶，盼望戰事盡快結束。）','（取得益州後，蜀漢日後的根基逐漸形成。）'],
  ['（樊城前線的軍鼓仍響，後方卻有急報接連送到。）','（地圖上荊州的位置被重重圈起，將領神情凝重。）','（後方與退路的變化，足以使前線的優勢瞬間逆轉。）'],
  ['（白帝城中燈火微弱，侍從放輕腳步走過長廊。）','（諸葛亮在榻前俯身，仔細聆聽劉備的託付。）','（政權在戰敗之後如何延續，成為眼下最大的課題。）'],
  ['（山路蜿蜒進入南中，嚮導指向遠方不同的部落。）','（軍中議論著如何與地方溝通，而非只計算勝負。）','（穩定地方需要軍事行動，也需要長久的治理與合作。）'],
  ['（街亭附近的道路狹窄，補給車隊正在等候指示。）','（斥候趕入營帳，將地形與敵軍消息逐一稟報。）','（守住交通要地，不只是守住一座山丘。）'],
  ['（五丈原夜色深沉，軍中的燈火仍未熄滅。）','（將士低聲交談，遠征的疲憊寫在每個人臉上。）','（將領的離世，使原本相持的戰局出現新的變化。）'],
  ['（地方軍隊陸續集結，官道上是往來傳令的騎兵。）','（有人在村口送別親人，也有人擔心田地無人照料。）','（黃巾起事反映的社會困境，並不會因一場戰鬥就消失。）'],
  ['（洛陽方向升起煙塵，傳令兵帶回城內的消息。）','（軍士望著遠處的城牆，無人敢輕言天下已定。）','（即便進入洛陽，聯軍之間的分歧仍可能影響後續局勢。）'],
  ['（渡江的船隻靠近岸邊，江水映出整齊的槳影。）','（眾人把簡陋的地圖展開，商量登岸後的行動。）','（江東的經營，需要長期取得地方支持與交通優勢。）'],
  ['（屋內的燭火映著眾人神色，孫策留下的舊部陸續到場。）','（年輕的孫權看向席間的文武，等候他們發言。）','（權力交接能否安定，往往取決於群臣是否願意合作。）'],
  ['（船隊在江上展開陣形，風勢帶著江水的涼意。）','（周瑜將視線移向黃蓋，兩人又看了看江上的船隻。）','（赤壁的關鍵，在聯軍合作與適應江河環境。）'],
  ['（荊州的水道旁，船隻悄悄靠近岸邊。）','（前線尚未得知後方的變化，營中仍照例巡防。）','（隱蔽行動改變了後方補給，也重新塑造孫劉關係。）'],
  ['（夷陵一帶山林連綿，兩軍在不同地形間相持。）','（陸遜示意部下守住位置，不必因一時叫陣便出營。）','（等待時機與理解地勢，是這場戰事的重要因素。）'],
  ['（殿外禮樂齊鳴，江東的文武官員依次入列。）','（孫權望向臣下，明白稱帝之後仍有許多邊務。）','（三國鼎立的格局逐漸定型，競爭仍將持續。）']
];
const newSceneRemarks=[
  '若只看勝負，便忘了戰亂為何開始；各地百姓最盼望的是能安穩生活。',
  '要讓不同的諸侯遵守同一軍令，遠比會盟時高舉旗幟困難。',
  '迎奉天子可以讓朝廷安頓，也會改變各方看待許縣的態度。',
  '攻城耗時愈久，軍士與城中居民都承受愈大的負擔。',
  '兵力雖然重要，但糧草無法送達時，軍隊便難以持久。',
  '江上的風勢與船艦，是北方作戰經驗所不能完全替代的。',
  '受禪之後，新的政權仍得建立治理秩序，並面對外部的對手。',
  '只要能守住營寨，遠道而來的對方就必須一直想辦法運糧。',
  '亂世裡若想幫助百姓，就得先召集願意一同承擔的人。',
  '演義把這段戰鬥寫得動人，但我們不能因此混淆小說與史實。',
  '我會先把欠下的恩情放在心裡，卻不能因此忘記原本的承諾。',
  '若只想奪下一處城池，而沒有天下形勢的安排，終究難以長久。',
  '路上還有許多百姓，護送與撤退必須同時考量。',
  '只有明白共同的危險，兩方才可能暫時放下各自的顧慮。',
  '益州有田地與山川之險，但要長久經營仍得安定當地人心。',
  '前線若與後方斷了聯絡，連撤退的道路也可能失去。',
  '國事不能只靠一個人，後來的人也要知道如何承擔責任。',
  '若要南方長久安定，應讓地方理解合作能帶來什麼。',
  '街亭的部署關乎補給路線，任何一處失誤都可能牽動大軍。',
  '遠征總有期限，將士的安危和糧草一樣不可忽視。',
  '中央的命令傳到地方，還需要有人整隊、運糧與安置百姓。',
  '一座城池的得失，不足以消除各路諸侯之間的猜忌。',
  '江東的水道與民心，都不能只靠一場勝仗便掌握。',
  '此時更應聽取諸位舊臣的意見，讓軍政不因變故而停頓。',
  '火攻若沒有風向與船隊的配合，可能反而危及自己。',
  '消息若提前走漏，關羽便可能回師，因此行動必須謹慎。',
  '先守好要地，等待對方疲憊之後，再尋合適的出戰時機。',
  '稱帝只是一個開始，往後仍需處理邊境與百姓的生活。'
];
function storyReplyExtended(f,i){
  const idx=sceneIndex(f,i),r=playerExchanges[idx];
  dialog(s.name,r[0],btn('繼續',`storyReplyReactionExtended(${f},${i})`),f,false,D[f][i][0]+'年・'+D[f][i][1]);
}
function storyReplyReactionExtended(f,i){
  const idx=sceneIndex(f,i),r=playerExchanges[idx],e=exchanges[idx];
  dialog(e[2],r[1],btn('繼續',`storyPage(${f},${i},6)`),f,false,D[f][i][0]+'年・'+D[f][i][1]);
}
storyPage=function(f,i,k){
  const d=D[f][i],idx=sceneIndex(f,i),e=exchanges[idx],r=playerExchanges[idx];
  const title=d[0]+'年・'+d[1],a=storyAtmospheres[idx],next=`storyPage(${f},${i},${k+1})`;
  if(k===0)return dialog('史官',a[0]+'\n'+d[0]+'年。'+extraContext[idx],btn('繼續',next)+btn('返回地圖','backMap()'),f,false,title);
  if(k===1)return dialog(e[0],e[1],btn('繼續',next)+btn('返回','backMap()'),f,false,title);
  if(k===2)return dialog(e[2],e[3],btn('繼續',next)+btn('返回','backMap()'),f,false,title);
  if(k===3)return dialog(d[2],newSceneRemarks[idx],btn('繼續',next)+btn('返回','backMap()'),f,false,title);
  if(k===4)return dialog('史官',a[1],btn('繼續',next),f,false,title);
  if(k===5)return dialog(s.name,'（我想了想剛才聽見的話，決定是否提出疑問。）',btn('提出疑問',`storyReplyExtended(${f},${i})`)+btn('繼續聆聽',`storyPage(${f},${i},6)`),f,false,title);
  if(k===6)return dialog(e[0],'接下來不能只看眼前的局勢，還要想想此事會怎樣影響各地。',btn('繼續',next),f,false,title);
  if(k===7)return dialog('史官',d[4]+'。\n'+a[2],btn('繼續',next),f,false,title);
  learningScene(f,i,0);
};
const originalLearningScene=learningScene;
learningScene=function(f,i,k){
  if(k<4)return originalLearningScene(f,i,k);
  const d=D[f][i],title=d[0]+'年・'+d[1];
  if(k===4){
    return dialog('史官','（我翻過史冊上的記錄，將事實與傳說分開標註。）',btn('繼續',`learningScene(${f},${i},5)`),f,false,title);
  }
  if(k===5){
    return dialog(d[2],'我們已明白眼前的局勢。接下來還有一場考驗，看看你是否真正理解此事。',btn('進入戰鬥',`learningScene(${f},${i},6)`),f,false,title);
  }
  begin(f,i);
};
// 戰後也保留原有台詞，補上一段清楚標示為動作的場面。
aftermath=function(f,i,k){
  const d=D[f][i],idx=sceneIndex(f,i),a=aftermaths[idx],title=d[0]+'年・'+d[1];
  if(k===0)return dialog('史官','（交戰聲漸漸止息。眾人重新聚攏，清點傷者與失散的同伴。）',btn('繼續',`aftermath(${f},${i},1)`),f,false,title);
  if(k<=a.length)return dialog(...a[k-1],btn('繼續',`aftermath(${f},${i},${k+1})`),f,false,title);
  if(k===a.length+1)return dialog('史官',storyAtmospheres[idx][2],btn('繼續',`aftermath(${f},${i},${k+1})`),f,false,title);
  dialog(s.name,'（我將眼前的經歷默默記在心中，準備將這段往事寫回史冊。）',btn('結束劇情',`finishScene(${f},${i})`),f,false,title);
};
// 修正殘留的「預留音檔」文案及明顯的行動敘述格式。
const previousDialog=dialog;
dialog=function(n,t,buttons,f,court=false,title=''){
  if(t==='我望向正在交談的眾人。')t='（我望向正在交談的眾人。）';
  if(t==='我將眼前的經歷默默記在心中。')t='（我將眼前的經歷默默記在心中。）';
  previousDialog(n,t,buttons,f,court,title);
};
// 視窗縮放後按當前寬度重新估算下一段步距。
window.addEventListener('resize',()=>{if(battle)battle.stageDistance=Math.max(850,W*1.25)});



// ==================== v093：獨立角色素材接入 ====================
// 請將 characters/ 放在 index.html 同層；此區只處理2D劇情、戰鬥與史冊群英錄。
// 原本的3D探索人物仍使用其3D造型，不改地圖、碰撞或同行規則。
const roleActionNames = {
  idle:'待機', walk:'行走', run:'奔跑', attack:'攻擊', skill:'技能',
  hurt:'受傷', death:'死亡', revive:'復活', victory:'勝利'
};
const roleActionFrames = {idle:4,walk:8,run:8,attack:6,skill:8,hurt:4,death:6,revive:4,victory:4};
const roleImageCache = new Map();
const roleImageMissing = new Set();
let roleDrawAction = 'idle';

function activePlayerAssetName(){
  return ['短髮裙袍','長髮裙袍','短髮束袖','長髮束袖'][Number(s.look)||0] || '短髮裙袍';
}
function roleAssetName(n){
  if(n===s.name) return activePlayerAssetName();
  // v093 只有列名史實人物與「普通配角」共用素材。
  // 故事中的軍士李安、軍士阿順、侍從阿福等並沒有同名 PNG；
  // 直接轉到已有的普通配角半身像，不能退回原本的方塊人物。
  if(GAME_CHARACTER_MANIFEST[n]) return n;
  if(n==='士兵'||n==='小兵'||n==='普通士兵'||
     /^(?:軍士|巡邏軍士|侍從|魏軍|蜀軍|吳軍|地方使者|村民|商販|旅人|農夫|將士|士卒|傳令兵)/.test(n))
    return '普通配角';
  return n;
}
function roleAssetPath(n,file){
  const entry=GAME_CHARACTER_MANIFEST[roleAssetName(n)];
  if(!entry) return null;
  return 'characters/'+entry.folder.split('/').map(encodeURIComponent).join('/')+'/'+encodeURIComponent(file+'.png');
}
function roleImage(n,file){
  const entry=GAME_CHARACTER_MANIFEST[roleAssetName(n)];
  if(!entry || !(entry.actions.includes(file)||entry.faces.includes(file)))return null;
  const path=roleAssetPath(n,file);
  if(roleImageMissing.has(path))return null;
  if(!roleImageCache.has(path)){
    const img=new Image();
    roleImageCache.set(path,img);
    img.onerror=()=>roleImageMissing.add(path);
    img.src=path;
  }
  const img=roleImageCache.get(path);
  return img.complete && img.naturalWidth>0 ? img : null;
}
function rolePortraitFile(dialogText){
  const t=String(dialogText||'');
  if(/[？?]/.test(t))return '疑惑';
  if(/恭喜|歡迎|太好了|高興|成功|勝利|！/.test(t))return '開心';
  if(/意外|竟然|怎麼會|突然/.test(t))return '驚訝';
  if(/難過|悲傷|失去|傷亡|離世|敗亡/.test(t))return '難過';
  if(/危險|警戒|軍令|部署|迎戰|進兵/.test(t))return '嚴肅';
  return '普通';
}
function drawGamePortrait(n,positionX,baseline,limitH,text){
  const p=rolePortraitFile(text);
  const entry=GAME_CHARACTER_MANIFEST[roleAssetName(n)];
  if(!entry)return false;
  const actualFile=entry.faces.includes(p)?p:'普通';
  const img=roleImage(n,actualFile);
  if(!img)return false;
  const w=Math.min(limitH,Math.max(120,W*.46));
  const h=w;
  // 對話人物應朝向畫面中央：左側往右看，右側往左看。
  // v093 的裙袍玩家肖像原圖偏左，束袖玩家與其他角色偏右。
  const portraitName=roleAssetName(n);
  const sourceFacesLeft=portraitName==='短髮裙袍'||portraitName==='長髮裙袍';
  const isLeftSide=positionX<W/2;
  const needsMirror=isLeftSide ? sourceFacesLeft : !sourceFacesLeft;
  g.save();
  g.imageSmoothingEnabled=false;
  if(needsMirror){
    g.translate(positionX,0);
    g.scale(-1,1);
    g.drawImage(img,-w/2,baseline-h+8,w,h);
  }else{
    g.drawImage(img,positionX-w/2,baseline-h+8,w,h);
  }
  g.restore();
  return true;
}
function drawGameSprite(n,x,y,h,flip=false,action='idle'){
  const entry=GAME_CHARACTER_MANIFEST[roleAssetName(n)];
  if(!entry || !entry.actions.length)return false;
  const requested=roleActionNames[action]||'待機';
  const chosen=entry.actions.includes(requested)?requested:'待機';
  const img=roleImage(n,chosen);
  if(!img)return false;
  const count=roleActionFrames[action] && chosen===requested?roleActionFrames[action]:4;
  const frame=Math.floor(performance.now()/({idle:230,walk:105,run:95,attack:110,skill:130,hurt:160,death:175,revive:160,victory:160}[action]||220))%count;
  const fh=Math.max(42,Number(entry.bodyHeight)||110);
  const scale=Math.max(.28,Math.min(3.6,h*.91/fh));
  const srcX=frame*192;
  const bottom=Number(entry.bodyBottom)||148;
  g.save();
  g.imageSmoothingEnabled=false;
  if(flip){g.translate(x,0);g.scale(-1,1);x=0;}
  // 所有幀依身體底部對齊世界座標：不隨動作切換而改變地面位置。
  g.drawImage(img,srcX,0,192,160,x-96*scale,y-bottom*scale,192*scale,160*scale);
  g.restore();
  return true;
}

// 場景舊版使用方塊人物；有對應全身圖時改由正式動作素材取代。
const figureBeforeCharacters=figure;
figure=function(n,x,y,h,f,flip=false){
  if(!drawGameSprite(n,x,y,h,flip,roleDrawAction))figureBeforeCharacters(n,x,y,h,f,flip);
};

// 同行者、玩家共用同一套站位；只替換畫面，不變更碰撞或移動邏輯。
const drawPartyBeforeCharacters=drawBattlePartyMember;
drawBattlePartyMember=function(b,member,sx,floor,h,index,isPlayer,moving){
  const r=b.partyReaction;
  const reaction=r&&performance.now()-r.started<900;
  const previous=roleDrawAction;
  roleDrawAction=reaction?(r.correct?'victory':'hurt'):(moving?'walk':'idle');
  try{drawPartyBeforeCharacters(b,member,sx,floor,h,index,isPlayer,moving);}
  finally{roleDrawAction=previous;}
};

// 對話：依照講話者載入六種表情半身像；沒有對話素材才用原有方塊角色。
drawDialogue=function(){
  const d=dialogueState;
  if(!d)return;
  if(d.map)drawMap();else backdrop(d.f,0,d.court);
  const bottom=Math.max(0,Math.min(V,P.getBoundingClientRect().top));
  if(bottom<30)return;
  const me=d.n===s.name;
  const x=W*(me?.26:.74);
  const height=Math.max(80,Math.min(bottom*.93,W*.43,465));
  g.save();g.beginPath();g.rect(0,0,W,bottom);g.clip();
  if(!drawGamePortrait(d.n,x,bottom,height,d.text)){
    // 對於沒有角色照片的特殊旁白，仍能正常顯示原本替代人物。
    figureBeforeCharacters(d.n,x,bottom+height*.38,height,d.f,me);
  }
  g.restore();
};

// 主角左上角狀態照改成四種外觀的正式半身像。
hud=function(){
  H.style.background=colors[s.f]||'#777';
  const file=roleAssetPath(s.name,'普通');
  H.innerHTML='<div class="hudFace">'+(file?'<img src="'+file+'" alt="玩家角色外觀">':'')+'</div><div>'+esc(s.name)+'<br>'+(names[s.f]||'未加入陣營')+' ・ '+(s.f<0?184:year(s.f))+'年<br>點數 '+s.points+'</div>';
};

// 原有群英錄已會顯示解鎖、同行與回憶狀態；將其中的臨時SVG頭像換成角色半身像。
const bookBeforeCharacters=book;
book=function(t='timeline'){
  bookBeforeCharacters(t);
  if(t!=='people')return;
  P.querySelectorAll('.heroPortrait[data-name]').forEach(el=>{
    const name=el.dataset.name;
    const file=roleAssetPath(name,'普通');
    if(file)el.innerHTML='<img loading="lazy" src="'+file+'" alt="'+esc(name)+'頭像">';
  });
};

// 角色按需載入，不預先下載全部507張；提前準備玩家及本輪可能登場的武將。
function warmRole(n){roleImage(n,'普通');roleImage(n,'待機');roleImage(n,'行走');}
warmRole(s.name);
const beginBeforeCharacters=begin;
begin=function(f,i){
  beginBeforeCharacters(f,i);
  warmRole(s.name);
  if(battle){
    battle.party.forEach(p=>warmRole(p.name));
    warmRole(D[f][i][3]);
    warmRole('普通配角');
  }
};
// ==================== v093整合結束 ====================

home();loop();
