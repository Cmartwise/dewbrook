// =====================================================================
//  Azurmere (Cerulean City), Goldspan Bridge (Route 24), Seacliff Way (Route 25)
// =====================================================================
// ---------- the Frost element (Gen 1 Ice) ----------
EL.frost=['Frost','#7ccbe8'];CHART.frost={water:.5,grass:2,frost:.5,earth:2,sky:2};
Object.assign(CHART.fire,{frost:2});Object.assign(CHART.might,{frost:2});Object.assign(CHART.stone,{frost:2});
// ---------- moves (Gen 1 numbers) ----------
Object.assign(MOVES,{
  teleport:{name:'Teleport',el:'mind',acc:100,pp:20,teleport:true,desc:'Vanishes from a wild battle.'},
  kinesis:{name:'Kinesis',el:'mind',acc:80,pp:15,stat:{who:'foe',s:'acc',n:-1},desc:'Bends a spoon to distract the foe.'},
  recover:{name:'Recover',el:'normal',acc:100,pp:20,recover:true,desc:'Restores half of its max HP.'},
  psychic:{name:'Psychic',el:'mind',pow:90,acc:100,pp:10,chance:{p:.332,st:'spc-'}},
  reflect:{name:'Reflect',el:'mind',acc:100,pp:20,reflect:true,desc:'Halves damage from physical attacks.'},
  waterfall:{name:'Waterfall',el:'water',pow:80,acc:100,pp:15},
  agility:{name:'Agility',el:'mind',acc:100,pp:30,stat:{who:'self',s:'spd',n:2},desc:'Sharply raises Speed.'},
  withdraw:{name:'Withdraw',el:'water',acc:100,pp:40,stat:{who:'self',s:'def',n:1},desc:'Pulls into its shell to raise Defence.'},
  clamp:{name:'Clamp',el:'water',pow:35,acc:75,pp:10,trap:true,desc:'Clamps the foe for 2–5 turns.'},
  aurorabeam:{name:'Aurora Beam',el:'frost',pow:65,acc:100,pp:20,chance:{p:.332,st:'atk-'}},
  icebeam:{name:'Frost Beam',el:'frost',pow:95,acc:100,pp:10,chance:{p:.1,st:'frz'}},
  spikecannon:{name:'Spike Cannon',el:'normal',pow:20,acc:100,pp:15,hits:'2-5'},
  karatechop:{name:'Karate Chop',el:'might',pow:50,acc:100,pp:25,hiCrit:true},
  seismictoss:{name:'Seismic Toss',el:'might',acc:100,pp:20,fixed:'level',desc:'Deals damage equal to the user\'s level.'},
  lowkick:{name:'Low Kick',el:'might',pow:50,acc:90,pp:20,chance:{p:.3,st:'flinch'}},
  submission:{name:'Submission',el:'might',pow:80,acc:80,pp:25,recoil:4},
  headbutt:{name:'Headbutt',el:'normal',pow:70,acc:100,pp:15,chance:{p:.3,st:'flinch'}},
  meditate:{name:'Meditate',el:'mind',acc:100,pp:40,stat:{who:'self',s:'atk',n:1},desc:'Raises Attack.'},
  amnesia:{name:'Amnesia',el:'mind',acc:100,pp:20,stat:{who:'self',s:'spc',n:2},desc:'Sharply raises Special.'},
  bubblebeam:{name:'Bubble Beam',el:'water',pow:65,acc:100,pp:20,chance:{p:.332,st:'spd-'}}});
// ---------- familiars (Gen 1 stats, rates and learnsets; three stages each) ----------
Object.assign(SP,{
  oraclet:{dex:63,name:'Oraclet',types:['mind'],base:[25,20,15,105,90],grow:'ms',bexp:73,catch:200,learn:L([1,'teleport']),
    lore:'It sleeps eighteen hours a day and sees the future in its dreams. If danger comes near, it simply teleports away without waking up.'},
  augurin:{dex:64,name:'Augurin',types:['mind'],base:[40,35,30,120,105],grow:'ms',bexp:145,catch:100,
    learn:L([1,'teleport'],[1,'confusion'],[1,'disable'],[16,'confusion'],[20,'disable'],[27,'psybeam'],[31,'recover'],[38,'psychic'],[42,'reflect']),
    lore:'An augur read the future in the flight of birds. Augurin reads it in a spoon that bends whenever it concentrates.'},
  pythia:{dex:65,name:'Pythia',types:['mind'],base:[55,50,45,135,120],grow:'ms',bexp:186,catch:50,
    learn:L([1,'teleport'],[1,'confusion'],[1,'disable'],[16,'confusion'],[20,'disable'],[27,'psybeam'],[31,'recover'],[38,'psychic'],[42,'reflect']),
    lore:'Named after the oracle of Delphi, who spoke for the gods. Its brain keeps growing all its life, and it remembers everything it has ever seen.'},
  astrelle:{dex:120,name:'Astrelle',types:['water'],base:[30,45,55,70,85],grow:'s',bexp:105,catch:225,
    learn:L([1,'headbump'],[17,'waterjet'],[22,'harden'],[27,'recover'],[32,'starshot'],[37,'minimize'],[42,'lightscreen'],[47,'hydropump']),
    lore:'Sailors called the starfish "stars of the sea". The gem in its middle glows at night like a lantern.'},
  astramer:{dex:121,name:'Astramer',types:['water','mind'],base:[60,75,85,100,115],grow:'s',bexp:207,catch:60,learn:L([1,'headbump'],[1,'waterjet'],[1,'harden']),
    lore:'Its jewel shines in seven colours. Some believe it sends signals to the stars in the night sky.'},
  polaris:{dex:121.5,name:'Polaris',types:['water','mind'],base:[80,85,95,120,130],grow:'s',bexp:230,catch:45,learn:L([1,'headbump'],[1,'waterjet'],[1,'harden'],[45,'psychic'],[52,'hydropump']),
    lore:'The guiding star. Fishermen lost at sea follow its light home, as their grandparents followed the North Star.'},
  finnicorn:{dex:118,name:'Finnicorn',types:['water'],base:[45,67,60,50,63],grow:'mf',bexp:111,catch:225,
    learn:L([1,'peck'],[1,'tailflick'],[19,'supersonic'],[24,'hornattack'],[30,'furyattack'],[37,'waterfall'],[45,'horndrill'],[54,'agility']),
    lore:'A river fish with a horn like a unicorn\'s. It swims upstream so gracefully that it is called the queen of the waters.'},
  seacorn:{dex:119,name:'Seacorn',types:['water'],base:[80,92,65,80,68],grow:'mf',bexp:170,catch:60,
    learn:L([1,'peck'],[1,'tailflick'],[1,'supersonic'],[19,'supersonic'],[24,'hornattack'],[30,'furyattack'],[39,'waterfall'],[48,'horndrill'],[54,'agility']),
    lore:'In autumn it digs nests in the riverbed with its horn. The whole river turns red with them.'},
  kelpicorn:{dex:119.5,name:'Kelpicorn',types:['water'],base:[95,110,80,85,85],grow:'mf',bexp:205,catch:45,
    learn:L([1,'peck'],[1,'tailflick'],[1,'supersonic'],[19,'supersonic'],[24,'hornattack'],[30,'furyattack'],[39,'waterfall'],[50,'horndrill'],[56,'agility']),
    lore:'Scottish legend tells of the kelpie, a water horse with a mane of seaweed that haunts lochs and rivers.'},
  hippling:{dex:116,name:'Hippling',types:['water'],base:[30,40,70,70,60],grow:'mf',bexp:83,catch:225,
    learn:L([1,'bubble'],[19,'smokescreen'],[24,'glare'],[30,'waterjet'],[37,'agility'],[45,'hydropump']),
    lore:'A tiny seahorse that anchors itself to coral with its tail. It shoots ink to escape when it is frightened.'},
  hippocamp:{dex:117,name:'Hippocamp',types:['water'],base:[55,65,95,95,85],grow:'mf',bexp:155,catch:75,
    learn:L([1,'bubble'],[1,'smokescreen'],[19,'smokescreen'],[24,'glare'],[30,'waterjet'],[41,'agility'],[52,'hydropump']),
    lore:'The hippocampus pulled the chariot of the sea god in Greek myth. Its spiny fins are sharp enough to cut a net.'},
  thalassor:{dex:117.5,name:'Thalassor',types:['water'],base:[75,95,95,95,85],grow:'mf',bexp:207,catch:45,
    learn:L([1,'bubble'],[1,'smokescreen'],[19,'smokescreen'],[24,'glare'],[30,'waterjet'],[41,'agility'],[52,'hydropump']),
    lore:'Named after Thalassa, the spirit of the sea in Greek myth. It sleeps on the sea floor, and whirlpools form when it yawns.'},
  clamsprite:{dex:90,name:'Clamsprite',types:['water'],base:[30,65,100,45,40],grow:'s',bexp:97,catch:190,
    learn:L([1,'headbump'],[1,'withdraw'],[18,'supersonic'],[23,'clamp'],[30,'aurorabeam'],[39,'glare'],[50,'icebeam']),
    lore:'A clam sprite that sticks out its tongue at passers-by. Its shell is harder than diamond.'},
  clamfort:{dex:91,name:'Clamfort',types:['water','frost'],base:[50,95,180,85,70],grow:'s',bexp:203,catch:60,learn:L([1,'withdraw'],[1,'supersonic'],[1,'clamp'],[1,'aurorabeam'],[50,'spikecannon']),
    lore:'Once its spiked shell is shut, nothing can open it. Fishermen say it hides a perfect pearl inside.'},
  tridacna:{dex:91.5,name:'Tridacna',types:['water','frost'],base:[75,110,180,95,50],grow:'s',bexp:230,catch:45,learn:L([1,'withdraw'],[1,'supersonic'],[1,'clamp'],[1,'aurorabeam'],[50,'spikecannon'],[56,'icebeam']),
    lore:'The giant clam of old sea stories, said to trap the feet of careless pearl divers. Its lips shimmer with every colour of the reef.'},
  rageling:{dex:56,name:'Rageling',types:['might'],base:[40,80,35,35,70],grow:'mf',bexp:74,catch:190,
    learn:L([1,'scratch2'],[1,'glare'],[15,'karatechop'],[21,'furyswipes'],[27,'whiskerfocus'],[33,'seismictoss'],[39,'thrash']),
    lore:'A fluffy monkey with a short fuse. It flies into a rage at the slightest thing, then forgets why.'},
  furyape:{dex:57,name:'Furyape',types:['might'],base:[65,105,60,60,95],grow:'mf',bexp:149,catch:75,
    learn:L([1,'scratch2'],[1,'glare'],[1,'karatechop'],[1,'furyswipes'],[15,'karatechop'],[21,'furyswipes'],[27,'whiskerfocus'],[37,'seismictoss'],[46,'thrash']),
    lore:'It is always angry. If you meet its eyes, it will chase you for miles.'},
  wukong:{dex:57.5,name:'Wukong',types:['might','spirit'],base:[110,115,80,50,90],grow:'mf',bexp:210,catch:45,
    learn:L([1,'scratch2'],[1,'glare'],[1,'karatechop'],[1,'furyswipes'],[15,'karatechop'],[21,'furyswipes'],[27,'whiskerfocus'],[37,'seismictoss'],[46,'thrash'],[52,'megapunch']),
    lore:'Sun Wukong, the Monkey King of Chinese legend, rode a cloud and carried a staff that could grow as tall as the sky. Its rage finally became wisdom.'},
  brawnling:{dex:66,name:'Brawnling',types:['might'],base:[70,80,50,35,35],grow:'ms',bexp:88,catch:180,
    learn:L([1,'karatechop'],[20,'lowkick'],[25,'glare'],[32,'whiskerfocus'],[39,'seismictoss'],[46,'submission']),
    lore:'It trains every day by lifting boulders. Its muscles never tire, however much it exercises.'},
  brawnox:{dex:67,name:'Brawnox',types:['might'],base:[80,100,70,50,45],grow:'ms',bexp:146,catch:90,
    learn:L([1,'karatechop'],[1,'lowkick'],[1,'glare'],[20,'lowkick'],[25,'glare'],[36,'whiskerfocus'],[44,'seismictoss'],[52,'submission']),
    lore:'Its belt holds back its enormous strength. Movers and builders are always happy to have one around.'},
  herakles:{dex:68,name:'Herakles',types:['might'],base:[90,130,80,65,55],grow:'ms',bexp:193,catch:45,
    learn:L([1,'karatechop'],[1,'lowkick'],[1,'glare'],[20,'lowkick'],[25,'glare'],[36,'whiskerfocus'],[44,'seismictoss'],[52,'submission']),
    lore:'Named after the strongest hero of Greek myth, who finished twelve impossible labours. It wears the pelt of a lion it once wrestled.'},
  bakulet:{dex:96,name:'Bakulet',types:['mind'],base:[60,48,45,90,42],grow:'mf',bexp:102,catch:190,
    learn:L([1,'pound'],[1,'lull'],[12,'disable'],[17,'confusion'],[24,'headbutt'],[29,'poisongas'],[32,'psychic'],[37,'meditate']),
    lore:'The baku of Japanese legend eats bad dreams. Children once called out "Baku, eat my dream!" after a nightmare.'},
  baku:{dex:97,name:'Baku',types:['mind'],base:[85,73,70,115,67],grow:'mf',bexp:165,catch:75,
    learn:L([1,'pound'],[1,'lull'],[1,'disable'],[1,'confusion'],[12,'disable'],[17,'confusion'],[24,'headbutt'],[33,'poisongas'],[37,'psychic'],[43,'meditate']),
    lore:'It swings a pendulum to lull its prey to sleep, then feeds on their dreams. Looking at the pendulum for too long is unwise.'},
  yumebaku:{dex:97.5,name:'Yumebaku',types:['mind'],base:[105,80,90,130,70],grow:'mf',bexp:205,catch:45,
    learn:L([1,'pound'],[1,'lull'],[1,'disable'],[1,'confusion'],[12,'disable'],[17,'confusion'],[24,'headbutt'],[33,'poisongas'],[37,'psychic'],[43,'meditate'],[50,'dreameater']),
    lore:'"Yume" means dream. It drifts between people\'s dreams on a cloud and keeps the nightmares it has eaten locked in its moon-shaped bell.'},
  slumberkin:{dex:79,name:'Slumberkin',types:['water','mind'],base:[90,65,65,40,15],grow:'mf',bexp:99,catch:190,
    learn:L([1,'confusion'],[18,'disable'],[22,'headbutt'],[27,'growl'],[33,'waterjet'],[40,'amnesia'],[48,'psychic']),
    lore:'It dangles its tail in the river to fish and dozes off while it waits. It takes it a whole minute to notice when something bites.'},
  shellslumber:{dex:80,name:'Shellslumber',types:['water','mind'],base:[95,75,110,80,30],grow:'mf',bexp:164,catch:75,
    learn:L([1,'confusion'],[1,'disable'],[1,'headbutt'],[18,'disable'],[22,'headbutt'],[27,'growl'],[33,'waterjet'],[37,'withdraw'],[44,'amnesia'],[55,'psychic']),
    lore:'A shell bit its tail while it was fishing and never let go. Neither of them seems to mind.'},
  sagebrine:{dex:80.5,name:'Sagebrine',types:['water','mind'],base:[105,80,100,115,40],grow:'mf',bexp:205,catch:45,
    learn:L([1,'confusion'],[1,'disable'],[1,'headbutt'],[18,'disable'],[22,'headbutt'],[27,'growl'],[33,'waterjet'],[37,'withdraw'],[44,'amnesia'],[55,'psychic']),
    lore:'When the shell moved to its head, the poison inside made it wise. Fishing villages bring it their hardest questions.'}});
Object.assign(SP.oraclet,{evo:{lv:16,to:'augurin'}});Object.assign(SP.augurin,{evo:{trade:true,to:'pythia'}});
SP.astrelle.stone={item:'waterstone',to:'astramer'};Object.assign(SP.astramer,{evo:{lv:45,to:'polaris'}});
Object.assign(SP.finnicorn,{evo:{lv:33,to:'seacorn'}});Object.assign(SP.seacorn,{evo:{lv:46,to:'kelpicorn'}});
Object.assign(SP.hippling,{evo:{lv:32,to:'hippocamp'}});Object.assign(SP.hippocamp,{evo:{trade:true,to:'thalassor'}});
SP.clamsprite.stone={item:'waterstone',to:'clamfort'};Object.assign(SP.clamfort,{evo:{lv:48,to:'tridacna'}});
Object.assign(SP.rageling,{evo:{lv:28,to:'furyape'}});Object.assign(SP.furyape,{evo:{lv:42,to:'wukong'}});
Object.assign(SP.brawnling,{evo:{lv:28,to:'brawnox'}});Object.assign(SP.brawnox,{evo:{trade:true,to:'herakles'}});
Object.assign(SP.bakulet,{evo:{lv:26,to:'baku'}});Object.assign(SP.baku,{evo:{lv:44,to:'yumebaku'}});
Object.assign(SP.slumberkin,{evo:{lv:37,to:'shellslumber'}});Object.assign(SP.shellslumber,{evo:{lv:48,to:'sagebrine'}});
// Codex: renumber line by line again with the new familiars
{const NEWK=['oraclet','augurin','pythia','astrelle','astramer','polaris','finnicorn','seacorn','kelpicorn','hippling','hippocamp','thalassor','clamsprite','clamfort','tridacna','rageling','furyape','wukong','brawnling','brawnox','herakles','bakulet','baku','yumebaku','slumberkin','shellslumber','sagebrine'];
  NEWK.forEach(k=>{SP[k].cdex=Math.floor(SP[k].dex)});
  const pre={};for(const k in SP){const e=SP[k].evo,st=SP[k].stone;if(e)pre[e.to]=k;if(st)pre[st.to]=k}
  const roots=Object.keys(SP).filter(k=>!pre[k]).sort((a,b)=>SP[a].cdex-SP[b].cdex);let n=0;
  roots.forEach(r=>{let c=r,g=0;while(c&&g++<5){SP[c].dex=++n;const e=SP[c].evo,st=SP[c].stone;c=e?e.to:st?st.to:null}});
  CODEX_ORDER.length=0;Object.keys(SP).sort((a,b)=>SP[a].dex-SP[b].dex).forEach(k=>CODEX_ORDER.push(k));
  for(const k in SP){let r=k,st=0;for(let g=0;g<3;g++){const p=Object.keys(SP).find(q=>(SP[q].evo&&SP[q].evo.to===r)||(SP[q].stone&&SP[q].stone.to===r));if(!p)break;r=p;st++}CRY_ROOT[k]={root:r,stage:st}}}
TM_NO.add('oraclet');
// ---------- wild familiars (Red version) ----------
Object.assign(WILD,{
  route24:{rate:25,slots:[[7,'stingrub'],[8,'waxwrap'],[12,'wrenkin'],[12,'mandrakin'],[13,'mandrakin'],[10,'oraclet'],[14,'mandrakin'],[13,'wrenkin'],[8,'oraclet'],[12,'oraclet']]},
  route25:{rate:15,slots:[[8,'stingrub'],[9,'waxwrap'],[13,'wrenkin'],[12,'mandrakin'],[13,'mandrakin'],[12,'oraclet'],[14,'mandrakin'],[10,'oraclet'],[7,'silkshell'],[8,'silkling']]}});
// ---------- items ----------
Object.assign(ITEMS,{ward:{name:'Ward Smoke',ward:100},nugget:{name:'Gold Nugget',use:false,sell:5000},tm11:{name:'Scroll: Bubble Beam',tm:'bubblebeam'},tm28:{name:'Scroll: Dig',tm:'dig'},
  tm45:{name:'Scroll: Stun Bolt',tm:'stunbolt'},tm19:{name:'Scroll: Seismic Toss',tm:'seismictoss'},swanticket:{name:'Sea Swan Ticket',use:false,key:true},thawsalve:{name:'Thaw Salve',price:250,cure:'frz'},
  bikevoucher:{name:'Bike Voucher',use:false,key:true},bicycle:{name:'Bicycle',use:false,key:true}});
const SHOP_AZUR=[['orb','Spirit Orb',200],['tonic','Healing Tonic',300],['ward','Ward Smoke',350],['antidote','Antidote',100],['burnsalve','Burn Salve',250],['wakebell','Wake Bell',200],['stunsalve','Stun Salve',200]];
// Ward Smoke keeps weaker wild familiars away for 100 steps
{const _uo=useItemOutside;useItemOutside=async function(pre){const id=typeof pre==='string'?pre:null;if(id&&ITEMS[id]&&ITEMS[id].ward){if(S.ward>0){await say('','A Ward Smoke is still burning.');return}
    S.items[id]--;S.ward=ITEMS[id].ward;await say('','Ika lit the Ward Smoke. Weak wild familiars will keep away for a while.');saveGame();return}return _uo(pre)}}
{const _b=battle;battle=async function(o){if(o&&o.foe&&!o.trainer&&!o.rival&&S.ward>0&&S.party[0]&&o.foe.lv<S.party[0].lv)return 'run';return _b(o)}}
{let lastT='';const _ws=worldStep;worldStep=function(hx,hz,m){if(S.ward>0&&m){const k=Math.floor(hx/T)+','+Math.floor(hz/T);if(k!==lastT){lastT=k;S.ward--;if(S.ward===0)run(async()=>{await say('','The Ward Smoke burned out.')})}}return _ws(hx,hz,m)}}
// selling at shops (half the buying price; a Gold Nugget fetches 5000)
const PRICE={};[SHOP_CRAG,SHOP_AZUR].forEach(L=>L.forEach(([id,n,p])=>{if(id!=='orb')PRICE[id]=p}));for(const k in ITEMS)if(ITEMS[k].price)PRICE[k]=PRICE[k]||ITEMS[k].price;PRICE.escape=PRICE.escape||550;PRICE.moonstone=2100;PRICE.firestone=PRICE.waterstone=PRICE.stormstone=PRICE.leafstone=2100;PRICE.candy=4800;
const sellPrice=id=>ITEMS[id]&&ITEMS[id].sell?ITEMS[id].sell:PRICE[id]?Math.floor(PRICE[id]/2):0;
{const _sm=shopMenu;shopMenu=async function(clerk,list){faceHero(clerk);while(true){const c=await ask('Shopkeeper','Hi there! May I help you?',['Buy','Sell','Quit']);
  if(c===0){await _sm(clerk,list);return}if(c!==1){await say('Shopkeeper','Please come again!');return}
  const ks=Object.keys(S.items).filter(k=>S.items[k]>0&&sellPrice(k)>0&&!ITEMS[k].tm&&!ITEMS[k].key);if(!ks.length){await say('Shopkeeper','You have nothing I can buy.');continue}
  const k=await ask('Shopkeeper','What would you like to sell?',[...ks.map(id=>({t:ITEMS[id].name,sub:`${sellPrice(id)} coins each · have ${S.items[id]}`})),{t:'Nothing'}]);if(k>=ks.length)continue;
  const id=ks[k],y=await ask('Shopkeeper',`I can pay ${sellPrice(id)} coins for one ${ITEMS[id].name}. OK?`,['Yes','No']);if(y!==0)continue;
  S.items[id]--;S.money+=sellPrice(id);await say('','Ika sold it for '+sellPrice(id)+' coins.');saveGame()}}}
// ---------- models ----------
function azurModel(sp,g,b,u){
  if(sp==='oraclet'||sp==='augurin'||sp==='pythia'){const st=sp==='oraclet'?0:sp==='augurin'?1:2,s=[1,1.25,1.45][st],fur=0xe8c050,arm=0x8a5634;
    ell(fur,0.2*s,0.26*s,0.18*s,0,0.42*s,0,b);ell(arm,0.21*s,0.12*s,0.19*s,0,0.36*s,0,b);ell(fur,0.17*s,0.16*s,0.16*s,0,0.78*s,0.04,b);
    [-1,1].forEach(q=>{cone(0.06*s,0.22*s,fur,q*0.11*s,0.98*s,0,b,0,-q*0.25);ell(st?0x2b1d14:0x2b1d14,0.045*s,st?0.03*s:0.008*s,0.02*s,q*0.06*s,0.8*s,0.17*s,b,false);
      ell(fur,0.06*s,0.14*s,0.06*s,q*0.2*s,0.42*s,0.06,b).rotation.z=q*0.5;ell(fur,0.07*s,0.05*s,0.11*s,q*0.1*s,0.06*s,0.06,b)});
    ell(fur,0.08*s,0.24*s,0.08*s,0,0.3*s,-0.2*s,b).rotation.x=0.7;
    if(st>0){ell(0xd0383a,0.03*s,0.03*s,0.01,0,0.88*s,0.18*s,b,false);const sp1=(q)=>{const gg=new THREE.Group();gg.position.set(q*0.26*s,0.42*s,0.12);b.add(gg);cyl(0.012*s,0.012*s,0.2*s,0xc0c8d0,0,0.1*s,0,gg,6);ell(0xc0c8d0,0.04*s,0.05*s,0.02*s,0,0.22*s,0,gg,false);gg.rotation.z=-q*0.3};sp1(1);if(st>1)sp1(-1)}
    if(st>1)[-1,1].forEach(q=>{const m=ell(0xfaf6ec,0.12,0.025,0.03,q*0.1,0.72*s,0.22*s,b,false);m.rotation.z=q*0.4});
    u.kind=st?'hop':'float';u.h=1.1*s;return true}
  if(sp==='astrelle'||sp==='astramer'||sp==='polaris'){const st=['astrelle','astramer','polaris'].indexOf(sp),col=[0xc89a4a,0x7a5ab0,0xe8c33d][st];const o=new THREE.Group();o.position.y=0.55;b.add(o);u.star=o;
    const star=(r,rot,c,z)=>{const gg=new THREE.Group();gg.rotation.z=rot;gg.position.z=z;o.add(gg);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const arm=cone(0.12*r,0.42*r,c,Math.sin(a)*0.22*r,Math.cos(a)*0.22*r,0,gg);arm.rotation.z=-a}ell(c,0.18*r,0.18*r,0.08*r,0,0,0,gg);return gg};
    star(1,0,col,0);if(st>0)star(0.95,Math.PI/5,col,-0.08);if(st>1)star(0.8,Math.PI/10,0xfff2c0,-0.16);
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(0.09,0),new THREE.MeshToonMaterial({color:st===1?0xd04a8a:0xd03a3a,emissive:st===2?0x8a7a3a:0x5a1a1a,gradientMap:gm}));gem.position.z=0.08;o.add(gem);
    u.kind='star';u.h=1.0;return true}
  if(sp==='finnicorn'||sp==='seacorn'||sp==='kelpicorn'){const st=['finnicorn','seacorn','kelpicorn'].indexOf(sp),s=[1,1.35,1.6][st],c=[0xf4f0ea,0xe8783a,0x3a8a7a][st],sp2=[0xe8783a,0xf4f0ea,0x9ad0b0][st];
    ell(c,0.13*s,0.24*s,0.32*s,0,0.42*s,0,b);for(let i=0;i<3;i++)ell(sp2,0.135*s,0.08*s,0.06*s,0,0.45*s,0.12*s-i*0.12*s,b,false);
    [-1,1].forEach(q=>{famEye(b,q*0.11*s,0.5*s,0.2*s,0.8*s);const f=ell(sp2,0.02*s,0.1*s,0.12*s,q*0.12*s,0.34*s,0.04,b);f.rotation.z=q*0.6});
    cone(0.035*s,0.26*s,0xf0e0c0,0,0.66*s,0.22*s,b,0.7);const dor=ell(sp2,0.02*s,0.14*s,0.16*s,0,0.68*s,-0.04,b);dor.rotation.x=-0.3;
    const tail=new THREE.Group();tail.position.set(0,0.42*s,-0.32*s);b.add(tail);u.tail=tail;[-1,1].forEach(q=>{const t=ell(sp2,0.02*s,0.18*s,0.12*s,0,q*0.12*s,-0.08*s,tail);t.rotation.x=q*0.7});
    if(st===2){for(let i=0;i<6;i++){const m=ell(0x3f7a3a,0.03,0.16,0.05,0,0.62*s-i*0.03,0.1-i*0.12,b);m.rotation.x=-0.5}}
    u.kind='swim';u.h=0.95*s;return true}
  if(sp==='hippling'||sp==='hippocamp'||sp==='thalassor'){const st=['hippling','hippocamp','thalassor'].indexOf(sp),s=[1,1.4,1.7][st],c=[0x6fb4ea,0x3f84ba,0x3a5aa8][st];
    ell(c,0.14*s,0.26*s,0.14*s,0,0.48*s,0,b);ell(0xf0e0a8,0.09*s,0.2*s,0.06*s,0,0.46*s,0.09*s,b,false);ell(c,0.12*s,0.12*s,0.13*s,0,0.8*s,0.04,b);
    const sn=cyl(0.04*s,0.05*s,0.18*s,c,0,0.78*s,0.18*s,b,8);sn.rotation.x=Math.PI/2;[-1,1].forEach(q=>famEye(b,q*0.08*s,0.84*s,0.1*s,0.8*s));
    const tl=mesh(new THREE.TorusGeometry(0.1*s,0.04*s,6,14,Math.PI*1.4),mc(c));tl.position.set(0,0.16*s,-0.05);tl.rotation.y=Math.PI/2;b.add(tl);
    const fin=new THREE.Mesh(new THREE.CircleGeometry(0.12*s,8),new THREE.MeshToonMaterial({color:st?0xf0e0a8:0xf4f4f4,side:THREE.DoubleSide,gradientMap:gm}));fin.position.set(0,0.5*s,-0.14*s);fin.rotation.y=Math.PI/2;b.add(fin);
    if(st>0)for(let i=0;i<4;i++)cone(0.03*s,0.12*s,0xf0e0a8,0,0.4*s+i*0.12*s,-0.13*s,b,-1.2);
    if(st>1){[-1,1].forEach(q=>cone(0.04*s,0.2*s,0xf0e0a8,q*0.08*s,0.98*s,-0.02,b,-0.3,-q*0.4))}
    u.kind='swim';u.h=1.1*s;return true}
  if(sp==='clamsprite'||sp==='clamfort'||sp==='tridacna'){const st=['clamsprite','clamfort','tridacna'].indexOf(sp),s=[1,1.4,1.6][st],c=[0x8a5ab0,0x4a3a6a,0x2fa8a0][st];
    const top=mesh(new THREE.SphereGeometry(0.3*s,16,8,0,Math.PI*2,0,Math.PI/2),mc(c));top.position.y=0.32*s;top.rotation.x=-0.35;b.add(top);
    const bot=mesh(new THREE.SphereGeometry(0.3*s,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),mc(c));bot.position.y=0.3*s;bot.rotation.x=0.2;b.add(bot);
    ell(0x1a1424,0.22*s,0.1*s,0.2*s,0,0.31*s,0.06,b,false);ell(st===1?0xc8c8d8:0xd8d0e8,0.1*s,0.1*s,0.08*s,0,0.32*s,0.12*s,b);[-1,1].forEach(q=>famEye(b,q*0.04*s,0.35*s,0.19*s,0.5*s));
    if(st===0){const t=ell(0xd06a8a,0.06,0.02,0.1,0,0.26,0.3,b,false)}
    if(st>0)for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const sp3=cone(0.05*s,0.2*s,st===1?0x6a5a8a:0x7ad0c0,Math.cos(a)*0.24*s,0.42*s+Math.sin(a)*0.04,Math.sin(a)*0.2*s-0.04,b,-0.6,Math.cos(a)*0.6)}
    if(st===2){for(let i=0;i<5;i++){const w=ell(0xb8f0e8,0.08*s,0.03*s,0.04*s,(i-2)*0.1*s,0.32*s+Math.sin(i)*0.02,0.26*s,b,false)}}
    u.kind='blob2';u.h=0.7*s;return true}
  if(sp==='rageling'||sp==='furyape'||sp==='wukong'){const st=['rageling','furyape','wukong'].indexOf(sp),s=[1,1.3,1.45][st],c=[0xe8d8b8,0xe0d0b0,0xc89a5a][st];
    ell(c,0.3*s,0.3*s,0.28*s,0,0.42*s,0,b);ell(0xe8b8a0,0.1*s,0.08*s,0.05*s,0,0.42*s,0.27*s,b,false);ell(0x8a5a4a,0.03*s,0.02*s,0.01,0,0.43*s,0.31*s,b,false);
    [-1,1].forEach(q=>{const e=famEye(b,q*0.1*s,0.56*s,0.24*s,0.75*s);ell(0x3a2418,0.07*s,0.015*s,0.02*s,q*0.1*s,0.64*s,0.25*s,b,false).rotation.z=-q*0.4;ell(c,0.08*s,0.08*s,0.04*s,q*0.3*s,0.62*s,0,b);
      ell(0x8a7a6a,0.05*s,0.16*s,0.05*s,q*0.32*s,0.32*s,0.05,b).rotation.z=q*0.5;ell(0x8a7a6a,0.06*s,0.08*s,0.07*s,q*0.12*s,0.06*s,0.04,b)});
    if(st===1)[-1,1].forEach(q=>{const sh=mesh(new THREE.TorusGeometry(0.06*s,0.015*s,6,12),mc(0x9aa2aa));sh.position.set(q*0.38*s,0.22*s,0.08);b.add(sh)});
    if(st===2){const ring=mesh(new THREE.TorusGeometry(0.2*s,0.025*s,6,18),mc(0xf0cf86));ring.rotation.x=Math.PI/2.2;ring.position.set(0,0.7*s,0.02);b.add(ring);
      const staff=cyl(0.025,0.025,1.4*s,0xd04030,0.45*s,0.6*s,0.1,b,8);staff.rotation.z=0.25;[-1,1].forEach(q=>cyl(0.04,0.04,0.08,0xf0cf86,0.45*s-Math.sin(0.25)*q*0.7*s,0.6*s+Math.cos(0.25)*q*0.7*s,0.1,b,8));
      const cl=ell(0xf4f4f4,0.5*s,0.1*s,0.4*s,0,0.03,0,b,false);cl.material=new THREE.MeshToonMaterial({color:0xf8f8ff,transparent:true,opacity:0.85,gradientMap:gm});ell(0x8a5a2a,0.06,0.3*s,0.06,0,0.36*s,-0.3*s,b).rotation.x=0.8}
    u.kind='hop';u.h=0.85*s;return true}
  if(sp==='brawnling'||sp==='brawnox'||sp==='herakles'){const st=['brawnling','brawnox','herakles'].indexOf(sp),s=[1,1.25,1.4][st],c=[0x9aa8c0,0x8a9ab0,0x7a8aa8][st];
    ell(c,0.2*s,0.24*s,0.15*s,0,0.48*s,0,b);ell(c,0.15*s,0.15*s,0.14*s,0,0.82*s,0.02,b);[-1,1].forEach(q=>{famEye(b,q*0.06*s,0.86*s,0.13*s,0.7*s);ell(c,0.07*s,0.18*s,0.07*s,q*0.24*s,0.5*s,0.04,b).rotation.z=q*0.35;ell(c,0.07*s,0.18*s,0.07*s,q*0.1*s,0.15*s,0,b);ell(c,0.07*s,0.04*s,0.1*s,q*0.1*s,0.03,0.04,b)});
    for(let i=0;i<3;i++)cone(0.025*s,0.1*s,0xc8d0e0,(i-1)*0.05*s,0.98*s,-0.03,b,-0.3);
    if(st>0)bx(0.42*s,0.06*s,0.32*s,0xe8c33d,0,0.36*s,0,b,0,false);
    if(st===2){[-1,1].forEach(q=>ell(c,0.06*s,0.16*s,0.06*s,q*0.26*s,0.36*s,0.08,b).rotation.z=q*0.9);const pelt=ell(0xc89a4a,0.26*s,0.12*s,0.22*s,0,0.98*s,-0.05,b);ell(0xa0702a,0.3*s,0.2*s,0.05*s,0,0.7*s,-0.16*s,b)}
    u.kind='hop';u.h=1.05*s;return true}
  if(sp==='bakulet'||sp==='baku'||sp==='yumebaku'){const st=['bakulet','baku','yumebaku'].indexOf(sp),s=[1,1.3,1.5][st],c=[0xe8c050,0xe8c050,0xb8a0d8][st],b2=[0x8a5634,0x8a5634,0x5a4a8a][st];
    ell(c,0.22*s,0.26*s,0.2*s,0,0.46*s,0,b);ell(b2,0.23*s,0.12*s,0.21*s,0,0.32*s,0,b);ell(c,0.17*s,0.15*s,0.16*s,0,0.82*s,0.03,b);
    const tr=cyl(0.04*s,0.05*s,0.2*s,c,0,0.74*s,0.2*s,b,8);tr.rotation.x=1.2;[-1,1].forEach(q=>{ell(0x2b1d14,0.04*s,0.01*s,0.02,q*0.07*s,0.86*s,0.15*s,b,false);ell(c,0.06*s,0.06*s,0.03*s,q*0.15*s,0.95*s,0,b);ell(c,0.06*s,0.15*s,0.06*s,q*0.24*s,0.46*s,0.04,b).rotation.z=q*0.4;ell(b2,0.07*s,0.1*s,0.08*s,q*0.1*s,0.08*s,0.03,b)});
    if(st>0){const ruff=mesh(new THREE.TorusGeometry(0.17*s,0.06*s,8,16),mc(0xfaf6ec));ruff.rotation.x=Math.PI/2;ruff.position.y=0.68*s;b.add(ruff);
      const pd=new THREE.Group();pd.position.set(0.3*s,0.5*s,0.1);b.add(pd);u.pend=pd;cyl(0.005,0.005,0.3*s,0xd8d8d8,0,-0.15*s,0,pd,4);const coin=cyl(0.05*s,0.05*s,0.01,0xe8c33d,0,-0.3*s,0,pd,12);coin.rotation.x=Math.PI/2}
    if(st===2){const moon=mesh(new THREE.TorusGeometry(0.12,0.03,6,14,Math.PI*1.3),mc(0xfff2c0));moon.position.set(0,1.32*s/1.5*1.1,0);b.add(moon);for(let i=0;i<4;i++){const cl=ell(0xf8f4ff,0.18,0.08,0.14,Math.cos(i*1.6)*0.36*s,0.05,Math.sin(i*1.6)*0.3*s,b,false)}}
    u.kind='hop';u.h=1.05*s;return true}
  if(sp==='slumberkin'||sp==='shellslumber'||sp==='sagebrine'){const st=['slumberkin','shellslumber','sagebrine'].indexOf(sp),s=[1,1.25,1.35][st],c=0xf2a0b8,cr=0xf4e8d0;
    const shell=(par,x,y,z,r)=>{const sh=mesh(new THREE.ConeGeometry(r,r*2.2,10),mc(0xb8b0a8));sh.position.set(x,y,z);par.add(sh);for(let i=0;i<3;i++){const ring=mesh(new THREE.TorusGeometry(r*(0.8-i*0.22),r*0.08,5,12),mc(0x8a8278));ring.rotation.x=Math.PI/2;ring.position.set(x,y-r*0.6+i*r*0.5,z);par.add(ring)}return sh};
    if(st===0){ell(c,0.3*s,0.22*s,0.36*s,0,0.28*s,0,b);u.legs=[];[[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([a,c2])=>{u.legs.push(ell(c,0.07,0.09,0.07,a*0.18,0.08,c2*0.22,b))});
      const hd=ell(c,0.22,0.2,0.2,0,0.4,0.36,b);ell(cr,0.15,0.08,0.08,0,0.32,0.5,b,false);[-1,1].forEach(q=>{ell(0x2b1d14,0.035,0.01,0.02,q*0.09,0.46,0.52,b,false);ell(c,0.06,0.08,0.05,q*0.14,0.58,0.32,b)});
      const tl=cyl(0.05,0.08,0.6,c,0,0.3,-0.55,b,8);tl.rotation.x=1.2;ell(0xfaf6ec,0.06,0.06,0.06,0,0.18,-0.82,b,false);u.kind='walk4';u.h=0.7;return true}
    ell(c,0.26*s,0.32*s,0.24*s,0,0.48*s,0,b);ell(cr,0.18*s,0.24*s,0.08*s,0,0.44*s,0.18*s,b,false);ell(c,0.18*s,0.16*s,0.18*s,0,0.86*s,0.06,b);ell(cr,0.12*s,0.06*s,0.06*s,0,0.8*s,0.2*s,b,false);
    [-1,1].forEach(q=>{ell(0x2b1d14,0.03*s,0.008*s,0.02,q*0.07*s,0.9*s,0.21*s,b,false);ell(c,0.06*s,0.16*s,0.06*s,q*0.28*s,0.5*s,0.04,b).rotation.z=q*0.4;ell(c,0.08*s,0.08*s,0.12*s,q*0.12*s,0.06*s,0.06,b)});
    const tl=cyl(0.05*s,0.07*s,0.5*s,c,0,0.25*s,-0.3*s,b,8);tl.rotation.x=1.0;
    if(st===1){const sh=shell(b,0,0.12*s,-0.6*s,0.16*s);sh.rotation.x=-Math.PI/2}
    else{const sh=shell(b,0,1.08*s,0.02,0.14*s);sh.rotation.x=0.2;const cl=new THREE.Mesh(new THREE.CylinderGeometry(0.3*s,0.36*s,0.5*s,14,1,true),new THREE.MeshToonMaterial({color:0x7a5ab0,side:THREE.DoubleSide,gradientMap:gm}));cl.position.y=0.4*s;b.add(cl);ell(0xd03a3a,0.04*s,0.04*s,0.04*s,0,1.12*s,0.12*s,b,false)}
    u.kind='hop';u.h=1.1*s;return true}
  return false}
const AZUR_SP=new Set(['oraclet','augurin','pythia','astrelle','astramer','polaris','finnicorn','seacorn','kelpicorn','hippling','hippocamp','thalassor','clamsprite','clamfort','tridacna','rageling','furyape','wukong','brawnling','brawnox','herakles','bakulet','baku','yumebaku','slumberkin','shellslumber','sagebrine']);
{const _mf=makeFamiliar;makeFamiliar=function(sp){if(!AZUR_SP.has(sp))return _mf(sp);const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[]};g.userData=u;azurModel(sp,g,b,u);addOutlines(g);return g}}
{const _af=animFam;animFam=function(g,t,moving){const u=g.userData;if(!u||!u.b)return _af(g,t,moving);const b=u.b;
  if(u.kind==='star'){u.star.rotation.z=t*(moving?6:1.2);b.position.y=Math.sin(t*2)*0.05;return}
  if(u.kind==='swim'){b.position.y=0.15+Math.sin(t*2.2)*0.07;b.rotation.y=Math.sin(t*1.3)*0.15;if(u.tail)u.tail.rotation.y=Math.sin(t*(moving?12:5))*0.5;return}
  if(u.kind==='blob2'){const k=Math.sin(t*(moving?8:2));b.scale.set(1+k*0.04,1-k*0.05,1+k*0.04);b.position.y=moving?Math.abs(Math.sin(t*8))*0.06:0;return}
  _af(g,t,moving);if(u.pend)u.pend.rotation.z=Math.sin(t*3)*0.5}}
// ---------- the Tide Crystal ----------
CRYSTALS.tide={name:'Tide Crystal',col:0x3fb8e8,i:1};
{const _ac=applyCrystals;applyCrystals=function(){_ac();const tide=(S.badges||[]).includes('tide');
  // Tide: the cloak trim takes the colour of deep water, and a little water drop hangs from the hat
  if(!OUTFIT.drop){const d=new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),crystalMesh(0x3fb8e8).material);d.scale.set(1,1.4,1);d.position.set(0.14,0.06,0.12);OUTFIT.hat.add(d);OUTFIT.drop=d}
  OUTFIT.drop.visible=tide;if(OUTFIT.trim){if(!OUTFIT.trim.userData.m0)OUTFIT.trim.userData.m0=OUTFIT.trim.material;OUTFIT.trim.material=tide?mat(0x3fa8d8):OUTFIT.trim.userData.m0}}}
// ---------- Azurmere people and places ----------
talk(azGuard1,sayLine('Police','The people here were robbed. It\'s obvious the Nightcloaks are behind this! Even the town watch has trouble with them.'));
talk(azGuard2,sayLine('Police','We\'re guarding the front. They must have got in some other way…'));
talk(azCoolM,sayLine('Keeper','You\'re a keeper too? Collecting, battling… it\'s a tough life.'));
talk(azNerd1,sayLine('Man','That bush in front of the shop is in the way. There might be a way around.'));
talk(azNerd2,sayLine('Man','You\'re filling in a Grimoire? That sounds amusing.'));
talk(azCoolF2,sayLine('Girl','I want a bright red Bicycle! I\'ll keep it at home so it won\'t get dirty!'));
talk(azCaveGuard,sayLine('Man','This is Azurmere Cave! Horribly strong familiars live in there! Only the champion of the Keeper Summit is allowed in!'));
// the girl and her Shellslumber that won't listen
const azSlow=(()=>{const g=makeFamiliar('shellslumber'),p=tp('azur',28,26);g.position.set(p.x,0,p.z);g.rotation.y=0;scene.add(g);circs.push({room:'out',x:p.x,z:p.z,r:0.5});return g})();
talk(azCoolF1,async()=>{const L=[['Shellslumber, use Sonic Boom! Come on, Shellslumber, pay attention!','Shellslumber took a snooze…'],['Shellslumber, punch! No! You blew it again!','Shellslumber is loafing around…'],['Shellslumber, withdraw! No! That\'s wrong!','Shellslumber turned away…']][(Math.random()*3)|0];
  await say('Girl',L[0]);await say('',L[1]);await say('Girl','It\'s so hard to control familiars! Whether they listen depends on how good a keeper you are!')});
addInter('out',P(azSlow.position.x,azSlow.position.z),'Look',sayLine('','Shellslumber is loafing around…'),1.3);
addInter('out',SIGN_AZ.position,'Read',sayLine('','AZURMERE — A mysterious, blue aura surrounds it.'),1.7);
addInter('out',SIGN_AZTIPS.position,'Read',sayLine('','KEEPER TIPS — Familiars only obey keepers they respect. Guild Crystals show how much you have learned.'),1.7);
addInter('out',SIGN_AZGUILD.position,'Read',sayLine('','AZURMERE KEEPER GUILD — Leader: Nerissa, the mermaid of the mere!'),1.7);
addInter('out',SIGN_BILL.position,'Read',sayLine('','SEA COTTAGE — Tobin lives here!'),1.7);
[azHouse2,azHouseNE,azHouseS1,azHouseS2].forEach(h=>addInter('out',P(h.door.x,h.door.z-0.2),'Knock',sayLine('','It\'s locked. Nobody seems to be home.'),1.0));
// Healing Hall, shop, bike shop, houses
talk(HH4.healer,()=>healAt(HH4.healer,'hall4'),2.4);
addInter('hh4',P(HH4.vault.x,HH4.vault.z),'Check',vaultUse,1.4);
talk(HH4.nerd,sayLine('Man','That Tobin! I heard he\'ll do whatever it takes to see rare familiars!'));
talk(HH4.gent,sayLine('Gentleman','Have you heard about Tobin? Everyone calls him a familiar fanatic! I think people are just jealous.'));
talk(SH3.clerk,()=>shopMenu(SH3.clerk,SHOP_AZUR),2.2);
talk(SH3.boy,sayLine('Boy','Ward Smoke keeps weak familiars away. Handy if you just want to get somewhere!'));
talk(SH3.girl,sayLine('Girl','Have you seen the Guild? Nerissa keeps her familiars in a real pool!'));
talk(BK.clerk,async()=>{faceHero(BK.clerk);if(S.items.bicycle){await say('Clerk','How do you like your new Bicycle? You can ride it on roads and in caves!');return}
  await say('Clerk','Hi! Welcome to our Bike Shop. Have we got just the bike for you!');
  if(S.items.bikevoucher){await say('Clerk','Oh, that\'s… a Bike Voucher! OK! Here you go!');S.items.bikevoucher=0;S.items.bicycle=1;await say('','Ika exchanged the Bike Voucher for a Bicycle.');saveGame();return}
  const c=await ask('Clerk','It\'s a cool bike! Do you want it? Only 1,000,000 coins!',['Yes','No']);if(c===0&&S.money<1000000){await say('Clerk','Sorry! You can\'t afford it!')}await say('Clerk','Come back again some time!')},2.2);
talk(BK.woman,sayLine('Woman','A plain town bike is good enough for me! You can\'t put a shopping basket on a mountain bike!'));
talk(BK.boy,sayLine('Boy','These bikes are cool, but they\'re way too expensive!'));
talk(BH.man,async()=>{const own=(S.badges||[]).filter(k=>CRYSTALS[k]);if(!own.length){await say('Man','Guild Crystals are owned only by skilled keepers. Come back when you have one!');return}
  await say('Man','Guild Crystals are owned only by skilled keepers. I see you have at least one. Those crystals hold amazing secrets!');
  const INFO={crag:'The Crag Crystal makes your familiars hit a little harder. Its light can also brighten dark places.',tide:'The Tide Crystal makes familiars up to level 30 respect you. One day it will also let you cut down small trees outside of battle.'};
  while(true){const ks=Object.keys(CRYSTALS);const c=await ask('Man','Now then… which crystal should I describe?',[...ks.map(k=>({t:CRYSTALS[k].name,sub:(S.badges||[]).includes(k)?'Owned':'Not yet'})),{t:'No thanks'}]);if(c>=ks.length)break;
    await say('Man',INFO[ks[c]]||'That one is still a mystery to me.')}await say('Man','Come visit me any time you wish.')});
talk(TH.granny,sayLine('Old woman','My husband likes trading familiars. If you\'re a collector, would you please trade with him one day?'));
talk(TH.grandpa,sayLine('Old man','Trading familiars with other keepers… that\'s the real joy of it! I\'m still looking for a partner.'));
talk(RH.guru,async()=>{if(S.beat.azthief){await say('Old man','I figure what\'s lost is lost! I decided to teach Molekin how to dig without a scroll!');return}
  await say('Old man','Those miserable Nightcloaks! Look what they did here! They stole a spell scroll for teaching familiars how to Dig! That cost me a bundle, it did!')});
talk(RH.girl,sayLine('Girl','The Nightcloaks must be trying to dig their way into no good!'));
addInter('rh',P(RH.cx,RH.cz-RH.d/2+0.7),'Look',sayLine('','The Nightcloaks left a way out!'),1.0);
// ---------- the thief in the back yard (TM28) ----------
function thiefSees(){if(S.beat.azthief||where!=='out')return false;const n=azThief.p.position,dx=hero.position.x-n.x,dz=hero.position.z-n.z;return Math.abs(dx)<0.8&&Math.abs(dz)<1.7}
async function thiefEvent(){HV.x=HV.z=0;const n=azThief;faceHero(n);heroFace(n.p.position.x,n.p.position.z);await bang(n);
  await say('Nightcloak','Hey! Stay out! It\'s not your yard! Huh? Me? I\'m an innocent bystander! Don\'t you believe me?');
  const r=await battle({trainer:{name:'Nightcloak',npc:n,party:[mkMon('brawnling',17),mkMon('bakulet',17)],base:30,win:'Stop! I give up! I\'ll leave quietly!'}});
  if(r!=='win'){if(r==='lose')await blackout();return}
  S.beat.azthief=true;await say('Nightcloak','OK! I\'ll return the scroll I stole!');S.items.tm28=(S.items.tm28||0)+1;typeof jingle==='function'&&jingle('item');await say('','Ika recovered the Scroll: Dig!');
  await say('Nightcloak','I better get moving! Bye!');const p=tp('azur',33,8);await walkTo(n,p.x,p.z,4);setHidden(n,true);saveGame()}
talk(azThief,async()=>{if(!S.beat.azthief)await thiefEvent()});
// ---------- Corwin on the bridge ----------
async function azRivalEvent(){HV.x=HV.z=0;const top=tp('azur',20,2);setHidden(corwin,false);moveNPC(corwin,'out',top.x+0.75,top.z,0);corwin.hold=false;
  await say('Corwin','Yo! Ika!');await walkTo(corwin,hero.position.x,hero.position.z-1.3,4);faceHero(corwin);heroFace(corwin.p.position.x,corwin.p.position.z);
  await say('Corwin',"You're still struggling along back here? I'm doing great! I've befriended a bunch of strong, clever familiars!");
  await say('Corwin','Here, let me see what you\'ve got, Ika!');
  const r=await battle({trainer:{name:'Corwin',npc:corwin,party:[mkMon('wrenwarden',18),mkMon('oraclet',15),mkMon('tessling',15),mkMon(S.rival,17)],base:35,win:'Hey! Take it easy! You won already!',lose:'Heh! You\'re no match for my genius!'}});
  S.azrival=true;
  if(r==='win'){await say('Corwin','Hey, guess what? I went to Tobin\'s and got him to show me his rare familiars! That added a lot of pages to my Grimoire!');
    await say('Corwin','Tobin is world famous as a familiar collector. He invented the Sanctum vault you use to store familiars! Go and thank him!');
    await say('Corwin','Well, I better get rolling! Smell ya later!');await walkTo(corwin,hero.position.x+1.4,hero.position.z,4);const s=tp('azur',21,30);await walkTo(corwin,s.x,s.z,5);setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);saveGame()}
  else{setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);await blackout()}}
// ---------- Goldspan Bridge prize and the recruiter ----------
const BRIDGE5=['r24a','r24b','r24c','r24d','r24e'];
function recruiterSees(){if(S.beat.r24rec||where!=='out')return false;const m=mapAt(hero.position.x,hero.position.z);if(!m||m.id!=='route24')return false;
  const n=r24Recruiter.p.position;return Math.abs(hero.position.z-n.z)<0.8&&hero.position.x<n.x&&n.x-hero.position.x<2.2}
async function recruiterEvent(){HV.x=HV.z=0;const n=r24Recruiter;faceHero(n);heroFace(n.p.position.x,n.p.position.z);
  if(BRIDGE5.every(k=>S.beat[k])&&!S.items.nugget&&!S.gotNugget){await say('Man','Congratulations! You beat our five contest keepers! You just earned a fabulous prize!');S.items.nugget=(S.items.nugget||0)+1;S.gotNugget=true;typeof jingle==='function'&&jingle('item');await say('','Ika received a Gold Nugget!')}
  await say('Man','By the way, would you like to join the Nightcloaks? We\'re a group dedicated to evil using familiars!');
  const c=await ask('Man','Want to join?',['Yes','No']);await say('Man',c===0?'Ha! Nice try. You need convincing anyway! I\'ll make you an offer you can\'t refuse!':'Come on, join us! OK, you need convincing! I\'ll make you an offer you can\'t refuse!');
  const r=await battle({trainer:{name:'Nightcloak',npc:n,party:[mkMon('nagling',15),mkMon('strixling',15)],base:30,win:'Arrgh! You are good!'}});
  if(r==='win'){S.beat.r24rec=true;await say('Nightcloak','With your ability, you could become a top leader in the Nightcloaks!');saveGame()}else if(r==='lose')await blackout()}
talk(r24Recruiter,async()=>{if(!S.beat.r24rec){await recruiterEvent();return}await say('Nightcloak','With your ability, you could become a top leader in the Nightcloaks!')});
{const _ws=worldStep;worldStep=function(hx,hz,m){
  if(m&&m.id==='azur'&&!S.azrival&&S.r22){const p=tp('azur',20,6);if(Math.abs(hz-p.z)<0.7&&hx>p.x-0.8&&hx<p.x+2.3){run(azRivalEvent);return true}}
  if(thiefSees()){run(thiefEvent);return true}
  if(recruiterSees()){run(recruiterEvent);return true}
  return _ws(hx,hz,m)}}
// ---------- the Guild ----------
const NERISSA_TEAM=()=>{const a=mkMon('astrelle',18),b=mkMon('astramer',21);a.moves=[{id:'headbump',pp:35},{id:'waterjet',pp:25}];b.moves=[{id:'headbump',pp:35},{id:'waterjet',pp:25},{id:'bubblebeam',pp:20}];return[a,b]};
const GY2T=[{id:'gy2a',room:'gy2',home:{x:GY2.t1.p.position.x,z:GY2.t1.p.position.z},npc:GY2.t1,dir:'right',sight:3,cls:'Junior keeper',base:20,party:[['finnicorn',19]],text:["I'm more than good enough for you! Nerissa can wait!","You overwhelmed me!","You have to face other keepers to find out how good you really are."]},
  {id:'gy2b',room:'gy2',home:{x:GY2.t2.p.position.x,z:GY2.t2.p.position.z},npc:GY2.t2,dir:'left',sight:3,cls:'Swimmer',base:5,party:[['hippling',16],['clamsprite',16]],text:["Splash! I'm first up! Let's do it!","That can't be!","Nerissa is going to keep improving! She won't lose to someone like you!"]}];
GY2T.forEach(t=>{t.npc.hold=true;t.npc.ry0=t.npc.p.rotation.y;talk(t.npc,async()=>{if(!S.beat[t.id]){await trainerEvent(t);return}await say(t.cls,t.text[2])})});
{const _rs=roomStep;roomStep=function(){if(where==='gy2')for(const t of GY2T){if(S.beat[t.id])continue;const n=t.npc.p.position,dx=hero.position.x-n.x,dz=hero.position.z-n.z,R=t.sight*1.1+0.3;
    if((t.dir==='right'&&dx>0&&dx<R&&Math.abs(dz)<1.1)||(t.dir==='left'&&dx<0&&-dx<R&&Math.abs(dz)<1.1)){run(()=>trainerEvent(t));return}}return _rs()}}
async function nerissaTalk(){const n=GY2.leader;
  if(hasBadge('tide')){await say('Nerissa','The Tide Crystal suits you. Keep it shining!');return}
  await say('Nerissa','Hi, you\'re a new face! Keepers who want to go far need a policy about familiars!');
  await say('Nerissa','What\'s your approach when you befriend a familiar? My policy is an all-out offence with Water familiars!');
  const r=await battle({trainer:{name:'Nerissa',npc:n,party:NERISSA_TEAM(),base:99,win:'Wow! You\'re too much!',lose:'The tide always comes back in. Try again!'}});
  if(r!=='win'){if(r==='lose')await blackout();return}
  S.beat.gy2a=S.beat.gy2b=true;
  await say('Nerissa','All right! You can have the Tide Crystal to show you beat me!');await crystalAward('tide');await say('','Ika received the Tide Crystal!');
  await say('Nerissa','The Tide Crystal makes familiars up to level 30 respect you — even ones you got in a trade! One day it will let you cut down small trees, too.');
  await say('Nerissa','You can also have my favourite scroll!');S.items.tm11=(S.items.tm11||0)+1;await say('','Ika received the Scroll: Bubble Beam!');
  await say('Nerissa','It teaches Bubble Beam! Use it on a Water familiar!');saveGame()}
talk(GY2.leader,nerissaTalk,1.9);
talk(GY2.guide,async()=>{if(hasBadge('tide')){await say('Guide','You beat Nerissa! What did I tell you? You and me, kid, we make a pretty darn good team!');return}
  await say('Guide','Yo! Champ in the making! Here\'s my advice! The leader, Nerissa, uses Water familiars!');
  await say('Guide','You can drain their water with Grass familiars! Or zap them with Storm familiars!')});
addInter('gy2',P(GY2.statue[0].x,GY2.statue[0].z+0.6),'Read',async()=>{await say('','AZURMERE KEEPER GUILD — Leader: Nerissa');await say('',hasBadge('tide')?'Winning keepers: Corwin, Ika':'Winning keepers: Corwin')},1.2);
addInter('gy2',P(GY2.statue[1].x,GY2.statue[1].z+0.6),'Read',async()=>{await say('','AZURMERE KEEPER GUILD — Leader: Nerissa');await say('',hasBadge('tide')?'Winning keepers: Corwin, Ika':'Winning keepers: Corwin')},1.2);
// ---------- Tobin's Sea Cottage (Bill) ----------
const tobinFam=(()=>{const g=makeFamiliar('moonkin');g.scale.setScalar(1.35);g.position.set(TB.cx+0.2,0,TB.cz+0.4);g.rotation.y=0;scene.add(g);circs.push({room:'tb',x:TB.cx+0.2,z:TB.cz+0.4,r:0.5});return g})();
function tobinState(){const done=!!S.tobin;tobinFam.visible=!done&&where==='tb';setHidden(TB.bill,!done)}
async function tobinFamTalk(){if(S.tobin)return;await say('Moonkin?','Hiya! I\'m a familiar… …No I\'m not! Call me Tobin! I\'m a true familiar fanatic!');
  await say('Tobin','Hey! What\'s with that sceptical look? I\'m not joking! I messed up an experiment and got merged with a familiar!');
  const c=await ask('Tobin','So, how about it? Help me out here!',['Yes','No']);if(c!==0)await say('Tobin','No?! Come on, you\'ve got to help a guy in deep trouble! What do you say? Please? OK? All right!');
  await say('Tobin','When I\'m in the teleporter, go to my machine and run the Spirit Separator!');
  await tween(1.2,k=>{tobinFam.position.x=TB.cx+0.2+(TB.podL.x-TB.cx-0.2)*k;tobinFam.position.z=TB.cz+0.4+(TB.podL.z+0.6-TB.cz-0.4)*k});tobinFam.visible=false;S.tobinPod=true;saveGame()}
addInter('tb',P(TB.cx+0.2,TB.cz+0.4),'Talk',tobinFamTalk,1.4,()=>!S.tobin&&!S.tobinPod);
async function tobinPC(){if(S.tobin){await say('','Tobin\'s machine. A list of rare familiars scrolls past on the screen…');return}
  if(!S.tobinPod){await say('','A strange machine covered in switches. Better not touch it.');return}
  await say('','Ika ran the Spirit Separator!');typeof sfx==='function'&&sfx('zap');await fadeTo(1);await wait(500);S.tobin=true;tobinState();await fadeTo(0);
  await say('Tobin','Yeehah! Thanks, friend! I owe you one!');await say('Tobin','So, did you come to see my collection? You didn\'t? That\'s a bummer. I\'ve got to thank you… Oh, here, maybe this\'ll do.');
  S.items.swanticket=1;typeof jingle==='function'&&jingle('item');await say('','Ika received a Sea Swan Ticket!');
  await say('Tobin','That cruise ship, the Sea Swan, is in port down south. Its passengers are all keepers! They invited me to their party, but I can\'t stand fancy do\'s. Why don\'t you go instead of me?');saveGame()}
addInter('tb',P(TB.pc.x,TB.pc.z+0.6),'Use',tobinPC,1.3);
talk(TB.bill,sayLine('Tobin','Look, friend, just check out some of my rare familiars on my machine!'));
{const _aw=applyWorldState;applyWorldState=function(){_aw();tobinState();setHidden(azThief,!!S.beat.azthief);setHidden(r24Recruiter,false)}}
{const _o=onTick;onTick=function(dt,t){_o(dt,t);if(where==='tb'&&!S.tobin&&!S.tobinPod){tobinFam.visible=true;animFam(tobinFam,t,false)}else if(where==='tb')tobinFam.visible=false;if(where==='out')animFam(azSlow,t,false)}}
tobinState();
// ---------- music and map ----------
SONGS.azur={bpm:120,chords:'C Am F G C Em F G',bass:'walk',arp:'up',drum:'march',harm:true,
  mel:'E5/4 G5/2 E5/2 D5/4 C5/4 A4/4 C5/2 E5/2 A5/8 F5/4 A5/2 G5/2 F5/4 C5/4 D5/4 G5/4 B5/4 D6/4 C6/4 G5/2 E5/2 C5/8 B5/4 G5/4 E5/4 B4/4 A5/4 F5/2 A5/2 C6/8 B5/2 A5/2 G5/2 F5/2 D5/8'};
Object.assign(MAP_MUS,{azur:'azur',route24:'route3',route25:'route3'});Object.assign(ROOM_MUS,{hh4:'hall',sh3:'town',gy2:'guild',bk:'town',bh:'town',th:'town',rh:'town',tb:'town'});
Object.assign(MAP_LBL,{azur:['Azurmere',1],route24:['Goldspan Bridge',0],route25:['Seacliff Way',0]});MAP_COL.N='#b08454';MAP_COL.U='#2f6b2a';
// Low graphics: small details (window frames, NPC fingers, ornaments) stop casting shadows; it halves the shadow pass in towns
if(LOWQ){const _v=new THREE.Vector3();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.castShadow||!o.geometry)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.getWorldScale(_v);
  if(o.geometry.boundingSphere.radius*Math.max(_v.x,_v.y,_v.z)<0.45)o.castShadow=false})}
try{applyCrystals()}catch(e){console.warn(e)}
