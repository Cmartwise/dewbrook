// =====================================================================
//  Familiar sprites: a familiar with cut-out artwork is shown in the world
//  as a camera-facing card of that art (2D-in-3D), with a blob shadow and
//  simple life: breathing, bobbing when it moves, squash and hop on attack.
// =====================================================================
const SPR_ALL=typeof SPRITE_HAVE!=='undefined'?SPRITE_HAVE:{};
// a sprite is only used once its art has loaded and is usable by WebGL (opened as a local file, browsers can block it)
const SPR={};
Object.keys(SPR_ALL).forEach(sp=>{const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=1;const x=c.getContext('2d');x.drawImage(im,0,0,1,1);x.getImageData(0,0,1,1);SPR[sp]=SPR_ALL[sp]}catch(e){}};im.src='art/'+sp+'_cut.webp'});
const SPR_SIZE={};            // optional per-familiar card height (world units)
const SPR_TEX={};
function sprTex(sp){if(!SPR_TEX[sp]){const t=new THREE.TextureLoader().load('art/'+sp+'_cut.webp');t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());SPR_TEX[sp]=t}return SPR_TEX[sp]}
function sprHeight(sp,_mf){if(SPR_SIZE[sp])return SPR_SIZE[sp];let h=0.8;try{const m=_mf(sp);h=m.userData.h||0.8}catch(e){}return Math.max(1.25,Math.min(2.8,h*1.9))}
{const _mf=makeFamiliar;makeFamiliar=function(sp){if(!SPR[sp])return _mf(sp);
  const [pw,ph]=SPR[sp];if(!SPR_SIZE[sp])SPR_SIZE[sp]=sprHeight(sp,_mf);const H=SPR_SIZE[sp],W=H*pw/ph;
  const g=new THREE.Group(),b=new THREE.Group();g.add(b);const u={b,sp,legs:[],segs:[],sprite:true,h:H*0.7,W,H};g.userData=u;
  const geo=new THREE.PlaneGeometry(W,H);geo.translate(0,H/2-H*0.03,0);
  const mat=new THREE.MeshBasicMaterial({map:sprTex(sp),transparent:true,alphaTest:0.04,depthWrite:false,side:THREE.DoubleSide,fog:true});
  const card=new THREE.Mesh(geo,mat);card.renderOrder=2;b.add(card);u.card=card;
  const sh=new THREE.Mesh(new THREE.CircleGeometry(W*0.3,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.2,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;sh.position.y=0.02;sh.scale.y=0.55;g.add(sh);u.shadow=sh;
  return g}}
const _spV=new THREE.Vector3(),_spR=new THREE.Vector3(),_spQ=new THREE.Quaternion(),_spE=new THREE.Euler(),_spF=new THREE.Vector3();
{const _af=animFam;animFam=function(g,t,moving){const u=g.userData;if(!u||!u.sprite)return _af(g,t,moving);
  const b=u.b,c=u.card;g.updateWorldMatrix(true,false);_spV.setFromMatrixPosition(g.matrixWorld);
  g.getWorldQuaternion(_spQ);_spE.setFromQuaternion(_spQ,'YXZ');
  const ang=Math.atan2(camera.position.x-_spV.x,camera.position.z-_spV.z);b.rotation.y=ang-_spE.y;
  // the art faces screen-right; mirror it when the familiar faces screen-left
  _spR.setFromMatrixColumn(camera.matrixWorld,0);_spF.set(Math.sin(_spE.y),0,Math.cos(_spE.y));const flip=_spF.dot(_spR)<-0.05?-1:1;
  const ph=t+(u.seed||(u.seed=Math.random()*9));
  let sx=1,sy=1,y=0,rz=0;
  if(moving){y=Math.abs(Math.sin(ph*11))*0.07;rz=Math.sin(ph*11)*0.04}else{const s=Math.sin(ph*2.2)*0.022;sy=1+s;sx=1-s*0.6}
  if(u.act){if(u.act.t0==null)u.act.t0=t;const k=Math.min(1,(t-u.act.t0)/u.act.d);if(k>=1)u.act=null;else{const e=Math.sin(k*Math.PI);
    if(u.act.kind==='atk'){y+=e*0.25;sy*=1+e*0.12;sx*=1-e*0.08;rz+=-flip*e*0.12}
    else if(u.act.kind==='hit'){rz+=Math.sin(k*Math.PI*6)*0.12*(1-k);c.material.color.setRGB(1,1-e*0.6,1-e*0.6)}}}
  if(!u.act)c.material.color.setRGB(1,1,1);
  c.scale.set(sx*flip,sy,1);c.rotation.z=rz;b.position.y=y;if(u.shadow){const k=1-Math.min(0.5,y);u.shadow.scale.set(k,0.55*k,1)}}}
function sprAct(g,kind,d){if(g&&g.userData&&g.userData.sprite)g.userData.act={kind,t0:null,d:d||0.35}}
{const _l=lunge;lunge=async function(m,target){sprAct(m,'atk',0.4);return _l(m,target)}}
{const _h=hitFx;hitFx=async function(m){sprAct(m,'hit',0.5);return _h(m)}}
{const _p=projFx;projFx=async function(a,d,el){sprAct(a,'atk',0.35);return _p.apply(this,arguments)}}
// finish restoring a save that needed the later scripts (new familiars, items, places)
if(!_restored){try{applyState();_restored=true}catch(e){console.error('restore failed',e)}}
