// =====================================================================
//  The Linden Gates: an old linden in every town is a door to parallel
//  versions of the valley. Verdant (home, the Red mirror), Azure (Blue)
//  and Gilded (Yellow). Progress is shared; light, wild familiars and a
//  few people differ. Crossing changes familiars that evolve by trade.
// =====================================================================
const WORLDS={verdant:{name:'Verdant',col:0x6fd16a,desc:'the valley you know'},
  azure:{name:'Azure',col:0x6f9cff,desc:'a valley of cool twilight'},
  gilded:{name:'Gilded',col:0xf2b84a,desc:'a valley of endless golden afternoon'}};
S.world=S.world&&WORLDS[S.world]?S.world:'verdant';
Object.assign(ITEMS,{lindenkey:{name:'Linden Key',use:false,key:true,desc:'A key cut from linden wood. It opens the Linden Gates.'}});

// ---------- wild familiars per world ----------
const WORLD_WILD={azure:{},gilded:{}};
{const AZ_SWAP={nagling:'pangolet',nagaraja:'tarasque',mandrakin:'vinesprite',mandragore:'vinebell',hornhare:'thornhare',thornhare:'hornhare',rageling:'coinkit',furyape:'manekin'};
  for(const k in WILD){const t=WILD[k];WORLD_WILD.azure[k]={rate:t.rate,slots:t.slots.map(([lv,sp])=>[lv,AZ_SWAP[sp]||sp])}}
  // Blue's forest: more Stingrub than Silkling
  const FS={silkling:'stingrub',silkshell:'waxwrap',stingrub:'silkling',waxwrap:'silkshell'};
  WORLD_WILD.azure.forest={rate:8,slots:WILD.forest.slots.map(([lv,sp])=>[lv,FS[sp]||sp])};
  // Gilded (Yellow): different tables, Glimmervolt more common, both versions' exclusives
  const G=WORLD_WILD.gilded;for(const k in WILD)G[k]=WILD[k];if(typeof VERM_GILDED!=='undefined')Object.assign(G,VERM_GILDED);
  G.route2={rate:25,slots:[[3,'tessling'],[3,'wrenkin'],[4,'wrenkin'],[4,'tessling'],[5,'wrenkin'],[3,'silkling'],[2,'tessling'],[5,'tessling'],[4,'hornhare'],[4,'thornhare']]};
  G.forest={rate:8,slots:[[4,'silkling'],[5,'silkshell'],[3,'silkling'],[5,'stingrub'],[4,'waxwrap'],[6,'silkshell'],[3,'glimmervolt'],[4,'glimmervolt'],[5,'glimmervolt'],[6,'glimmervolt']]};
  G.route3={rate:20,slots:[[6,'shrikit'],[5,'hushpuff'],[7,'shrikit'],[6,'rageling'],[7,'rageling'],[8,'shrikit'],[6,'hornhare'],[6,'thornhare'],[8,'hushpuff'],[9,'rageling']]};
  G.route4={rate:20,slots:[[10,'tessling'],[10,'shrikit'],[8,'nagling'],[8,'pangolet'],[10,'rageling'],[10,'nagling'],[12,'pangolet'],[12,'shrikit'],[11,'rageling'],[12,'nagling']]};
  G.route24={rate:25,slots:[[12,'mandrakin'],[12,'vinesprite'],[13,'wrenkin'],[13,'mandrakin'],[13,'vinesprite'],[10,'oraclet'],[14,'mandrakin'],[14,'vinesprite'],[12,'oraclet'],[15,'glimmervolt']]};
  G.route25={rate:15,slots:[[12,'mandrakin'],[12,'vinesprite'],[13,'wrenkin'],[13,'mandrakin'],[13,'vinesprite'],[12,'oraclet'],[14,'mandrakin'],[14,'vinesprite'],[11,'hushpuff'],[15,'glimmervolt']]};
  G.moon1={rate:10,slots:[[8,'strixling'],[7,'strixling'],[9,'stonetoad'],[8,'ringcap'],[8,'strixling'],[10,'stonetoad'],[9,'hushpuff'],[8,'moonkin'],[11,'strixling'],[10,'moonkin']]}}
function wildTable(id,w){w=w||S.world;return (WORLD_WILD[w]&&WORLD_WILD[w][id])||WILD[id]}
{const _rw=rollWild;rollWild=function(id){if(S.world==='verdant'||!WORLD_WILD[S.world]||!WORLD_WILD[S.world][id])return _rw(id);
  const t=WORLD_WILD[S.world][id];let r=Math.random()*256;for(let i=0;i<10;i++){r-=SLOTP[i];if(r<0)return t.slots[i]}return t.slots[9]}}
// Grimoire: where a familiar is found, and in which world when it differs
habitats=function(sp){const out=[];for(const k in WILD){const per={};
    for(const w in WORLDS){const sl=wildTable(k,w).slots.filter(s=>s[1]===sp);if(sl.length)per[w]=sl.map(s=>s[0])}
    const ws=Object.keys(per);if(!ws.length)continue;const lv=[].concat(...ws.map(w=>per[w])),lo=Math.min(...lv),hi=Math.max(...lv);
    const where=ws.length===3?'':' ('+ws.map(w=>WORLDS[w].name).join(', ')+')';
    out.push(`${(MP[k]&&MP[k].name)||k} (Lv ${lo}${hi>lo?'–'+hi:''})${where}`)}return out};

// ---------- the look of each world (light, sky and fog), applied around every frame ----------
const WORLD_TINT={azure:{mul:[0.74,0.84,1.18],sky:0x7f97d6,mix:0.5,sun:0.85},gilded:{mul:[1.16,0.98,0.7],sky:0xf0b860,mix:0.45,sun:1.05}};
const _wc=new THREE.Color(),_wk=new THREE.Color();
// a colour wash over the 3D view (below the interface) carries most of the world's mood
const WORLD_WASH={azure:{bg:'#4f78e0',blend:'multiply',op:0.55},gilded:{bg:'#ffb24a',blend:'soft-light',op:0.7}};
const worldWash=(()=>{const d=document.createElement('div');d.id='worldWash';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:0;transition:opacity .6s;opacity:0';renderer.domElement.after(d);return d})();
function washLook(){const W=WORLD_WASH[S.world];if(!W){worldWash.style.opacity=0;return}worldWash.style.background=W.bg;worldWash.style.mixBlendMode=W.blend;worldWash.style.opacity=W.op}
{const _rf=renderFrame;renderFrame=function(){const T=WORLD_TINT[S.world];if(!T)return _rf();
  if(!renderFrame.WL||(renderFrame.wlt=(renderFrame.wlt||0)+1)%120===0){renderFrame.WL=[];scene.traverse(o=>{if(o.isHemisphereLight||o.isDirectionalLight||o.isAmbientLight)renderFrame.WL.push(o)})}
  const saved=renderFrame.WL.map(o=>[o,o.color.getHex(),o.groundColor?o.groundColor.getHex():0,o.intensity]);
  renderFrame.WL.forEach(o=>{o.color.setRGB(o.color.r*T.mul[0],o.color.g*T.mul[1],o.color.b*T.mul[2]);if(o.groundColor)o.groundColor.setRGB(o.groundColor.r*T.mul[0],o.groundColor.g*T.mul[1],o.groundColor.b*T.mul[2]);if(o.isDirectionalLight)o.intensity*=T.sun});
  _wk.setHex(T.sky);const bg=scene.background&&scene.background.isColor?scene.background.getHex():null,fg=scene.fog?scene.fog.color.getHex():null;
  if(bg!==null)scene.background.lerp(_wk,T.mix);if(fg!==null)scene.fog.color.lerp(_wk,T.mix);
  try{_rf()}finally{saved.forEach(([o,c,g,i])=>{o.color.setHex(c);if(o.groundColor)o.groundColor.setHex(g);o.intensity=i});if(bg!==null)scene.background.setHex(bg);if(fg!==null)scene.fog.color.setHex(fg)}}}

// ---------- the trees ----------
const LINDEN_SPOTS=[['pallet',5,10],['viridian',33,12],['crag',28,25],['azur',7,26],['verm',29,8]];
const LINDENS=[];
function lindenTree(x,z){const g=new THREE.Group();g.position.set(x,0,z);
  const bark=mat(0x6b4a2e),bark2=mat(0x58391f);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.56,2.7,10),bark);trunk.position.y=1.35;trunk.castShadow=true;g.add(trunk);
  for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.ConeGeometry(0.2,0.9,6),bark2);const a=i/4*Math.PI*2+0.4;r.position.set(Math.sin(a)*0.5,0.18,Math.cos(a)*0.5);r.rotation.set(Math.cos(a)*1.1,0,-Math.sin(a)*1.1);g.add(r)}
  const leafA=mat(0x5f9e3c),leafB=mat(0x7cbd4c),leafC=mat(0x4e8a33);
  [[0,3.9,0,1.7,leafA],[1.1,3.4,0.4,1.15,leafB],[-1.1,3.5,-0.2,1.2,leafC],[0.3,3.3,-1.0,1.1,leafB],[-0.4,3.2,1.0,1.1,leafA],[0.2,4.8,0.1,1.1,leafB]].forEach(([a,b,c,r,m])=>{const s=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),m);s.position.set(a,b,c);s.castShadow=true;g.add(s)});
  // the gate: a ring of light on the trunk, and drifting heart-leaf motes
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.05,8,36),new THREE.MeshBasicMaterial({color:0xffffff}));ring.position.set(0,1.05,0.5);g.add(ring);
  const veil=new THREE.Mesh(new THREE.CircleGeometry(0.6,32),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.35,depthWrite:false,side:THREE.DoubleSide}));veil.position.set(0,1.05,0.49);g.add(veil);
  const motes=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.05,6,4),new THREE.MeshBasicMaterial({color:0xfff6b0}));m.userData.a=Math.random()*6.28;m.userData.r=0.8+Math.random()*1.4;m.userData.h=Math.random()*4;g.add(m);motes.push(m)}
  scene.add(g);return{g,ring,veil,motes}}
LINDEN_SPOTS.forEach(([id,tx,ty])=>{const m=MP[id],q=tp(id,tx,ty);m.rows[ty]=m.rows[ty].slice(0,tx)+'X'+m.rows[ty].slice(tx+1);
  const L=lindenTree(q.x,q.z);L.map=id;LINDENS.push(L);addInter('out',P(q.x,q.z),'Touch',()=>lindenUse(L),1.9)});
function lindenLook(){const has=!!(S.items.lindenkey);LINDENS.forEach(L=>{L.ring.visible=has;L.veil.visible=has;L.ring.material.color.setHex(WORLDS[S.world].col);L.veil.material.color.setHex(WORLDS[S.world].col)})}
{const _o=onTick;onTick=function(dt,t){_o(dt,t);if(where!=='out')return;for(const L of LINDENS){if(Math.abs(L.g.position.x-hero.position.x)>30||Math.abs(L.g.position.z-hero.position.z)>30)continue;
  L.motes.forEach(m=>{const u=m.userData;u.h=(u.h+dt*0.35)%4.6;m.position.set(Math.sin(u.a+t*0.3)*u.r,0.4+u.h,Math.cos(u.a+t*0.3)*u.r)});
  if(L.ring.visible){L.ring.rotation.z=t*0.6;L.veil.material.opacity=0.25+Math.sin(t*2)*0.1}}}}

// ---------- crossing ----------
async function lindenUse(L){if(!S.items.lindenkey){await say('','An ancient linden. Its heart-shaped leaves shimmer, and the bark hums faintly when you touch it…');
    if(S.tobin)await say('','There is a small keyhole-shaped knot in the bark.');return}
  const others=Object.keys(WORLDS).filter(w=>w!==S.world);
  const c=await ask('',`The linden gate glows. You are in the ${WORLDS[S.world].name} world.`,[...others.map(w=>({t:`Cross to ${WORLDS[w].name}`,sub:WORLDS[w].desc,col:'#'+WORLDS[w].col.toString(16).padStart(6,'0')})),{t:'Linden Vault',sub:'Familiars and items'},{t:'Leave'}]);
  if(c<others.length){await crossTo(others[c]);return}if(c===others.length)await vaultUse()}
async function crossTo(w){typeof sfx==='function'&&sfx('zap');await fadeTo(1,'#'+WORLDS[w].col.toString(16).padStart(6,'0'));await wait(450);
  S.world=w;worldState();await fadeTo(0);showToast(`${WORLDS[w].name} world`);saveGame();
  if(!S.crossedOnce){S.crossedOnce=true;await say('',`Ika stepped through the linden into ${WORLDS[w].desc}. The land is the same… but something about it feels different.`)}
  // the journey between worlds changes familiars that evolve by trade
  for(const m of S.party.slice()){const e=SP[m.sp].evo;if(e&&e.trade&&m.hp>0){await say('',`${SP[m.sp].name} is glowing after the crossing…`);await stoneEvolve(m,e.to)}}
  saveGame()}
const gHollin=(()=>{const q=tp('pallet',7,10);return addNPC('out',q.x,q.z,0,{shirt:0xd9a441,hair:0xf2f2f2,style:'short',pants:0x5a4632,glasses:0x444444})})();
talk(gHollin,async()=>{await say('Hollin?',"Ah, a visitor through the linden! In this world I'm Hollin too, but I chose to study familiars instead of keeping them.");
  const starters=['fawnlet','crestling','glasseel'].filter(s=>s!==S.starter&&!(S.gilded||[]).includes(s));
  if(!starters.length){await say('Hollin?','Those two familiars are thriving with you. In my world, they would have waited forever!');return}
  if(starters.length===2&&!(S.badges||[]).length){await say('Hollin?','Come back once a Guild has given you a crystal. I may have someone for you to meet.');return}
  if(starters.length===1&&!(S.badges||[]).includes('tide')){await say('Hollin?','Earn the crystal in Azurmere, and the last of my familiars is yours to look after.');return}
  const sp=starters[0];const yes=await ask('Hollin?',`This ${SP[sp].name} never found a keeper here. Will you take care of it?`,['Yes','No']);if(yes!==0)return;
  const m=mkMon(sp,10);calcMon(m);m.hp=m.mhp;S.gilded=(S.gilded||[]).concat(sp);if(!S.seen.includes(sp))S.seen.push(sp);if(!S.caught.includes(sp))S.caught.push(sp);
  typeof jingle==='function'&&jingle('item');
  if(S.party.length<6){S.party.push(m);await say('',`Ika received ${SP[sp].name}!`)}else{S.box.push(m);await say('',`Ika received ${SP[sp].name}! It was sent to the vault.`)}refreshHeroOrbs();saveGame()});
function worldState(){lindenLook();washLook();setHidden(gHollin,S.world!=='gilded')}
{const _aw=applyWorldState;applyWorldState=function(){_aw();worldState()}}
worldState();

// ---------- Tobin gives the Linden Key ----------
async function tobinLinden(){if(S.items.lindenkey){await say('Tobin','Been through the lindens yet? Every crossing teaches me something new about the other worlds!');return}
  await say('Tobin','Hey, friend! Have you noticed the old linden trees? There\'s one in every town.');
  await say('Tobin','I\'ve been studying them for years. They aren\'t just trees: each one is a gate to a parallel valley! Same places, same people, more or less… but different familiars live there.');
  await say('Tobin','Familiars that cross between worlds are changed by the journey. Some even evolve! And my vault links every world, so your familiars can come with you.');
  await say('Tobin','I carved this from a fallen linden branch. You saved my skin, so it\'s yours!');
  S.items.lindenkey=1;typeof jingle==='function'&&jingle('item');await say('','Ika received the Linden Key!');lindenLook();
  await say('Tobin','Touch any town\'s linden to cross. Try the one in your home town first!');saveGame()}
{const _pc=tobinPC;tobinPC=async function(){const was=!!S.tobin;await _pc();if(!was&&S.tobin)await tobinLinden()};const it=inters.find(i=>i.fn===_pc);if(it)it.fn=tobinPC}
{const it=inters.find(i=>i.room==='tb'&&i.label==='Talk'&&typeof i.pos==='function'&&i.pos()===TB.bill.p.position);if(it)it.fn=async()=>{faceHero(TB.bill);await tobinLinden()}}
{const _g=grimoireHTML;grimoireHTML=function(){return _g().replace(' crystals</p>',` crystals · ${WORLDS[S.world].name} world</p>`)}}
// some of the new final stages only appear after a journey between worlds
const LINDEN_EVOS=['lukoje','strixwraith','wukong','yumebaku','nebelwraith','polaris','jormungand'];
LINDEN_EVOS.forEach(to=>{for(const k in SP){const e=SP[k].evo;if(e&&e.to===to&&!e.trade){SP[k].evo={trade:true,to,was:e.lv}}}});
