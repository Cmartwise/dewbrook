// =====================================================================
//  Presentation: battle wipes, keeper party orbs, draining HP, element
//  effects, the painted valley map, and small signs of life in the world
// =====================================================================
// ---------- extra sounds ----------
{const _s=sfx;sfx=function(k){if(!AU.ctx||!OPT.sfx)return _s(k);const t=AU.ctx.currentTime+0.01,d=AU.fx;
  switch(k){case 'fire':noiseHit(d,t,0.45,{vol:0.12,lp:1400});tone(d,t,0.3,140,{wave:'sq50',vol:0.04,slide:0.6});return;
    case 'splash':noiseHit(d,t,0.3,{vol:0.12,hp:2500});tone(d,t,0.15,900,{wave:'sine',vol:0.06,slide:0.4});return;
    case 'rock':noiseHit(d,t,0.2,{vol:0.18,lp:500});kick(d,t,0.2);return;
    case 'wind':noiseHit(d,t,0.5,{vol:0.07,hp:3500});return;
    case 'leaf':noiseHit(d,t,0.35,{vol:0.06,hp:4500});tone(d,t,0.2,1200,{wave:'sq12',vol:0.025,slide:1.5});return;
    case 'mind':[0,7,12,7].forEach((x,i)=>tone(d,t+i*0.07,0.1,79+x,{wave:'sine',vol:0.05}));return;
    case 'flap':noiseHit(d,t,0.12,{vol:0.05,hp:2000});noiseHit(d,t+0.1,0.12,{vol:0.04,hp:2000});return;
    case 'wipe':[0,1,2].forEach(i=>tone(d,t+i*0.12,0.09,i%2?1046:784,{wave:'sq25',vol:0.06}));return}
  return _s(k)}}
// ---------- element effects (replaces the plain projectile) ----------
const FXM=(c,op=1)=>new THREE.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthWrite:op>=1});
function fxAdd(geo,mat,p){const m=new THREE.Mesh(geo,mat);m.position.copy(p);scene.add(m);return m}
const fxClean=a=>a.forEach(x=>{const m=Array.isArray(x)?x[0]:x;scene.remove(m);m.material.dispose&&m.material.dispose()});
const ELFX={fire:'fire',water:'splash',grass:'leaf',storm:'zap',stone:'rock',earth:'rock',sky:'wind',mind:'mind',spirit:'mind',venom:'splash',swarm:'leaf',might:'hit'};
projFx=async function(from,to,el){sfx(ELFX[el]||'zap');if(inBattle&&!OPT.anim){await wait(120);return}
  const a=from.position.clone().setY(0.7),b=to.position.clone().setY(0.6),parts=[],dir=b.clone().sub(a);
  if(el==='fire'){for(let i=0;i<14;i++)parts.push([fxAdd(new THREE.SphereGeometry(0.09+Math.random()*0.1,8,6),FXM(i%3?0xff8a3d:0xffd24a),a),Math.random()*0.35,(Math.random()-0.5)*0.4]);
    await tween(0.55,k=>parts.forEach(([m,dl,o])=>{const kk=Math.min(1,Math.max(0,(k-dl)/(1-0.35)));m.position.lerpVectors(a,b,kk);m.position.y+=Math.sin(kk*Math.PI)*0.4+o*kk;m.scale.setScalar(1+kk)}));fxClean(parts);parts.length=0;
    for(let i=0;i<10;i++){const c=fxAdd(new THREE.ConeGeometry(0.12,0.5,6),FXM(i%2?0xff6a2a:0xffc14a,0.9),b.clone().add(new THREE.Vector3((Math.random()-0.5)*0.8,-0.5,(Math.random()-0.5)*0.8)));parts.push([c,Math.random()*0.3])}
    await tween(0.55,k=>parts.forEach(([m,dl])=>{const kk=Math.max(0,k-dl)/(1-dl);m.position.y=-0.2+kk*1.4;m.scale.set(1-kk*0.7,1+kk,1-kk*0.7);m.material.opacity=0.9*(1-kk)}));fxClean(parts);return}
  if(el==='water'||el==='venom'){const col=el==='water'?0x6fd0f5:0xb36ad9;for(let i=0;i<12;i++)parts.push([fxAdd(new THREE.SphereGeometry(el==='venom'?0.13:0.1,8,6),FXM(col,0.9),a),i*0.03,(Math.random()-0.5)*0.3]);
    await tween(0.5,k=>parts.forEach(([m,dl,o])=>{const kk=Math.min(1,Math.max(0,(k-dl)/(1-0.33)));m.position.lerpVectors(a,b,kk);m.position.y+=Math.sin(kk*Math.PI)*0.6;m.position.x+=o*Math.sin(kk*Math.PI)}));fxClean(parts);parts.length=0;
    const ring=fxAdd(new THREE.TorusGeometry(0.35,0.07,6,24),FXM(col,0.8),b.clone().setY(0.1));ring.rotation.x=Math.PI/2;parts.push(ring);
    const drops=[];for(let i=0;i<10;i++){const m=fxAdd(new THREE.SphereGeometry(0.08,6,5),FXM(col,0.9),b);m.userData.v=new THREE.Vector3((Math.random()-0.5)*2,2+Math.random()*1.5,(Math.random()-0.5)*2);drops.push(m)}
    await tween(0.5,k=>{ring.scale.setScalar(1+k*3);ring.material.opacity=0.8*(1-k);drops.forEach(m=>{const v=m.userData.v;m.position.set(b.x+v.x*k*0.5,0.6+v.y*k*0.5-4*k*k*0.5,b.z+v.z*k*0.5)})});fxClean(parts.concat(drops));return}
  if(el==='grass'||el==='swarm'){const leafG=new THREE.SphereGeometry(0.17,6,4);leafG.scale(1,0.25,0.55);
    for(let i=0;i<12;i++){const m=fxAdd(leafG,FXM(el==='swarm'?(i%2?0x9ccf3a:0x6a8a2a):(i%2?0x7cd65a:0x4fa83a)),a);parts.push([m,i*0.035,Math.random()*6])}
    await tween(0.7,k=>parts.forEach(([m,dl,ph])=>{const kk=Math.min(1,Math.max(0,(k-dl)/(1-0.42)));m.position.lerpVectors(a,b,kk);m.position.x+=Math.cos(ph+kk*9)*0.35*(1-kk);m.position.y+=Math.sin(ph+kk*9)*0.35*(1-kk);m.rotation.set(kk*12+ph,kk*8,ph)}));fxClean(parts);return}
  if(el==='storm'){const pts=[];let p=b.clone().setY(4.5);pts.push(p.clone());for(let i=0;i<7;i++){p=p.clone();p.y-=0.6;p.x+=(Math.random()-0.5)*0.5;p.z+=(Math.random()-0.5)*0.5;pts.push(p.clone())}pts[pts.length-1].copy(b);
    const segs=[];for(let i=0;i<pts.length-1;i++){const s=pts[i],e=pts[i+1],l=s.distanceTo(e),m=fxAdd(new THREE.CylinderGeometry(0.08,0.08,l,5),FXM(0xfff27a),s.clone().add(e).multiplyScalar(0.5));m.lookAt(e);m.rotateX(Math.PI/2);segs.push(m)}
    const fl=byId('fade');const o=fl.style.opacity,bg=fl.style.background;fl.style.transition='none';fl.style.background='#fff';fl.style.opacity=0.55;
    await tween(0.45,k=>{segs.forEach(m=>m.visible=Math.floor(k*14)%3!==2);fl.style.opacity=0.55*(1-k)});fl.style.opacity=o;fl.style.background=bg;setTimeout(()=>fl.style.transition='',30);fxClean(segs);return}
  if(el==='stone'||el==='earth'){if(el==='earth'){const ring=fxAdd(new THREE.TorusGeometry(0.3,0.08,6,20),FXM(0xb08a4a,0.85),a.clone().setY(0.05));ring.rotation.x=Math.PI/2;
      await tween(0.4,k=>{ring.position.lerpVectors(a.clone().setY(0.05),b.clone().setY(0.05),k);ring.scale.setScalar(1+k)});fxClean([ring])}
    for(let i=0;i<(el==='stone'?6:7);i++){const m=fxAdd(el==='stone'?new THREE.DodecahedronGeometry(0.24+Math.random()*0.12,0):new THREE.ConeGeometry(0.18,0.9,5),FXM(el==='stone'?(i%2?0x8f9cae:0x7a879a):0xa0784a),b.clone());
      const o=new THREE.Vector3((Math.random()-0.5)*1.0,0,(Math.random()-0.5)*1.0);m.userData={o,dl:Math.random()*0.35};parts.push(m)}
    await tween(0.6,k=>parts.forEach(m=>{const kk=Math.min(1,Math.max(0,(k-m.userData.dl)/0.65));const o=m.userData.o;
      if(el==='stone'){m.position.set(b.x+o.x,0.2+3.5*(1-kk*kk),b.z+o.z);m.rotation.x=kk*6}else{m.position.set(b.x+o.x,-0.3+Math.sin(kk*Math.PI)*0.6,b.z+o.z)}}));fxClean(parts);return}
  if(el==='mind'||el==='spirit'){const col=el==='mind'?0xff8ac0:0x8a6ad9;for(let i=0;i<4;i++){const r=fxAdd(new THREE.TorusGeometry(0.5,0.04,6,28),FXM(col,0.8),b.clone().setY(0.7));parts.push([r,i*0.15])}
    await tween(0.8,k=>parts.forEach(([r,dl])=>{const kk=Math.max(0,Math.min(1,(k-dl)/0.55));r.scale.setScalar(1.6-kk*1.4);r.material.opacity=0.8*Math.sin(kk*Math.PI);r.rotation.set(Math.PI/2+Math.sin(k*6)*0.3,k*3,0)}));fxClean(parts.map(x=>x[0]));return}
  if(el==='sky'){for(let i=0;i<5;i++){const r=fxAdd(new THREE.TorusGeometry(0.35+i*0.08,0.025,4,24,Math.PI*1.2),FXM(0xeef6ff,0.8),a);parts.push([r,i*0.06])}
    await tween(0.55,k=>parts.forEach(([r,dl])=>{const kk=Math.max(0,Math.min(1,(k-dl)/0.7));r.position.lerpVectors(a,b,kk);r.rotation.set(Math.PI/2,0,kk*10);r.material.opacity=0.8*(1-kk*0.6)}));fxClean(parts.map(x=>x[0]));return}
  // normal / might / typeless: a bright impact star at the target
  const star=[];for(let i=0;i<8;i++){const m=fxAdd(new THREE.ConeGeometry(0.09,0.7,4),FXM(el==='might'?0xff9a3d:0xfff6d8,0.95),b);const a2=i/8*Math.PI*2;m.rotation.z=a2;m.userData.a=a2;star.push(m)}
  await tween(0.3,k=>star.forEach(m=>{const r=0.2+k*0.5;m.position.set(b.x+Math.sin(m.userData.a)*-r,b.y+Math.cos(m.userData.a)*r,b.z+0.2);m.material.opacity=0.95*(1-k)}));fxClean(star)};
// ---------- battle start: flashes, then a wipe ----------
const wipeEl=document.createElement('div');wipeEl.id='wipe';document.body.appendChild(wipeEl);
async function battleWipe(trainer){sfx('wipe');wipeEl.innerHTML='';wipeEl.className='';wipeEl.style.display='block';
  for(let i=0;i<3;i++){wipeEl.style.background='rgba(255,255,255,.85)';await wait(70);wipeEl.style.background='rgba(20,20,40,.55)';await wait(70)}
  wipeEl.style.background='transparent';
  if(trainer){wipeEl.innerHTML='<div class="iris"></div>'}else{wipeEl.innerHTML=Array.from({length:8},(_,i)=>`<i style="top:${i*12.5}%;${i%2?'right':'left'}:0;animation-delay:${i*0.04}s" class="${i%2?'r':'l'}"></i>`).join('')}
  await wait(trainer?620:640);
  const f=byId('fade');f.style.transition='none';f.style.background='#000';f.style.opacity=1;await wait(30);f.style.transition='';wipeEl.style.display='none';wipeEl.innerHTML=''}
// ---------- party orbs for keeper battles, and HP that counts down ----------
const batEl=byId('bat');const pbF=document.createElement('div'),pbM=document.createElement('div');pbF.id='foeBalls';pbM.id='myBalls';pbF.className=pbM.className='pballs';batEl.appendChild(pbF);batEl.appendChild(pbM);
function ballsHTML(list){let h='';for(let i=0;i<6;i++){const m=list[i];h+=m?`<i class="${m.hp<=0?'ko':m.status?'st':'ok'}"></i>`:'<i class="em"></i>'}return h}
let hpShown=null,hpMon=null,hpAnim=0;
{const _u=updBars;updBars=function(me,foe){_u(me,foe);
  const tr=B&&B.foes&&!B.wild;pbF.style.display=tr?'flex':'none';pbM.style.display=tr?'flex':'none';if(tr){pbF.innerHTML=ballsHTML(B.foes);pbM.innerHTML=ballsHTML(S.party)}
  if(me!==hpMon||hpShown==null){hpMon=me;hpShown=me.hp;return}
  const from=hpShown,to=Math.max(0,me.hp);if(from===to)return;const id=++hpAnim,t0=performance.now(),dur=Math.min(900,120+Math.abs(to-from)*18);
  const st=()=>{if(id!==hpAnim)return;const k=Math.min(1,(performance.now()-t0)/dur);hpShown=Math.round(from+(to-from)*k);myHpT.textContent=hpShown+' / '+me.mhp;if(k<1)requestAnimationFrame(st)};myHpT.textContent=from+' / '+me.mhp;st()}}
// ---------- the valley map ----------
const MAP_VOFF={forest:{x:-69-130,z:-232+260}};   // Ashwood Forest is drawn beside Juniper Trail, where it lies
const MAP_COL={T:'#3f7a3a',C:'#2f5a2f','.':'#a8d77f',G:'#6fb24a',P:'#ead6a0',W:'#5bb0e0',L:'#8f9b5a',F:'#b58a5a',f:'#c9e39a',K:'#4a3a2a',R:'#8a97a8',X:'#3f7a3a',M:'#a8916c',S:'#ead6a0',B:'#e9e4da',Y:'#d96a86','<':'#8f9b5a','>':'#8f9b5a'};
const MAP_LBL={pallet:['Dewbrook',1],viridian:['Juniper Vale',1],crag:['Bluestone Crag',1],route:['Mistwood Path',0],route22:["Keeper's Way",0],route2:['Juniper Trail',0],forest:['Ashwood Forest',0],route3:['Stonestep Road',0,16],route4:['Moonfoot Trail',0,16]};
function mapVirt(x,z){const m=mapAt(x,z);if(m&&m.cave&&typeof R4_CAVE!=='undefined')return{x:R4_CAVE.x,z:R4_CAVE.z};const o=m&&MAP_VOFF[m.id];return o?{x:x+o.x,z:z+o.z}:{x,z}}
function heroOutPos(){if(where==='out')return {x:hero.position.x,z:hero.position.z};let r=where;
  for(let d=0;d<4;d++){const p=portals.find(q=>q.room===r&&q.to&&q.to.room==='out');if(p)return {x:p.to.x,z:p.to.z};const q=portals.find(q=>q.room===r&&q.to&&q.to.room!==r);if(!q)break;r=q.to.room}
  return S.pos&&S.pos.room==='out'?{x:S.pos.x,z:S.pos.z}:{x:0,z:0}}
mapHTML=function(){const p=heroOutPos(),m=mapAt(p.x,p.z);return `<h2>Map of the Valley</h2><p class="meta">${m?m.name:''}</p><div id="mapWrap" style="position:relative;margin:0 auto;width:fit-content"><canvas id="mapCv" style="display:block;border-radius:12px;max-width:100%"></canvas><div id="mapYou"></div></div>`};
drawMap=function(){const c=byId('mapCv');if(!c)return;let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;
  MAPS.forEach(m=>{if(m.cave)return;const o=MAP_VOFF[m.id]||{x:0,z:0};X0=Math.min(X0,m.x0+o.x);X1=Math.max(X1,m.x0+o.x+m.w*T);Z0=Math.min(Z0,m.z0+o.z);Z1=Math.max(Z1,m.z0+o.z+m.h*T)});
  const pad=10,sc=Math.min(420/(X1-X0),640/(Z1-Z0));c.width=Math.ceil((X1-X0)*sc+pad*2);c.height=Math.ceil((Z1-Z0)*sc+pad*2);const x=c.getContext('2d');
  x.fillStyle='#e9dcb8';x.fillRect(0,0,c.width,c.height);const px=v=>pad+(v-X0)*sc,pz=v=>pad+(v-Z0)*sc,ts=T*sc;
  MAPS.forEach(m=>{if(m.cave)return;const o=MAP_VOFF[m.id]||{x:0,z:0};for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){const ch=m.rows[ty][tx];x.fillStyle=MAP_COL[ch]||'#a8d77f';x.fillRect(px(m.x0+o.x+tx*T),pz(m.z0+o.z+ty*T),ts+0.6,ts+0.6)}});
  solids.filter(s=>s.room==='out'&&(s.x1-s.x0)>2.5).forEach(s=>{const a=mapVirt((s.x0+s.x1)/2,(s.z0+s.z1)/2),w=s.x1-s.x0,d=s.z1-s.z0;x.fillStyle='#c46b4a';x.strokeStyle='#5a2d18';x.lineWidth=1.2;
    x.fillRect(px(a.x-w/2),pz(a.z-d/2),w*sc,d*sc);x.strokeRect(px(a.x-w/2),pz(a.z-d/2),w*sc,d*sc)});
  // gate passages between Juniper Trail and the forest
  x.strokeStyle='rgba(90,60,30,.55)';x.setLineDash([3,3]);x.lineWidth=2;MAPS.filter(m=>m.id==='forest').forEach(m=>{const o=MAP_VOFF.forest;x.strokeRect(px(m.x0+o.x)-2,pz(m.z0+o.z)-2,m.w*ts+4,m.h*ts+4)});x.setLineDash([]);
  MAPS.forEach(m=>{const L=MAP_LBL[m.id];if(!L)return;const o=MAP_VOFF[m.id]||{x:0,z:0},cx=px(m.x0+o.x+m.w*T/2),cz=pz(m.z0+o.z+m.h*T/2)+(L[2]||0);
    x.font=L[1]?'700 15px Fredoka,sans-serif':'italic 600 12px Fredoka,sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(255,250,235,.95)';x.fillStyle=L[1]?'#3b2a1a':'#5a4a3a';
    x.strokeText(L[0],cx,cz);x.fillText(L[0],cx,cz)});
  if(typeof R4_CAVE!=='undefined'){const cx=px(R4_CAVE.x),cz=pz(R4_CAVE.z)-10;x.font='700 13px Fredoka,sans-serif';x.textAlign='center';x.lineWidth=4;x.strokeStyle='rgba(255,250,235,.95)';x.fillStyle='#3b2a1a';x.strokeText('Moonfall Mt.',cx,cz);x.fillText('Moonfall Mt.',cx,cz)}
  const p=heroOutPos(),v=mapVirt(p.x,p.z),you=byId('mapYou');if(you){you.style.left=(px(v.x)/c.width*100)+'%';you.style.top=(pz(v.z)/c.height*100)+'%'}};
// ---------- world life: wandering folk, footstep dust, birds ----------
[valeKid,valeKid2,valeWalker,routeKid,cragGirl,cragMan,cragGardener].forEach(n=>{if(!n)return;n.beh='idle';n.wander={hx:n.p.position.x,hz:n.p.position.z,next:1+Math.random()*3}});
function wanderStep(dt){if(where!=='out'||storyFrozen())return;for(const n of npcs){const w=n.wander;if(!w||n.room!=='out'||n.hold||n.target||n.hidden)continue;
  if(Math.hypot(hero.position.x-n.p.position.x,hero.position.z-n.p.position.z)<2.2){w.next=Math.max(w.next,1.5);continue}if((w.next-=dt)>0)continue;w.next=1.5+Math.random()*3;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]].sort(()=>Math.random()-0.5);for(const[dx,dz]of dirs){const x=n.p.position.x+dx*T,z=n.p.position.z+dz*T;
    if(Math.hypot(x-w.hx,z-w.hz)>T*2.1)continue;if(!walkable(x,z))continue;if(Math.hypot(hero.position.x-x,hero.position.z-z)<1.3)continue;
    if(npcs.some(o=>o!==n&&o.room==='out'&&Math.hypot(o.p.position.x-x,o.p.position.z-z)<1.1))continue;
    n.target={x,z,sp:1.7,res:()=>{n.ry0=n.p.rotation.y}};break}}}
const dustM=[],dustG=new THREE.SphereGeometry(0.12,8,6);for(let i=0;i<14;i++){const m=new THREE.Mesh(dustG,new THREE.MeshBasicMaterial({color:0xe8dcc0,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);dustM.push({m,life:0})}
let dustT=0,lastHP=new THREE.Vector3();
function dustStep(dt){const sp=hero.position.distanceTo(lastHP)/Math.max(dt,1e-3);lastHP.copy(hero.position);
  if(where==='out'&&!inBattle&&sp>2.5&&hero.position.y<0.05&&(dustT-=dt)<=0){dustT=0.16;const d=dustM.find(x=>x.life<=0);if(d){d.life=0.55;d.m.visible=true;d.m.position.set(hero.position.x+(Math.random()-0.5)*0.3,0.08,hero.position.z+(Math.random()-0.5)*0.3)}}
  dustM.forEach(d=>{if(d.life<=0)return;d.life-=dt;const k=1-d.life/0.55;d.m.scale.setScalar(0.7+k*1.8);d.m.position.y=0.08+k*0.25;d.m.material.opacity=0.45*(1-k);if(d.life<=0)d.m.visible=false})}
const BIRDS=[];
function makeBird(col){const g=new THREE.Group(),b=new THREE.Group();g.add(b);
  const body=new THREE.Mesh(new THREE.SphereGeometry(0.11,10,8),new THREE.MeshToonMaterial({color:col,gradientMap:gm}));body.scale.set(1,0.85,1.35);b.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(0.075,10,8),body.material);head.position.set(0,0.1,0.12);b.add(head);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(0.025,0.07,6),new THREE.MeshToonMaterial({color:0xe8a33d,gradientMap:gm}));beak.rotation.x=Math.PI/2;beak.position.set(0,0.09,0.2);b.add(beak);
  const eyeM=new THREE.MeshBasicMaterial({color:0x1a1a22});[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(0.014,6,5),eyeM);e.position.set(s*0.05,0.12,0.17);b.add(e)});
  const wings=[-1,1].map(s=>{const w=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),new THREE.MeshToonMaterial({color:new THREE.Color(col).multiplyScalar(0.8),gradientMap:gm}));w.scale.set(0.3,0.7,1.1);w.position.set(s*0.1,0.02,-0.02);b.add(w);return w});
  const tail=new THREE.Mesh(new THREE.ConeGeometry(0.05,0.14,4),body.material);tail.rotation.x=-Math.PI/2-0.4;tail.position.set(0,0.03,-0.17);b.add(tail);
  g.userData={b,head,wings};g.scale.setScalar(1.15);scene.add(g);return g}
{let seed=7;const rnd2=()=>(seed=(seed*16807)%2147483647)/2147483647;const COLS=[0x8a6a4a,0x6a87b8,0xb85a3a,0x9a8a6a];
  ['pallet','route','viridian','route2','crag','route22'].forEach(id=>{const m=MP[id];let made=0;for(let tries=0;tries<200&&made<4;tries++){const tx=Math.floor(rnd2()*m.w),ty=Math.floor(rnd2()*m.h);
    if(m.rows[ty][tx]!=='.')continue;const p=tp(id,tx,ty);if(npcs.some(n=>n.room==='out'&&Math.hypot(n.p.position.x-p.x,n.p.position.z-p.z)<4))continue;
    const n=1+Math.floor(rnd2()*2);for(let k=0;k<n;k++){const g=makeBird(COLS[Math.floor(rnd2()*COLS.length)]);const hx=p.x+(k?0.5:0),hz=p.z+(k?0.35:0);g.position.set(hx,0,hz);g.rotation.y=rnd2()*6;
      BIRDS.push({g,hx,hz,state:'peck',t:rnd2()*5,v:new THREE.Vector3(),away:0})}made++}})}
function birdStep(dt,t){for(const B2 of BIRDS){const g=B2.g,u=g.userData;if(where!=='out'){g.visible=false;continue}
  const dh=Math.hypot(hero.position.x-B2.hx,hero.position.z-B2.hz);
  if(B2.state==='peck'){g.visible=true;B2.t+=dt;const peck=Math.sin(B2.t*3)>0.6;u.b.rotation.x=peck?0.5:0;u.b.position.y=0;u.wings.forEach(w=>w.rotation.z=0);
    if(Math.random()<dt*0.3)g.rotation.y+=(Math.random()-0.5)*2;
    if(dh<3.2&&!storyFrozen()){B2.state='fly';B2.away=0;const a=Math.atan2(B2.hx-hero.position.x,B2.hz-hero.position.z)+(Math.random()-0.5)*0.8;B2.v.set(Math.sin(a)*4,3+Math.random(),Math.cos(a)*4);g.rotation.y=a;if(dh<2.6)sfx('flap')}}
  else if(B2.state==='fly'){B2.away+=dt;g.position.addScaledVector(B2.v,dt);B2.v.y+=dt*1.2;u.b.rotation.x=-0.3;u.wings.forEach((w,i)=>w.rotation.z=Math.sin(t*40)*0.9*(i?1:-1));if(B2.away>3){B2.state='gone';g.visible=false}}
  else if(B2.state==='gone'){B2.away+=dt;if(B2.away>20&&dh>14){B2.state='peck';g.position.set(B2.hx,0,B2.hz);g.visible=true}}}}
{const _o=onTick;onTick=function(dt,t){_o(dt,t);wanderStep(dt);dustStep(dt);birdStep(dt,t)}}
// ---------- styles ----------
{const st=document.createElement('style');st.textContent=`
#wipe{position:fixed;inset:0;z-index:55;display:none;pointer-events:none;overflow:hidden}
#wipe i{position:absolute;height:12.6%;width:0;background:#0d0d18;animation:wipeBar .5s ease-in forwards}
@keyframes wipeBar{to{width:100%}}
#wipe .iris{position:absolute;left:50%;top:50%;width:300vmax;height:300vmax;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 300vmax #0d0d18;animation:iris .55s ease-in forwards}
@keyframes iris{to{width:0;height:0}}
.bar i{transition:width .8s linear,background .8s!important}
.pballs{position:fixed;z-index:6;gap:5px;padding:5px 8px;background:rgba(255,248,234,.85);border:3px solid #4a2d18;border-radius:12px;animation:pbIn .45s ease-out}
#foeBalls{top:92px;left:16px}#myBalls{right:16px;bottom:calc(min(230px,32vh) + 104px)}
.pballs i{width:13px;height:13px;border-radius:50%;display:block}
.pballs i.ok{background:radial-gradient(circle at 35% 35%,#fff6c8,#e8b93a 60%,#a8791a)}
.pballs i.st{background:radial-gradient(circle at 35% 35%,#ffd8c8,#e8763a 60%,#a8451a)}
.pballs i.ko{background:#8a7d6d;opacity:.7}
.pballs i.em{border:2px dashed #b9a77c;width:9px;height:9px}
@keyframes pbIn{from{transform:translateX(var(--sx,-140%));opacity:0}to{transform:none;opacity:1}}
#myBalls{--sx:140%}
#mapYou{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#e8553e;border:3px solid #fff;box-shadow:0 0 0 0 rgba(232,85,62,.7);animation:you 1.2s infinite}
@keyframes you{0%{box-shadow:0 0 0 0 rgba(232,85,62,.7)}100%{box-shadow:0 0 0 14px rgba(232,85,62,0)}}`;document.head.appendChild(st)}
// ---------- familiar cries: one per evolution family, deeper for later stages ----------
const CRY_ROOT={};{for(const k in SP){let r=k,st=0;for(let g=0;g<3;g++){const p=Object.keys(SP).find(q=>SP[q].evo&&SP[q].evo.to===r);if(!p)break;r=p;st++}CRY_ROOT[k]={root:r,stage:st}}}
const SP_BY_NAME={};for(const k in SP)SP_BY_NAME[SP[k].name]=k;
function cry(sp,faint){if(!AU.ctx||!OPT.sfx||!SP[sp])return;const {root,stage}=CRY_ROOT[sp];let seed=(SP[root].cdex||SP[root].dex)*7919+13;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const d=AU.fx,t0=AU.ctx.currentTime+0.02,pitch=[1,0.84,0.7][stage]*(faint?0.75:1),len=faint?1.5:1;let t=t0;const nseg=2+Math.floor(r()*2),waves=['sq12','sq25','sq50'];
  for(let i=0;i<nseg;i++){const dur=(0.07+r()*0.15)*len*(1+stage*0.15),f=(260+r()*900)*pitch,sl=0.45+r()*1.4,w=waves[Math.floor(r()*3)];
    tone(d,t,dur,f,{wave:w,vol:0.075,slide:faint?sl*0.6:sl,att:0.004,rel:0.03});if(r()<0.35)noiseHit(d,t,dur*0.8,{vol:0.03,hp:1500+r()*3000});t+=dur*(0.75+r()*0.3)}}
{const _od=openDlg;openDlg=function(name,text,opts,speed){const s=String(text||'');let m;
  if((m=/^A wild (.+?) appeared!/.exec(s))&&SP_BY_NAME[m[1]])cry(SP_BY_NAME[m[1]]);
  else if((m=/^Go, (.+?)!$/.exec(s))&&SP_BY_NAME[m[1]])cry(SP_BY_NAME[m[1]]);
  else if((m=/(\S+) fainted!$/.exec(s))&&SP_BY_NAME[m[1]])cry(SP_BY_NAME[m[1]],true);
  else if((m=/^What\? (.+?) is evolving!/.exec(s))&&SP_BY_NAME[m[1]])cry(SP_BY_NAME[m[1]]);
  return _od(name,text,opts,speed)}}
// make sure every outdoor arrival spot is walkable (nudge it away from trees or fences)
portals.forEach(p=>{if(p.room!=='out'||p.ax==null||walkable(p.ax,p.az))return;
  for(let k=1;k<=12;k++){const d=k*0.15,c=[[0,d],[d,0],[-d,0],[d,d],[-d,d],[0,-d]].find(([x,z])=>walkable(p.ax+x,p.az+z));if(c){p.ax+=c[0];p.az+=c[1];break}}});
