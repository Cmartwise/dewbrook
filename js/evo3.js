// =====================================================================
//  Three-stage lines: every base familiar now has two evolutions
//  (level-ups and the Moon Stone; trade evolutions are stored for a later trading system)
// =====================================================================
// a new final stage learns what the stage before it learns, a little later, plus its own moves
function inheritLearn(prev,evoLv,extra){const out=[];for(const [l,id] of SP[prev].learn){if(l<=1||l<=evoLv)out.push([l,id]);else out.push([l+Math.round((l-evoLv)*0.15)+1,id])}
  (extra||[]).forEach(e=>out.push(e));out.sort((a,b)=>a[0]-b[0]);const seen=new Set();return out.filter(([l,id])=>{if(seen.has(id))return false;seen.add(id);return true})}
const NEW3=[
 // [id, name, from, how, types, base [HP,Atk,Def,Spc,Spd], catch, bexp, extra moves, lore]
 ['sparkvolt','Sparkvolt','glimmervolt',{stone:'stormstone'},['storm'],[60,90,55,90,100],75,122,[[1,'stunbolt']],'Its tail ends in a lightning bolt. When it is angry it stores so much charge that the fur on its cheeks crackles and glows.'],
 ['raiju','Raiju','sparkvolt',{lv:40},['storm'],[85,105,70,110,130],45,210,[[48,'thunderfall']],'The thunder beast of Japanese legend, said to fall to earth in a bolt of lightning and curl up in people\'s belly buttons to sleep.'],
 ['hauntwisp','Hauntwisp','wisplet',{lv:25},['spirit','venom'],[45,50,45,115,95],90,126,[],'Its floating hands slip through walls. Travellers who feel a cold touch on their shoulder at night say a Hauntwisp has found them.'],
 ['doppelgeist','Doppelgeist','hauntwisp',{trade:true},['spirit','venom'],[60,65,60,130,110],45,190,[],'German folk tales warn of the doppelgänger, a ghostly double of a living person. It hides in your shadow and copies your every move.'],
 ['stonegolem','Stonegolem','clayborn',{trade:true},['stone','earth'],[80,110,130,55,45],45,177,[],'A creature of living stone. In Jewish legend, a golem was shaped from clay and woken with a sacred word to protect its people.'],
 ['mandraqueen','Mandraqueen','mandragore',{stone:'leafstone'},['grass','venom'],[75,80,85,100,50],45,184,[[1,'stunspore'],[1,'dreampollen'],[1,'acid'],[1,'petaldance']],'Its great flower opens wider than an umbrella. Old herbalists believed a mandrake\'s flower held the strongest magic of all.'],
 ['vinemaw','Vinemaw','vinebell',{stone:'leafstone'},['grass','venom'],[80,105,65,100,70],45,191,[[50,'sunbeam']],'It lures prey with a sweet smell, then swallows it whole. It lives deep in jungles where no path has ever been cut.'],
 ['ironwyrm','Ironwyrm','cragwyrm',{lv:30},['stone','earth'],[75,85,200,55,30],45,196,[[40,'earthquake']],'Pressure deep underground has turned its body harder than iron. It tunnels through solid rock as easily as a fish swims.'],
 ['jormungand','Jörmungand','ironwyrm',{lv:50},['stone','earth'],[100,115,180,75,50],45,240,[[58,'horndrill']],'The world serpent of Norse myth, so long it circles the whole earth and bites its own tail. When it lets go, they say the world will end.'],
 ['strixwraith','Strixwraith','strixmaw',{lv:40},['venom','sky'],[85,90,80,75,130],45,204,[[50,'drillpeck']],'Its four wings make no sound at all. It flies through the night so fast that only its shadow is ever seen.'],
 ['lodecrown','Lodecrown','lodetrine',{lv:45},['storm'],[70,70,115,130,60],45,211,[[56,'thunderfall']],'A crown of lodestones that pulls iron from the earth. Sailors swore that magnetic islands could tear the nails out of passing ships.'],
 ['tessking','Tessking','tessfang',{lv:40},['normal'],[85,110,80,70,110],45,190,[[50,'doubleedge']],'The rat king: a tangle of rats bound by their tails. German towns feared it as a sign of plague; here it rules every rat in the valley.'],
 ['rocshrike','Rocshrike','bronzeshrike',{lv:44},['normal','sky'],[85,115,80,75,115],45,205,[[52,'hyperbeam']],'The roc of Arabian tales, a bird so huge it carried off elephants. Sailors told of its shadow blotting out the sun.'],
 ['vasuki','Vasuki','nagaraja',{lv:42},['venom'],[80,110,85,85,95],45,199,[[52,'sludge']],'King of the serpents in Hindu myth. The gods once used Vasuki as a rope to churn the ocean of milk.'],
 ['akupara','Akupara','tarasque',{lv:42},['earth'],[95,120,130,60,70],45,214,[[52,'earthquake']],'The world turtle of Hindu legend, who carries the earth on its shell. Moss, stones and little trees grow on its back.'],
 ['lunaria','Lunaria','moonmaiden',{lv:40},['normal'],[110,85,90,110,70],45,200,[[50,'psybeam']],'It carries the full moon on its back. Chinese legend tells of Chang\'e, who drank a potion of immortality and floated up to live on the moon.'],
 ['lukoje','Lukoje','hushmother',{lv:40},['normal'],[170,85,60,75,55],45,198,[[50,'dreameater']],'Ole Lukøje, the dream-bringer of Danish tales. He opens a bright umbrella over good children for sweet dreams, and a plain one over naughty ones.'],
 ['ringelder','Ringelder','ringhusk',{lv:42},['swarm','grass'],[85,120,105,95,40],45,196,[[52,'petaldance']],'The eldest of the fairy-ring folk. Whole circles of mushrooms spring up wherever it sleeps.'],
 ['koboldrin','Koboldrin','tommyknock',{lv:42},['earth'],[65,105,70,80,130],45,190,[[52,'rockthrow']],'German miners told of kobolds, mountain spirits who led them to silver — or, if angered, turned it into worthless "kobalt".'],
 ['grendel','Grendel','bogmire',{lv:50},['venom'],[130,125,90,80,60],45,215,[[60,'bodyslam']],'The monster of the old English poem Beowulf, who lived in a dark bog and crept into the mead hall at night.'],
 ['fulgorb','Fulgorb','kugelblitz',{lv:45},['storm'],[75,65,85,105,160],45,207,[[55,'thunderfall']],'Named after Fulgora, the Roman goddess of lightning. Sparks orbit it like little moons, and it bursts with a clap of thunder.'],
 ['nebelwraith','Nebelwraith','miasmaw',{lv:48},['venom'],[85,105,140,105,65],45,212,[[58,'sludge']],'A wandering fog from the old mines. Its name is German for "mist spirit"; lamps go out wherever it drifts.'],
 ['ryujin','Ryujin','ryumon',{lv:45},['water','sky'],[105,140,95,110,90],45,250,[[55,'hyperbeam']],'Ryūjin, the dragon king of the sea in Japanese legend. He lives in a coral palace and rules the tides with magic jewels.']];
// the element stones (Gen 1: Fire, Water, Thunder, Leaf, Moon). They will be sold later on, as in Gen 1
Object.assign(ITEMS,{firestone:{name:'Fire Stone',stone:true},waterstone:{name:'Water Stone',stone:true},stormstone:{name:'Storm Stone',stone:true},leafstone:{name:'Leaf Stone',stone:true}});
// original numbers are kept for the cries; the Codex is renumbered line by line
for(const k in SP)if(SP[k].cdex==null)SP[k].cdex=SP[k].dex;
NEW3.forEach(([id,name,from,how,types,base,cat,bexp,extra,lore])=>{const fromLv=SP[from].evo&&SP[from].evo.lv||0;
  SP[id]={dex:0,cdex:SP[from].cdex,name,types,base,grow:SP[from].grow,bexp,catch:cat,learn:inheritLearn(from,how.lv||fromLv||1,extra),lore};
  if(how.lv)SP[from].evo={lv:how.lv,to:id};else if(how.stone)SP[from].stone={item:how.stone,to:id};else if(how.trade)SP[from].evo={trade:true,to:id}});
SP.mandraqueen.learn=[[1,'stunspore'],[1,'dreampollen'],[1,'acid'],[1,'petaldance']];SP.vinemaw.learn=[[1,'dreampollen'],[1,'stunspore'],[1,'acid'],[1,'cutleaves']];
SP.sparkvolt.learn=[[1,'zap'],[1,'chirp'],[1,'stunbolt']];SP.raiju.learn=inheritLearn('glimmervolt',22,[[48,'thunderfall']]);
{const pre={};for(const k in SP){const e=SP[k].evo,st=SP[k].stone;if(e)pre[e.to]=k;if(st)pre[st.to]=k}
  const roots=Object.keys(SP).filter(k=>!pre[k]).sort((a,b)=>SP[a].cdex-SP[b].cdex);let n=0;
  roots.forEach(r=>{let c=r,g=0;while(c&&g++<5){SP[c].dex=++n;const e=SP[c].evo,st=SP[c].stone;c=e?e.to:st?st.to:null}})}
CODEX_ORDER.length=0;Object.keys(SP).sort((a,b)=>SP[a].dex-SP[b].dex).forEach(k=>CODEX_ORDER.push(k));
for(const k in SP){let r=k,st=0;for(let g=0;g<3;g++){const p=Object.keys(SP).find(q=>(SP[q].evo&&SP[q].evo.to===r)||(SP[q].stone&&SP[q].stone.to===r));if(!p)break;r=p;st++}CRY_ROOT[k]={root:r,stage:st}}
// ---------- models: grown-up versions of the stage before ----------
function tintAll(root,f){root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.material.isShaderMaterial){const h=o.material.color.getHex(),n=f(h);if(n!=null&&n!==h){if(o.material.isMeshBasicMaterial||o.material.transparent){o.material=o.material.clone();o.material.color.setHex(n)}else o.material=mc(n)}}})}
const tintMap=m=>h=>m[h]!=null?m[h]:null;
function grownFrom(base,k,g,b,u,fn){const inner=makeFamiliar(base),iu=inner.userData;u.inner=inner;b.add(inner);inner.scale.setScalar(k);if(fn)fn(iu.b,iu,inner);u.h=(iu.h||0.8)*k;return inner}
const goldM=0xf0cf86;
function crown(par,y,z,r,c=goldM){const cr=mesh(new THREE.TorusGeometry(r,r*0.22,6,16),mc(c));cr.rotation.x=Math.PI/2;cr.position.set(0,y,z);par.add(cr);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;cone(r*0.25,r*0.8,c,Math.cos(a)*r,y+r*0.35,z+Math.sin(a)*r,par)}}
function evo3Model(sp,g,b,u){
  if(sp==='sparkvolt'||sp==='raiju'){const big=sp==='raiju';grownFrom('glimmervolt',big?1.65:1.3,g,b,u,(ib,iu,inner)=>{
      tintAll(inner,h=>h===0xe0b84a?(big?0x7aa0e8:0xe8913a):h===0xf2cf5a?(big?0x9ab8f0:0xd8803a):null);
      const t=new THREE.Group();t.position.set(0,0.3,-0.25);ib.add(t);cyl(0.02,0.02,0.5,0x5a3a22,0,0.2,-0.12,t,6).rotation.x=0.9;const bolt=new THREE.Shape();bolt.moveTo(0,0);bolt.lineTo(0.12,0.1);bolt.lineTo(0.05,0.12);bolt.lineTo(0.16,0.26);bolt.lineTo(-0.02,0.1);bolt.lineTo(0.05,0.08);
      const bm=new THREE.Mesh(new THREE.ShapeGeometry(bolt),new THREE.MeshToonMaterial({color:big?0xfff2a0:0xffd23f,side:THREE.DoubleSide,gradientMap:gm}));bm.position.set(-0.05,0.38,-0.38);bm.scale.setScalar(1.4);t.add(bm);
      if(big){const ring=mesh(new THREE.TorusGeometry(0.42,0.025,6,24),mc(0x3a3a5a));ring.position.set(0,0.62,-0.2);ib.add(ring);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const d=cyl(0.06,0.06,0.05,0xd04040,Math.cos(a)*0.42,0.62+Math.sin(a)*0.42,-0.2,ib,10);d.rotation.x=Math.PI/2}}});return true}
  if(sp==='hauntwisp'){grownFrom('wisplet',1.25,g,b,u,(ib,iu,inner)=>{tintAll(inner,h=>({0xcff8ff:0xe8d8ff,0x6fe0ff:0x9a6ae0,0xa8f0ff:0xc8a8ff})[h]);
      u.hands=[];[-1,1].forEach(q=>{const hd=new THREE.Group();hd.position.set(q*0.42,0.5,0.15);ib.add(hd);ell(0x5a3a7a,0.1,0.07,0.08,0,0,0,hd);for(let i=0;i<3;i++)ell(0x5a3a7a,0.025,0.06,0.025,(i-1)*0.04,0.06,0.04,hd,false);u.hands.push(hd)})});u.kind2='hands';return true}
  if(sp==='doppelgeist'){const c=0x5a3a8a;ell(c,0.42,0.38,0.36,0,0.42,0,b);for(let i=0;i<7;i++){const a=-0.9+i*0.3;cone(0.08,0.24,c,Math.sin(a)*0.3,0.62+Math.cos(a)*0.18,-0.25,b,-0.6,-a*0.8)}
    [-1,1].forEach(q=>{cone(0.09,0.26,c,q*0.24,0.86,0,b,0,-q*0.4);const e=ell(0xd03a3a,0.07,0.045,0.03,q*0.13,0.56,0.32,b,false);e.rotation.z=q*0.35;ell(c,0.1,0.07,0.14,q*0.22,0.06,0.08,b);ell(c,0.07,0.14,0.07,q*0.42,0.36,0.08,b).rotation.z=q*0.6});
    const gr=mesh(new THREE.TorusGeometry(0.17,0.03,6,18,Math.PI),mc(0xf4f4f4),false);gr.rotation.z=Math.PI;gr.position.set(0,0.4,0.33);b.add(gr);ell(0x2a1a3a,0.16,0.07,0.03,0,0.37,0.31,b,false);
    u.kind='hop';u.h=1.0;return true}
  if(sp==='stonegolem'){grownFrom('clayborn',1.25,g,b,u,(ib)=>{for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const r=mesh(new THREE.DodecahedronGeometry(0.11,0),mc(i%2?0x8f9cae:0x7a879a));r.position.set(Math.cos(a)*0.36,0.42+Math.sin(i*1.7)*0.06,Math.sin(a)*0.32-0.04);ib.add(r)}});return true}
  if(sp==='mandraqueen'){grownFrom('mandragore',1.2,g,b,u,(ib)=>{for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=ell(0xd04030,0.26,0.05,0.18,Math.cos(a)*0.3,0.92,Math.sin(a)*0.3,ib);p.rotation.y=-a;ell(0xf4e0c8,0.04,0.02,0.04,Math.cos(a)*0.34,0.95,Math.sin(a)*0.34,ib,false)}ell(0xffe066,0.12,0.06,0.12,0,0.95,0,ib)});return true}
  if(sp==='vinemaw'){grownFrom('vinebell',1.35,g,b,u,(ib)=>{const l=ell(0x4d8f42,0.32,0.06,0.2,0,0.78,-0.1,ib);l.rotation.x=-0.6;const v=cyl(0.02,0.015,0.6,0x5aa845,0,0.62,-0.4,ib,6);v.rotation.x=-0.8});return true}
  if(sp==='ironwyrm'||sp==='jormungand'){const big=sp==='jormungand';grownFrom(big?'ironwyrm':'cragwyrm',big?1.2:1.15,g,b,u,(ib,iu,inner)=>{
      if(!big)tintAll(inner,h=>h===0x7d8ea3?0x9aa4b0:h===0x8f9cae?0xb8c0c8:h===0x6b7a8e?0x5a6470:null);else tintAll(inner,h=>h===0x9aa4b0?0x3f7a6a:h===0xb8c0c8?0x5a9a7a:null);
      (iu.inner?iu.inner.userData.segs:iu.segs).forEach((s,i)=>{if(i>0&&i<7)cone(0.05,0.2,big?0xe8d27a:0x6a7480,0,0.3,0,s)});
      if(big){const hd=iu.inner.userData.segs[0];[-1,1].forEach(q=>cone(0.06,0.4,0xe8d27a,q*0.18,0.3,-0.05,hd,-0.5,-q*0.5))}});return true}
  if(sp==='strixwraith'){grownFrom('strixmaw',1.1,g,b,u,(ib,iu,inner)=>{tintAll(inner,h=>h===0x5a7ac8?0x6a4aa8:h===0x7a5ab0?0x4a2a7a:null);
      const wm=new THREE.MeshToonMaterial({color:0x4a2a7a,side:THREE.DoubleSide,gradientMap:gm});iu.wings2=[];
      [-1,1].forEach(q=>{const p=new THREE.Group();p.position.set(q*0.14,0.4,-0.02);ib.add(p);const sh=new THREE.Shape();sh.moveTo(0,0.06);sh.lineTo(0.34,0.02);sh.lineTo(0.26,-0.08);sh.lineTo(0.14,-0.02);sh.lineTo(0,-0.08);const w=new THREE.Mesh(new THREE.ShapeGeometry(sh),wm);w.scale.set(q,1,1);p.add(w);iu.wings.push(p)})});return true}
  if(sp==='lodecrown'){grownFrom('lodetrine',1.25,g,b,u,(ib)=>{crown(ib,1.15,0,0.16,0xd0d8e0);const an=cyl(0.015,0.015,0.3,0x8a929a,0,1.36,0,ib,6);ell(0xd04040,0.04,0.04,0.04,0,1.52,0,ib,false)});return true}
  if(sp==='tessking'){grownFrom('tessfang',1.3,g,b,u,(ib)=>{crown(ib,0.98,0.32,0.09);const mane=mesh(new THREE.TorusGeometry(0.2,0.07,8,18),mc(0x8a5ab0));mane.position.set(0,0.62,0.26);ib.add(mane)});return true}
  if(sp==='rocshrike'){grownFrom('bronzeshrike',1.35,g,b,u,(ib)=>{[0xffc93c,0xe8a33d,0xd0583f].forEach((c,i)=>{const f=ell(c,0.03,0.2,0.03,(i-1)*0.06,1.0,0.02,ib);f.rotation.x=-0.6;f.rotation.z=(1-i)*0.35});
      [-1,1].forEach(q=>{const w=ell(0xb07a3a,0.08,0.24,0.45,q*0.38,0.58,-0.1,ib);w.rotation.z=q*1.0})});return true}
  if(sp==='vasuki'){grownFrom('nagaraja',1.2,g,b,u,(ib,iu)=>{crown(iu.neck,0.9,0.1,0.11);[0,1,2].forEach(i=>{const band=mesh(new THREE.TorusGeometry(0.26-i*0.06,0.03,6,20),mc(goldM));band.rotation.x=Math.PI/2;band.position.y=0.22+i*0.18;ib.add(band)})});return true}
  if(sp==='akupara'){grownFrom('tarasque',1.25,g,b,u,(ib)=>{const sh=mesh(new THREE.SphereGeometry(0.42,18,10,0,Math.PI*2,0,Math.PI/2),mc(0x6a7a4a));sh.position.set(0,0.42,-0.1);sh.scale.set(1,0.7,1.15);ib.add(sh);
      for(let i=0;i<3;i++){const x=(i-1)*0.16,z=-0.1+(i%2)*0.08;cyl(0.02,0.025,0.16,0x6b4a33,x,0.78,z,ib,5);ell(LEAF[i],0.08,0.1,0.08,x,0.92,z,ib)}ell(0x9a9488,0.1,0.07,0.09,0.18,0.72,-0.25,ib)});return true}
  if(sp==='lunaria'){grownFrom('moonmaiden',1.2,g,b,u,(ib)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({color:0xfff6d8,side:THREE.DoubleSide}));m.position.set(0,0.9,-0.38);ib.add(m);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2,s=new THREE.Mesh(new THREE.OctahedronGeometry(0.04,0),glowM(0xfff2c0));s.position.set(Math.cos(a)*0.55,0.9+Math.sin(a)*0.55,-0.35);ib.add(s)}});return true}
  if(sp==='lukoje'){grownFrom('hushmother',1.15,g,b,u,(ib)=>{const cap=cone(0.22,0.5,0x3f5aa8,0.05,1.45,0,ib,0,-0.5);ell(0xffffff,0.06,0.06,0.06,0.28,1.6,0,ib,false);
      const um=new THREE.Group();um.position.set(0.48,0.6,0.05);ib.add(um);cyl(0.012,0.012,0.7,0x6b4a33,0,0.2,0,um,5);const can=mesh(new THREE.SphereGeometry(0.35,12,6,0,Math.PI*2,0,Math.PI/2.4),new THREE.MeshToonMaterial({color:0xe8a0c8,side:THREE.DoubleSide,gradientMap:gm}));can.position.y=0.5;um.add(can)});return true}
  if(sp==='ringelder'){grownFrom('ringhusk',1.25,g,b,u,(ib)=>{for(let i=0;i<7;i++){const a=i/7*Math.PI*2,x=Math.cos(a)*0.42,z=Math.sin(a)*0.42;cyl(0.02,0.025,0.08,0xfff6e0,x,0.04,z,ib,6);const c=mesh(new THREE.SphereGeometry(0.06,8,5,0,Math.PI*2,0,Math.PI/2),mc(0xd0383a));c.position.set(x,0.08,z);ib.add(c)}
      ell(0x6a8a4a,0.12,0.06,0.06,0,0.18,0.3,ib,false)});return true}
  if(sp==='koboldrin'){grownFrom('tommyknock',1.2,g,b,u,(ib,iu)=>{(iu.pops||[]).forEach(m=>{const pb=m.userData.pop||m.userData.b;const h=mesh(new THREE.SphereGeometry(0.15,12,6,0,Math.PI*2,0,Math.PI/2),mc(0xe8c33d));h.position.set(0,0.66,0);pb.add(h);const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.04,8,6),glowM(0xfff2a0));lamp.position.set(0,0.72,0.13);pb.add(lamp)})});return true}
  if(sp==='grendel'){grownFrom('bogmire',1.25,g,b,u,(ib)=>{tintAll(ib,h=>h===0x8a5ab0?0x4a6a4a:null);[-1,1].forEach(q=>{cone(0.05,0.2,0xe8dfc8,q*0.16,0.62,0.1,ib,0,-q*0.3);for(let i=0;i<3;i++)cone(0.02,0.08,0xe8dfc8,q*(0.62+i*0.03),0.2,0.12+i*0.04,ib,1.3)})});return true}
  if(sp==='fulgorb'){grownFrom('kugelblitz',1.2,g,b,u,(ib)=>{u.sparks2=[];for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.OctahedronGeometry(0.06,0),glowM(0xfff2a0));ib.add(s);u.sparks2.push(s)}
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cone(0.04,0.18,0xffd23f,Math.cos(a)*0.32,0.36,Math.sin(a)*0.32,ib,Math.sin(a)*1.5,-Math.cos(a)*1.5)}});return true}
  if(sp==='nebelwraith'){grownFrom('miasmaw',1.15,g,b,u,(ib)=>{tintAll(ib,h=>h===0x7a5a9a?0x6a6a8a:h===0x5a3a7a?0x4a4a6a:null);const r=0.2;ell(0x6a6a8a,r,r,r,0.05,1.1,-0.1,ib);[-1,1].forEach(q=>famEye(ib,0.05+q*0.07,1.12,0.07,0.6))});return true}
  if(sp==='ryujin'){grownFrom('ryumon',1.15,g,b,u,(ib,iu)=>{const hd=iu.segs[0];[-1,1].forEach(q=>{const a=cone(0.05,0.42,goldM,q*0.12,0.42,-0.1,hd,-0.5,-q*0.35);});const pearl=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),new THREE.MeshToonMaterial({color:0xe8f4ff,emissive:0x3a5a8a,gradientMap:gm}));pearl.position.set(0,-0.12,0.42);hd.add(pearl);
      iu.segs.forEach((s,i)=>{if(i%2===0&&i>0){const f=new THREE.Mesh(new THREE.CircleGeometry(0.12,8),new THREE.MeshToonMaterial({color:goldM,side:THREE.DoubleSide,gradientMap:gm}));f.position.set(0,0.28,0);f.rotation.y=Math.PI/2;s.add(f)}})});return true}
  return false}
const EVO3_SP=new Set(NEW3.map(r=>r[0]));
{const _mf=makeFamiliar;makeFamiliar=function(sp){if(!EVO3_SP.has(sp))return _mf(sp);const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[]};g.userData=u;evo3Model(sp,g,b,u);addOutlines(g);return g}}
{const _af=animFam;animFam=function(g,t,moving){const u=g.userData;_af(g,t,moving);if(!u)return;
  if(u.kind2==='hands'){(u.hands||[]).forEach((h,i)=>{h.position.y=0.5+Math.sin(t*2.5+i*2)*0.08;h.rotation.z=Math.sin(t*3+i)*0.3})}
  if(u.sparks2)u.sparks2.forEach((s,i)=>{const a=t*5+i*1.57;s.position.set(Math.cos(a)*0.5,0.35+Math.sin(a*1.3)*0.15,Math.sin(a)*0.5)})}}
// codex: trade evolutions are noted, ready for a trading system
{const _ch=codexHTML;codexHTML=function(){let h=_ch();for(const k in SP){const e=SP[k].evo;if(e&&e.trade&&S.caught.includes(k)){const lore=SP[k].lore;h=h.replace(lore,lore+' <i>(Evolves when traded.)</i>')}}return h}}
