// =====================================================================
//  Willow Walk, the Deepway Tunnel, Saltmarsh Road, Emberquay and the
//  Sea Swan (Gen 1 Route 5, Underground Path, Route 6, Vermilion City,
//  S.S. Anne). The Rite of the Blade (Cut), the Nursery, the Fan Club,
//  Volta's Guild and the Spark Crystal.
// =====================================================================
// ---------- moves and items ----------
Object.assign(MOVES,{lightninglance:{name:'Lightning Lance',el:'storm',pow:90,acc:100,pp:15,chance:{p:0.1,st:'par'}},
  cointoss:{name:'Coin Toss',el:'normal',pow:40,acc:100,pp:20,desc:'Flings a coin. Keepers sometimes find a few on the ground after battle.'}});
Object.assign(ITEMS,{tm24:{name:'Scroll: Lightning Lance',tm:'lightninglance'},supertonic:{name:'Strong Tonic',price:700,heal:50}});
const SHOP_VERM=[['orb','Spirit Orb',200],['supertonic','Strong Tonic',700],['thawsalve','Thaw Salve',250],['wakebell','Wake Bell',200],['stunsalve','Stun Salve',200],['ward','Ward Smoke',350]];
// ---------- the maneki-neko line (Meowth mirror: Azure and Gilded worlds) ----------
{const L=(...a)=>a;
Object.assign(SP,{
  coinkit:{dex:52,name:'Coinkit',types:['normal'],base:[40,45,35,40,90],grow:'mf',bexp:69,catch:255,learn:L([1,'scratch'],[1,'growl'],[12,'bite'],[17,'cointoss'],[24,'screech'],[33,'furyswipes'],[44,'slash']),
    lore:'An alley cat that collects anything shiny. In Japan, a cat with one paw raised, the maneki-neko, is said to beckon good fortune into a shop.'},
  manekin:{dex:53,name:'Manekin',types:['normal'],base:[65,70,60,65,115],grow:'mf',bexp:148,catch:90,learn:L([1,'scratch'],[1,'growl'],[1,'bite'],[1,'screech'],[12,'bite'],[17,'cointoss'],[24,'screech'],[37,'furyswipes'],[51,'slash']),
    lore:'The beckoning cat itself, with a gold coin held up in one paw. Merchants leave it saucers of milk, and it brings their customers in return.'},
  nekomata:{dex:53.5,name:'Nekomata',types:['normal','spirit'],base:[80,90,70,85,125],grow:'mf',bexp:205,catch:45,learn:L([1,'scratch'],[1,'growl'],[1,'bite'],[1,'screech'],[12,'bite'],[17,'cointoss'],[24,'screech'],[37,'furyswipes'],[51,'slash'],[56,'confuseray']),
    lore:'In Japanese folklore, a cat that lives long enough grows a second tail and becomes a nekomata, a spirit that can walk on two legs and call up ghost-fire.'}})}
Object.assign(SP.coinkit,{evo:{lv:28,to:'manekin'}});Object.assign(SP.manekin,{evo:{lv:44,to:'nekomata'}});
{['coinkit','manekin','nekomata'].forEach(k=>{SP[k].cdex=Math.floor(SP[k].dex)});
  const pre={};for(const k in SP){const e=SP[k].evo,st=SP[k].stone;if(e)pre[e.to]=k;if(st)pre[st.to]=k}
  const roots=Object.keys(SP).filter(k=>!pre[k]).sort((a,b)=>SP[a].cdex-SP[b].cdex);let n=0;
  roots.forEach(r=>{let c=r,g=0;while(c&&g++<5){SP[c].dex=++n;const e=SP[c].evo,st=SP[c].stone;c=e?e.to:st?st.to:null}});
  CODEX_ORDER.length=0;Object.keys(SP).sort((a,b)=>SP[a].dex-SP[b].dex).forEach(k=>CODEX_ORDER.push(k));
  for(const k in SP){let r=k,st=0;for(let g=0;g<3;g++){const p=Object.keys(SP).find(q=>(SP[q].evo&&SP[q].evo.to===r)||(SP[q].stone&&SP[q].stone.to===r));if(!p)break;r=p;st++}CRY_ROOT[k]={root:r,stage:st}}}
// models: a small cat, a beckoning cat with a coin, a two-tailed spirit cat
const CAT_SP=new Set(['coinkit','manekin','nekomata']);
{const _mf=makeFamiliar;makeFamiliar=function(sp){if(!CAT_SP.has(sp))return _mf(sp);const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[]};g.userData=u;
  const s=sp==='coinkit'?0.85:sp==='manekin'?1.1:1.25,fur=sp==='nekomata'?0xb9b0d0:sp==='manekin'?0xfbf6ee:0xe8d2a8,dark=sp==='nekomata'?0x5a4a7a:0x3a2a20;
  ell(fur,0.26*s,0.22*s,0.34*s,0,0.34*s,-0.02,b);ell(fur,0.25*s,0.23*s,0.22*s,0,0.66*s,0.2*s,b);ell(0xfbf6ee,0.14*s,0.09*s,0.06*s,0,0.6*s,0.39*s,b);
  [-1,1].forEach(q=>{cone(0.08*s,0.16*s,fur,q*0.14*s,0.9*s,0.18*s,b,0,-q*0.3);cone(0.045*s,0.09*s,0xf0a0a8,q*0.14*s,0.88*s,0.2*s,b,0,-q*0.3);
    ell(0x1a1a1a,0.04*s,0.055*s,0.02,q*0.09*s,0.7*s,0.4*s,b,false);ell(0xffffff,0.014*s,0.018*s,0.01,q*0.085*s,0.72*s,0.415*s,b,false)});
  ell(0xe07a8a,0.025*s,0.018*s,0.015,0,0.63*s,0.43*s,b,false);
  if(sp==='manekin'){[[-0.12,0.5,0.1,0xe8913a],[0.14,0.42,-0.15,0x2b2b33],[0.06,0.78,0.2,0xe8913a]].forEach(([x,y,z,c])=>ell(c,0.1*s,0.08*s,0.1*s,x*s,y*s,z*s,b,false));
    const arm=ell(fur,0.07*s,0.16*s,0.07*s,0.2*s,0.62*s,0.2*s,b);arm.rotation.z=-0.4;u.arm=arm;
    const coin=cyl(0.1*s,0.1*s,0.03,0xf0c040,-0.12*s,0.42*s,0.33*s,b,16);coin.rotation.x=Math.PI/2;ell(0xd0383a,0.2*s,0.03*s,0.12*s,0,0.53*s,0.16*s,b,false)}
  else{const coin=cyl(0.055*s,0.055*s,0.02,0xf0c040,0,0.82*s,0.38*s,b,14);coin.rotation.x=Math.PI/2-0.3}
  const tails=sp==='nekomata'?[-0.12,0.12]:[0];tails.forEach(q=>{let prev=null;for(let i=0;i<5;i++){const t=ell(i===4&&sp!=='coinkit'?dark:fur,0.05*s,0.05*s,0.05*s,q*s,(0.38+i*0.09)*s,(-0.34-Math.sin(i*0.5)*0.12)*s,b,false);u.segs.push(t)}});
  if(sp==='nekomata'){u.flames=[-1,1].map(q=>{const f=new THREE.Mesh(new THREE.SphereGeometry(0.08*s,10,8),glowM(0x9a7aff));f.position.set(q*0.35*s,0.9*s,0.1);b.add(f);return f})}
  [[-0.14,0.18],[0.14,0.18],[-0.14,-0.18],[0.14,-0.18]].forEach(([x,z])=>u.legs.push(ell(0xfbf6ee,0.07*s,0.07*s,0.09*s,x*s,0.07,z*s,b)));
  u.kind='walk4';u.h=0.95*s;addOutlines(g);return g}}
{const _af=animFam;animFam=function(g,t,moving){_af(g,t,moving);const u=g.userData;if(!u||!CAT_SP.has(u.sp))return;
  u.segs.forEach((sg,i)=>{sg.position.x+=Math.sin(t*3-i*0.6)*0.004*i});if(u.arm)u.arm.rotation.x=Math.sin(t*4)*0.5-0.3;
  if(u.flames)u.flames.forEach((f,i)=>{f.position.y=0.9*1.25+Math.sin(t*3+i*2)*0.08;f.scale.setScalar(0.8+Math.sin(t*9+i)*0.2)})}}
// ---------- wild familiars (Red: Willow Walk and Saltmarsh Road) ----------
WILD.route5={rate:15,slots:[[13,'mandrakin'],[13,'wrenkin'],[15,'mandrakin'],[10,'rageling'],[12,'rageling'],[15,'wrenkin'],[14,'rageling'],[16,'rageling'],[16,'mandrakin'],[16,'wrenkin']]};
WILD.route6={rate:15,slots:[[13,'mandrakin'],[13,'wrenkin'],[15,'mandrakin'],[10,'rageling'],[12,'rageling'],[15,'wrenkin'],[14,'rageling'],[16,'rageling'],[16,'mandrakin'],[16,'wrenkin']]};
const VERM_GILDED={route5:{rate:15,slots:[[13,'wrenkin'],[13,'coinkit'],[15,'hushpuff'],[10,'rageling'],[12,'oraclet'],[15,'wrenkin'],[14,'coinkit'],[16,'mandrakin'],[16,'vinesprite'],[16,'rageling']]}};
VERM_GILDED.route6=VERM_GILDED.route5;
// ---------- the Spark Crystal ----------
CRYSTALS.storm={name:'Spark Crystal',col:0xffd84a,i:2};
{const _ac=applyCrystals;applyCrystals=function(){_ac();const on=(S.badges||[]).includes('storm');
  // Spark: a little golden bolt pinned to the hat band
  if(!OUTFIT.bolt){const g=new THREE.Group();[[0,0.05,0.35],[0.02,-0.02,-0.4],[0,-0.08,0.35]].forEach(([x,y,r])=>{const p=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.08,0.02),crystalMesh(0xffd84a).material);p.position.set(x,y,0);p.rotation.z=r;g.add(p)});g.position.set(-0.15,0.1,0.13);OUTFIT.hat.add(g);OUTFIT.bolt=g}
  OUTFIT.bolt.visible=on}}
// ---------- places to heal and shop ----------
talk(HH5.healer,()=>healAt(HH5.healer,'hall5'),2.4);
addInter('hh5',P(HH5.vault.x,HH5.vault.z),'Check',vaultUse,1.4);
talk(HH5.sailor,sayLine('Sailor','The Sea Swan sails all over the world. It\'s in port here once a year, and keepers come from everywhere to see it.'));
talk(HH5.girl,sayLine('Girl','Familiars that keep battling get stronger, but a rest in the Nursery on Willow Walk helps too!'));
talk(SH4.clerk,()=>shopMenu(SH4.clerk,SHOP_VERM),2.2);
talk(SH4.man,sayLine('Man','A Strong Tonic heals far more than a plain one. Worth it this far from home!'));
talk(SH4.woman,sayLine('Woman','Spirit Orbs are cheap here because of the harbour. Everything comes in by sea!'));
// ---------- the Deepway Tunnel and the gates ----------
talk(UGN.girl,sayLine('Girl','The tunnel goes under Amberfell. People say it\'s quicker than the city anyway, now the gates are shut.'));
talk(UGS.man,sayLine('Man','I used to carry crates through the Deepway every day. The lamps never go out down there.'));
[G5,G6].forEach(G=>talk(G.guard,async()=>{await say('Guard','The gates to Amberfell are closed, I\'m afraid. Orders from the city.');await say('Guard','Gee, I\'m thirsty, though… Standing here all day is hard work.')}));
// ---------- the Nursery (Day-Care) ----------
S.nursery=S.nursery||null;
{let last=null;const _o=onTick;onTick=function(dt,t){_o(dt,t);if(!S.nursery||where!=='out'){last=null;return}const h=hero.position;if(last){const d=Math.hypot(h.x-last.x,h.z-last.z);if(d<3)S.nursery.walk=(S.nursery.walk||0)+d}last={x:h.x,z:h.z}}}
async function nurseryTalk(){const n=DC.man;faceHero(n);
  if(S.nursery){const m=S.nursery.m,gain=Math.floor((S.nursery.walk||0)/T),lv0=m.lv;let lv=m.lv,ex=m.exp+gain;while(lv<100&&ex>=expAt(m.sp,lv+1))lv++;
    const fee=100+100*(lv-lv0);await say('Nursery man',`Ah, it's you! Your ${SP[m.sp].name} has grown by ${lv-lv0} level${lv-lv0===1?'':'s'}.`);
    const c=await ask('Nursery man',`Would you like it back? It'll be ¤${fee}.`,['Yes','Not yet']);if(c!==0)return;
    if(S.party.length>=6){await say('Nursery man','You have no room for it! Come back when you do.');return}
    if((S.money||0)<fee){await say('Nursery man','You don\'t have enough money.');return}
    S.money-=fee;m.exp=ex;m.lv=lv;const old=m.mhp;calcMon(m);m.hp=m.mhp;S.party.push(m);S.nursery=null;refreshHeroOrbs();
    await say('','Ika got '+SP[m.sp].name+' back from the Nursery.');await say('Nursery man','Come again!');saveGame();return}
  await say('Nursery man','I run the Nursery. Leave a familiar with me and I\'ll raise it for you while you travel.');
  const c=await ask('Nursery man','Shall I raise one of yours?',['Yes','No']);if(c!==0)return;
  if(S.party.length<2){await say('Nursery man','You only have one familiar with you! You\'d be left on your own.');return}
  const i=await ask('Nursery man','Which one?',[...S.party.map(m=>`${SP[m.sp].name} · Lv ${m.lv}`),'Cancel']);if(i>=S.party.length)return;
  const m=S.party.splice(i,1)[0];S.nursery={m,walk:0};refreshHeroOrbs();
  await say('Nursery man',`Fine, I'll look after ${SP[m.sp].name} for a while. The more you walk, the more it grows. Come see me later!`);saveGame()}
talk(DC.man,nurseryTalk,2.0);
talk(r5Girl,sayLine('Girl','The Nursery raises your familiar while you travel. The more you walk, the more it learns!'));
// ---------- Emberquay people ----------
const vmBrawn=(()=>{const g=makeFamiliar('brawnling');const q=tp('verm',31,9);g.position.set(q.x+0.2,0,q.z);g.rotation.y=-Math.PI/2;g.scale.setScalar(1.2);scene.add(g);return g})();
talk(vmWorker,async()=>{await say('Worker','My Brawnling is stamping the ground flat for a new building!');await say('Worker','Brawnling, keep going! Stomp! Stomp!')});
talk(vmGirl,sayLine('Girl','Did you see the ship in the harbour? The Sea Swan! I wish I had a ticket…'));
talk(vmOld,sayLine('Old man','Emberquay\'s sunsets glow like embers on the water. That\'s how the town got its name.'));
talk(vmSailor2,sayLine('Sailor','I\'ve sailed with the Sea Swan for years. The captain is a fine man, but between you and me… he gets seasick.'));
talk(VH1.p[0],sayLine('Old angler','Fishing is the life! One day I\'ll make a rod good enough to give away. You look like you\'d use it well.'));
talk(VH2.p[0],sayLine('Sailor','Off duty for once! The captain will be stuck in his cabin all trip, I bet.'));
talk(VH2.p[1],sayLine('Woman','My husband goes to sea for months. I keep busy making the sails.'));
talk(VH3.p[0],sayLine('Old woman','Volta at the Guild is a sea captain, you know. A lightning storm sank his first ship, and he never feared thunder again.'));
talk(VH4.p[0],sayLine('Boy','I want to be a keeper on the Sea Swan when I grow up! Maybe even the captain!'));
talk(VH5.p[0],sayLine('Man','A familiar that knows the Rite of the Blade can cut down thin trees. Handy for shortcuts!'));
talk(VH5.p[1],sayLine('Girl','The Guild\'s leader set up some kind of trick with the bins. I can never work it out.'));
// ---------- the Fan Club: the chairman's Bike Voucher ----------
talk(FC.chair,async()=>{if(S.fanVoucher){await say('Chairman','Hello, Ika! Did you get your Bicycle? Come and tell me more about your familiars any time!');return}
  await say('Chairman','I chair the Familiar Fan Club! Have you heard about my favourite familiar?');
  const c=await ask('Chairman','Would you like to hear about it?',['Yes','No']);if(c!==0){await say('Chairman','Oh. Come back when you want to listen.');return}
  await say('Chairman','My favourite is my Hushpuff! When it sings in its sleep, the whole street dozes off!');
  await say('Chairman','Its fur is so soft that when I stroke it, I forget all my worries. And when it wakes up, it looks at me as if I\'m the only person in the world…');
  await say('Chairman','Oh, I could go on all day! Thank you for listening. Here, I want you to have this!');
  S.fanVoucher=true;S.items.bikevoucher=1;typeof jingle==='function'&&jingle('item');await say('','Ika received a Bike Voucher!');
  await say('Chairman','Take it to the Bike Shop in Azurmere. They\'ll give you a Bicycle for it!');saveGame()});
talk(FC.m1,sayLine('Member','I love my Crestling! Its tail warms the whole house in winter.'));
talk(FC.m2,sayLine('Member','The chairman will talk about his Hushpuff for hours. Please, just let him!'));
// ---------- the Sea Swan ----------
talk(vmDockSailor,async()=>{if(S.swanLeft){await say('Sailor','The Sea Swan has set sail. See you next year!');return}
  await say('Sailor','Welcome to the Sea Swan!');if(S.items.swanticket)await say('Sailor','You have a ticket? Come right aboard!');else await say('Sailor','I\'m sorry, you need a ticket to board.')});
{const _pg=portalGuard;portalGuard=function(p){if(p===SWAN_IN&&!S.items.swanticket){hero.position.z-=0.9;HV.z=0;run(async()=>{faceHero(vmDockSailor);await say('Sailor','Welcome to the Sea Swan! May I see your ticket, please?');await say('Sailor','I\'m sorry, you need a ticket to board.')});return false}
  return _pg(p)}}
const SST=[{id:'ss1a',npc:SS1.t1,dir:'right',sight:3,cls:'Sailor',base:30,party:[['clamsprite',18],['hippling',18]],text:["Matey, you're walking the plank if you lose!","Argh! Beaten by a kid!","Shiver me timbers!"]},
  {id:'ss1b',npc:SS1.t2,dir:'left',sight:3,cls:'Gentleman',base:70,party:[['bronzeshrike',18],['tessfang',18]],text:["Competing against a youngster like you? Splendid!","Hm… impressive.","You certainly have a good eye for familiars."]},
  {id:'ss1c',npc:SS1.t3,dir:'right',sight:3,cls:'Lass',base:15,party:[['psychewing',18],['hushpuff',18]],text:["I thought I'd see the world on this ship. Battle me first!","Oh! I lost!","The sea breeze is lovely, isn't it?"]}];
SST.forEach(t=>{t.room='ss1';t.npc.hold=true;t.npc.ry0=t.npc.p.rotation.y;talk(t.npc,async()=>{if(!S.beat[t.id]){await trainerEvent(t);return}await say(t.cls,t.text[2])})});
talk(SS1.waiter,sayLine('Waiter','Welcome aboard! The captain is in his cabin at the back. He isn\'t feeling well, I\'m afraid.'));
talk(SS1.gent,sayLine('Gentleman','I\'ve travelled the world with my familiars. Each port has its own kind of magic.'));
async function swanRival(){S.ssRival=true;HV.x=HV.z=0;const c=SS1.cx,bz=SS1.cz-SS1.d/2;setHidden(corwin,false);moveNPC(corwin,'ss1',c,bz+1.6,0);corwin.hold=false;
  await say('Corwin','Bonjour! Ika!');await walkTo(corwin,hero.position.x,hero.position.z-1.3,4);faceHero(corwin);heroFace(corwin.p.position.x,corwin.p.position.z);
  await say('Corwin','Imagine seeing you here! Were you really invited aboard? So how\'s your Grimoire coming? I\'ve already befriended forty kinds, pal!');
  await say('Corwin','Different kinds live in different places, and in different worlds too. Let\'s see how you\'re doing!');
  const st2=SP[S.rival].evo?SP[S.rival].evo.to:S.rival;
  const r=await battle({trainer:{name:'Corwin',npc:corwin,party:[mkMon('wrenwarden',19),mkMon('tessfang',16),mkMon('augurin',18),mkMon(st2,20)],base:40,win:'Humph! At least you\'re raising your familiars!',lose:'Heh! You\'re still behind, Ika!'}});
  if(r==='win'){await say('Corwin','I heard there was a captain on board who knows a rite that cuts trees. I already learned it from him. Go and see him yourself!');
    await say('Corwin','Smell ya later!');await walkTo(corwin,SS1.cx,SS1.cz+SS1.d/2-1,5);setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);saveGame()}
  else{setHidden(corwin,true);moveNPC(corwin,'lab',LB.cx+2.4,LB.cz-0.4,-0.6);setHidden(corwin,true);S.ssRival=false;await blackout()}}
{const _rs=roomStep;roomStep=function(){if(where==='ss1'){for(const t of SST){if(S.beat[t.id])continue;const n=t.npc.p.position,dx=hero.position.x-n.x,dz=hero.position.z-n.z,R=t.sight*1.1+0.3;
      if((t.dir==='right'&&dx>0&&dx<R&&Math.abs(dz)<1.1)||(t.dir==='left'&&dx<0&&-dx<R&&Math.abs(dz)<1.1)){run(()=>trainerEvent(t));return}}
    if(!S.ssRival&&!(S.rites||[]).includes('cut')&&hero.position.z<SS1.cz-SS1.d/2+5){run(swanRival);return}}
  if(where==='gy3')for(const t of GY3T){if(S.beat[t.id])continue;const n=t.npc.p.position,dx=hero.position.x-n.x,dz=hero.position.z-n.z,R=t.sight*1.1+0.3;
    if((t.dir==='right'&&dx>0&&dx<R&&Math.abs(dz)<1.1)||(t.dir==='left'&&dx<0&&-dx<R&&Math.abs(dz)<1.1)){run(()=>trainerEvent(t));return}}
  return _rs()}}
// the captain and the Rite of the Blade
S.rites=S.rites||[];
talk(SS2.captain,async()=>{const n=SS2.captain;
  if(S.rites.includes('cut')){await say('Captain','Whew! Thanks to you I feel much better. Use the Rite of the Blade well!');return}
  await say('Captain','Ooargh… I feel hideous… Urrp! Seasick…');
  await say('','Ika rubbed the captain\'s back!');await say('','Rub-rub… Rub-rub…');
  await say('Captain','Whew! Thank you! I feel much better!');
  await say('Captain','You want to see my rite for cutting through bushes? I learned it from the old sailors of Emberquay. You\'ve earned it.');
  S.rites.push('cut');typeof jingle==='function'&&jingle('item');await say('','Ika learned the Rite of the Blade!');
  await say('Captain','With it, a familiar can cut down thin trees in your way. You\'ll need the Tide Crystal for familiars to obey you, though.');
  await say('Captain','Now, I\'d best get back to the wheel. We\'ll be leaving port soon!');saveGame()});
// once Ika leaves the ship with the rite, the Sea Swan sails away
function swanState(){const gone=!!S.swanLeft;SWAN.visible=!gone;SWAN_IN.to=gone?null:SS1.mat}
{const _o=onTick;onTick=function(dt,t){_o(dt,t);if(S.swanLeft||where!=='out'||!S.rites.includes('cut'))return;const m=mapAt(hero.position.x,hero.position.z);if(!m||m.id!=='verm')return;
  S.swanLeft=true;SWAN_IN.to=null;saveGame();run(async()=>{HV.x=HV.z=0;await say('','The Sea Swan sounded its horn… and slowly left the harbour.');const x0=SWAN.position.x;await tween(4,k=>{SWAN.position.x=x0+k*k*60});SWAN.visible=false;SWAN.position.x=x0})}}
// ---------- the Rite of the Blade: cutting thin trees ----------
function cutPos(k){const c=CUT_TREES[k];return tp(c.m.id,c.tx,c.ty)}
Object.keys(CUT_TREES).forEach(k=>{const c=CUT_TREES[k],q=cutPos(k);
  addInter('out',P(q.x,q.z),'Cut',async()=>{
    if(!S.rites.includes('cut')){await say('','This thin tree is in the way. A familiar might be able to cut it down.');return}
    if(!hasBadge('tide')){await say('','A familiar could cut this tree, but it won\'t listen to you yet. (You need the Tide Crystal.)');return}
    const m=S.party.find(x=>x.hp>0);if(!m){await say('','None of your familiars can do it right now.');return}
    const y=await ask('','This tree looks like it can be cut down. Use the Rite of the Blade?',['Yes','No']);if(y!==0)return;
    await say('',`${SP[m.sp].name} used the Rite of the Blade!`);typeof sfx==='function'&&sfx('hit');
    await tween(0.35,k2=>{c.g.scale.setScalar(1-k2);c.g.rotation.z=k2*1.2});c.g.visible=false;
    const row=c.m.rows[c.ty];c.m.rows[c.ty]=row.slice(0,c.tx)+'.'+row.slice(c.tx+1);c.cut=true},1.5,()=>!c.cut)});
// ---------- Volta's Guild: the bin switches ----------
const GY3T=[{id:'gy3a',npc:GY3.t1,dir:'right',sight:3,cls:'Gentleman',base:70,party:[['glimmervolt',23],['glimmervolt',23]],text:["When I was in the navy, Volta was my captain. He's a hero!","Hm… a fine battle.","Even without the navy, Volta keeps his crew sharp."]},
  {id:'gy3b',npc:GY3.t2,dir:'left',sight:3,cls:'Sailor',base:30,party:[['glimmervolt',21],['lodelet',21]],text:["This is no place for kids! Volta trains us hard!","Wow! Surprised me!","Volta set these bins up himself. Clever, isn't he?"]},
  {id:'gy3c',npc:GY3.t3,dir:'right',sight:3,cls:'Rocker',base:20,party:[['blitzling',20],['blitzling',20]],text:["Electric familiars are the most powerful! Feel the buzz!","Fizzled out!","Storm familiars are fast, but Earth ones don't feel a thing."]}];
GY3T.forEach(t=>{t.room='gy3';t.npc.hold=true;t.npc.ry0=t.npc.p.rotation.y;talk(t.npc,async()=>{if(!S.beat[t.id]){await trainerEvent(t);return}await say(t.cls,t.text[2])})});
const VOLTA={first:-1,found:false};
function voltaReset(){VOLTA.first=(Math.random()*15)|0;VOLTA.found=false}voltaReset();
function binNear(i,j){const a=GY3.bins[i],b=GY3.bins[j],ra=Math.floor(i/5),ca=i%5,rb=Math.floor(j/5),cb=j%5;return Math.abs(ra-rb)+Math.abs(ca-cb)===1}
function gy3GateLook(){const open=!!S.gy3open||hasBadge('storm');GY3.gate.visible=!open;if(open){GY3.gateSolid.x0=GY3.gateSolid.x1=-9999}}
GY3.bins.forEach((bn,i)=>addInter('gy3',P(bn.x,bn.z+0.55),'Search',async()=>{
  if(S.gy3open||hasBadge('storm')){await say('','Nope! There\'s only rubbish in here.');return}
  if(!VOLTA.found){if(i===VOLTA.first){VOLTA.found=true;typeof sfx==='function'&&sfx('tick');await say('','Hey! There\'s a switch under the rubbish! Ika turned it on!');await say('','The first electric lock opened!');
      VOLTA.second=GY3.bins.map((_,j)=>j).filter(j=>binNear(i,j));VOLTA.second=VOLTA.second[(Math.random()*VOLTA.second.length)|0];return}
    await say('','Nope! There\'s only rubbish in here.');return}
  if(i===VOLTA.second){typeof sfx==='function'&&sfx('zap');await say('','The second electric lock opened! The gate crackled and went dark!');S.gy3open=true;gy3GateLook();saveGame();return}
  if(i===VOLTA.first){await say('','The switch is already on.');return}
  await say('','Nope! There\'s only rubbish in here… Hey! The electric locks were reset!');voltaReset()},1.0));
const VOLTA_TEAM=()=>{const a=mkMon('blitzling',21),b=mkMon('glimmervolt',18),c=mkMon('sparkvolt',24);
  a.moves=[{id:'headbump',pp:35},{id:'screech',pp:40},{id:'zap',pp:30}];b.moves=[{id:'zap',pp:30},{id:'growl',pp:40},{id:'stunbolt',pp:20},{id:'quickdart',pp:30}];c.moves=[{id:'lightninglance',pp:15},{id:'growl',pp:40},{id:'stunbolt',pp:20},{id:'quickdart',pp:30}];return[a,b,c]};
async function voltaTalk(){const n=GY3.leader;
  if(hasBadge('storm')){await say('Volta','A little word of advice, kid! Electricity is sure powerful! But it\'s useless against Earth familiars!');return}
  await say('Volta','Hey, kid! What do you think you\'re doing here? You won\'t live long in combat! Not with your puny power!');
  await say('Volta','I tell you, kid, storm familiars saved me during the war! They zapped my enemies into paralysis! The same as I\'ll do to you!');
  const r=await battle({trainer:{name:'Volta',npc:n,party:VOLTA_TEAM(),base:99,win:'Whoa! You\'re the real deal, kid!',lose:'Ha! Come back when you\'ve got some spark!'}});
  if(r!=='win'){if(r==='lose')await blackout();return}
  S.beat.gy3a=S.beat.gy3b=S.beat.gy3c=true;
  await say('Volta','Fine then, I\'ll give you the Spark Crystal!');await crystalAward('storm');await say('','Ika received the Spark Crystal!');
  await say('Volta','The Spark Crystal makes your familiars faster! It\'s also proof that you can fly familiars across the land, one day.');
  await say('Volta','You\'re special, kid! Take this!');S.items.tm24=(S.items.tm24||0)+1;await say('','Ika received the Scroll: Lightning Lance!');
  await say('Volta','It teaches Lightning Lance! Storm familiars can learn it.');saveGame()}
talk(GY3.leader,voltaTalk,1.9);
talk(GY3.guide,async()=>{if(hasBadge('storm')){await say('Guide','Whew! That match was electric!');return}
  await say('Guide','Yo! Champ in the making! Volta has a nickname: the Lightning Captain! He\'s an expert on Storm familiars!');
  await say('Guide','Birds and Water familiars are at risk! Earth familiars resist Storm attacks, though!');
  await say('Guide','Volta locked himself in! Search the bins for switches. When you open the first lock, the second switch is right next to it!')});
GY3.statue.forEach(st=>addInter('gy3',P(st.x,st.z+0.6),'Read',async()=>{await say('','EMBERQUAY KEEPER GUILD — Leader: Volta');await say('',hasBadge('storm')?'Winning keepers: Corwin, Ika':'Winning keepers: Corwin')},1.2));
// ---------- the Linden Gates know Emberquay too ----------
function vermState(){swanState();gy3GateLook()}
{const _aw=applyWorldState;applyWorldState=function(){_aw();vermState()}}
vermState();
// ---------- music and map ----------
SONGS.verm={bpm:104,chords:'D Bm G A D F#m G A',bass:'walk',arp:'up',drum:'march',harm:true,
  mel:'A4/4 D5/4 F#5/4 E5/2 D5/2 B4/8 G5/4 F#5/4 E5/4 C#5/4 A4/8 D5/4 F#5/2 A5/2 B5/4 A5/4 G5/4 E5/4 F#5/4 D5/4 E5/4 C#5/4 D5/8'};
Object.assign(MAP_MUS,{route5:'route3',route6:'route3',verm:'verm'});
Object.assign(ROOM_MUS,{hh5:'hall',sh4:'town',dc:'town',ugn:'town',ug:'cave',ugs:'town',g5:'town',g6:'town',fc:'town',gy3:'guild',ss1:'town',ss2:'town',vh1:'town',vh2:'town',vh3:'town',vh4:'town',vh5:'town'});
Object.assign(MAP_LBL,{route5:['Willow Walk',0],route6:['Saltmarsh Road',0],verm:['Emberquay',1]});
