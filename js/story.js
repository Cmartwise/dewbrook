// =====================================================================
//  Dewbrook — familiars, dialogue, story events and battles
//  Loaded after town.js (shares its globals).
// =====================================================================
const byId=id=>document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isDeskS=matchMedia('(hover:hover) and (pointer:fine)').matches;
function addOutlines(root){root.traverse(o=>{if(o.isMesh&&o.castShadow&&!o.userData.olDone&&o.material!==outlineMat){o.userData.olDone=1;o.add(new THREE.Mesh(o.geometry,outlineMat))}})}
function setHidden(n,h){n.hidden=h;n.p.visible=!h;n.c.room=h?'none':n.room}
function moveNPC(n,room,x,z,ry){n.room=room;n.c.room=n.hidden?'none':room;n.p.position.set(x,n.p.position.y,z);if(ry!=null)n.p.rotation.y=ry;n.c.x=x;n.c.z=z}
const walkTo=(n,x,z,sp=3.2)=>new Promise(res=>{n.target={x,z,sp,res}});
const faceHero=n=>{n.p.rotation.y=Math.atan2(hero.position.x-n.p.position.x,hero.position.z-n.p.position.z)};
const heroFace=(x,z)=>{hero.rotation.y=Math.atan2(x-hero.position.x,z-hero.position.z)};

// ---------- tweens ----------
const tweens=[];
const tween=(dur,fn)=>new Promise(res=>tweens.push({t:0,dur,fn,res}));
function updateTweens(dt){for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(k);if(k>=1){tweens.splice(i,1);w.res()}}}
const fadeEl=byId('fade');
const fadeTo=async(v,col)=>{if(col)fadeEl.style.background=col;fadeEl.style.opacity=v;await wait(300);if(!v)fadeEl.style.background=''};

// =====================================================================
//  Familiars: data (mirrors the first-generation rules)
// =====================================================================
// Element names mirror Gen 1 types: Normal, Fire, Water, Grass, Venom=Poison, Sky=Flying, Storm=Electric, Spirit=Ghost, Mind=Psychic
const EL={normal:['Normal','#9a8f80'],fire:['Fire','#e8553e'],water:['Water','#3f9fd6'],grass:['Grass','#5aa845'],venom:['Venom','#9b59b6'],
  sky:['Sky','#7fa8e0'],storm:['Storm','#d9a520'],spirit:['Spirit','#6a55a8'],mind:['Mind','#e0609a']};
const SPECIAL_EL=new Set(['fire','water','grass','storm','mind','frost']);           // Gen 1: these elements use Special
const CHART={normal:{spirit:0},fire:{fire:.5,water:.5,grass:2},water:{fire:2,water:.5,grass:.5},
  grass:{fire:.5,water:2,grass:.5,venom:.5,sky:.5},storm:{water:2,storm:.5,grass:.5,sky:2},venom:{grass:2,venom:.5,spirit:.5},
  sky:{grass:2,storm:.5},spirit:{normal:0,spirit:2,mind:0},mind:{venom:2,mind:.5}};
const effOf=(el,types)=>types.reduce((k,t)=>k*((CHART[el]&&CHART[el][t]!=null)?CHART[el][t]:1),1);
// base stats: [HP, Attack, Defence, Special, Speed]
const SP={
  crestling:{catch:45,name:'Crestling',types:['fire'],base:[39,52,43,50,65],grow:'ms',bexp:65,
    learn:[[1,'scratch'],[1,'chirp'],[9,'ember'],[15,'glare'],[22,'furypeck'],[30,'sunslash'],[38,'phoenix'],[46,'firewheel']],
    lore:'A golden pheasant chick with feathers the colour of embers. Old Chinese tales say the eldest of its kind become the Fenghuang, the phoenix of grace and virtue.'},
  glasseel:{catch:45,name:'Glasseel',types:['water'],base:[44,48,65,50,43],grow:'ms',bexp:66,
    learn:[[1,'coil'],[1,'tailflick'],[8,'bubble'],[15,'waterjet'],[22,'eelbite'],[28,'glassshell'],[35,'coilstrike'],[42,'tidal']],
    lore:'A young eel so clear you can see right through it. Legends from South and Southeast Asia tell of eels that grow into Naga, the serpent guardians of rivers.'},
  fawnlet:{catch:45,name:'Fawnlet',types:['grass','venom'],base:[45,49,49,65,45],grow:'ms',bexp:64,
    learn:[[1,'headbump'],[1,'bleat'],[7,'sapseed'],[13,'bramble'],[20,'thistle'],[27,'cutleaves'],[34,'bloom'],[41,'dreampollen'],[48,'sunbeam']],
    lore:'A spotted fawn from the old forests, with a little sprout between its ears and thistles in its fur. It is said the eldest grow antlers like Cernunnos, the Celtic lord of the wild.'},
  wrenkin:{catch:255,name:'Wrenkin',types:['normal','sky'],base:[40,45,40,35,56],grow:'ms',bexp:55,
    learn:[[1,'gust'],[5,'dustflick'],[12,'quickdart'],[19,'galeshove'],[28,'wingbeat'],[36,'tailwind'],[44,'mimicsong']],
    lore:'A tiny wren. In an old European fable, the wren became King of the Birds by riding on the eagle\'s back and flying the highest of all.'},
  tessling:{catch:255,name:'Tessling',types:['normal'],base:[30,56,35,25,72],grow:'mf',bexp:57,
    learn:[[1,'bodybump'],[1,'tailflick'],[7,'quickdart'],[14,'ironfang'],[23,'whiskerfocus'],[34,'irongnaw']],
    lore:'A quick little rat with iron-grey teeth. Japanese legend tells of Tesso, a rat spirit with teeth of iron that gnawed through a whole temple library.'},
  glimmervolt:{catch:190,name:'Glimmervolt',types:['storm'],base:[35,55,30,50,90],grow:'mf',bexp:82,
    learn:[[1,'zap'],[1,'chirp'],[9,'stunbolt'],[16,'quickdart'],[26,'starshot'],[33,'tailwind'],[43,'thunderfall']],
    lore:'A squirrel whose tail crackles before a thunderstorm. Japanese tales tell of Raijū, the lightning beast that falls to earth with the thunder.'},
  wisplet:{catch:190,name:'Wisplet',types:['spirit','venom'],base:[30,35,30,100,80],grow:'ms',bexp:95,
    learn:[[1,'chill'],[1,'dazzle'],[1,'nightveil'],[27,'lull'],[35,'dreameater']],
    lore:'A will-o\'-the-wisp: the drifting marsh light of European folklore that lures travellers off the path.'}};
const MOVES={
  scratch:{name:'Talon Scratch',el:'normal',pow:40,acc:100,pp:35},
  chirp:{name:'Chirp',el:'normal',acc:100,pp:40,stat:{who:'foe',s:'atk',n:-1},desc:'Lowers the foe\'s Attack.'},
  ember:{name:'Ember Plume',el:'fire',pow:40,acc:100,pp:25,chance:{p:.1,st:'brn'}},
  glare:{name:'Glare',el:'normal',acc:100,pp:30,stat:{who:'foe',s:'def',n:-1},desc:'Lowers the foe\'s Defence.'},
  furypeck:{name:'Fury Peck',el:'normal',pow:20,acc:100,pp:20,rage:true,desc:'Keeps attacking; Attack rises each time it is hit.'},
  sunslash:{name:'Sunslash',el:'normal',pow:70,acc:100,pp:20,hiCrit:true},
  phoenix:{name:'Phoenix Flame',el:'fire',pow:95,acc:100,pp:15,chance:{p:.1,st:'brn'}},
  firewheel:{name:'Fire Wheel',el:'fire',pow:15,acc:70,pp:15,trap:true,desc:'Traps the foe in flames for 2–5 turns.'},
  coil:{name:'Coil Lash',el:'normal',pow:35,acc:95,pp:35},
  tailflick:{name:'Tail Flick',el:'normal',acc:100,pp:30,stat:{who:'foe',s:'def',n:-1},desc:'Lowers the foe\'s Defence.'},
  bubble:{name:'Bubble Stream',el:'water',pow:20,acc:100,pp:30,chance:{p:.332,st:'spd-'}},
  waterjet:{name:'Water Jet',el:'water',pow:40,acc:100,pp:25},
  eelbite:{name:'Eel Bite',el:'normal',pow:60,acc:100,pp:25,chance:{p:.1,st:'flinch'}},
  glassshell:{name:'Glass Shell',el:'water',acc:100,pp:40,stat:{who:'self',s:'def',n:1},desc:'Raises its own Defence.'},
  coilstrike:{name:'Coil Strike',el:'normal',pow:100,acc:100,pp:15,charge:'coiled up tight'},
  tidal:{name:'Tidal Surge',el:'water',pow:120,acc:80,pp:5},
  headbump:{name:'Head Bump',el:'normal',pow:35,acc:95,pp:35},
  bleat:{name:'Bleat',el:'normal',acc:100,pp:40,stat:{who:'foe',s:'atk',n:-1},desc:'Lowers the foe\'s Attack.'},
  sapseed:{name:'Sap Seed',el:'grass',acc:90,pp:10,status:'seed',desc:'Plants a seed that drains the foe every turn.'},
  bramble:{name:'Bramble Whip',el:'grass',pow:35,acc:100,pp:10},
  thistle:{name:'Thistle Dust',el:'venom',acc:75,pp:35,status:'psn',desc:'Poisons the foe.'},
  cutleaves:{name:'Cutting Leaves',el:'grass',pow:55,acc:95,pp:25,hiCrit:true},
  bloom:{name:'Bloom',el:'normal',acc:100,pp:40,stat:{who:'self',s:'spc',n:1},desc:'Raises its own Special.'},
  dreampollen:{name:'Dream Pollen',el:'grass',acc:75,pp:15,status:'slp',desc:'Puts the foe to sleep.'},
  sunbeam:{name:'Sunbeam',el:'grass',pow:120,acc:100,pp:10,charge:'soaked up sunlight'},
  gust:{name:'Wing Gust',el:'normal',pow:40,acc:100,pp:35},
  dustflick:{name:'Dust Flick',el:'normal',acc:100,pp:15,stat:{who:'foe',s:'acc',n:-1},desc:'Lowers the foe\'s accuracy.'},
  quickdart:{name:'Quick Dart',el:'normal',pow:40,acc:100,pp:30,prio:1,desc:'Always strikes first.'},
  galeshove:{name:'Gale Shove',el:'normal',acc:85,pp:20,roar:true,desc:'Blows a wild foe away and ends the battle.'},
  wingbeat:{name:'Wing Beat',el:'sky',pow:35,acc:100,pp:35},
  tailwind:{name:'Tailwind',el:'mind',acc:100,pp:30,stat:{who:'self',s:'spd',n:2},desc:'Sharply raises its own Speed.'},
  mimicsong:{name:'Mimic Song',el:'sky',acc:100,pp:20,mirror:true,desc:'Copies the foe\'s last move.'},
  bodybump:{name:'Body Bump',el:'normal',pow:35,acc:95,pp:35},
  ironfang:{name:'Iron Fang',el:'normal',pow:80,acc:90,pp:15,chance:{p:.1,st:'flinch'}},
  whiskerfocus:{name:'Whisker Focus',el:'normal',acc:100,pp:30,focus:true,desc:'Makes critical hits more likely.'},
  irongnaw:{name:'Iron Gnaw',el:'normal',acc:90,pp:10,fixed:'half',desc:'Cuts the foe\'s HP in half.'},
  zap:{name:'Zap',el:'storm',pow:40,acc:100,pp:30,chance:{p:.1,st:'par'}},
  stunbolt:{name:'Stun Bolt',el:'storm',acc:100,pp:20,status:'par',desc:'Paralyses the foe.'},
  starshot:{name:'Star Shot',el:'normal',pow:60,acc:100,pp:20,never:true,desc:'Never misses.'},
  thunderfall:{name:'Thunderfall',el:'storm',pow:120,acc:70,pp:10,chance:{p:.1,st:'par'}},
  chill:{name:'Chill Touch',el:'spirit',pow:20,acc:100,pp:30,chance:{p:.3,st:'par'}},
  dazzle:{name:'Dazzle Light',el:'spirit',acc:100,pp:10,status:'conf',desc:'Confuses the foe.'},
  nightveil:{name:'Night Veil',el:'spirit',acc:100,pp:15,fixed:'level',desc:'Deals damage equal to its level.'},
  lull:{name:'Lull',el:'mind',acc:60,pp:20,status:'slp',desc:'Puts the foe to sleep.'},
  dreameater:{name:'Dream Eater',el:'mind',pow:100,acc:100,pp:15,drain:'dream',desc:'Only works on a sleeping foe; restores HP.'},
  struggle:{name:'Struggle',el:'typeless',pow:50,acc:100,pp:1,recoil:true}};
const COUNTER={crestling:'glasseel',glasseel:'fawnlet',fawnlet:'crestling'};
const GROW={ms:n=>n<=1?0:Math.max(0,Math.floor(1.2*n**3-15*n*n+100*n-140)),mf:n=>n**3,f:n=>Math.floor(4*n**3/5),s:n=>Math.floor(5*n**3/4)};
const expAt=(sp,lv)=>GROW[SP[sp].grow](lv);
const STATN=['hp','atk','def','spc','spd'];
function calcMon(m){const b=SP[m.sp].base,dv=m.dv||(m.dv=[8,8,8,8,8]);
  STATN.forEach((k,i)=>{const v=Math.floor((b[i]+dv[i])*2*m.lv/100);if(k==='hp')m.mhp=v+m.lv+10;else m[k]=v+5});return m}
const movesAt=(sp,lv)=>[...new Set(SP[sp].learn.filter(([l])=>l<=lv).map(([,id])=>id))].slice(-4);
function mkMon(sp,lv,wild=false){const m={sp,lv,dv:wild?[0,0,0,0,0].map(()=>(Math.random()*16)|0):[8,8,8,8,8],status:null};calcMon(m);m.hp=m.mhp;m.exp=expAt(sp,lv);
  m.moves=movesAt(sp,lv).map(id=>({id,pp:MOVES[id].pp}));return m}
function migrateFam(f){if(f&&!f.moves){const n=mkMon(f.sp,f.lv);n.hp=Math.min(f.hp,n.mhp);n.exp=expAt(f.sp,f.lv)+(f.xp||0);return n}if(f)calcMon(f);return f}
function restoreFam(m){m.hp=m.mhp;m.status=null;m.moves.forEach(x=>x.pp=MOVES[x.id].pp)}
const nextMove=m=>SP[m.sp].learn.find(([l,id])=>l>m.lv&&!m.moves.some(x=>x.id===id));
// ---------- more of the first generation: Bug & Fighting, new familiars, evolution ----------
EL.might=['Might','#c0503a'];EL.swarm=['Swarm','#9bb83a'];   // Might = Fighting, Swarm = Bug
Object.assign(CHART.fire,{swarm:2});Object.assign(CHART.grass,{swarm:.5});Object.assign(CHART.venom,{swarm:2});
Object.assign(CHART.sky,{might:2,swarm:2});Object.assign(CHART.mind,{might:2});
CHART.might={normal:2,venom:.5,sky:.5,mind:.5,swarm:.5,spirit:0};
CHART.swarm={grass:2,venom:2,mind:2,fire:.5,might:.5,sky:.5,spirit:.5};
Object.assign(MOVES,{
  peck:{name:'Peck',el:'sky',pow:35,acc:100,pp:35},
  growl:{name:'Growl',el:'normal',acc:100,pp:40,stat:{who:'foe',s:'atk',n:-1},desc:'Lowers the foe\'s Attack.'},
  furyattack:{name:'Fury Jab',el:'normal',pow:15,acc:85,pp:20,hits:'2-5',desc:'Hits 2–5 times.'},
  drillpeck:{name:'Drill Peck',el:'sky',pow:80,acc:100,pp:20},
  scratch2:{name:'Scratch',el:'normal',pow:40,acc:100,pp:35},
  poisonsting:{name:'Venom Barb',el:'venom',pow:15,acc:100,pp:35,chance:{p:.2,st:'psn'}},
  hornattack:{name:'Horn Jab',el:'normal',pow:65,acc:100,pp:25},
  horndrill:{name:'Horn Drill',el:'normal',acc:30,pp:5,ohko:true,desc:'Knocks out in one hit — if it lands.'},
  doublekick:{name:'Double Kick',el:'might',pow:30,acc:100,pp:30,hits:2,desc:'Hits twice.'},
  furyswipes:{name:'Fury Swipes',el:'normal',pow:18,acc:80,pp:15,hits:'2-5',desc:'Hits 2–5 times.'},
  stringshot:{name:'Silk Shot',el:'swarm',acc:95,pp:40,stat:{who:'foe',s:'spd',n:-1},desc:'Lowers the foe\'s Speed.'},
  harden:{name:'Harden',el:'normal',acc:100,pp:30,stat:{who:'self',s:'def',n:1},desc:'Raises its own Defence.'},
  confusion:{name:'Mind Flutter',el:'mind',pow:50,acc:100,pp:25,chance:{p:.1,st:'conf'}},
  stunspore:{name:'Stun Spore',el:'grass',acc:75,pp:30,status:'par',desc:'Paralyses the foe.'},
  supersonic:{name:'Shrill Hum',el:'normal',acc:55,pp:20,status:'conf',desc:'Confuses the foe.'},
  psybeam:{name:'Psy Ray',el:'mind',pow:65,acc:100,pp:20,chance:{p:.1,st:'conf'}},
  twineedle:{name:'Twin Sting',el:'swarm',pow:25,acc:100,pp:20,hits:2,chance:{p:.2,st:'psn'},desc:'Hits twice; may poison.'},
  pinmissile:{name:'Pin Volley',el:'swarm',pow:14,acc:85,pp:20,hits:'2-5',desc:'Hits 2–5 times.'}});
MOVES.furypeck.desc='Keeps attacking; Attack rises each time it is hit.';
const L=(...a)=>a;
Object.assign(SP.crestling,{dex:4,evo:{lv:16,to:'solfeather'}});Object.assign(SP.glasseel,{dex:7,evo:{lv:16,to:'coilshade'}});Object.assign(SP.fawnlet,{dex:1,evo:{lv:16,to:'bramblehart'}});
Object.assign(SP.wrenkin,{dex:16,evo:{lv:18,to:'wrenwarden'}});Object.assign(SP.tessling,{dex:19,evo:{lv:20,to:'tessfang'}});Object.assign(SP.glimmervolt,{dex:25});Object.assign(SP.wisplet,{dex:92});
Object.assign(SP,{
  bramblehart:{dex:2,name:'Bramblehart',types:['grass','venom'],base:[60,62,63,80,60],grow:'ms',bexp:141,catch:45,
    learn:L([1,'headbump'],[1,'bleat'],[1,'sapseed'],[13,'bramble'],[22,'thistle'],[30,'cutleaves'],[38,'bloom'],[46,'dreampollen'],[54,'sunbeam']),
    lore:'Small branching antlers have sprouted among its leaves: the first sign of Cernunnos, the antlered Celtic lord of the wild.'},
  solfeather:{dex:5,name:'Solfeather',types:['fire'],base:[58,64,58,65,80],grow:'ms',bexp:142,catch:45,
    learn:L([1,'scratch'],[1,'chirp'],[1,'ember'],[15,'glare'],[24,'furypeck'],[33,'sunslash'],[42,'phoenix'],[56,'firewheel']),
    lore:'Its crest now glows like a small sunrise. It is growing toward the Fenghuang, the phoenix of Chinese legend.'},
  coilshade:{dex:8,name:'Coilshade',types:['water'],base:[59,63,80,65,58],grow:'ms',bexp:143,catch:45,
    learn:L([1,'coil'],[1,'tailflick'],[1,'bubble'],[15,'waterjet'],[24,'eelbite'],[31,'glassshell'],[39,'coilstrike'],[47,'tidal']),
    lore:'Its body has darkened like deep river water, and a frill is rising behind its head: the beginnings of a Naga.'},
  wrenwarden:{dex:17,name:'Wrenwarden',types:['normal','sky'],base:[63,60,55,50,71],grow:'ms',bexp:113,catch:120,
    learn:L([1,'gust'],[1,'dustflick'],[12,'quickdart'],[21,'galeshove'],[31,'wingbeat'],[40,'tailwind'],[49,'mimicsong']),
    lore:'A proud wren that guards its patch of sky. In the European fable, the wren is crowned King of the Birds.'},
  tessfang:{dex:20,name:'Tessfang',types:['normal'],base:[55,81,60,50,97],grow:'mf',bexp:116,catch:90,
    learn:L([1,'bodybump'],[1,'tailflick'],[1,'quickdart'],[14,'ironfang'],[27,'whiskerfocus'],[41,'irongnaw']),
    lore:'Its iron-hard teeth can chew through stone. Like Tesso of Japanese legend, it is said to gnaw through whole libraries.'},
  shrikit:{dex:21,name:'Shrikit',types:['normal','sky'],base:[40,60,30,31,70],grow:'mf',bexp:58,catch:255,evo:{lv:20,to:'bronzeshrike'},
    learn:L([1,'peck'],[1,'growl'],[9,'glare'],[15,'furyattack'],[22,'mimicsong'],[29,'drillpeck'],[36,'tailwind']),
    lore:'A fierce little shrike, the "butcher bird" that stores its food on thorns.'},
  bronzeshrike:{dex:22,name:'Bronzeshrike',types:['normal','sky'],base:[65,90,65,61,100],grow:'mf',bexp:162,catch:90,
    learn:L([1,'peck'],[1,'growl'],[1,'glare'],[15,'furyattack'],[25,'mimicsong'],[34,'drillpeck'],[43,'tailwind']),
    lore:'Its feathers have hardened like metal, like the bronze-feathered Stymphalian birds that Heracles drove away in Greek myth.'},
  thornhare:{dex:29,name:'Thornhare ♀',types:['venom'],base:[55,47,52,40,41],grow:'ms',bexp:59,catch:235,evo:{lv:16,to:'thornlope'},
    learn:L([1,'growl'],[1,'bodybump'],[8,'scratch2'],[14,'poisonsting'],[21,'tailflick'],[29,'eelbite'],[36,'furyswipes'],[43,'doublekick']),
    lore:'A gentle hare covered in poisonous barbs, which it raises when frightened.'},
  thornlope:{dex:30,name:'Thornlope ♀',types:['venom'],base:[70,62,67,55,56],grow:'ms',bexp:117,catch:120,
    learn:L([1,'growl'],[1,'bodybump'],[8,'scratch2'],[14,'poisonsting'],[23,'tailflick'],[32,'eelbite'],[41,'furyswipes'],[50,'doublekick']),
    lore:'Its barbs have grown into a crown of thorns along its back. It fiercely protects its young.'},
  hornhare:{dex:32,name:'Hornhare ♂',types:['venom'],base:[46,57,40,40,50],grow:'ms',bexp:60,catch:235,evo:{lv:16,to:'hornlope'},
    learn:L([1,'glare'],[1,'bodybump'],[8,'hornattack'],[14,'poisonsting'],[21,'whiskerfocus'],[29,'furyattack'],[36,'horndrill'],[43,'doublekick']),
    lore:'A wild hare with a poisonous horn. Persian and Arabic tales tell of the Al-mi\'raj, a hare with a single horn.'},
  hornlope:{dex:33,name:'Hornlope ♂',types:['venom'],base:[61,72,57,55,65],grow:'ms',bexp:118,catch:120,
    learn:L([1,'glare'],[1,'bodybump'],[8,'hornattack'],[14,'poisonsting'],[23,'whiskerfocus'],[32,'furyattack'],[41,'horndrill'],[50,'doublekick']),
    lore:'Its horn has branched like antlers, like the jackalope of North American folk tales.'},
  silkling:{dex:10,name:'Silkling',types:['swarm'],base:[45,30,35,20,45],grow:'mf',bexp:53,catch:255,evo:{lv:7,to:'silkshell'},
    learn:L([1,'bodybump'],[1,'stringshot']),
    lore:'A silkworm caterpillar. In ancient Japan, people once worshipped a caterpillar as Tokoyo no Kami, a god of the eternal world.'},
  silkshell:{dex:11,name:'Silkshell',types:['swarm'],base:[50,20,55,25,30],grow:'mf',bexp:72,catch:120,evo:{lv:10,to:'psychewing'},
    learn:L([1,'harden'],[7,'harden']),lore:'Its silk shell is as hard as wood. It barely moves while it changes inside.'},
  psychewing:{dex:12,name:'Psychewing',types:['swarm','sky'],base:[60,45,50,80,70],grow:'mf',bexp:160,catch:45,
    learn:L([1,'confusion'],[12,'confusion'],[15,'thistle'],[16,'stunspore'],[17,'dreampollen'],[21,'supersonic'],[26,'galeshove'],[32,'psybeam']),
    lore:'In Greek, psyche means both "soul" and "butterfly". Its shimmering wings scatter a calming dust.'},
  stingrub:{dex:13,name:'Stingrub',types:['swarm','venom'],base:[40,35,30,20,50],grow:'mf',bexp:52,catch:255,evo:{lv:7,to:'waxwrap'},
    learn:L([1,'poisonsting'],[1,'stringshot']),
    lore:'A wasp grub with a sharp stinger on its head. It hides under leaves and stings anything that disturbs it.'},
  waxwrap:{dex:14,name:'Waxwrap',types:['swarm','venom'],base:[45,25,50,25,35],grow:'mf',bexp:71,catch:120,evo:{lv:10,to:'muzencab'},
    learn:L([1,'harden'],[7,'harden']),lore:'A pupa sealed in golden wax. It hardly moves, but it can still jab with its poison.'},
  muzencab:{dex:15,name:'Muzencab',types:['swarm','venom'],base:[65,80,40,45,75],grow:'mf',bexp:159,catch:45,
    learn:L([1,'furyattack'],[12,'furyattack'],[16,'whiskerfocus'],[20,'twineedle'],[25,'furypeck'],[30,'pinmissile'],[35,'tailwind']),
    lore:'It rules its swarm like Ah-Muzen-Cab, the Maya god of bees, carved as a diving figure at Tulum.'}});
// wild familiars, mirroring the Red encounter tables (slot chances 20,20,15,10,10,10,5,5,4,1 %)
const SLOTP=[51,51,39,25,25,25,13,13,11,3];
const WILD={
  route:{rate:25,slots:[[3,'wrenkin'],[3,'tessling'],[3,'tessling'],[2,'tessling'],[2,'wrenkin'],[3,'wrenkin'],[3,'wrenkin'],[4,'tessling'],[4,'wrenkin'],[5,'wrenkin']]},
  route22:{rate:25,slots:[[3,'tessling'],[3,'hornhare'],[4,'tessling'],[4,'hornhare'],[2,'tessling'],[2,'hornhare'],[3,'shrikit'],[5,'shrikit'],[3,'thornhare'],[4,'thornhare']]},
  route2:{rate:25,slots:[[3,'tessling'],[3,'wrenkin'],[4,'wrenkin'],[4,'tessling'],[5,'wrenkin'],[3,'stingrub'],[2,'tessling'],[5,'tessling'],[4,'stingrub'],[5,'stingrub']]},
  forest:{rate:8,slots:[[4,'stingrub'],[5,'waxwrap'],[3,'stingrub'],[5,'stingrub'],[4,'waxwrap'],[6,'waxwrap'],[4,'silkshell'],[3,'silkling'],[3,'glimmervolt'],[5,'glimmervolt']]}};
// ---------- third stages, Earth (= Ground) type, stone evolutions ----------
EL.earth=['Earth','#b08a4a'];
CHART.earth={fire:2,storm:2,venom:2,grass:.5,swarm:.5,sky:0};Object.assign(CHART.water,{earth:2});Object.assign(CHART.grass,{earth:2});Object.assign(CHART.storm,{earth:0});Object.assign(CHART.venom,{earth:.5});
Object.assign(MOVES,{bodyslam:{name:'Body Slam',el:'normal',pow:85,acc:100,pp:15,chance:{p:.3,st:'par'}},
  thrash:{name:'Thrash',el:'normal',pow:90,acc:100,pp:20,thrash:true,desc:'Rampages for 2–3 turns, then becomes confused.'}});
SP.bramblehart.evo={lv:32,to:'thornkeeper'};SP.solfeather.evo={lv:36,to:'graceflare'};SP.coilshade.evo={lv:36,to:'coilcrown'};SP.wrenwarden.evo={lv:36,to:'wrenking'};
SP.thornlope.stone={item:'moonstone',to:'briarqueen'};SP.hornlope.stone={item:'moonstone',to:'mirajking'};
Object.assign(SP,{
  thornkeeper:{dex:3,name:'Thornkeeper',types:['grass','venom'],base:[80,82,83,100,80],grow:'ms',bexp:208,catch:45,
    learn:L([1,'headbump'],[1,'bleat'],[1,'sapseed'],[1,'bramble'],[22,'thistle'],[30,'cutleaves'],[43,'bloom'],[55,'dreampollen'],[65,'sunbeam']),
    lore:'A great stag crowned with branching antlers and a flower on its back. It is the image of Cernunnos, the antlered Celtic lord of the wild, shown on the Gundestrup cauldron.'},
  graceflare:{dex:6,name:'Graceflare',types:['fire','sky'],base:[78,84,78,85,100],grow:'ms',bexp:209,catch:45,
    learn:L([1,'scratch'],[1,'chirp'],[1,'ember'],[1,'glare'],[24,'furypeck'],[36,'sunslash'],[46,'phoenix'],[55,'firewheel']),
    lore:'The Fenghuang of Chinese legend: a radiant bird whose five-coloured feathers stand for virtue. It is said to appear only in times of peace.'},
  coilcrown:{dex:9,name:'Coilcrown',types:['water'],base:[79,83,100,85,78],grow:'ms',bexp:210,catch:45,
    learn:L([1,'coil'],[1,'tailflick'],[1,'bubble'],[1,'waterjet'],[24,'eelbite'],[31,'glassshell'],[42,'coilstrike'],[52,'tidal']),
    lore:'A Naga: the many-hooded serpent of Hindu and Buddhist tales that guards rivers, rain and hidden treasure.'},
  wrenking:{dex:18,name:'Wrenking',types:['normal','sky'],base:[83,80,75,70,91],grow:'ms',bexp:172,catch:45,
    learn:L([1,'gust'],[1,'dustflick'],[1,'quickdart'],[21,'galeshove'],[31,'wingbeat'],[44,'tailwind'],[54,'mimicsong']),
    lore:'The King of the Birds from the old European fable, crowned after it out-flew the eagle by riding on its back.'},
  briarqueen:{dex:31,name:'Briarqueen ♀',types:['venom','earth'],base:[90,82,87,75,76],grow:'ms',bexp:194,catch:45,
    learn:L([1,'bodybump'],[1,'scratch2'],[1,'tailflick'],[1,'bodyslam'],[14,'poisonsting'],[23,'bodyslam']),
    lore:'Armoured in thorny plates, it guards its burrow fiercely. Bavarian tales tell of the wolpertinger, a horned hare made of many animals.'},
  mirajking:{dex:34,name:'Mirajking ♂',types:['venom','earth'],base:[81,92,77,75,85],grow:'ms',bexp:195,catch:45,
    learn:L([1,'bodybump'],[1,'hornattack'],[1,'poisonsting'],[1,'thrash'],[14,'poisonsting'],[23,'thrash']),
    lore:'The Al-mi\'raj of Persian and Arabic tales: a hare with a single black horn, so fierce that every beast flees from it.'}});
// ---------- Stone (= Rock) type and the Bluestone Crag familiars ----------
EL.stone=['Stone','#8a97a8'];
CHART.stone={fire:2,sky:2,swarm:2,might:.5,earth:.5};
Object.assign(CHART.earth,{stone:2});Object.assign(CHART.water,{stone:2});Object.assign(CHART.grass,{stone:2});Object.assign(CHART.might,{stone:2});
Object.assign(CHART.normal,{stone:.5});Object.assign(CHART.fire,{stone:.5});Object.assign(CHART.venom,{stone:.5});Object.assign(CHART.sky,{stone:.5});
Object.assign(MOVES,{
  rockthrow:{name:'Rock Throw',el:'stone',pow:50,acc:65,pp:15},
  curl:{name:'Curl Up',el:'normal',acc:100,pp:40,stat:{who:'self',s:'def',n:1},desc:'Raises its own Defence.'},
  screech:{name:'Grinding Screech',el:'normal',acc:85,pp:40,stat:{who:'foe',s:'def',n:-2},desc:'Sharply lowers the foe\'s Defence.'},
  bind:{name:'Stone Coil',el:'normal',pow:15,acc:75,pp:20,trap:true,desc:'Squeezes the foe for 2–5 turns.'},
  bide:{name:'Bide',el:'typeless',acc:100,pp:10,bide:true,desc:'Endures attacks for 2–3 turns, then strikes back with double the damage.'},
  slam:{name:'Slam',el:'normal',pow:80,acc:75,pp:20},
  slash:{name:'Slash',el:'normal',pow:70,acc:100,pp:20,hiCrit:true},
  dig:{name:'Dig',el:'earth',pow:100,acc:100,pp:10,charge:'burrowed underground',under:true},
  sandattack:{name:'Sand Toss',el:'normal',acc:100,pp:15,stat:{who:'foe',s:'acc',n:-1},desc:'Lowers the foe\'s accuracy.'},
  selfdestruct:{name:'Self-Destruct',el:'normal',pow:130,acc:100,pp:5,boom:true,desc:'A huge blast. The user faints.'},
  explosion:{name:'Rockburst',el:'normal',pow:170,acc:100,pp:5,boom:true,desc:'An enormous blast. The user faints.'},
  earthquake:{name:'Earthquake',el:'earth',pow:100,acc:100,pp:10}});
Object.assign(SP,{
  stonetoad:{dex:74,name:'Stonetoad',types:['stone','earth'],base:[40,80,100,30,20],grow:'ms',bexp:86,catch:255,evo:{lv:25,to:'clayborn'},
    learn:L([1,'bodybump'],[11,'curl'],[16,'rockthrow'],[21,'selfdestruct'],[26,'harden'],[31,'earthquake'],[36,'explosion']),
    lore:'A squat toad with warty skin as hard as granite. Medieval Europeans believed old toads carried a magic jewel in their heads: the toadstone.'},
  clayborn:{dex:75,name:'Clayborn',types:['stone','earth'],base:[55,95,115,45,35],grow:'ms',bexp:134,catch:120,
    learn:L([1,'bodybump'],[1,'curl'],[16,'rockthrow'],[21,'selfdestruct'],[29,'harden'],[36,'earthquake'],[43,'explosion']),
    lore:'Its skin has turned to baked clay and river stone. In Jewish folklore, a golem is a guardian shaped from clay and woken by a written word.'},
  cragwyrm:{dex:95,name:'Cragwyrm',types:['stone','earth'],base:[35,45,160,30,70],grow:'mf',bexp:108,catch:45,
    learn:L([1,'bodybump'],[1,'screech'],[15,'bind'],[19,'rockthrow'],[25,'furypeck'],[33,'slam'],[43,'harden']),
    lore:'A great worm of linked boulders. English legend tells of the Lambton Worm, which coiled itself around a hill and grew back whenever it was cut.'},
  molekin:{dex:50,name:'Molekin',types:['earth'],base:[10,55,25,45,95],grow:'mf',bexp:81,catch:255,evo:{lv:26,to:'tommyknock'},
    learn:L([1,'scratch2'],[15,'growl'],[19,'dig'],[24,'sandattack'],[31,'slash'],[40,'earthquake']),
    lore:'A little mole that never leaves its tunnels. Miners say that where moles dig, the ground is soft and the seams run close.'},
  tommyknock:{dex:51,name:'Tommyknock',types:['earth'],base:[35,80,50,70,120],grow:'mf',bexp:153,catch:50,
    learn:L([1,'scratch2'],[1,'growl'],[1,'dig'],[24,'sandattack'],[35,'slash'],[47,'earthquake']),
    lore:'Three little diggers in candle caps. Cornish miners told of the knockers, or tommyknockers: mine spirits who tap on the walls to lead friends to ore.'},
  pangolet:{dex:27,name:'Pangolet',types:['earth'],base:[50,75,85,30,40],grow:'mf',bexp:93,catch:255,evo:{lv:22,to:'tarasque'},
    learn:L([1,'scratch2'],[10,'sandattack'],[17,'slash'],[24,'poisonsting'],[31,'starshot'],[38,'furyswipes']),
    lore:'A shy pangolin that curls into a ball of overlapping scales. It digs for ants in dry, sandy ground.'},
  tarasque:{dex:28,name:'Tarasque',types:['earth'],base:[75,100,110,55,65],grow:'mf',bexp:163,catch:90,
    learn:L([1,'scratch2'],[1,'sandattack'],[17,'slash'],[27,'poisonsting'],[36,'starshot'],[47,'furyswipes']),
    lore:'The Tarasque of Provençal legend: a beast with a spiked shell like a tortoise, tamed by Saint Martha and led into the town of Tarascon.'}});
MOVES.bide.never=true;
function rollWild(id){const t=WILD[id];if(!t)return null;let r=Math.random()*256;for(let i=0;i<10;i++){r-=SLOTP[i];if(r<0)return t.slots[i]}return t.slots[9]}


// =====================================================================
//  Familiars: 3D models
// =====================================================================
function famEye(par,x,y,z,s=1){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);
  ell(0xffffff,0.07*s,0.085*s,0.045*s,0,0,0,g,false);ell(0x1d1d24,0.045*s,0.06*s,0.03*s,0,-0.005*s,0.025*s,g,false);ell(0xffffff,0.015*s,0.015*s,0.01*s,0.018*s,0.025*s,0.05*s,g,false);return g}
function cone(r,h,c,x,y,z,par,rx=0,rz=0){const o=mesh(new THREE.ConeGeometry(r,h,10),mc(c));o.position.set(x,y,z);o.rotation.set(rx,0,rz);par.add(o);return o}
function makeFamiliar(sp){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[]};g.userData=u;
  if(sp==='crestling'){
    ell(0xe0552e,0.32,0.3,0.3,0,0.36,0,b);ell(0xffb070,0.2,0.18,0.1,0,0.3,0.22,b);ell(0xffc93c,0.22,0.09,0.22,0,0.6,0.02,b);
    cone(0.05,0.3,0xffc93c,0,0.78,-0.04,b,-0.5);cone(0.045,0.24,0xffd75a,-0.08,0.74,0,b,-0.35,0.35);cone(0.045,0.24,0xffd75a,0.08,0.74,0,b,-0.35,-0.35);
    famEye(b,-0.11,0.45,0.26);famEye(b,0.11,0.45,0.26);cone(0.045,0.1,0xf2b134,0,0.37,0.32,b,Math.PI/2);
    [-1,1].forEach(s=>{const w=ell(0xc9431f,0.08,0.17,0.13,s*0.3,0.34,-0.02,b);w.rotation.z=s*0.3;u.legs.push(w)});
    for(let i=0;i<3;i++){const f=ell(i===1?0xffc93c:0xe8a030,0.045,0.045,0.26,(i-1)*0.07,0.44,-0.4,b);f.rotation.x=-0.65+Math.abs(i-1)*0.1;f.rotation.y=(i-1)*0.25}
    ell(0xf2b134,0.07,0.03,0.09,-0.1,0.03,0.06,b);ell(0xf2b134,0.07,0.03,0.09,0.1,0.03,0.06,b);
    const em=new THREE.Mesh(new THREE.SphereGeometry(0.06,10,8),glowM(0xffa040));em.position.set(0,0.6,-0.6);b.add(em);u.glow=em;u.h=0.7}
  if(sp==='glasseel'){
    const gm2=new THREE.MeshToonMaterial({color:0x9fe8f0,transparent:true,opacity:0.7,gradientMap:gm});
    for(let i=0;i<9;i++){const r=i===0?0.2:0.17*(1-i*0.085);const s=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),gm2);s.scale.set(r,r*0.92,r*1.25);b.add(s);
      const sp2=new THREE.Mesh(new THREE.SphereGeometry(0.3,8,6),mc(0x3d9db5));s.add(sp2);u.segs.push(s)}
    const hd=u.segs[0];famEye(hd,-0.45,0.25,0.75,5.2);famEye(hd,0.45,0.25,0.75,5.2);
    [-1,1].forEach(s=>{const f=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),gm2);f.scale.set(0.35,0.12,0.5);f.position.set(s*0.95,-0.1,-0.2);f.rotation.z=s*0.4;hd.add(f)});
    const fin=new THREE.Mesh(new THREE.ConeGeometry(0.4,1.1,8),gm2);fin.position.set(0,0.9,-0.4);fin.rotation.x=-0.6;hd.add(fin);u.h=0.75}
  if(sp==='fawnlet'){
    const fur=0xb9773f;ell(fur,0.22,0.2,0.36,0,0.55,0,b);
    [[0.1,0.7,0.05],[-0.1,0.7,-0.05],[0.16,0.6,-0.15],[-0.16,0.62,0.12],[0.15,0.58,0.18],[-0.15,0.56,-0.2],[0.04,0.74,-0.2],[-0.05,0.74,0.18]].forEach(([x,y,z])=>ell(0xfaf3e6,0.04,0.025,0.045,x,y,z,b,false));
    const nk=ell(fur,0.1,0.18,0.1,0,0.72,0.22,b);nk.rotation.x=0.5;ell(fur,0.17,0.17,0.18,0,0.88,0.32,b);ell(0xe8c9a0,0.09,0.08,0.1,0,0.82,0.47,b);ell(0x2b2b33,0.035,0.028,0.025,0,0.85,0.56,b);
    famEye(b,-0.085,0.92,0.45,0.9);famEye(b,0.085,0.92,0.45,0.9);
    [-1,1].forEach(s=>{const e=ell(0xa8662f,0.06,0.15,0.03,s*0.17,1.02,0.28,b);e.rotation.z=-s*0.7;const lf=ell(0x7cc45a,0.03,0.08,0.015,s*0.04,1.07,0.3,b);lf.rotation.z=-s*0.6});
    [[-0.12,0.2],[0.12,0.2],[-0.12,-0.2],[0.12,-0.2]].forEach(([x,z])=>{const lg=new THREE.Group();lg.position.set(x,0.45,z);b.add(lg);const c=mesh(new THREE.CylinderGeometry(0.04,0.035,0.42,8),mc(0x9a5f30));c.position.y=-0.21;lg.add(c);ell(0x2b2b33,0.045,0.03,0.05,0,-0.43,0.01,lg);u.legs.push(lg)});
    ell(0xfaf3e6,0.06,0.07,0.06,0,0.62,-0.37,b);u.h=1.0}
  if(sp==='glimmervolt'){
    const fur=0xe0b84a;ell(fur,0.2,0.24,0.2,0,0.3,0,b);ell(0xfff0c0,0.12,0.16,0.06,0,0.28,0.15,b);ell(fur,0.18,0.17,0.17,0,0.6,0.06,b);
    cone(0.05,0.14,fur,-0.1,0.78,0.02,b,0,0.3);cone(0.05,0.14,fur,0.1,0.78,0.02,b,0,-0.3);famEye(b,-0.07,0.63,0.2,0.85);famEye(b,0.07,0.63,0.2,0.85);
    ell(0x6fb4ea,0.04,0.04,0.02,-0.12,0.55,0.18,b);ell(0x6fb4ea,0.04,0.04,0.02,0.12,0.55,0.18,b);ell(0x2b2b33,0.025,0.02,0.02,0,0.58,0.23,b);
    [[0,0.32,-0.24,0.14],[0,0.55,-0.34,0.17],[0,0.8,-0.3,0.18],[0,0.98,-0.16,0.14]].forEach(([x,y,z,r],i)=>ell(i===3?0x6fb4ea:0xf2cf5a,r,r,r*0.9,x,y,z,b));
    u.sparks=[];for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.03,6,4),glowM(0xbfe8ff));b.add(s);u.sparks.push(s)}u.h=0.8}
  if(sp==='wisplet'){
    const core=new THREE.Mesh(new THREE.SphereGeometry(0.22,20,16),new THREE.MeshBasicMaterial({color:0xcff8ff,transparent:true,opacity:0.92}));core.position.y=0.7;b.add(core);
    const halo=new THREE.Mesh(new THREE.SphereGeometry(0.36,20,16),new THREE.MeshBasicMaterial({color:0x6fe0ff,transparent:true,opacity:0.3,depthWrite:false}));halo.position.y=0.7;b.add(halo);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.38,14),new THREE.MeshBasicMaterial({color:0xa8f0ff,transparent:true,opacity:0.8}));tip.position.y=0.98;b.add(tip);
    ell(0x1d3340,0.035,0.05,0.02,-0.07,0.73,0.2,b,false);ell(0x1d3340,0.035,0.05,0.02,0.07,0.73,0.2,b,false);u.halo=halo;u.tip=tip;u.h=1.0}
  if(sp==='wrenkin'){
    ell(0x9a6b44,0.24,0.22,0.26,0,0.3,0,b);ell(0xe0c08f,0.16,0.15,0.1,0,0.26,0.17,b);ell(0x9a6b44,0.17,0.16,0.16,0,0.5,0.1,b);
    famEye(b,-0.08,0.53,0.23,0.8);famEye(b,0.08,0.53,0.23,0.8);[-1,1].forEach(s=>{const br=ell(0xf3e3c4,0.07,0.015,0.02,s*0.09,0.6,0.2,b,false);br.rotation.z=s*0.3});
    cone(0.025,0.12,0x3b2a1a,0,0.49,0.3,b,Math.PI/2);
    [-1,1].forEach(s=>{const w=ell(0x7a5232,0.07,0.13,0.17,s*0.22,0.32,-0.03,b);w.rotation.z=s*0.25;u.legs.push(w);for(let i=0;i<3;i++)ell(0x4a3220,0.075,0.012,0.02,s*0.23,0.25+i*0.06,0.05-i*0.05,b,false)});
    const tl=ell(0x7a5232,0.05,0.2,0.04,0,0.5,-0.26,b);tl.rotation.x=-0.35;u.tail=tl;
    [-1,1].forEach(s=>{cyl(0.012,0.012,0.12,0xc98a5a,s*0.07,0.06,0.02,b,6);ell(0xc98a5a,0.035,0.01,0.05,s*0.07,0.005,0.05,b,false)});u.h=0.6}
  if(sp==='tessling'){
    const fur=0x8c8a9a;ell(fur,0.22,0.19,0.3,0,0.24,-0.04,b);ell(0xd8d4e0,0.14,0.12,0.18,0,0.17,0.05,b);ell(fur,0.17,0.16,0.18,0,0.36,0.26,b);
    const sn=cone(0.09,0.2,0xa8a4b8,0,0.33,0.47,b,Math.PI/2);ell(0xf09aa8,0.035,0.03,0.03,0,0.33,0.57,b);
    [-1,1].forEach(s=>{ell(0xc2c8d0,0.02,0.045,0.012,s*0.022,0.25,0.52,b);famEye(b,s*0.085,0.41,0.39,0.75);
      const ea=ell(0xa8a4b8,0.11,0.12,0.03,s*0.15,0.53,0.2,b);ea.rotation.z=-s*0.4;ell(0xf3b7c2,0.07,0.08,0.01,s*0.155,0.53,0.225,b,false).rotation.z=-s*0.4;
      for(let i=0;i<2;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,0.22,4),mc(0x3b3b48));w.rotation.z=Math.PI/2+s*(0.15-i*0.3);w.position.set(s*0.12,0.33-i*0.02,0.46);b.add(w)}});
    u.tailSeg=[];for(let i=0;i<7;i++){const t=ell(0xd9a0aa,0.03-i*0.002,0.03-i*0.002,0.05,0,0.15+i*0.025,-0.36-i*0.08,b,false);u.tailSeg.push(t)}
    [[-0.12,0.15],[0.12,0.15],[-0.12,-0.18],[0.12,-0.18]].forEach(([x,z])=>{const f=ell(0xf0a8b4,0.05,0.03,0.07,x,0.03,z,b);u.legs.push(f)});u.h=0.55}
  // ----- evolved starters: grown-up versions of the base models -----
  if(sp==='solfeather'||sp==='coilshade'||sp==='bramblehart'||sp==='wrenwarden'||sp==='tessfang'){
    const base={solfeather:'crestling',coilshade:'glasseel',bramblehart:'fawnlet',wrenwarden:'wrenkin',tessfang:'tessling'}[sp];
    const inner=makeFamiliar(base);const iu=inner.userData;u.inner=inner;u.baseSp=base;g.userData=u;b.add(inner);
    const k={solfeather:1.35,coilshade:1.3,bramblehart:1.3,wrenwarden:1.4,tessfang:1.35}[sp];inner.scale.setScalar(k);
    if(sp==='solfeather'){for(let i=0;i<3;i++)cone(0.045,0.36,0xff8a3d,(i-1)*0.09,0.86,-0.08,iu.b,-0.7,(1-i)*0.3);const f=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),glowM(0xffd25a));f.position.set(0,0.62,-0.66);iu.b.add(f)}
    if(sp==='coilshade'){iu.segs.forEach((s,i)=>{s.material=s.material.clone();s.material.color.setHex(0x3a9db0);s.material.opacity=0.82});
      const fr=new THREE.Mesh(new THREE.TorusGeometry(0.9,0.12,6,16,Math.PI),new THREE.MeshToonMaterial({color:0x2a6f86,gradientMap:gm}));fr.position.set(0,0.4,-0.5);iu.segs[0].add(fr)}
    if(sp==='bramblehart'){[-1,1].forEach(s=>{const a=cyl(0.02,0.03,0.3,0x8a5634,s*0.08,1.12,0.3,iu.b,6);a.rotation.z=-s*0.4;const t=cyl(0.015,0.02,0.16,0x8a5634,s*0.16,1.24,0.3,iu.b,6);t.rotation.z=-s*1.1;ell(0x7cc45a,0.05,0.03,0.03,s*0.2,1.3,0.3,iu.b)})}
    if(sp==='wrenwarden'){cone(0.04,0.22,0xe8a33d,0,0.66,0.12,iu.b,-0.5);cone(0.035,0.18,0xd0583f,0.05,0.64,0.1,iu.b,-0.6,-0.3)}
    if(sp==='tessfang'){iu.b.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x8c8a9a)o.material=mc(0x6d6a7a)});ell(0xdfe5ea,0.03,0.07,0.015,-0.03,0.23,0.53,iu.b);ell(0xdfe5ea,0.03,0.07,0.015,0.03,0.23,0.53,iu.b)}
    u.h=(iu.h||0.8)*k}
  // ----- shrike line (Spearow / Fearow) -----
  if(sp==='shrikit'||sp==='bronzeshrike'){const big=sp==='bronzeshrike',c1=big?0xb07a3a:0x9a6b44,c2=big?0xe0b070:0xe8d0b0,s=big?1.45:1;
    ell(c1,0.22*s,0.2*s,0.26*s,0,0.32*s,0,b);ell(c2,0.15*s,0.13*s,0.1*s,0,0.27*s,0.17*s,b);ell(c1,0.16*s,0.15*s,0.15*s,0,0.52*s,0.1*s,b);
    ell(0x2b2b33,0.17*s,0.035*s,0.07*s,0,0.55*s,0.17*s,b,false);famEye(b,-0.08*s,0.55*s,0.22*s,0.75*s);famEye(b,0.08*s,0.55*s,0.22*s,0.75*s);
    cone(0.03*s,0.16*s,0xd9a441,0,0.5*s,0.3*s,b,Math.PI/2);
    [-1,1].forEach(q=>{const w=ell(big?0x8a5a2a:0x6b4a33,0.06*s,0.14*s,0.2*s,q*0.21*s,0.34*s,-0.02,b);w.rotation.z=q*0.25;u.legs.push(w)});
    for(let i=0;i<3;i++){const f=cone(0.035*s,0.24*s,big?0xc98a3a:0xd0583f,(i-1)*0.05*s,0.66*s,0.02*s,b,-0.4,(1-i)*0.4)}
    const tl=ell(c1,0.05*s,0.04*s,0.22*s,0,0.36*s,-0.3*s,b);tl.rotation.x=0.35;u.tail=tl;
    if(big){[-1,1].forEach(q=>{for(let i=0;i<3;i++){const f=cone(0.03,0.22,0xd9a441,q*(0.33+i*0.05),0.45,-0.05-i*0.06,b,0,q*1.4)}})}
    [-1,1].forEach(q=>cyl(0.012*s,0.012*s,0.12*s,0xc98a5a,q*0.07*s,0.06*s,0.02,b,6));u.kind='bird';u.h=0.65*s}
  // ----- horned hares (Nidoran lines) -----
  if(['hornhare','thornhare','hornlope','thornlope'].includes(sp)){const male=sp.startsWith('horn'),big=sp.endsWith('lope'),s=big?1.35:1,c=male?0xa48ad8:0x8fb4e8,c2=male?0x7a5ab0:0x5a86c8;
    ell(c,0.22*s,0.2*s,0.28*s,0,0.28*s,-0.02,b);ell(c,0.17*s,0.16*s,0.17*s,0,0.46*s,0.22*s,b);ell(0xffffff,0.08*s,0.06*s,0.06*s,0,0.4*s,0.36*s,b,false);
    famEye(b,-0.08*s,0.5*s,0.35*s,0.8*s);famEye(b,0.08*s,0.5*s,0.35*s,0.8*s);ell(male?0x7a2a5a:0x2a3a6a,0.025*s,0.02*s,0.02*s,0,0.44*s,0.39*s,b);
    [-1,1].forEach(q=>{const e=ell(c,0.05*s,0.2*s,0.035*s,q*0.09*s,0.72*s,0.15*s,b);e.rotation.z=-q*0.2;ell(0xf3b7c2,0.03*s,0.15*s,0.01*s,q*0.09*s,0.72*s,0.18*s,b,false).rotation.z=-q*0.2});
    if(male){const h=cone(0.05*s,0.24*s,0xf0e6d8,0,0.66*s,0.3*s,b,0.35);if(big){[-1,1].forEach(q=>cone(0.03,0.14,0xf0e6d8,q*0.07,0.86,0.3,b,0.2,-q*0.9))}}
    for(let i=0;i<(big?7:4);i++)cone(0.04*s,0.14*s,c2,0,0.46*s+Math.sin(i*0.6)*0.02,-0.05*s-i*0.07*s,b,-0.6);
    [[-0.12,0.14],[0.12,0.14],[-0.13,-0.18],[0.13,-0.18]].forEach(([x,z])=>u.legs.push(ell(c2,0.05*s,0.04*s,0.08*s,x*s,0.04,z*s,b)));
    ell(0xffffff,0.06*s,0.06*s,0.06*s,0,0.3*s,-0.3*s,b);u.kind='hop';u.h=0.8*s}
  // ----- caterpillars (Caterpie / Weedle) -----
  if(sp==='silkling'||sp==='stingrub'){const silk=sp==='silkling',c=silk?0xd8e8b0:0xd9a441,c2=silk?0xb8d080:0xc98a3a;
    for(let i=0;i<6;i++){const r=i===0?0.17:0.14-i*0.012;const sg=ell(i%2?c2:c,r,r,r*1.05,0,r,0.2-i*0.17,b);u.segs.push(sg)}
    famEye(b,-0.07,0.21,0.33,0.8);famEye(b,0.07,0.21,0.33,0.8);
    if(silk){[-1,1].forEach(q=>cone(0.02,0.1,0xf3b7c2,q*0.06,0.36,0.24,b,0,-q*0.3));for(let i=1;i<6;i++)ell(0xf3e3c4,0.04,0.012,0.04,0.1,0.16,0.2-i*0.17,b,false)}
    else{cone(0.03,0.14,0xd0583f,0,0.38,0.22,b,-0.3);cone(0.03,0.12,0xd0583f,0,0.18,-0.72,b,-1.6);ell(0xf09aa8,0.04,0.03,0.02,0,0.14,0.36,b)}
    u.kind='crawl';u.h=0.45}
  // ----- cocoons (Metapod / Kakuna) -----
  if(sp==='silkshell'||sp==='waxwrap'){const silk=sp==='silkshell',c=silk?0x9fbf6a:0xe8b84a;
    const co=mesh(lathe([V(0.001,0),V(0.16,0.05),V(0.24,0.25),V(0.22,0.5),V(0.13,0.72),V(0.001,0.78)],18),mc(c));b.add(co);
    for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.23-i*0.02,0.015,6,20),mc(silk?0x7a9a50:0xc9963a));r.rotation.x=Math.PI/2;r.position.y=0.25+i*0.17;b.add(r)}
    const ey=[-1,1].map(q=>{const e=ell(0xffffff,0.05,0.03,0.02,q*0.07,0.5,0.21,b,false);ell(0x1d1d24,0.03,0.02,0.015,q*0.07,0.5,0.225,b,false);return e});
    if(!silk)[-1,1].forEach(q=>cone(0.03,0.12,0xc9963a,q*0.2,0.45,0,b,0,-q*1.2));u.kind='still';u.h=0.8}
  // ----- grown wings (Butterfree / Beedrill) -----
  if(sp==='psychewing'||sp==='muzencab'){const bee=sp==='muzencab';
    ell(bee?0x2b2b33:0x5a4a8a,0.14,0.16,0.14,0,0.8,0.1,b);famEye(b,-0.06,0.84,0.22,0.9);famEye(b,0.06,0.84,0.22,0.9);
    if(bee){ell(0xffd23f,0.15,0.15,0.22,0,0.62,-0.12,b);for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(0.14-i*0.02,0.03,6,18),mc(0x2b2b33));r.position.set(0,0.62,-0.06-i*0.1);b.add(r)}
      cone(0.04,0.18,0xdfe5ea,0,0.6,-0.42,b,-Math.PI/2);[-1,1].forEach(q=>cone(0.035,0.26,0xdfe5ea,q*0.22,0.68,0.22,b,Math.PI/2+0.2,q*0.2));[-1,1].forEach(q=>{const a=cyl(0.008,0.008,0.18,0x2b2b33,q*0.05,1.0,0.12,b,4);a.rotation.z=-q*0.4})}
    else{ell(0x4a3a7a,0.09,0.1,0.22,0,0.66,-0.08,b);[-1,1].forEach(q=>{const a=cyl(0.008,0.008,0.22,0x2b2b33,q*0.05,1.02,0.12,b,4);a.rotation.z=-q*0.4;ell(0x2b2b33,0.025,0.025,0.025,q*0.1,1.12,0.12,b,false)})}
    const wm=new THREE.MeshToonMaterial({color:bee?0xdff4ff:0xf3f0ff,transparent:true,opacity:bee?0.55:0.85,side:THREE.DoubleSide,gradientMap:gm});
    u.wings=[];[-1,1].forEach(q=>{const p=new THREE.Group();p.position.set(q*0.08,0.78,-0.05);b.add(p);const w=new THREE.Mesh(new THREE.CircleGeometry(bee?0.2:0.34,16),wm);w.position.set(q*(bee?0.2:0.32),bee?0.08:0.12,0);w.scale.set(1,bee?0.7:1.15,1);p.add(w);
      if(!bee){const w2=new THREE.Mesh(new THREE.CircleGeometry(0.2,14),wm);w2.position.set(q*0.22,-0.2,0);p.add(w2);const sp2=new THREE.Mesh(new THREE.CircleGeometry(0.07,10),new THREE.MeshBasicMaterial({color:0x7a5ab0,side:THREE.DoubleSide}));sp2.position.set(q*0.34,0.2,0.005);p.add(sp2)}
      u.wings.push(p)});u.kind='fly';u.h=1.1}
  // ----- third stages: the full-grown myths -----
  if(['thornkeeper','graceflare','coilcrown','wrenking','briarqueen','mirajking'].includes(sp)){
    const base={thornkeeper:'fawnlet',graceflare:'crestling',coilcrown:'glasseel',wrenking:'wrenkin',briarqueen:'thornhare',mirajking:'hornhare'}[sp];
    const inner=makeFamiliar(base),iu=inner.userData,ib=iu.b;u.inner=inner;g.userData=u;b.add(inner);
    const k={thornkeeper:1.75,graceflare:1.8,coilcrown:1.7,wrenking:1.9,briarqueen:1.7,mirajking:1.7}[sp];inner.scale.setScalar(k);
    if(sp==='graceflare'){[-1,1].forEach(q=>{const w=ell(0xe0552e,0.08,0.3,0.42,q*0.42,0.62,-0.05,ib);w.rotation.z=q*0.9;w.rotation.x=-0.2;ell(0xffc93c,0.06,0.2,0.3,q*0.52,0.78,-0.12,ib).rotation.z=q*1.0});
      [0xd0583f,0xffc93c,0x5aa845,0x3f7cc4,0xf4efe2].forEach((c,i)=>{const f=ell(c,0.045,0.045,0.5,(i-2)*0.08,0.5,-0.78,ib);f.rotation.x=-0.55;f.rotation.y=(i-2)*0.22});
      for(let i=0;i<3;i++)cone(0.05,0.42,0xffd25a,(i-1)*0.1,0.92,-0.1,ib,-0.8,(1-i)*0.35)}
    if(sp==='coilcrown'){iu.segs.forEach(s=>{s.material=s.material.clone();s.material.color.setHex(0x1f6f8a);s.material.opacity=0.88});
      const hood=new THREE.Mesh(new THREE.CircleGeometry(1.4,20,0,Math.PI),new THREE.MeshToonMaterial({color:0x2a8aa0,side:THREE.DoubleSide,gradientMap:gm}));hood.position.set(0,0.3,-0.6);iu.segs[0].add(hood);
      for(let i=0;i<5;i++){const a=Math.PI*(0.15+i*0.175),h=new THREE.Mesh(new THREE.SphereGeometry(0.3,10,8),mc(0x2a8aa0));h.position.set(Math.cos(a)*1.4,0.3+Math.sin(a)*1.4,-0.6);iu.segs[0].add(h)}
      const cr=new THREE.Mesh(new THREE.TorusGeometry(0.45,0.1,6,16),mc(0xf0cf86));cr.rotation.x=Math.PI/2;cr.position.y=0.95;iu.segs[0].add(cr);
      for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.35,6),mc(0xf0cf86));const a=i/5*Math.PI*2;c.position.set(Math.cos(a)*0.45,1.12,Math.sin(a)*0.45);iu.segs[0].add(c)}}
    if(sp==='thornkeeper'){[-1,1].forEach(q=>{const br=(x,y,z,l,rz,r)=>{const c=cyl(r*0.7,r,l,0x8a5634,x,y,z,ib,6);c.rotation.z=rz;return c};
        br(q*0.1,1.18,0.28,0.4,-q*0.35,0.03);br(q*0.22,1.38,0.28,0.32,-q*0.9,0.025);br(q*0.18,1.48,0.28,0.28,-q*0.15,0.022);br(q*0.32,1.55,0.28,0.22,-q*1.2,0.018);
        ell(0x7cc45a,0.07,0.04,0.04,q*0.38,1.62,0.28,ib);ell(0x5fa04a,0.06,0.035,0.035,q*0.22,1.68,0.28,ib)});
      for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const p=ell(0xff8ab0,0.1,0.03,0.07,Math.cos(a)*0.1,0.8,-0.05+Math.sin(a)*0.1,ib);p.rotation.y=-a}ell(0xffe066,0.05,0.04,0.05,0,0.82,-0.05,ib);
      [[0.15,0.62,0.12],[-0.16,0.6,-0.15],[0.1,0.7,-0.25]].forEach(([x,y,z])=>ell(0x4d8f42,0.07,0.03,0.07,x,y,z,ib,false))}
    if(sp==='wrenking'){const cr=mesh(new THREE.TorusGeometry(0.09,0.02,6,14),mc(0xf0cf86));cr.rotation.x=Math.PI/2;cr.position.set(0,0.66,0.1);ib.add(cr);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;cone(0.02,0.07,0xf0cf86,Math.cos(a)*0.09,0.7,0.1+Math.sin(a)*0.09,ib)}
      [0xd0583f,0xffc93c,0xe8a33d].forEach((c,i)=>{const f=ell(c,0.025,0.16,0.025,(i-1)*0.04,0.78,0.02,ib);f.rotation.x=-0.5;f.rotation.z=(1-i)*0.3});
      if(iu.tail){const t2=ell(0xffc93c,0.04,0.26,0.03,0,0.55,-0.3,ib);t2.rotation.x=-0.5}}
    if(sp==='briarqueen'||sp==='mirajking'){const kingc=sp==='mirajking',plate=kingc?0x6a4a9a:0x3f7aa8;
      [0,1,2].forEach(i=>ell(plate,0.2-i*0.02,0.07,0.1,0,0.42-i*0.02,0.06-i*0.13,ib));ell(0xf3e3c4,0.12,0.12,0.12,0,0.27,0.2,ib);
      for(let i=0;i<6;i++)cone(0.05,0.2,kingc?0x4a2a7a:0x2a5a88,0,0.55+Math.sin(i*0.7)*0.02,-0.02-i*0.08,ib,-0.5);
      if(kingc){const h=cone(0.06,0.34,0x1d1d24,0,0.74,0.34,ib,0.45)}else{[-1,1].forEach(q=>cone(0.04,0.16,0x2a5a88,q*0.1,0.62,0.28,ib,0.2,-q*0.6))}}
    u.h=(iu.h||0.8)*k}
  // ----- Bluestone Crag familiars -----
  if(sp==='stonetoad'){const c=0x8f9cae,c2=0x7a879a;
    ell(c,0.34,0.26,0.3,0,0.3,0,b);ell(0xc9cfd8,0.24,0.14,0.12,0,0.22,0.2,b);
    [-1,1].forEach(q=>{ell(c,0.1,0.1,0.1,q*0.14,0.5,0.12,b);famEye(b,q*0.14,0.53,0.19,0.9);ell(c,0.14,0.09,0.2,q*0.23,0.1,-0.1,b)});
    const mo=mesh(new THREE.TorusGeometry(0.13,0.016,6,16,Math.PI),mc(0x3b3b48),false);mo.rotation.z=Math.PI;mo.position.set(0,0.38,0.27);b.add(mo);
    for(let i=0;i<9;i++){const a=i*2.4,r=0.25;const w=mesh(new THREE.DodecahedronGeometry(0.05+(i%3)*0.012,0),mc(c2));w.position.set(Math.cos(a)*r*0.9,0.46+Math.sin(i)*0.05,Math.sin(a)*r*0.8-0.05);b.add(w)}
    [-1,1].forEach(q=>{const a=new THREE.Group();a.position.set(q*0.32,0.34,0.06);b.add(a);const up=ell(c,0.07,0.15,0.07,0,-0.1,0,a);ell(c2,0.1,0.09,0.1,0,-0.25,0.03,a);a.rotation.z=q*0.5;u.legs.push(a)});
    u.kind='hop';u.h=0.65}
  if(sp==='clayborn'){const inner=makeFamiliar('stonetoad'),iu=inner.userData;u.inner=inner;b.add(inner);inner.scale.setScalar(1.45);
    iu.b.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0x8f9cae)o.material=mc(0xb58a64)});
    [-1,1].forEach(q=>{ell(0x8f9cae,0.12,0.1,0.12,q*0.22,0.5,-0.08,iu.b);ell(0x7a879a,0.09,0.08,0.09,q*0.3,0.42,-0.18,iu.b);ell(0x8f9cae,0.1,0.09,0.1,q*0.1,0.56,-0.18,iu.b)});
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(0.16,0.05),glowM(0xffd25a));gl.position.set(0,0.46,0.305);iu.b.add(gl);u.h=0.65*1.45}
  if(sp==='cragwyrm'){u.segs=[];for(let i=0;i<8;i++){const r=i===0?0.3:0.32-i*0.022;const s=new THREE.Group();b.add(s);
      const rk=mesh(new THREE.DodecahedronGeometry(r,1),mc(i%2?0x7d8ea3:0x8f9cae));rk.rotation.set(i,i*1.3,0);s.add(rk);u.segs.push(s)}
    const hd=u.segs[0];famEye(hd,-0.12,0.06,0.24,1.1);famEye(hd,0.12,0.06,0.24,1.1);ell(0x5b6878,0.12,0.03,0.04,0,-0.09,0.26,hd,false);
    const horn=mesh(new THREE.ConeGeometry(0.07,0.38,6),mc(0x6b7a8e));horn.position.set(0,0.32,-0.06);horn.rotation.x=-0.5;hd.add(horn);
    u.segs.forEach((sg,i)=>{const a=i/7;sg.position.set(0,0.3+1.4*Math.pow(1-a,1.3),0.35-a*0.95)});
    u.kind='wyrm';u.h=1.9}
  if(sp==='molekin'){const mound=mesh(new THREE.SphereGeometry(0.4,16,10,0,Math.PI*2,0,Math.PI/2),mc(0x8a6a4a));mound.scale.y=0.4;b.add(mound);
    for(let i=0;i<6;i++)ell(0x6b4a33,0.08,0.05,0.08,Math.cos(i)*0.33,0.06,Math.sin(i)*0.33,b,false);
    const body=new THREE.Group();b.add(body);u.pop=body;const bd=mesh(capsule(0.17,0.3),mc(0x7a5232));bd.position.y=0.55;body.add(bd);
    famEye(body,-0.07,0.6,0.15,0.7);famEye(body,0.07,0.6,0.15,0.7);ell(0xf09aa8,0.08,0.06,0.06,0,0.5,0.16,body);
    u.kind='mole';u.h=0.75}
  if(sp==='tommyknock'){u.pops=[];[[0,0.15,1.15],[-0.32,-0.12,1],[0.32,-0.12,1]].forEach(([x,z,s])=>{const m=makeFamiliar('molekin');m.position.set(x,0,z);m.scale.setScalar(s);b.add(m);const mu=m.userData;
      cyl(0.15,0.17,0.07,0x5c3a22,0,0.74,0,mu.pop,12);cyl(0.035,0.035,0.12,0xf3ead8,0,0.83,0,mu.pop,8);const fl=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,6),glowM(0xffd25a));fl.position.set(0,0.92,0);mu.pop.add(fl);u.pops.push(m)});
    u.kind='trio';u.h=0.95}
  if(sp==='pangolet'){const c=0xc9a06a,c2=0xa87c48;ell(c,0.26,0.22,0.36,0,0.3,0,b);
    for(let i=0;i<6;i++){const a=-1.0+i*0.38;for(let j=-2;j<=2;j++){const sc=ell(c2,0.085,0.025,0.075,j*0.09*Math.cos(j*0.3),0.3+0.22*Math.cos(a)*0.97*Math.cos(j*0.35),-0.36*Math.sin(a)*0.95,b,false);sc.rotation.x=a;sc.rotation.z=-j*0.35}}
    ell(0xe8c9a0,0.11,0.1,0.16,0,0.24,0.38,b);const sn=cone(0.05,0.14,0xe8c9a0,0,0.22,0.56,b,Math.PI/2);ell(0x2b2b33,0.025,0.02,0.02,0,0.22,0.63,b);
    famEye(b,-0.06,0.3,0.48,0.6);famEye(b,0.06,0.3,0.48,0.6);
    for(let i=0;i<4;i++){const t=ell(i%2?c2:c,0.13-i*0.025,0.08-i*0.01,0.14,0,0.22-i*0.04,-0.42-i*0.15,b);t.rotation.x=0.3}
    [[-0.15,0.18],[0.15,0.18],[-0.15,-0.18],[0.15,-0.18]].forEach(([x,z])=>u.legs.push(ell(0x8a6a4a,0.06,0.08,0.07,x,0.07,z,b)));
    u.kind='walk4';u.h=0.6}
  if(sp==='tarasque'){const inner=makeFamiliar('pangolet'),iu=inner.userData,ib=iu.b;u.inner=inner;b.add(inner);inner.scale.setScalar(1.45);
    ib.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.color.getHex()===0xa87c48)o.material=mc(0x5f6e3e)});
    for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){const a=-0.8+i*0.4;cone(0.035,0.16,0xf0e6d8,j*0.12,0.3+0.25*Math.cos(a)+0.04,-0.37*Math.sin(a),ib,-a*0.6,-j*0.5)}
    const mane=mesh(new THREE.TorusGeometry(0.13,0.05,8,18),mc(0xa0502a));mane.position.set(0,0.26,0.33);ib.add(mane);cone(0.04,0.2,0xf0e6d8,0,0.12,-1.05,ib,-Math.PI/2);
    u.h=0.6*1.45}
  addOutlines(g);return g}
function animFam(g,t,moving){const u=g.userData,b=u.b;
  if(u.inner){animFam(u.inner,t,moving);return}
  if(u.kind==='bird'){b.position.y=moving?Math.abs(Math.sin(t*13))*0.1:0;u.legs.forEach((w,i)=>w.rotation.z=(i?1:-1)*(0.25+(moving?Math.abs(Math.sin(t*20))*0.5:Math.sin(t*3)*0.05)));if(u.tail)u.tail.rotation.x=0.35+Math.sin(t*4)*0.1}
  if(u.kind==='hop'){b.position.y=moving?Math.abs(Math.sin(t*9))*0.16:Math.abs(Math.sin(t*1.5))*0.01;b.rotation.x=moving?-Math.sin(t*9)*0.12:0}
  if(u.kind==='crawl'){u.segs.forEach((sg,i)=>{sg.position.y=sg.scale.y+Math.max(0,Math.sin(t*(moving?9:3)-i*0.9))*0.05;sg.position.x=Math.sin(t*2-i*0.6)*0.015*i})}
  if(u.kind==='still'){b.rotation.z=Math.sin(t*1.3)*0.04;b.scale.y=1+Math.sin(t*2)*0.015}
  if(u.kind==='fly'){b.position.y=0.25+Math.sin(t*2.4)*0.1;u.wings.forEach((p,i)=>p.rotation.y=(i?-1:1)*Math.sin(t*(u.sp==='muzencab'?40:9))*0.6)}
  if(u.kind==='wyrm'){u.segs.forEach((sg,i)=>{const a=i/7;sg.position.set(Math.sin(t*1.6-i*0.7)*0.06*i,0.3+1.4*Math.pow(1-a,1.3)+Math.sin(t*2-i*0.5)*0.03,0.35-a*0.95)})}
  if(u.kind==='mole'){u.pop.position.y=Math.sin(t*2)*0.03+(moving?Math.abs(Math.sin(t*10))*0.06:0)}
  if(u.kind==='trio'){u.pops.forEach((m,i)=>animFam(m,t+i*0.9,moving))}
  if(u.kind==='walk4'){b.position.y=moving?Math.abs(Math.sin(t*12))*0.03:0;u.legs.forEach((f,i)=>f.position.y=0.07+(moving?Math.abs(Math.sin(t*12+i*Math.PI/2))*0.05:0))}
  if(u.kind==='hop'&&u.sp==='stonetoad'){u.legs.forEach((a,i)=>a.rotation.x=Math.sin(t*(moving?9:2)+i*Math.PI)*0.3)}
  if(u.sp==='crestling'){b.position.y=moving?Math.abs(Math.sin(t*12))*0.1:Math.sin(t*2.5)*0.01;u.legs.forEach((w,i)=>w.rotation.z=(i?-1:1)*(0.3+(moving?Math.abs(Math.sin(t*12))*0.4:Math.sin(t*3)*0.05)));u.glow.scale.setScalar(0.8+Math.sin(t*9)*0.25)}
  if(u.sp==='glasseel'){u.segs.forEach((s,i)=>{s.position.set(Math.sin(t*(moving?7:3.5)-i*0.7)*0.05*i,0.55+Math.sin(t*2)*0.05+Math.sin(t*3-i*0.5)*0.02,0.2-i*0.17)})}
  if(u.sp==='fawnlet'){u.legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(t*12+(i%3?Math.PI:0))*0.6:0);b.position.y=moving?Math.abs(Math.sin(t*12))*0.04:0}
  if(u.sp==='glimmervolt'){b.position.y=moving?Math.abs(Math.sin(t*14))*0.12:Math.abs(Math.sin(t*3))*0.02;u.sparks.forEach((s,i)=>{const a=t*6+i*1.6;s.position.set(Math.sin(a)*0.25,0.7+Math.cos(a*1.3)*0.3,-0.3+Math.cos(a)*0.1);s.visible=Math.sin(t*17+i*3)>0})}
  if(u.sp==='wrenkin'){b.position.y=moving?Math.abs(Math.sin(t*13))*0.1:0;u.legs.forEach((w,i)=>w.rotation.z=(i?1:-1)*(0.25+(moving?Math.abs(Math.sin(t*20))*0.5:0)));u.tail.rotation.x=-0.35+Math.sin(t*(moving?14:4))*0.15}
  if(u.sp==='tessling'){b.position.y=moving?Math.abs(Math.sin(t*16))*0.04:0;u.tailSeg.forEach((s,i)=>s.position.x=Math.sin(t*5-i*0.6)*0.03*i);u.legs.forEach((f,i)=>f.position.z=[0.15,0.15,-0.18,-0.18][i]+(moving?Math.sin(t*16+(i%3?Math.PI:0))*0.06:0))}
  if(u.sp==='wisplet'){b.position.y=Math.sin(t*2.2)*0.08;u.halo.scale.setScalar(1+Math.sin(t*7)*0.08);u.tip.scale.y=1+Math.sin(t*11)*0.15;u.tip.rotation.z=Math.sin(t*4)*0.2}}

// =====================================================================
//  Save state
// =====================================================================
const SAVE='dewbrook_save_v3';try{localStorage.removeItem('dewbrook_save_v1');localStorage.removeItem('dewbrook_save_v2')}catch(e){}
let S={intro:false,met:false,hasFam:false,party:[],orbs:0,box:[],rival:null,battled:false,map:false,items:{tonic:0,antidote:0,stunsalve:0,burnsalve:0},money:3000,parcel:false,delivered:false,codex:false,seen:[],caught:[],sample:false,oldManUp:false,lastHeal:'home',journalTonic:false,pos:null,beat:{},got:{},r22:false};
try{const j=JSON.parse(localStorage.getItem(SAVE)||'null');if(j)S=Object.assign(S,j)}catch(e){}
const saveGame=()=>{try{S.pos={room:where==='bat'?S.pos&&S.pos.room:where,x:hero.position.x,z:hero.position.z};if(where!=='bat')localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};

// =====================================================================
//  Dialogue box
// =====================================================================
const dlg=byId('dlg'),dName=byId('dlgName'),dText=byId('dlgText'),dOpts=byId('dlgOpts'),dMore=byId('dlgMore');
let dState=null,cut=0,inBattle=false,cardOpen=false;
function openDlg(name,text,opts,speed=60){if(typeof jingle==='function'&&/^Ika (received|found) /.test(text||''))jingle('item');return new Promise(res=>{dlg.style.display='block';dName.textContent=name||'';dName.style.display=name?'':'none';
  dText.textContent='';dOpts.innerHTML='';dMore.style.visibility='hidden';dState={full:text,i:0,res,opts,typing:true,speed}})}
const say=(name,text,speed)=>openDlg(name,text,null,speed);
const ask=(name,text,opts)=>openDlg(name,text,opts);
function finishTyping(){const d=dState;d.typing=false;d.i=d.full.length;dText.textContent=d.full;
  if(d.opts){d.opts.forEach((o,i)=>{const bt=document.createElement('button');bt.className='opt';const O=typeof o==='string'?{t:o}:o;
    bt.innerHTML=(isDeskS?`<small>${i+1}</small> `:'')+O.t+(O.sub?`<span class="sub">${O.sub}</span>`:'');if(O.col)bt.style.borderLeft=`8px solid ${O.col}`;if(O.dis){bt.disabled=true;bt.classList.add('dis')}
    bt.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();pick(i)});dOpts.appendChild(bt)})}else dMore.style.visibility='visible'}
function pick(i){const d=dState;if(!d||d.typing||!d.opts||i>=d.opts.length)return;const O=d.opts[i];if(O&&O.dis)return;typeof sfx==='function'&&sfx('tick');dState=null;dlg.style.display='none';d.res(i)}
function advance(){const d=dState;if(!d)return;if(d.typing){finishTyping();return}if(d.opts)return;typeof sfx==='function'&&sfx('tick');dState=null;dlg.style.display='none';d.res()}
function tickDlg(dt){const d=dState;if(!d||!d.typing)return;d.i+=dt*d.speed*(typeof OPT==='undefined'?1:({slow:0.55,medium:1,fast:2.2})[OPT.text]||1);if(d.i>=d.full.length)finishTyping();else dText.textContent=d.full.slice(0,Math.floor(d.i))}
dlg.addEventListener('pointerdown',e=>{if(e.target.classList.contains('opt'))return;e.preventDefault();advance()});
function storyFrozen(){return !!dState||cut>0||inBattle||cardOpen}
async function run(fn){const c0=cut;cut++;try{await fn()}catch(e){recoverFrom(e,null);cut=c0+1}finally{cut=Math.max(0,cut-1);saveGame()}}

// ---------- info card (familiar, map, choice) ----------
const card=byId('card'),cardBody=byId('cardBody');
function showCard(html){cardBody.innerHTML=html;card.style.display='flex';cardOpen=true;return new Promise(r=>{card.onclose=r})}
function closeCard(){if(!cardOpen)return;card.style.display='none';cardOpen=false;card.onclose&&card.onclose()}
byId('cardClose').addEventListener('click',closeCard);
const elTag=el=>EL[el]?`<span class="tag" style="background:${EL[el][1]}">${EL[el][0]}</span>`:'';
const tagsOf=sp=>SP[sp].types.map(elTag).join(' ');
function famCardHTML(m){const s=SP[m.sp];let h=`<h2>${s.name} ${tagsOf(m.sp)}</h2>`;
  if(m.lv){const e1=expAt(m.sp,m.lv+1);h+=`<p class="meta">Level ${m.lv} · HP ${m.hp}/${m.mhp}${m.status?' · '+STTAG[m.status][0]:''} · EXP to next level: ${Math.max(0,e1-m.exp)}</p>
    <p class="meta">Attack ${m.atk} · Defence ${m.def} · Special ${m.spc} · Speed ${m.spd}</p>`}
  h+=`<p>${s.lore}</p><table class="mv">${m.moves.map(x=>{const M=MOVES[x.id];return `<tr><td><b>${M.name}</b> ${elTag(M.el)}</td><td>${M.pow?'Power '+M.pow:(M.fixed?'Fixed':'—')}</td><td>Acc ${M.never?'—':M.acc}</td><td>PP ${x.pp}/${M.pp}</td></tr>${M.desc?`<tr><td colspan="4" class="d">${M.desc}</td></tr>`:''}`}).join('')}</table>`;
  const nx=m.lv?nextMove(m):SP[m.sp].learn.find(([l])=>l>5);if(nx)h+=`<p class="meta">Next move: ${MOVES[nx[1]].name} at level ${nx[0]}</p>`;return h}
function mapHTML(){return `<h2>Map of the Valley</h2><canvas id="mapCv" width="560" height="360" style="width:100%;border-radius:12px"></canvas>`}
function drawMap(){const c=byId('mapCv');if(!c)return;const x=c.getContext('2d'),w=c.width,h=c.height;x.fillStyle='#f3e3bd';x.fillRect(0,0,w,h);
  x.fillStyle='#9fd3ef';x.fillRect(0,h*0.82,w,h*0.18);x.fillStyle='#7fb85a';for(let i=0;i<40;i++){x.beginPath();x.arc((i*97)%w,(i*53)%(h*0.75),14,0,7);x.fill()}
  x.strokeStyle='#c9a56a';x.lineWidth=12;x.beginPath();x.moveTo(w*0.3,h*0.72);x.lineTo(w*0.32,h*0.25);x.lineTo(w*0.75,h*0.35);x.stroke();
  [[0.3,0.72,'Dewbrook'],[0.32,0.25,'Juniper Vale'],[0.75,0.35,'Bluestone Crag']].forEach(([a,b,t],i)=>{x.fillStyle=i?'#7a4b2a':'#d0583f';x.fillRect(w*a-12,h*b-12,24,24);
    x.fillStyle='#3b2a1a';x.font=`700 22px ${FONT}`;x.textAlign='center';x.fillText(t,w*a,h*b-20)});
  x.fillStyle='#d0583f';x.font=`700 16px ${FONT}`;x.fillText('★ You are here',w*0.3,h*0.72+36);x.fillStyle='#4a2d18';x.font=`600 16px ${FONT}`;x.fillText('Mistwood Path',w*0.4,h*0.5)}
const mapBtn=byId('mapBtn'),famBtn=byId('famBtn');
mapBtn.addEventListener('click',()=>{if(storyFrozen())return;showCard(mapHTML());drawMap()});
famBtn.addEventListener('click',()=>{if(storyFrozen()||!S.party.length)return;openTeam()});
function refreshButtons(){mapBtn.style.display=S.map?'':'none';famBtn.style.display=S.hasFam?'':'none';famBtn.textContent='Team'}

// =====================================================================
//  Interactions
// =====================================================================
const inters=[];
function addInter(room,pos,label,fn,r=1.5,cond=null){inters.push({room,pos,label,fn,r,cond})}
const talk=(n,fn,r=1.6,cond=null)=>addInter(n.room,()=>n.p.position,'Talk',async()=>{faceHero(n);n.hold=true;try{await fn()}finally{n.hold=false}},r,()=>!n.hidden&&n.room===where&&(!cond||cond()));
function nearestInter(){let best=null,bd=1e9;const hx=hero.position.x,hz=hero.position.z,fx=Math.sin(hero.rotation.y),fz=Math.cos(hero.rotation.y);
  for(const it of inters){if(it.room!==where||(it.cond&&!it.cond()))continue;const p=typeof it.pos==='function'?it.pos():it.pos;const dx=p.x-hx,dz=p.z-hz,d=Math.hypot(dx,dz);
    if(d>it.r)continue;const dot=(dx*fx+dz*fz)/(d||1);if(d>0.8&&dot<0.25)continue;const sc=d-dot;if(sc<bd){bd=sc;best=it}}return best}
const abtn=byId('abtn');let curInter=null;
function interact(){if(storyFrozen()||!curInter)return;const it=curInter;run(it.fn)}
abtn.addEventListener('pointerdown',e=>{e.preventDefault();interact()});
addEventListener('keydown',e=>{if(e.repeat)return;
  if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){if(cardOpen){closeCard();return}if(dState){advance();e.preventDefault();return}if(e.code!=='Space')interact()}
  if(e.code==='Escape')closeCard();
  if(dState&&dState.opts&&/^Digit[1-9]$/.test(e.code))pick(+e.code.slice(5)-1);
  if(e.code==='KeyM'&&S.map&&!storyFrozen()){showCard(mapHTML());drawMap()}});
const sayLine=(name,t)=>()=>say(name,t);
const P=(x,z)=>({x,z});

// ---------- extra characters ----------
const hollinLook={shirt:0x8a6db0,hair:0xbdbdbd,style:'bald',skin:0xf0c4a0,coat:true,glasses:0x444444,pants:0x55505a};
const hollinOut=addNPC('out',0,-17.5,Math.PI,hollinLook);addOutlines(hollinOut.p);
const corwin=addNPC('lab',LB.cx+2.4,LB.cz-0.4,-0.6,{shirt:0x3f7cc4,hair:0xa0582a,style:'spiky',pants:0x3b3b48});addOutlines(corwin.p);
// Sanctum robes: purple for the master, aides keep their coats
// ---------- spirit orbs on the Sanctum table ----------
const ORB_SP=['crestling','glasseel','fawnlet'],ORB_C={crestling:0xff8a3d,glasseel:0x4fc3f0,fawnlet:0x7cd65a};const orbs={};
ORB_SP.forEach((sp,i)=>{const x=LB.cx+(i-1)*0.8,z=LB.cz-1.0,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  const cu=cyl(0.2,0.24,0.08,0x5b4a8a,0,0.88,0,g);cu.userData.ol=1;
  const shell=new THREE.Mesh(new THREE.SphereGeometry(0.2,24,18),new THREE.MeshToonMaterial({color:ORB_C[sp],transparent:true,opacity:0.45,gradientMap:gm}));shell.position.y=1.1;g.add(shell);
  const core=new THREE.Mesh(new THREE.SphereGeometry(0.08,14,10),glowM(ORB_C[sp]));core.position.y=1.1;g.add(core);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.23,0.012,6,32),glowM(0xf0cf86));ring.position.y=1.1;ring.rotation.x=Math.PI/2;g.add(ring);
  addOutlines(g);orbs[sp]={g,shell,core,ring,x,z}});
function updateOrbs(t){ORB_SP.forEach((sp,i)=>{const o=orbs[sp];if(!o.g.visible)return;const k=t*2+i;o.shell.position.y=o.core.position.y=o.ring.position.y=1.1+Math.sin(k)*0.03;
  o.core.scale.setScalar(1+Math.sin(k*3)*0.2);o.ring.rotation.z=t*(1+i*0.3);o.ring.rotation.x=Math.PI/2+Math.sin(k)*0.3})}

// ---------- your familiar following you ----------
let follower=null,rivalFam=null;
function spawnFollower(){}
function placeFollower(){}
function updateFollower(){}
function spawnRivalFam(){}

// ---------- orbs circling Ika's arms ----------
const elHex=t=>parseInt(EL[t][1].slice(1),16);
const sparkTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,30);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.25,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.moveTo(32,4);x.lineTo(32,60);x.moveTo(4,32);x.lineTo(60,32);x.stroke();return new THREE.CanvasTexture(c)})();
function makeOrbMesh(types,r=0.15){const g=new THREE.Group();
  if(!types){const sh=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),new THREE.MeshToonMaterial({color:0xcfd3da,transparent:true,opacity:0.78,gradientMap:gm}));g.add(sh);
    const band=new THREE.Mesh(new THREE.TorusGeometry(r*1.02,r*0.16,6,24),mc(0x6d737c));band.rotation.x=Math.PI/2;g.add(band);g.userData.cols=[0xb8bcc4];return g}
  const c1=elHex(types[0]),c2=elHex(types[1]||types[0]);
  const sh=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),new THREE.MeshToonMaterial({color:c1,transparent:true,opacity:0.75,gradientMap:gm}));g.add(sh);
  const core=new THREE.Mesh(new THREE.SphereGeometry(r*0.5,12,10),glowM(c1));g.add(core);
  const band=new THREE.Mesh(new THREE.TorusGeometry(r*1.04,r*0.14,6,24),glowM(types[1]?c2:0xf0cf86));band.rotation.x=Math.PI/2;g.add(band);
  if(types[1]){const c=new THREE.Mesh(new THREE.SphereGeometry(r*0.3,10,8),glowM(c2));c.position.y=r*0.35;g.add(c)}
  g.userData.cols=types[1]?[c1,c2]:[c1];g.userData.core=core;return g}
const orbRing=new THREE.Group();hero.add(orbRing);
const heroOrbs=[];
function refreshHeroOrbs(){heroOrbs.forEach(o=>{orbRing.remove(o.g);o.trail.forEach(x=>orbRing.remove(x))});heroOrbs.length=0;
  const list=[...S.party.map(m=>SP[m.sp].types),...Array(Math.max(0,S.orbs)).fill(null)].slice(0,6);
  list.forEach((ty,i)=>{const g=makeOrbMesh(ty);orbRing.add(g);const trail=[];
    for(let k=0;k<9;k++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,color:g.userData.cols[k%g.userData.cols.length],transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));orbRing.add(sp);trail.push(sp)}
    heroOrbs.push({g,trail,i,empty:!ty})});heroOrbs.forEach(o=>o.n=heroOrbs.length)}
function updateHeroOrbs(t){const R=0.95,y0=1.05;heroOrbs.forEach(o=>{const base=t*1.7+o.i/o.n*Math.PI*2,yy=a=>y0+Math.sin(a*2)*0.18;
  o.g.position.set(Math.cos(base)*R,yy(base),Math.sin(base)*R);o.g.rotation.y=t*2;
  if(o.g.userData.core)o.g.userData.core.scale.setScalar(1+Math.sin(t*7+o.i)*0.2);
  o.trail.forEach((sp,k)=>{const a=base-(k+1)*0.16;sp.position.set(Math.cos(a)*R,yy(a),Math.sin(a)*R);
    const f=1-(k+1)/10,tw=0.65+0.35*Math.sin(t*14+k*2.1+o.i);sp.material.opacity=(o.empty?0.45:1)*f*tw;sp.scale.setScalar(0.26*f+0.04)})})}
// ---------- team screen ----------
function teamHTML(){return `<h2>Your team</h2>${S.party.map((m,i)=>`<div class="tm" data-i="${i}"><div class="row"><b>${SP[m.sp].name} ${tagsOf(m.sp)}</b><span>Lv ${m.lv}</span></div>
  <div class="bar"><i style="width:${Math.max(0,m.hp/m.mhp*100)}%;background:${hpCol(m.hp/m.mhp)}"></i></div><small>HP ${m.hp}/${m.mhp}${m.status?' · '+STTAG[m.status][0]:''}${m.hp<=0?' · Fainted':''}${i===0?' · Lead':''}</small></div>`).join('')}
  <p class="meta">Guild Crystals: ${(S.badges||[]).length?(S.badges||[]).map(b=>CRYSTALS[b]?CRYSTALS[b].name:b).join(' · '):'none yet'}</p><p class="meta">Coins: ${S.money} · Spirit Orbs: ${S.orbs} · ${Object.keys(ITEMS).filter(k=>S.items[k]).map(k=>ITEMS[k].name+' x'+S.items[k]).join(' · ')||'No items'}${S.box.length?` · In the vault: ${S.box.length}`:''}</p><p class="meta">Tap a familiar for details.</p><div class="cbtns"><button class="cbtn" id="useItem">Use an item</button></div>`}
function openTeam(){showCard(teamHTML());byId('useItem').onclick=async()=>{closeCard();await run(useItemOutside)};cardBody.querySelectorAll('.tm').forEach(el=>el.addEventListener('click',()=>{const i=+el.dataset.i;
  cardBody.innerHTML=famCardHTML(S.party[i])+`<div class="cbtns">${i>0?'<button class="cbtn" id="mkLead">Make lead</button>':''}<button class="cbtn" id="backTeam">Back to team</button></div>`;
  const ml=byId('mkLead');if(ml)ml.onclick=()=>{const m=S.party.splice(i,1)[0];S.party.unshift(m);spawnFollower();refreshHeroOrbs();refreshButtons();saveGame();closeCard();openTeam()};
  byId('backTeam').onclick=()=>{closeCard();openTeam()}}))}
// =====================================================================
//  Battle arena
// =====================================================================
const AR={cx:450,cz:0};
{const d=mesh(new THREE.CylinderGeometry(9,9,0.3,48),mc(0x6aa84a),false);d.position.set(AR.cx,-0.15,AR.cz);scene.add(d);
 [[-1.7,1.3],[1.7,-0.6]].forEach(([x,z])=>{const p=mesh(new THREE.CylinderGeometry(1.0,1.05,0.06,32),mc(0xc9b27a),false);p.position.set(AR.cx+x,0.02,AR.cz+z);p.scale.z=0.75;scene.add(p)});
 for(let i=0;i<22;i++){const a=Math.PI*0.95+i/21*Math.PI*1.1,r=rr(6.5,8.5),x=AR.cx+Math.cos(a)*r,z=AR.cz+Math.sin(a)*r*0.8-1;
   const t=mesh(trunkG,mc(0x8a5634));t.position.set(x,0,z);scene.add(t);ell(LEAF[i%4],1.35,1.25,1.35,x,2.3,z);ell(LEAF[(i+1)%4],0.95,0.9,0.95,x+0.15,3.25,z-0.1)}
 for(let i=0;i<40;i++){const x=AR.cx+rr(-6,6),z=AR.cz+rr(-4,3.5);if(Math.hypot(x-AR.cx+1.7,z-1.3)<1.3||Math.hypot(x-AR.cx-1.7,z+0.6)<1.3)continue;
   for(let k=0;k<3;k++){const c=mesh(new THREE.ConeGeometry(0.05,0.3,4),mc(LEAF[k]),false);c.position.set(x+rr(-0.1,0.1),0.15,z+rr(-0.1,0.1));c.rotation.z=rr(-0.3,0.3);scene.add(c)}}
}
{const tmp=[];scene.traverse(o=>{if(o.isMesh&&o.castShadow&&Math.abs(o.position.x-AR.cx)<12&&!o.userData.olDone&&o.parent===scene)tmp.push(o)});tmp.forEach(o=>{o.userData.olDone=1;o.add(new THREE.Mesh(o.geometry,outlineMat))})}
const BC={pos:new THREE.Vector3(),look:new THREE.Vector3(AR.cx+0.2,0.15,AR.cz+1.5),shake:0};
function battleCam(dt){const asp=camera.aspect,th=Math.tan(25*Math.PI/180),dist=Math.max(10.2,4.8/(th*asp));const dir=new THREE.Vector3(-0.22,0.56,1).normalize();
  BC.pos.set(AR.cx,0,AR.cz+0.6).addScaledVector(dir,dist);camera.position.copy(BC.pos);if(BC.shake>0){BC.shake-=dt;camera.position.x+=Math.sin(BC.shake*90)*0.08*BC.shake*4}camera.lookAt(BC.look)}

// ---------- battle UI ----------
const batUI=byId('bat'),foeName=byId('foeName'),foeLv=byId('foeLv'),foeHp=byId('foeHp'),myName=byId('myName'),myLv=byId('myLv'),myHp=byId('myHp'),myHpT=byId('myHpT'),myXp=byId('myXp');
const hpCol=k=>k>0.5?'#4caf50':k>0.2?'#e8a33d':'#e8553e';
const stTag=m=>m.status?`<em class="st" style="background:${STTAG[m.status][1]}">${STTAG[m.status][0]}</em>`:'';
function updBars(me,foe){foeName.innerHTML=(foe.wild?'Wild ':'')+SP[foe.sp].name+stTag(foe);foeLv.textContent='Lv '+foe.lv;const kf=Math.max(0,foe.hp/foe.mhp);foeHp.style.width=kf*100+'%';foeHp.style.background=hpCol(kf);
  myName.innerHTML=SP[me.sp].name+stTag(me);myLv.textContent='Lv '+me.lv;const km=Math.max(0,me.hp/me.mhp);myHp.style.width=km*100+'%';myHp.style.background=hpCol(km);myHpT.textContent=Math.max(0,me.hp)+' / '+me.mhp;
  const e0=expAt(me.sp,me.lv),e1=expAt(me.sp,me.lv+1);myXp.style.width=Math.max(0,Math.min(100,(me.exp-e0)/(e1-e0)*100))+'%'}
const UI_HIDE=['hud','stick','jump','abtn','topbtns'];
const uiShow=v=>UI_HIDE.forEach(id=>{const e=byId(id);if(e)e.style.visibility=v?'':'hidden'});

// ---------- battle effects ----------
const PCOL={normal:0xf4efe2,typeless:0xf4efe2,fire:0xff8a3d,water:0x6fd0f5,grass:0x7cd65a,storm:0xffe066,spirit:0xb48cff,venom:0xc07ae0,sky:0xdfeeff,mind:0xff8ac0};
const easeOut=k=>1-Math.pow(1-k,3),easeInOut=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
async function lunge(m,target){if(inBattle&&typeof OPT!=='undefined'&&!OPT.anim){await wait(120);return}const b=m.position.clone(),d=target.position.clone().sub(b).setY(0).normalize(),s0=m.scale.x;
  await tween(0.12,k=>{m.position.copy(b).addScaledVector(d,-0.15*easeOut(k));m.scale.set(s0*(1+0.12*k),s0*(1-0.1*k),s0*(1+0.12*k))});
  await tween(0.16,k=>{m.position.copy(b).addScaledVector(d,-0.15+1.05*easeOut(k));m.position.y=Math.sin(k*Math.PI)*0.25;m.scale.set(s0*(1.12-0.2*k),s0*(0.9+0.25*k),s0*(1.12-0.2*k))});
  await tween(0.28,k=>{m.position.copy(b).addScaledVector(d,0.9*(1-easeInOut(k)));m.scale.setScalar(s0*(1+0.03*Math.sin(k*Math.PI)))});m.position.copy(b);m.scale.setScalar(s0)}
async function hitFx(m){typeof sfx==='function'&&sfx('hit');const b=m.position.clone();BC.shake=0.25;await tween(0.5,k=>{m.visible=k>=1||Math.floor(k*10)%2===0;m.position.x=b.x+Math.sin(k*50)*0.07*(1-k)});m.visible=true;m.position.copy(b)}
async function projFx(from,to,el){typeof sfx==='function'&&sfx('zap');if(inBattle&&typeof OPT!=='undefined'&&!OPT.anim){await wait(120);return}const parts=[],c=PCOL[el]||0xffffff;for(let i=0;i<7;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(el==='grass'?0.07:0.09,8,6),glowM(c));if(el==='grass')p.scale.set(1.6,0.4,1);scene.add(p);parts.push([p,rr(-0.25,0.25),rr(-0.2,0.3),i*0.06])}
  const a=from.position.clone().setY(0.6),b=to.position.clone().setY(0.6);
  await tween(0.7,k=>parts.forEach(([p,ox,oy,dl])=>{const kk=Math.min(1,Math.max(0,(k-dl)/(1-0.42)));p.position.lerpVectors(a,b,kk);p.position.x+=ox*Math.sin(kk*Math.PI);p.position.y+=oy+Math.sin(kk*Math.PI)*0.5;p.rotation.y=k*12;p.visible=kk>0&&kk<1}));
  parts.forEach(([p])=>scene.remove(p))}
async function statFx(m,up){typeof sfx==='function'&&sfx(up?'up':'down');if(inBattle&&typeof OPT!=='undefined'&&!OPT.anim){await wait(200);return}const parts=[];for(let i=0;i<10;i++){const p=new THREE.Mesh(new THREE.OctahedronGeometry(0.06,0),glowM(up?0xffe066:0x8aa0ff));scene.add(p);parts.push([p,i/10*Math.PI*2])}
  await tween(0.8,k=>parts.forEach(([p,a])=>p.position.set(m.position.x+Math.cos(a+k*4)*0.5,up?0.1+k*1.2:1.3-k*1.2,m.position.z+Math.sin(a+k*4)*0.5)));parts.forEach(([p])=>scene.remove(p))}
async function faintFx(m){typeof sfx==='function'&&sfx('faint');const y=m.position.y;await tween(0.55,k=>{m.scale.setScalar(1.4*(1-k*0.85));m.position.y=y-k*0.3});m.visible=false}

// ---------- battle logic (first-generation rules) ----------
const stageMul=s=>s>=0?(2+s)/2:2/(2-s);
const STNAME={atk:'Attack',def:'Defence',spc:'Special',spd:'Speed',acc:'accuracy',eva:'evasiveness'};
const STTAG={brn:['BRN','#e8553e'],psn:['PSN','#9b59b6'],slp:['SLP','#7a8a9a'],par:['PAR','#d9a520'],frz:['FRZ','#4ab0e0']};
const isSpecial=el=>SPECIAL_EL.has(el);
function effStat(m,k){let v=m[k]*stageMul(m.st[k]);if(k==='atk'&&S.badges&&S.badges.includes('crag')&&S.party.includes(m))v*=1.125;if(k==='spd'&&m.status==='par')v*=0.25;if(k==='atk'&&m.status==='brn')v*=0.5;return Math.max(1,v)}
function calcDamage(att,def,M){const sp=isSpecial(M.el);
  const critP=Math.min(0.99,SP[att.sp].base[4]/512*(M.hiCrit?8:1)*(att.focus?4:1)),crit=M.pow&&Math.random()<critP;
  const A=crit?att[sp?'spc':'atk']:effStat(att,sp?'spc':'atk'),D0=crit?def[sp?'spc':'def']:effStat(def,sp?'spc':'def'),D=(M.boom?Math.max(1,Math.floor(D0/2)):D0)*(sp&&def.screen&&!crit?2:1)*(!sp&&def.reflect&&!crit?2:1);
  const L=crit?att.lv*2:att.lv,e=M.el==='typeless'?1:effOf(M.el,SP[def.sp].types),stab=SP[att.sp].types.includes(M.el)?1.5:1;
  if(e===0)return{dmg:0,e,crit:false};
  let d=Math.floor(Math.floor(Math.floor(2*L/5+2)*M.pow*A/D)/50)+2;d=Math.floor(d*stab*e);d=Math.max(1,Math.floor(d*((217+Math.random()*39)|0)/255));return{dmg:d,e,crit}}
function hits(att,def,M){if(def.under)return false;if(M.never)return true;const k=stageMul(att.st.acc)/stageMul(def.st.eva);return Math.random()*100<M.acc*k}
const nm=x=>x.label;
async function bsay(t){await say('',t,95)}
async function changeStat(tgt,tM,s,n){const cur=tgt.st[s];if((n>0&&cur>=6)||(n<0&&cur<=-6)){await bsay(`${nm(tgt)}'s ${STNAME[s]} won't go any ${n>0?'higher':'lower'}!`);return}
  tgt.st[s]=Math.max(-6,Math.min(6,cur+n));await statFx(tM,n>0);await bsay(`${nm(tgt)}'s ${STNAME[s]} ${n>1?'rose sharply':n>0?'rose':n<-1?'fell sharply':'fell'}!`)}
async function inflict(tgt,st,primary){const T=SP[tgt.sp].types;
  if(st==='seed'){if(T.includes('grass')||tgt.seeded){if(primary)await bsay('But it failed!');return}tgt.seeded=true;await bsay(`A seed was planted on ${nm(tgt)}!`);return}
  if(st==='conf'){if(tgt.conf){if(primary)await bsay('But it failed!');return}tgt.conf=2+((Math.random()*4)|0);await bsay(`${nm(tgt)} became confused!`);return}
  if(st==='flinch'){tgt.flinch=true;return}
  if(st==='spd-'){if(tgt.st.spd>-6){tgt.st.spd--;await bsay(`${nm(tgt)}'s Speed fell!`)}return}
  if(st==='def-'){if(tgt.st.def>-6){tgt.st.def--;await bsay(`${nm(tgt)}'s Defence fell!`)}return}
  if(st==='atk-'){if(tgt.st.atk>-6){tgt.st.atk--;await bsay(`${nm(tgt)}'s Attack fell!`)}return}
  if(st==='spc-'){if(tgt.st.spc>-6){tgt.st.spc--;await bsay(`${nm(tgt)}'s Special fell!`)}return}
  if(tgt.status||(st==='psn'&&T.includes('venom'))||(st==='brn'&&T.includes('fire'))||(st==='frz'&&T.includes('frost'))){if(primary)await bsay('But it failed!');return}
  tgt.status=st;if(st==='slp')tgt.sleep=1+((Math.random()*7)|0);updBars(B.me,B.foe);
  await bsay({brn:`${nm(tgt)} was burned!`,psn:`${nm(tgt)} was poisoned!`,slp:`${nm(tgt)} fell asleep!`,par:`${nm(tgt)} is paralysed! It may not be able to move!`,frz:`${nm(tgt)} was frozen solid!`}[st])}
// one action; returns 'end' when a wild foe is blown away
async function act(att,def,aM,dM,mid,first){
  if(att.hp<=0)return;
  if(att.status==='frz'){await bsay(`${nm(att)} is frozen solid!`);return}
  if(att.status==='slp'){att.sleep--;if(att.sleep<=0){att.status=null;updBars(B.me,B.foe);await bsay(`${nm(att)} woke up!`)}else await bsay(`${nm(att)} is fast asleep.`);return}
  if(att.recharge){att.recharge=false;await bsay(`${nm(att)} must recharge!`);return}
  if(att.trappedBy){await bsay(`${nm(att)} can't move!`);return}
  if(att.flinch){att.flinch=false;await bsay(`${nm(att)} flinched!`);return}
  if(att.status==='par'&&Math.random()<0.25){await bsay(`${nm(att)} is fully paralysed!`);return}
  if(att.conf){att.conf--;if(att.conf<=0){await bsay(`${nm(att)} snapped out of its confusion!`)}else{await bsay(`${nm(att)} is confused!`);
    if(Math.random()<0.5){const d=Math.max(1,Math.floor(Math.floor(Math.floor(2*att.lv/5+2)*40*effStat(att,'atk')/effStat(att,'def'))/50)+2);att.hp=Math.max(0,att.hp-d);hitFx(aM);updBars(B.me,B.foe);await bsay("It hurt itself in its confusion!");return}}}
  if(att.bide){const bd=att.bide;bd.n--;if(bd.n>0){await bsay(`${nm(att)} is storing energy!`);return}
    att.bide=null;await bsay(`${nm(att)} unleashed energy!`);const dmg=bd.acc*2;if(!dmg){await bsay('But it failed!');return}
    await lunge(aM,dM);const h0=def.hp;def.hp=Math.max(0,def.hp-dmg);if(def.bide)def.bide.acc+=h0-def.hp;hitFx(dM);updBars(B.me,B.foe);await wait(380);return}
  // trapping continues automatically
  if(att.trapping){const t=att.trapping,TM=MOVES[t.mid||'firewheel'];t.n--;await bsay(`${nm(att)}'s ${TM.name} continues!`);if(TM.el==='normal')await lunge(aM,dM);else await projFx(aM,dM,TM.el);{const h0=def.hp;def.hp=Math.max(0,def.hp-t.dmg);if(def.bide)def.bide.acc+=h0-def.hp}hitFx(dM);updBars(B.me,B.foe);await wait(350);
    if(t.n<=0||def.hp<=0){att.trapping=null;def.trappedBy=false}return}
  if(att.disabled){if(--att.disabled.n<=0){const dn=MOVES[att.disabled.id].name;att.disabled=null;await bsay(`${nm(att)}'s ${dn} is no longer disabled!`)}else if(att.disabled.id===mid&&!att.charging){await bsay(`${nm(att)}'s ${MOVES[mid].name} is disabled!`);return}}
  let M=MOVES[mid];const slot=att.moves.find(x=>x.id===mid);
  if(att.charging){mid=att.charging;M=MOVES[mid];att.charging=null;att.under=false}
  else{if(slot&&!att.rageOn&&!(att.thrashN>0))slot.pp=Math.max(0,slot.pp-1);
    if(M.charge){await bsay(`${nm(att)} used ${M.name}!`);att.charging=mid;if(M.under)att.under=true;await statFx(aM,true);await bsay(`${nm(att)} ${M.charge}!`);return}}
  if(M.metro){await bsay(`${nm(att)} used ${M.name}!`);await statFx(aM,true);const pool=Object.keys(MOVES).filter(k=>!MOVES[k].metro&&k!=='struggle'&&!MOVES[k].mirror);mid=pool[(Math.random()*pool.length)|0];M=MOVES[mid];
    if(M.charge){att.charging=mid;if(M.under)att.under=true;await bsay(`${nm(att)} used ${M.name}!`);await bsay(`${nm(att)} ${M.charge}!`);return}}
  if(M.mirror){const lm=def.last;await bsay(`${nm(att)} used ${M.name}!`);if(!lm||MOVES[lm].mirror){await bsay('But it failed!');return}M=MOVES[lm];mid=lm}
  await bsay(`${nm(att)} used ${M.name}!`);att.last=mid;
  if(M.bide){att.bide={n:2+((Math.random()*2)|0),acc:0};await statFx(aM,true);return}
  if(M.rage){att.rageOn=true;att.rageMove=mid}
  if(M.thrash&&!(att.thrashN>0)){att.thrashN=2+((Math.random()*2)|0);att.thrashMove=mid}
  const thrashTick=async()=>{if(M.thrash&&att.thrashN>0){att.thrashN--;if(att.thrashN===0&&att.hp>0&&!att.conf){att.conf=2+((Math.random()*4)|0);await bsay(`${nm(att)} became confused due to fatigue!`)}}};
  if(M.ohko){if(effStat(att,'spd')<effStat(def,'spd')){await bsay('But it failed!');return}if(!hits(att,def,M)){await bsay(`${nm(att)}'s attack missed!`);return}
    if(effOf(M.el,SP[def.sp].types)===0){await bsay(`It doesn't affect ${nm(def)}…`);return}await lunge(aM,dM);def.hp=0;hitFx(dM);updBars(B.me,B.foe);await wait(400);await bsay("It's a one-hit KO!");return}
  if(M.focus){if(att.focus){await bsay('But it failed!');return}att.focus=true;await statFx(aM,true);await bsay(`${nm(att)} is getting pumped!`);return}
  if(M.teleport){await statFx(aM,true);if(!B.wild){await bsay('But it failed!');return}await bsay(`${nm(att)} teleported away!`);return 'end'}
  if(M.roar){if(!B.wild){await bsay('But it failed!');return}if(!hits(att,def,M)){await bsay(`${nm(att)}'s attack missed!`);return}await lunge(aM,dM);await bsay(`${nm(def)} was blown away!`);return 'end'}
  if(M.drain==='dream'&&def.status!=='slp'){await bsay(`${nm(def)} isn't sleeping! Nothing happened.`);return}
  if(!M.pow&&!M.fixed){ // status move
    if(M.recover){if(att.hp>=att.mhp){await bsay('But it failed!');return}att.hp=Math.min(att.mhp,att.hp+Math.floor(att.mhp/2));await statFx(aM,true);updBars(B.me,B.foe);await bsay(`${nm(att)} regained health!`);return}
    if(M.reflect){if(att.reflect){await bsay('But it failed!');return}att.reflect=true;await statFx(aM,true);await bsay(`${nm(att)} gained armour against physical attacks!`);return}
    if(M.splash){await statFx(aM,true);await bsay('But nothing happened!');return}
    if(M.rest){if(att.hp>=att.mhp){await bsay('But it failed!');return}att.hp=att.mhp;att.status='slp';att.sleep=2;await statFx(aM,true);updBars(B.me,B.foe);await bsay(`${nm(att)} started sleeping!`);await bsay(`${nm(att)} regained health!`);return}
    if(M.screen){if(att.screen){await bsay('But it failed!');return}att.screen=true;await statFx(aM,true);await bsay(`${nm(att)} is protected against special attacks!`);return}
    if(M.haze){[att,def].forEach(x=>{x.st={atk:0,def:0,spc:0,spd:0,acc:0,eva:0};x.conf=0;x.seeded=false;x.focus=false;x.screen=false;x.reflect=false;x.disabled=null});if(def.status){def.status=null;delete def.sleep;updBars(B.me,B.foe)}await statFx(aM,true);await bsay('All status changes were eliminated!');return}
    if(M.disable){if(def.disabled||!hits(att,def,M)){await bsay('But it failed!');return}const ok=def.moves.filter(x=>x.pp>0);if(!ok.length){await bsay('But it failed!');return}const pk=ok[(Math.random()*ok.length)|0];def.disabled={id:pk.id,n:1+((Math.random()*8)|0)};await projFx(aM,dM,'mind');await bsay(`${nm(def)}'s ${MOVES[pk.id].name} was disabled!`);return}
    if(M.stat&&M.stat.who==='self'){await changeStat(att,aM,M.stat.s,M.stat.n);return}
    if(!hits(att,def,M)){await bsay(`${nm(att)}'s move missed!`);return}
    if(M.status&&M.el!=='normal'&&effOf(M.el,SP[def.sp].types)===0){await bsay(`It doesn't affect ${nm(def)}…`);return}
    await projFx(aM,dM,M.el);
    if(M.stat)await changeStat(def,dM,M.stat.s,M.stat.n);else if(M.status)await inflict(def,M.status,true);return}
  if(M.boom){att.hp=0;hitFx(aM);updBars(B.me,B.foe)}
  if(!hits(att,def,M)){await bsay(`${nm(att)}'s attack missed!`);return}
  let r;
  if(M.fixed){const e=effOf(M.el,SP[def.sp].types);r={dmg:e===0?0:typeof M.fixed==='number'?M.fixed:M.fixed==='level'?att.lv:Math.max(1,Math.floor(def.hp/2)),e:e===0?0:1,crit:false}}
  else r=calcDamage(att,def,M);
  if(r.e===0){await bsay(`It doesn't affect ${nm(def)}…`);return}
  if(M.el==='normal'||M.el==='typeless'||M.el==='sky')await lunge(aM,dM);else await projFx(aM,dM,M.el);
  let nh=1;if(M.hits===2)nh=2;else if(M.hits==='2-5'){const q=Math.random();nh=q<.375?2:q<.75?3:q<.875?4:5}
  let hitN=0;for(let i=0;i<nh&&def.hp>0;i++){if(i>0&&M.el!=='normal'&&M.el!=='typeless'&&M.el!=='sky')await projFx(aM,dM,M.el);else if(i>0)await lunge(aM,dM);
    {const h0=def.hp;def.hp=Math.max(0,def.hp-r.dmg);if(def.bide)def.bide.acc+=h0-def.hp}hitN++;hitFx(dM);updBars(B.me,B.foe);await wait(380);if(M.hits&&M.chance&&def.hp>0&&Math.random()<M.chance.p)await inflict(def,M.chance.st,false)}
  if(nh>1)await bsay(`Hit ${hitN} time${hitN>1?'s':''}!`);
  if(r.crit)await bsay('A critical hit!');if(r.e>1)await bsay("It's super effective!");if(r.e<1)await bsay("It's not very effective…");
  if(M.el==='fire'&&def.status==='frz'&&def.hp>0){def.status=null;updBars(B.me,B.foe);await bsay(`${nm(def)} thawed out!`)}
  if(def.rageOn&&def.hp>0&&def.st.atk<6){def.st.atk++;await bsay(`${nm(def)}'s rage is building!`)}
  if(M.drain==='dream'){const h=Math.max(1,Math.floor(r.dmg/2));att.hp=Math.min(att.mhp,att.hp+h);updBars(B.me,B.foe);await bsay(`${nm(def)}'s dream was eaten!`)}
  if(M.drain==='half'){const dealt=r.dmg*hitN,h=Math.max(1,Math.floor(dealt/2));att.hp=Math.min(att.mhp,att.hp+h);updBars(B.me,B.foe);await bsay(`Sucked health from ${nm(def)}!`)}
  if(M.recharge&&def.hp>0)att.recharge=true;
  if(M.recoil){const h=Math.max(1,Math.floor(r.dmg/(M.recoil===4?4:2)));att.hp=Math.max(0,att.hp-h);updBars(B.me,B.foe);await bsay(`${nm(att)} is hit with recoil!`)}
  if(M.trap&&def.hp>0){att.trapping={n:1+((Math.random()*4)|0),dmg:r.dmg,mid};def.trappedBy=true}
  if(!M.hits&&M.chance&&def.hp>0&&Math.random()<M.chance.p&&!(M.chance.st==='flinch'&&!first))await inflict(def,M.chance.st,false);
  await thrashTick()}
async function endOfTurn(m,o,mM,oM){if(m.hp<=0)return;
  if(m.status==='brn'||m.status==='psn'){const d=Math.max(1,Math.floor(m.mhp/16));m.hp=Math.max(0,m.hp-d);hitFx(mM);updBars(B.me,B.foe);await bsay(`${nm(m)} is hurt by its ${m.status==='brn'?'burn':'poison'}!`)}
  if(m.seeded&&m.hp>0&&o.hp>0){const d=Math.max(1,Math.floor(m.mhp/16));m.hp=Math.max(0,m.hp-d);o.hp=Math.min(o.mhp,o.hp+d);hitFx(mM);updBars(B.me,B.foe);await bsay(`The seed drains ${nm(m)}'s health!`)}}
function aiMove(foe){if(foe.rageOn)return foe.rageMove||'furypeck';const ok=foe.moves.filter(x=>x.pp>0&&!(foe.disabled&&foe.disabled.id===x.id));if(!ok.length)return 'struggle';return ok[(Math.random()*ok.length)|0].id}
async function learnMoves(m,mM){for(const [l,id] of SP[m.sp].learn){if(l!==m.lv||m.moves.some(x=>x.id===id))continue;const mv=MOVES[id];
  if(m.moves.length<4){m.moves.push({id,pp:mv.pp});await bsay(`${SP[m.sp].name} learned ${mv.name}!`);continue}
  const c=await ask('',`${SP[m.sp].name} wants to learn ${mv.name}, but it already knows 4 moves. Forget one to make room?`,[...m.moves.map(x=>({t:MOVES[x.id].name,sub:EL[MOVES[x.id].el]?EL[MOVES[x.id].el][0]:''})),{t:`Don't learn ${mv.name}`}]);
  if(c<4){const old=MOVES[m.moves[c].id].name;m.moves[c]={id,pp:mv.pp};await bsay(`1, 2 and… poof! ${SP[m.sp].name} forgot ${old} and learned ${mv.name}!`)}
  else await bsay(`${SP[m.sp].name} did not learn ${mv.name}.`)}}
let B=null;
const BKEYS=['reflect','disabled','screen','recharge','bide','under','st','label','seeded','conf','flinch','trapping','trappedBy','charging','rageOn','rageMove','thrashN','thrashMove','focus','last','wild'];
const freshB=m=>{m.reflect=false;m.disabled=null;m.screen=false;m.recharge=false;m.bide=null;m.under=false;m.st={atk:0,def:0,spc:0,spd:0,acc:0,eva:0};m.seeded=false;m.conf=0;m.flinch=false;m.trapping=null;m.trappedBy=false;m.charging=null;m.rageOn=false;m.focus=false;m.last=null};
const cleanB=m=>{BKEYS.forEach(k=>delete m[k]);if(m.status!=='slp')delete m.sleep};
// Gen 1 catch formula (plain orb = Poké Ball, ball factor 12)
function tryCatch(foe){const rate=SP[foe.sp].catch||255,R1=(Math.random()*256)|0,stB=foe.status==='slp'?25:foe.status?12:0;
  const F=Math.min(255,Math.floor(foe.mhp*255/12/Math.max(1,Math.floor(foe.hp/4))));
  const W=Math.floor(rate*100/255)*F/255+(foe.status==='slp'?10:foe.status?5:0),shakes=W<10?0:W<30?1:W<70?2:3;
  if(R1<stB)return{ok:true};if(R1-stB>rate)return{ok:false,shakes};return Math.random()*256<=F?{ok:true}:{ok:false,shakes}}
async function throwOrb(foeM,res){typeof sfx==='function'&&sfx('throw');const o=makeOrbMesh(null,0.12);scene.add(o);const a=hero.position.clone().setY(1.3),b=foeM.position.clone().setY(0.6);
  await tween(0.6,k=>{o.position.lerpVectors(a,b,k);o.position.y+=Math.sin(k*Math.PI)*1.2;o.rotation.x=k*12});
  const s0=foeM.scale.x;await tween(0.3,k=>foeM.scale.setScalar(s0*(1-k)));foeM.visible=false;
  await tween(0.3,k=>o.position.y=0.6-k*0.48);
  const n=res.ok?3:res.shakes;for(let i=0;i<n;i++){await wait(250);typeof sfx==='function'&&sfx('shake');await tween(0.35,k=>o.rotation.z=Math.sin(k*Math.PI*2)*0.5)}
  await wait(250);
  if(res.ok){await statFx(o,true)}else{scene.remove(o);foeM.visible=true;await tween(0.3,k=>foeM.scale.setScalar(s0*k))}
  return o}
async function evolveScene(m,toSp){const from=m.sp,to=toSp||SP[from].evo.to,c=new THREE.Vector3(AR.cx,0,AR.cz+0.4);
  const a=makeFamiliar(from),b=makeFamiliar(to);[a,b].forEach(o=>{o.position.copy(c);o.scale.setScalar(1.5);o.rotation.y=0.3;scene.add(o)});b.visible=false;
  await bsay(`What? ${SP[from].name} is evolving!`);
  await tween(3.0,k=>{const f=Math.floor(k*k*26);a.visible=f%2===0;b.visible=!a.visible;const s=1.5+Math.sin(k*40)*0.05;a.scale.setScalar(s);b.scale.setScalar(s)});
  a.visible=false;b.visible=true;await statFx(b,true);
  const old=m.mhp;m.sp=to;calcMon(m);m.hp=Math.min(m.mhp,m.hp+m.mhp-old);delete m.evoPending;
  if(!S.seen.includes(to))S.seen.push(to);if(!S.caught.includes(to))S.caught.push(to);
  await bsay(`${SP[from].name} evolved into ${SP[to].name}!`);await learnMoves(m);scene.remove(a);scene.remove(b);refreshHeroOrbs()}
async function battle(o){const snap={where,x:hero.position.x,z:hero.position.z,ry:hero.rotation.y,cut,cw:{room:corwin.room,x:corwin.p.position.x,z:corwin.p.position.z}};HOP=null;
  try{return await battleInner(o)}catch(e){console.error(e);recoverFrom(e,snap);return 'run'}}
function recoverFrom(e,snap){showToast('Oops, something went wrong. Recovered!');console.error('recovered',e);
  inBattle=false;cut=snap?snap.cut:0;dState=null;dlg.style.display='none';batUI.style.display='none';uiShow(true);closeCard();fadeEl.style.opacity=0;fadeEl.style.background='';
  scene.children.filter(o=>o.userData&&o.userData.b&&Math.abs(o.position.x-AR.cx)<14).forEach(o=>scene.remove(o));
  if(snap){where=snap.where;setWorldQuiet(where);hero.position.set(snap.x,0,snap.z);hero.rotation.y=snap.ry;if(corwin.room==='bat'){corwin.hold=false;moveNPC(corwin,snap.cw.room,snap.cw.x,snap.cw.z)}}
  npcs.forEach(n=>{if(n.room==='bat'&&n.home){n.hold=false;moveNPC(n,n.home.room,n.home.x,n.home.z,n.home.ry)}});
  FTRAINERS.forEach(t=>{if(t.npc.room==='bat'){const q=tp(t.map||'forest',t.tx,t.ty);moveNPC(t.npc,'out',q.x,q.z)}});hero.visible=true;camera.position.copy(hero.position).add(camOff())}
async function battleInner(opts){const rival=opts.rival;let tr=opts.trainer||null;
  if(rival&&!tr)tr={name:'Corwin',npc:corwin,party:[opts.foe],base:35,isRival:true,win:"What?! But I picked the strong one! …Fine. I'll get stronger, you'll see.",lose:'Ha! Yes! Am I amazing or what?'};
  const foes=tr?tr.party:[opts.foe];let fi=0,foe=foes[0];
  inBattle=true;cut++;const party=S.party;
  const prep=f=>{freshB(f);f.label=tr?`${tr.name}'s ${SP[f.sp].name}`:`The wild ${SP[f.sp].name}`;f.wild=!tr;f.wasSeen=S.seen.includes(f.sp);if(!S.seen.includes(f.sp))S.seen.push(f.sp)};prep(foe);
  B={foe,foes,wild:!tr,me:null,myM:null};
  const back={where,x:hero.position.x,z:hero.position.z,ry:hero.rotation.y};
  if(typeof battleWipe==='function')await battleWipe(!!tr);else await fadeTo(1,'#fff');
  where='bat';scene.background.set(0xbfe3f0);scene.fog.color.set(0xbfe3f0);scene.fog.near=30;scene.fog.far=80;
  if(follower)follower.visible=false;
  const MYP=new THREE.Vector3(AR.cx-1.7,0,AR.cz+1.3),FOP=new THREE.Vector3(AR.cx+1.7,0,AR.cz-0.6);
  let foeM=null;const placeFoe=()=>{if(foeM)scene.remove(foeM);foeM=makeFamiliar(foe.sp);foeM.scale.setScalar(1.4);scene.add(foeM);foeM.position.copy(FOP);foeM.rotation.y=Math.atan2(MYP.x-FOP.x,MYP.z-FOP.z)};placeFoe();
  hero.position.set(AR.cx-3.5,0,AR.cz-0.5);hero.rotation.y=Math.atan2(FOP.x-hero.position.x,FOP.z-hero.position.z);
  let cBack=null;if(tr&&tr.npc){const n=tr.npc;cBack={room:n.room,x:n.p.position.x,z:n.p.position.z,ry:n.p.rotation.y,hid:n.hidden};n.hold=true;setHidden(n,false);moveNPC(n,'bat',AR.cx+3.1,AR.cz-2.0,foeM.rotation.y);if(rivalFam)rivalFam.visible=false}
  uiShow(false);battleCam(0);byId('myBox').style.visibility='hidden';batUI.style.display='block';updBars({sp:foe.sp,lv:1,hp:1,mhp:1,exp:0,status:null},foe);
  await fadeTo(0);
  if(tr){await bsay(`${tr.name} wants to battle!`);await say(tr.name,`Go, ${SP[foe.sp].name}!`,95)}else await bsay(`A wild ${SP[foe.sp].name} appeared!`);
  let parts=new Set();
  const pickMon=async(text,cancel,allowActive)=>{const opts2=party.map(m=>({t:`${SP[m.sp].name} · Lv ${m.lv}`,sub:`HP ${m.hp}/${m.mhp}${m.status?' · '+STTAG[m.status][0]:''}${m===B.me?' · in battle':''}`,dis:m.hp<=0||(!allowActive&&m===B.me)}));
    if(cancel)opts2.push({t:'Back'});const i=await ask('',text,opts2);return i<party.length?party[i]:null};
  async function sendOut(m){freshB(m);m.label=SP[m.sp].name;B.me=m;parts.add(m);if(B.myM)scene.remove(B.myM);
    const mm=makeFamiliar(m.sp);mm.position.copy(MYP);mm.rotation.y=Math.atan2(FOP.x-MYP.x,FOP.z-MYP.z);mm.scale.setScalar(0.01);scene.add(mm);B.myM=mm;
    byId('myBox').style.visibility='';updBars(m,foe);await bsay(`Go, ${m.label}!`);await tween(0.35,k=>mm.scale.setScalar(1.4*k))}
  const alive=()=>party.filter(m=>m.hp>0);
  async function award(f){const ps=[...parts].filter(m=>m.hp>0),gain=Math.floor(SP[f.sp].bexp*f.lv/7*(tr?1.5:1)/Math.max(1,ps.length));
    for(const m of ps){m.exp+=gain;updBars(B.me,foe);await bsay(`${SP[m.sp].name} gained ${gain} EXP!`);
      while(m.lv<100&&m.exp>=expAt(m.sp,m.lv+1)){const old=m.mhp;m.lv++;typeof jingle==='function'&&jingle('levelup');calcMon(m);m.hp=Math.min(m.mhp,m.hp+m.mhp-old);updBars(B.me,foe);if(m===B.me)await statFx(B.myM,true);await bsay(`${SP[m.sp].name} grew to level ${m.lv}!`);await learnMoves(m);
        if(SP[m.sp].evo&&m.lv>=SP[m.sp].evo.lv)m.evoPending=true}}}
  await sendOut(alive().length>1?await pickMon('Which familiar will you send out?',false):alive()[0]);
  let result=null,runs=0,caught=null;
  const checkFaints=async()=>{
    if(foe.hp<=0&&!result){B.me.trapping=null;await faintFx(foeM);await bsay(`${foe.label} fainted!`);await award(foe);
      if(tr&&fi<foes.length-1&&typeof OPT!=='undefined'&&OPT.style==='shift'&&alive().length>1){
        const nx=foes[fi+1];if(await ask('',`${tr.name} is about to send out ${SP[nx.sp].name}. Will Ika change familiars?`,['Yes','No'])===0){const m=await pickMon('Switch to which familiar?',true);if(m&&m!==B.me){await bsay(`${B.me.label}, come back!`);const om=B.myM;await tween(0.3,k=>om.scale.setScalar(1.4*(1-k)));cleanB(B.me);await sendOut(m)}}}
      if(tr&&fi<foes.length-1){fi++;foe=foes[fi];prep(foe);B.foe=foe;B.me.trappedBy=false;placeFoe();foeM.scale.setScalar(0.01);await say(tr.name,`Go, ${SP[foe.sp].name}!`,95);await bsay(`${tr.name} sent out ${SP[foe.sp].name}!`);await tween(0.35,k=>foeM.scale.setScalar(1.4*k));updBars(B.me,foe);parts=new Set([B.me]);return 'swapped'}
      result='win';typeof playSong==='function'&&playSong('victory');return}
    if(B.me.hp<=0){foe.trapping=null;foe.trappedBy=false;await faintFx(B.myM);await bsay(`${B.me.label} fainted!`);
      if(alive().length){await sendOut(await pickMon('Send out which familiar?',false));return 'swapped'}result='lose'}};
  while(!result){
    const me=B.me;let a=null;
    const forced=me.bide||me.charging||me.rageOn||me.trapping||me.thrashN>0;
    if(forced)a={type:'move',mv:me.bide?'bide':me.charging||(me.thrashN>0?me.thrashMove:me.rageOn?me.rageMove:(me.trapping.mid||'firewheel'))};
    while(!a){const c=await ask('',`What will ${me.label} do?`,['Fight','Team','Items','Run']);
      if(c===0){if(me.moves.every(x=>x.pp<=0)){await bsay(`${me.label} has no moves left!`);a={type:'move',mv:'struggle'};break}
        const k=await ask('','Choose a move:',[...me.moves.map(x=>{const M=MOVES[x.id];return{t:M.name,sub:`${EL[M.el]?EL[M.el][0]:''} · PP ${x.pp}/${M.pp}`,col:EL[M.el]?EL[M.el][1]:null,dis:x.pp<=0}}),{t:'Back'}]);
        if(k<me.moves.length)a={type:'move',mv:me.moves[k].id}}
      else if(c===1){if(alive().length<2){await bsay('There is no one else who can fight!');continue}const m=await pickMon('Switch to which familiar?',true);if(m)a={type:'switch',m}}
      else if(c===2){const keys=Object.keys(ITEMS).filter(k=>S.items[k]>0&&ITEMS[k].use!==false&&!ITEMS[k].stone&&!ITEMS[k].tm&&!ITEMS[k].escape&&!ITEMS[k].candy);const k=await ask('','Items:',[{t:'Spirit Orb',sub:`x${S.orbs}`,dis:!S.orbs},...keys.map(id=>({t:ITEMS[id].name,sub:`x${S.items[id]}`})),{t:'Back'}]);
        if(k>0&&k<=keys.length){const id=keys[k-1];const m=await pickMon(`Use the ${ITEMS[id].name} on which familiar?`,true,true);if(m){const why=itemBlock(id,m);if(why)await bsay(why);else a={type:'item',id,m}}}
        if(k===0){if(tr){await say(tr.name,"Hey! You can't take my familiar!");await bsay("Another keeper's familiar can't be befriended.")}else a={type:'orb'}}}
      else{if(tr)await bsay("You can't run from a keeper's challenge!");else a={type:'run'}}}
    if(a.type==='run'){runs++;const F=Math.floor(me.spd*32/Math.max(1,Math.floor(foe.spd/4)%256))+30*runs;
      if(F>255||Math.random()*256<F){typeof sfx==='function'&&sfx('run');await bsay('Got away safely!');result='run';break}await bsay("Couldn't get away!")}
    if(a.type==='switch'){await bsay(`${me.label}, come back!`);const om=B.myM;await tween(0.3,k=>om.scale.setScalar(1.4*(1-k)));foe.trapping=null;cleanB(me);await sendOut(a.m)}
    if(a.type==='item'){if(a.m===B.me)await statFx(B.myM,true);await bsay(applyItem(a.id,a.m));updBars(B.me,foe)}
    if(a.type==='orb'){S.orbs--;refreshHeroOrbs();await bsay('Ika threw a Spirit Orb!');const r=tryCatch(foe);const o=await throwOrb(foeM,r);
      if(r.ok){typeof jingle==='function'&&jingle('catch');typeof playSong==='function'&&playSong('victory');await bsay(`Gotcha! ${SP[foe.sp].name} was befriended!`);scene.remove(o);caught=foe;result='caught';break}
      await bsay(['Oh no! It broke free!','Aww! It appeared to be caught!','Argh! So close!','Shoot! It was so close too!'][Math.min(3,r.shakes)])}
    const fmv=foe.bide?'bide':foe.charging||(foe.trapping?(foe.trapping.mid||'firewheel'):foe.thrashN>0?foe.thrashMove:aiMove(foe));
    let order=['foe'];
    if(a.type==='move'){const pm=(MOVES[a.mv].prio||0)-(MOVES[fmv].prio||0),sm=effStat(B.me,'spd'),sf=effStat(foe,'spd');
      order=(pm>0||(pm===0&&(sm>sf||(sm===sf&&Math.random()<0.5))))?['me','foe']:['foe','me']}
    let swapped=false;
    for(let i=0;i<order.length&&!result&&!swapped;i++){const who=order[i];
      const r=who==='me'?await act(B.me,foe,B.myM,foeM,a.mv,i===0):await act(foe,B.me,foeM,B.myM,fmv,i===0);
      if(r==='end'){result='run';break}
      if(await checkFaints()==='swapped')swapped=true}
    if(!result&&!swapped){for(const m of [B.me,foe]){await endOfTurn(m,m===foe?B.me:foe,m===foe?foeM:B.myM,m===foe?B.myM:foeM);if(await checkFaints()==='swapped')break;if(result)break}}}
  if(result==='win'&&tr){if(tr.win)await say(tr.name,tr.win);const prize=(tr.base||10)*foes[foes.length-1].lv;S.money+=prize;await bsay(`Ika got ${prize} coins for winning!`)}
  if(result==='lose'&&tr&&tr.lose)await say(tr.name,tr.lose);
  if(caught){if(!S.caught.includes(caught.sp))S.caught.push(caught.sp);cleanB(caught);caught.dv=caught.dv||[8,8,8,8,8];if(party.length<6){party.push(caught);await bsay(`${SP[caught.sp].name} joined your team!`)}
    else{S.box.push(caught);await bsay(`Your team is full, so ${SP[caught.sp].name} was sent to the Sanctum vault.`)}refreshHeroOrbs();refreshButtons()}
  // evolution happens after the battle, as in the first-generation games
  const evos=party.filter(m=>m.evoPending&&m.hp>0);if(evos.length){scene.remove(foeM);if(B.myM)scene.remove(B.myM);B.myM=null;foeM=null;byId('myBox').style.visibility='hidden';byId('foeBox').style.visibility='hidden';for(const m of evos)await evolveScene(m);byId('foeBox').style.visibility=''}
  party.forEach(m=>delete m.evoPending);
  await fadeTo(1,'#fff');
  if(foeM)scene.remove(foeM);if(B.myM)scene.remove(B.myM);batUI.style.display='none';uiShow(true);party.forEach(cleanB);
  if(cBack){const n=tr.npc;n.hold=false;moveNPC(n,cBack.room,cBack.x,cBack.z,cBack.ry);if(cBack.hid)setHidden(n,true);if(rivalFam)rivalFam.visible=true}
  where=back.where;setWorldQuiet(where);hero.position.set(back.x,0,back.z);hero.rotation.y=back.ry;spawnFollower();camera.position.copy(hero.position).add(camOff());
  await fadeTo(0);inBattle=false;cut--;return result}
function setWorldQuiet(w){const indoor=w!=='out',c=indoor?0x2a1d16:SKY;scene.background.set(c);scene.fog.color.set(c);scene.fog.near=indoor?20:26;scene.fog.far=indoor?45:62}
async function healFam(){typeof jingle==='function'&&jingle('heal');if(!S.party.length)return;await fadeTo(1);S.party.forEach(restoreFam);await wait(500);await fadeTo(0)}

// =====================================================================
//  Story events
// =====================================================================
async function teleport(room,x,z,ry){await fadeTo(1);where=room;setWorldQuiet(room);hero.position.set(x,0,z);hero.rotation.y=ry;placeFollower();camera.position.copy(hero.position).add(camOff());lock=null;await wait(150);await fadeTo(0)}
async function grassEvent(){hero.position.z=Math.max(hero.position.z,-17.9);HV.x=HV.z=0;
  await say('???',"Hey! Wait! Don't go into the tall grass!");
  {const p=tp('pallet',8,5);setHidden(hollinOut,false);moveNPC(hollinOut,'out',p.x,p.z,Math.PI)}await walkTo(hollinOut,hero.position.x,-12);
  await walkTo(hollinOut,hero.position.x,hero.position.z+1.4);faceHero(hollinOut);hero.rotation.y=0;
  await say('Master Hollin','Phew… just in time! Wild spirits live in that grass. Without a familiar by your side, they would lead you astray.');
  await say('Master Hollin',"You're Ika, aren't you? Come with me to the Sanctum. I have something for you.");
  await teleport('lab',LB.cx-0.3,LB.cz+0.9,Math.PI);setHidden(hollinOut,true);setHidden(LB.hollin,false);S.met=true;saveGame();
  faceHero(corwin);await say('Corwin',"Grandad! I've been waiting for ages!");
  await say('Master Hollin','Corwin? Ah, yes. I did ask you to come by today, didn\'t I?');
  await say('Master Hollin','Ika, each of these three orbs holds a young familiar. Every one of them comes from an old tale, told somewhere in the world.');
  await say('Master Hollin','Go on, look at them and choose your companion!');
  await say('Corwin','Hey! What about me, Grandad?');
  await say('Master Hollin','Patience, Corwin. You can choose after Ika.')}
async function orbChoose(sp){const s=SP[sp];
  if(!S.met){await say('','Three glowing orbs. Better not touch them without Master Hollin around.');return}
  showCard(famCardHTML({sp,moves:movesAt(sp,5).map(id=>({id,pp:MOVES[id].pp}))}));const c=await ask('',`Choose ${s.name}, the ${s.types.map(t=>EL[t][0]).join('/')} familiar?`,['Yes','No']);closeCard();if(c!==0)return;
  S.hasFam=true;const nf=mkMon(sp,5);nf.dv=[0,0,0,0,0].map(()=>(Math.random()*16)|0);calcMon(nf);nf.hp=nf.mhp;S.party=[nf];S.starter=sp;refreshHeroOrbs();const o=orbs[sp];o.g.visible=false;
  const pop=makeFamiliar(sp);pop.position.set(o.x,0.9,o.z);pop.scale.setScalar(0.01);scene.add(pop);
  await tween(0.5,k=>{pop.scale.setScalar(1.1*k);pop.position.set(o.x+(hero.position.x-o.x)*k*0.5,0.9*(1-k)+Math.sin(k*Math.PI)*0.6,o.z+(hero.position.z-o.z)*k*0.5)});pop.rotation.y=Math.PI;
  await say('',`${s.name} hopped out of the orb and looked up at Ika!`);await tween(0.4,k=>{pop.scale.setScalar(1.1*(1-k));pop.position.y=k*1.1});scene.remove(pop);if(!S.seen.includes(sp))S.seen.push(sp);if(!S.caught.includes(sp))S.caught.push(sp);
  await say('',`${s.name} went back into its orb. The orb began to circle Ika!`);refreshButtons();
  const rv=COUNTER[sp];S.rival=rv;const ro=orbs[rv];
  await walkTo(corwin,ro.x,ro.z+0.75);corwin.p.rotation.y=Math.PI;await say('Corwin','Then I\'ll take this one!');ro.g.visible=false;spawnRivalFam();
  await say('',`Corwin chose ${SP[rv].name}!`);faceHero(corwin);
  await say('Corwin',`My ${SP[rv].name} is way better than yours. Just watch!`);
  await walkTo(corwin,LB.cx+2.4,LB.cz-0.4);saveGame()}
async function rivalEvent(){hero.position.z-=0.7;
  await say('Corwin',"Wait, Ika! Let's see whose familiar is stronger. Come on, battle me!");
  await walkTo(corwin,hero.position.x+0.2,hero.position.z-1.4);faceHero(corwin);heroFace(corwin.p.position.x,corwin.p.position.z);
  const res=await battle({foe:mkMon(S.rival,5),rival:true});
  await say('Master Hollin','Well fought, both of you! Let me tend to your familiars.');await healFam();
  await say('Corwin',"I'm off to train on the Mistwood Path. See you around, Ika!");
  await walkTo(corwin,LB.mat.x,LB.mat.z,4);setHidden(corwin,true);S.battled=true;saveGame();
  await say('Master Hollin','Ika, the Mistwood Path is open to you now. It leads north to Juniper Vale. If your familiar gets tired, go home and see your mum.')}
async function blackout(){const lost=Math.floor(S.money/2);S.money-=lost;await say('',`Ika has no familiars left who can fight! Ika dropped ${lost} coins in the panic and hurried away…`);
  const HL={hall:HH,hall2:typeof HH2!=='undefined'?HH2:HH,hall3:typeof HH3!=='undefined'?HH3:HH,hall4:typeof HH4!=='undefined'?HH4:HH,hall5:typeof HH5!=='undefined'?HH5:HH}[S.lastHeal];
  if(HL){await teleport(HL.id,HL.cx,HL.cz+1.2,Math.PI);faceHero(HL.healer);await say('Healer','Oh dear, you all look exhausted. Let me take care of them.');await healFam();await say('Healer','Your familiars are fully rested. Please be careful out there!');return}
  await teleport('h1',H1.mum.p.position.x+0.2,H1.mum.p.position.z+1.4,Math.PI);
  faceHero(H1.mum);await say('Mum','Oh, Ika! You both look exhausted. Sit down for a moment.');await healFam();await say('Mum',"There, all better! Don't push yourselves so hard.")}
function portalGuard(p){if(p!==LB.mat)return true;
  if(S.met&&!S.hasFam){hero.position.z-=0.7;run(async()=>{faceHero(LB.hollin);await say('Master Hollin',"Ika, don't leave yet! Choose one of the familiars first.")});return false}
  if(S.hasFam&&!S.battled){run(rivalEvent);return false}return true}

// ---------- everything you can talk to, read and check ----------
// house signs & village
addInter('out',SIGN_TOWN.position,'Read',sayLine('','DEWBROOK — Shades of dawn on every path.'),1.7);
addInter('out',SIGN_HOME.position,'Read',sayLine('',"IKA'S HOUSE"),1.6);
addInter('out',SIGN_HOLLIN.position,'Read',sayLine('','HOLLIN HOUSE'),1.6);
addInter('out',SIGN_LAB.position,'Read',sayLine('','SPIRIT SANCTUM — Master Hollin, Keeper of Familiars'),1.6);
addInter('out',SIGN_ROUTE.position,'Read',sayLine('','MISTWOOD PATH — Dewbrook to the south, Juniper Vale to the north.'),1.7);
talk(palletGirl,sayLine('Girl','My familiar is still tiny, but one day it\'s going to look after me!'));
talk(palletMan,sayLine('Man','Isn\'t magic wonderful? The Sanctum vault can keep your familiars safe, and you can call them from anywhere in the valley!'),1.8);
talk(routeKid,sayLine('Boy','See those ledges along the path? You can hop down them. It\'s a quick way back to Dewbrook!'));
// your room
addInter('h2',P(H2.cx-0.8,H2.cz-H2.d/2+0.4),'Check',async()=>{if(!S.journalTonic){S.journalTonic=true;S.items.tonic++;await say('','Ika opened the Keeper Journal on the desk. A Healing Tonic was stored in its item pocket…');await say('','Ika took the Healing Tonic!')}
  else await say('','The Keeper Journal. Day 1: today is the big day!')});
addInter('h2',P(H2.cx+1.4,H2.cz-H2.d/2+0.35),'Check',sayLine('',"It's FAMILIAR QUEST on the console. Hmm… maybe later. The real thing is waiting!"),1.6);
addInter('h2',P(H2.cx-3.25,H2.cz-H2.d/2+1.4),'Check',sayLine('','Your bed. Still warm, but there\'s no time for a nap!'),1.7);
addInter('h2',P(H2.cx-4.2,H2.cz+2.0),'Read',sayLine('','Spell Primers, volumes one to three. A note inside says: "Every keeper starts with a single friend."'),1.4);
// downstairs
talk(H1.mum,async()=>{
  if(!S.met)await say('Mum','Good morning, Ika! Master Hollin stopped by earlier. He said today is your big day, so don\'t keep him waiting!');
  else if(!S.hasFam)await say('Mum','Did you find Master Hollin? Off you go!');
  else{await say('Mum',S.party.length>1?'Look at your little team! They\'re all adorable.':`So this is your familiar? ${SP[S.party[0].sp].name}! Oh, it's adorable.`);
    if(S.party.some(f=>f.hp<f.mhp||f.status||f.moves.some(x=>x.pp<MOVES[x.id].pp))){await say('Mum','You both look tired. Sit down and rest for a moment.');await healFam();await say('Mum','There, you both look much better!')}
    else await say('Mum','Take care out there, and come home whenever you need a rest.')}});
addInter('h1',P(H1.cx+1.5,H1.cz-H1.d/2+0.35),'Check',sayLine('','A show about a young keeper and her owl crossing the northern hills. Ika feels like going on a journey too!'),1.7);
addInter('h1',P(H1.cx-4.95,H1.cz-H1.d/2+0.4),'Check',sayLine('','Milk, cheese, and a jar labelled "DO NOT OPEN: MANDRAKE".'),1.4);
addInter('h1',P(H1.cx-2.3,H1.cz-H1.d/2+0.36),'Check',sayLine('','A pot of soup is simmering. It smells like home.'),1.3);
addInter('h1',P(H1.cx-0.6,H1.cz-H1.d/2),'Check',sayLine('','Twenty past eight. Plenty of time for an adventure.'),1.4);
// Hollin house
talk(R1.maren,async()=>{
  if(!S.hasFam)await say('Maren','Hi Ika! Corwin ran off to the Sanctum this morning. Grandad promised him something and he won\'t stop talking about it.');
  else if(!S.codex)await say('Maren','Corwin is out with his new familiar. Grandad\'s got you running errands too, hasn\'t he?');
  else if(!S.map){await say('Maren','Grandad gave you a Grimoire? Then you\'ll be travelling far. Here, take this map, you\'ll need it!');S.map=true;refreshButtons();
    await say('','Ika received a Map of the Valley!');await say('Maren',isDeskS?'Press M or tap the Map button to look at it.':'Tap the Map button to look at it.')}
  else await say('Maren','Corwin is a terrible loser. Be nice to him, okay?')});
addInter('r1',P(R1.cx-3.8,R1.cz-R1.d/2+0.3),'Read',sayLine('','A Bestiary of Old Tales. Kitsune, kelpies, domovoi, will-o\'-the-wisps… so many stories.'),1.3);
addInter('r1',P(R1.cx-2.1,R1.cz-R1.d/2+0.3),'Read',sayLine('','Cookbooks. One is called "Soups for Sleepy Spirits".'),1.3);
addInter('r1',P(R1.cx+3.0,R1.cz-R1.d/2),'Check',sayLine('','A map of the valley: Dewbrook, Juniper Vale and Bluestone Crag.'),1.7);
// Sanctum
talk(LB.hollin,async()=>{if(S.parcel&&!S.delivered){await deliverParcel();return}if(!S.hasFam)await say('Master Hollin','Go on, Ika. Choose one of the three orbs on the table!');
  else if(!S.battled)await say('Master Hollin',`A fine choice. ${SP[S.party[0].sp].name} already seems to trust you.`);
  else if(!S.delivered)await say('Master Hollin',S.parcel?'Is that a parcel for me?':'Off you go, Ika. The Mistwood Path leads north to Juniper Vale.');
  else await say('Master Hollin',`Fill that Grimoire with every familiar you can find, Ika! So far you have seen ${S.seen.length} and befriended ${S.caught.length}.`)},1.9);
talk(corwin,async()=>{if(!S.met)await say('Corwin',"Yo, Ika! Grandad's out. He promised me a familiar today!");
  else if(!S.hasFam)await say('Corwin','Hurry up and pick, Ika! I want mine!');
  else await say('Corwin',`My ${SP[S.rival].name} is way better than yours. Just watch!`)});
LB.girl=addNPC('lab',LB.cx-5.0,LB.cz+3.4,0.4,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});addOutlines(LB.girl.p);
talk(LB.girl,sayLine('Girl','Master Hollin is the leading expert on familiars. Keepers from all over the land come to ask him questions!'));
const codexBooks=[0,1].map(i=>{const b=bx(0.32,0.08,0.42,0xd0583f,LB.cx-2.95+i*0.45,0.84,LB.cz+2.1,scene,0.1);addOutlines(b);return b});
talk(LB.aide1,sayLine('Aide Brenna','Every familiar is tied to a story people once told. Some of those stories are thousands of years old!'));
talk(LB.aide2,sayLine('Aide Tamsin','Elements work in a circle: fire burns grass, water puts out fire, and grass drinks up water. Sky beats grass, storm beats water and sky, and plain moves pass right through spirits!'));
ORB_SP.forEach(sp=>addInter('lab',P(orbs[sp].x,orbs[sp].z),'Check',()=>orbChoose(sp),1.35,()=>orbs[sp].g.visible));
[-4.8,-3.1,3.1,4.8].forEach(x=>addInter('lab',P(LB.cx+x,LB.cz-LB.d/2+0.3),'Read',sayLine('','Field notes on familiars, sorted by the lands their tales come from.'),1.3));
addInter('lab',P(LB.cx-5.3,LB.cz-1.2),'Check',sayLine('','An aura meter. Its lights blink in a slow, calm rhythm.'),1.4);
addInter('lab',P(LB.cx+5.0,LB.cz+1.2),'Check',sayLine('','SPIRITS: 3. AURA: CALM. A sticky note says: "Feed the orbs. Do NOT feed Corwin."'),1.5);

// =====================================================================
//  Items, shop, healing hall, vault, codex, parcel errand (Gen 1 timings)
// =====================================================================
const ITEMS={tonic:{name:'Healing Tonic',price:300,heal:20},antidote:{name:'Antidote',price:100,cure:'psn'},stunsalve:{name:'Stun Salve',price:200,cure:'par'},burnsalve:{name:'Burn Salve',price:250,cure:'brn'}};
function itemBlock(id,m){const I=ITEMS[id];if(I.candy)return m.lv>=100?"It won't have any effect.":null;if(I.stone)return SP[m.sp].stone&&SP[m.sp].stone.item===id?null:"It won't have any effect.";if(m.hp<=0)return "It won't have any effect on a fainted familiar.";
  if(I.heal&&m.hp>=m.mhp)return `${SP[m.sp].name} is already at full health.`;if(I.cure&&m.status!==I.cure)return "It won't have any effect.";return null}
function applyItem(id,m){const I=ITEMS[id];S.items[id]--;if(I.heal){const h=Math.min(I.heal,m.mhp-m.hp);m.hp+=h;return `${SP[m.sp].name} recovered ${h} HP!`}
  m.status=null;delete m.sleep;return `${SP[m.sp].name} was cured!`}
async function useItemOutside(pre){let id=pre;if(!id){const keys=Object.keys(ITEMS).filter(k=>S.items[k]>0&&ITEMS[k].use!==false);if(!keys.length){await say('','You have no items to use.');return}
  const k=await ask('','Use which item?',[...keys.map(id=>({t:ITEMS[id].name,sub:`x${S.items[id]}`})),{t:'Back'}]);if(k>=keys.length)return;id=keys[k]}
  if(ITEMS[id].escape){await escapeCord();return}
  const i=await ask('',`Use the ${ITEMS[id].name} on which familiar?`,[...S.party.map(m=>({t:`${SP[m.sp].name} · Lv ${m.lv}`,sub:`HP ${m.hp}/${m.mhp}${m.status?' · '+STTAG[m.status][0]:''}`})),{t:'Back'}]);
  if(i>=S.party.length)return;const m=S.party[i];
  if(ITEMS[id].tm){await teachMove(m,id);return}const why=itemBlock(id,m);if(why){await say('',why);return}
  if(ITEMS[id].candy){await useCandy(m);return}
  if(ITEMS[id].stone){S.items[id]--;await stoneEvolve(m,SP[m.sp].stone.to);return}await say('',applyItem(id,m))}
async function stoneEvolve(m,to){const back={where,x:hero.position.x,z:hero.position.z,ry:hero.rotation.y};inBattle=true;await fadeTo(1,'#fff');
  where='bat';scene.background.set(0xbfe3f0);scene.fog.color.set(0xbfe3f0);scene.fog.near=30;scene.fog.far=80;uiShow(false);hero.position.set(AR.cx-3.5,0,AR.cz-0.5);battleCam(0);await fadeTo(0);
  try{await evolveScene(m,to)}finally{await fadeTo(1,'#fff');uiShow(true);where=back.where;setWorldQuiet(where);hero.position.set(back.x,0,back.z);hero.rotation.y=back.ry;camera.position.copy(hero.position).add(camOff());await fadeTo(0);inBattle=false;saveGame()}}
// ---------- the Codex (mirrors the Pokédex) ----------
const codexBtn=byId('codexBtn');
const CODEX_ORDER=Object.keys(SP).sort((a,b)=>SP[a].dex-SP[b].dex);
function codexHTML(){return `<h2>Familiar Codex</h2><p class="meta">Seen: ${S.seen.length} · Befriended: ${S.caught.length}</p>${CODEX_ORDER.map((sp,i)=>{const seen=S.seen.includes(sp),got=S.caught.includes(sp);
  return `<div class="tm"><div class="row"><b>${String(SP[sp].dex).padStart(3,'0')} ${seen?SP[sp].name:'?????'} ${got?tagsOf(sp):''}</b><span>${got?'◉':seen?'○':''}</span></div>${got?`<small>${SP[sp].lore}</small>`:''}</div>`}).join('')}`}
codexBtn.addEventListener('click',()=>{if(storyFrozen())return;showCard(codexHTML())});
const _rb=refreshButtons;refreshButtons=function(){_rb();codexBtn.style.display=S.codex?'':'none'};
// ---------- the parcel errand ----------
async function deliverParcel(){faceHero(LB.hollin);
  await say('Master Hollin','Ah, Ika! How is your familiar settling in? …What\'s this? A parcel for me?');S.parcel=false;
  await say('','Ika handed over the parcel.');
  await say('Master Hollin','My custom orb from the Juniper Vale shop! I ordered it ages ago. Thank you, Ika!');
  setHidden(corwin,false);moveNPC(corwin,'lab',LB.mat.x,LB.mat.z,Math.PI);await walkTo(corwin,LB.cx+1.4,hero.position.z+0.2,4);faceHero(corwin);
  await say('Corwin','Grandad! You called? What did you want?');
  await say('Master Hollin','Oh, right! I have a job for you both. On the desk there are my newest work: the Familiar Grimoire! A book that writes itself as you meet familiars.');
  await say('Master Hollin','It records every familiar you see, and everything about the ones you befriend. Take one each.');
  S.codex=true;S.delivered=true;codexBooks.forEach(b=>b.visible=false);refreshButtons();await say('','Ika received the Familiar Grimoire!');
  await say('Master Hollin','To make a complete record of every familiar in the land… that was my dream. But I\'m too old now. So I\'m asking the two of you.');
  await say('Corwin','Leave it to me, Grandad! I\'ll fill the whole thing before Ika gets past page one. And don\'t bother asking Maren for her map — I\'ll borrow mine!');
  await walkTo(corwin,LB.mat.x,LB.mat.z,4);setHidden(corwin,true);
  await say('Master Hollin','Ha! That boy. Ika, the Juniper Vale shop will sell you Spirit Orbs now. You\'ll need them to befriend wild familiars.')}
// ---------- the shop ----------
const SHOP_LIST=[['orb','Spirit Orb',200],['antidote','Antidote',100],['stunsalve','Stun Salve',200],['burnsalve','Burn Salve',250],['tonic','Healing Tonic',300]];
async function shopTalk(){faceHero(SH.clerk);
  if(!S.delivered&&!S.parcel&&S.hasFam){await say('Shopkeeper','Hey! You\'re from Dewbrook, right? Master Hollin ordered something from us.');
    await say('Shopkeeper','Could you take this to him? Thanks a lot!');S.parcel=true;await say('','Ika received Master Hollin\'s parcel!');return}
  if(S.parcel){await say('Shopkeeper','Please take that parcel to Master Hollin in Dewbrook. Say hi for me!');return}
  if(!S.hasFam){await say('Shopkeeper','Welcome! Hmm, you don\'t have a familiar yet? Come back when you do!');return}
  while(true){const c=await ask('Shopkeeper',`Welcome! What would you like? (You have ${S.money} coins)`,[...SHOP_LIST.map(([id,n,p])=>({t:n,sub:`${p} coins · have ${id==='orb'?S.orbs:S.items[id]}`})),{t:'Nothing, thanks'}]);
    if(c>=SHOP_LIST.length){await say('Shopkeeper','Thank you! Come again!');return}
    const [id,n,p]=SHOP_LIST[c];const q=[1,5,10][await ask('Shopkeeper',`${n}? How many?`,[{t:'1',sub:`${p} coins`},{t:'5',sub:`${p*5} coins`},{t:'10',sub:`${p*10} coins`}])];
    if(S.money<p*q){await say('Shopkeeper',"You don't have enough coins.");continue}if(typeof bagRoom==='function'&&!bagRoom(id)){await say('Shopkeeper',"Your bag is full! You can't carry any more kinds of items.");continue}S.money-=p*q;if(id==='orb'){S.orbs+=q;refreshHeroOrbs()}else S.items[id]+=q;
    await say('Shopkeeper',`Here you are! ${q} × ${n}. Thank you!`)}}
// ---------- healing hall + vault ----------
async function healTalk(){faceHero(HH.healer);const c=await ask('Healer','Welcome to the Healing Hall! Shall I tend to your familiars?',['Yes, please','No, thanks']);
  if(c!==0){await say('Healer','Come back any time!');return}if(!S.party.length){await say('Healer','Oh, you have no familiars with you. Come back any time!');return}
  await say('Healer','Let me take your orbs for a moment…');await healFam();S.lastHeal='hall';
  await say('Healer','Thank you for waiting! Your familiars are fully rested. Safe travels!')}
async function vaultUse(){const v=await ask('','Ika touched the vault stone. It links to the vaults in every Healing Hall.',['Familiar vault','Item storage','Done']);if(v===2)return;if(v===1){await itemStorage();return}
  while(true){const c=await ask('','What would you like to do?',['Take a familiar out','Leave a familiar here','Done']);if(c===2)return;
    if(c===0){if(!S.box.length){await say('','The vault is empty.');continue}if(S.party.length>=6){await say('','Your team is full!');continue}
      const i=await ask('','Take out which familiar?',[...S.box.map(m=>({t:`${SP[m.sp].name} · Lv ${m.lv}`})),{t:'Back'}]);if(i>=S.box.length)continue;const m=S.box.splice(i,1)[0];S.party.push(m);refreshHeroOrbs();await say('',`${SP[m.sp].name} joined your team!`)}
    else{if(S.party.length<=1){await say('','You can\'t leave your last familiar behind!');continue}
      const i=await ask('','Leave which familiar?',[...S.party.map(m=>({t:`${SP[m.sp].name} · Lv ${m.lv}`})),{t:'Back'}]);if(i>=S.party.length)continue;const m=S.party.splice(i,1)[0];S.box.push(m);refreshHeroOrbs();await say('',`${SP[m.sp].name} went into the vault.`)}}}
// ---------- the old man on the north road ----------
function setOldMan(up){const a=tp('viridian',17,5),b=tp('viridian',18,9);if(up){oldMan.hold=false;oldMan.p.rotation.set(0,Math.PI/2,0);oldMan.p.position.set(a.x,0,a.z);oldMan.ry0=Math.PI/2;oldMan.c.room='out';oldMan.c.x=a.x;oldMan.c.z=a.z;roadBlock.room='none'}
  else{oldMan.hold=true;oldMan.p.rotation.set(0,0,Math.PI/2);oldMan.p.position.set(b.x,0.42,b.z);oldMan.c.room='none';roadBlock.room='out'}}
async function oldManTalk(){if(!S.oldManUp){
  if(!S.codex){await say('Old man','Zzz… Mmph. This is MY road… nobody passes… until I\'ve had my morning tea… zzz…');return}
  await say('Old man','Hm? Ahh, I\'ve had my tea now, I feel much better! You there, is that a Familiar Grimoire?');S.oldManUp=true;await fadeTo(1);setOldMan(true);await wait(200);await fadeTo(0);faceHero(oldMan)}
  await say('Old man','Let me tell you how to befriend a wild familiar. First, wear it down in battle, but don\'t knock it out!');
  await say('Old man','Then throw an empty Spirit Orb. A sleeping familiar is easiest to befriend; poisoned, burned or paralysed ones are easier too.');
  await say('Old man','And when it\'s in your orb, it will circle you like an old friend. Ha! Off you go.')}
// ---------- interactions in Juniper Vale ----------
addInter('out',SIGN_VALE.position,'Read',sayLine('','JUNIPER VALE — Evergreen, ever kind.'),1.7);
addInter('out',SIGN_GUILD.position,'Read',sayLine('','JUNIPER VALE KEEPER GUILD — Leader: away on a journey.'),1.7);
addInter('out',SIGN_TIPS1.position,'Read',sayLine('','KEEPER TIPS — The Grimoire fills in every familiar you meet. Befriend one to learn all about it!'),1.6);
addInter('out',SIGN_TIPS2.position,'Read',sayLine('','KEEPER TIPS — Spirit Orbs work best on weakened or sleeping familiars.'),1.6);
addInter('out',P(GD.x,GD.z),'Check',sayLine('','The Guild\'s doors are locked tight…'),1.2);
talk(valeKid2,sayLine('Boy','Familiars from far-off lands come from old stories nobody here has heard. I want to meet them all!'));
talk(valeWalker,sayLine('Man','This Guild is always closed. I wonder who the leader even is?'));
talk(valeFisher,async()=>{await say('Fisher','Yaawn! I must have dozed off in the sun… I dreamt a Wisplet was eating my dreams.');await say('Fisher','Hm? You\'re a keeper too? The best spots for wild familiars are always in the tall grass.')});
talk(HH.keeper,sayLine('Keeper','If all your familiars faint, you\'ll wake up at the last Healing Hall you visited.'));
talk(HH.courier,sayLine('Courier','The courier desk is closed for now. One day keepers will trade familiars across the whole valley!'));
talk(SH.kid,sayLine('Boy','No! Healing Tonics are all sold out! …Oh wait, they restocked.'));
talk(SH.shopper,sayLine('Keeper','Spirit Orbs! Don\'t leave home without them.'));
talk(SC.student,sayLine('Student','Whew! I\'m trying to memorise all my notes on familiars.'));
talk(SC.teacher,sayLine('Teacher','Good morning! Feel free to read the board — a keeper should know how to cure every ailment.'),1.8);
addInter('sc',P(SC.board.x,SC.board.z),'Read',sayLine('','The board lists status ailments: Sleep, Poison, Burn and Paralysis. Each one has a salve that cures it.'),1.8);
addInter('sc',P(SC.notebook.x,SC.notebook.z),'Read',sayLine('','A notebook: "Weaken a familiar before throwing an orb. Sleeping familiars are the easiest to befriend!"'),1.3);
talk(NH.dad,sayLine('Dad','Coming up with names for familiars is fun, but hard. Ours is called Pip!'));
talk(NH.girl,sayLine('Girl','Pip is so cute! It sings every morning!'));
addInter('nh',P(NH.note.x,NH.note.z),'Read',sayLine('','A note on the wall: "PIP — feed twice a day."'),1.6);
talk(oldMan,oldManTalk,2.0);
talk(grandkid,async()=>{if(!S.oldManUp)await say('Girl','I\'m so sorry! Grandpa won\'t move until he\'s had his tea. He\'s grumpy in the mornings.');else await say('Girl','Grandpa\'s much nicer after his tea!')});
talk(valeKid,sayLine('Boy','Is that a ring of orbs spinning around you? So cool! You must be a keeper!'));
talk(valeWalker,sayLine('Woman','The Guild leader left on a long journey. Nobody knows when they\'ll be back.'));
talk(routeClerk,async()=>{if(!S.sample){await say('Shop helper','Hi there! I work at the shop in Juniper Vale. Here, have a free sample!');S.items.tonic++;S.sample=true;await say('','Ika received a Healing Tonic!');await say('Shop helper','Come and see us in Juniper Vale, just north of here!')}
  else await say('Shop helper','We also sell Spirit Orbs for befriending wild familiars. Come see us!')});
talk(HH.healer,healTalk,2.4);
talk(HH.visitor,sayLine('Traveller','Healing here is free! Keepers come from all over the valley.'));
addInter('hh',P(HH.vault.x,HH.vault.z),'Check',vaultUse,1.4);
talk(SH.clerk,shopTalk,2.2);
addInter('sh',P(SH.cx+0.4,SH.cz-SH.d/2+0.3),'Read',sayLine('','Shelves of orbs, salves and tonics. Everything a keeper needs.'),1.4);
// ---------- drifting pollen (outdoors) and dust (indoors) ----------
const motes=[];{const g=new THREE.Group();scene.add(g);for(let i=0;i<46;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:sparkTex,color:0xfff2c0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));g.add(sp);
  motes.push({sp,x:rr(-10,10),y:rr(0.3,3.5),z:rr(-10,8),p:rr(0,6.3),s:rr(0.05,0.11)})}motes.g=g}
function updateMotes(dt,t){const out=where==='out',show=where!=='bat',hx=hero.position.x,hz=hero.position.z;motes.g.visible=show;if(!show)return;
  motes.forEach((m,i)=>{m.x+=(Math.sin(t*0.3+m.p)*0.25+0.12)*dt;m.y+=Math.sin(t*0.7+m.p*2)*0.12*dt;m.z+=Math.cos(t*0.25+m.p)*0.2*dt;
    if(m.x>10)m.x-=20;if(m.x<-10)m.x+=20;if(m.z>8)m.z-=18;if(m.z<-10)m.z+=18;
    m.sp.position.set(hx+m.x,m.y,hz+m.z);m.sp.scale.setScalar(m.s*(out?1:0.7));m.sp.material.color.setHex(out?0xfff2c0:0xffe0b0);
    m.sp.material.opacity=(out?0.55:(i%2?0:0.35))*(0.5+0.5*Math.sin(t*1.3+m.p*3))})}
// =====================================================================
//  Keeper's Way, Juniper Trail and Ashwood Forest: people, trainers, items
// =====================================================================
Object.assign(ITEMS,{hpup:{name:'Vigor Draught',use:false},moonstone:{name:'Moon Stone',stone:true},glowcharm:{name:'Glow Charm',use:false}});
const ITEMNAME=id=>id==='orb'?'Spirit Orb':ITEMS[id].name;
// "!" above a trainer who spots you
const bangTex=ctex(64,64,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.arc(32,32,28,0,7);x.fill();x.strokeStyle='#3b2a1a';x.lineWidth=4;x.stroke();x.fillStyle='#e8553e';x.font=`700 44px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('!',32,35)});
async function bang(n){typeof sfx==='function'&&sfx('bang');const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:bangTex,depthTest:false}));sp.scale.setScalar(0.7);sp.position.set(n.p.position.x,2.7,n.p.position.z);scene.add(sp);
  await tween(0.25,k=>sp.position.y=2.4+k*0.3);await wait(550);scene.remove(sp)}
const TR_TEXT={bug1:["Hey, you've got familiars! Let's see who's stronger!","No way! My bugs!","Bug familiars grow up fast. You'll see!"],
  bug2:["I've got a whole bag of bugs! Let's battle!","Aww, you squashed my plans!","I need to catch stronger bugs…"],
  bug3:["I've been training in these woods all day. Ready?","You're tough! Way tougher than the trees!","Stay out of the grass if you don't want to battle!"]};
function trainerSees(t){if(S.beat[t.id]||where!=='out')return false;const n=t.npc,dx=hero.position.x-n.p.position.x,dz=hero.position.z-n.p.position.z,R=4*T+0.3;
  if(t.dir==='left')return Math.abs(dz)<0.8&&dx<0&&-dx<=R;if(t.dir==='right')return Math.abs(dz)<0.8&&dx>0&&dx<=R;if(t.dir==='down')return Math.abs(dx)<0.8&&dz>0&&dz<=R;return Math.abs(dx)<0.8&&dz<0&&-dz<=R}
async function trainerEvent(t){HV.x=HV.z=0;await bang(t.npc);const n=t.npc,dx=hero.position.x-n.p.position.x,dz=hero.position.z-n.p.position.z,d=Math.hypot(dx,dz);
  if(d>1.3)await walkTo(n,n.p.position.x+dx/d*(d-1.2),n.p.position.z+dz/d*(d-1.2),3.4);faceHero(n);heroFace(n.p.position.x,n.p.position.z);
  const TX=t.text||TR_TEXT[t.id],CL=t.cls||'Bug keeper';await say(CL,TX[0]);
  const r=await battle({trainer:{name:CL,npc:n,party:t.party.map(([sp,lv])=>mkMon(sp,lv)),base:t.base||10,win:TX[1]}});
  if(r==='win'){S.beat[t.id]=true;saveGame()}else if(r==='lose')await blackout()}
FTRAINERS.forEach(t=>talk(t.npc,async()=>{if(!S.beat[t.id]){await trainerEvent(t);return}await say(t.cls||'Bug keeper',(t.text||TR_TEXT[t.id])[2])}));
// Corwin's second battle, on Keeper's Way (the Route 22 rival)
async function r22Event(){HV.x=HV.z=0;const p=tp('route22',25,5);setHidden(corwin,false);moveNPC(corwin,'out',p.x,p.z,0);corwin.hold=false;
  await say('Corwin','Hey! Ika!');await walkTo(corwin,hero.position.x+(hero.position.x>p.x?-1.3:1.3),hero.position.z,3.6);faceHero(corwin);heroFace(corwin.p.position.x,corwin.p.position.z);
  await say('Corwin',"Heading to the Keeper Summit? Forget it! You need Guild Crystals to even get through the gate.");
  await say('Corwin',"But first, let's see how your familiars are doing. I've been training!");
  const r=await battle({trainer:{name:'Corwin',npc:corwin,party:[mkMon('wrenkin',9),mkMon(S.rival,8)],base:35,win:"Awww! You just got lucky!",lose:"Ha! Told you I've been training!"}});
  S.r22=true;
  if(r==='win'){await say('Corwin',"I heard the Summit is full of incredibly strong keepers. I'm going to collect every Guild Crystal first. See you, Ika!");
    const w=tp('route22',3,8);await walkTo(corwin,w.x,w.z,4);setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);saveGame()}
  else{setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);await blackout()}}
function worldStep(hx,hz,m){if(!m)return false;
  if(typeof cragStep==='function'&&cragStep(hx,hz,m))return true;
  if(m.id==='route22'&&S.codex&&!S.r22&&hx<tp('route22',31,0).x){run(r22Event);return true}
  for(const t of FTRAINERS)if(trainerSees(t)){run(()=>trainerEvent(t));return true}
  return false}
// the Summit Gate guard
const _pg=portalGuard;portalGuard=function(p){if(p===G22.back&&(S.badges||[]).includes('crag')){hero.position.z+=0.7;HV.z=0;run(async()=>{faceHero(G22.guard);await say('Guard',"Oh! That's the Crag Crystal glowing on your staff! Go right ahead!");await say('','Beyond the gate, a long road climbs toward the Keeper Summit… but it isn\'t open yet.')});return false}
  if(p===G22.back){hero.position.z+=0.7;HV.z=0;run(async()=>{faceHero(G22.guard);await say('Guard','Only keepers who carry the Crag Crystal may pass this gate to the Keeper Summit.');await say('Guard',"You don't have it yet. Come back when you've earned it at the Bluestone Crag Guild!")});return false}return _pg(p)};
talk(G22.guard,async()=>{if((S.badges||[]).includes('crag')){await say('Guard',"Oh! That's the Crag Crystal glowing on your staff! Go right ahead!");return}await say('Guard','Only keepers who carry the Crag Crystal may pass this gate to the Keeper Summit.');await say('Guard',"You'll find the Crag Guild in Bluestone Crag, north of Ashwood Forest.")});
addInter('out',SIGN_LEAGUE.position,'Read',sayLine('','KEEPER SUMMIT — Front gate ahead.'),1.7);
// Juniper Trail
addInter('out',SIGN_R2.position,'Read',sayLine('','JUNIPER TRAIL — Juniper Vale to the south, Bluestone Crag to the north.'),1.7);
addInter('out',SIGN_CAVE.position,'Read',sayLine('','BURROW CAVE'),1.6);
addInter('out',P(CAVE.x,CAVE.z),'Check',sayLine('',"A dark burrow in the hillside. It's pitch black inside… better come back with a light."),1.9);
eachTile((c,x,z)=>{if(c==='C')addInter('out',P(x,z),'Check',sayLine('','A tangle of thorny bushes. A sharp tool might clear it one day.'),1.25)});
talk(GFS.a,sayLine('Girl',"Are you going into Ashwood Forest? It's a real maze in there, so watch your step!"));
talk(GFS.b,sayLine('Woman','Lots of bug familiars live in the forest. Bring Antidotes!'));
talk(GFN.a,sayLine('Traveller','Phew, I made it through the forest! Bluestone Crag is just up the trail.'));
talk(GFN.b,sayLine('Old man','Many young keepers lose their way in those woods. You found your way out, eh? Good!'));
talk(G2.aide,async()=>{const n=S.caught.length;if(S.items.glowcharm){await say("Hollin's aide","That Glow Charm will light up dark caves one day. Keep it safe!");return}
  if(n>=10){await say("Hollin's aide",`You've befriended ${n} kinds of familiars! Master Hollin asked me to give you this.`);S.items.glowcharm=1;await say('','Ika received the Glow Charm!')}
  else await say("Hollin's aide",`Master Hollin asked me to check on young keepers. Befriend 10 kinds of familiars and I'll give you something useful! You have ${n} so far.`)});
talk(G2.kid,sayLine('Boy','The trail splits here. The thorny bushes outside need a sharp tool to clear.'));
talk(TR2.trader,sayLine('Trader',"I'm looking for a Wisplet. If you ever find one, come and trade with me!"));
talk(TR2.kid,sayLine('Girl','My dad trades familiars with keepers from all over the land!'));
// Ashwood Forest
FSIGNS.forEach(f=>addInter('out',f.s.position,'Read',sayLine('',f.t),1.6));
talk(forestKid1,sayLine('Boy',"I came here with my friends! They're out looking for bug familiars to battle."));
talk(forestKid2,sayLine('Boy','Ran out of Spirit Orbs? Always carry spares!'));
// items on the ground
GROUND.forEach(it=>addInter('out',P(it.x,it.z),'Pick up',async()=>{if(typeof bagRoom==='function'&&!bagRoom(it.item)){await say('',`There's a ${ITEMNAME(it.item)} here, but Ika's bag is full!`);return}S.got[it.id]=true;it.g.visible=false;it.c.room='none';
  if(it.item==='orb'){S.orbs+=it.n;refreshHeroOrbs()}else S.items[it.item]=(S.items[it.item]||0)+it.n;await say('',`Ika found ${it.n>1?it.n+' ':'a '}${ITEMNAME(it.item)}!`);saveGame()},1.3,()=>!S.got[it.id]));
function applyWorldState(){S.beat=S.beat||{};S.badges=S.badges||[];if(typeof applyCrystals==='function')applyCrystals();S.got=S.got||{};GROUND.forEach(it=>{const g=!!S.got[it.id];it.g.visible=!g;it.c.room=g?'none':'out'})}
// =====================================================================
//  Bluestone Crag (Pewter City): the Crag Guild, museum, shop, hall, houses
// =====================================================================
const hasBadge=b=>(S.badges||[]).includes(b);
// ---------- Guild Crystals (the badges): each one sets into the staff and changes the outfit ----------
const CRYSTALS={crag:{name:'Crag Crystal',col:0x7fb0e8,i:0}};
function crystalMesh(col,r=0.06){return new THREE.Mesh(new THREE.OctahedronGeometry(r,0),new THREE.MeshToonMaterial({color:col,gradientMap:gm,emissive:col,emissiveIntensity:0.45}))}
function applyCrystals(){const own=S.badges||[];OUTFIT.gems.forEach(g=>g.parent.remove(g));OUTFIT.gems.length=0;
  own.forEach(id=>{const C=CRYSTALS[id];if(!C)return;const a=C.i/8*Math.PI*2,g=crystalMesh(C.col,0.05);g.position.set(Math.sin(a)*0.13,Math.cos(a)*0.13,0);OUTFIT.staffHead.add(g);OUTFIT.gems.push(g)});
  {const kn=own.filter(b=>CRYSTALS[b]);OUTFIT.socket.material.color.setHex(kn.length?CRYSTALS[kn[kn.length-1]].col:0x8a8f9a);OUTFIT.socket.material.opacity=kn.length?0.9:0.55}
  // Crag: a bluestone clasp and a stone-blue hat band
  const crag=own.includes('crag');OUTFIT.clasp.material=crag?crystalMesh(0x7fb0e8).material:mat(0xe8c15a);OUTFIT.clasp.scale.setScalar(crag?1.25:1);
  OUTFIT.hatBand.material=mat(crag?0x6f93c4:0xe8c15a)}
function updateStaff(t){OUTFIT.staffHead.rotation.y=Math.sin(t*0.8)*0.3;OUTFIT.socket.rotation.y=t*1.5;OUTFIT.gems.forEach((g,i)=>g.rotation.y=t*2+i)}
async function crystalAward(id){typeof jingle==='function'&&jingle('crystal');const C=CRYSTALS[id],g=crystalMesh(C.col,0.16);scene.add(g);const h=hero.position;
  await tween(1.4,k=>{g.position.set(h.x,1.2+k*1.4,h.z+0.3);g.rotation.y=k*12;g.scale.setScalar(0.3+k*0.9)});
  const tgt=new THREE.Vector3();OUTFIT.staffHead.getWorldPosition(tgt);const from=g.position.clone();
  await tween(0.5,k=>{g.position.lerpVectors(from,tgt,k);g.scale.setScalar(1.2*(1-k)+0.3)});scene.remove(g);
  if(!S.badges.includes(id))S.badges.push(id);applyCrystals();await statFx(hero,true)}
Object.assign(ITEMS,{wakebell:{name:'Wake Bell',cure:'slp'},escape:{name:'Escape Cord',escape:true},tm34:{name:'Scroll: Bide',tm:'bide'}});
const TM_NO=new Set(['silkling','silkshell','stingrub','waxwrap']);
async function teachMove(m,id){const mv=ITEMS[id].tm,M=MOVES[mv];
  await say('',`Ika unrolled the ${ITEMS[id].name}. It holds the secret of ${M.name}!`);
  if(TM_NO.has(m.sp)){await say('',`${SP[m.sp].name} isn't able to learn ${M.name}.`);return}
  if(m.moves.some(x=>x.id===mv)){await say('',`${SP[m.sp].name} already knows ${M.name}.`);return}
  if(m.moves.length<4){m.moves.push({id:mv,pp:M.pp});S.items[id]--;await say('',`${SP[m.sp].name} learned ${M.name}!`);return}
  const c=await ask('',`${SP[m.sp].name} wants to learn ${M.name}, but it already knows 4 moves. Forget one to make room?`,[...m.moves.map(x=>({t:MOVES[x.id].name})),{t:`Don't learn ${M.name}`}]);
  if(c>=4){await say('',`${SP[m.sp].name} did not learn ${M.name}.`);return}
  const old=MOVES[m.moves[c].id].name;m.moves[c]={id:mv,pp:M.pp};S.items[id]--;await say('',`1, 2 and… poof! ${SP[m.sp].name} forgot ${old} and learned ${M.name}!`)}
async function escapeCord(){const m=where==='out'&&mapAt(hero.position.x,hero.position.z);
  if(!m||(m.id!=='forest'&&!m.cave)){await say('',"Ika can't use that here. An Escape Cord only helps in forests and caves.");return}
  S.items.escape--;await say('',m.cave?'Ika followed the Escape Cord back up to the surface!':'Ika tied the Escape Cord to a tree and followed it back out!');
  const d=S.lastHeal==='hall5'?vmHallH.door:S.lastHeal==='hall4'?azHallH.door:S.lastHeal==='hall3'?pcH.door:S.lastHeal==='hall2'?challH.door:S.lastHeal==='hall'?hallH.door:myHouse.door;await teleport('out',d.ax,d.az,0)}
// generic shop and healing hall
const SHOP_CRAG=[['orb','Spirit Orb',200],['tonic','Healing Tonic',300],['escape','Escape Cord',550],['antidote','Antidote',100],['burnsalve','Burn Salve',250],['wakebell','Wake Bell',200],['stunsalve','Stun Salve',200]];
async function shopMenu(clerk,list){faceHero(clerk);
  while(true){const c=await ask('Shopkeeper',`Welcome! What would you like? (You have ${S.money} coins)`,[...list.map(([id,n,p])=>({t:n,sub:`${p} coins · have ${id==='orb'?S.orbs:(S.items[id]||0)}`})),{t:'Nothing, thanks'}]);
    if(c>=list.length){await say('Shopkeeper','Thank you! Come again!');return}
    const [id,n,p]=list[c];const q=[1,5,10][await ask('Shopkeeper',`${n}? How many?`,[{t:'1',sub:`${p} coins`},{t:'5',sub:`${p*5} coins`},{t:'10',sub:`${p*10} coins`}])];
    if(S.money<p*q){await say('Shopkeeper',"You don't have enough coins.");continue}if(typeof bagRoom==='function'&&!bagRoom(id)){await say('Shopkeeper',"Your bag is full! You can't carry any more kinds of items.");continue}S.money-=p*q;if(id==='orb'){S.orbs+=q;refreshHeroOrbs()}else S.items[id]=(S.items[id]||0)+q;
    await say('Shopkeeper',`Here you are! ${q} × ${n}. Thank you!`)}}
async function healAt(healer,tag){faceHero(healer);const c=await ask('Healer','Welcome to the Healing Hall! Shall I tend to your familiars?',['Yes, please','No, thanks']);
  if(c!==0){await say('Healer','Come back any time!');return}if(!S.party.length){await say('Healer','Oh, you have no familiars with you. Come back any time!');return}
  await say('Healer','Let me take your orbs for a moment…');await healFam();S.lastHeal=tag;
  await say('Healer','Thank you for waiting! Your familiars are fully rested. Safe travels!')}
// ---------- the street ----------
addInter('out',SIGN_CRAG.position,'Read',sayLine('','BLUESTONE CRAG — A town hewn from blue stone.'),1.7);
addInter('out',SIGN_MUSEUM.position,'Read',sayLine('','BLUESTONE MUSEUM OF OLD TALES'),1.6);
addInter('out',SIGN_CGUILD.position,'Read',sayLine('','BLUESTONE CRAG KEEPER GUILD — Leader: Bram, the rock-solid keeper!'),1.6);
addInter('out',SIGN_CTIPS.position,'Read',sayLine('','KEEPER TIPS — Any familiar that takes part in a battle, however briefly, earns EXP!'),1.6);
addInter('out',SIGN_NOTICE.position,'Read',sayLine('','NOTICE! Thieves in dark cloaks have been stealing fossils at Moonfall Mountain. Please report anything you see to the Bluestone Watch!'),1.6);
talk(cragGirl,sayLine('Woman','They say the Moon Stones fell from the sky onto Moonfall Mountain. Strange familiars that dance under the full moon appeared right after!'));
talk(cragMan,sayLine('Man',"There aren't many serious keepers around here. They're mostly bug keepers… but Bram at the Guild is totally into it!"));
talk(cragGardener,async()=>{const c=await ask('Gardener','Psst! Do you know what I\'m doing?',['Yes','No']);
  if(c===0)await say('Gardener',"That's right! It's hard work!");else await say('Gardener',"I'm sprinkling Ward Dust so wild familiars stay out of my garden!")});
talk(cragNerd,async()=>{const c=await ask('Man','Did you check out the museum?',['Yes','No']);
  if(c===0){await say('Man','Weren\'t those fossils from Moonfall Mountain amazing?');return}
  await say('Man','Really? You absolutely have to go! Follow me!');const home={x:cragNerd.p.position.x,z:cragNerd.p.position.z};
  await fadeTo(1);const d=museumH.door;hero.position.set(d.ax-0.9,0,d.az+0.2);hero.rotation.y=Math.PI;moveNPC(cragNerd,'out',d.ax+0.9,d.az+0.2,Math.PI);camera.position.copy(hero.position).add(camOff());await wait(250);await fadeTo(0);
  faceHero(cragNerd);await say('Man','It\'s right here! You have to pay to get in, but it\'s worth it. See you around!');
  await fadeTo(1);moveNPC(cragNerd,'out',home.x,home.z,0);await wait(150);await fadeTo(0)});
async function cragEscort(){HV.x=HV.z=0;const n=cragBoy,home={x:n.p.position.x,z:n.p.position.z};faceHero(n);heroFace(n.p.position.x,n.p.position.z);
  await say('Boy',"You're a keeper, right? Bram's looking for new challengers! Follow me!");
  await fadeTo(1);const d=cguildH.door;hero.position.set(d.ax-0.7,0,d.az+0.3);hero.rotation.y=Math.PI;moveNPC(n,'out',d.ax+0.9,d.az+0.3,Math.PI);camera.position.copy(hero.position).add(camOff());await wait(250);await fadeTo(0);
  faceHero(n);await say('Boy','If you have the right stuff, go take on Bram!');await fadeTo(1);moveNPC(n,'out',home.x,home.z,0);n.ry0=0;await wait(150);await fadeTo(0)}
talk(cragBoy,async()=>{if(!hasBadge('crag')){await cragEscort();return}await say('Boy',"You beat Bram? Whoa, that crystal on your staff is glowing! The road east goes all the way to Moonfall Mountain!")});
// ---------- museum ----------
async function museumGate(){HV.x=HV.z=0;faceHero(MU1.clerk);heroFace(MU1.clerk.p.position.x,MU1.clerk.p.position.z);
  const c=await ask('Museum clerk',"It's 50 coins for a child's ticket. Would you like to come in?",['Yes','No']);
  if(c===0&&S.money>=50){S.money-=50;MU1.paid=true;await say('','Ika paid 50 coins.');await say('Museum clerk','Thank you! Please take your time.');return}
  if(c===0)await say('Museum clerk',"I'm sorry, you don't have enough coins.");else await say('Museum clerk','Come again!');
  hero.position.z=MU1.cz+2.4;hero.rotation.y=0}
talk(MU1.clerk,async()=>{if(MU1.paid)await say('Museum clerk','Take plenty of time to look!');else await museumGate()},2.0);
talk(MU1.oldman,sayLine('Old man','I should be grateful for my long life. I never thought I\'d live to see the bones of a real wyvern!'));
talk(MU1.sci,sayLine('Scientist','We are proud of these two fossils. Both belong to very rare, ancient familiars!'));
addInter('mu1',P(MU1.wyvern.x,MU1.wyvern.z),'Read',sayLine('','WYVERN BONES — The fossil of a winged beast that once ruled the skies over these crags.'),1.6);
addInter('mu1',P(MU1.shell.x,MU1.shell.z),'Read',sayLine('','SPIRAL SHELL — The fossil of an ancient sea creature, from when this valley lay under the sea.'),1.6);
talk(MU2.kid,sayLine('Boy',"A Moon Stone? What's so special about it?"));
talk(MU2.gramps,sayLine('Old man','The night the first sky-ship sailed above the clouds! I bought a brand-new crystal ball just to watch it!'));
talk(MU2.sci,sayLine('Scientist','We have a sky exhibit up here now: a model sky-ship and a real Moon Stone!'));
talk(MU2.girl,sayLine('Girl',"I want a Glimmervolt! It's so cute! I asked my dad to befriend one for me!"));
talk(MU2.dad,sayLine('Dad','Yes, yes. A Glimmervolt soon, I promise!'));
addInter('mu2',P(MU2.stone.position.x,MU2.stone.position.z+0.8),'Read',sayLine('','MOON STONE — A stone that fell from the sky onto Moonfall Mountain.'),1.5);
addInter('mu2',P(MU2.ship.x,MU2.ship.z),'Read',sayLine('','A model of the sky-ship Aurora, the first ship to sail above the clouds.'),1.6);
// ---------- the Crag Guild ----------
[GY.junior,GY.leader].forEach(n=>n.home={room:'gy',x:n.p.position.x,z:n.p.position.z,ry:n.p.rotation.y});
const BRAM_TEAM=()=>{const a=mkMon('stonetoad',12),b=mkMon('cragwyrm',14);b.moves=['bodybump','screech','bide'].map(id=>({id,pp:MOVES[id].pp}));return [a,b]};
async function gymJunior(){HV.x=HV.z=0;const n=GY.junior;await bang(n);faceHero(n);heroFace(n.p.position.x,n.p.position.z);
  await say('Junior keeper',"Hold it right there! You're still miles away from facing Bram!");
  const r=await battle({trainer:{name:'Junior keeper',npc:n,party:[mkMon('molekin',11),mkMon('pangolet',11)],base:20,win:"Argh! I guess \"miles\" only measures distance…"}});
  if(r==='win'){S.beat.gyjr=true;saveGame()}else if(r==='lose')await blackout()}
talk(GY.junior,async()=>{if(!S.beat.gyjr&&!hasBadge('crag')){await gymJunior();return}await say('Junior keeper',"You're tough, but Bram is tougher. You'll see!")});
talk(GY.leader,async()=>{const n=GY.leader;
  if(hasBadge('crag')){await say('Bram','There are all kinds of keepers out there. You seem very gifted.');await say('Bram','Head east through Moonfall Mountain and test yourself at the next Guild!');return}
  await say('Bram',"So you're here. I'm Bram, leader of the Bluestone Crag Keeper Guild.");
  await say('Bram','I believe in rock-hard defence and determination. That\'s why all my familiars are Stone familiars!');
  await say('Bram','Still want to challenge me? Fine, then. Show me your best!');
  const r=await battle({trainer:{name:'Bram',npc:n,party:BRAM_TEAM(),base:99,win:'I took you for granted, it seems.',lose:'Rock-hard defence wins again. Come back when you\'re ready.'}});
  if(r!=='win'){if(r==='lose')await blackout();return}
  S.beat.gyjr=true;
  await say('Bram','As proof of your victory, take the Crag Crystal!');await crystalAward('crag');await say('','Ika received the Crag Crystal!');
  await say('Bram',"That's an official Guild Crystal. Familiars who follow its bearer hit harder in battle, and its light can brighten dark places.");
  await say('Bram','Wait! Take this with you too.');S.items.tm34=(S.items.tm34||0)+1;await say('','Ika received the Scroll: Bide!');
  await say('Bram','A spell scroll teaches a familiar a new move. This one holds Bide: it endures hits for a while, then pays them back double!');
  await say('Bram','You can read a scroll from your Team screen. It crumbles once it has been learned, so choose wisely.');
  saveGame()},1.9);
talk(GY.guide,async()=>{if(hasBadge('crag')){await say('Guide','Just as I thought! You\'re champion material!');return}
  const c=await ask('Guide',"Hiya! I can tell you've got what it takes. I'm no keeper, but I can tell you how to win! Want some advice?",['Yes','No']);
  if(c!==0){await say('Guide','All right! Good luck in there!');return}
  await say('Guide','The first familiar on your team is the one that goes out first. Changing the order can make a match much easier!');
  await say('Guide','Bram uses Stone familiars. Plain attacks bounce off their hides, but water and grass magic wear them down fast!')});
GY.statue.forEach(st=>addInter('gy',P(st.x,st.z),'Read',async()=>{await say('',`BLUESTONE CRAG KEEPER GUILD · Leader: Bram · Certified keepers: Corwin${hasBadge('crag')?', Ika':''}`)},1.3));
// ---------- healing hall, shop and houses ----------
talk(HH2.healer,()=>healAt(HH2.healer,'hall2'),2.4);
addInter('hh2',P(HH2.vault.x,HH2.vault.z),'Check',vaultUse,1.4);
talk(HH2.gent,sayLine('Gentleman',"What!? Cloaked thieves inside Moonfall Mountain? …Huh? I'm talking to my crystal ball! Shoo!"));
talk(HH2.sleepy,sayLine('Boy','Yaawn… When that Wrenkin sings, familiars get drowsy… and so do I…'));
talk(HH2.courier,sayLine('Courier','The courier desk is closed for now. One day keepers will trade familiars across the whole valley!'));
const songWren=makeFamiliar('wrenkin');songWren.position.set(HH2.songAt.x,0.53,HH2.songAt.z);songWren.rotation.y=0.4;songWren.scale.setScalar(1.0);scene.add(songWren);
addInter('hh2',P(HH2.songAt.x,HH2.songAt.z),'Talk',sayLine('Wrenkin','♪ La-la-laa… la-la… ♪'),1.4);
talk(SH2.clerk,()=>shopMenu(SH2.clerk,SHOP_CRAG),2.2);
talk(SH2.kid,sayLine('Boy','A shady old man talked me into buying a really weird fish familiar! It\'s totally useless, and it cost 500 coins!'));
talk(SH2.nerd,sayLine('Keeper','Good things can happen if you raise familiars with care, even the weak ones!'));
const houseHare=makeFamiliar('hornhare');houseHare.position.set(NH2.hareAt.x,0,NH2.hareAt.z);houseHare.rotation.y=-Math.PI/2;scene.add(houseHare);circs.push({room:'nh2',x:NH2.hareAt.x,z:NH2.hareAt.z,r:0.4});
addInter('nh2',P(NH2.hareAt.x,NH2.hareAt.z),'Talk',sayLine('Hornhare','Kyuu!'),1.4);
talk(NH2.boy,sayLine('Boy','Hornhare, sit!'));
talk(NH2.man,sayLine('Man',"Our Hornhare came to us in a trade, so it's hard to handle. Traded familiars grow fast, but they may ignore a keeper without Guild Crystals. If only we had some…"));
talk(TK2.gambler,sayLine('Old man','Familiars learn new moves as they grow! But some moves have to be taught by their keeper.'));
talk(TK2.kid,sayLine('Girl','Familiars are easier to befriend when they\'re hurt or asleep! But it\'s never a sure thing!'));
// steps that start events in Bluestone Crag
function cragStep(hx,hz,m){if(!m||m.id!=='crag')return false;
  if(!hasBadge('crag')&&hx>tp('crag',36,0).x-0.75){const ty=Math.floor((hz-m.z0)/T);if(ty>=17&&ty<=19){run(cragEscort);return true}}
  return false}
function roomStep(){
  if(where==='mu1'&&!MU1.paid&&hero.position.z<MU1.cz+1.55&&hero.position.x>MU1.cx+1.0&&hero.position.x<MU1.cx+2.4){run(museumGate);return}
  if(where==='gy'&&!S.beat.gyjr&&!hasBadge('crag')){const n=GY.junior,dx=hero.position.x-n.p.position.x,dz=hero.position.z-n.p.position.z;if(dx>0&&dx<1.9&&Math.abs(dz)<0.6){run(gymJunior);return}}}
function animCragFams(t){if(where!=='mu1')MU1.paid=false;if(where==='hh2'){animFam(songWren,t,false);songWren.position.y=0.53+Math.abs(Math.sin(t*3))*0.05}if(where==='nh2')animFam(houseHare,t,false)}
// =====================================================================
//  Per-frame
// =====================================================================
let grassAcc=0,lastHX=0,lastHZ=0,saveT=0,lastTile='';
let stuckT=0;
function onTick(dt,t){updateTweens(dt);
  {const busyStory=!!dState||tweens.length>0||npcs.some(n=>n.target)||+fadeEl.style.opacity>0||cardOpen;
   if(storyFrozen()&&!busyStory&&!titleOpen){stuckT+=dt;if(stuckT>6){stuckT=0;console.warn('watchdog: releasing controls');cut=0;inBattle=false;busy=false;batUI.style.display='none';uiShow(true);if(where==='bat'){where='out';setWorldQuiet('out');hero.position.set(myHouse.door.ax,0,myHouse.door.az);camera.position.copy(hero.position).add(camOff())}}}else stuckT=0}updateHeroOrbs(t);updateMotes(dt,t);tickDlg(dt);updateFollower(dt,t);if(where==='lab')updateOrbs(t);
  if(inBattle){scene.children.forEach(o=>{if(o.userData&&o.userData.b&&o!==follower&&o!==rivalFam&&o.visible)animFam(o,t,false)})}
  // context button
  const it=storyFrozen()?null:nearestInter();curInter=it;
  if(it){abtn.textContent=(isDeskS?'E · ':'')+it.label;abtn.style.display='block'}else abtn.style.display='none';
  // story triggers outdoors
  const hx=hero.position.x,hz=hero.position.z,moved=Math.hypot(hx-lastHX,hz-lastHZ);lastHX=hx;lastHZ=hz;
  if(where==='out'&&!storyFrozen()){
    if(!S.hasFam&&hz<-18.05&&mapAt(hx,hz)&&mapAt(hx,hz).id==='pallet')run(grassEvent);
    else if(S.hasFam&&moved<0.5){const tk=Math.floor(hx/T)+','+Math.floor(hz/T);
      if(tk!==lastTile){lastTile=tk;const m=mapAt(hx,hz);
        if(typeof worldStep==='function'&&worldStep(hx,hz,m)){}
        else if((tileAt(hx,hz)==='G'||(m&&m.cave&&'cus'.includes(tileAt(hx,hz))))&&m&&WILD[m.id]&&S.party.some(f=>f.hp>0)&&Math.random()*256<WILD[m.id].rate){const [lv,sp]=rollWild(m.id);
          run(async()=>{const r=await battle({foe:mkMon(sp,lv,true)});if(r==='lose')await blackout()})}}}}
  if(where!=='out'&&where!=='bat'&&!storyFrozen())roomStep();
  animCragFams(t);updateStaff(t);
  if((saveT+=dt)>5){saveT=0;if(!storyFrozen())saveGame()}}

// =====================================================================
//  Start / restore
// =====================================================================
function applyState(){applyWorldState();codexBooks.forEach(b=>b.visible=!S.delivered);S.items=Object.assign({tonic:0,antidote:0,stunsalve:0,burnsalve:0},S.items||{});setOldMan(!!S.oldManUp);setHidden(hollinOut,true);setHidden(LB.hollin,!S.met);setHidden(corwin,!!S.battled);
  if(S.hasFam){S.party.forEach(calcMon);const st=S.starter||S.party[0].sp;if(orbs[st])orbs[st].g.visible=false;if(S.rival&&orbs[S.rival]){orbs[S.rival].g.visible=false;if(!S.battled)spawnRivalFam()}}
  if(S.pos&&S.pos.room==='out'&&!walkable(S.pos.x,S.pos.z)){S.pos.x=myHouse.door.ax;S.pos.z=myHouse.door.az}
  if(S.pos&&rooms[S.pos.room]||S.pos&&S.pos.room==='out'){where=S.pos.room;setWorldQuiet(where);hero.position.set(S.pos.x,0,S.pos.z);camera.position.copy(hero.position).add(camOff());showToast(where==='out'?'Dewbrook':rooms[where].name)}
  if(S.hasFam)spawnFollower();refreshHeroOrbs();refreshButtons()}
// familiars and places added by later scripts may not exist yet: if restoring fails here, the last script retries
let _restored=false;try{applyState();_restored=true}catch(e){console.warn('restore deferred',e)}
// =====================================================================
//  Title screen: Continue · New game · Art style
// =====================================================================
let titleOpen=false;const titleEl=byId('title');
const _sf=storyFrozen;storyFrozen=function(){return titleOpen||_sf()};
function hasSave(){try{return !!localStorage.getItem(SAVE)}catch(e){return false}}
function placeName(){const p=S.pos;if(!p)return "Ika's Room";if(p.room==='out'){const m=mapAt(p.x,p.z);return m?m.name:'Dewbrook'}return rooms[p.room]?rooms[p.room].name:'Dewbrook'}
const fmtT=s=>{s=Math.floor(s||0);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return h?`${h} h ${m} min`:`${m} min`};
function titleHTML(){const save=hasSave()&&S.intro,cr=(S.badges||[]).length;
  return `<h1>Dewbrook</h1><div class="sub">A tale of keepers, familiars and old stories</div>
  ${save?`<button class="tb main" data-a="cont">Continue<small>${placeName()} · ${S.party.length?`${S.party.length} familiar${S.party.length>1?'s':''} · `:''}${cr} crystal${cr===1?'':'s'} · ${fmtT(S.playT)}</small></button>`:''}
  <button class="tb${save?'':' main'}" data-a="new">New game</button>
  <button class="tb" data-a="style">Art style: ${STYLE_LIST[styleI][1]}</button>
  <div class="foot">${isDeskS?'Arrow keys + Enter, or click':'Tap to choose'}</div>`}
function bindTitle(){const bs=[...titleEl.querySelectorAll('.tb')];let sel=0;const mark=()=>bs.forEach((b,i)=>b.classList.toggle('sel',i===sel));if(isDeskS)mark();
  bs.forEach(b=>b.onclick=()=>titleAct(b.dataset.a));titleEl.onkey=e=>{if(e.code==='ArrowDown'||e.code==='KeyS'){sel=(sel+1)%bs.length;mark()}else if(e.code==='ArrowUp'||e.code==='KeyW'){sel=(sel+bs.length-1)%bs.length;mark()}else if(e.code==='Enter'||e.code==='Space'||e.code==='KeyE')bs[sel].click()}}
addEventListener('keydown',e=>{if(titleOpen&&titleEl.onkey){e.preventDefault();e.stopPropagation();titleEl.onkey(e)}},true);
function openTitle(){if(where!=='bat')saveGame();titleOpen=true;closeCard();uiShow(false);if(styleBtn)styleBtn.style.display='none';titleEl.innerHTML=titleHTML();titleEl.style.display='flex';bindTitle()}
function closeTitle(){titleOpen=false;titleEl.style.display='none';uiShow(true);if(styleBtn)styleBtn.style.display='';camera.position.copy(hero.position).add(camOff())}
function titleAct(a){
  if(a==='style'){setStyle(styleI+1);titleEl.innerHTML=titleHTML();bindTitle();return}
  if(a==='cont'){closeTitle();showToast(placeName());return}
  if(a==='new'){if(!(hasSave()&&S.intro)){startNew();return}
    titleEl.innerHTML=`<h1>Dewbrook</h1><div class="ask">Start a new journey?<br><small>Your saved progress will be erased.</small></div>
      <button class="tb main" data-a="erase">Yes, start over</button><button class="tb" data-a="back">No, go back</button>`;bindTitle();return}
  if(a==='erase'){startNew();return}
  if(a==='back'){titleEl.innerHTML=titleHTML();bindTitle()}}
function startNew(){try{localStorage.removeItem(SAVE);sessionStorage.setItem('db_fresh','1')}catch(e){}location.reload()}
// the camera drifts slowly around Ika while the title is up
const _ot=onTick;onTick=function(dt,t){_ot(dt,t);if(!titleOpen)return;S.playT=S.playT||0;
  const a=t*0.12,r=where==='out'?9:6.5;camera.position.set(hero.position.x+Math.sin(a)*r,where==='out'?5.2:5.5,hero.position.z+Math.cos(a)*r);camera.lookAt(hero.position.x,1.1,hero.position.z)};
// play time
{const _o=onTick;onTick=function(dt,t){_o(dt,t);if(!titleOpen&&where!=='bat')S.playT=(S.playT||0)+dt}}
byId('newGame').addEventListener('click',e=>{e.preventDefault();if(storyFrozen())return;openTitle()});
function introRun(){if(!S.intro)run(async()=>{await wait(600);
  await say('','Welcome to Dewbrook, a quiet seaside village where spirits, familiars and old tales are all real.');
  await say('','You are Ika, an apprentice keeper. Today is the day you meet your very first familiar.');
  await say('',isDeskS?'Walk with WASD or the arrow keys. Press E to talk, read and check things, and Space to jump.':'Walk with the joystick. Tap the green button to talk, read and check things.');
  S.intro=true;saveGame()})}
{let fresh=false;try{fresh=sessionStorage.getItem('db_fresh')==='1';sessionStorage.removeItem('db_fresh')}catch(e){}
  if(fresh)introRun();else{openTitle();const _ct=closeTitle;closeTitle=function(){_ct();closeTitle=_ct;introRun()}}}
