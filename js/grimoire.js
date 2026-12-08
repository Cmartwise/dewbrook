// =====================================================================
//  The Grimoire (was the Codex): familiars with portraits, the elements,
//  spells (scrolls and rituals) and the Guild Crystals
// =====================================================================
(()=>{const st=document.createElement('style');st.textContent=`
#cardIn.grim{width:min(900px,100%);background:#f6ecd2 radial-gradient(ellipse at 50% 0%,#fbf4e0 0%,#f1e2bf 70%,#e6d2a4 100%);border-color:#5a3a1c;box-shadow:inset 0 0 0 3px #c9a45a,0 10px 40px rgba(0,0,0,.35);padding:16px 18px 20px}
.grim h2{font-family:Georgia,'Times New Roman',serif;font-size:28px!important;letter-spacing:.5px;color:#4a2d18;margin-bottom:4px!important}
.grim .gsub{font:600 13px Fredoka,sans-serif;color:#8a5a2a;margin:0 0 10px}
.gtabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px;border-bottom:2px solid #c9a45a;padding-bottom:8px}
.gtab{border:2px solid #8a5a2a;background:#efe0bb;color:#4a2d18;border-radius:10px 10px 4px 4px;padding:6px 12px;font:700 14px Fredoka,sans-serif;cursor:pointer}
.gtab.on{background:#7a3f1c;color:#fff4d8;border-color:#5a2a10}
.gchips{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 10px}
.gchip{border:0;border-radius:12px;padding:4px 10px;font:700 12px Fredoka,sans-serif;color:#fff;cursor:pointer;opacity:.55}.gchip.on{opacity:1;box-shadow:0 0 0 2px #4a2d18}
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.gcell{background:#fbf3df;border:2px solid #d8bf8a;border-radius:12px;padding:6px 4px 6px;text-align:center;cursor:pointer;font:600 12px Fredoka,sans-serif;color:#4a2d18;position:relative}
.gcell:hover{border-color:#8a5a2a;background:#fff8e8}
.gcell img,.gport{width:88px;height:88px;object-fit:contain;display:block;margin:0 auto 2px;image-rendering:auto}
.gcell .no{position:absolute;top:4px;left:7px;font-size:10px;color:#a0784a}
.gcell .got{position:absolute;top:3px;right:6px;font-size:11px;color:#7a3f1c}
.gcell .dots{display:flex;gap:3px;justify-content:center;margin-top:2px}.gcell .dots i{width:8px;height:8px;border-radius:50%;display:block}
.gdet{display:grid;grid-template-columns:minmax(180px,260px) 1fr;gap:16px;align-items:start}
@media (max-width:620px){.gdet{grid-template-columns:1fr}.gdet .gart{max-width:240px;margin:0 auto}}
.gart{background:#fbf3df;border:3px solid #c9a45a;border-radius:16px;padding:8px;text-align:center}
.gart img{width:100%;aspect-ratio:1;object-fit:contain}
.gname{font-family:Georgia,serif;font-size:24px;color:#4a2d18;margin:0 0 4px}
.gback{border:2px solid #8a5a2a;background:#efe0bb;color:#4a2d18;border-radius:10px;padding:4px 12px;font:700 13px Fredoka,sans-serif;cursor:pointer;margin-bottom:8px}
.gsec{font:700 14px Fredoka,sans-serif;color:#7a3f1c;margin:12px 0 4px;border-bottom:1px dashed #c9a45a;padding-bottom:2px}
.gstat{display:grid;grid-template-columns:52px 34px 1fr;gap:6px;align-items:center;font:600 13px Fredoka,sans-serif;color:#4a2d18;margin:3px 0}
.gstat b{display:block;height:9px;border-radius:5px;background:#d9c69a;overflow:hidden}.gstat b i{display:block;height:100%;background:#7a3f1c}
.gevo{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.gevo .st{text-align:center;cursor:pointer;font:600 12px Fredoka,sans-serif;color:#4a2d18}.gevo img{width:64px;height:64px;object-fit:contain;display:block}
.gevo .ar{font:700 11px Fredoka,sans-serif;color:#8a5a2a;text-align:center;min-width:54px}
.gtbl{width:100%;border-collapse:collapse;font:600 13px Fredoka,sans-serif;color:#4a2d18}.gtbl td{padding:3px 4px;border-bottom:1px solid #e6d2a4;vertical-align:top}
.gel{display:grid;grid-template-columns:1fr;gap:8px}.gel>div{background:#fbf3df;border:2px solid #d8bf8a;border-radius:12px;padding:8px 10px}
.gel h4{margin:0 0 4px;font:700 16px Fredoka,sans-serif;display:flex;align-items:center;gap:8px}
.gel p{margin:3px 0!important;font-size:13px!important}
.gcry{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}
.gcry>div{background:#fbf3df;border:2px solid #d8bf8a;border-radius:12px;padding:8px 10px;font:600 13px Fredoka,sans-serif;color:#4a2d18}
.gcry .gem{width:26px;height:26px;transform:rotate(45deg);border-radius:4px;display:inline-block;margin-right:8px;vertical-align:middle;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
.gcry p{font-size:13px!important;font-weight:500;margin:4px 0 0!important}.glock{opacity:.55}
@media (max-width:620px){.gtab{padding:5px 8px;font-size:12px}.ggrid{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}.gcell img{width:72px;height:72px}.grim h2{font-size:24px!important}}`;document.head.appendChild(st)})();
// ---------- portraits: your artwork if present, otherwise a render of the 3D model ----------
const ART=new Set(typeof ART_HAVE!=='undefined'?ART_HAVE:[]);
const PORT={cache:{},queue:[],init:false};
function portInit(){if(PORT.init)return;PORT.init=true;PORT.rt=new THREE.WebGLRenderTarget(256,256);PORT.scene=new THREE.Scene();
  PORT.scene.add(new THREE.HemisphereLight(0xfff6e8,0x8a7a6a,1.0));const d=new THREE.DirectionalLight(0xffffff,0.7);d.position.set(2,4,6);PORT.scene.add(d);PORT.cam=new THREE.PerspectiveCamera(28,1,0.05,60);
  PORT.px=new Uint8Array(256*256*4);PORT.cv=document.createElement('canvas');PORT.cv.width=PORT.cv.height=256;PORT.cx=PORT.cv.getContext('2d')}
function renderPortrait(sp){portInit();const g=makeFamiliar(sp);try{animFam(g,0.7,false)}catch(e){}g.rotation.y=-0.5;PORT.scene.add(g);g.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(g),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3()),R=Math.max(s.x,s.y,s.z)*0.62+0.05;
  const dist=R/Math.tan(THREE.MathUtils.degToRad(14))*1.02;PORT.cam.position.set(c.x+dist*0.28,c.y+dist*0.22,c.z+dist*0.93);PORT.cam.lookAt(c);
  const oc=renderer.getClearColor(new THREE.Color()),oa=renderer.getClearAlpha(),sm=renderer.shadowMap.enabled;
  renderer.shadowMap.enabled=false;renderer.setRenderTarget(PORT.rt);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(PORT.scene,PORT.cam);
  renderer.readRenderTargetPixels(PORT.rt,0,0,256,256,PORT.px);renderer.setRenderTarget(null);renderer.setClearColor(oc,oa);renderer.shadowMap.enabled=sm;
  PORT.scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  const id=PORT.cx.createImageData(256,256);for(let y=0;y<256;y++)id.data.set(PORT.px.subarray((255-y)*1024,(256-y)*1024),y*1024);PORT.cx.putImageData(id,0,0);
  const full=PORT.cv.toDataURL('image/png');for(let i=3;i<id.data.length;i+=4){if(id.data[i]>0){id.data[i-3]=60;id.data[i-2]=40;id.data[i-1]=26}}PORT.cx.putImageData(id,0,0);
  return{full,shadow:PORT.cv.toDataURL('image/png')}}
function artURL(sp,known){if(ART.has(sp))return known?'art/'+sp+'.webp':null;const p=PORT.cache[sp];return p?(known?p.full:p.shadow):null}
function fillPortraits(){const imgs=[...cardBody.querySelectorAll('img[data-sp]')].filter(i=>!i.dataset.done);if(!imgs.length)return;let n=0;
  for(const im of imgs){const sp=im.dataset.sp,known=im.dataset.k==='1';if(ART.has(sp)&&known){im.src='art/'+sp+'.webp';im.dataset.done=1;im.onerror=()=>{ART.delete(sp);im.dataset.done='';fillPortraits()};continue}
    if(!PORT.cache[sp]){if(n>=3)break;try{PORT.cache[sp]=renderPortrait(sp)}catch(e){PORT.cache[sp]={full:'',shadow:''}}n++}
    im.src=known?PORT.cache[sp].full:PORT.cache[sp].shadow;im.dataset.done=1}
  if(imgs.some(i=>!i.dataset.done))requestAnimationFrame(fillPortraits)}
// ---------- data helpers ----------
const EL_LORE={normal:['Everyday magic of hearth and field. Common, sturdy and found everywhere.'],fire:['Flame, sun and phoenix-fire. Burns away grass, frost and swarms.'],water:['Rivers, seas and rain. Douses fire and wears down earth and stone.'],
  grass:['Roots, leaves and the green growing world. Drinks up water and splits earth and stone.'],venom:['Poisons, thorns and bad air. Withers plants and swarms.'],sky:['Wind and wings. Strikes from above against grass, swarms and fighters.'],
  storm:['Lightning and thunder. Shocks water and sky, but earth swallows it whole.'],spirit:['Ghosts, wisps and the restless dead. Untouchable by ordinary blows.'],mind:['Dreams, visions and foresight. Overpowers fighters and poisons.'],
  might:['Strength of body and will. Breaks stone, frost and the ordinary.'],swarm:['Insects and many-legged things. Feasts on grass, poisons and minds.'],earth:['Soil, sand and tunnels. Grounds storms and buries fire and stone.'],
  stone:['Rock, crystal and mountain. Crushes fire, frost, sky and swarms.'],frost:['Ice and winter winds. Freezes grass, earth, sky and dragons of old.']};
const RITES=[['cut','Rite of the Blade','Cuts down small trees that block the way.'],['fly','Rite of Wings','Calls a familiar to carry you to a town you have visited.'],['surf','Rite of Tides','Lets a familiar carry you across water.'],
  ['strength','Rite of Might','Lets a familiar push heavy boulders.'],['flash','Rite of Light','Lights up the darkest caves.']];
const CRYSTAL_SLOTS8=['crag','tide','storm','c4','c5','c6','c7','c8'];
const CRY_INFO={storm:['Emberquay','Volta','Familiars move faster. One day it will let them carry you through the air to towns you know.'],crag:['Bluestone Crag','Bram','Familiars hit a little harder. Its light can brighten dark places.'],tide:['Azurmere','Nerissa','Said to calm wilful familiars. One day its power will let you cut down small trees.']};
function elChip(el){const E=EL[el]||[el,'#888'];return `<span class="tag" style="background:${E[1]}">${E[0]}</span>`}
function chainOf(sp){const pre={};for(const k in SP){const e=SP[k].evo,s=SP[k].stone;if(e)pre[e.to]=[k,e.trade?'Linden':'Lv '+e.lv];if(s)pre[s.to]=[k,ITEMS[s.item]?ITEMS[s.item].name:s.item]}
  let r=sp;while(pre[r])r=pre[r][0];const out=[[r,null]];let c=r;for(let i=0;i<5;i++){const e=SP[c].evo,s=SP[c].stone,n=e?e.to:s?s.to:null;if(!n)break;out.push([n,e?(e.trade?'Linden':'Lv '+e.lv):(ITEMS[s.item]?ITEMS[s.item].name:s.item)]);c=n}return out}
function habitats(sp){const out=[];for(const k in WILD){const sl=WILD[k].slots.filter(s=>s[1]===sp);if(!sl.length)continue;const lv=sl.map(s=>s[0]);out.push(`${(MP[k]&&MP[k].name)||k} (Lv ${Math.min(...lv)}${Math.max(...lv)>Math.min(...lv)?'–'+Math.max(...lv):''})`)}return out}
const pad3=n=>String(n).padStart(3,'0');
const GRIM={tab:'fam',filter:'all',sp:null};
function grimTabs(){return `<div class="gtabs">${[['fam','Familiars'],['el','Elements'],['spell','Spells'],['cry','Crystals']].map(([k,n])=>`<button class="gtab${GRIM.tab===k?' on':''}" data-g="tab:${k}">${n}</button>`).join('')}</div>`}
function grimFam(){const els=Object.keys(EL).filter(e=>CODEX_ORDER.some(k=>SP[k].types.includes(e)));
  const list=CODEX_ORDER.filter(k=>GRIM.filter==='all'||(S.seen.includes(k)&&SP[k].types.includes(GRIM.filter)));
  return `<div class="gchips"><button class="gchip${GRIM.filter==='all'?' on':''}" style="background:#7a3f1c" data-g="f:all">All</button>${els.map(e=>`<button class="gchip${GRIM.filter===e?' on':''}" style="background:${EL[e][1]}" data-g="f:${e}">${EL[e][0]}</button>`).join('')}</div>
  <div class="ggrid">${list.map(k=>{const seen=S.seen.includes(k),got=S.caught.includes(k);return `<div class="gcell" data-g="sp:${k}"><span class="no">${pad3(SP[k].dex)}</span>${got?'<span class="got">◉</span>':''}<img data-sp="${k}" data-k="${seen?1:0}" alt=""><div>${seen?SP[k].name:'?????'}</div><div class="dots">${seen?SP[k].types.map(t=>`<i style="background:${EL[t][1]}"></i>`).join(''):''}</div></div>`}).join('')||'<p>No familiars of this element seen yet.</p>'}</div>`}
function grimDetail(k){const P=SP[k],seen=S.seen.includes(k),got=S.caught.includes(k);if(!seen)return `<button class="gback" data-g="back">‹ Back</button><p>You haven't met this familiar yet.</p>`;
  const st=['HP','Attack','Defence','Special','Speed'].map((n,i)=>`<div class="gstat"><span>${n}</span><span>${got?P.base[i]:'?'}</span><b><i style="width:${got?Math.min(100,P.base[i]/1.6):0}%"></i></b></div>`).join('');
  const ch=chainOf(k).map(([s,how],i)=>(i?`<div class="ar">${how}<br>→</div>`:'')+`<div class="st" data-g="sp:${s}"><img data-sp="${s}" data-k="${S.seen.includes(s)?1:0}" alt="">${S.seen.includes(s)?SP[s].name:'?????'}</div>`).join('');
  const hab=habitats(k);const learn=got?(P.learn||[]).map(([l,m])=>MOVES[m]?`<tr><td>${l<=1?'Start':'Lv '+l}</td><td>${MOVES[m].name}</td><td>${elChip(MOVES[m].el)}</td></tr>`:'').join(''):'';
  const tr=P.evo&&P.evo.trade?' <i>Evolves when it crosses a linden gate.</i>':'';
  return `<button class="gback" data-g="back">‹ All familiars</button><div class="gdet"><div class="gart"><img data-sp="${k}" data-k="1" alt=""></div><div>
    <div class="gname">${pad3(P.dex)} · ${P.name}</div><div>${P.types.map(elChip).join(' ')} ${got?'<span class="tag" style="background:#7a3f1c">Befriended</span>':'<span class="tag" style="background:#a0886a">Seen</span>'}</div>
    <p>${got?P.lore+tr:'Befriend one to learn its story.'}</p>
    <div class="gsec">Nature</div>${st}
    <div class="gsec">Line</div><div class="gevo">${ch}</div>
    <div class="gsec">Found at</div><p>${hab.length?hab.join(' · '):'Not found in the wild so far.'}</p>
    ${got?`<div class="gsec">Moves it learns</div><table class="gtbl">${learn}</table>`:''}</div></div>`}
function grimEl(){const els=Object.keys(EL);const nm=e=>EL[e]?EL[e][0]:e;
  return `<div class="gel">${els.map(e=>{const att=CHART[e]||{};const strong=Object.keys(att).filter(k=>att[k]>1),weak=Object.keys(att).filter(k=>att[k]<1&&att[k]>0),none=Object.keys(att).filter(k=>att[k]===0);
    const fear=els.filter(o=>CHART[o]&&CHART[o][e]>1);const n=CODEX_ORDER.filter(k=>S.seen.includes(k)&&SP[k].types.includes(e)).length;
    return `<div><h4>${elChip(e)} <span style="font-size:12px;color:#8a5a2a">${n} seen</span></h4><p>${(EL_LORE[e]||[''])[0]}</p>
      <p><b>Strong against:</b> ${strong.map(nm).join(', ')||'—'}</p><p><b>Resisted by:</b> ${weak.map(nm).join(', ')||'—'}${none.length?` · <b>No effect on:</b> ${none.map(nm).join(', ')}`:''}</p><p><b>Weak to:</b> ${fear.map(nm).join(', ')||'—'}</p></div>`}).join('')}</div>`}
function grimSpell(){S.spellbook=S.spellbook||[];const tms=Object.keys(ITEMS).filter(k=>ITEMS[k].tm).sort((a,b)=>parseInt(a.slice(2))-parseInt(b.slice(2)));
  const rows=tms.map(k=>{const known=S.spellbook.includes(k)||(S.items[k]||0)>0,M=MOVES[ITEMS[k].tm];if(!known)return `<tr class="glock"><td>Scroll ${parseInt(k.slice(2))}</td><td>?????</td><td></td><td></td></tr>`;
    return `<tr><td>Scroll ${parseInt(k.slice(2))}${S.items[k]?` <b>×${S.items[k]}</b>`:''}</td><td><b>${M.name}</b>${M.desc?'<br><small>'+M.desc+'</small>':''}</td><td>${elChip(M.el)}</td><td>${M.pow?M.pow+' pw':''}${M.acc?' · '+M.acc+'%':''} · ${M.pp} PP</td></tr>`}).join('');
  const rites=RITES.map(([k,n,d])=>{const has=(S.rites||[]).includes(k);return `<tr class="${has?'':'glock'}"><td>${has?n:'?????'}</td><td>${has?d:'Not yet learned.'}</td></tr>`}).join('');
  return `<div class="gsec">Spell scrolls</div><p style="font-size:13px">A scroll teaches a familiar a move once, then crumbles. Read one from your Team screen.</p><table class="gtbl">${rows}</table>
    <div class="gsec">Rituals</div><p style="font-size:13px">Rituals are old rites that never fade. A familiar who knows one can use it outside of battle.</p><table class="gtbl">${rites}</table>`}
function grimCry(){const own=S.badges||[];return `<div class="gcry">${CRYSTAL_SLOTS8.map((k,i)=>{const C=CRYSTALS[k],has=own.includes(k),I=CRY_INFO[k];
    if(!has)return `<div class="glock"><span class="gem" style="background:#b8a888"></span><b>Crystal ${i+1}</b><br>${C&&I?'Earned at the '+I[0]+' Guild.':'Somewhere out in the world…'}</div>`;
    const col='#'+C.col.toString(16).padStart(6,'0');return `<div><span class="gem" style="background:${col}"></span><b>${C.name}</b><br><small>${I?I[0]+' Guild · '+I[1]:''}</small><p style="margin:4px 0 0">${I?I[2]:''}</p></div>`}).join('')}</div>`}
function grimoireHTML(){S.spellbook=S.spellbook||[];for(const k in S.items)if(ITEMS[k]&&ITEMS[k].tm&&S.items[k]>0&&!S.spellbook.includes(k))S.spellbook.push(k);
  const body=GRIM.tab==='fam'?(GRIM.sp?grimDetail(GRIM.sp):grimFam()):GRIM.tab==='el'?grimEl():GRIM.tab==='spell'?grimSpell():grimCry();
  return `<div class="grim"><h2>The Grimoire</h2><p class="gsub">Seen ${S.seen.length} · Befriended ${S.caught.length} of ${CODEX_ORDER.length} familiars · ${(S.badges||[]).length} crystals</p>${grimTabs()}<div id="gbody">${body}</div></div>`}
function grimRender(){const b=cardBody.querySelector('.grim');if(!b)return;b.outerHTML=grimoireHTML();setTimeout(fillPortraits,0);byId('cardIn').scrollTop=0}
codexHTML=function(){setTimeout(fillPortraits,0);return grimoireHTML()};
{const _sc=showCard;showCard=function(h){byId('cardIn').classList.toggle('grim',typeof h==='string'&&h.includes('class="grim"'));return _sc(h)}}
cardBody.addEventListener('click',e=>{const t=e.target.closest('[data-g]');if(!t||!cardBody.querySelector('.grim'))return;const [a,v]=t.dataset.g.split(':');typeof sfx==='function'&&sfx('tick');
  if(a==='tab'){GRIM.tab=v;GRIM.sp=null}else if(a==='f'){GRIM.filter=v}else if(a==='sp'){GRIM.tab='fam';GRIM.sp=v}else if(a==='back'){GRIM.sp=null}grimRender()});
byId('codexBtn').textContent='Grimoire';
// lines rebased on real creatures (see "Dewbrook Familiar Origins")
Object.entries({
  glimmervolt:"Like the Japanese dwarf flying squirrel, it glides between trees on folds of skin. Its tail crackles before a thunderstorm, and Japanese tales say the lightning beast Raijū is its ancestor.",
  sparkvolt:"It glides on wide skin-wings from treetop to treetop. Its tail ends in a lightning bolt, and when it is angry the fur on its cheeks crackles and glows.",
  hushpuff:"A hazel dormouse that sleeps for half the year and sings in its sleep. Anyone who hears it drifts off too; in old Europe, a dormouse curled in a teapot was a sign of a peaceful home.",
  hushmother:"A plump dormouse mother whose lullabies send whole woods to sleep. It is said to hum the songs that grandmothers once sang by the hearth.",
  brawnling:"A calf of the aurochs, the great wild ox of Europe's ancient forests. It stands on two legs to wrestle, and trains every day by lifting boulders.",
  brawnox:"A towering aurochs-keeper with horns as long as a man's arm. Its belt holds back its enormous strength, and builders are always happy to have one around.",
  slumberkin:"A pygmy hippopotamus that dangles its tail in the river to fish and dozes off while it waits. It takes it a whole minute to notice when something bites.",
  shellslumber:"A hermit crab looking for a new home chose its tail and never let go. Neither of them seems to mind.",
  sagebrine:"When the shell moved to its head, it grew wise. Like Oannes, the fish-cloaked sage of Mesopotamia who taught people to write, it shares what it knows with fishing villages."
}).forEach(([k,v])=>{if(SP[k])SP[k].lore=v});
// ---------- battle: a small Grimoire badge beside the foe's name ----------
(()=>{const st=document.createElement('style');st.textContent=`
.gbadge{display:inline-flex;align-items:center;gap:3px;margin-left:6px;padding:1px 7px;border-radius:9px;font:700 11px Fredoka,sans-serif;vertical-align:middle;line-height:16px}
.gbadge.new{background:linear-gradient(90deg,#f6c445,#ffe08a);color:#5a3a00;animation:gpulse 1.2s ease-in-out infinite}
.gbadge.own{background:#2f8f57;color:#fff}.gbadge.had{background:#c07a2a;color:#fff}.gbadge.seen{background:#9a8a70;color:#fff}
@keyframes gpulse{50%{transform:scale(1.08);box-shadow:0 0 8px #ffd34d}}
#foeLv{white-space:nowrap}.gbadge{white-space:nowrap}`;document.head.appendChild(st)})();
function ownCount(sp){return S.party.filter(m=>m.sp===sp).length+(S.box||[]).filter(m=>m.sp===sp).length}
function grimBadge(f){if(f.wasSeen===false)return '<span class="gbadge new" title="New Grimoire entry">✦ New</span>';
  const n=ownCount(f.sp);if(n)return `<span class="gbadge own" title="You have ${n}">◉${n>1?' ×'+n:''}</span>`;
  if(S.caught.includes(f.sp))return '<span class="gbadge had" title="Befriended before, none with you now">◎</span>';
  return '<span class="gbadge seen" title="Seen, never befriended">○</span>'}
{const _ub=updBars;updBars=function(me,foe){_ub(me,foe);if(foe&&foe.sp)foeName.insertAdjacentHTML('beforeend',grimBadge(foe))}}
