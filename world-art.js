/* 三國入卷：僅 3D 世界美術。所有平面座標、碰撞、任務及連線資料由原遊戲提供。 */
(function(){
'use strict';
function create({THREE:T,scene,regions,centers,coast,blocks,insideCoast,owner,warp,walk,landmarkLabels,posCache}){
  const art=new T.Group();art.name='山河・像素世界';scene.add(art);
  // 原遊戲的三塊土地保留自己的群組及升降座標，所有新美術都附著在對應的原群組。
  const artByRegion=regions.map((q,f)=>{const g=new T.Group();g.name=['魏・原領土','蜀・原領土','吳・原領土'][f];g.position.set(-centers[f][0],0,-centers[f][1]);q.add(g);return g});
  const regionTint=centers.map(()=>({value:0}));
  function factionField(x,z,f,j){const [X,Z]=warp(x,z),[a,b]=centers[f],[u,v]=centers[j];return (X-u)**2+(Z-v)**2-(X-a)**2-(Z-b)**2}
  function tintMaterial(mat,f){
    const originalCompile=mat.onBeforeCompile.bind(mat),programKey=mat.customProgramCacheKey.bind(mat);
    const key=programKey();
    mat.onBeforeCompile=shader=>{originalCompile(shader);shader.uniforms.uSGRegionTint=regionTint[f];shader.fragmentShader='uniform float uSGRegionTint;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat sgGray=(diffuseColor.r+diffuseColor.g+diffuseColor.b)/3.0;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(sgGray),uSGRegionTint);')};
    mat.customProgramCacheKey=()=>key+'-region-tone-v2';return mat;
  }
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
  const hash=(x,z,k=0)=>{let n=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453123;return n-Math.floor(n)};
  function noise(x,z){let i=Math.floor(x),j=Math.floor(z),u=smooth(0,1,x-i),v=smooth(0,1,z-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
  const fbm=(x,z)=>noise(x,z)*.56+noise(x*2.13+9,z*2.13)*.28+noise(x*4.3,z*4.3+7)*.16;
  const shade=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
  const color=(hex)=>new T.Color(hex);
  let seed=78831;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function gaussian(x,z,a,b,rx,rz){return Math.exp(-(((x-a)/rx)**2+((z-b)/rz)**2))}
  // 與原本相同的不規則海岸，不改寫 walk()。高差在道路與建築周圍平緩收斂。
  function shore(x,z){const t=Math.atan2(z/370,x/410),r=1+.14*Math.sin(3*t+.8)+.09*Math.cos(5*t)+.055*Math.sin(9*t);return (r-Math.hypot(x/410,z/370))*390}
  const homes=[],trees=[],outposts=[],rocks=[],landmarks=[];
  for(let f=0;f<3;f++)for(const q of regions[f].children){
    let a=q.userData.worldArt;if(!a)continue;
    const item={...a,x:q.position.x+centers[f][0],z:q.position.z+centers[f][1],q};
    ({house:homes,tree:trees,rock:rocks,outpost:outposts,landmark:landmarks})[a.type]?.push(item);
  }
  // 水系以蜿蜒曲線以及橢圓湖盆構成；保留既有通路，水道為可涉水的淺水地形。
  const riverX=z=>113+34*Math.sin((z+50)/72)+20*Math.sin((z-10)/36);
  const branchZ=x=>56+27*Math.sin((x+47)/64)+17*Math.cos(x/34);
  const lakes=[{x:210,z:130,rx:48,rz:32},{x:264,z:235,rx:48,rz:34}];
  for(const l of landmarks)if(l.k===2||l.k===4)lakes.push({x:l.x,z:l.z,rx:30,rz:20,landmark:true});
  function waterField(x,z){
    let v=12+3*Math.sin(z/28)-Math.abs(x-riverX(z));
    if(x>riverX(z)-12)v=Math.max(v,9+2*Math.sin(x/19)-Math.abs(z-branchZ(x)));
    for(const l of lakes){let r=Math.hypot((x-l.x)/l.rx,(z-l.z)/l.rz);v=Math.max(v,(1-r)*Math.min(l.rx,l.rz)+4*Math.sin(x/13)*Math.sin(z/14));}
    // 不把正常房屋、入口及古物埋在水中；樓船本身保留水域。
    for(const h of homes){let dx=Math.max(0,Math.abs(x-h.x)-h.w/2-3),dz=Math.max(0,Math.abs(z-h.z)-h.d/2-3),d=Math.hypot(dx,dz);if(d<22)v=Math.min(v,d-7);}
    for(const l of landmarks)if(l.k!==2&&l.k!==4){let d=Math.hypot(x-l.x,z-l.z);if(d<24)v=Math.min(v,d-13)}
    return v;
  }
  function naturalHeight(x,z){
    const west=gaussian(x,z,-260,115,145,230),ridge=gaussian(x,z,-365,-32,100,185),north=gaussian(x,z,-37,-265,260,100);
    const n=fbm(x/78,z/78),detail=fbm(x/32+30,z/32-15);
    return 4.4+5*n + west*(18+30*n+16*detail)+ridge*(16+28*detail)+gaussian(x,z,-315,166,58,105)*(13+16*detail)+gaussian(x,z,-258,-16,64,85)*(10+15*n)+north*(4+13*n)+gaussian(x,z,230,-155,185,155)*6*n;
  }
  const pads=homes.map(h=>({x:h.x,z:h.z,w:h.w/2+3,d:h.d/2+3,y:naturalHeight(h.x,h.z)}));
  for(const l of landmarks)if(l.k!==2&&l.k!==4)pads.push({x:l.x,z:l.z,w:l.k===5?27:12,d:10,y:naturalHeight(l.x,l.z)});
  function rawHeight(x,z){
    let y=naturalHeight(x,z);
    for(const p of pads){let d=Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w),Math.max(0,Math.abs(z-p.z)-p.d));if(d<18)y=mix(p.y,y,smooth(0,18,d));}
    const w=waterField(x,z);
    if(w>-16)y=mix(y,.1-.52*smooth(0,9,w),smooth(-16,1,w));
    y=mix(-1.2,y,smooth(-.7,28,shore(x,z)));
    return y;
  }
  // 固定高度網格，顯示、角色、地面點擊共同使用同一組三角面。
  const step=5,min=-540,dim=217,heights=new Float32Array(dim*dim),wf=new Float32Array(dim*dim);
  const at=(i,j)=>j*dim+i;
  for(let j=0;j<dim;j++)for(let i=0;i<dim;i++){let x=min+i*step,z=min+j*step;heights[at(i,j)]=rawHeight(x,z);wf[at(i,j)]=waterField(x,z);}
  function terrainHeight(x,z){
    let a=clamp((x-min)/step,0,dim-1.000001),b=clamp((z-min)/step,0,dim-1.000001),i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
    const h00=heights[at(i,j)],h10=heights[at(i+1,j)],h01=heights[at(i,j+1)],h11=heights[at(i+1,j+1)];
    if((i+j)%2===0)return u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
    return u>=v?h00+(h10-h00)*u+(h11-h10)*v:h00+(h01-h00)*v+(h11-h01)*u;
  }
  const waterY=.57;
  const highest=heights.reduce((a,b)=>Math.max(a,b),0)+14;
  // 既有通行線跨越水面時，木板橋的高度由同一個 ground() 提供給本機／遠端角色。
  const bridges=[];
  function height(x,z){let y=terrainHeight(x,z);for(const b of bridges){let dx=x-b.x,dz=z-b.z,u=dx*b.ux+dz*b.uz,v=-dx*b.uz+dz*b.ux;if(Math.abs(u)<b.half&&Math.abs(v)<b.w/2+.6)y=Math.max(y,b.deck-.1)}return y+(regions[owner(x,z)]?.position.y||0)}
  // 用原本 walk 做粗格路徑搜尋，只供地表道路裝飾，不改變遊戲移動算法。
  const roadStep=10,roadMin=-500,roadN=101;
  const pass=new Uint8Array(roadN*roadN);
  for(let j=0;j<roadN;j++)for(let i=0;i<roadN;i++){let x=roadMin+i*roadStep,z=roadMin+j*roadStep;pass[j*roadN+i]=walk(x,z)?1:0}
  function closest(x,z){let i=Math.round((x-roadMin)/roadStep),j=Math.round((z-roadMin)/roadStep),best=-1,dist=1e9;for(let v=j-4;v<=j+4;v++)for(let u=i-4;u<=i+4;u++){if(u<0||u>=roadN||v<0||v>=roadN||!pass[v*roadN+u])continue;let d=(roadMin+u*roadStep-x)**2+(roadMin+v*roadStep-z)**2;if(d<dist){best=v*roadN+u;dist=d}}return best}
  const point=n=>[roadMin+(n%roadN)*roadStep,roadMin+Math.floor(n/roadN)*roadStep];
  function path(a,b){let start=closest(...a),goal=closest(...b);if(start<0||goal<0||start===goal)return [];let cost=new Float64Array(pass.length).fill(Infinity),prev=new Int32Array(pass.length).fill(-1),open=[],done=new Uint8Array(pass.length);cost[start]=0;const [gx,gz]=point(goal);open.push([start,0]);let it=0;
    while(open.length&&it++<13000){let low=0;for(let i=1;i<open.length;i++)if(open[i][1]<open[low][1])low=i;let [u]=open[low];open[low]=open[open.length-1];open.pop();if(done[u])continue;done[u]=1;if(u===goal){let arr=[];for(let v=u;v!==-1;v=prev[v])arr.push(point(v));return arr.reverse()}
      let i=u%roadN,j=Math.floor(u/roadN),[X,Z]=point(u);
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let ni=i+di,nj=j+dj;if(ni<0||ni>=roadN||nj<0||nj>=roadN)continue;let v=nj*roadN+ni;if(!pass[v]||done[v]||(di&&dj&&(!pass[j*roadN+ni]||!pass[nj*roadN+i])))continue;let [xx,zz]=point(v),dist=Math.hypot(di,dj)*roadStep;let c=cost[u]+dist+Math.abs(terrainHeight(xx,zz)-terrainHeight(X,Z))*.5+(waterField(xx,zz)>0?dist*.45:0);if(c<cost[v]){cost[v]=c;prev[v]=u;open.push([v,c+Math.hypot(xx-gx,zz-gz)])}}
    }return []}
  const hubs=centers.map(([x,z])=>[x,z-29]);const roads=[];
  function link(a,b,width){let p=path(a,b);if(p.length<2)return;let curve=new T.CatmullRomCurve3(p.map(([x,z],i)=>{if(i&&i<p.length-1){let A=p[i-1],B=p[i+1],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,n=(Math.sin(x*.044+z*.025)+.45*Math.sin(z*.093-x*.055))*3.3,X=x-dz/l*n,Z=z+dx/l*n;if(walk(X,Z)){x=X;z=Z}}return new T.Vector3(x,0,z)}),false,'centripetal');let pts=curve.getSpacedPoints(Math.ceil(curve.getLength()/3.5));roads.push({pts:pts.map(v=>[v.x,v.z]),width})}
  // 兩條幹道連接三國，每座屋舍以支路與最近的聚落連接。
  link(hubs[0],hubs[1],7.5);link(hubs[0],hubs[2],7.5);link(hubs[1],hubs[2],6);
  for(let f=0;f<3;f++){let pending=homes.filter(h=>h.f===f&&h.w!==34).map(h=>[h.x,h.z+h.d/2+6]),network=[hubs[f]];while(pending.length){let best=Infinity,idx=0,from;for(let i=0;i<pending.length;i++)for(let j=0;j<network.length;j++){let d=Math.hypot(pending[i][0]-network[j][0],pending[i][1]-network[j][1]);if(d<best){best=d;idx=i;from=network[j]}}let to=pending.splice(idx,1)[0];link(from,to,4.8);network.push(to)}}
  const roadBins=new Map(),binSize=20;
  function binKey(x,z){return Math.floor(x/binSize)+':'+Math.floor(z/binSize)}
  for(const r of roads)for(let i=1;i<r.pts.length;i++){let a=r.pts[i-1],b=r.pts[i],seg={a,b,w:r.width};let X=Math.floor(a[0]/binSize),Z=Math.floor(a[1]/binSize);for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){let key=(X+j)+':'+(Z+k);if(!roadBins.has(key))roadBins.set(key,[]);roadBins.get(key).push(seg)}}
  function roadDist(x,z){let d=1e3;for(const r of roadBins.get(binKey(x,z))||[]){let [a,b]=r.a,[u,v]=r.b,dx=u-a,dz=v-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));d=Math.min(d,Math.hypot(x-a-t*dx,z-b-t*dz)-r.w/2)}return d}
  // 單一地表材質：噪聲、坡度、植被、潮濕度混合，而非依陣營塗色。
  function terrainColor(x,z,y){
    const n=fbm(x/61,z/61),detail=hash(Math.floor(x/3),Math.floor(z/3),10),s=shore(x,z),w=waterField(x,z);
    const mountain=smooth(15,47,y),west=gaussian(x,z,-240,128,180,220),north=gaussian(x,z,0,-240,250,150);
    const c=color(0x8a9b6a).lerp(color(0x647e56),west*.76).lerp(color(0xa1a27a),north*.55);
    c.lerp(color(0x53674d),clamp(mountain*.8+(n-.5)*.48));c.lerp(color(0x939187),smooth(40,70,y)*.77);
    c.lerp(color(0xa9a17f),1-smooth(3,22,s));c.lerp(color(0x9e9d76),smooth(-8,-1,w));c.lerp(color(0x727b64),smooth(-1,7,w));
    const r=roadDist(x,z);c.lerp(color(0xb1a083),1-smooth(-1.4,1.8,r));
    return c.multiplyScalar(.91+.15*n+.09*detail);
  }
  class Batch{
    constructor(regional=true){this.regional=regional;this.lock=null;this.parts=Array.from({length:regional?3:1},()=>({p:[],c:[]}));this.mat=new T.Matrix4();this.v=new T.Vector3();this.q=new T.Quaternion();this.e=new T.Euler();this.pos=new T.Vector3();this.scl=new T.Vector3();}
    tri(a,b,c,ca,cb=ca,cc=ca){const f=this.regional?(this.lock??owner((a[0]+b[0]+c[0])/3,(a[2]+b[2]+c[2])/3)):0,part=this.parts[f];part.p.push(...a,...b,...c);for(const t of [ca,cb,cc])part.c.push(t.r,t.g,t.b)}
    quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
    shape(g,col,x,y,z,sx,sy,sz,ry=0,rz=0,rx=0){
      const old=this.lock;if(this.regional&&old==null)this.lock=owner(x,z);
      let c=typeof col==='number'?color(col):col;this.e.set(rx,ry,rz);this.q.setFromEuler(this.e);this.pos.set(x,y,z);this.scl.set(sx,sy,sz);this.mat.compose(this.pos,this.q,this.scl);
      let a=g.attributes.position,idx=g.index;for(let i=0,n=idx?idx.count:a.count;i<n;i+=3){let v=[];for(let j=0;j<3;j++){this.v.fromBufferAttribute(a,idx?idx.getX(i+j):i+j).applyMatrix4(this.mat);v.push([this.v.x,this.v.y,this.v.z])}let tint=c.clone().multiplyScalar(.94+.12*hash(i,x+z,8));this.tri(...v,tint)}
      this.lock=old;
    }
    mesh(name,cast=true,receive=true,mat){
      const meshes=[];
      for(let f=0;f<this.parts.length;f++){let {p,c}=this.parts[f];if(!p.length)continue;
        const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere();
        let mtl=mat?mat.clone():new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide});
        if(mat){mtl.onBeforeCompile=mat.onBeforeCompile;mtl.customProgramCacheKey=mat.customProgramCacheKey;}
        if(this.regional)tintMaterial(mtl,f);
        let m=new T.Mesh(g,mtl);m.name=name+(this.regional?['・魏','・蜀','・吳'][f]:'');m.castShadow=cast;m.receiveShadow=receive;m.userData.region=this.regional?f:null;
        (this.regional?artByRegion[f]:art).add(m);meshes.push(m);this.parts[f]={p:[],c:[]};
      }
      return meshes;
    }
  }
  const terrain=new Batch(),walls=new Batch(),border=new Batch(),water=new Batch(),shoreline=new Batch(false),riverFoam=new Batch(),build=new Batch(),forest=new Batch(),detail=new Batch(),pathArt=new Batch(),windowArt=new Batch();
  function cut(poly,field){let out=[];for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length],a=field(p),b=field(q);if(a>=0)out.push(p);if((a>=0)!=(b>=0)){let t=a/(a-b);out.push([mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t),mix(p[3],q[3],t)])}}return out}
  const landPosition=p=>[p[0],p[2],p[1]];
  // 使用與舊版完全相同的 warp / 勢力中心等距式切割三塊領土，而非重新抽樣國界。
  const edges=centers.map(()=>new Map());
  function edgeKey(p){return Math.round(p[0]*10000)+','+Math.round(p[1]*10000)}
  function recordEdge(f,a,b){const u=edgeKey(a),v=edgeKey(b);if(u===v)return;const key=u<v?u+'|'+v:v+'|'+u;if(edges[f].has(key))edges[f].delete(key);else edges[f].set(key,[a,b])}
  for(let j=0;j<dim-1;j++)for(let i=0;i<dim-1;i++){
    function v(u,v){return [min+u*step,min+v*step,heights[at(u,v)],wf[at(u,v)]]}
    let a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);
    if([a,b,c,d].every(v=>shore(v[0],v[1])<-8))continue;
    let tris=(i+j)%2===0?[[a,c,b],[b,c,d]]:[[a,d,b],[a,c,d]];
    for(let tri of tris){
      const coastPoly=cut(tri,p=>shore(p[0],p[1]));if(coastPoly.length<3)continue;
      for(let f=0;f<3;f++){
        let poly=coastPoly;for(let other=0;other<3&&poly.length;other++)if(other!==f)poly=cut(poly,p=>factionField(p[0],p[1],f,other));if(poly.length<3)continue;
        terrain.lock=water.lock=riverFoam.lock=f;
        for(let k=1;k<poly.length-1;k++){let t=[poly[0],poly[k],poly[k+1]];terrain.tri(...t.map(landPosition),...t.map(p=>terrainColor(...p.slice(0,3))))}
        for(let k=0;k<poly.length;k++)recordEdge(f,poly[k],poly[(k+1)%poly.length]);
        let mask=p=>Math.min(p[3]+.8,waterY-p[2]+.01),wet=cut(poly,mask);
        for(let k=1;k<wet.length-1;k++){let t=[wet[0],wet[k],wet[k+1]];water.tri(...t.map(p=>[p[0],waterY,p[1]]),color(0x648d89))}
        if(wet.length>2){let cx=wet.reduce((a,p)=>a+p[0],0)/wet.length,cz=wet.reduce((a,p)=>a+p[1],0)/wet.length;for(let k=0;k<wet.length;k++){let a=wet[k],b=wet[(k+1)%wet.length];if(Math.abs(mask(a))>.05||Math.abs(mask(b))>.05)continue;let v=p=>{let dx=cx-p[0],dz=cz-p[1],l=Math.hypot(dx,dz)||1;return [p[0]+dx/l*.65,waterY+.045,p[1]+dz/l*.65]};riverFoam.quad([a[0],waterY+.045,a[1]],[b[0],waterY+.045,b[1]],v(b),v(a),color(0xa5bdb0))}}
      }
    }
  }
  terrain.lock=water.lock=riverFoam.lock=null;
  // 復原原版三塊土地的厚土側壁與共同底座；上方仍是新山水表面。
  const baseShape=new T.Shape();coast.forEach(([x,z],i)=>i?baseShape.lineTo(x,-z):baseShape.moveTo(x,-z));baseShape.closePath();
  const base=new T.Mesh(new T.ExtrudeGeometry(baseShape,{depth:52,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x605746,roughness:1,flatShading:true}));base.position.y=-53.55;base.rotation.x=-Math.PI/2;base.receiveShadow=true;base.name='原版厚實大陸底座';art.add(base);
  for(let f=0;f<3;f++){
    walls.lock=border.lock=f;
    for(const [a,b] of edges[f].values()){
      let ax=a[0],az=a[1],bx=b[0],bz=b[1],ay=a[2],by=b[2],mx=(ax+bx)/2,mz=(az+bz)/2,len=Math.hypot(bx-ax,bz-az);
      if(len<.02)continue;
      let layers=[[ay,by,Math.min(ay-2.8,-3.8),Math.min(by-2.8,-3.8),0x999078],
        [Math.min(ay-2.8,-3.8),Math.min(by-2.8,-3.8),Math.min(ay-7,-14),Math.min(by-7,-14),0x82715c],
        [Math.min(ay-7,-14),Math.min(by-7,-14),-35,-35,0x665d50]];
      for(const [aY,bY,aBottom,bBottom,col] of layers){walls.quad([ax,aY,az],[bx,bY,bz],[bx,bBottom,bz],[ax,aBottom,az],shade(col,.94+hash(mx,mz,4)*.1))}
      // 原先的國界提示保留，改為內側古色淡金細石線，隨各國土地同步升降。
      if(shore(mx,mz)>3&&len>.22&&hash(mx,mz,22)>.15){
        const dx=(bx-ax)/len,dz=(bz-az)/len;
        let nx=-dz,nz=dx;if(owner(mx+nx*.8,mz+nz*.8)!==f){nx=-nx;nz=-nz}
        const P=(x,z)=>[x,terrainHeight(x,z)+.33,z];
        const t=.12,u=.88;
        const x0=mix(ax,bx,t),z0=mix(az,bz,t),x1=mix(ax,bx,u),z1=mix(az,bz,u);
        border.quad(P(x0+nx*.12,z0+nz*.12),P(x1+nx*.12,z1+nz*.12),P(x1+nx*.87,z1+nz*.87),P(x0+nx*.87,z0+nz*.87),color(0xd1c19b));
      }
    }
  }
  walls.lock=border.lock=null;
  // 海面恢復原版 -38 高度，岸邊動態水花沿共同大陸邊緣呈現。
  for(let i=0;i<coast.length;i++){let a=coast[i],b=coast[(i+1)%coast.length],inset=(p,k)=>[p[0]*k,p[1]*k];let p=inset(a,1.002),q=inset(b,1.002),r=inset(b,1.027),s=inset(a,1.027);shoreline.quad([p[0],-37.93,p[1]],[q[0],-37.93,q[1]],[r[0],-37.93,r[1]],[s[0],-37.93,s[1]],color(0xa5bdb0))}
  const groundMeshes=terrain.mesh('三國獨立領土地表',false,true);
  walls.mesh('原版三塊土地側壁',false,true);border.mesh('原版國界石線',false,true);
  const waveUniforms={uTime:{value:0},uDay:{value:1}};
  function watery(name,base,foam=false){
    let m=new T.MeshStandardMaterial({color:base,roughness:.83,metalness:0,side:T.DoubleSide,transparent:foam,opacity:foam?.64:1,depthWrite:!foam});
    m.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,waveUniforms);
      shader.vertexShader='varying vec3 vSGWaterPos;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSGWaterPos=(modelMatrix*vec4(position,1.0)).xyz;');
      shader.fragmentShader='uniform float uTime; uniform float uDay; varying vec3 vSGWaterPos;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=floor(vSGWaterPos.xz*0.85)/0.85;
      float wave=sin(p.x*.094+p.y*.24+uTime*1.35+sin(p.x*.051-p.y*.09)*1.9);
      float shimmer=step(.82,wave)*step(.2,sin(p.x*.19-p.y*.11-uTime*.41));
      float rip=step(.45,sin(p.y*.49-p.x*.15+uTime*.72));
      diffuseColor.rgb*=.92+wave*.045+rip*.04;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.82,.77),shimmer*(.16+.12*uDay));
      ${foam?'diffuseColor.a*=.32+.56*smoothstep(.05,.9,wave);':''}`);
    };
    m.customProgramCacheKey=()=>name;return m;
  }
  const sea=new T.Mesh(new T.PlaneGeometry(1900,1900),watery('sea',0x527879));sea.rotation.x=-Math.PI/2;sea.position.y=-38;sea.receiveShadow=true;sea.name='外海水波';art.add(sea);
  water.mesh('江河及湖泊水波',false,true,watery('river',0x668e87));
  shoreline.mesh('海岸動態水花',false,false,watery('foam',0xb9ccc0,true));
  riverFoam.mesh('江河湖岸水花',false,false,watery('river-foam',0xb9ccc0,true));
  // 木料、夯土、石磚、灰瓦及屋脊，全部合併為少量 mesh。
  const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.7,1,1,7),log=new T.CylinderGeometry(1,1,1,7),ico=new T.IcosahedronGeometry(1,0),leaf=new T.IcosahedronGeometry(1,1),cone=new T.ConeGeometry(1,1,5);
  const box=(B,c,x,y,z,w,h,d,ry=0)=>B.shape(cube,c,x,y,z,w,h,d,ry);
  const cyl=(B,c,x,y,z,r,h,ry=0)=>B.shape(cylinder,c,x,y,z,r,h,r,ry);
  const palette=[{wall:0xb3a690,wood:0x63574d,roof:0x576b77,trim:0x465761,stone:0x8d8a80,flag:0x758798},{wall:0xb5ad8d,wood:0x65513d,roof:0x506d63,trim:0x455e50,stone:0x858b75,flag:0x81916f},{wall:0xc1ad91,wood:0x715846,roof:0x657872,trim:0x53685f,stone:0x94958a,flag:0x9a8071}];
  function bar(B,c,a,b,r){const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),mid=A.clone().addScaledVector(D,.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()),e=new T.Euler().setFromQuaternion(q);B.shape(log,c,mid.x,mid.y,mid.z,r,D.length(),r,e.y,e.z,e.x)}
  function roof(x,y,z,w,d,h,p){
    // 廡殿式曲面：低垂屋簷、向上收束的四坡與瓦列、脊飾。
    const rings=[[1,1,0],[.97,.81,.13],[.88,.56,.40],[.75,.28,.75],[.62,.025,1]];
    function corners([a,b,c]){return [[x-w*a/2,y+h*c,z-d*b/2],[x-w*a/2,y+h*c,z+d*b/2],[x+w*a/2,y+h*c,z+d*b/2],[x+w*a/2,y+h*c,z-d*b/2]]}
    for(let k=0;k<rings.length-1;k++){let A=corners(rings[k]),B=corners(rings[k+1]);for(let s=0;s<4;s++){let j=(s+1)%4;build.quad(A[s],A[j],B[j],B[s],shade(p.roof,1+(s===1?.06:-.02)+k*.045));bar(build,shade(p.trim,.92),A[s],A[j],.22);const n=Math.max(3,Math.round((s%2? w:d)*rings[k][0]/2.4));for(let i=0;i<=n;i++){let t=i/n,pt=(a,b)=>a.map((v,l)=>mix(v,b[l],t));let u=pt(A[s],A[j]),v=pt(B[s],B[j]);u[1]+=.16;v[1]+=.16;let dx=A[j][0]-A[s][0],dz=A[j][2]-A[s][2],len=Math.hypot(dx,dz)||1;dx=dx/len*.11;dz=dz/len*.11;build.quad([u[0]-dx,u[1],u[2]-dz],[u[0]+dx,u[1],u[2]+dz],[v[0]+dx,v[1],v[2]+dz],[v[0]-dx,v[1],v[2]-dz],shade(p.roof,1.20+(i%3)*.05))}}}
    const A=corners(rings[0]);for(let i=0;i<4;i++){let j=(i+1)%4;bar(build,p.wood,[A[i][0],A[i][1]-.28,A[i][2]],[A[j][0],A[j][1]-.28,A[j][2]],.42);bar(build,p.trim,A[i],[A[i][0]+(x-A[i][0])*.11,y+1.1,A[i][2]+(z-A[i][2])*.1],.37)}
    box(build,p.trim,x,y+h+.23,z,w*.65,.65,.85);for(let s of [-1,1]){bar(build,p.trim,[x+s*w*.30,y+h,z],[x+s*w*.35,y+h+1.0,z],.43);cyl(build,p.trim,x+s*w*.30,y+h+.66,z,.39,.53)}
  }
  // 獨立合批的窗紙與燈籠：仍附著於原陣營群組，使用原晝夜時間，不增加動態光源。
  // 木格、窗框與屋瓦保留原本非發光材質，只有窗紙及燈籠會亮。
  function lantern(x,y,z,p,size=1){
    box(build,p.wood,x,y+size*1.18,z,size*1.05,.22*size,size*1.05);
    cyl(build,p.wood,x,y+1.40*size,z,.085*size,.42*size);
    windowArt.shape(ico,0xc79b64,x,y,z,size*.78,size*1.02,size*.78);
    box(build,p.trim,x,y-size*1.06,z,size*.77,.18*size,size*.77);
  }
  function smallWindow(x,y,z,w,h,alongX,sign,p){
    const frame=alongX?[w+.35,h+.35,.25]:[.25,h+.35,w+.35];
    box(build,p.wood,x,y,z,...frame);
    const dx=alongX?0:sign*.15,dz=alongX?sign*.15:0;
    box(windowArt,0xa69a74,x+dx,y,z+dz,...(alongX?[w,h,.12]:[.12,h,w]));
    box(build,p.wood,x+dx*1.65,y,z+dz*1.65,...(alongX?[.20,h,.17]:[.17,h,.20]));
    box(build,p.wood,x+dx*1.65,y,z+dz*1.65,...(alongX?[w,.20,.17]:[.17,.20,w]));
  }
  function houseModel(X,Z,w,d,f,palace=false,type='home'){
    let p=palette[f],Y=terrainHeight(X,Z),B=build,H=palace?13:type==='tower'?17:type==='camp'?8:9+w*.13;
    windowArt.lock=f;
    let W=w-1.3,D=d-1.2;
    if(type==='camp'&&!palace){
      box(B,0xa89373,X,Y+.35,Z,w+1,.7,d+1);
      for(let side of [-1,1]){
        let xx=X+side*w*.23,ww=w*.41,dd=d*.74,yy=Y+.75,hh=5.6;
        let A=[xx-ww/2,yy,Z-dd/2],B2=[xx+ww/2,yy,Z-dd/2],C=[xx+ww/2,yy,Z+dd/2],D2=[xx-ww/2,yy,Z+dd/2],E=[xx,yy+hh,Z-dd/2],F=[xx,yy+hh,Z+dd/2];
        B.quad(A,D2,F,E,shade(0xb0a084,.94));B.quad(B2,E,F,C,shade(0xc2ad8a,1));B.tri(A,E,B2,color(0xaba087));B.tri(D2,C,F,color(0xb2a58a));
        bar(B,p.wood,E,F,.19);bar(B,p.wood,D2,F,.17);bar(B,p.wood,C,F,.17);
        box(B,0x655b4d,xx,Y+2,Z+dd/2+.2,1.7,2.7,.3);lantern(xx,Y+4.45,Z+dd/2+.76,p,.48);for(let j=-1;j<=1;j++){let z=Z-dd/2+j*2.4;bar(B,p.wood,[xx-ww/2,yy+.1,z],[xx,yy+hh,z],.07)}
      }
      for(let side of [-1,1])for(let j=0;j<5;j++){let z=Z-d*.42+j*d*.21;cyl(B,p.wood,X+side*w*.49,Y+1.5,z,.26,3);if(j<4)box(B,p.wood,X+side*w*.49,Y+2,z+d*.105,.28,.35,d*.23)}
      flag(X,Z-d*.42,f,8);return;
    }
    box(B,p.stone,X,Y+.68,Z,w+2,1.5,d+2);box(B,shade(p.stone,.84),X,Y+1.6,Z,w+.7,.65,d+.7);
    if(type==='tower'){
      box(B,p.wall,X,Y+6,Z,W*.77,10,D*.77);
      for(let s of [-1,1])for(let t of [-1,1])box(B,p.wood,X+s*W*.38,Y+10,Z+t*D*.38,.85,16,.85);
      box(B,p.wood,X,Y+12,Z,W,1.1,D);box(B,p.wall,X,Y+14.1,Z,W*.7,4,D*.7);
      for(const s of [-1,1]){
        smallWindow(X,Y+14.3,Z+s*(D*.35+.16),W*.31,2.3,true,s,p);
        smallWindow(X+s*(W*.35+.16),Y+14.3,Z,D*.31,2.3,false,s,p);
      }
    } else {
      box(B,p.wall,X,Y+1.8+H/2,Z,W,H,D);
      for(let s of [-1,1]){
        for(let u of [-.47,0,.47]){box(B,p.wood,X+u*W,Y+2+H/2,Z+s*(D/2+.08),.7,H,.62)}
        for(let t of [-.43,.43])box(B,p.wood,X+s*(W/2+.08),Y+2+H/2,Z+t*D,.62,H,.7);
        box(B,p.wood,X,Y+H+1.4,Z+s*(D/2+.2),W+1.4,.8,.8);box(B,p.wood,X+s*(W/2+.2),Y+H+1.4,Z,.8,.8,D+1.4);
        // 方格木窗與門樑。
        for(let j of [-1,1]){
          let xx=X+j*W*.31,yy=Y+H*.57+1.8,zz=Z+s*(D/2+.38),ww=W*.23,hh=H*.41;
          box(B,0x554c3d,xx,yy,zz,ww,hh,.42);
          box(windowArt,0xa69a74,xx,yy,zz+s*.22,ww-.65,hh-.65,.18);
          for(let k=-1;k<=1;k++)box(B,p.wood,xx+k*ww*.25,yy,zz+s*.34,.23,hh,.25);
          box(B,p.wood,xx,yy,zz+s*.34,ww,.23,.25);
          let xx2=X+s*(W/2+.4),zz2=Z+j*D*.26;box(B,p.wood,xx2,yy,zz2,.35,hh,D*.24);
          box(windowArt,0x96896c,xx2+s*.17,yy,zz2,.18,hh-.65,D*.24-.6);
          for(let k=-1;k<=1;k++)box(B,p.wood,xx2+s*.3,yy,zz2+k*D*.055,.24,hh,.2);
        }
        for(let k=-1;k<=1;k++){let tx=X+k*W*.36;box(B,p.wood,tx,Y+H+2.14,Z+s*(D/2+.15),.85,.8,1.32);box(B,p.wood,tx,Y+H+2.68,Z+s*(D/2+.3),1.25,.44,1.68)}
      }
      box(B,0x50483d,X,Y+1.8+H*.37,Z+D/2+.56,W*.26,H*.7,.5);box(B,p.wood,X,Y+1.8+H*.71,Z+D/2+.73,W*.32,.65,.78);
    }
    let roofY=Y+2.9+H;
    roof(X,roofY,Z,w+3,d+3,palace?7:5,p);
    if(palace){
      box(B,p.wall,X,roofY+5.8,Z,w*.59,4.5,d*.56);
      for(let j of [-1,1])for(let s of [-1,1])box(B,p.wood,X+j*w*.28,roofY+5.8,Z+s*d*.265,.8,5,.8);
      roof(X,roofY+8,Z,w*.69,d*.74,5.6,p);
      for(const s of [-1,1]){
        smallWindow(X,roofY+5.8,Z+s*(d*.28+.16),w*.19,2.5,true,s,p);
        smallWindow(X+s*(w*.295+.16),roofY+5.8,Z,d*.20,2.5,false,s,p);
      }
      for(let s of [-1,1]){let x=X+s*(W*.32);cyl(B,p.wood,x,Y+7.5,Z+D/2+1.3,.65,11);box(B,p.trim,x,Y+12.7,Z+D/2+1.35,2.4,.7,1.9);windowArt.shape(ico,0xd2a368,x,Y+10,Z+D/2+1.9,.8,1.1,.8)}
      box(B,p.trim,X,Y+H,Z+D/2+.95,W*.35,2.2,.6);box(B,0xc1a97d,X,Y+H,Z+D/2+1.3,W*.26,.20,.24);
      for(let i=0;i<3;i++)box(B,p.stone,X,Y+.35+i*.36,Z+d/2+3-i*.9,W*.38, .7+i*.72,2.7);
    }else if(type==='tower'){
      box(B,p.wood,X,Y+12.2,Z,W+1.5,.5,D+1.5);
      for(let s of [-1,1]){box(B,p.wood,X,Y+13.2,Z+s*D*.5,W+1,.34,.34);box(B,p.wood,X+s*W*.5,Y+13.2,Z,.34,.34,D+1)}
    }else if(type==='camp'){
      for(let s of [-1,1]){for(let k=0;k<4;k++)box(B,p.wood,X+s*W*.47,Y+2,Z-D*.36+k*D*.24,.38,3,.38);box(B,p.wood,X+s*W*.47,Y+2.5,Z,.35,.45,D*.9)}
    }
  }
  for(let i=0;i<homes.length;i++){let h=homes[i];build.lock=h.f;houseModel(h.x,h.z,h.w,h.d,h.f,h.w===34,i%9===3?'tower':i%9===6?'camp':'home')}build.lock=windowArt.lock=null;
  // 原地標：保持原物件 ID、位置、名稱和碰撞。城牆與糧倉改為更細緻的結構。
  function disposeObject(q){q.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});q.clear()}
  for(const l of landmarks){let {x,z,q,k,f}=l;build.lock=windowArt.lock=f;let y=terrainHeight(x,z),p=palette[f];q.position.y=k===2||k===4?waterY:y;
    if(k===5){disposeObject(q);let B=build;box(B,p.stone,x,y+3.8,z,15,7.6,10);
      for(let s of [-1,1]){box(B,p.stone,x+s*5.3,y+8,z,4,8,12);for(let j=0;j<3;j++)box(B,shade(p.stone,1.07),x+s*5.3,y+12.4,z-4+j*4,3.3,1.6,2.1)}
      box(B,0x4e5149,x,y+3.2,z+5.15,5.3,6.2,.45);box(B,p.wood,x,y+7.5,z+5.4,7.3,.8,.7);
      box(B,p.wall,x,y+12.6,z,13,5,10);roof(x,y+15.4,z,17,14,5,p);for(const s of [-1,1]){smallWindow(x,y+12.7,z+s*5.16,4.2,2.6,true,s,p);smallWindow(x+s*6.66,y+12.7,z,3.6,2.6,false,s,p);lantern(x+s*4.35,y+6.8,z+5.78,p,.8);}for(let s of [-1,1])for(let j=0;j<4;j++)box(B,shade(p.stone,.92),x+s*7.53,y+1+j*1.8,z,.24,.13,10);
    }else if(k===6){disposeObject(q);let B=build;box(B,p.stone,x,y+.75,z,17,1.5,14);for(let j=-1;j<=1;j++){let X=x+j*5;cyl(B,p.wood,X,y+4.5,z,2.15,6);for(let h=0;h<3;h++)cyl(B,p.trim,X,y+2.3+h*1.7,z,2.21,.19);B.shape(cone,0x8d8066,X,y+8.2,z,2.9,3,2.9);}roof(x,y+9.8,z,17,13,4.2,p);for(const s of [-1,1])lantern(x+s*6.4,y+7.8,z+4.5,p,.65);
    }else{if((k===2||k===4)&&q.children[0]?.isMesh){const oval=q.children[0];q.remove(oval);oval.geometry.dispose();oval.material.dispose()}q.traverse(m=>{if(m.isMesh){m.material.color.lerp(color(0x8c8877),.21);m.material.roughness=1;m.userData.original=m.material.color.clone()}})}
  }
  build.lock=windowArt.lock=null;
  function flag(x,z,f,H=10){let y=terrainHeight(x,z);const p=palette[f];cyl(build,p.wood,x,y+H/2,z,.28,H);BFlag(x,y+H-2,z,p.flag)}
  function BFlag(x,y,z,col){build.quad([x,y+1.5,z],[x+4.3,y+1.4,z+.7],[x+4,y-1.7,z+.8],[x,y-1.8,z],shade(col));box(build,0xc3b494,x+2,y+1.12,z+.38,4,.15,.12)}
  // 不在路中央增加碰撞物；旗幟、田畦、渡口、木橋都是既有通路上的視覺裝飾。
  for(const h of homes.filter(h=>h.w===34)){for(let s of [-1,1])flag(h.x+s*(h.w/2+1.5),h.z+h.d/2+1,h.f,14)}
  for(const r of roads){let pts=r.pts;for(let i=3;i<pts.length-3;i++){let [x,z]=pts[i];if(waterField(x,z)<3||terrainHeight(x,z)>.65||bridges.some(b=>Math.hypot(b.x-x,b.z-z)<34))continue;
    // 取淺水區兩岸的道路方向，橋面不改變二維通行。
    let a=pts[i-3],b=pts[i+3],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<8)continue;let ux=dx/l,uz=dz/l,half=12;
    while(half<23&&((waterField(x+ux*half,z+uz*half)>0)||(waterField(x-ux*half,z-uz*half)>0)))half+=2;
    if(half>=23||!walk(x,z)||!walk(x+ux*half,z+uz*half)||!walk(x-ux*half,z-uz*half))continue;
    if(owner(x+ux*half,z+uz*half)!==owner(x-ux*half,z-uz*half))continue;
    let deck=1.18,w=r.width+1.5;bridges.push({x,z,ux,uz,half,w,deck});
    pathArt.lock=owner(x,z);let yaw=Math.atan2(-uz,ux);
    for(let u=-half;u<half;u+=1.4){let X=x+ux*u,Z=z+uz*u,hy=Math.max(deck,terrainHeight(X,Z)+.1);box(pathArt,shade(0x8f7657,.88+hash(u,x)*.25),X,hy-.12,Z,1.31,.42,w,yaw)}
    for(let side of [-1,1])for(let u=-half+1;u<half;u+=4.5){let X=x+ux*u-uz*side*(w/2-.2),Z=z+uz*u+ux*side*(w/2-.2),Y=Math.max(deck,terrainHeight(X,Z)+.1);cyl(pathArt,0x74634f,X,Y+1.2,Z,.26,2.4)}
    // 原道路上只加低木欄，左右端保留出入口。
    for(let side of [-1,1])for(let u=-half+1;u<half-4;u+=4.5){let A=[x+ux*u-uz*side*(w/2-.2),deck+2,z+uz*u+ux*side*(w/2-.2)],B=[A[0]+ux*4.4,A[1],A[2]+uz*4.4];bar(pathArt,0x81705a,A,B,.19)}
  pathArt.lock=null;}}
  // 細窄土路使用與地形一致的可見曲線，避免單靠低解析網格的色塊。
  for(const r of roads)for(let i=1;i<r.pts.length;i++){
    const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    if(waterField(mx,mz)>-2||!walk(mx,mz)||terrainHeight(mx,mz)<.9)continue;
    const w=r.width*.34,ux=-dz/l*w,uz=dx/l*w;
    const f=owner(mx,mz);if([[a[0]+ux,a[1]+uz],[a[0]-ux,a[1]-uz],[b[0]+ux,b[1]+uz],[b[0]-ux,b[1]-uz]].some(([x,z])=>owner(x,z)!==f))continue;
    const P=(X,Z)=>[X,terrainHeight(X,Z)+.18,Z];
    const c=shade(0xa6977d,.96+hash(mx,mz,2)*.075);
    pathArt.quad(P(a[0]+ux,a[1]+uz),P(b[0]+ux,b[1]+uz),P(b[0]-ux,b[1]-uz),P(a[0]-ux,a[1]-uz),c);
  }
  // 泥路的細小砂石與雙側淺車轍；不另做擋路的幾何道路。
  for(const r of roads)for(let j=0;j<r.pts.length;j+=2){let [x,z]=r.pts[j];if(terrainHeight(x,z)<.8||!walk(x,z))continue;let dx=(hash(x,z)-.5)*r.width*.8,dz=(hash(x,z,4)-.5)*r.width*.8;let X=x+dx,Z=z+dz;detail.shape(ico,0xa79b83,X,terrainHeight(X,Z)+.06,Z,.22,.09,.35)}
  // 水岸聚落旁的低木渡口及田園，盡量避開任務觸發點。
  const events=[...posCache.values()].map(p=>[p.a,p.b]);for(const [x,z] of hubs)events.push([x,z]);
  const eventGap=(x,z)=>events.every(([a,b])=>Math.hypot(a-x,b-z)>16);
  const staticGap=(x,z,r=4)=>blocks.every(([a,b,w,d])=>Math.abs(x-a)>w+r||Math.abs(z-b)>d+r);
  function field(x,z){let y=terrainHeight(x,z);for(let i=-2;i<=2;i++){let xx=x+i*1.5;for(let j=-3;j<=3;j++){let zz=z+j*1.55;if(!walk(xx,zz))continue;box(detail,0x8c795a,xx,terrainHeight(xx,zz)+.03,zz,1.28,.16,1.46);detail.shape(cone,0x96965a,xx,terrainHeight(xx,zz)+.62,zz,.31,1.1,.31)}}}
  for(const o of outposts){let {x,z,f}=o;if(staticGap(x,z,4)&&eventGap(x,z)&&roadDist(x,z)>2){if(f===0)field(x,z);if(f===1)rockPile(x,z,4);if(f===2&&waterField(x,z)>-8){for(let j=0;j<8;j++){let X=x,Z=z+j*1.15;box(pathArt,0x8b765b,X,Math.max(waterY+.2,terrainHeight(X,Z)+.24),Z,5,.42,1.05)}for(let s of [-1,1])cyl(pathArt,0x625746,x+s*2.1,waterY+1,z+7,.26,2.2)}}}
  function rockPile(x,z,r=3){for(let j=0;j<3;j++){let X=x+(hash(x,j)-.5)*r*1.1,Z=z+(hash(z,j,3)-.5)*r;let a=r*(.36+hash(x+Z,j)*.38);forest.shape(ico,shade(0x8a8e7d,.8+hash(X,Z)*.22),X,terrainHeight(X,Z)+a*.38,Z,a,a*.72,a*.8,hash(X,Z)*6.28)}}
  for(const p of rocks)if(roadDist(p.x,p.z)>2&&eventGap(p.x,p.z))rockPile(p.x,p.z,3.1);
  const treeSites=[];
  function treeModel(x,z,f,k,sc=1){
    if(waterField(x,z)>-2||shore(x,z)<8)return;
    forest.lock=f;let y=terrainHeight(x,z),h=(7+hash(x,z,4)*6)*sc,r=(3.4+hash(x,z,6)*2)*sc,rot=hash(x,z)*6.28;
    let p=f===1?[0x4c694d,0x5a7652,0x71845b,0x809267]:f===0?[0x607354,0x72815a,0x819063,0x8e9b70]:[0x546f59,0x67866c,0x769177,0x879d7d];
    if(k%5===0&&f!==2){cyl(forest,0x6b604a,x,y+h*.43,z,.43*sc,h*.86);for(let j=0;j<3;j++)forest.shape(cone,p[j],x+(hash(x,j)-.5)*sc,y+h*.51+j*h*.21,z,r*(1-j*.19),h*.72,r*(1-j*.19),rot+j*.53)}
    else{
      cyl(forest,0x6d5f49,x,y+h*.39,z,.66*sc,h*.78);for(let j=0;j<3;j++){let a=rot+j*2.1;bar(forest,0x6f6049,[x,y+h*.48,z],[x+Math.cos(a)*r*.58,y+h*.78,z+Math.sin(a)*r*.58],.23*sc)}
      forest.shape(ico,p[0],x,y+h*.8,z,r*.98,r*.70,r*.95,rot);
      for(let j=0;j<5;j++){let a=rot+j*2.4,R=r*(.38+hash(x+j,z)*.4);forest.shape(ico,p[1+j%3],x+Math.cos(a)*R,y+h*.86+r*(hash(x,z+j)*.55-.07),z+Math.sin(a)*R,r*(.56+hash(j,z)*.2),r*(.55+hash(x,j)*.22),r*.7,a)}
      forest.shape(ico,p[3],x-.23*r,y+h+r*.25,z+r*.12,r*.68,r*.52,r*.6,rot);
    }
    treeSites.push([x,z,r]);forest.lock=null;
  }
  // 原位置保留，再用非規律群落補足自然森林；避開道路、入口及事件區。
  for(const tr of trees){let {x,z,f,k}=tr;if(roadDist(x,z)>2&&eventGap(x,z)&&staticGap(x,z,2))treeModel(x,z,f,k,.75+hash(x,z)*.45)}
  for(let i=0;i<18000&&treeSites.length<670;i++){
    let x=(rand()-.5)*910,z=(rand()-.5)*850;
    if(!insideCoast(x,z)||shore(x,z)<10||waterField(x,z)>-5||!eventGap(x,z)||!staticGap(x,z,5)||roadDist(x,z)<4)continue;
    const density=fbm(x/52,z/52),west=gaussian(x,z,-240,125,210,240),n=rand();if(n>clamp((density-.34)*1.45+west*.55))continue;
    if(treeSites.some(([a,b,r])=>Math.hypot(x-a,z-b)<r+(west>.43?2.1:4.4)))continue;
    treeModel(x,z,owner(x,z),Math.floor(rand()*10),.72+rand()*.68);
  }
  // 小片不規則草叢、野花、碎岩，低矮物件不會遮住任務或新增碰撞。
  for(let i=0;i<3600;i++){let x=(rand()-.5)*910,z=(rand()-.5)*850;
    if(!insideCoast(x,z)||shore(x,z)<4||!staticGap(x,z,1)||roadDist(x,z)<1.5||waterField(x,z)>-3||!eventGap(x,z))continue;
    if(rand()>fbm(x/41,z/41)*.8+.16)continue;let y=terrainHeight(x,z),s=.65+rand()*.8,grass=owner(x,z)===1?0x677f55:0x788b5b;
    for(let j=0;j<3;j++)detail.shape(cone,shade(grass,.85+rand()*.3),x+(j-1)*.34*s,y+.45*s,z+(rand()-.5)*.7,.23*s,.9*s,.21*s,rand()*6.28,(j-1)*.28);
    if(i%8===0){cyl(detail,0x7b8358,x,y+.61,z,.075,1.2);detail.shape(ico,[0xcbb68c,0xc9b5aa,0xd5cca8][i%3],x,y+1.19,z,.27,.2,.27)}
    if(i%23===0)detail.shape(ico,0x96988a,x,y+.38,z,.8,.48,.56,rand()*6.28);
  }
  for(let i=0;i<2350;i++){let x=(rand()-.5)*880,z=(rand()-.5)*800;if(!insideCoast(x,z)||waterField(x,z)<-4||waterField(x,z)>0||!staticGap(x,z,1)||roadDist(x,z)<2||!eventGap(x,z))continue;let y=Math.max(waterY-.17,terrainHeight(x,z));for(let j=0;j<4;j++){let X=x+(rand()-.5)*1.7,Z=z+(rand()-.5)*1.7,h=1.2+rand()*1.6;cyl(detail,0x7b8864,X,y+h*.47,Z,.075,h);if(j%2===0)detail.shape(ico,0x9e9271,X,y+h,Z,.16,.4,.16)}}
  build.mesh('城門・屋舍・瞭望塔・軍營',true,true);
  const litWindows=windowArt.mesh('夜間窗紙與燈籠',true,true,new T.MeshStandardMaterial({
    vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide,
    emissive:0xffb45d,emissiveIntensity:0
  }));
  // 三國各一個發光批次；不用逐幢新增 PointLight，也不需要額外的燈光陰影。
  forest.mesh('不規則林冠與山石',true,true);
  detail.mesh('草叢・野花・田畦',false,true);
  pathArt.mesh('泥道・渡口・木橋',false,true);
  // 地形射線命中與玩家腳底高度同步；橋面同時參與地面選點。
  function pick(raycaster){
    const ray=raycaster.ray,o=ray.origin,d=ray.direction;
    if(d.y>=-1e-5)return null;
    let t0=Math.max(0,(highest-o.y)/d.y),t1=Math.max(t0,(-3-o.y)/d.y),dt=Math.min(3.5,1.8/Math.max(.15,-d.y));
    const diff=t=>{let x=o.x+d.x*t,z=o.z+d.z*t;return o.y+d.y*t-height(x,z)};
    let prev=t0,above=diff(prev);
    for(let t=t0+dt;t<=t1+dt;t+=dt){let v=Math.min(t,t1),next=diff(v);if(above>=0&&next<=0){let lo=prev,hi=v;for(let i=0;i<15;i++){let mid=(lo+hi)*.5;if(diff(mid)>0)lo=mid;else hi=mid}let x=o.x+d.x*hi,z=o.z+d.z*hi;if(insideCoast(x,z))return new T.Vector3(x,height(x,z),z)}prev=v;above=next;if(v===t1)break}
    return null;
  }
  let lastActive=-1;
  function update(t,day,night,active){
    waveUniforms.uTime.value=t%20000;waveUniforms.uDay.value=day;
    // 黃昏漸亮、深夜暖黃發光，清晨漸熄。未選取的領土仍保留較柔和的夜色窗光。
    const lightLevel=smooth(.18,.85,clamp(Number.isFinite(night)?night:1-day));
    for(const m of litWindows)m.material.emissiveIntensity=lightLevel*(m.userData.region===active?1.28:.72);
    if(!Number.isInteger(active)||active<0||active>2)return;
    // 原本的 9 單位升高、0.12 緩動、非所在區域灰階提示。
    for(let f=0;f<3;f++){const q=regions[f];q.position.y+=((f===active?9:0)-q.position.y)*.12;regionTint[f].value=f===active?0:.9}
    if(lastActive!==active){for(const l of landmarks)l.q.traverse(m=>{if(!m.isMesh||!m.userData.original)return;const o=m.userData.original;const gray=(o.r+o.g+o.b)/3;m.material.color.copy(o);if(l.f!==active)m.material.color.lerp(new T.Color(gray,gray,gray),.9)});lastActive=active}
  }
  return {height,pick,update,groundMesh:groundMeshes[0],groundMeshes,artByRegion,regionTint,art,stats:{houses:homes.length,trees:treeSites.length,roads:roads.length,bridges:bridges.length,landmarks:landmarks.length}};
}
window.SGWorldArt={create};
})();
