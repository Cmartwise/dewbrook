// =====================================================================
//  Stonestep Road, Moonfoot Trail and Moonfall Mountain: familiars, moves, events
//  (mirrors Route 3, Route 4 and Mt. Moon from the first-generation games)
// =====================================================================
// ---------- moves (Gen 1 numbers) ----------
Object.assign(MOVES,{
  pound:{name:'Pound',el:'normal',pow:40,acc:100,pp:35},
  sing:{name:'Lullaby',el:'normal',acc:55,pp:15,status:'slp',desc:'A soothing song that puts the foe to sleep.'},
  doubleslap:{name:'Double Slap',el:'normal',pow:15,acc:85,pp:10,hits:'2-5',desc:'Slaps 2–5 times.'},
  minimize:{name:'Minimize',el:'normal',acc:100,pp:20,stat:{who:'self',s:'eva',n:1},desc:'Shrinks to raise evasiveness.'},
  metronome:{name:'Metronome',el:'normal',acc:100,pp:10,metro:true,desc:'Waggles a finger and uses a random move.'},
  lightscreen:{name:'Light Screen',el:'mind',acc:100,pp:30,screen:true,desc:'Halves damage from special attacks.'},
  disable:{name:'Disable',el:'normal',acc:55,pp:20,disable:true,desc:'Stops the foe using one of its moves for a while.'},
  rest:{name:'Rest',el:'mind',acc:100,pp:10,rest:true,desc:'Sleeps for two turns to fully restore HP.'},
  doubleedge:{name:'Double-Edge',el:'normal',pow:100,acc:100,pp:15,recoil:4,desc:'A reckless charge. The user takes recoil damage.'},
  wrap:{name:'Wrap',el:'normal',pow:15,acc:85,pp:20,trap:true,desc:'Wraps the foe for 2–5 turns.'},
  bite:{name:'Bite',el:'normal',pow:60,acc:100,pp:25,chance:{p:.1,st:'flinch'}},
  stare:{name:'Serpent Stare',el:'normal',acc:75,pp:30,status:'par',desc:'A terrifying stare that paralyses the foe.'},
  acid:{name:'Acid',el:'venom',pow:40,acc:100,pp:30,chance:{p:.332,st:'def-'}},
  leechlife:{name:'Leech Life',el:'swarm',pow:20,acc:100,pp:15,drain:'half',desc:'Drains half the damage dealt as HP.'},
  confuseray:{name:'Confuse Ray',el:'spirit',acc:100,pp:10,status:'conf',desc:'A sinister light that confuses the foe.'},
  wingattack:{name:'Wing Attack',el:'sky',pow:35,acc:100,pp:35},
  haze:{name:'Haze',el:'normal',acc:100,pp:30,haze:true,desc:'A black haze that wipes out all stat changes.'},
  spore:{name:'Spore',el:'grass',acc:100,pp:15,status:'slp',desc:'Scatters spores that always cause sleep.'},
  sonicboom:{name:'Sonic Boom',el:'normal',acc:90,pp:20,fixed:20,desc:'Always deals 20 damage.'},
  absorb:{name:'Absorb',el:'grass',pow:20,acc:100,pp:20,drain:'half',desc:'Drains half the damage dealt as HP.'},
  petaldance:{name:'Petal Dance',el:'grass',pow:70,acc:100,pp:20,thrash:true,desc:'Dances for 2–3 turns, then gets confused.'},
  poisongas:{name:'Poison Gas',el:'venom',acc:55,pp:40,status:'psn',desc:'Poisons the foe.'},
  sludge:{name:'Sludge',el:'venom',pow:65,acc:100,pp:20,chance:{p:.3,st:'psn'}},
  acidarmor:{name:'Acid Armor',el:'venom',acc:100,pp:40,stat:{who:'self',s:'def',n:2},desc:'Sharply raises Defence.'},
  smog:{name:'Smog',el:'venom',pow:20,acc:70,pp:20,chance:{p:.4,st:'psn'}},
  smokescreen:{name:'Smokescreen',el:'normal',acc:100,pp:20,stat:{who:'foe',s:'acc',n:-1},desc:'Lowers the foe\'s accuracy.'},
  splash:{name:'Splash',el:'normal',acc:100,pp:40,splash:true,desc:'Flops around. Nothing happens.'},
  dragonrage:{name:'Dragon Rage',el:'typeless',acc:100,pp:10,fixed:40,desc:'Always deals 40 damage.'},
  hydropump:{name:'Hydro Pump',el:'water',pow:120,acc:80,pp:5},
  hyperbeam:{name:'Hyper Beam',el:'normal',pow:150,acc:90,pp:5,recharge:true,desc:'A huge blast. The user must rest next turn.'},
  megapunch:{name:'Mega Punch',el:'normal',pow:80,acc:85,pp:20}});
// ---------- familiars (Gen 1 stats, rates and learnsets) ----------
Object.assign(SP,{
  hushpuff:{dex:39,name:'Hushpuff',types:['normal'],base:[115,45,20,25,20],grow:'f',bexp:76,catch:170,
    learn:L([1,'sing'],[9,'pound'],[14,'disable'],[19,'curl'],[24,'doubleslap'],[29,'rest'],[34,'bodyslam'],[39,'doubleedge']),
    lore:'A round puff of fur that sings anyone who listens to sleep. Like the sandman of European folk tales, it means no harm — it only wants an audience that stays awake.'},
  hushmother:{dex:40,name:'Hushmother',types:['normal'],base:[140,70,45,50,45],grow:'f',bexp:109,catch:50,
    learn:L([1,'sing'],[1,'disable'],[1,'curl'],[1,'doubleslap']),
    lore:'Its fur is so soft that those who touch it drift off at once. It is said to hum the lullabies that grandmothers once sang by the hearth.'},
  moonkin:{dex:35,name:'Moonkin',types:['normal'],base:[70,45,48,60,35],grow:'f',bexp:68,catch:150,
    learn:L([1,'pound'],[1,'growl'],[13,'sing'],[18,'doubleslap'],[24,'minimize'],[31,'metronome'],[39,'curl'],[48,'lightscreen']),
    lore:'A shy fairy that dances in rings on moonlit nights. Old tales say anyone who joins a fairy dance loses track of time for a hundred years.'},
  moonmaiden:{dex:36,name:'Moonmaiden',types:['normal'],base:[95,70,73,85,60],grow:'f',bexp:129,catch:25,
    learn:L([1,'sing'],[1,'doubleslap'],[1,'minimize'],[1,'metronome']),
    lore:'It wears a crescent of moonlight. Like Selene of Greek myth, it only shows itself to those who stay quiet under the full moon.'},
  nagling:{dex:23,name:'Nagling',types:['venom'],base:[35,60,44,40,55],grow:'mf',bexp:62,catch:255,
    learn:L([1,'wrap'],[1,'glare'],[10,'poisonsting'],[17,'bite'],[24,'stare'],[31,'screech'],[38,'acid']),
    lore:'A young serpent that coils silently in the grass. In South and Southeast Asian legend, the Naga are serpent spirits who guard treasure and water.'},
  nagaraja:{dex:24,name:'Nagaraja',types:['venom'],base:[60,85,69,65,80],grow:'mf',bexp:147,catch:90,
    learn:L([1,'wrap'],[1,'glare'],[1,'poisonsting'],[10,'poisonsting'],[17,'bite'],[27,'stare'],[36,'screech'],[47,'acid']),
    lore:'The serpent king. The face-like pattern on its hood frightens away its enemies, just as the Naga kings of legend guarded their underwater palaces.'},
  strixling:{dex:41,name:'Strixling',types:['venom','sky'],base:[40,45,35,40,55],grow:'mf',bexp:54,catch:255,
    learn:L([1,'leechlife'],[10,'supersonic'],[15,'bite'],[21,'confuseray'],[28,'wingattack'],[36,'haze']),
    lore:'It has no eyes and finds its way with shrill cries. The Romans told of the strix, a night bird that drank the blood of sleepers.'},
  strixmaw:{dex:42,name:'Strixmaw',types:['venom','sky'],base:[75,80,70,75,90],grow:'mf',bexp:171,catch:90,
    learn:L([1,'leechlife'],[1,'screech'],[1,'bite'],[10,'supersonic'],[15,'bite'],[21,'confuseray'],[32,'wingattack'],[43,'haze']),
    lore:'Once it bites, it will not let go until it has drunk its fill. Travellers in old Europe hung garlic by the door to keep its kind away.'},
  ringcap:{dex:46,name:'Ringcap',types:['swarm','grass'],base:[35,70,55,55,25],grow:'mf',bexp:70,catch:190,
    learn:L([1,'scratch2'],[13,'stunspore'],[20,'leechlife'],[27,'spore'],[34,'slash'],[41,'bloom']),
    lore:'A little bug with two mushrooms on its back. Mushrooms that grow in circles are called fairy rings — step inside one, and the fair folk may keep you.'},
  ringhusk:{dex:47,name:'Ringhusk',types:['swarm','grass'],base:[60,95,80,80,30],grow:'mf',bexp:128,catch:75,
    learn:L([1,'scratch2'],[1,'stunspore'],[1,'leechlife'],[13,'stunspore'],[20,'leechlife'],[30,'spore'],[39,'slash'],[48,'bloom']),
    lore:'The mushroom has taken over completely. It prefers damp, dark places and scatters spores whenever it is startled.'},
  lodelet:{dex:81,name:'Lodelet',types:['storm'],base:[25,35,70,95,45],grow:'mf',bexp:89,catch:190,
    learn:L([1,'headbump'],[21,'sonicboom'],[25,'zap'],[29,'supersonic'],[35,'stunbolt'],[41,'starshot'],[47,'screech']),
    lore:'A floating lodestone that hums with power. Sailors once believed magnetic mountains could pull the nails right out of passing ships.'},
  lodetrine:{dex:82,name:'Lodetrine',types:['storm'],base:[50,60,95,120,70],grow:'mf',bexp:161,catch:60,
    learn:L([1,'headbump'],[1,'sonicboom'],[1,'zap'],[21,'sonicboom'],[25,'zap'],[29,'supersonic'],[38,'stunbolt'],[46,'starshot'],[54,'screech']),
    lore:'Three Lodelets bound by their own pull. Compasses spin wildly whenever one passes overhead.'},
  blitzling:{dex:100,name:'Blitzling',types:['storm'],base:[40,30,50,55,100],grow:'mf',bexp:103,catch:190,
    learn:L([1,'headbump'],[1,'screech'],[17,'sonicboom'],[22,'selfdestruct'],[29,'lightscreen'],[36,'starshot'],[43,'explosion']),
    lore:'A crackling orb of ball lightning. People have reported glowing spheres drifting through rooms in storms for centuries, and nobody quite knows why.'},
  kugelblitz:{dex:101,name:'Kugelblitz',types:['storm'],base:[60,50,70,80,140],grow:'mf',bexp:150,catch:60,
    learn:L([1,'headbump'],[1,'screech'],[1,'sonicboom'],[17,'sonicboom'],[22,'selfdestruct'],[29,'lightscreen'],[40,'starshot'],[50,'explosion']),
    lore:'Its name is German for ball lightning. It bursts at the slightest touch, so keepers carry it very carefully.'},
  mandrakin:{dex:43,name:'Mandrakin',types:['grass','venom'],base:[45,50,55,75,30],grow:'ms',bexp:78,catch:255,
    learn:L([1,'absorb'],[15,'thistle'],[17,'stunspore'],[19,'dreampollen'],[24,'acid'],[33,'petaldance'],[46,'sunbeam']),
    lore:'A walking root with leaves on its head. Medieval herbalists warned that a mandrake pulled from the ground screams loud enough to knock you out.'},
  mandragore:{dex:44,name:'Mandragore',types:['grass','venom'],base:[60,65,70,85,40],grow:'ms',bexp:132,catch:120,
    learn:L([1,'absorb'],[1,'thistle'],[1,'stunspore'],[15,'thistle'],[17,'stunspore'],[19,'dreampollen'],[28,'acid'],[38,'petaldance'],[52,'sunbeam']),
    lore:'Its flower gives off a dreadful smell. Only one in a thousand people find it pleasant — and they say those people can hear plants talk.'},
  vinesprite:{dex:69,name:'Vinesprite',types:['grass','venom'],base:[50,75,35,70,40],grow:'ms',bexp:84,catch:255,
    learn:L([1,'bramble'],[1,'bloom'],[13,'wrap'],[15,'thistle'],[18,'dreampollen'],[21,'stunspore'],[26,'acid'],[33,'cutleaves'],[42,'slam']),
    lore:'A thin plant sprite with a bell for a head. In the old herbals, flowers shaped like bells were said to ring when the fair folk passed.'},
  vinebell:{dex:70,name:'Vinebell',types:['grass','venom'],base:[65,90,50,85,55],grow:'ms',bexp:151,catch:120,
    learn:L([1,'bramble'],[1,'bloom'],[1,'wrap'],[13,'wrap'],[15,'thistle'],[18,'dreampollen'],[23,'stunspore'],[29,'acid'],[38,'cutleaves'],[49,'slam']),
    lore:'It hangs from branches and waits for prey to wander under its open bell.'},
  bogling:{dex:88,name:'Bogling',types:['venom'],base:[80,80,50,40,25],grow:'mf',bexp:90,catch:190,
    learn:L([1,'pound'],[1,'disable'],[30,'poisongas'],[33,'minimize'],[37,'sludge'],[42,'harden'],[48,'screech'],[55,'acidarmor']),
    lore:'A blob of living bog mud. English folk tales speak of boggarts, mischievous spirits that lurk in marshes and dark corners.'},
  bogmire:{dex:89,name:'Bogmire',types:['venom'],base:[105,105,75,65,50],grow:'mf',bexp:157,catch:75,
    learn:L([1,'pound'],[1,'disable'],[1,'poisongas'],[30,'poisongas'],[33,'minimize'],[37,'sludge'],[45,'harden'],[53,'screech'],[60,'acidarmor']),
    lore:'Plants wither wherever it oozes. Its body is so foul that even its footprints poison the ground.'},
  miasmite:{dex:109,name:'Miasmite',types:['venom'],base:[40,65,95,60,35],grow:'mf',bexp:114,catch:190,
    learn:L([1,'headbump'],[1,'smog'],[32,'sludge'],[37,'smokescreen'],[40,'selfdestruct'],[45,'haze'],[48,'explosion']),
    lore:'A floating ball of foul air. People once believed sickness spread through miasma, a poisonous mist that rose from swamps.'},
  miasmaw:{dex:110,name:'Miasmaw',types:['venom'],base:[65,90,120,85,60],grow:'mf',bexp:173,catch:60,
    learn:L([1,'headbump'],[1,'smog'],[1,'sludge'],[32,'sludge'],[39,'smokescreen'],[43,'selfdestruct'],[49,'haze'],[53,'explosion']),
    lore:'Two clouds of miasma joined together. It feeds on the stale air of rubbish heaps and abandoned mines.'},
  flopkoi:{dex:129,name:'Flopkoi',types:['water'],base:[20,10,55,20,80],grow:'s',bexp:20,catch:255,
    learn:L([1,'splash'],[15,'headbump']),
    lore:'A feeble carp that can only flop about. But a Chinese legend says that any carp that leaps the Dragon Gate waterfall becomes a dragon.'},
  ryumon:{dex:130,name:'Ryumon',types:['water','sky'],base:[95,125,79,100,81],grow:'s',bexp:214,catch:45,
    learn:L([1,'bite'],[1,'dragonrage'],[1,'glare'],[1,'hydropump'],[20,'bite'],[25,'dragonrage'],[32,'glare'],[41,'hydropump'],[52,'hyperbeam']),
    lore:'The carp that leapt the Dragon Gate. Once it awakens, its fury can flatten whole towns, as the river dragons of old did.'}});
Object.assign(SP.nagling,{evo:{lv:22,to:'nagaraja'}});Object.assign(SP.strixling,{evo:{lv:22,to:'strixmaw'}});Object.assign(SP.ringcap,{evo:{lv:24,to:'ringhusk'}});
Object.assign(SP.lodelet,{evo:{lv:30,to:'lodetrine'}});Object.assign(SP.blitzling,{evo:{lv:30,to:'kugelblitz'}});Object.assign(SP.mandrakin,{evo:{lv:21,to:'mandragore'}});
Object.assign(SP.vinesprite,{evo:{lv:21,to:'vinebell'}});Object.assign(SP.bogling,{evo:{lv:38,to:'bogmire'}});Object.assign(SP.miasmite,{evo:{lv:35,to:'miasmaw'}});
Object.assign(SP.flopkoi,{evo:{lv:20,to:'ryumon'}});
SP.hushpuff.stone={item:'moonstone',to:'hushmother'};SP.moonkin.stone={item:'moonstone',to:'moonmaiden'};
TM_NO.add('flopkoi');
CODEX_ORDER.length=0;Object.keys(SP).sort((a,b)=>SP[a].dex-SP[b].dex).forEach(k=>CODEX_ORDER.push(k));
// ---------- wild familiars (Red version tables) ----------
Object.assign(WILD,{
  route3:{rate:20,slots:[[6,'wrenkin'],[5,'shrikit'],[7,'wrenkin'],[6,'shrikit'],[7,'shrikit'],[8,'wrenkin'],[8,'shrikit'],[3,'hushpuff'],[5,'hushpuff'],[7,'hushpuff']]},
  route4:{rate:20,slots:[[10,'tessling'],[10,'shrikit'],[8,'tessling'],[6,'nagling'],[8,'shrikit'],[10,'nagling'],[12,'tessling'],[12,'shrikit'],[8,'nagling'],[12,'nagling']]},
  moon1:{rate:10,slots:[[8,'strixling'],[7,'strixling'],[9,'strixling'],[8,'stonetoad'],[6,'strixling'],[10,'strixling'],[10,'stonetoad'],[8,'ringcap'],[11,'strixling'],[8,'moonkin']]},
  moonb1:{rate:10,slots:[[8,'strixling'],[7,'strixling'],[7,'stonetoad'],[8,'stonetoad'],[9,'strixling'],[10,'ringcap'],[10,'strixling'],[11,'strixling'],[9,'moonkin'],[9,'stonetoad']]},
  moonb2:{rate:10,slots:[[9,'strixling'],[9,'stonetoad'],[10,'strixling'],[10,'stonetoad'],[11,'strixling'],[10,'ringcap'],[12,'ringcap'],[10,'moonkin'],[12,'strixling'],[12,'moonkin']]}});
// ---------- items ----------
Object.assign(ITEMS,{candy:{name:'Wish Candy',candy:true},tm01:{name:'Scroll: Mega Punch',tm:'megapunch'},tm04:{name:'Scroll: Gale Shove',tm:'galeshove'},
  tm12:{name:'Scroll: Water Jet',tm:'waterjet'},domefossil:{name:'Dome Fossil',use:false},helixfossil:{name:'Spiral Fossil',use:false}});
async function useCandy(m){S.items.candy--;const old=m.mhp;m.lv++;m.exp=Math.max(m.exp||0,expAt(m.sp,m.lv));calcMon(m);m.hp=Math.min(m.mhp,m.hp+m.mhp-old);
  typeof jingle==='function'&&jingle('levelup');await say('',`${SP[m.sp].name} grew to level ${m.lv}!`);await learnMoves(m);
  if(SP[m.sp].evo&&m.lv>=SP[m.sp].evo.lv)await stoneEvolve(m,SP[m.sp].evo.to);saveGame()}
// ---------- models ----------
function moonModel(sp,g,b,u){
  const pinkB=(c,s)=>{ell(c,0.36*s,0.34*s,0.36*s,0,0.38*s,0,b);[-1,1].forEach(q=>{famEye(b,q*0.13*s,0.46*s,0.29*s,1.15*s);ell(c,0.1*s,0.06*s,0.12*s,q*0.17*s,0.06*s,0.06*s,b)})};
  if(sp==='hushpuff'){const c=0xf6b8c8;pinkB(c,1);[-1,1].forEach(q=>{cone(0.11,0.2,c,q*0.2,0.72,0,b,0,-q*0.5);cone(0.06,0.11,0x5a3a44,q*0.21,0.72,0.02,b,0,-q*0.5)});
    const curl=mesh(new THREE.TorusGeometry(0.07,0.025,6,14,Math.PI*1.5),mc(c));curl.position.set(0,0.7,0.22);b.add(curl);ell(0xf08aa0,0.04,0.025,0.02,0,0.34,0.34,b,false);u.kind='hop';u.h=0.8;return true}
  if(sp==='hushmother'){const c=0xf6b8c8;ell(c,0.4,0.5,0.38,0,0.52,0,b);ell(0xfff2f4,0.3,0.36,0.1,0,0.46,0.28,b);[-1,1].forEach(q=>{famEye(b,q*0.14,0.78,0.3,1.1);ell(c,0.1,0.32,0.06,q*0.2,1.12,-0.02,b).rotation.z=-q*0.25;ell(c,0.12,0.07,0.14,q*0.2,0.06,0.08,b);ell(c,0.07,0.16,0.07,q*0.38,0.48,0.06,b).rotation.z=q*0.5});
    for(let i=0;i<5;i++)ell(0xfff2f4,0.09,0.09,0.09,Math.cos(i*1.3)*0.1,0.98+Math.sin(i)*0.03,0.18+Math.sin(i*1.3)*0.05,b,false);u.kind='hop';u.h=1.25;return true}
  if(sp==='moonkin'||sp==='moonmaiden'){const big=sp==='moonmaiden',s=big?1.35:1,c=0xf8c8d0;ell(c,0.3*s,0.34*s,0.28*s,0,0.4*s,0,b);[-1,1].forEach(q=>{famEye(b,q*0.11*s,0.5*s,0.24*s,1.05*s);
      cone(0.08*s,0.24*s,c,q*0.17*s,0.8*s,-0.02,b,0,-q*0.35);cone(0.05*s,0.08*s,0x5a3a32,q*0.2*s,0.9*s,-0.02,b,0,-q*0.35);ell(c,0.06*s,0.12*s,0.06*s,q*0.3*s,0.38*s,0.04,b).rotation.z=q*0.5;ell(c,0.08*s,0.05*s,0.11*s,q*0.12*s,0.05*s,0.06,b)});
    const curl=mesh(new THREE.TorusGeometry(0.06*s,0.022*s,6,14,Math.PI*1.6),mc(c));curl.position.set(0,0.76*s,0.12*s);b.add(curl);
    const wm=new THREE.MeshToonMaterial({color:0xfff6fa,transparent:true,opacity:0.8,side:THREE.DoubleSide,gradientMap:gm});u.wings=[];
    [-1,1].forEach(q=>{const p=new THREE.Group();p.position.set(q*0.12*s,0.5*s,-0.22*s);b.add(p);const w=new THREE.Mesh(new THREE.CircleGeometry((big?0.26:0.14)*s,14),wm);w.position.set(q*0.14*s,0.06*s,0);w.rotation.y=q*0.5;p.add(w);u.wings.push(p)});
    if(big){const moon=mesh(new THREE.TorusGeometry(0.11,0.025,6,16,Math.PI*1.2),mc(0xf0cf86));moon.position.set(0,1.18,0.05);moon.rotation.z=-0.6;b.add(moon)}
    u.kind='fairy';u.h=0.95*s;return true}
  if(sp==='nagling'||sp==='nagaraja'){const big=sp==='nagaraja',s=big?1.45:1,c=big?0x6a4a8a:0x8a5ab0,bel=0xe8d27a;
    [0,1].forEach(i=>{const t=mesh(new THREE.TorusGeometry((0.26-i*0.07)*s,0.085*s,8,22),mc(c));t.rotation.x=Math.PI/2;t.position.y=(0.09+i*0.13)*s;b.add(t)});
    const neck=new THREE.Group();neck.position.set(0,0.3*s,0.05*s);b.add(neck);u.neck=neck;const nk=cyl(0.075*s,0.085*s,0.42*s,c,0,0.2*s,0,neck,10);nk.rotation.x=0.15;
    ell(bel,0.05*s,0.18*s,0.05*s,0,0.2*s,0.06*s,neck,false);const hd=ell(c,0.13*s,0.1*s,0.16*s,0,0.46*s,0.08*s,neck);
    [-1,1].forEach(q=>famEye(neck,q*0.07*s,0.5*s,0.18*s,0.75*s));ell(0xd03a3a,0.012*s,0.012*s,0.08*s,0,0.42*s,0.27*s,neck,false);
    if(big){const hood=new THREE.Mesh(new THREE.CircleGeometry(0.26*s,18),new THREE.MeshToonMaterial({color:c,side:THREE.DoubleSide,gradientMap:gm}));hood.position.set(0,0.34*s,-0.02);hood.scale.set(1,1.2,1);neck.add(hood);
      const face=new THREE.Mesh(new THREE.CircleGeometry(0.1*s,14),new THREE.MeshBasicMaterial({color:0xd8b84a,side:THREE.DoubleSide}));face.position.set(0,0.32*s,0.0);neck.add(face);
      [-1,1].forEach(q=>{const sp2=new THREE.Mesh(new THREE.CircleGeometry(0.035*s,10),new THREE.MeshBasicMaterial({color:0x3a1a1a,side:THREE.DoubleSide}));sp2.position.set(q*0.05*s,0.36*s,0.004);neck.add(sp2)})}
    else{cone(0.04,0.1,0xe8c35a,0.22,0.09,-0.18,b,Math.PI/2)}
    u.kind='snake';u.h=0.75*s;return true}
  if(sp==='strixling'||sp==='strixmaw'){const big=sp==='strixmaw',s=big?1.4:1,c=0x5a7ac8;ell(c,0.2*s,0.22*s,0.18*s,0,0.55*s,0,b);
    if(big){ell(0x2a1a2a,0.13*s,0.11*s,0.05*s,0,0.52*s,0.15*s,b,false);ell(0xd0405a,0.08*s,0.05*s,0.04*s,0,0.49*s,0.17*s,b,false);[-1,1].forEach(q=>{famEye(b,q*0.08*s,0.68*s,0.15*s,0.6*s);cone(0.02*s,0.06*s,0xffffff,q*0.06*s,0.58*s,0.18*s,b,Math.PI)})}
    else{ell(0x2a1a2a,0.06,0.03,0.03,0,0.5,0.17,b,false);[-1,1].forEach(q=>cone(0.015,0.05,0xffffff,q*0.03,0.47,0.18,b,Math.PI))}
    [-1,1].forEach(q=>cone(0.07*s,0.26*s,c,q*0.1*s,0.82*s,0,b,0,-q*0.3));
    const wm=new THREE.MeshToonMaterial({color:0x7a5ab0,side:THREE.DoubleSide,gradientMap:gm});u.wings=[];
    [-1,1].forEach(q=>{const p=new THREE.Group();p.position.set(q*0.16*s,0.6*s,-0.02);b.add(p);const sh=new THREE.Shape();sh.moveTo(0,0.12);sh.lineTo(0.5,0.18);sh.lineTo(0.44,0.02);sh.lineTo(0.34,0.08);sh.lineTo(0.24,-0.04);sh.lineTo(0.14,0.04);sh.lineTo(0,-0.08);
      const w=new THREE.Mesh(new THREE.ShapeGeometry(sh),wm);w.scale.set(q*s,s,s);p.add(w);u.wings.push(p)});
    [-1,1].forEach(q=>{const l=cyl(0.015*s,0.01*s,0.25*s,c,q*0.06*s,0.22*s,-0.05,b,5);l.rotation.x=0.4});
    u.kind='bat';u.h=0.95*s;return true}
  if(sp==='ringcap'||sp==='ringhusk'){const big=sp==='ringhusk',s=big?1.4:1,c=0xe8873a;ell(c,0.22*s,0.16*s,0.26*s,0,0.2*s,0,b);
    [-1,1].forEach(q=>{famEye(b,q*0.08*s,0.26*s,0.22*s,0.75*s);cone(0.025*s,0.1*s,0xf0e6d2,q*0.05*s,0.12*s,0.26*s,b,1.9)});u.legs=[];
    [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,c2])=>{const f=ell(0xf0c070,0.05*s,0.07*s,0.05*s,a*0.18*s,0.07*s,c2*0.13*s,b);u.legs.push(f)});
    const capM=mc(0xd0383a),dot=(par,x,y,z,r)=>ell(0xfff6e0,r,r*0.5,r,x,y,z,par,false);
    const cap=(x,z,r)=>{const m=mesh(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),capM);m.position.set(x,0.3*s,z);b.add(m);for(let i=0;i<4;i++){const a=i*1.57+0.4;dot(b,x+Math.cos(a)*r*0.6,0.3*s+r*0.7,z+Math.sin(a)*r*0.6,r*0.18)}cyl(r*0.25,r*0.3,0.08*s,0xfff6e0,x,0.28*s,z,b,8)};
    if(big)cap(0,-0.04*s,0.36*s);else{cap(-0.11,-0.06,0.13);cap(0.11,-0.06,0.13)}
    u.kind='walk4';u.h=0.55*s;return true}
  if(sp==='lodelet'||sp==='lodetrine'){const one=(par,x,y,z,s)=>{const gg=new THREE.Group();gg.position.set(x,y,z);par.add(gg);const met=0xb8c0c8;
      const bd=mesh(new THREE.SphereGeometry(0.2*s,18,12),mc(met));gg.add(bd);famEye(gg,0,0.02*s,0.17*s,1.2*s);
      cyl(0.03*s,0.04*s,0.14*s,0x8a929a,0,0.24*s,0,gg,8);ell(0x8a929a,0.06*s,0.025*s,0.06*s,0,0.32*s,0,gg,false);
      [-1,1].forEach(q=>{const hs=mesh(new THREE.TorusGeometry(0.08*s,0.03*s,6,14,Math.PI),mc(0x9aa2aa));hs.position.set(q*0.27*s,0,0);hs.rotation.z=q>0?-Math.PI/2:Math.PI/2;gg.add(hs);
        [-1,1].forEach(k=>ell(k>0?0xd04040:0x4070d0,0.035*s,0.035*s,0.035*s,q*0.27*s+q*0.0,k*0.08*s,0,gg,false))});return gg};
    if(sp==='lodelet')one(b,0,0.55,0,1);else{one(b,0,0.85,0,1);one(b,-0.24,0.5,0,1);one(b,0.24,0.5,0,1)}
    u.kind='float';u.h=sp==='lodelet'?0.8:1.1;return true}
  if(sp==='blitzling'||sp==='kugelblitz'){const big=sp==='kugelblitz',s=big?1.25:1,top=big?0xf4f4ee:0xd83a3a,bot=big?0xd83a3a:0xf4f4ee;
    const o=new THREE.Group();o.position.y=0.3*s;b.add(o);u.ball=o;
    const h1=mesh(new THREE.SphereGeometry(0.3*s,20,10,0,Math.PI*2,0,Math.PI/2),mc(top));o.add(h1);const h2=mesh(new THREE.SphereGeometry(0.3*s,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),mc(bot));o.add(h2);
    const band=mesh(new THREE.TorusGeometry(0.3*s,0.015*s,6,28),mc(0x2b2b33));band.rotation.x=Math.PI/2;o.add(band);
    [-1,1].forEach(q=>{const e=famEye(o,q*0.1*s,0.08*s,0.26*s,0.9*s);const br=ell(0x2b2b33,0.07*s,0.015*s,0.02*s,q*0.1*s,0.17*s,0.28*s,o,false);br.rotation.z=q*0.4});
    if(big){const m=mesh(new THREE.TorusGeometry(0.1*s,0.015*s,6,16,Math.PI),mc(0x2b2b33));m.rotation.z=Math.PI;m.position.set(0,-0.06*s,0.28*s);o.add(m)}
    u.kind='roll';u.h=0.65*s;return true}
  if(sp==='mandrakin'||sp==='mandragore'){const big=sp==='mandragore',s=big?1.3:1,c=0x3f5aa8;ell(c,0.24*s,0.26*s,0.24*s,0,0.3*s,0,b);
    [-1,1].forEach(q=>{const e=famEye(b,q*0.09*s,0.36*s,0.2*s,0.8*s);ell(c,0.07*s,0.05*s,0.09*s,q*0.12*s,0.05*s,0.04,b)});
    if(big){ell(0xd04030,0.18,0.1,0.18,0,0.64*s,0,b);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const p=ell(0xb03020,0.1,0.04,0.07,Math.cos(a)*0.16,0.66*s,Math.sin(a)*0.16,b);p.rotation.y=-a}
      const dr=ell(0xb8d860,0.03,0.08,0.03,0.08*s,0.18*s,0.22*s,b,false)}
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2,l=ell(0x5aa845,0.06,0.24,0.03,Math.cos(a)*0.08,0.62*s+(big?0.05:0),Math.sin(a)*0.08,b);l.rotation.set(Math.sin(a)*0.5,0,-Math.cos(a)*0.5)}
    u.kind='hop';u.h=0.85*s;return true}
  if(sp==='vinesprite'||sp==='vinebell'){const big=sp==='vinebell',yel=0xe8d24a;
    if(!big){cyl(0.03,0.035,0.5,0x7cb848,0,0.25,0,b,6);const hd=mesh(new THREE.ConeGeometry(0.14,0.26,14,1,true),new THREE.MeshToonMaterial({color:yel,side:THREE.DoubleSide,gradientMap:gm}));hd.position.set(0,0.62,0.06);hd.rotation.x=Math.PI/2+0.4;b.add(hd);
      [-1,1].forEach(q=>{famEye(b,q*0.05,0.68,0.0,0.6);const l=ell(0x5aa845,0.12,0.03,0.05,q*0.12,0.3,0,b);l.rotation.z=q*0.5;ell(0x5aa845,0.06,0.02,0.1,q*0.05,0.02,0.05,b)});u.h=0.8}
    else{const bd=mesh(new THREE.SphereGeometry(0.3,16,12,0,Math.PI*2,0,Math.PI*0.75),new THREE.MeshToonMaterial({color:yel,side:THREE.DoubleSide,gradientMap:gm}));bd.position.y=0.4;bd.rotation.x=-0.5;b.add(bd);
      ell(0xd05050,0.2,0.08,0.1,0,0.36,0.2,b,false);[-1,1].forEach(q=>{famEye(b,q*0.1,0.56,0.22,0.8);const l=ell(0x5aa845,0.18,0.04,0.08,q*0.3,0.32,0,b);l.rotation.z=q*0.6});
      cyl(0.02,0.02,0.3,0x7cb848,0,0.8,-0.05,b,6);ell(0x5aa845,0.1,0.03,0.06,0.06,0.94,-0.05,b);u.h=1.0}
    u.kind='still';return true}
  if(sp==='bogling'||sp==='bogmire'){const big=sp==='bogmire',s=big?1.5:1,c=0x8a5ab0;const bl=ell(c,0.34*s,0.24*s,0.32*s,0,0.22*s,0,b);u.blob=bl;u.bs=bl.scale.clone();
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;ell(c,0.1*s,0.08*s,0.1*s,Math.cos(a)*0.3*s,0.05*s,Math.sin(a)*0.3*s,b,false)}
    [-1,1].forEach(q=>famEye(b,q*0.1*s,0.36*s,0.26*s,0.85*s));ell(0x4a2a5a,0.12*s,0.06*s,0.03*s,0,0.24*s,0.31*s,b,false);
    if(big)[-1,1].forEach(q=>{const a=ell(c,0.1*s,0.2*s,0.1*s,q*0.36*s,0.32*s,0.08,b);a.rotation.z=q*0.8});u.kind='blob';u.h=0.6*s;return true}
  if(sp==='miasmite'||sp==='miasmaw'){const ball=(x,y,z,r)=>{ell(0x7a5a9a,r,r,r,x,y,z,b);for(let i=0;i<5;i++){const a=i*1.3,e=i*0.7;ell(0x5a3a7a,r*0.2,r*0.2,r*0.08,x+Math.cos(a)*Math.cos(e)*r*0.95,y+Math.sin(e)*r*0.7,z+Math.sin(a)*r*0.5,b,false)}
      ell(0xe8dfc8,r*0.18,r*0.14,r*0.04,x,y-r*0.45,z+r*0.88,b,false);[-1,1].forEach(q=>famEye(b,x+q*r*0.3,y+r*0.15,z+r*0.85,r*2.6));ell(0x2a1a2a,r*0.35,r*0.1,r*0.05,x,y-r*0.15,z+r*0.92,b,false)};
    if(sp==='miasmite')ball(0,0.6,0,0.3);else{ball(-0.18,0.75,0,0.32);ball(0.24,0.5,0.05,0.24)}
    u.puffs=[];for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),new THREE.MeshBasicMaterial({color:0xc8b8a0,transparent:true,opacity:0.5}));b.add(p);u.puffs.push(p)}
    u.kind='float';u.h=sp==='miasmite'?0.95:1.15;return true}
  if(sp==='flopkoi'){const c=0xe8583a;const bd=ell(c,0.12,0.26,0.32,0,0.32,0,b);ell(0xf8e8d0,0.1,0.16,0.22,0,0.24,0.06,b,false);
    [-1,1].forEach(q=>{famEye(b,q*0.1,0.42,0.22,0.8);const w=cyl(0.008,0.006,0.24,0xf0d070,q*0.06,0.3,0.32,b,4);w.rotation.z=q*1.1;w.rotation.x=0.4;const fn=ell(0xf8f0e0,0.02,0.08,0.1,q*0.11,0.24,0.02,b);fn.rotation.z=q*0.5});
    for(let i=0;i<3;i++){const f=ell(0xf8f0e0,0.02,0.1,0.06,0,0.6-i*0.02,0.1-i*0.1,b);f.rotation.x=-0.3}
    const tail=new THREE.Group();tail.position.set(0,0.3,-0.3);b.add(tail);u.tail=tail;[-1,1].forEach(q=>{const t=ell(0xf8f0e0,0.02,0.14,0.08,0,q*0.08,-0.08,tail);t.rotation.x=q*0.6});
    ell(0xf0c050,0.05,0.04,0.02,0,0.28,0.32,b,false);u.kind='flop';u.h=0.7;return true}
  if(sp==='ryumon'){u.segs=[];for(let i=0;i<8;i++){const r=i===0?0.32:0.3-i*0.022;const s=new THREE.Group();b.add(s);const m=mesh(new THREE.SphereGeometry(r,14,10),mc(i===0?0x3a7ac8:0x3a6ab8));s.add(m);
      if(i>0)ell(0xf0e0a8,r*0.6,r*0.5,r*0.5,0,-r*0.35,r*0.4,s,false);if(i>0&&i<7)cone(0.06,0.18,0xf4f4f4,0,r*0.95,0,s,-0.3);u.segs.push(s)}
    const hd=u.segs[0];famEye(hd,-0.13,0.08,0.22,1.1);famEye(hd,0.13,0.08,0.22,1.1);ell(0xf0e0a8,0.2,0.08,0.14,0,-0.12,0.2,hd,false);ell(0xd03a3a,0.14,0.04,0.08,0,-0.14,0.26,hd,false);
    [-1,1].forEach(q=>{cone(0.05,0.34,0xf4f4f4,q*0.14,0.32,-0.08,hd,-0.6,-q*0.4);const w=cyl(0.012,0.008,0.5,0xf0d070,q*0.2,-0.05,0.24,hd,4);w.rotation.z=q*1.3;w.rotation.x=0.3;
      const fin=new THREE.Mesh(new THREE.CircleGeometry(0.14,10),new THREE.MeshToonMaterial({color:0xf4f4f4,side:THREE.DoubleSide,gradientMap:gm}));fin.position.set(q*0.3,0.02,0);fin.rotation.y=q*1.2;hd.add(fin)});
    const tf=new THREE.Mesh(new THREE.CircleGeometry(0.26,12),new THREE.MeshToonMaterial({color:0x2a5aa8,side:THREE.DoubleSide,gradientMap:gm}));tf.position.set(0,0,-0.2);tf.rotation.y=Math.PI/2;u.segs[7].add(tf);
    u.segs.forEach((sg,i)=>{const a=i/7;sg.position.set(0,0.3+1.4*Math.pow(1-a,1.3),0.35-a*0.95)});u.kind='wyrm';u.h=2.0;return true}
  return false}
const MOON_SP=new Set(['hushpuff','hushmother','moonkin','moonmaiden','nagling','nagaraja','strixling','strixmaw','ringcap','ringhusk','lodelet','lodetrine','blitzling','kugelblitz',
  'mandrakin','mandragore','vinesprite','vinebell','bogling','bogmire','miasmite','miasmaw','flopkoi','ryumon']);
{const _mf=makeFamiliar;makeFamiliar=function(sp){if(!MOON_SP.has(sp))return _mf(sp);const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[]};g.userData=u;
  moonModel(sp,g,b,u);addOutlines(g);return g}}
{const _af=animFam;animFam=function(g,t,moving){const u=g.userData,b=u.b;if(!u||!b)return _af(g,t,moving);
  if(u.kind==='fairy'){b.position.y=moving?Math.abs(Math.sin(t*8))*0.12:Math.abs(Math.sin(t*2))*0.05;b.rotation.z=Math.sin(t*1.6)*0.06;u.wings.forEach((p,i)=>p.rotation.y=(i?-1:1)*Math.sin(t*10)*0.4);return}
  if(u.kind==='snake'){u.neck.rotation.z=Math.sin(t*1.8)*0.12;u.neck.rotation.x=Math.sin(t*1.2)*0.06-(moving?0.15:0);b.position.z=moving?Math.sin(t*10)*0.03:0;return}
  if(u.kind==='bat'){b.position.y=0.3+Math.sin(t*3)*0.1;u.wings.forEach((p,i)=>p.rotation.y=(i?1:-1)*Math.sin(t*16)*0.7);return}
  if(u.kind==='float'){b.position.y=0.12+Math.sin(t*2)*0.08;b.rotation.y=Math.sin(t*0.8)*0.3;if(u.puffs)u.puffs.forEach((p,i)=>{const k=(t*0.6+i/4)%1;p.position.set(Math.sin(i*2.1)*0.35,0.4+k*0.6,Math.cos(i*2.1)*0.3);p.material.opacity=0.5*(1-k);p.scale.setScalar(0.6+k)});return}
  if(u.kind==='roll'){u.ball.position.y=(u.h*0.46)+(moving?Math.abs(Math.sin(t*10))*0.08:0);u.ball.rotation.x=moving?t*8:Math.sin(t*2)*0.1;return}
  if(u.kind==='blob'){const k=Math.sin(t*(moving?8:2.5));u.blob.scale.set(u.bs.x*(1+k*0.06),u.bs.y*(1-k*0.08),u.bs.z*(1+k*0.06));return}
  if(u.kind==='flop'){const k=Math.abs(Math.sin(t*(moving?9:4)));b.position.y=k*0.18;b.rotation.z=Math.sin(t*(moving?9:4))*0.4;u.tail.rotation.y=Math.sin(t*12)*0.5;return}
  return _af(g,t,moving)}}
// ---------- cries for the new familiars ----------
for(const k in SP){if(CRY_ROOT[k])continue;let r=k,st=0;for(let g=0;g<3;g++){const p=Object.keys(SP).find(q=>(SP[q].evo&&SP[q].evo.to===r)||(SP[q].stone&&SP[q].stone.to===r));if(!p)break;r=p;st++}CRY_ROOT[k]={root:r,stage:st}}
// ---------- people and places ----------
talk(r3Nerd,sayLine('Scholar','Whew… I better take a rest… Groan… That tunnel from Azurmere really takes it out of you!'));
talk(r4Woman,sayLine('Woman','Ouch! I tripped over a rocky familiar — a Stonetoad! They look just like ordinary stones.'));
addInter('out',SIGN_R3.position,'Read',sayLine('','STONESTEP ROAD — Moonfall Mountain ahead.'),1.7);
addInter('out',SIGN_MOON.position,'Read',sayLine('','MOONFALL MOUNTAIN — Tunnel entrance.'),1.7);
addInter('out',SIGN_R4.position,'Read',sayLine('','MOONFOOT TRAIL — Moonfall Mountain to Azurmere.'),1.7);
addInter('out',SIGN_ZUBAT.position,'Read',sayLine('','BEWARE! Strixling drinks blood! Keep your familiars close.'),1.7);
talk(HH3.healer,()=>healAt(HH3.healer,'hall3'),2.4);
addInter('hh3',P(HH3.vault.x,HH3.vault.z),'Check',vaultUse,1.4);
addInter('hh3',P(HH3.clip.x,HH3.clip.z),'Read',sayLine('','A clipboard. "Familiar trades — coming soon!"'),1.3);
talk(HH3.boy,sayLine('Boy',"I've got six Spirit Orbs on my belt. You can only travel with six familiars at once!"));
talk(HH3.gent,sayLine('Gentleman','The Nightcloaks have been bothering the people of Azurmere… They are always in the news!'));
talk(HH3.courier,sayLine('Courier','The courier desk is closed for now. One day keepers will trade familiars across the whole valley!'));
talk(HH3.seller,async()=>{if(S.koi){await say('Man','Well, I don\'t give refunds!');return}
  const c=await ask('Man','Hello there! Have I got a deal just for you! I\'ll let you have a swell Flopkoi for just 500 coins! What do you say?',['Yes','No']);
  if(c!==0){await say('Man','No? I\'m only doing this as a favour to you!');return}
  if(S.money<500){await say('Man','You\'ll need more money than that!');return}
  S.money-=500;S.koi=true;const m=mkMon('flopkoi',5);m.dv=m.dv||[8,8,8,8,8];if(!S.seen.includes('flopkoi'))S.seen.push('flopkoi');if(!S.caught.includes('flopkoi'))S.caught.push('flopkoi');
  typeof jingle==='function'&&jingle('catch');
  if(S.party.length<6){S.party.push(m);await say('','Ika got a Flopkoi!')}else{S.box.push(m);await say('','Ika got a Flopkoi! It was sent to the Sanctum vault.')}
  refreshHeroOrbs();saveGame()});
// ---------- the fossils on B2F ----------
const NERD_TEAM=()=>[mkMon('bogling',12),mkMon('blitzling',12),mkMon('miasmite',12)];
async function fossilNerd(){HV.x=HV.z=0;const n=moonNerd;await bang(n);const dx=hero.position.x-n.p.position.x,dz=hero.position.z-n.p.position.z,d=Math.hypot(dx,dz);
  if(d>1.3)await walkTo(n,n.p.position.x+dx/d*(d-1.2),n.p.position.z+dz/d*(d-1.2),3.4);faceHero(n);heroFace(n.p.position.x,n.p.position.z);
  await say('Scholar','Hey, stop! I found these fossils! They\'re both mine!');
  const r=await battle({trainer:{name:'Scholar',npc:n,party:NERD_TEAM(),base:25,win:'OK! I\'ll share!'}});
  if(r==='win'){S.beat.b2nerd=true;const q=tp('moonb2',12,8);moveNPC(n,'out',q.x,q.z,Math.PI/2);await say('Scholar','We\'ll each take one! No being greedy!');saveGame()}else if(r==='lose')await blackout()}
function nerdSees(){if(S.beat.b2nerd||where!=='out')return false;const m=mapAt(hero.position.x,hero.position.z);if(!m||m.id!=='moonb2')return false;
  const n=moonNerd.p.position,dx=hero.position.x-n.x,dz=hero.position.z-n.z;return Math.abs(dz)<0.8&&dx>0&&dx<=3*T+0.3}
talk(moonNerd,async()=>{if(!S.beat.b2nerd){await fossilNerd();return}
  if(!S.fossil){await say('Scholar','We\'ll each take one! No being greedy!');return}
  await say('Scholar','Far away on Cinder Isle there\'s a familiar lab. They study how to wake fossils back up.')});
function hideFossils(){FOSSILS.forEach(f=>{const g=!!S.fossil;f.g.visible=!g;f.c.room=g?'none':'out'})}
FOSSILS.forEach(f=>addInter('out',P(f.c.x,f.c.z),'Look',async()=>{
  if(!S.beat.b2nerd){await fossilNerd();return}
  const nm={dome:'Dome Fossil',helix:'Spiral Fossil'}[f.k];const c=await ask('',`You want the ${nm}?`,['Yes','No']);if(c!==0)return;
  S.fossil=f.k;S.items[f.k+'fossil']=1;typeof jingle==='function'&&jingle('item');await say('',`Ika got the ${nm}!`);hideFossils();
  faceHero(moonNerd);await say('Scholar','All right. Then this one is mine!');
  await say('Scholar','Far away on Cinder Isle there\'s a familiar lab. They study how to wake fossils back up.');saveGame()},1.2,()=>!S.fossil));
{const _ws=worldStep;worldStep=function(hx,hz,m){if(nerdSees()){run(fossilNerd);return true}return _ws(hx,hz,m)}}
{const _aw=applyWorldState;applyWorldState=function(){_aw();hideFossils()}}
hideFossils();
// ---------- cave atmosphere: dark, close fog, a glowing staff ----------
const caveLight=new THREE.PointLight(0xffe2b0,0,9,1.6);if(!LOWQ)scene.add(caveLight);
{let inCave=false;const _o=onTick;onTick=function(dt,t){_o(dt,t);
  const m=where==='out'&&mapAt(hero.position.x,hero.position.z),cv=!!(m&&m.cave)||(caveBattle&&where==='bat');
  if(cv!==inCave){inCave=cv;if(!cv&&(where==='out'||where==='bat'))setWorldQuiet('out')}
  if(cv){scene.background.set(0x0d0a09);scene.fog.color.set(0x0d0a09);scene.fog.near=9;scene.fog.far=26;if(typeof skyDome!=='undefined')skyDome.visible=false;
    if(where==='bat')caveLight.position.set(AR.cx,3,AR.cz+1.5);else caveLight.position.set(hero.position.x,2.4,hero.position.z+0.6);caveLight.intensity=1.5+Math.sin(t*3)*0.08}
  else caveLight.intensity=0;
}}
// battles started underground use a cave arena
let caveBattle=false;
const ARENA_MEADOW=[];scene.children.forEach(o=>{if(o.isMesh&&Math.hypot(o.position.x-AR.cx,o.position.z-AR.cz)<10)ARENA_MEADOW.push(o)});
const CAVE_ARENA=(()=>{const g=new THREE.Group();g.visible=false;scene.add(g);
  const d=mesh(new THREE.CylinderGeometry(9,9,0.3,48),mc(0x4d433a),false);d.position.set(AR.cx,-0.15,AR.cz);g.add(d);
  [[-1.7,1.3],[1.7,-0.6]].forEach(([x,z])=>{const p=mesh(new THREE.CylinderGeometry(1.0,1.05,0.06,32),mc(0x6b5d4f),false);p.position.set(AR.cx+x,0.02,AR.cz+z);p.scale.z=0.75;g.add(p)});
  const rg=rockBlock(4.1,0.1);
  for(let i=0;i<26;i++){const a=Math.PI*0.95+i/25*Math.PI*1.1,r=rr(6.5,8.5),x=AR.cx+Math.cos(a)*r,z=AR.cz+Math.sin(a)*r*0.8-1,h=rr(2.6,4.2);
    const w=mesh(rg,mc(CWALL[i%4]));w.position.set(x,h/2,z);w.scale.set(rr(1.1,1.6),h,rr(1.1,1.6));w.rotation.y=rr(0,6);g.add(w);
    if(i%3===0)for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(0.16,0),glowM(0xc8dcff));c.scale.set(0.6,1.6,0.6);c.position.set(x+rr(-0.5,0.5)-Math.cos(a)*0.9,rr(0.4,1.6),z+rr(-0.4,0.4)-Math.sin(a)*0.7);c.rotation.set(rr(-0.4,0.4),rr(0,6),rr(-0.4,0.4));g.add(c)}}
  for(let i=0;i<14;i++){const x=AR.cx+rr(-6,6),z=AR.cz+rr(-4.5,-1.5);const st=mesh(new THREE.ConeGeometry(rr(0.15,0.3),rr(0.5,1.2),6),mc(CWALL[i%4]));st.position.set(x,0.3,z);g.add(st)}
  addOutlines(g);return g})();
function setCaveArena(on){caveBattle=on;CAVE_ARENA.visible=on;ARENA_MEADOW.forEach(o=>o.visible=!on)}
{const _b=battle;battle=async function(o){const m=where==='out'&&mapAt(hero.position.x,hero.position.z);setCaveArena(!!(m&&m.cave));try{return await _b(o)}finally{setCaveArena(false)}}}
// cave lighting: dim the sky light underground
{const _rf=renderFrame;renderFrame=function(){const m=where==='out'&&mapAt(hero.position.x,hero.position.z);if(!(m&&m.cave)&&!(caveBattle&&where==='bat'))return _rf();
  if(!renderFrame.L||(renderFrame.lt=(renderFrame.lt||0)+1)%120===0){renderFrame.L=[];scene.traverse(o=>{if(o.isLight&&o!==caveLight)renderFrame.L.push(o)})}
  const L=renderFrame.L.map(o=>[o,o.intensity]);const lo=!caveLight.parent;L.forEach(([o])=>o.intensity*=o.isHemisphereLight?(lo?0.62:0.4):(lo?0.42:0.25));_rf();L.forEach(([o,i])=>o.intensity=i)}}
// ---------- music ----------
SONGS.route3={bpm:138,chords:'C G Am F C G F G',bass:'walk',arp:'none',drum:'march',harm:true,
  mel:'E5/2 G5/2 C6/4 B5/2 A5/2 G5/4 D5/2 G5/2 B5/4 A5/2 G5/2 D5/4 C5/2 E5/2 A5/4 G5/2 E5/2 C5/4 F5/4 A5/2 G5/2 F5/4 E5/4 G5/2 E5/2 C5/2 E5/2 G5/4 C6/4 B5/2 A5/2 G5/2 B5/2 D6/8 C6/2 A5/2 F5/2 A5/2 C6/4 D6/4 B5/4 G5/4 D5/4 G5/4'};
SONGS.cave={bpm:84,chords:'Em C Am B Em C D B',bass:'root4',arp:'up',drum:'none',
  mel:'B4/6 G4/2 E4/8 C5/4 E5/4 G5/4 E5/4 A4/6 C5/2 E5/8 D#5/4 F#5/4 B5/8 G5/6 F#5/2 E5/8 E5/4 G5/4 C6/8 A5/4 F#5/4 D5/4 A4/4 B4/4 D#5/4 F#5/8'};
Object.assign(MAP_MUS,{route3:'route3',route4:'route3',moon1:'cave',moonb1:'cave',moonb2:'cave'});ROOM_MUS.hh3='hall';
// every instanced mesh gets instance colours, so shared override materials (the depth pre-pass) never mix programs
{const W=new THREE.Color(0xffffff);scene.traverse(o=>{if(o.isInstancedMesh&&!o.instanceColor){for(let i=0;i<o.count;i++)o.setColorAt(i,W);o.instanceColor.needsUpdate=true}})}
