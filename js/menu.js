// =====================================================================
//  Music by area, the Start menu (Codex · Team · Bag · Keeper Card · Map ·
//  Save · Backup · Options · Title), item storage and save backups
// =====================================================================
const ROOM_MUS={h1:'home',h2:'home',r1:'home',lab:'home',hh:'hall',hh2:'hall',sh:'town',sh2:'town',sc:'town',nh:'town',nh2:'town',tk2:'town',mu1:'town',mu2:'town',
  g22:'route',gfs:'route',gfn:'route',g2:'route',tr2:'route',gy:'guild'};
const MAP_MUS={pallet:'home',route:'route',viridian:'town',route22:'route',route2:'route',forest:'forest',crag:'town'};
{let mt=0;const _o=onTick;onTick=function(dt,t){_o(dt,t);if((mt+=dt)<0.25)return;mt=0;
  if(titleOpen){playSong('title');return}if(inBattle||where==='bat')return;
  let id=null;if(where==='out'){const m=mapAt(hero.position.x,hero.position.z);id=m?MAP_MUS[m.id]:null}else id=ROOM_MUS[where];if(id)playSong(id)}}
{const _b=battle;battle=async function(o){playSong(o&&o.trainer?(o.trainer.name==='Bram'?'leader':'trainer'):'wild',true);return await _b(o)}}
// ---------- bag ----------
const BAG_MAX=20,STORE_MAX=50;
const KEY_ITEMS=()=>[S.parcel&&!S.delivered?['parcel',"Hollin's Parcel",'A parcel for Master Hollin, from the Juniper Vale shop.']:null,S.map?['map','Valley Map','A map of the valley, from Maren.']:null,
  S.items.glowcharm?['glowcharm','Glow Charm','A charm that will light up dark caves one day.']:null].filter(Boolean);
const ITEM_DESC={orb:'Throw it at a weakened wild familiar to befriend it.',tonic:'Restores 20 HP to one familiar.',antidote:'Cures poison.',stunsalve:'Cures paralysis.',burnsalve:'Heals a burn.',
  wakebell:'Wakes a sleeping familiar.',escape:'Leads you straight out of a forest or cave.',hpup:'A rare draught that strengthens a familiar\'s vigour.',moonstone:'A strange stone that makes certain familiars evolve.',tm34:'Teaches the move Bide. Crumbles after use.'};
const itemCount=id=>id==='orb'?S.orbs:(S.items[id]||0);
function addItem(id,n){if(id==='orb'){S.orbs+=n;refreshHeroOrbs()}else S.items[id]=(S.items[id]||0)+n}
function bagIds(){const ids=[];if(S.orbs>0)ids.push('orb');Object.keys(S.items).forEach(k=>{if(S.items[k]>0&&k!=='glowcharm')ids.push(k)});return ids}
const bagSlots=()=>bagIds().length+KEY_ITEMS().length;
function bagRoom(id){return itemCount(id)>0||bagSlots()<BAG_MAX}
function bagHTML(){const ids=bagIds(),keys=KEY_ITEMS();
  return `<h2>Bag <span class="meta" style="font-size:14px">${bagSlots()}/${BAG_MAX}</span></h2>
  ${ids.length?ids.map(id=>`<button class="mi bi" data-id="${id}"><b>${ITEMNAME(id)}</b><span class="cnt">×${itemCount(id)}</span><small>${ITEM_DESC[id]||''}</small></button>`).join(''):'<p class="meta">No items yet.</p>'}
  ${keys.length?`<h3>Key items</h3>`+keys.map(([id,n,d])=>`<button class="mi bi" data-key="${id}"><b>${n}</b><small>${d}</small></button>`).join(''):''}`}
function openBag(){showCard(bagHTML());cardBody.querySelectorAll('.bi').forEach(b=>b.onclick=()=>{const id=b.dataset.id,key=b.dataset.key;closeCard();run(()=>bagAct(id,key))});menuNav()}
async function bagAct(id,key){
  if(key){if(key==='map'){showCard(mapHTML());drawMap();return}await say('',key==='parcel'?"Master Hollin is waiting for this parcel. Better deliver it!":"It's not the time to use that.");return}
  const c=await ask('',`${ITEMNAME(id)} ×${itemCount(id)}`,['Use','Toss','Cancel']);
  if(c===0){if(id==='orb'||ITEMS[id]&&ITEMS[id].use===false){await say('',"It's not the time to use that.");return}await useItemOutside(id);return}
  if(c===1){const have=itemCount(id),opts=[1,5,have].filter((v,i,a)=>v<=have&&a.indexOf(v)===i);const k=await ask('','Toss how many?',[...opts.map(v=>v===have&&v>1?`All (${v})`:`${v}`),'Cancel']);if(k>=opts.length)return;
    if(await ask('',`Throw away ${opts[k]} × ${ITEMNAME(id)}?`,['Yes','No'])!==0)return;addItem(id,-opts[k]);await say('',`Ika threw away ${opts[k]} × ${ITEMNAME(id)}.`)}}
// ---------- item storage in the Healing Hall vaults ----------
async function itemStorage(){S.store=S.store||{};
  while(true){const c=await ask('','Item storage. What would you like to do?',['Withdraw item','Deposit item','Toss item','Done']);if(c===3)return;
    const src=c===1?Object.fromEntries(bagIds().map(id=>[id,itemCount(id)])):S.store,ids=Object.keys(src).filter(k=>src[k]>0);
    if(!ids.length){await say('',c===1?'There\'s nothing in your bag to deposit.':'There\'s nothing stored.');continue}
    const k=await ask('',['Withdraw which item?','Deposit which item?','Toss which item?'][c],[...ids.map(id=>({t:ITEMNAME(id),sub:`×${src[id]}`})),{t:'Back'}]);if(k>=ids.length)continue;
    const id=ids[k],have=src[id],opts=[1,5,have].filter((v,i,a)=>v<=have&&a.indexOf(v)===i);const q=await ask('','How many?',[...opts.map(v=>v===have&&v>1?`All (${v})`:`${v}`),'Cancel']);if(q>=opts.length)continue;const n=opts[q];
    if(c===0){if(!bagRoom(id)){await say('',"Your bag is full!");continue}S.store[id]-=n;if(!S.store[id])delete S.store[id];addItem(id,n);await say('',`Ika took out ${n} × ${ITEMNAME(id)}.`)}
    else if(c===1){if(!S.store[id]&&Object.keys(S.store).length>=STORE_MAX){await say('','The storage is full!');continue}addItem(id,-n);S.store[id]=(S.store[id]||0)+n;await say('',`${n} × ${ITEMNAME(id)} went into storage.`)}
    else{S.store[id]-=n;if(!S.store[id])delete S.store[id];await say('',`Ika threw away ${n} × ${ITEMNAME(id)}.`)}}}
// ---------- Keeper Card ----------
const CRYSTAL_SLOTS=[['crag','Crag',0x7fb0e8],['tide','Tide',0x4fc3e8],['storm','Storm',0xf5d142],['bloom','Bloom',0x7cd65a],['venom','Venom',0xb36ad9],['mind','Mind',0xf08ac0],['ember','Ember',0xff7a3d],['earth','Earth',0xd9a441]];
const cnt=x=>Array.isArray(x)?x.length:Object.keys(x||{}).length;
function keeperCardHTML(){if(!S.kid){S.kid=String(10000+Math.floor(Math.random()*89999))}const own=S.badges||[];
  return `<div class="kc"><h2>Keeper Card</h2>
  <div class="kcrow"><div><p><b>Name</b> Ika</p><p><b>ID No.</b> ${S.kid}</p><p><b>Coins</b> ${S.money}</p><p><b>Grimoire</b> ${cnt(S.caught)} befriended · ${cnt(S.seen)} seen</p><p><b>Time</b> ${fmtT(S.playT)}</p></div></div>
  <h3>Guild Crystals</h3><div class="crys">${CRYSTAL_SLOTS.map(([id,n,c])=>{const h='#'+c.toString(16).padStart(6,'0'),got=own.includes(id);
    return `<div class="cs${got?' got':''}"><i style="${got?`background:${h};box-shadow:0 0 12px ${h}`:''}"></i><span>${got?n:'?'}</span></div>`}).join('')}</div></div>`}
// ---------- options ----------
function optionsHTML(){const seg=(k,vals)=>`<div class="seg">${vals.map(([v,l])=>`<button class="mi sg${OPT[k]===v?' on':''}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  return `<h2>Options</h2>
  <div class="orow"><b>Text speed</b>${seg('text',[['slow','Slow'],['medium','Medium'],['fast','Fast']])}</div>
  <div class="orow"><b>Battle animations</b>${seg('anim',[[true,'On'],[false,'Off']])}</div>
  <div class="orow"><b>Battle style</b>${seg('style',[['shift','Shift'],['set','Set']])}<small>Shift: you may switch familiars when a keeper sends out their next one.</small></div>
  <div class="orow"><b>Music</b><input type="range" min="0" max="100" value="${Math.round(OPT.music*100)}" data-k="music"></div>
  <div class="orow"><b>Sound effects</b><input type="range" min="0" max="100" value="${Math.round(OPT.sfx*100)}" data-k="sfx"></div>
  <div class="orow"><b>Art style</b><div class="seg"><button class="mi sg on" data-k="artstyle">${STYLE_LIST[styleI][1]} ›</button></div></div>`}
function openOptions(){showCard(optionsHTML());
  cardBody.querySelectorAll('.sg').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='artstyle'){setStyle(styleI+1)}else{let v=b.dataset.v;if(v==='true')v=true;if(v==='false')v=false;OPT[k]=v;saveOpts()}sfx('tick');openOptions()});
  cardBody.querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>{OPT[r.dataset.k]=r.value/100;auVol();saveOpts()});
  cardBody.querySelectorAll('input[type=range]').forEach(r=>r.onchange=()=>sfx('tick'));menuNav()}
// ---------- save, backup ----------
async function saveFlow(){const cr=(S.badges||[]).length;
  if(await ask('',`Save the game? (${placeName()} · ${cr} crystal${cr===1?'':'s'} · ${cnt(S.caught)} befriended · ${fmtT(S.playT)})`,["Yes","No"])!==0)return;
  saveGame();jingle('save');await say('','Ika saved the game.')}
function exportSave(){saveGame();let raw=null;try{raw=localStorage.getItem(SAVE)}catch(e){}if(!raw){showToast('There is no saved game yet.');return}
  const d=new Date(),stamp=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const blob=new Blob([JSON.stringify({game:'dewbrook',version:3,saved:d.toISOString(),save:JSON.parse(raw),options:OPT},null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`dewbrook-save-${stamp}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);showToast('Save file downloaded')}
const fileIn=document.createElement('input');fileIn.type='file';fileIn.accept='.json,application/json';fileIn.style.display='none';document.body.appendChild(fileIn);
let pendingLoad=null;
function pickSaveFile(){fileIn.value='';fileIn.click()}
fileIn.onchange=()=>{const f=fileIn.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{let d=null;try{d=JSON.parse(rd.result)}catch(e){}
  if(!d||d.game!=='dewbrook'||!d.save||typeof d.save!=='object'){showLoadMsg("That file isn't a Dewbrook save.",false);return}pendingLoad=d;
  const s=d.save,pl=(s.party||[]).length,cr=(s.badges||[]).length;
  showLoadMsg(`Load this save?<br><small>Saved ${new Date(d.saved).toLocaleString()} · ${pl} familiar${pl===1?'':'s'} · ${cr} crystal${cr===1?'':'s'} · ${fmtT(s.playT)}<br>It will replace your current progress.</small>`,true)};rd.readAsText(f)};
function showLoadMsg(html,ok){
  if(titleOpen){titleEl.innerHTML=`<h1>Dewbrook</h1><div class="ask">${html}</div>${ok?'<button class="tb main" data-a="doLoad">Yes, load it</button>':''}<button class="tb" data-a="back">${ok?'No, go back':'OK'}</button>`;bindTitle();return}
  showCard(`<h2>Load save file</h2><p>${html}</p>${ok?'<button class="mi big" id="doLoad">Yes, load it</button>':''}<button class="mi big" id="noLoad">${ok?'No, go back':'OK'}</button>`);
  const y=byId('doLoad');if(y)y.onclick=doLoad;byId('noLoad').onclick=()=>{closeCard();openMenu()};menuNav()}
function doLoad(){if(!pendingLoad)return;try{localStorage.setItem(SAVE,JSON.stringify(pendingLoad.save));if(pendingLoad.options){Object.assign(OPT,pendingLoad.options);saveOpts()}sessionStorage.removeItem('db_fresh')}catch(e){}location.reload()}
function openBackup(){showCard(`<h2>Backup</h2><p class="meta">Your progress is saved inside this browser. A backup file keeps it safe if the browser's data is ever cleared.</p>
  <button class="mi big" id="bkExp">Export save file<small>Downloads dewbrook-save-(date).json — keep it in your Dewbrook folder</small></button>
  <button class="mi big" id="bkImp">Load save file<small>Restore progress from a backup</small></button>`);
  byId('bkExp').onclick=exportSave;byId('bkImp').onclick=pickSaveFile;menuNav()}
// title screen: add "Load save file"
{const _th=titleHTML;titleHTML=function(){return _th().replace('<button class="tb" data-a="style">','<button class="tb" data-a="load">Load save file<small>Restore a backup</small></button><button class="tb" data-a="style">')+'<div style="position:absolute;right:10px;bottom:8px;font:11px sans-serif;color:#fff;opacity:.55">v0.15 · 6 Dec</div>'};
 const _ta=titleAct;titleAct=function(a){if(a==='load'){pickSaveFile();return}if(a==='doLoad'){doLoad();return}return _ta(a)};
 if(titleOpen){titleEl.innerHTML=titleHTML();bindTitle()}}
// ---------- Start menu ----------
const menuBtn=document.createElement('button');menuBtn.id='menuBtn';menuBtn.textContent='Menu';byId('topbtns').prepend(menuBtn);
byId('newGame').textContent='Title screen';
function menuHTML(){const it=[S.codex&&['codex','Grimoire','Familiars, elements, spells, crystals'],S.hasFam&&['team','Team','Your familiars'],['bag','Bag',`${bagSlots()}/${BAG_MAX} items`],['card','Keeper Card','Ika · '+(S.badges||[]).length+' crystals'],
  S.map&&['map','Map','The valley'],['save','Save',placeName()],['backup','Backup','Export or load a save file'],['opts','Options','Text, battles, sound, art style'],['title','Title screen','']].filter(Boolean);
  return `<h2>Menu</h2><div class="mlist">${it.map(([a,n,d])=>`<button class="mi big" data-a="${a}">${n}<small>${d}</small></button>`).join('')}</div>`}
function openMenu(){if(storyFrozen()||titleOpen)return;sfx('tick');showCard(menuHTML());cardBody.querySelectorAll('.mlist .mi').forEach(b=>b.onclick=()=>menuAct(b.dataset.a));menuNav()}
function menuAct(a){sfx('tick');closeCard();
  if(a==='codex')showCard(codexHTML());if(a==='team')openTeam();if(a==='bag')openBag();if(a==='map'){showCard(mapHTML());drawMap()}
  if(a==='card')showCard(keeperCardHTML());if(a==='opts')openOptions();if(a==='backup')openBackup();if(a==='save')run(saveFlow);if(a==='title')openTitle()}
menuBtn.addEventListener('click',e=>{e.stopPropagation();openMenu()});
// keyboard: Esc / M / Tab open the menu; arrows + Enter move inside menus
let navI=0;function menuNav(){navI=0;const bs=[...cardBody.querySelectorAll('.mi')];if(isDeskS&&bs.length)bs.forEach((b,i)=>b.classList.toggle('sel',i===0))}
addEventListener('keydown',e=>{if(titleOpen)return;
  if(cardOpen){const bs=[...cardBody.querySelectorAll('.mi')];
    if(e.code==='Escape'||e.code==='KeyM'||e.code==='Tab'){e.preventDefault();e.stopPropagation();closeCard();return}
    if(!bs.length)return;
    if(['ArrowDown','ArrowUp','KeyW','KeyS','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){e.preventDefault();e.stopPropagation();const d=['ArrowDown','KeyS','ArrowRight','KeyD'].includes(e.code)?1:-1;navI=(navI+d+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle('sel',i===navI));bs[navI].scrollIntoView({block:'nearest'});return}
    if(e.code==='Enter'||e.code==='KeyE'||e.code==='Space'){e.preventDefault();e.stopPropagation();(bs[navI]||bs[0]).click();return}
    return}
  if((e.code==='Escape'||e.code==='KeyM'||e.code==='Tab')&&!storyFrozen()){e.preventDefault();e.stopPropagation();openMenu()}},true);
// styles
{const st=document.createElement('style');st.textContent=`
#famBtn,#codexBtn,#mapBtn{display:none!important}
#cardBody .mi{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 14px;border:2px solid #e3d3b4;border-radius:14px;background:#fffdf6;color:#3b2a1a;font:600 16px Fredoka,system-ui,sans-serif;cursor:pointer}
#cardBody .mi small{display:block;font:500 12.5px Fredoka,system-ui,sans-serif;opacity:.7;margin-top:2px}
#cardBody .mi:hover,#cardBody .mi.sel{border-color:#c9a23a;background:#fff4d6}
#cardBody .bi{position:relative}#cardBody .bi .cnt{position:absolute;right:14px;top:10px;font-weight:700;color:#8a5634}
#cardBody .seg{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}#cardBody .seg .mi{width:auto;display:inline-block;margin:0;padding:6px 14px}
#cardBody .seg .mi.on{background:#ffd66b;border-color:#b8902e}
#cardBody .orow{margin:10px 0}#cardBody .orow small{display:block;opacity:.65;font-size:12px}#cardBody input[type=range]{width:100%;accent-color:#c9a23a}
#cardBody .crys{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:6px}
#cardBody .cs{text-align:center;font-size:12.5px;opacity:.55}#cardBody .cs.got{opacity:1;font-weight:700}
#cardBody .cs i{display:block;width:26px;height:26px;margin:6px auto 4px;transform:rotate(45deg);border:2px dashed #b9a77c;border-radius:4px}
#cardBody .cs.got i{border:2px solid #fff}
#cardBody .kc p{margin:3px 0}`;document.head.appendChild(st)}
