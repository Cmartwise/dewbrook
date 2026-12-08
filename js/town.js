// =====================================================================
//  Dewbrook — a quiet village of spirits and familiars (original design, Little Walker style)
//  Needs base.js (renderer, scene, toon materials, hero) loaded first.
// =====================================================================
const clock=new THREE.Clock();
const HR=0.35;
const MC={};const mc=c=>MC[c]||(MC[c]=mat(c));
const bx=(w,h,d,c,x,y,z,par=scene,ry=0,cast=true)=>{const b=Math.min(0.06,w/4,h/4,d/4);const o=mesh(rbox(w,h,d,b),typeof c==='number'?mc(c):c,cast);o.position.set(x,y,z);o.rotation.y=ry;par.add(o);return o};
const ell=(c,rx,ry,rz,x,y,z,par=scene,cast=true)=>{const o=mesh(new THREE.SphereGeometry(1,20,14),typeof c==='number'?mc(c):c,cast);o.scale.set(rx,ry,rz);o.position.set(x,y,z);par.add(o);return o};
const cyl=(rt,rb,h,c,x,y,z,par=scene,seg=20,cast=true)=>{const o=mesh(new THREE.CylinderGeometry(rt,rb,h,seg),typeof c==='number'?mc(c):c,cast);o.position.set(x,y,z);par.add(o);return o};
const glowM=c=>new THREE.MeshBasicMaterial({color:c});

// ---------- outline that also works for instanced meshes ----------
const olInst=new THREE.ShaderMaterial({side:THREE.BackSide,fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0.028}}]),
  vertexShader:'#include <fog_pars_vertex>\nuniform float t;void main(){vec3 p=position;vec3 n=normal;\n#ifdef USE_INSTANCING\np=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;\n#endif\np+=normalize(n)*t;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nvoid main(){gl_FragColor=vec4(.2,.13,.09,1.);\n#include <fog_fragment>\n}'});
const IG={};const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
function igroup(k,geo,matl,ol=true,shadow=true){IG[k]={geo,matl,ol,shadow,m:[],c:[]}}
function inst(k,x,y,z,ry=0,sx=1,sy=sx,sz=sx,col=null,rx=0,rz=0){const g=IG[k];_e.set(rx,ry,rz);_q.setFromEuler(_e);
  g.m.push(new THREE.Matrix4().compose(_v.set(x,y,z),_q,_s.set(sx,sy,sz)));g.c.push(col)}
const CHUNKS=[];
function buildInst(){for(const k in IG){const g=IG[k];if(!g.m.length)continue;const byC={};
  g.m.forEach((m,i)=>{const key=Math.floor(m.elements[12]/24)+','+Math.floor(m.elements[14]/24);(byC[key]=byC[key]||[]).push(i)});
  const anyC=g.c.some(c=>c!=null);
  for(const key in byC){const idx=byC[key],n=idx.length;const im=new THREE.InstancedMesh(g.geo,g.matl,n);im.castShadow=g.shadow;im.receiveShadow=true;im.frustumCulled=false;
    let cx=0,cz=0;idx.forEach((i,j)=>{im.setMatrixAt(j,g.m[i]);if(anyC)im.setColorAt(j,new THREE.Color(g.c[i]??0xffffff));cx+=g.m[i].elements[12];cz+=g.m[i].elements[14]});
    if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);const ch={im,cx:cx/n,cz:cz/n,shadow:g.shadow};
    {let r=0;idx.forEach(i=>{const e=g.m[i].elements,sc=Math.hypot(e[0],e[1],e[2]);r=Math.max(r,Math.hypot(e[12]-ch.cx,e[14]-ch.cz)+sc*1.5)});ch.r=r;ch.sph=new THREE.Sphere(new THREE.Vector3(ch.cx,2,ch.cz),r+6)}
    if(g.ol){const om=new THREE.InstancedMesh(g.geo,g.olMat||olInst,n);if(g.olMat)g.olMat.uniforms.uTime=WIND;idx.forEach((i,j)=>om.setMatrixAt(j,g.m[i]));om.frustumCulled=false;scene.add(om);ch.om=om}
    CHUNKS.push(ch)}}}
// chunk visibility: distance (every 0.3 s) + camera frustum (every frame); far chunks skip shadows and outlines
const _fr=new THREE.Frustum(),_fm=new THREE.Matrix4();
function updateChunks(){const hx=hero.position.x,hz=hero.position.z,out=where==='out',q=(typeof OPT!=='undefined'&&OPT.gfx)||'high';
  const far=q==='low'?62:q==='medium'?72:80,shR=q==='low'?26:q==='medium'?34:42;
  CHUNKS.forEach(c=>{const d=Math.hypot(c.cx-hx,c.cz-hz);c.near=out&&d<far+(c.r||0)*0.5;c.cast=d<shR+(c.r||0);c.olNear=q!=='low'||d<40+(c.r||0)});cullChunks()}
function cullChunks(){camera.updateMatrixWorld();_fm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_fm);
  CHUNKS.forEach(c=>{const v=!!c.near&&(!c.sph||_fr.intersectsSphere(c.sph));c.im.visible=v;c.im.castShadow=v&&c.cast&&c.shadow!==false;if(c.om)c.om.visible=v&&c.olNear})}

// ---------- canvas signs & pictures ----------
const redraws=[];
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.anisotropy=4;
  const f=()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true};f();redraws.push(f);return t}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>redraws.forEach(f=>f()));
const FONT='Fredoka, system-ui, sans-serif';
function fitT(x,txt,max,size,weight=700){let fs=size;x.font=`${weight} ${fs}px ${FONT}`;while(x.measureText(txt).width>max&&fs>10){fs-=2;x.font=`${weight} ${fs}px ${FONT}`}}
const signTex=(lines,w=512,h=280)=>ctex(w,h,(x)=>{x.fillStyle='#f3e3bd';x.fillRect(0,0,w,h);x.strokeStyle='#7a4b2a';x.lineWidth=12;x.strokeRect(10,10,w-20,h-20);
  x.fillStyle='#4a2d18';x.textAlign='center';x.textBaseline='middle';
  lines.forEach((l,i)=>{if(i===0){fitT(x,l,w-60,lines.length>1?h*0.3:h*0.38);x.fillText(l,w/2,lines.length>1?h*0.36:h/2)}
    else{fitT(x,l,w-60,h*0.13,600);x.fillText(l,w/2,h*0.62+(i-1)*h*0.17)}})});
function signBoard(x,z,lines,{w=1.8,h=1.0,ry=0,room='out'}={}){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  [-1,1].forEach(s=>bx(0.12,1.35,0.12,0x8a5634,s*(w/2-0.18),0.67,0,g));bx(w,h,0.12,0x8a5634,0,1.3,0,g);
  const f=mesh(new THREE.PlaneGeometry(w-0.14,h-0.14),new THREE.MeshToonMaterial({map:signTex(lines,512,Math.round(512*h/w)),gradientMap:gm}),false);f.position.set(0,1.3,0.065);g.add(f);
  circs.push({room,x,z,r:Math.min(0.5,w/2)});return g}
function picture(x,y,z,ry,w,h,draw,frame=0x7a4b2a){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);
  bx(w+0.14,h+0.14,0.06,frame,0,0,0,g);const p=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshToonMaterial({map:ctex(Math.round(256*w/h),256,draw),gradientMap:gm}),false);p.position.z=0.035;g.add(p);return g}
const landscape=(x,w,h)=>{const s=x.createLinearGradient(0,0,0,h);s.addColorStop(0,'#9fd3ef');s.addColorStop(1,'#f9e2b8');x.fillStyle=s;x.fillRect(0,0,w,h);
  x.fillStyle='#ffd66b';x.beginPath();x.arc(w*0.72,h*0.32,h*0.12,0,7);x.fill();
  x.fillStyle='#7fb85a';x.beginPath();x.moveTo(0,h*0.7);x.quadraticCurveTo(w*0.3,h*0.45,w*0.6,h*0.68);x.quadraticCurveTo(w*0.8,h*0.55,w,h*0.62);x.lineTo(w,h);x.lineTo(0,h);x.fill();
  x.fillStyle='#4f8f45';x.beginPath();x.moveTo(0,h*0.85);x.quadraticCurveTo(w*0.5,h*0.7,w,h*0.88);x.lineTo(w,h);x.lineTo(0,h);x.fill()};

// ---------- world data: three maps on the first-generation tile grid ----------
// T tree · . grass · P path · G tall grass · L ledge (hop down south only) · W water · F fence · f flowers
const circs=[],solids=[],portals=[];
const solid=(room,x,z,w,d)=>solids.push({room,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
const MAPDATA={"pallet": ["TTTTTTTTTTPPTTTTTTTT", "TT........P.......TT", "TT........P.......TT", "TT........P.......TT", "TT........P.......TT", "TT........P.......TT", "TT...PPPPPPPPP....TT", "TT......PPPP......TT", "TT.ffff.PP........TT", "TT.ffff.PP........TT", "TT......PP........TT", "TT......PP........TT", "TT......PPPPPP....TT", "TTFFFFFF..........TT", "TT..WWWW....ffff..TT", "TT..WWWW....ffff..TT", "TTTTWWWWTTTTTTTTTTTT", "TTTTWWWWTTTTTTTTTTTT"], "route": ["TTTTTTTTTTPPTTTTTTTT", "TT........PP......TT", "TT..GGGG..PP..GGGGTT", "TT..GGGG..PP..GGGGTT", "TT..GGGG..PP..GGGGTT", "TTLLLLLLLLPPLLLLLLTT", "TT........PP......TT", "TT..TT....PP..TT..TT", "TT..TT..GGGGG.TT..TT", "TT......GGGGG.....TT", "TT......GGGGG.....TT", "TTLLLLLL..PP.LLLLLTT", "TT........PP......TT", "TT..GGGG..PP......TT", "TT..GGGG..PP......TT", "TT..GGGG..PP..TT..TT", "TT........PP..TT..TT", "TTLLLLLLLLPPLLLLLLTT", "TT........PP......TT", "TT..TT....PPGGGGG.TT", "TT..TT....PPGGGGG.TT", "TT........PPGGGGG.TT", "TT........PP......TT", "TTGGGG....PP..TT..TT", "TTGGG.....PP..TT..TT", "TTGGGG....PP......TT", "TTLLLLLLLLPPLLLLLLTT", "TT........PP......TT", "TT........PP..GGGGTT", "TT..TT....PP..GGGGTT", "TT..TT....PP..GGGGTT", "TT........PP......TT", "TTGGGG....PP......TT", "TTGGGG....PP..TT..TT", "TT........PP..TT..TT", "TTTTTTTTTTPPTTTTTTTT"], "viridian": ["TTTTTTTTTTTTTTTTTPPPTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTPPPTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTT.PP.....TTTT..........TT", "TTTTTTTTTTTTTTTT.PP.....TTTT..........TT", "TTTTT........TTT.PP.....TTTT..........TT", "TTTTT.ffffff.TTT.PP...................TT", "TTTTT........TTT.PP...................TT", "TTTTTTTTTTTTTTTT.PP...................TT", "TTTTTTTTTTTTTTTT.PP...................TT", "TT..............TPPT..................TT", "TT...............PPPPP..ffff..........TT", "TTLLLLLLLLLLLLLL.PPP....ffff..........TT", "TT...............PPP..................TT", "TT........TTT....PPP............ffff..TT", "TT........TTT....PPP............ffff..TT", "TT........TTT....PPP..................TT", "PPPPPPPPPPPPPPPPPPPPPP................TT", "PPPPPPPPPPPPPPPPPPPP..................TT", "TT...............PPP..................TT", "TT...............PPP..................TT", "TT..........PPPPPPPPPPPPPPPPPPP.......TT", "TT..................PP................TT", "TT..................PP......LLLLLLLLLLTT", "TT..................PP................TT", "TT.WWWWWWW..........PP................TT", "TT.WWWWWWW..........PP................TT", "TT.WWWWWWW..fff.....PPPP..............TT", "TT.WWWWWWW..fff.....PP................TT", "TT.WWWWWWW..fff.....PP...........TTTTTTT", "TT.WWWWWWW..........PP...TTTTT...TTTTTTT", "TT.WWWWWWW..........PP...TTTTT...TTTTTTT", "TTTTTTTTT...........PP...TTTTT...TTTTTTT", "TTTTTTTTT...........PP...........TTTTTTT", "TTTTTTTTT...........PP...........TTTTTTT", "TTTTTTTTTTTTTTTTTTTTPPTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTPPTTTTTTTTTTTTTTTTTT"], "route22": ["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTT......TT..............GGGGGGGG..TT", "TTTTTT......TT..............GGGGGGGG..TT", "TTTTTT......TT..........PPP.GGGGGGGG..TT", "TTTTTT......TT..........PPP.GGGGGGGG..TT", "TT......PP..............PPP.GGGGGGGG..TT", "TT......PP..............PPP...........TT", "TT......PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP", "TT......PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP", "TT.............GGGGGGGG...............TT", "TT.............GGGGGGGG.LLLLLLLLLLLLL.TT", "TTWWWWW........GGGGGGGG.......GGGGGGG.TT", "TTWWWWW........GGGGGGGG.......GGGGGGG.TT", "TTWWWWW........GGGGGGGG.......GGGGGGG.TT", "TTWWWWW.......................GGGGGGG.TT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"], "route2": ["TTTTTTTPPTTTTTTTTTTT", "TTTTTTTPPTTTTTTTTTTT", "TT.....PP.GGGGGGG.TT", "TT.....PP.GGGGGGG.TT", "TT.....PP.GGGGGGG.TT", "TT.....PP.GGGGGGG.TT", "TT.....PP.GGGGGGG.TT", "TT.....PP.........TT", "TT.....PP...K.....TT", "TT.....PP...K.....TT", "TT.....PP.........TT", "TT.....PP.........TT", "TTTPPPPPPPPPPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPPPP..TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPPGGGGTT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTPP....TT", "TTTTTTTTTTTTTT....TT", "TTTTTTTTTTTTTT....TT", "TTTTTTTTTTTTTT....TT", "TTTTTTTTTTTTTT....TT", "TTTTTTTTTTTTTT....TT", "TT........C.......TT", "TT........C.......TT", "TT........C.......TT", "TT........C.......TT", "TT.PPPPPPPC.......TT", "TT.....PPPC.......TT", "TT.....PPPC.......TT", "TT.....PPPC.......TT", "TT.....PPPC.......TT", "TT.....PPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPC.......TT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTG...GPPPCGGGGGGGTT", "TTG...GPPPCGGGGGGGTT", "TTG...GPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TTGGGGGPPPCGGGGGGGTT", "TT.....PPPCGGGGGGGTT", "TT.....PPPCGGGGGGGTT", "TT.....PPPC.......TT", "TTTTTTTPPPTTTTTTTTTT", "TTTTTTTPPPTTTTTTTTTT"], "forest": ["TPPTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TPPPGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TPPPGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TGGGGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGGGGPGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTPPTGGGGT", "TGPPGTTTTTTTTTTTTTGGGGTTTTPPTGGGGT", "TGPPGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGPPGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGGGGGGGGGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGPPTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGPPTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGPPTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTTTTTTTTTTGGGGTTTTTTTGGGGT", "TGGGGTTTTGGGGGGGGGGGGGTTTTTTTGGGGT", "TGGGGTTTTGGGPGGGGGGGGGTTTTTTTGGGGT", "TGGGGTTTTGGGGGGGGGGGGGTTTTTTTGGGGT", "TGGGGGGGGGGGGPPPPPTTTTTTTTTTTGGGGT", "TGGGGGGGGGGGGPPPPPTTTTTTPPPPPGGGGT", "TGGGGGGGGGGGGPPPPPTTTTTTPPPPPGGGGT", "TGGGGGGGGGGGGTTTTTTTTTTTPPPPPGGGGT", "TGGGGGGGGGGGGTTTTTTTTTTTTTTTTGGGGT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTGGGGT", "TTTTTTTTTTTTTTTTTTTTTTTTPPTPPGGGGT", "TTTGGGGGGGGGGGPPPPPPGGGGPPGPPGGGGT", "TTTGGGGGGGGGGGPPPPPPGGGGGGGGGGGGGT", "TTTGGGGGGGGGGGPPPPPPGGGGGGGGGGGGGT", "TTTGGGGGGGGGGGPPPPPPGGGGGGGGGGGGGT", "TTTTTTTTTTTTTTTPPPPPTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTPPPPPTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTPPPPTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTPPPPTTTTTTTTTTTTTTT"]};
MAPDATA.crag=["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTT..............TTTTTTTTTTTTTTTTTT", "TTTTTTTT..............TTTTTTTTTTTTTTTTTT", "TTTTTTTT..............TTTTTTTTTTTTTTTTTT", "TTTTTTTT..............T..........TTTTTTT", "TTTTTTTT..............T..........TTTTTTT", "TT................FCFFT..........TTTTTTT", "TT.......PPPPPPPPPPPPPPPPPP...........TT", "TT.RR....PP..............PP....R......TT", "TT.......PP...........R..PP......R....TT", "TT.......PP..............PP...........TT", "TT....R..PP..............PP........R..TT", "TT.......PP..............PP...........TT", "TT.......PP..............PPPPP......R.TT", "TT.......PP..............PP...........TT", "TT...R...PP..............PP...........TT", "TT.......PP..............PP...........TT", "TTPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP", "TTPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPP", "TT...............PP...................TT", "TT...............PP..........R........TT", "TTLLLLLLL........PP.............TTTTTTTT", "TT...............PP..R..........TTTTTTTT", "TT...............PP........fffffTTTTTTTT", "TT...............PP....R...fffffTTTTTTTT", "TT...........PPPPPP........fffffTTTTTTTT", "TT...............PP........fffff......TT", "TT...............PP...............R...TT", "TT...............PP.LLLLLLLLL.........TT", "TT.....PPPPPPPPPPPP..............TTTTTTT", "TTTTT............PP..............TTTTTTT", "TTTTT............PP.TTTTTTTTTTTT.TTTTTTT", "TTTTT....R.......PP.TTTTTTTTTTTT.TTTTTTT", "TTTTTTTTTTTTTTTTTPPTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTPPTTTTTTTTTTTTTTTTTTTTT"];
// Stonestep Road (Route 3), Moonfoot Trail (Route 4) and Moonfall Mountain, decoded from the Gen 1 maps
// M mountain · S sign · B bollard · Y building · < > side ledges · Q cave wall · c cave floor · u upper cave floor · s cave steps · H ladder
Object.assign(MAPDATA,{"route3": ["MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMTP......<M", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMTP......<M", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPP......<M", "MMMMMMMMMMLLLLLLLLLLLLLLLLLLMMMMMMLLLLLLLLLLLLLLLLMMMMMMPP......<M", "MMMMMMMMMMPPPPPPPPPPPPPPPPPP<MMMMMPPPPPPPPPPPPPPPP<MMMMMPP..MMMMMM", "MMMMMMMMMMPPPPPPPPPPPPPPPPPP<MMMMMPPPPPPPPPPPPPPPP<MMMMMPP..<MMMMM", "MMMMMMMMMMPPPPPPPTPPPPPTPPPP<MMMMMPPPPMMMMMMPPPPPP<MMMMMPPPP<MMMMM", "LLLLMLLLLLL.LLLLLTLLLLLTLLL.LLLLLLLLL.<MMMMMLLLLL.<MMMMMLLL.LLLLLL", "..PPBPPPPPPPPPPPPTPPPPPTPPPPPPPPPPPPPP<MMMMMPPPPPP<MMMMMPP..GGGGGG", "..PPPPPPPPPPPPPPPTPPPPPTPPPPPPPPPPPPPP<MMMMMPPPPPPLLLLLLPPFSGGGGGG", "..PPPPPPPTPPPPPPPTPPPPPTGGGGGGGGGGGGGG<MMMMMPPPPPPPPPPPPPPGGGGGGGG", "..PPBPPPPTLLLLL.LTLLLLLTGGGGGGGGGGGGGG<MMMMMPPPPPPPPPPPPPPGGGGGGGG", "MMMMMMMMMMPPPPPPPPPPPPPTGGGGGGGGGGGGGG<MMMMMPPPPPPPPPPPPPPGGGGGGGG", "MMMMMMMMMMPPPPPPPPPPPPPTGGGGGGGGGGGGGG<MMMMMPPPPPPPPPPPPPPGGGGGGGG", "MMMMMMMMMMMMMMMMMMMMMMMMMMTTTTTTTTTTTTMMMMMMMMMMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMMMMMMMMTTTTTTTTTTTTMMMMMMMMMMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMMMMMMMMTTTTTTTTTTTTMMMMMMMMMMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMMMMMMMMTTTTTTTTTTTTMMMMMMMMMMMMMMMMMMMMMMMMMMMM"], "route4": ["MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMLLMLLLLMLMLLLLMLLLMLLLLLMLLLLLLLLLLLLLLLLLLLMMMMMMMMMM", "MMMMMMMMMMYYYYMMMMMMMMMMMMMMMMMMMMMMPP<PPPP>P>PPPP<PPP<PPPPP<PPPPPPPPPPP........<MMMMMMMMM", "MMMMLLLLLLYYYYLLMMMMMMMMMMMMMMMMMMMMPP<PPPP>P>PPPP<PPP<PPPPP<PPPPPPPPPPP........LLLLLLLLLL", "MMMM......YYYY..<MMMMMMMMMMMMMMMMMMMPP<PPPP>P>PPPP<PPP<PPPPP<PPPPPPPPPPP..................", "MMMM......YYYY..LL.LMMMM.LLLLLLLLLLLPPLLL.LLP>PPPP<PPP<PPPPPLLLLLLLLLLLLLLLLLLLLBBBBBBBBBB", "MMMM................<MMM......PPPPPPPPPPPPPPP>PPPP<PPP<PPPPPPPPPPPPPPPPP........BWWWWWWWWW", "MMMMLLLL.........S..<MMM...S..PPPPPPPPPPPPPPP>PPPP<PPPLLL.LLLLLLLLLLLLLLLLLLLLLLBWWWWWWWWW", "MMMM................<MMMPPPPPPPPPPPPPPPPPPPPP>PPPP<PPPPPPPPPPPPPPPPPPPPP........BWWWWWWWWW", "MMMM..........LLLLLLMMMMLLLLLLLLLLL.LLLLLLLLLLPPPPLLLLLLLLLLL.TTLLLLLLLLLLTTLLLLBBBBBBBBBB", "MMMM................<MMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPTPGGGGGGGGGGPT..............", "MMMMLLLLLLLL........<MMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPTPGGGGGGGGGGPT..............", "MMMM................<MMMMMMMMMMMMMMMMMMMMMPPPPPPPPPPPPPPPPPPPPTPGGGGGGGGGGPTPPPPBBBBBBBBBB", "MMMM..........LLLLLLMMMMMMMMMMMMMMMMMMMMMML.LLLLLLLLL.LLLLLLLLTPGGGGGGGGGGPTL.LLBPPPPPPPPP", "MMMMMM..............<MMMMMMMMMMMMMMMMMMMMMPPPPPPPPPPPPPPPPPPPPTPGGGGGGGGGGPPPPPPBPPPPPPPPP", "MMMMMMLLLL..........<MMMMMMMMMMMMMMMMMMMMMPPPPPPPPPPPPPPPPPPPPTPGGGGGGGGGGPPPPPPBPPPPPPPPP", "MMMMMM........MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPPP", "MMMMMM......MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPPP"], "moon1": ["QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQccccccccccQQccccccccccccccccccccccccQQ", "QQccccccccccQQccccccccccccccccccccccccQQ", "QQccccccccccQQccccccccccccccccccccccccQQ", "QQcccHccccccQQccccccccccccccccccccccccQQ", "QQccccccccccQQccccccccccccccccccccccccQQ", "QQccccccccccQQccccccccccccccccccccccccQQ", "QQccccccccccQQccccQQQQQQQQQQQQccccccccQQ", "QQccccccccccQQccccQQQQQQQQQQQQccccccccQQ", "QQccccccccccQQccccQQccccccccccccccccccQQ", "QQccccccccccQQcccHQQccccccccccccccccccQQ", "QQccccccccccQQccccQQccccccccccccQQccccQQ", "QQccccccccccQQccccQQccccccccccccQQccccQQ", "QQccccccccccQQccccQQccccccccccccQQccccQQ", "QQccccccccccQQccccQQcccccHccccccQQccccQQ", "QQccccccccccccccccQQccQQccccccccQQccccQQ", "QQccccccccccccccccQQccQQccccccccQQccccQQ", "QQQQQQQQQQccccccccQQccQQccccccccQQccccQQ", "QQQQQQQQQQccccccccQQccQQccccccccQQccccQQ", "QQccccccQQQQQQQQQQQQccQQccccccccQQccccQQ", "QQccccccQQQQQQQQQQQQccQQccccccccQQccccQQ", "QQccccccQQccccccccccccQQccccccccQQccccQQ", "QQccccccQQcccccQccccccQQccccccccQQccccQQ", "QQccccccccccccccccccccQQccccccccQQccccQQ", "QQccccccccccccccccccccQQccccccccQQccccQQ", "QQccccccccccccccQQQQQQQQccQQQQccQQccccQQ", "QQccccccccccccccQQQQQQQQccQQQQccQQccccQQ", "QQccccccccccccccQQQQccccccQQQQccccccccQQ", "QQccccccccccccccQQQQccccccQQQQccccccccQQ", "QQccccccccQQQQccQQQQccccccQQQQccccccccQQ", "QQccccccccQQQQccQQQQccccccQQQQccccccccQQ", "QQccccccccQQQQccQQQQccccccccccccccccccQQ", "QQccccccccQQQQccQQQQccccccccccccccccccQQ", "QQQQQQQQQQQQQQccQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQccQQQQQQQQQQQQQQQQQQQQQQQQ"], "moonb1": ["QQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQuuuuuuuu", "QQQQQQQQQQQQQQQQQQQQuuuHuuuH", "QQQQuuuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuHuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuuuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuuuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuuuuQQQQQQuuuuuuuuuuuuQQ", "QQQQuuuuQQQQQQuuuuuuuuuuuHQQ", "QQQQuuuuQQQQQQuuuuuuuuuuuuQQ", "QQQQuuuuQQQQQQuuuHuuuuuuuuQQ", "QQQQuuuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuuuuQQQQQQQQQQQQQQQQQQQQ", "QQQQuuuuQQQQQQQQQQQQQQQQuuuu", "QQQQuuuuQQQQQQQQQQQQQQQQuHuu", "QQQQuuuuuuuuuuuuuuuuuuQQuuuu", "QQQQuuuuuuuuuuuuuuuuuHQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQQQQQQQQQQQQQQQuuuu", "QQQQQQQQQQuuuuuuuuuuuuuuuuuu", "QQQQQQQQQQuuuHuuuuuuuuuuuuuu"], "moonb2": ["QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQuuuuuuuuuuuuuuQQQQQQQQQQQQQQQQQQQQQQQ", "QQQuuuuuuuuuuuuuuQQQQQQQQQQQQQQQQQQQQQQQ", "QQQuuuuuuuuuuuuuuQQQQQQQQQQQQQQQQQQQQQQQ", "QQQsQQQQQQQQuuQQQQQQuuuQQQQuuuuQQQQQQQQQ", "QQuuuuuuQuuuuuuuuQQQuuuQccQuuuuQccccQQQQ", "QQuuuHuuQuuuuuuuuQQQuuuQccQQssQQccccQQQQ", "QQuuuuuuQuuuuuuuuQQQuuuQccccccccccccQQQQ", "QQQQQQQQQQQQssQuuQQQuuuQcHcccccccQccQQQQ", "QQQQQQQQuuuuuuQuuQQQuuuQccccccccccccQQQQ", "QQQQQQQQuuuuuuQQQQQQuuuQccccccccccccQQQQ", "QQQQQQQQuuuuuuuuuuQQuuuuuuuuuQQuuuuuuuuQ", "QQQQQQQQQQQQuuQQQQQQuuuuuuuuuQQuuuuuuuuQ", "QQQQQQQQQQQQuuQQQQQQuuuuuuuuuQQuuuuuuuuQ", "QQQQQQQQQQQQuuQQQQQQuuuuQQssQQQQssQQuuuQ", "QQQQQQQuuuuuuuuuuuQQuuuuQccccccccccQuuuQ", "QQQQQQQuuuuuuuuuuuQQuHuuQccccccccccQuuuQ", "QQQQQQQuuuuuuuuuuuQQuuuuQccccccccccQuuuQ", "QQQQQQQuuuuuQQQQQQQQQQQQQQQQQQQQQQQQuuuQ", "QQQQQQQuuuuuQQQQQQQQQQQQQQQQQQQQQQQQuuuQ", "QQQQQQQuuuuuQQQQQQQQQQQuuuuQQQQQQQQQuuuQ", "QQQQQQQuuuuuQQuuuuuuuuQuuuuQuuQQuuuuuuuQ", "QQQQQQQuuuuuQQuuuuuuuuQQssQQuuQQuuuuuuuQ", "QQQQQQQuuuuuQQuuuuuuuuuuuuuuuuQQuuuuuuuQ", "QQQQQQQuuuuuQQuuuuuuuuuuuuuuuuQQuuuQQQQQ", "QQQQQQQuuuuuQQuuuuuuuuuuuuuuuuQQuuuQQQQQ", "QQQQQQQuuuuuQQuHuuuuuuuuuuuuuuQQuuuQQQQQ", "QQQQQQQuuuuuQQQQQQQQQQQQQQQQQQQQuuuQQQQQ", "QQQQQQQuuuuuQQQQQQQQQQQQQQQQQQQQuuuQQQQQ", "QQQQQQQuuuuuQQQQQQQQQQQQQQQQQQQQuuuQQQQQ", "QQQQQQQuuuuuuuuuuuuuuuuuuuuuuuuuuuuQQQQQ", "QQQQQQQuuuuuuuuuuuuuuuuuuuuuuuuuuuuQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ", "QQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQ"]});
// Azurmere, Goldspan Bridge, Seacliff Way (Gen 1 Cerulean City, Route 24, Route 25)  N bridge planks · U cut tree
Object.assign(MAPDATA,{"azur": ["MMMMMMMMMMMMMMWWWWWB..BPPPBWWWWWWWWWWWWW", "MMMMMMMMMMMMMMWWWWWB..BPPPBWWWWWWWWWWWWW", "MMMMMMMMMMMMMMWWWWWB..BPPPBWWWWWWWWWWWWW", "MMMMMMMMMMMMMMWWWWWB..BBLLBWWWWWWWWWWWWW", "MMMMMMWWWWWWWWWWWWWBPPBPPPBWWWWWWWWWWWWW", "MMMMMMWWWWWWWWWWWWWBPPBPPPBWWWWWWWWWWWWW", "MMMMMMWBTTTTTTTTTTTTPPTPPTTTTTTTTTTTTTTP", "MMMMMMWBPPPPPPPPPPPTPPTPPTPPPPPPPPTTTTTP", "MMMMMMWB..........PTPPTPPT........TTTTTP", "MMMMMMWB..........PTPPTPPT........TTTTTP", "MMMMMMWBYYYYYYYYYYYY......YYYYYY..YYYYYY", "LLLLKLWBYYYYYYYYYYYY......YYYYYY..YYYYYY", "......WB..............PP..PPPPPPF.PPPPBP", "......WB..............PP..PPPPPPF.PPPPBP", "WWWWWWWB..PPYYYYYYYYYYPP........F.....BP", "WWWWWWWB.LLLYYYYYYYYYYPP........F.....BB", "WWWWWWWB..PPPPPPPPYYYYPPYYYYYYYF..PP..PP", "BBBBBBBB..PPPPPPPPYYYYLLYYYYYYYY..PP..PP", "........................YYYYYYYY..PP..BB", ".......................SYYYYYYYYLLL..LBP", "BBBBBP..PPPPPPPPPPPPPP.............F..BP", "PPPPBP..PPPPPPPPPPPPPP.....S.......F..BP", "PPPPBP......YYYY........YYYYPPPPPP.F..BP", "PPPPBP......YYYY........YYYYPPPPPP.F..BP", "PPPPBP..PP..YYYY..YYYYYYYYYYYYYYYY.F..BP", "PPPPBP..PPFSYYYY..YYYYYYYYYYYYYYYY.F..BP", "PPPPBP.............................F..BP", "PPPPBP.............................F..BP", "PPPPBBTTTTTTTTTT..TUTTTTTTTTTTTTTTTT..BP", "PPPPBPPPPPPPPPPTFSTPPPPPPPPPPPPPPPPP..BP", "PPPPBP................................BP", "PPPPBP................................BP", "PPPPBPPPPPTP..PTPPPPPPPPBP..PBPPPPPPPPBP", "PPPPBBBBBBTP..PTLLLLLLLLBP..PBBBBBBBBBBP", "PPPPPPPPPPTP..PTPPPPPPPPBP..PBPPPPPPPPPP", "PPPPPPPPPPTP..PTPPPPPPPPBP..PBPPPPPPPPPP"], "route24": ["MMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMM", "MMMMMMMMMMMMMMMMMMMM", "MMMMLLLLLLLLLMLLMLLL", "MMMM.........>..<PPP", "MMMM.........>..<PPP", "MMMM.........>..<PPP", "MMMMLL.LLLLLLL..LLLL", "MMMM................", "MMMM................", "MMMMPPPPPPNNBBBBBBBB", "MMMMPPPPPPNNBPPPPPPP", "MMMMPPPPPPNNBPPPMMMM", "MMMMPPPPPPNNBPPP<MMM", "MMMMPPPPPPNNBPPP<MMM", "MMMMPPPPPPNNBPPP<MMM", "MMMMPPBWWBNNBPPP<MMM", "MMMMPPBWWBNNBPPP<MMM", "MMMMGGBWWBNNBPPP<MMM", "MMMMGGBWWBNNBPPP<MMM", "MMMMGGBWWBNNBPPP<MMM", "MMMMGGBWWBNNBPPPMMMM", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMGGBWWBNNBPPBWWWW", "MMMMWWWWWBNNBPPBWWWW", "MMMMWWWWWBNNBPPBWWWW", "MMMMWWWWWBNNBPPBWWWW", "MMMMWWWWWBNNBPPBWWWW"], "route25": ["MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM....<MMMMMMMMMMM", "MMMMMMMMMMLMLLLMLLLLLMLLLLLMLLLLLLLLLMLLLLLLYYYYLLLLLLLLMMMM", "MMMMMMMMMMPTPPPTPPPPPTPPPPPTPPPPPPPPPB......YYYY......PPWWWW", "LLLLLLLLLLPTPPPTPPPPPTPPPPUTPPPPPPPPPBFFFFFSYYYYFFFFFFBBWWWW", "PPGGGGGGPPPPPPPPPPPPPTTTPTPPPPPTPPPPPPPPPP........PPPPPBWWWW", "PPGGGGGGPPPPTPTPTPPPPTPPPTPPPPPTPPPPPPPPPP........PPPPPBWWWW", "PPPPPPPPPPTTPPPPTPTTPTPPPPPPPPPPPPPPPPPPPP........PPPPPBWWWW", "LLLLLLLLTPPPTPPPTPPPPTPPPPPPTTPPPPPPPPPPPP........PPPPPBWWWW", "..........TPTTPPTPPPPPPPPPPPTPPPPPPPPPBWWWWW....WWWWWWPBWWWW", "..........TPPPPPTPTPPPPPPPPPTPPPPPPPPPBWWWWW....WWWWWWPBWWWW", "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBWWWWW....WWWWWWPBWWWW", "PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPBWWWWW....WWWWWWPBWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPPPPPPPPPPPPPPPPPPBWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMBBBBBBBBBBBBBBBBBBBBWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWW", "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWW"]});
const T=1.5;
// Willow Walk, Saltmarsh Road, Emberquay (Gen 1 Route 5, Route 6, Vermilion City)
Object.assign(MAPDATA,{"route5": ["TP..PTPPPPPPPPBP..PB", "TP..PTPPPPPPPPBP..PB", "TP..PTPPPPPPPPBP..PB", "TP..PTLLLLLLLLBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTPPPPPPPPBP..PB", "TP..PTLLLLLLLLBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTPPPPPPPPBP..PB", "TP..PTLLLLLLLLBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTGGGGGGGGBP..PB", "TP..PTPPPPPPPPBP..PB", "TP..PTLLLLLLLLBP..PB", "TP...F........F...PB", "TP...F........F...PB", "TP...F..YYYF..F...PB", "TP...F..YYYY..F...PB", "TP...F..YYYY..F...PB", "TP...F..YYYY..F...PB", "TP...F........F...PB", "TP...FLLLLLLLLF...PB", "TP..............YYYY", "TP..............YYYY", "TP..............YYYY", "TP..............YYYY", "TP......F..F......PB", "TP......F..F.....SPB", "TP....YYYYYYYY....PB", "TP....YYYYYYYY....PB", "PT....YYYYYYYY....TP", "PTFFFFYYYYYYYYFFFFTP", "PTPPPPPPPPPPPPPPPPTP", "PTPPPPPPPPPPPPPPPPTP"], "route6": ["PPPPPPPPPBPBPPPPPPPP", "PPPPPPPPPBPBPPPPPPPP", "BBBBBBBBYYYYYYBBBBBB", "PPPPPPPPYYYYYYPPPPPP", "PPPPPPPPYYYYYYPPPPPP", "PPPPPPPPYYYYYYPPPPPP", "PPPPPPPPYYYYYYPPPPPP", "LLL.LLLLYYYYYYLLL.LL", "PPPPPPPPPPPPPPPPPPPP", "PPPPPPPPPPPPPPPPPPPP", "PPPPPPPPPPPPPPPPYYYY", "LLLLLLL.LLLLLLLLYYYY", "................YYYY", "................YYYY", "GGGG..GGGGGGGG......", "GGGG..GGGGGGGG.....S", "GGGG..GGGGGGGGGGGGGG", "GGGG..GGGGGGGGGGGGGG", "GGGG..GGGGGGGGGGGGGG", "GGGG..GGGGGGGGGGGGGG", "GGGG..............GG", "GGGG..............GG", "GGGGGGGGGGGGGGGG..GG", "GGGGGGGGGGGGGGGG..GG", "BWWWWWWWWWWWWWGG..GG", "BWWWWWWWWWWWWWGG..GG", "BWWWWWWWWWWWWWGG..GG", "BWWWWWWWWWWWWWGG..GG", "BBBBPPPP..........GG", "PPPBPPPP..........GG", "PPPBPPPP..PPGGGGGGGG", "PPPBBBBB..PPGGGGGGGG", "WWWWWWWB..BBBBBBBBBB", "WWWWWWWB..BPPPPPPPPP", "WWWWWWWB..BPPPPPPPPP", "WWWWWWWB..BPPPPPPPPP"], "verm": ["WWWWWWYYYYYYYYYYYY..YYYY................", "WWWWWWYYYYYYYYYYYY..YYYY................", "WWWWWWYYYYYYYYYYYY..YYYY................", "WWBBBBYYYYYYYYYYYY..YYYYFFFSFFFFFF......", "WBWWWW............................F.....", "WBWWWW............................F.....", "WBWWWWWWWW........................F.....", "WBWWWWWWWW........................F.....", "WBWWWWWWWWWWWWWW..................F.....", "WBWWWWWWWWWWWWWW..................F.....", "WBWWWWWWYYYYWWYYYY....YYYY........F.....", "WBWWWWWWYYYYWWYYYY....YYYY........F.....", "WBWWWW..YYYY..YYYY....YYYY........BB....", "WBWWWW.SYYYY..YYYY....YYYYFFFFFFFFBBFSFF", "WBWWWW..................................", "WBWWWW.......................S..........", "WBWWWW..YYYYYF........YYYYBWWW..BWWWWWWW", "WBWWWW..YYYYYY........YYYYBWWW..BWWWWWWW", "WBWWWW..YYYYYYPUBWWW..YYYYBWWW..BWWWWWWW", "WBWWWWFSYYYYYYTPBWWW..YYYYBWWW..BWWWWWWW", "WBWWWW..........BWWW......BWWW..WWWWWWWW", "WBWWWW..........BWWW......BWWW..WWWWWWWW", "WBWWWW..........BWWWWWWWWWWWWW..WWWWTTTT", "WBWWWW..........BWWWWWWWWWWWWW..WWWWTTTT", "WBWWWWWWWWWWWWWWWWWWWWWWWWWWWW..WWWWTTTT", "WBWWWWWWWWWWWWWWWWWWWWWWWWWWWW..WWWWTTTT", "WBWWWWWWWWWWWWWWWW..............WWWWBWWW", "WBWWWWWWWWWWWWWWWW..............WWWWBWWW", "WBWWWWWWWWWWWWWWWW..WWWWWWWWWWWWWWWWBWWW", "WBWWWWWWWWWWWWWWWW..WWWWWWWWWWWWWWWWBWWW", "WBWWWWWWWWWWWWWWBB..BBWWWWWWWWWWWWWWBWWW", "WBBBBBBBBBBBBBBBBB..BBBBBBBBBBBBBBBBBWWW", "WWWWWWWWWWWWWWWWWWYYWWWWWWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWWWW..WWWWWWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWWWW..WWWWWWWWWWWWWWWWWWWW", "WWWWWWWWWWWWWWWWWW..WWWWWWWWWWWWWWWWWWWW"]});
const MAPS=[{id:'pallet',name:'Dewbrook',x0:-15,z0:-19.5,w:20,h:18,rows:MAPDATA.pallet},
            {id:'route',name:'Mistwood Path',x0:-15,z0:-73.5,w:20,h:36,rows:MAPDATA.route},
            {id:'viridian',name:'Juniper Vale',x0:-30,z0:-127.5,w:40,h:36,rows:MAPDATA.viridian},
            {id:'route22',name:"Keeper's Way",x0:-90,z0:-115.5,w:40,h:18,rows:MAPDATA.route22},
            {id:'route2',name:'Juniper Trail',x0:-15,z0:-235.5,w:20,h:72,rows:MAPDATA.route2},
            {id:'forest',name:'Ashwood Forest',x0:130,z0:-260,w:34,h:48,rows:MAPDATA.forest},
            {id:'crag',name:'Bluestone Crag',x0:-30,z0:-289.5,w:40,h:36,rows:MAPDATA.crag},
            {id:'route3',name:'Stonestep Road',x0:30,z0:-277.5,w:66,h:18,rows:MAPDATA.route3},
            {id:'route4',name:'Moonfoot Trail',x0:105,z0:-304.5,w:90,h:18,rows:MAPDATA.route4},
            {id:'azur',name:'Azurmere',x0:240,z0:-316.5,w:40,h:36,rows:MAPDATA.azur},
            {id:'route24',name:'Goldspan Bridge',x0:255,z0:-370.5,w:20,h:36,rows:MAPDATA.route24},
            {id:'route25',name:'Seacliff Way',x0:285,z0:-370.5,w:60,h:18,rows:MAPDATA.route25},
            {id:'route5',name:'Willow Walk',x0:255,z0:-262.5,w:20,h:36,rows:MAPDATA.route5},
            {id:'route6',name:'Saltmarsh Road',x0:255,z0:-154.5,w:20,h:36,rows:MAPDATA.route6},
            {id:'verm',name:'Emberquay',x0:240,z0:-100.5,w:40,h:36,rows:MAPDATA.verm},
            {id:'moon1',name:'Moonfall Mountain 1F',x0:330,z0:-220,w:40,h:36,rows:MAPDATA.moon1,cave:true},
            {id:'moonb1',name:'Moonfall Mountain B1F',x0:400,z0:-220,w:28,h:28,rows:MAPDATA.moonb1,cave:true},
            {id:'moonb2',name:'Moonfall Mountain B2F',x0:450,z0:-220,w:40,h:36,rows:MAPDATA.moonb2,cave:true}];
const MP={};MAPS.forEach(m=>MP[m.id]=m);
function mapAt(x,z){for(const m of MAPS)if(x>=m.x0&&x<m.x0+m.w*T&&z>=m.z0&&z<m.z0+m.h*T)return m;return null}
function tileAt(x,z){const m=mapAt(x,z);if(!m)return 'X';const tx=Math.floor((x-m.x0)/T),ty=Math.floor((z-m.z0)/T);return m.rows[ty][tx]}
const tp=(id,tx,ty)=>{const m=MP[id];return{x:m.x0+(tx+0.5)*T,z:m.z0+(ty+0.5)*T}};
const BLOCK=new Set(['T','W','F','X','L','C','K','R','M','S','B','Y','<','>','Q','U']);
// cave floors on two levels: you can't step straight between the upper (u) and lower (c) floor, only via steps
const pairBlk=(ax,az,bx,bz)=>{const a=tileAt(ax,az);if(a!=='u'&&a!=='c')return false;const o=a==='u'?'c':'u';return[[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]].some(([p,q])=>tileAt(bx+p,bz+q)===o)};
const stepOK=(ax,az,bx,bz)=>walkable(bx,bz)&&!pairBlk(ax,az,bx,bz);
const walkable=(x,z)=>[[-0.3,-0.3],[0.3,-0.3],[-0.3,0.3],[0.3,0.3]].every(([a,b])=>!BLOCK.has(tileAt(x+a,z+b)));
const inRect=(r,x,z)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
function eachTile(fn){MAPS.forEach(m=>m.rows.forEach((row,ty)=>{for(let tx=0;tx<row.length;tx++)fn(row[tx],m.x0+(tx+0.5)*T,m.z0+(ty+0.5)*T,m,tx,ty)}))}
let seedN=7;const rnd=()=>{seedN=(seedN*16807)%2147483647;return(seedN-1)/2147483646};const rr=(a,b)=>a+rnd()*(b-a);

// ---------- ground, sea to the south, water tiles ----------
const grassC=0x6aa84a;
{const gr=mesh(new THREE.PlaneGeometry(520,420),mc(grassC),false);gr.rotation.x=-Math.PI/2;gr.position.set(40,0,-120);scene.add(gr)}
const waterM=new THREE.MeshToonMaterial({color:0x58b9dc,gradientMap:gm});
waterM.onBeforeCompile=sh=>{sh.uniforms.uTime=WIND;sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader='uniform float uTime;varying vec3 vWP;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','float wv=sin(vWP.x*0.9+uTime*1.3)*sin(vWP.z*0.7-uTime*0.9)+0.5*sin((vWP.x+vWP.z)*1.7+uTime*2.1);vec3 wc=diffuse*(1.0+0.07*wv);wc=mix(wc,vec3(0.9,0.97,1.0),smoothstep(1.2,1.45,wv)*0.35);vec4 diffuseColor=vec4(wc,opacity);')};
{const w=mesh(new THREE.PlaneGeometry(240,80),waterM,false);w.rotation.x=-Math.PI/2;w.position.set(0,0.04,7.5+40);scene.add(w)}
// rows of tiles merged into strips (water, paths)
function stripTiles(ch,make){MAPS.forEach(m=>m.rows.forEach((row,ty)=>{let s=-1;for(let tx=0;tx<=row.length;tx++){const on=row[tx]===ch;if(on&&s<0)s=tx;if(!on&&s>=0){make(m.x0+s*T,m.x0+tx*T,m.z0+ty*T,m.z0+(ty+1)*T);s=-1}}}))}
stripTiles('W',(x0,x1,z0,z1)=>{const w=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.02),waterM,false);w.rotation.x=-Math.PI/2;w.position.set((x0+x1)/2,0.04,(z0+z1)/2);scene.add(w)});
stripTiles('P',(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.01),mc(0xd9b878),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,0.025,(z0+z1)/2);scene.add(o)});
// soft banks around water tiles
eachTile((c,x,z,m,tx,ty)=>{if(c!=='W')return;[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dz])=>{const n=m.rows[ty+dz]&&m.rows[ty+dz][tx+dx];if(n&&n!=='W'&&n!=='T'){
  const b=mesh(new THREE.BoxGeometry(dx?0.18:T,0.12,dz?0.18:T),mc(0xcdb98e),false);b.position.set(x+dx*T/2,0.06,z+dz*T/2);scene.add(b)}})});
const waves=[];{const wg=new THREE.TorusGeometry(0.4,0.045,4,14,Math.PI);wg.rotateX(-Math.PI/2);
  const im=new THREE.InstancedMesh(wg,glowM(0xeaf8ff),40);im.frustumCulled=false;scene.add(im);
  for(let i=0;i<40;i++)waves.push({x:rr(-30,30),z:rr(9.5,30),p:rr(0,6.3),s:rr(0.6,1.3)});waves.im=im}
function updateWaves(t){const im=waves.im;waves.forEach((w,i)=>{const k=Math.max(0.001,Math.sin(t*0.9+w.p));
  _e.set(0,0,0);_q.setFromEuler(_e);im.setMatrixAt(i,new THREE.Matrix4().compose(_v.set(w.x+Math.sin(t*0.3+w.p)*0.6,0.06,w.z),_q,_s.set(w.s*k,1,w.s*k)))});im.instanceMatrix.needsUpdate=true}

// ---------- instanced groups ----------
const trunkG=new THREE.LatheGeometry(new THREE.SplineCurve([V(0.3,0),V(0.22,0.6),V(0.2,1.4),V(0.16,2)]).getPoints(8),9);
const sph=new THREE.SphereGeometry(1,16,12);
igroup('trunk',trunkG,mc(0x8a5634));igroup('crown',sph,mat(0xffffff));
igroup('post',rbox(0.12,0.8,0.08,0.03),mc(0xfaf6ec));igroup('rail',new THREE.BoxGeometry(1,0.07,0.05),mc(0xfaf6ec),false);
igroup('bush',sph,mat(0xffffff));igroup('tuft',(()=>{const g=new THREE.ConeGeometry(0.05,0.3,4);g.translate(0,0.15,0);return g})(),mat(0xffffff),false,false);
igroup('stem',new THREE.CylinderGeometry(0.015,0.015,0.32,4).translate(0,0.16,0),mc(0x3f7f35),false,false);
igroup('petal',new THREE.SphereGeometry(1,10,8),mat(0xffffff));igroup('rock',new THREE.DodecahedronGeometry(1,0),mc(0xa9a39a));
igroup('cab',sph,mc(0x7fbf55));
windify(IG.crown.matl,-1,0.5,0.06);IG.crown.olMat=olWind(-1,0.5,0.06);windify(IG.bush.matl,-1,0.5,0.035);IG.bush.olMat=olWind(-1,0.5,0.035);windify(IG.tuft.matl,0,3.3,0.05);
const WIND={value:0};
function windify(m,base,k,amp){m.onBeforeCompile=sh=>{sh.uniforms.uTime=WIND;sh.uniforms.uBase={value:base};sh.uniforms.uK={value:k};sh.uniforms.uAmp={value:amp};
  sh.vertexShader='uniform float uTime;uniform float uBase;uniform float uK;uniform float uAmp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wq=vec4(position,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nfloat wh=max(0.,(position.y-uBase)*uK);float ws=(sin(uTime*1.6+wq.x*0.35+wq.z*0.27)+0.35*sin(uTime*3.1+wq.x*0.9))*uAmp*wh;transformed.x+=ws;transformed.z+=ws*0.6;')}}
function olWind(base,k,amp){return new THREE.ShaderMaterial({side:THREE.BackSide,fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0.028},uBase:{value:base},uK:{value:k},uAmp:{value:amp}}]),
  vertexShader:'#include <fog_pars_vertex>\nuniform float t;uniform float uTime;uniform float uBase;uniform float uK;uniform float uAmp;void main(){vec3 p=position;vec3 n=normal;vec4 wq=vec4(p,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nfloat wh=max(0.,(position.y-uBase)*uK);float ws=(sin(uTime*1.6+wq.x*0.35+wq.z*0.27)+0.35*sin(uTime*3.1+wq.x*0.9))*uAmp*wh;p.x+=ws;p.z+=ws*0.6;\n#ifdef USE_INSTANCING\np=(instanceMatrix*vec4(p,1.)).xyz;n=mat3(instanceMatrix)*n;\n#endif\np+=normalize(n)*t;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nvoid main(){gl_FragColor=vec4(.2,.13,.09,1.);\n#include <fog_fragment>\n}'})}
const LEAF=[0x5fa04a,0x6fb355,0x4d8f42,0x58994a];
function tree(x,z,s=1){inst('trunk',x,0,z,rr(0,6),s,s,s);const c=LEAF[(rnd()*4)|0];
  inst('crown',x,2.3*s,z,0,1.35*s,1.25*s,1.35*s,c);inst('crown',x+0.15*s,3.25*s,z-0.1*s,0,0.95*s,0.9*s,0.95*s,LEAF[(rnd()*4)|0])}
function fence(x0,z0,x1,z1){const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),n=Math.max(1,Math.round(L/0.45)),ry=Math.atan2(-dz,dx);
  for(let i=0;i<=n;i++)inst('post',x0+dx*i/n,0.4,z0+dz*i/n,ry);
  [0.3,0.58].forEach(y=>inst('rail',(x0+x1)/2,y,(z0+z1)/2,ry,L,1,1));
  solid('out',(x0+x1)/2,(z0+z1)/2,Math.abs(dx)+0.14,Math.abs(dz)+0.14)}
const FLC=[0xff7a8a,0xffd23f,0xffffff,0xb38cff,0xff9f43,0x7fc8ff];
function flower(x,z,y=0){inst('stem',x,y,z);const c=FLC[(rnd()*FLC.length)|0];inst('petal',x,y+0.34,z,0,0.11,0.07,0.11,c);inst('petal',x,y+0.38,z,0,0.04,0.04,0.04,0xffe066)}
function flowerBed(x,z,w,d){bx(w,0.22,d,0x9b8f80,x,0.11,z,scene,0,false);bx(w-0.2,0.06,d-0.2,0x6b4a33,x,0.22,z,scene,0,false);
  for(let i=0;i<w*d*5;i++)flower(x+rr(-w/2+0.2,w/2-0.2),z+rr(-d/2+0.2,d/2-0.2),0.22);solid('out',x,z,w,d)}
const bush=(x,z,s=1)=>{inst('bush',x,0.45*s,z,0,0.7*s,0.55*s,0.7*s,LEAF[(rnd()*4)|0]);inst('bush',x+0.35*s,0.4*s,z+0.2*s,0,0.5*s,0.42*s,0.5*s,LEAF[(rnd()*4)|0]);circs.push({room:'out',x,z,r:0.75*s})};

// ---------- houses ----------
function win(par,x,y,z,w=0.95,h=0.85,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;par.add(g);
  bx(w+0.16,h+0.16,0.08,0xfaf6ec,0,0,0,g);bx(w,h,0.1,0x9fd4ea,0,0,0.01,g);
  bx(0.05,h,0.12,0xfaf6ec,0,0,0.02,g);bx(w,0.05,0.12,0xfaf6ec,0,0,0.02,g);bx(w+0.3,0.08,0.2,0xfaf6ec,0,-h/2-0.08,0.06,g);return g}
function windowBox(par,x,y,z){bx(1.0,0.2,0.26,0x8a5634,x,y,z,par);for(let i=0;i<5;i++)ell(FLC[i%FLC.length],0.08,0.08,0.08,x-0.36+i*0.18,y+0.15,z,par)}
function makeHouse(o){const g=new THREE.Group();g.position.set(o.x,0,o.z);scene.add(g);const W=o.w,D=o.d,H=o.h||2.7,rh=o.roofH||1.7,ov=0.45;
  bx(W+0.2,0.35,D+0.2,0xb9ad9c,0,0.17,0,g);bx(W,H,D,o.wall,0,0.35+H/2,0,g).userData.wall=1;
  const top=0.35+H-0.05,ye=rh*ov/(D/2+ov);
  const gs=new THREE.Shape();gs.moveTo(-D/2,0);gs.lineTo(D/2,0);gs.lineTo(D/2,ye);gs.lineTo(0,rh);gs.lineTo(-D/2,ye);gs.lineTo(-D/2,0);
  const gg=new THREE.ExtrudeGeometry(gs,{depth:W-0.04,bevelEnabled:false});gg.translate(0,0,-(W-0.04)/2);gg.rotateY(Math.PI/2);
  const gab=mesh(gg,mc(o.wall));gab.position.y=top;g.add(gab);
  const th=Math.atan2(rh,D/2+ov),L=Math.hypot(D/2+ov,rh)+0.12;
  [-1,1].forEach(s=>{const sl=mesh(rbox(W+ov*2,0.2,L,0.06),mc(o.roof));sl.userData.roof=1;sl.rotation.x=s*th;sl.position.set(0,top+rh/2+Math.cos(th)*0.1,s*(D/2+ov)/2+s*Math.sin(th)*0.1);g.add(sl)});
  bx(W+ov*2+0.05,0.16,0.26,o.ridge||0x8f3b2c,0,top+rh+0.08,0,g);
  if(o.chimney!==false)bx(0.55,1.2,0.55,0xa65a45,-W/2+1.1,top+rh*0.7,-D/4,g);
  // front: door, step, lamp
  const fz=D/2,dx=o.doorX||0,dw=o.doorW||1.0;
  bx(dw+0.24,2.05,0.1,0xfaf6ec,dx,0.35+1.0,fz+0.02,g);bx(dw-0.04,1.86,0.04,0x2a1d16,dx,0.35+0.94,fz+0.075,g,0,false);const dPiv=new THREE.Group();dPiv.position.set(dx-dw/2,0,fz+0.12);g.add(dPiv);bx(dw,1.9,0.1,o.door||0x8a5634,dw/2,0.35+0.95,0,dPiv);ell(0xe8c15a,0.05,0.05,0.05,dw-0.15,1.25,0.07,dPiv,false);
  if(dw>1.2)bx(0.04,1.9,0.16,0x5c3a22,dx,0.35+0.95,fz+0.07,g);
  ell(0xffd23f,0.06,0.06,0.06,dx+dw/2-0.15,1.3,fz+0.15,g);
  bx(dw+0.8,0.12,0.8,0xb9ad9c,dx,0.06,fz+0.5,g);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.12,12,10),glowM(0xffe7a0));lamp.position.set(dx-dw/2-0.3,2.25,fz+0.15);g.add(lamp);bx(0.08,0.3,0.12,0x2b2b33,dx-dw/2-0.3,2.45,fz+0.08,g);
  // keep windows clear of the door: slide them sideways, drop any that no longer fit on the wall
  const doorGap=dw/2+0.12+0.55,halfW=W/2-0.65,used=[];
  (o.wins||[]).forEach(w0=>{let wx=w0;if(Math.abs(wx-dx)<doorGap)wx=dx+(wx>=dx?1:-1)*doorGap;if(Math.abs(wx)>halfW)wx=dx+(wx>=dx?-1:1)*doorGap;
    if(Math.abs(wx)>halfW||Math.abs(wx-dx)<doorGap-0.01||used.some(u=>Math.abs(u-wx)<1.2))return;used.push(wx);win(g,wx,1.75,fz+0.02);if(o.boxes)windowBox(g,wx,1.18,fz+0.14)});
  if(o.side!==false)[-1,1].forEach(s=>win(g,s*(W/2+0.02),1.75,0,0.85,0.8,s*Math.PI/2));
  let back=null;if(o.backDoorX!=null){const bxp=o.backDoorX;bx(1.24,2.05,0.1,0xfaf6ec,bxp,1.35,-fz-0.02,g);bx(1.0,1.9,0.14,o.door||0x8a5634,bxp,1.3,-fz-0.05,g);
    back={room:'out',x:o.x+bxp,z:o.z-fz-0.45,r:0.75,need:0,ax:o.x+bxp,az:o.z-fz-1.45,face:Math.PI};portals.push(back)}
  solid('out',o.x,o.z,W+0.4,D+0.4);
  const door={room:'out',x:o.x+dx,z:o.z+fz+0.45,r:0.75,need:Math.PI,ax:o.x+dx,az:o.z+fz+1.45,face:0,piv:dPiv};portals.push(door);return{g,door,back}}
// ---------- buildings on the tile grid ----------
function bld(id,tx0,ty0,tw,th,dtx,o){const a=tp(id,tx0,ty0),b=tp(id,tx0+tw-1,ty0+th-1);const cx=(a.x+b.x)/2,front=b.z+T/2-0.1,w=tw*T-0.4,d=th*T-0.6;
  if(o.backTx!=null)o.backDoorX=tp(id,o.backTx,0).x-cx;const h=makeHouse(Object.assign({x:cx,z:front-d/2,w,d,doorX:tp(id,dtx,0).x-cx},o));h.w=w;h.d=d;return h}
// Dewbrook (Pallet Town): your house, the Hollin house, the Spirit Sanctum
const myHouse=bld('pallet',4,3,4,3,5,{wall:0xf3e2c4,roof:0xd0583f,wins:[1.3],boxes:true});
const nbHouse=bld('pallet',12,3,4,3,13,{wall:0xe9eef2,roof:0x3f7cc4,ridge:0x2c5a92,wins:[1.3],boxes:true,door:0x5b7d4a});
const lab=bld('pallet',10,8,6,4,12,{h:3.2,roofH:1.1,wall:0xefe9f6,roof:0x5b4a8a,ridge:0x463a6e,doorW:1.6,wins:[-3.0,1.4,2.9],chimney:false,door:0x6d5a9a});
{const g=lab.g;const top=0.35+3.2+1.1;
  const dish=mesh(lathe([V(0.001,0),V(0.5,0.08),V(0.85,0.32),V(0.9,0.36)],24),mc(0xdfe3e6));dish.rotation.x=-0.9;dish.position.set(2.6,top+0.55,-0.6);g.add(dish);
  cyl(0.06,0.08,0.6,0x9aa3a8,2.6,top+0.1,-0.4,g);cyl(0.03,0.03,1.6,0x6c7378,-3.1,top+0.6,0,g,8);ell(0xb48cff,0.1,0.1,0.1,-3.1,top+1.45,0,g);
  const sg=mesh(new THREE.PlaneGeometry(2.6,0.6),new THREE.MeshToonMaterial({map:ctex(520,120,(x,w,h)=>{x.fillStyle='#463a6e';x.fillRect(0,0,w,h);x.fillStyle='#f0cf86';x.textAlign='center';x.textBaseline='middle';fitT(x,'SPIRIT SANCTUM',w-40,66);x.fillText('SPIRIT SANCTUM',w/2,h/2+3)}),gradientMap:gm}),false);
  sg.position.set(0,2.85,lab.d/2+0.07);g.add(sg)}
const SIGN_TOWN=(()=>{const p=tp('pallet',7,9);return signBoard(p.x,p.z,['DEWBROOK','Shades of dawn on every path'])})();
const SIGN_HOME=(()=>{const p=tp('pallet',3,5);return signBoard(p.x,p.z,["IKA'S HOUSE"],{w:1.3,h:0.6})})();
const SIGN_HOLLIN=(()=>{const p=tp('pallet',11,5);return signBoard(p.x,p.z,['HOLLIN HOUSE'],{w:1.3,h:0.6})})();
const SIGN_LAB=(()=>{const p=tp('pallet',13,13);return signBoard(p.x,p.z,['SPIRIT SANCTUM'],{w:1.4,h:0.6})})();
// Mistwood Path (Route 1)
const SIGN_ROUTE=(()=>{const p=tp('route',9,27);return signBoard(p.x,p.z,['MISTWOOD PATH','Dewbrook ↕ Juniper Vale'],{w:1.6,h:0.9})})();
// Juniper Vale (Viridian City): healing hall, shop, school, family house, keeper guild
const hallH=bld('viridian',22,22,5,4,23,{wall:0xfbf6ee,roof:0xd96a86,ridge:0xb04f6a,doorW:1.5,wins:[-2.2,2.2],chimney:false,door:0xd96a86});
const shopH=bld('viridian',28,17,4,3,29,{wall:0xeef3f8,roof:0x3f7cc4,ridge:0x2c5a92,doorW:1.2,wins:[1.4],chimney:false,door:0x3f7cc4});
const schoolH=bld('viridian',20,13,4,3,21,{wall:0xf6efe0,roof:0x8a6db0,ridge:0x6a4f8e,wins:[1.3],chimney:false,door:0x7a5232});
const famH=bld('viridian',20,7,4,3,21,{wall:0xf3e2c4,roof:0xa86b3c,wins:[1.3],boxes:true});
const guildH=bld('viridian',29,2,7,6,32,{h:3.6,roofH:1.5,wall:0xe7dccb,roof:0x5b6b4a,ridge:0x3f4c33,doorW:1.8,wins:[-3.6,-2.2,2.2,3.6],chimney:false,door:0x5c3a22});
function wallSign(h,txt,col,w=2.4,y=2.72){const sg=mesh(new THREE.PlaneGeometry(w,0.55),new THREE.MeshToonMaterial({map:ctex(Math.round(110*w),60,(x,W,H)=>{x.fillStyle=col;x.fillRect(0,0,W,H);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';fitT(x,txt,W-20,34);x.fillText(txt,W/2,H/2+2)}),gradientMap:gm}),false);
  sg.position.set(0,y,h.d/2+0.07);h.g.add(sg);return sg}
wallSign(hallH,'HEALING HALL','#b04f6a');wallSign(shopH,'SHOP','#2c5a92',1.4);wallSign(schoolH,'SCHOOL','#6a4f8e',1.6);wallSign(guildH,'KEEPER GUILD','#3f4c33',2.8,3.1);
const SIGN_VALE=(()=>{const p=tp('viridian',16,17);return signBoard(p.x,p.z,['JUNIPER VALE','Evergreen, ever kind'])})();
const SIGN_GUILD=(()=>{const p=tp('viridian',27,7);return signBoard(p.x,p.z,['KEEPER GUILD','Leader: — away —'],{w:1.5,h:0.9})})();
const SIGN_TIPS1=(()=>{const p=tp('viridian',16,2);return signBoard(p.x,p.z,['KEEPER TIPS'],{w:1.4,h:0.6})})();
const SIGN_TIPS2=(()=>{const p=tp('viridian',22,29);return signBoard(p.x,p.z,['KEEPER TIPS'],{w:1.4,h:0.6})})();
// ---------- tiles: trees, ledges, fences, flowers, tall grass ----------
igroup('boulder',new THREE.DodecahedronGeometry(1,1),mat(0xffffff));
let caveMade=false;const CAVE={};igroup('thorn',new THREE.DodecahedronGeometry(1,1),mat(0xffffff));igroup('spike',new THREE.ConeGeometry(0.04,0.22,5),mc(0x9a7448),false);
igroup('ledge',rbox(T,0.62,0.4,0.06),mc(0x9a7448));igroup('ledgeTop',rbox(T+0.02,0.12,0.5,0.05),mc(0x5f9e45));
function tileTree(x,z){const s=rr(0.62,0.7);inst('trunk',x,0,z,rr(0,6),s,s,s);inst('crown',x+rr(-0.08,0.08),1.75*s+0.55,z+rr(-0.08,0.08),0,1.12,1.05,1.12,LEAF[(rnd()*4)|0])}
eachTile((c,x,z)=>{
  if(c==='T')tileTree(x,z);
  else if(c==='L'){inst('ledge',x,0.31,z+T/2-0.2);inst('ledgeTop',x,0.64,z+T/2-0.24)}
  else if(c==='F'){const v=(tileAt(x,z-T)==='F'||tileAt(x,z+T)==='F')&&tileAt(x-T,z)!=='F'&&tileAt(x+T,z)!=='F';if(v)fence(x,z-T/2,x,z+T/2);else fence(x-T/2,z,x+T/2,z)}
  else if(c==='C'){inst('thorn',x,0.45,z,rr(0,6),0.62,0.6,0.62,0x3f6b3a);for(let i=0;i<5;i++)inst('spike',x+rr(-0.4,0.4),0.5+rr(0,0.4),z+rr(-0.4,0.4),rr(0,6),1,1,1,null,rr(-0.8,0.8),rr(-0.8,0.8))}
  else if(c==='K'&&!caveMade){caveMade=true;const g=new THREE.Group();g.position.set(x,0,z+0.6);scene.add(g);ell(0x8a8478,1.6,1.3,1.1,0,0.4,-0.5,g);ell(0x9a9488,0.9,0.8,0.8,1.1,0.3,-0.3,g);const m=new THREE.Mesh(new THREE.CircleGeometry(0.62,20),glowM(0x120c08));m.position.set(0,0.62,0.52);g.add(m);CAVE.x=x;CAVE.z=z+0.6}
  else if(c==='R'){inst('boulder',x,0.42,z,rr(0,6),0.78,0.62,0.72,0x8fa0b4);inst('boulder',x+rr(-0.3,0.3),0.2,z+0.35,rr(0,6),0.36,0.3,0.34,0x7d8ea3)}
  else if(c==='f'){for(let i=0;i<5;i++)flower(x+rr(-0.6,0.6),z+rr(-0.6,0.6))}
  else if(c==='.'&&rnd()<0.18){for(let k=0;k<3;k++)inst('tuft',x+rr(-0.5,0.5),0,z+rr(-0.5,0.5),rr(0,6),1,rr(0.7,1.3),1,LEAF[(rnd()*4)|0],rr(-0.25,0.25),rr(-0.25,0.25))}});
// forest beyond the map edges (the sea continues south of Dewbrook)
{const done=new Set();MAPS.forEach(m=>{if(m.cave)return;for(let tx=-6;tx<m.w+6;tx++)for(let ty=-6;ty<m.h+6;ty++){const x=m.x0+(tx+0.5)*T,z=m.z0+(ty+0.5)*T;
  if(z>6.75&&m.id==='pallet')continue;if(x>195&&x<335&&z>-46.5&&z<25)continue;if(x>195&&x<240&&z>-101&&z<25)continue;const k=Math.round(x/T)+','+Math.round(z/T);if(done.has(k)||mapAt(x,z))continue;done.add(k);tileTree(x+rr(-0.2,0.2),z+rr(-0.2,0.2))}})}
stripTiles('G',(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),mc(0x4c8a3a),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,0.02,(z0+z1)/2);scene.add(o)});

// ---------- Route 1 tall grass (rustles when you walk through) ----------
const blades=[];{const bg=new THREE.ConeGeometry(0.075,0.8,4);bg.translate(0,0.4,0);
  eachTile((c,x,z)=>{if(c!=='G')return;for(let i=0;i<3;i++)for(let k=0;k<3;k++)blades.push({x:x-0.5+i*0.5+rr(-0.15,0.15),z:z-0.5+k*0.5+rr(-0.15,0.15),ry:rr(0,6),h:rr(0.85,1.3),s:1.25,tx:0,tz:0})});
  const im=new THREE.InstancedMesh(bg,mat(0xffffff),blades.length);im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;
  blades.forEach((b,i)=>im.setColorAt(i,new THREE.Color([0x4f9a3c,0x5aa845,0x468a36,0x62b04c][i%4])));im.instanceColor.needsUpdate=true;scene.add(im);blades.im=im;
}
function updateGrass(dt,t){const im=blades.im,hx=hero.position.x,hz=hero.position.z;
  blades.forEach((b,i)=>{if(Math.abs(b.z-hz)>13||Math.abs(b.x-hx)>16)return;const dx=b.x-hx,dz=b.z-hz,d=Math.hypot(dx,dz);let px=0,pz=0;if(d<1.0){const k=(1-d)*0.9/Math.max(d,0.1);px=dx*k;pz=dz*k}
    b.tx+=(px-b.tx)*Math.min(1,dt*10);b.tz+=(pz-b.tz)*Math.min(1,dt*10);const w=Math.sin(t*1.8+b.x*0.6+b.z*0.4)*0.07;
    _e.set(b.tz+w,b.ry,-b.tx);_q.setFromEuler(_e);im.setMatrixAt(i,new THREE.Matrix4().compose(_v.set(b.x,0,b.z),_q,_s.set(1.25,b.h,1.25)))});
  im.instanceMatrix.needsUpdate=true}

// ---------- people ----------
function makePerson(o){const g=new THREE.Group(),r=new THREE.Group();g.add(r);
  const sk=mc(o.skin||0xf1c6a0),sh=mc(o.shirt||0x8a6db0),pa=mc(o.pants||0x3b3b48),hm=mc(o.hair||0x5a3a22),coat=o.coat?mc(typeof o.coat==="number"?o.coat:0xf7f7f2):sh;
  const bd=mesh(lathe([V(0.001,0),V(0.3,0.04),V(0.44,0.25),V(0.42,0.5),V(0.3,0.72),V(0.001,0.8)]),sh);bd.position.y=0.55;
  const hd=mesh(new THREE.SphereGeometry(0.42,28,20),sk);hd.position.y=1.68;hd.scale.set(1,0.95,0.97);
  const e1=eye(-0.14),e2=eye(0.14);r.add(bd,hd,e1,e2,cheek(-0.25),cheek(0.25));
  const lL=limb(0.1,0.32,pa,false),lR=limb(0.1,0.32,pa,false);lL.position.set(-0.17,0.62,0);lR.position.set(0.17,0.62,0);
  const aL=limb(0.085,0.36,coat,true),aR=limb(0.085,0.36,coat,true);aL.position.set(-0.4,1.12,0);aR.position.set(0.4,1.12,0);aL.rotation.z=-0.25;aR.rotation.z=0.25;
  r.add(lL,lR,aL,aR);
  if(o.coat)r.add(mesh(lathe([V(0.001,0.3),V(0.52,0.32),V(0.48,0.62),V(0.46,1.0),V(0.36,1.32),V(0.001,1.38)]),coat));
  const st=o.style||'short';
  if(st!=='bald'){const c=mesh(new THREE.SphereGeometry(0.45,28,14,0,Math.PI*2,0,Math.PI*0.42),hm);c.position.y=1.69;r.add(c);ell(hm,0.42,0.38,0.32,0,1.64,-0.13,r)}
  if(st==='bob'||st==='long'){const l=st==='long'?0.34:0.2;[-1,1].forEach(s=>ell(hm,0.13,l,0.2,s*0.38,1.62-l*0.4,-0.05,r));ell(hm,0.4,l+0.1,0.22,0,1.6-l*0.4,-0.2,r)}
  if(st==='bun')ell(hm,0.17,0.17,0.17,0,2.1,-0.22,r);
  if(st==='spiky')for(let i=0;i<7;i++){const s=mesh(new THREE.ConeGeometry(0.1,0.3,8),hm);const a=(i/6-0.5)*2.2;s.position.set(Math.sin(a)*0.3,2.0,-0.1+Math.cos(a)*0.05);s.rotation.z=-a*0.6;s.rotation.x=-0.4;r.add(s)}
  if(st==='bald'){const f=mesh(new THREE.TorusGeometry(0.4,0.09,8,24,Math.PI*1.3),hm);f.rotation.set(Math.PI/2,0,-Math.PI*0.15+Math.PI);f.position.y=1.66;r.add(f);ell(hm,0.16,0.07,0.06,0,1.36,0.37,r)}
  if(o.glasses)glasses(r,1.72,0.43,o.glasses,false);
  smile(r,1.56,0.4,0x8a4636,0.08);
  g.userData={r,lL,lR,aL,aR,eyes:[e1,e2],blink:Math.random()*4};return g}
const npcs=[];
function addNPC(room,x,z,ry,look,beh='idle',extra={}){const p=makePerson(look);p.position.set(x,0,z);p.rotation.y=ry;scene.add(p);
  const n=Object.assign({p,room,beh,ry0:ry,t:rr(0,9),c:{room,x,z,r:0.42}},extra);circs.push(n.c);npcs.push(n);return n}
function updateNPCs(dt,t){for(const n of npcs){if(n.room!==where||n.hidden)continue;const u=n.p.userData;n.t+=dt;let moving=false;
  if(n.target){const dx=n.target.x-n.p.position.x,dz=n.target.z-n.p.position.z,d=Math.hypot(dx,dz),st=dt*(n.target.sp||3.2);
    if(d<=st){n.p.position.x=n.target.x;n.p.position.z=n.target.z;const r=n.target.res;n.target=null;r&&r()}else{n.p.position.x+=dx/d*st;n.p.position.z+=dz/d*st;n.p.rotation.y=Math.atan2(dx,dz);moving=true}n.c.x=n.p.position.x;n.c.z=n.p.position.z}
  else if(n.hold){}
  else if(n.beh==='walk'){const x=n.cx+Math.cos(n.ang+dt*0.3)*n.R,z=n.cz+Math.sin(n.ang+dt*0.3)*n.R;
    if(Math.hypot(hero.position.x-x,hero.position.z-z)>1.2){n.ang+=dt*0.3;n.p.position.set(x,0,z);n.p.rotation.y=Math.atan2(-Math.sin(n.ang),Math.cos(n.ang));moving=true}
    else{const ty=Math.atan2(hero.position.x-n.p.position.x,hero.position.z-n.p.position.z);n.p.rotation.y+=Math.atan2(Math.sin(ty-n.p.rotation.y),Math.cos(ty-n.p.rotation.y))*Math.min(1,dt*5)}
    n.c.x=n.p.position.x;n.c.z=n.p.position.z}
  else if(n.beh!=='sit'){const dx=hero.position.x-n.p.position.x,dz=hero.position.z-n.p.position.z,near=Math.hypot(dx,dz)<3.2;
    const ty=near?Math.atan2(dx,dz):n.ry0;n.p.rotation.y+=Math.atan2(Math.sin(ty-n.p.rotation.y),Math.cos(ty-n.p.rotation.y))*Math.min(1,dt*4)}
  const sw=moving?Math.sin(n.t*7)*0.6:0;
  if(n.beh==='sit'){u.lL.rotation.x=u.lR.rotation.x=-1.45+Math.sin(n.t*2)*0.15;u.r.position.y=-0.5;u.aL.rotation.x=u.aR.rotation.x=-0.9;if(n.bob)n.bob.position.y=0.06+Math.sin(n.t*2.4)*0.03}
  else{u.lL.rotation.x=sw;u.lR.rotation.x=-sw;u.aL.rotation.x+=(-sw-u.aL.rotation.x)*Math.min(1,dt*12);u.aR.rotation.x+=(sw-u.aR.rotation.x)*Math.min(1,dt*12);u.r.position.y=moving?Math.abs(Math.sin(n.t*7))*0.06:0;
    u.r.scale.y=1+(moving?0:Math.sin(n.t*2.1)*0.014);u.r.rotation.z=moving?Math.sin(n.t*7)*0.05:0}
  u.blink-=dt;if(u.blink<-0.13)u.blink=2+Math.random()*4;u.eyes.forEach(e=>e.scale.y=u.blink<0?0.15:1)}}
const palletGirl=(()=>{const p=tp('pallet',3,8);return addNPC('out',p.x,p.z,0,{shirt:0xe8a33d,hair:0x8b5a2b,style:'bun',pants:0x5b4a6a},'walk',{cx:p.x+0.6,cz:p.z,R:0.9,ang:0})})();
const palletMan=(()=>{const p=tp('pallet',11,14);return addNPC('out',p.x,p.z,0,{shirt:0x3f6b3a,hair:0x9a9a9a,style:'short',pants:0x4a4a55,skin:0xe8b48e},'walk',{cx:p.x,cz:p.z,R:1.0,ang:1})})();
// ---------- interiors (cutaway rooms far along x) ----------
const rooms={};const plankM=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.12});
function mkRoom(id,cx,w,d,floorC,wallC,name){const cz=0,rm={id,cx,cz,w,d,name};rooms[id]=rm;
  const fl=mesh(new THREE.BoxGeometry(w,0.3,d),mc(floorC),false);fl.position.set(cx,-0.15,cz);fl.userData.ol=1;scene.add(fl);
  for(let i=1;i<w/1.1;i++){const ln=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.01,d),plankM);ln.position.set(cx-w/2+i*1.1,0.005,cz);scene.add(ln)}
  const wm=mc(wallC),T=0.3,H=3;
  [[w+T*2,H,T,cx,cz-d/2-T/2],[T,H,d,cx-w/2-T/2,cz],[T,H,d,cx+w/2+T/2,cz]].forEach(([a,b,c,x,z])=>{
    const wl=mesh(new THREE.BoxGeometry(a,b,c),wm,false);wl.position.set(x,H/2,z);wl.userData.ol=1;scene.add(wl);
    const bb=mesh(new THREE.BoxGeometry(a+0.02,0.25,c+0.06),mc(0xffffff),false);bb.position.set(x,0.12,z);scene.add(bb)});
  // exit mat at the open front
  bx(1.4,0.03,0.8,0xe8553e,cx,0.015,cz+d/2-0.5,scene,0,false);
  const mp={room:id,x:cx,z:cz+d/2-0.45,r:0.8,need:0,ax:cx,az:cz+d/2-1.5,face:Math.PI};portals.push(mp);rm.mat=mp;return rm}
const link=(a,b)=>{a.to=b;b.to=a};
// furniture helpers (absolute coords, add solids)
function table(room,x,z,w,d,c=0xa86b3c){bx(w,0.12,d,c,x,0.78,z);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>bx(0.1,0.74,0.1,0x6b4a33,x+a*(w/2-0.12),0.37,z+b*(d/2-0.12)));solid(room,x,z,w,d)}
function chair(x,z,ry,c=0xd0583f){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);bx(0.46,0.08,0.46,c,0,0.46,0,g);bx(0.46,0.55,0.08,c,0,0.75,-0.2,g);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>bx(0.06,0.44,0.06,0x6b4a33,a*0.18,0.22,b*0.18,g))}
const BOOKC=[0xd0583f,0x2a7f7a,0xe8a33d,0x3f7cc4,0x7a5ab0,0x5aa845,0xf2f2ea];
function shelf(room,x,z,w=1.6,ry=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  bx(w,2.2,0.08,0x7a4a2a,0,1.1,-0.21,g);[-1,1].forEach(s=>bx(0.08,2.2,0.5,0x7a4a2a,s*(w/2-0.04),1.1,0,g));bx(w,0.08,0.5,0x7a4a2a,0,2.16,0,g);bx(w,0.1,0.5,0x7a4a2a,0,0.05,0,g);
  for(let r=0;r<3;r++){let px=-w/2+0.14;const y=0.35+r*0.68;bx(w-0.08,0.05,0.42,0xa86b3c,0,y-0.03,0.06,g,0,false);
  while(px<w/2-0.2){const bw=rr(0.08,0.15),bh=rr(0.36,0.52);bx(bw,bh,0.32,BOOKC[(rnd()*7)|0],px+bw/2,y+bh/2,0.08,g,rr(-0.05,0.05),false);px+=bw+0.015}}
  if(Math.abs(Math.sin(ry))>0.5)solid(room,x,z,0.5,w);else solid(room,x,z,w,0.5)}
function plant(room,x,z,s=1){cyl(0.22*s,0.16*s,0.4*s,0xc96a3f,x,0.2*s,z);[[0,0.75,0,0.32],[0.18,0.62,0.1,0.24],[-0.16,0.65,-0.08,0.25],[0.05,0.95,-0.05,0.2]].forEach(([a,b,c,r])=>ell(LEAF[(rnd()*4)|0],r*s,r*1.1*s,r*s,x+a*s,b*s,z+c*s));circs.push({room,x,z,r:0.3*s})}
const rug=(x,z,w,d,c)=>bx(w,0.03,d,c,x,0.016,z,scene,0,false);
function wallWin(rm,x){const z=rm.cz-rm.d/2+0.02,g=new THREE.Group();g.position.set(x,1.75,z);scene.add(g);bx(1.5,1.2,0.08,0xfaf6ec,0,0,0,g);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.0,0.06),glowM(0xbfe6f5));gl.position.z=0.03;g.add(gl);bx(0.05,1.0,0.1,0xfaf6ec,0,0,0.04,g);bx(1.3,0.05,0.1,0xfaf6ec,0,0,0.04,g);bx(1.7,0.08,0.2,0xfaf6ec,0,-0.62,0.08,g)}
const screenTex=(draw,w=256,h=160)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.ctx=c.getContext('2d');t.cw=w;t.ch=h;draw(t.ctx,w,h,0);t.draw=draw;return t};
function tvSet(room,x,z,tex,w=1.7){bx(w+0.4,0.5,0.55,0x6b4a33,x,0.25,z);bx(w,w*0.6,0.12,0x222228,x,0.5+w*0.32,z-0.08);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(w-0.12,w*0.6-0.12),new THREE.MeshBasicMaterial({map:tex}));s.position.set(x,0.5+w*0.32,z-0.015);scene.add(s);solid(room,x,z,w+0.4,0.55)}
const clockFace=(x,w,h)=>{x.fillStyle='#fffaf0';x.beginPath();x.arc(w/2,h/2,w/2-4,0,7);x.fill();x.strokeStyle='#4a2d18';x.lineWidth=8;x.stroke();x.lineWidth=6;
  x.beginPath();x.moveTo(w/2,h/2);x.lineTo(w/2,h*0.2);x.moveTo(w/2,h/2);x.lineTo(w*0.72,h/2);x.stroke();for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.fillStyle='#4a2d18';x.fillRect(w/2+Math.sin(a)*(w/2-18)-3,h/2-Math.cos(a)*(h/2-18)-3,6,6)}};
function wallClock(x,y,z){const c=mesh(new THREE.CylinderGeometry(0.32,0.32,0.06,28),mc(0x7a4a2a));c.rotation.x=Math.PI/2;c.position.set(x,y,z);scene.add(c);
  const f=new THREE.Mesh(new THREE.CircleGeometry(0.28,28),new THREE.MeshToonMaterial({map:ctex(128,128,clockFace),gradientMap:gm}));f.position.set(x,y,z+0.035);scene.add(f)}

// ===== your house, ground floor =====
const H1=mkRoom('h1',200,11,8,0xb98a5e,0xf0d6a8,"Ika's House");
{const c=H1.cx,z=H1.cz,bz=z-H1.d/2;
  bx(2.6,0.9,0.7,0xe9e2d3,c-3.0,0.45,bz+0.36);bx(2.7,0.08,0.76,0x9aa3a8,c-3.0,0.93,bz+0.38);solid('h1',c-3.0,bz+0.36,2.6,0.75);
  bx(0.5,0.02,0.4,0x222228,c-2.3,0.98,bz+0.4);ell(0x444450,0.1,0.02,0.1,c-2.42,0.99,bz+0.35);ell(0x444450,0.1,0.02,0.1,c-2.18,0.99,bz+0.47);
  bx(0.7,0.06,0.45,0xcfd6da,c-3.6,0.96,bz+0.4);bx(0.9,2.0,0.75,0xf2f4f4,c-4.95,1.0,bz+0.4);bx(0.05,0.5,0.06,0x9aa3a8,c-4.6,1.3,bz+0.8);solid('h1',c-4.95,bz+0.4,0.9,0.8);
  wallWin(H1,c-3.0);bx(2.6,0.7,0.4,0xd9cfbd,c-3.0,2.55,bz+0.22,scene,0,true);
  table('h1',c-3.0,z+0.4,2.0,1.2,0xc08a55);chair(c-3.6,z-0.55,0);chair(c-2.4,z-0.55,0);chair(c-3.6,z+1.35,Math.PI);chair(c-2.4,z+1.35,Math.PI);
  ell(0xf2f2ea,0.18,0.06,0.18,c-3.2,0.88,z+0.3);ell(0xd0583f,0.08,0.08,0.08,c-3.2,0.95,z+0.3);ell(0xffd23f,0.07,0.07,0.07,c-3.05,0.94,z+0.35);
  rug(c+1.5,z-0.4,3.4,2.4,0x6fa8b8);
  const tvT=screenTex((x,w,h,t)=>{x.fillStyle='#8fd0ef';x.fillRect(0,0,w,h);x.fillStyle='#6aa84a';x.fillRect(0,h*0.62,w,h);x.fillStyle='#ffd66b';x.beginPath();x.arc(w*0.8,h*0.25,16,0,7);x.fill();
    x.fillStyle='#fff';x.font=`700 20px ${FONT}`;x.textAlign='left';x.fillText('Weather: sunny ☀',12,28);x.fillStyle='#2f5f7a';x.fillRect(0,h-26,w,26);x.fillStyle='#fff';x.font=`600 14px ${FONT}`;x.fillText('Dewbrook today: calm, birdsong and a fresh sea breeze',(w-((t||0)*40)%(w*2.2)),h-8)});
  tvSet('h1',c+1.5,bz+0.35,tvT);H1.tv=tvT;
  const sofa=new THREE.Group();sofa.position.set(c+1.5,0,z+1.9);scene.add(sofa);bx(2.2,0.45,0.85,0x2a7f7a,0,0.3,0,sofa);bx(2.2,0.6,0.25,0x2a7f7a,0,0.75,0.32,sofa);
  [-1,1].forEach(s=>bx(0.25,0.62,0.85,0x236a66,s*1.1,0.4,0,sofa));ell(0xffd23f,0.22,0.2,0.08,-0.6,0.75,0.15,sofa);solid('h1',c+1.5,z+1.9,2.5,0.9);
  plant('h1',c-5.0,z+3.2,1.2);plant('h1',c+3.4,bz+0.45,0.9);wallClock(c-0.6,2.3,bz+0.03);
  picture(c+1.5,2.45,bz+0.03,0,1.3,0.7,landscape);
  // stairs up (right wall)
  const sx=c+H1.w/2-0.75;for(let i=0;i<8;i++){const h=0.33*(i+1);bx(1.3,h,0.39,0xa86b3c,sx,h/2,z-0.95-i*0.39)}
  bx(0.06,1.0,3.2,0x6b4a33,sx-0.68,0,z-2.5).position.y=0.5;for(let i=0;i<5;i++)bx(0.06,0.9+i*0.6,0.06,0x6b4a33,sx-0.68,(0.9+i*0.6)/2,z-0.95-i*0.75);
  solid('h1',sx,z-2.45,1.4,3.2);H1.up={room:'h1',x:sx,z:z-0.45,r:0.6,need:Math.PI,ax:sx,az:z+0.75,face:0};portals.push(H1.up);
  H1.mum=addNPC('h1',c-2.1,bz+1.1,Math.PI,{shirt:0xd96f8a,hair:0x6b4226,style:'bob',pants:0x4a4a62});}
link(myHouse.door,H1.mat);

// ===== your bedroom (upstairs) =====
const H2=mkRoom('h2',250,9,7,0xc99b6b,0xa9c8e8,"Ika's Room");
{const c=H2.cx,z=H2.cz,bz=z-H2.d/2;
  // bed
  bx(1.7,0.35,2.5,0x8a5634,c-3.25,0.25,bz+1.4);bx(1.55,0.22,2.3,0xffffff,c-3.25,0.5,bz+1.45);bx(1.6,0.12,1.5,0x2a7f7a,c-3.25,0.63,bz+1.95);
  ell(0xffffff,0.5,0.12,0.25,c-3.25,0.68,bz+0.5);bx(1.7,1.0,0.12,0x8a5634,c-3.25,0.6,bz+0.12);solid('h2',c-3.25,bz+1.4,1.75,2.55);
  wallWin(H2,c-3.25);
  // desk + PC
  bx(1.6,0.08,0.7,0xd8b47a,c-0.8,0.76,bz+0.4);[[-1],[1]].forEach(([s])=>bx(0.08,0.74,0.65,0xa88a5a,c-0.8+s*0.74,0.37,bz+0.4));
  const pcT=screenTex((x,w,h)=>{x.fillStyle='#3f7cc4';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(20,20,120,80);x.fillStyle='#2a7f7a';x.fillRect(20,20,120,16);x.fillStyle='#ffd23f';x.fillRect(160,30,70,50);
    x.fillStyle='#2b2b33';x.font=`600 13px ${FONT}`;x.fillText('Keeper journal',26,58);x.fillText('Day 1: begin!',26,78);x.fillStyle='#1d3f66';x.fillRect(0,h-18,w,18)});
  bx(0.9,0.58,0.06,0x2b2b33,c-0.8,1.18,bz+0.25);const pcs=new THREE.Mesh(new THREE.PlaneGeometry(0.8,0.48),new THREE.MeshBasicMaterial({map:pcT}));pcs.position.set(c-0.8,1.18,bz+0.285);scene.add(pcs);
  bx(0.12,0.3,0.12,0x2b2b33,c-0.8,0.92,bz+0.22);bx(0.6,0.03,0.2,0xeeeeee,c-0.8,0.81,bz+0.6);solid('h2',c-0.8,bz+0.4,1.6,0.75);chair(c-0.8,bz+1.2,Math.PI,0x3f7cc4);
  // TV + console + rug
  const gT=screenTex((x,w,h,t=0)=>{x.fillStyle='#204020';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=16)for(let j=0;j<h;j+=16){x.fillStyle=((i+j)/16)%2?'#3e7a3a':'#4a8a44';x.fillRect(i,j,16,16)}
    const px=(Math.floor(t*2)%10)*16+40;x.fillStyle='#d0583f';x.fillRect(px,64,16,16);x.fillStyle='#ffd23f';x.fillRect(px+4,58,8,6);x.fillStyle='#fff';x.font=`700 16px ${FONT}`;x.fillText('FAMILIAR QUEST',40,24)});
  tvSet('h2',c+1.4,bz+0.35,gT,1.4);H2.tv=gT;bx(0.5,0.12,0.35,0x9aa3a8,c+1.4,0.56,bz+0.3);
  rug(c+1.2,z-0.6,2.6,2.0,0xd96f8a);[[-0.35],[0.35]].forEach(([o])=>{bx(0.28,0.07,0.18,0x6b6b78,c+1.2+o,0.06,z-0.4,scene,o,false)});
  // stairs down (hole, back right)
  const sx=c+3.7;bx(1.3,0.02,1.9,0x2a1d16,sx,0.012,bz+0.95,scene,0,false);for(let i=0;i<3;i++)bx(1.2,0.02,0.36,0x6b4a33,sx,-0.2-i*0.3,bz+1.75-i*0.38,scene,0,false);
  bx(0.06,0.05,1.9,0x6b4a33,sx-0.68,1.0,bz+0.95);for(let i=0;i<4;i++)bx(0.06,1.0,0.06,0x6b4a33,sx-0.68,0.5,bz+0.08+i*0.6);
  solid('h2',sx+0.1,bz+0.95,1.5,1.9);H2.down={room:'h2',x:sx,z:bz+2.2,r:0.6,need:Math.PI,ax:sx,az:bz+3.5,face:0};portals.push(H2.down);
  plant('h2',c+2.6,bz+0.4,0.8);shelf('h2',c-H2.w/2+0.3,z+2.0,1.2,Math.PI/2);H2.shelf=1;
  picture(c+1.4,2.45,bz+0.03,0,1.1,0.6,(x,w,h)=>{x.fillStyle='#2a7f7a';x.fillRect(0,0,w,h);x.fillStyle='#ffd23f';x.textAlign='center';x.textBaseline='middle';fitT(x,'ONE DAY: MASTER KEEPER',w-30,30);x.fillText('ONE DAY: MASTER KEEPER',w/2,h/2)});}
link(H1.up,H2.down);H1.up.need=Math.PI;

// ===== neighbour's house =====
const R1=mkRoom('r1',300,10,8,0xc9a77c,0xe6efe0,'Hollin House');
{const c=R1.cx,z=R1.cz,bz=z-R1.d/2;
  shelf('r1',c-3.8,bz+0.3,1.6);shelf('r1',c-2.1,bz+0.3,1.6);wallWin(R1,c+0.6);
  table('r1',c+0.4,z+0.3,2.0,1.2,0xa86b3c);chair(c-0.2,z-0.65,0,0x3f7cc4);chair(c+1.0,z-0.65,0,0x3f7cc4);chair(c+0.4,z+1.25,Math.PI,0x3f7cc4);
  ell(0xffffff,0.25,0.05,0.25,c+0.4,0.86,z+0.3);ell(0xd0583f,0.12,0.1,0.12,c+0.3,0.93,z+0.25);ell(0x7fbf55,0.1,0.09,0.1,c+0.55,0.93,z+0.35);
  picture(c+3.0,1.8,bz+0.03,0,1.9,1.2,(x,w,h)=>{x.fillStyle='#f3e3bd';x.fillRect(0,0,w,h);x.strokeStyle='#5aa0c8';x.lineWidth=10;x.beginPath();x.moveTo(w*0.1,h*0.9);x.quadraticCurveTo(w*0.4,h*0.5,w*0.9,h*0.6);x.stroke();
    [[0.3,0.75,'Dewbrook'],[0.5,0.3,'Juniper Vale'],[0.8,0.42,'Bluestone Crag']].forEach(([a,b,t])=>{x.fillStyle='#d0583f';x.beginPath();x.arc(w*a,h*b,9,0,7);x.fill();x.fillStyle='#4a2d18';x.font=`700 20px ${FONT}`;x.textAlign='center';x.fillText(t,w*a,h*b-16)});
    x.strokeStyle='#7a4b2a';x.setLineDash([8,8]);x.lineWidth=4;x.beginPath();x.moveTo(w*0.3,h*0.75);x.lineTo(w*0.5,h*0.3);x.lineTo(w*0.8,h*0.42);x.stroke()});
  rug(c+0.4,z+0.3,3.6,2.8,0xe8a33d);plant('r1',c+4.3,bz+0.45,1.1);plant('r1',c-4.3,z+3.0,1.0);wallClock(c-0.9,2.3,bz+0.03);
  const sofa=new THREE.Group();sofa.position.set(c-3.6,0,z+1.6);sofa.rotation.y=Math.PI/2;scene.add(sofa);bx(2.0,0.45,0.85,0x7a5ab0,0,0.3,0,sofa);bx(2.0,0.6,0.25,0x7a5ab0,0,0.75,-0.32,sofa);solid('r1',c-3.6,z+1.6,0.9,2.1);
  R1.maren=addNPC('r1',c+2.4,z-1.2,-0.6,{shirt:0x5aa845,hair:0x3a2418,style:'long',pants:0x4a4a62});}
link(nbHouse.door,R1.mat);

// ===== the lab =====
const LB=mkRoom('lab',350,12,11,0xe6e2d8,0xf4f6f7,'Spirit Sanctum');
const blinks=[];
{const c=LB.cx,z=LB.cz,bz=z-LB.d/2;
  [-4.8,-3.1,3.1,4.8].forEach(x=>shelf('lab',c+x,bz+0.3,1.6));wallWin(LB,c-1.0);wallWin(LB,c+1.0);
  function machine(x,zz,w=1.2){bx(w,2.0,0.8,0xd8dde2,x,1.0,zz);bx(w-0.3,0.5,0.06,0x2b3a44,x,1.4,zz+0.42);
    for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(0.05,10,8),glowM(0xffffff));l.position.set(x-w/2+0.25+i*0.22,0.85,zz+0.42);scene.add(l);blinks.push({l,c:[0xff5a5a,0x5aff8a,0xffd23f,0x5ab8ff][i],p:rr(0,6)})}
    solid('lab',x,zz,w,0.85)}
  machine(c-5.3,z-1.2);machine(c-5.3,z+0.6);machine(c+5.3,z-1.2);
  const cT=screenTex((x,w,h,t=0)=>{x.fillStyle='#0f2a22';x.fillRect(0,0,w,h);x.strokeStyle='#5aff8a';x.lineWidth=2;x.beginPath();for(let i=0;i<w;i+=4)x.lineTo(i,h*0.55+Math.sin(i*0.08+t*3)*20);x.stroke();
    x.fillStyle='#5aff8a';x.font=`600 13px monospace`;['SPIRITS: 3','AURA: 37.2','STATUS: CALM'].forEach((s,i)=>x.fillText(s,10,20+i*16))});
  bx(1.8,1.1,0.2,0x2b3a44,c+5.0,1.7,z+1.2,scene,-Math.PI/2);const cs=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.95),new THREE.MeshBasicMaterial({map:cT}));cs.position.set(c+4.89,1.7,z+1.2);cs.rotation.y=-Math.PI/2;scene.add(cs);LB.scr=cT;
  bx(0.9,1.0,1.6,0xd8dde2,c+5.3,0.5,z+1.2);solid('lab',c+5.3,z+1.2,0.9,1.8);
  table('lab',c,z-1.0,2.6,1.0,0xf2f2ea);
  // desk with microscope & papers
  bx(1.8,0.08,0.8,0xd8b47a,c-2.6,0.76,z+2.2);[[-1],[1]].forEach(([s])=>bx(0.08,0.74,0.75,0xa88a5a,c-2.6+s*0.84,0.37,z+2.2));solid('lab',c-2.6,z+2.2,1.8,0.8);
  cyl(0.15,0.2,0.08,0x2b2b33,c-2.9,0.84,z+2.2);cyl(0.04,0.05,0.45,0x2b2b33,c-2.9,1.08,z+2.15);cyl(0.06,0.04,0.22,0x2b2b33,c-2.9,1.25,z+2.25).rotation.x=0.5;
  [0,1,2].forEach(i=>bx(0.32,0.01,0.42,0xffffff,c-2.2+i*0.1,0.81+i*0.01,z+2.2,scene,i*0.3,false));
  plant('lab',c-5.4,z+4.6,1.3);plant('lab',c+5.4,z+4.6,1.3);rug(c,z+1.2,3.2,2.6,0x8fb8c8);
  LB.hollin=addNPC('lab',c,z-2.1,0,{shirt:0x8a6db0,hair:0xbdbdbd,style:'bald',skin:0xf0c4a0,coat:true,glasses:0x444444,pants:0x55505a});
  LB.aide1=addNPC('lab',c-4.2,z+0.2,-Math.PI/2,{shirt:0x2a7f7a,hair:0x2b1d14,style:'short',coat:true,pants:0x3b3b48});
  LB.aide2=addNPC('lab',c+3.8,z+3.0,Math.PI,{shirt:0xd0583f,hair:0xc8783a,style:'bun',coat:true,glasses:0x6b4a33,pants:0x3b3b48});}
link(lab.door,LB.mat);

// =====================================================================
//  Juniper Vale interiors and people (Viridian City)
// =====================================================================
const HH=mkRoom('hh',520,10,8,0xe9e2d8,0xfdf1f4,'Healing Hall');
{const c=HH.cx,z=HH.cz,bz=z-HH.d/2;bx(4.2,1.0,0.8,0xd96a86,c,0.5,bz+1.6);bx(4.3,0.08,0.9,0xfaf3e6,c,1.04,bz+1.6);solid('hh',c,bz+1.3,4.3,1.6);
  for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),glowM(0xf0cf86));s.position.set(c+1.2+(i%3)*0.22,1.12,bz+1.5+Math.floor(i/3)*0.2);scene.add(s)}
  wallWin(HH,c-2.8);wallWin(HH,c+2.8);plant('hh',c-4.4,bz+0.45,1.1);plant('hh',c+4.4,bz+0.45,1.1);rug(c,z+1.0,3.6,2.6,0xd96a86);
  [[-3.4,1.6],[3.4,1.6]].forEach(([x,zz])=>{bx(1.6,0.45,0.6,0x8a5634,c+x,0.3,z+zz);solid('hh',c+x,z+zz,1.6,0.6)});
  bx(0.8,1.4,0.6,0x8aa0b8,c-4.3,0.7,z-0.6);bx(0.6,0.45,0.08,0x2b3a44,c-4.3,1.15,z-0.29);solid('hh',c-4.3,z-0.6,0.8,0.6);HH.vault={x:c-4.3,z:z-0.6};
  HH.healer=addNPC('hh',c,bz+0.55,0,{shirt:0x5aa845,hair:0xd9a441,style:'bun',coat:false,pants:0x3f6b3a,skin:0xf6cdb8});
  HH.visitor=addNPC('hh',c+3.4,z+2.6,Math.PI,{shirt:0x5b4a3a,hair:0xbdbdbd,style:'short',pants:0x4a4a62});
  HH.keeper=addNPC('hh',c-1.6,z+0.6,0.6,{shirt:0x3f7cc4,hair:0x2b1d14,style:'spiky',pants:0x3b3b48});
  HH.courier=addNPC('hh',c+4.3,bz+1.4,-Math.PI/2,{shirt:0xd96a86,hair:0x8b5a2b,style:'bun',pants:0x4a4a62});bx(0.9,0.9,0.6,0xd96a86,c+3.6,0.45,bz+1.4);solid('hh',c+3.6,bz+1.4,0.9,0.6)}
const SH=mkRoom('sh',570,9,7,0xd9c4a0,0xeef3f8,'Shop');
{const c=SH.cx,z=SH.cz,bz=z-SH.d/2;bx(0.8,1.0,3.0,0x3f7cc4,c-3.2,0.5,bz+2.2);bx(0.9,0.08,3.1,0xfaf3e6,c-3.2,1.04,bz+2.2);solid('sh',c-3.2,bz+2.2,0.9,3.0);
  SH.clerk=addNPC('sh',c-3.95,bz+2.2,Math.PI/2,{shirt:0x3f7cc4,hair:0x6b4226,style:'short',pants:0x3b3b48});
  [[0.4],[2.6]].forEach(([x])=>{shelf('sh',c+x,bz+0.3,1.8)});
  for(let i=0;i<2;i++){const x=c+0.4+i*2.2,zz=z+0.8;bx(1.6,1.1,0.6,0xa86b3c,x,0.55,zz);for(let k=0;k<5;k++)ell([0xb48cff,0xa3a8b0,0x6fd0f5,0xff8a3d,0x7cd65a][k],0.1,0.1,0.1,x-0.6+k*0.3,1.2,zz);solid('sh',x,zz,1.6,0.6)}
  wallWin(SH,c-1.4);plant('sh',c+4.0,z+2.8,1);
  SH.kid=addNPC('sh',c+1.5,z+2.0,0,{shirt:0xe8a33d,hair:0x6b4226,style:'spiky',pants:0x3b3b48},'walk',{cx:c+1.5,cz:z+2.0,R:0.7,ang:0});
  SH.shopper=addNPC('sh',c+0.4,z-0.4,Math.PI,{shirt:0x2a7f7a,hair:0x2b1d14,style:'short',pants:0x3b3b48})}
const SC=mkRoom('sc',620,9,7,0xc9a77c,0xf3ead8,'Keeper School');
{const c=SC.cx,z=SC.cz,bz=z-SC.d/2;
  picture(c,1.75,bz+0.04,0,3.2,1.4,(x,w,h)=>{x.fillStyle='#2f4a3a';x.fillRect(0,0,w,h);x.fillStyle='#f3ead8';x.font=`600 26px ${FONT}`;x.textAlign='left';
    ['Status ailments:','SLEEP · POISON · BURN · PARALYSIS','Cure them with salves or a Healing Hall!'].forEach((l,i)=>x.fillText(l,24,48+i*44))},0x6b4a33);SC.board={x:c,z:bz};
  bx(1.2,0.08,0.7,0xd8b47a,c,0.76,bz+1.2);solid('sc',c,bz+1.2,1.2,0.7);
  for(let r=0;r<2;r++)for(let i=0;i<3;i++){const x=c-2.4+i*2.4,zz=z+0.2+r*1.6;bx(1.1,0.08,0.6,0xd8b47a,x,0.72,zz);chair(x,zz+0.55,Math.PI,0x8a6db0);solid('sc',x,zz,1.1,0.6)}
  SC.notebook={x:c-2.4,z:z+1.8};bx(0.3,0.03,0.22,0xffffff,c-2.4,0.78,z+1.8,scene,0.3,false);
  shelf('sc',c-3.6,bz+0.3,1.2);plant('sc',c+3.8,bz+0.45,1);
  SC.teacher=addNPC('sc',c+1.25,bz+0.9,0,{shirt:0x8a6db0,hair:0x6b4226,style:'long',pants:0x4a4a62,glasses:0x444444});
  SC.student=addNPC('sc',c-2.4,z+2.35,Math.PI,{shirt:0xd96f8a,hair:0x3a2418,style:'bob',pants:0x4a5a7a},'sit')}
const NH=mkRoom('nh',670,9,7,0xb98a5e,0xf3e2c4,'Family House');
{const c=NH.cx,z=NH.cz,bz=z-NH.d/2;
  table('nh',c+0.6,z-0.2,1.8,1.1);chair(c,z-0.2,Math.PI/2);chair(c+1.2,z-0.2,-Math.PI/2);
  wallWin(NH,c-2);shelf('nh',c+2.6,bz+0.3,1.4);plant('nh',c-3.8,z+2.6,1.1);rug(c+0.4,z+1.2,3,1.8,0x3f7cc4);
  picture(c+0.6,1.8,bz+0.04,0,1.0,0.7,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#4a2d18';x.font=`700 22px ${FONT}`;x.textAlign='center';x.fillText('PIP',w/2,h*0.35);x.font=`500 16px ${FONT}`;x.fillText('feed twice a day',w/2,h*0.62)},0x8a5634);NH.note={x:c+0.6,z:bz};
  NH.dad=addNPC('nh',c+1.8,z-1.5,Math.PI*0.9,{shirt:0x5b7d4a,hair:0x9a9a9a,style:'bald',pants:0x4a4a55});
  NH.girl=addNPC('nh',c-3,z,Math.PI/2,{shirt:0xffd23f,hair:0x8b5a2b,style:'bun',pants:0x4a5a7a},'walk',{cx:c-3,cz:z+0.3,R:0.8,ang:0})}
const GD={x:guildH.door.x,z:guildH.door.z};
link(hallH.door,HH.mat);link(shopH.door,SH.mat);link(schoolH.door,SC.mat);link(famH.door,NH.mat);
// the old man asleep across the north road, his granddaughter beside him
const oldMan=(()=>{const p=tp('viridian',18,9);return addNPC('out',p.x,p.z,Math.PI/2,{shirt:0x8a7a5a,hair:0xd8d8d8,style:'bald',pants:0x5a5050,skin:0xe8b48e})})();
const grandkid=(()=>{const p=tp('viridian',17,9);return addNPC('out',p.x,p.z,Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'bob',pants:0x4a5a7a})})();
const roadBlock=(()=>{const p=tp('viridian',18,9);return{room:'out',x0:p.x-T/2,x1:p.x+T/2,z0:p.z-T/2,z1:p.z+T/2}})();solids.push(roadBlock);
const NPCAT=(id,tx,ty,ry,look,beh,ex)=>{const p=tp(id,tx,ty);return addNPC('out',p.x,p.z,ry,look,beh,ex&&Object.assign({cx:p.x,cz:p.z},ex))};
const valeKid=NPCAT('viridian',13,20,0,{shirt:0x6fb4ea,hair:0x2b1d14,style:'spiky',pants:0x3b3b48},'walk',{R:1.0,ang:0});
const valeKid2=NPCAT('viridian',30,25,0,{shirt:0xe8a33d,hair:0x6b4226,style:'short',pants:0x3b3b48},'walk',{R:1.0,ang:2});
const valeWalker=NPCAT('viridian',30,8,0,{shirt:0x7a5ab0,hair:0xbdbdbd,style:'short',pants:0x4a4a55});
const valeFisher=NPCAT('viridian',6,23,0,{shirt:0x3f6b3a,hair:0x9a9a9a,style:'short',pants:0x4a4a55,skin:0xe8b48e});
const routeClerk=NPCAT('route',5,24,-Math.PI/2,{shirt:0x3f7cc4,hair:0x6b4226,style:'short',pants:0x3b3b48});
const routeKid=NPCAT('route',15,13,0,{shirt:0xd0583f,hair:0x2b1d14,style:'spiky',pants:0x3b3b48},'walk',{R:0.9,ang:0});
// =====================================================================
//  Keeper's Way (Route 22), Juniper Trail (Route 2), Ashwood Forest
// =====================================================================
function addBackDoor(rm,col=0x8a5634){const z=rm.cz-rm.d/2;bx(1.5,2.3,0.12,0xfaf6ec,rm.cx,1.15,z+0.06);bx(1.2,2.1,0.14,col,rm.cx,1.05,z+0.09);
  const p={room:rm.id,x:rm.cx,z:z+0.6,r:0.75,need:Math.PI,ax:rm.cx,az:z+1.6,face:0};portals.push(p);rm.back=p;return p}
function gateRoom(id,cx,name,col){const rm=mkRoom(id,cx,9,6,0xd9c4a0,0xeee6d6,name);addBackDoor(rm,col);
  bx(2.6,0.9,0.6,col,rm.cx-2.6,0.45,rm.cz-0.6);solid(id,rm.cx-2.6,rm.cz-0.6,2.6,0.6);plant(id,rm.cx+3.8,rm.cz-rm.d/2+0.45,1);plant(id,rm.cx-3.8,rm.cz+2.3,0.9);return rm}
// Keeper's Way: the Summit Gate (Route 22 Gate)
const gate22=bld('route22',6,2,6,4,8,{h:3.0,wall:0xe7dccb,roof:0x6b5a8a,ridge:0x4a3d66,wins:[-1.6,1.9],chimney:false,door:0x5c3a22});wallSign(gate22,'SUMMIT GATE','#4a3d66',2.2);
const SIGN_LEAGUE=(()=>{const p=tp('route22',7,11);return signBoard(p.x,p.z,['KEEPER SUMMIT','Front gate ←'],{w:1.6,h:0.9})})();
const G22=gateRoom('g22',720,'Summit Gate',0x6b5a8a);G22.guard=addNPC('g22',G22.cx+1.7,G22.cz-G22.d/2+1.3,-0.6,{shirt:0x3f4c33,hair:0x2b1d14,style:'short',pants:0x3b3b48});
link(gate22.door,G22.mat);G22.back.to=G22.mat;
// Juniper Trail: forest gates, the trade house, the east gate and the cave
const gateS=bld('route2',2,40,4,4,3,{wall:0xe9eef2,roof:0x5b6b4a,ridge:0x3f4c33,wins:[1.3],chimney:false});wallSign(gateS,'ASHWOOD FOREST','#3f4c33',2.2);
const gateN=bld('route2',2,8,4,4,3,{wall:0xe9eef2,roof:0x5b6b4a,ridge:0x3f4c33,wins:[1.3],chimney:false});wallSign(gateN,'ASHWOOD FOREST','#3f4c33',2.2);
const tradeH=bld('route2',14,16,4,4,15,{wall:0xf3e2c4,roof:0xd0583f,wins:[1.3],boxes:true});
const gate2=bld('route2',14,35,4,5,15,{wall:0xe9eef2,roof:0x3f7cc4,ridge:0x2c5a92,wins:[1.3],chimney:false,backTx:16});
const SIGN_R2=(()=>{const p=tp('route2',5,65);return signBoard(p.x,p.z,['JUNIPER TRAIL','Juniper Vale ↕ Bluestone Crag'],{w:1.6,h:0.9})})();
const SIGN_CAVE=(()=>{const p=tp('route2',11,11);return signBoard(p.x,p.z,['BURROW CAVE'],{w:1.3,h:0.6})})();
const GFS=gateRoom('gfs',770,'Forest Gate (south)',0x5b6b4a),GFN=gateRoom('gfn',820,'Forest Gate (north)',0x5b6b4a),G2=gateRoom('g2',870,'Trail Gate',0x3f7cc4);
GFS.a=addNPC('gfs',GFS.cx+2.4,GFS.cz+0.6,-Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});
GFS.b=addNPC('gfs',GFS.cx-2.6,GFS.cz-1.5,0,{shirt:0x5aa845,hair:0x3a2418,style:'bun',pants:0x4a4a62});
GFN.a=addNPC('gfn',GFN.cx+2.4,GFN.cz-0.2,-Math.PI/2,{shirt:0x7a5ab0,hair:0x2b1d14,style:'short',pants:0x3b3b48,glasses:0x444444});
GFN.b=addNPC('gfn',GFN.cx-2.6,GFN.cz-1.5,0,{shirt:0x8a7a5a,hair:0xd8d8d8,style:'bald',pants:0x5a5050,skin:0xe8b48e});
G2.aide=addNPC('g2',G2.cx-2.6,G2.cz-1.5,0,{shirt:0x2a7f7a,hair:0x2b1d14,style:'short',coat:true,pants:0x3b3b48});
G2.kid=addNPC('g2',G2.cx+2.2,G2.cz+1.0,Math.PI,{shirt:0xe8a33d,hair:0x6b4226,style:'spiky',pants:0x3b3b48});
const TR2=mkRoom('tr2',920,9,7,0xb98a5e,0xf3e2c4,'Trail Cottage');
{const c=TR2.cx,z=TR2.cz,bz=z-TR2.d/2;table('tr2',c+0.8,z-0.6,1.8,1.1);chair(c+0.2,z-0.6,Math.PI/2);wallWin(TR2,c-1.8);shelf('tr2',c+2.8,bz+0.3,1.4);rug(c,z+1.2,3,1.8,0xd0583f);plant('tr2',c-3.8,z+2.6,1.1);
  TR2.trader=addNPC('tr2',c-2.2,z-1.2,0.4,{shirt:0x3f7cc4,hair:0x9a9a9a,style:'short',pants:0x4a4a55,glasses:0x444444});
  TR2.kid=addNPC('tr2',c+1.8,z+1.4,Math.PI,{shirt:0xffd23f,hair:0x8b5a2b,style:'bob',pants:0x4a5a7a})}
link(gateS.door,GFS.mat);link(gateN.door,GFN.back);link(tradeH.door,TR2.mat);link(gate2.door,G2.mat);link(gate2.back,G2.back);
// Ashwood Forest: entrance and exit lead into the two gate houses
const FOS=(()=>{const a=tp('forest',16,47);return{room:'out',x:a.x+0.75,z:a.z,r:1.7,need:0,ax:a.x+0.75,az:a.z-2.2,face:Math.PI}})();
const FON=(()=>{const a=tp('forest',1,0);return{room:'out',x:a.x+0.75,z:a.z,r:1.4,need:Math.PI,ax:a.x+0.75,az:a.z+2.2,face:0}})();
portals.push(FOS,FON);link(FOS,GFS.back);link(FON,GFN.mat);
const fsign=(tx,ty,l)=>{const p=tp('forest',tx,ty);return signBoard(p.x,p.z,l,{w:1.4,h:0.7})};
const FSIGNS=[[24,40,['KEEPER TIPS'],'KEEPER TIPS — If you want to avoid battles, stay out of the tall grass!'],[16,32,['TIP'],'For poison, use an Antidote! Get one at the Juniper Vale shop.'],
  [26,17,['KEEPER TIPS'],'KEEPER TIPS — Familiars give their best to keepers who look after them. Heal often!'],[4,24,['KEEPER TIPS'],'KEEPER TIPS — Weaken a familiar before you throw a Spirit Orb.'],
  [18,45,['KEEPER TIPS'],'KEEPER TIPS — Watch out for bug keepers hiding in the trees!'],[3,2,['EXIT'],'LEAVING ASHWOOD FOREST — Bluestone Crag lies to the north.']].map(([x,y,l,t])=>({s:fsign(x,y,l),t}));
const FTRAINERS=[{id:'bug1',tx:30,ty:33,dir:'left',party:[['stingrub',6],['silkling',6]],look:{shirt:0x5aa845,hair:0x2b1d14,style:'short',pants:0x3b3b48}},
  {id:'bug2',tx:30,ty:19,dir:'left',party:[['stingrub',7],['waxwrap',7],['stingrub',7]],look:{shirt:0x9bb83a,hair:0x6b4226,style:'spiky',pants:0x3b3b48}},
  {id:'bug3',tx:2,ty:18,dir:'down',party:[['stingrub',9]],look:{shirt:0xe8a33d,hair:0x3a2418,style:'short',pants:0x3b3b48}}];
FTRAINERS.forEach(t=>{const p=tp(t.map||'forest',t.tx,t.ty);t.npc=addNPC('out',p.x,p.z,t.dir==='left'?-Math.PI/2:t.dir==='down'?0:Math.PI,t.look);t.npc.ry0=t.npc.p.rotation.y;t.npc.hold=true});
const forestKid1=(()=>{const p=tp('forest',16,43);return addNPC('out',p.x,p.z,0,{shirt:0xd0583f,hair:0x2b1d14,style:'spiky',pants:0x3b3b48})})();
const forestKid2=(()=>{const p=tp('forest',27,40);return addNPC('out',p.x,p.z,0,{shirt:0x6fb4ea,hair:0x6b4226,style:'short',pants:0x3b3b48})})();
// =====================================================================
//  Bluestone Crag (Pewter City): museum, guild, healing hall, shop, two houses
// =====================================================================
const cn=(r,h,c,x,y,z,par,rx=0,rz=0)=>{const o=mesh(new THREE.ConeGeometry(r,h,10),mc(c));o.position.set(x,y,z);o.rotation.set(rx,0,rz);par.add(o);return o};
const CSTONE={wall:0xdfe4ea,roof:0x56708a,ridge:0x3c5266,chimney:false};
const museumH=bld('crag',10,3,8,5,14,Object.assign({},CSTONE,{h:3.6,roofH:1.3,doorW:1.6,wins:[-3.6,-2.2,2.2,3.6],door:0x5c3a22}));wallSign(museumH,'MUSEUM OF OLD TALES','#3c5266',3.4,3.1);
const annexH=bld('crag',18,2,4,4,19,Object.assign({},CSTONE,{wins:[1.3],door:0x5c3a22}));
const cguildH=bld('crag',12,13,8,5,16,{h:3.6,roofH:1.5,wall:0xb8c2cc,roof:0x4a5560,ridge:0x2f363d,doorW:1.8,wins:[-3.6,-2.2,2.2,3.6],chimney:false,door:0x4a3a2a});wallSign(cguildH,'KEEPER GUILD','#2f363d',2.8,3.1);
{const g=cguildH.g;[-1,1].forEach(s=>{ell(0x8fa0b4,0.55,0.45,0.5,s*(cguildH.w/2-0.5),0.45,cguildH.d/2+0.5,g);ell(0x7d8ea3,0.3,0.25,0.3,s*(cguildH.w/2-0.9),0.22,cguildH.d/2+0.8,g)});
  solid('out',cguildH.g.position.x-(cguildH.w/2-0.5),cguildH.g.position.z+cguildH.d/2+0.5,1.0,0.9);solid('out',cguildH.g.position.x+(cguildH.w/2-0.5),cguildH.g.position.z+cguildH.d/2+0.5,1.0,0.9)}
const cshopH=bld('crag',21,14,4,4,23,{wall:0xeef3f8,roof:0x3f7cc4,ridge:0x2c5a92,doorW:1.2,wins:[1.4],chimney:false,door:0x3f7cc4});wallSign(cshopH,'SHOP','#2c5a92',1.4);
const challH=bld('crag',11,22,5,4,13,{wall:0xfbf6ee,roof:0xd96a86,ridge:0xb04f6a,doorW:1.5,wins:[-2.2,2.2],chimney:false,door:0xd96a86});wallSign(challH,'HEALING HALL','#b04f6a');
const hareH=bld('crag',27,10,4,4,29,{wall:0xf3e2c4,roof:0x6b7d8a,ridge:0x4a5866,wins:[1.3],boxes:true});
const talkH=bld('crag',5,26,4,4,7,{wall:0xe9eef2,roof:0x7a5a8a,ridge:0x5a3d6a,wins:[1.3],boxes:true,door:0x5b7d4a});
const csg=(tx,ty,l,o)=>{const p=tp('crag',tx,ty);return signBoard(p.x,p.z,l,o)};
const SIGN_CRAG=csg(25,23,['BLUESTONE CRAG','A town hewn from blue stone']);
const SIGN_MUSEUM=csg(15,9,['MUSEUM','of Old Tales'],{w:1.5,h:0.9});
const SIGN_CGUILD=csg(11,17,['KEEPER GUILD','Leader: Bram'],{w:1.5,h:0.9});
const SIGN_CTIPS=csg(19,29,['KEEPER TIPS'],{w:1.4,h:0.6});
const SIGN_NOTICE=csg(33,20,['NOTICE!'],{w:1.3,h:0.6});
// people in the streets (positions from the original town)
const cragGirl=NPCAT('crag',8,15,0,{shirt:0x6fb4ea,hair:0x8b5a2b,style:'long',pants:0x4a5a7a},'walk',{R:0.8,ang:0});
const cragMan=NPCAT('crag',17,25,Math.PI,{shirt:0x3f6b3a,hair:0x2b1d14,style:'short',pants:0x3b3b48});
const cragNerd=NPCAT('crag',27,17,0,{shirt:0x7a5ab0,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444});
const cragGardener=NPCAT('crag',26,25,0,{shirt:0x5aa845,hair:0x6b4226,style:'short',pants:0x4a4a55,glasses:0x444444},'walk',{R:0.7,ang:0});
const cragBoy=NPCAT('crag',35,16,0,{shirt:0xd0583f,hair:0x2b1d14,style:'spiky',pants:0x3b3b48});
// ===== museum, ground floor =====
const MU1=mkRoom('mu1',970,14,9,0xd6d0c4,0xe8edf2,'Museum of Old Tales');
{const c=MU1.cx,z=MU1.cz,bz=z-MU1.d/2;
  // ticket counter by the entrance
  bx(0.8,1.0,2.4,0x56708a,c+2.6,0.5,z+1.6);bx(0.9,0.08,2.5,0xfaf3e6,c+2.6,1.04,z+1.6);solid('mu1',c+2.6,z+1.6,0.9,2.4);
  MU1.clerk=addNPC('mu1',c+3.4,z+1.6,-Math.PI/2,{shirt:0xf7f7f2,hair:0x6b4226,style:'short',coat:true,glasses:0x444444,pants:0x3b3b48});
  // rope line that funnels visitors past the counter
  for(let i=0;i<6;i++){cyl(0.05,0.07,0.9,0xc9a23a,c-5.4+i*1.3,0.45,z+1.0,scene,10);if(i<5){const r=cyl(0.025,0.025,1.3,0xb04f4a,c-4.75+i*1.3,0.82,z+1.0,scene,6);r.rotation.z=Math.PI/2}}solid('mu1',c-2.15,z+1.0,6.5,0.2);
  // the great wyvern skeleton
  const plat=(x,zz,w,d)=>{bx(w,0.35,d,0xbfb6a6,x,0.17,zz);solid('mu1',x,zz,w,d)};plat(c-2.0,bz+1.8,5.0,2.4);
  {const g=new THREE.Group();g.position.set(c-2.0,0.35,bz+1.8);scene.add(g);const bone=0xf3ead8;
    for(let i=0;i<9;i++){const s=ell(bone,0.16-i*0.008,0.14,0.14,-1.6+i*0.38,1.25+Math.sin(i*0.5)*0.25,0,g);if(i>1&&i<7){[-1,1].forEach(q=>{const r=cyl(0.03,0.03,0.6,bone,-1.6+i*0.38,0.95+Math.sin(i*0.5)*0.25,q*0.18,g,6);r.rotation.x=q*0.5})}}
    ell(bone,0.32,0.22,0.2,1.9,1.85,0,g);cn(0.12,0.5,bone,2.35,1.85,0,g,0,-Math.PI/2);ell(0x2b2b33,0.05,0.05,0.05,1.95,1.95,0.17,g,false);
    [-1,1].forEach(q=>{const w=cyl(0.03,0.03,1.6,bone,0.2,1.7,q*0.6,g,6);w.rotation.x=q*1.1;const w2=cyl(0.025,0.025,1.2,bone,0.0,2.1,q*1.25,g,6);w2.rotation.x=q*0.6;w2.rotation.z=0.5});
    [[-0.6,1],[0.6,1],[-0.6,-1],[0.6,-1]].forEach(([x,q])=>cyl(0.04,0.04,1.1,bone,x,0.55,q*0.15,g,6))}
  // the shell fossil
  plat(c+3.6,bz+1.4,2.0,1.6);{const g=new THREE.Group();g.position.set(c+3.6,0.35,bz+1.4);scene.add(g);ell(0xc9a77c,0.7,0.35,0.55,0,0.3,0,g);for(let i=0;i<4;i++){const r=mesh(new THREE.TorusGeometry(0.55-i*0.12,0.03,6,20),mc(0x8a6a4a));r.rotation.x=Math.PI/2;r.position.y=0.42+i*0.05;g.add(r)}}
  MU1.wyvern={x:c-2.0,z:bz+3.1};MU1.shell={x:c+3.6,z:bz+2.3};
  MU1.oldman=addNPC('mu1',c-4.4,z-0.75,Math.PI/2,{shirt:0x8a7a5a,hair:0xd8d8d8,style:'bald',pants:0x5a5050,skin:0xe8b48e});
  MU1.sci=addNPC('mu1',c+1.3,bz+2.6,0,{shirt:0xf7f7f2,hair:0x2b1d14,style:'short',coat:true,pants:0x3b3b48});
  // stairs up (left wall)
  const sx=c-MU1.w/2+0.75;for(let i=0;i<8;i++){const h=0.33*(i+1);bx(1.3,h,0.39,0x9a9488,sx,h/2,z+0.6-i*0.39)}solid('mu1',sx,z-0.9,1.4,3.2);
  MU1.up={room:'mu1',x:sx,z:z+1.1,r:0.6,need:Math.PI,ax:sx,az:z+2.2,face:0};portals.push(MU1.up);
  wallWin(MU1,c+1.2);wallWin(MU1,c+4.6);plant('mu1',c+6.2,z+3.4,1.1)}
link(museumH.door,MU1.mat);
// ===== museum, upper floor =====
const MU2=mkRoom('mu2',1020,14,8,0xd6d0c4,0xe8edf2,'Museum · Upper Floor');
{const c=MU2.cx,z=MU2.cz,bz=z-MU2.d/2;
  const sx=c-MU2.w/2+0.75;bx(1.3,0.02,1.9,0x2a1d16,sx,0.012,bz+0.95,scene,0,false);for(let i=0;i<3;i++)bx(1.2,0.02,0.36,0x6b4a33,sx,-0.2-i*0.3,bz+1.75-i*0.38,scene,0,false);
  solid('mu2',sx+0.1,bz+0.95,1.5,1.9);MU2.down={room:'mu2',x:sx,z:bz+2.2,r:0.6,need:Math.PI,ax:sx,az:bz+3.5,face:0};portals.push(MU2.down);
  // the fallen moon stone, under glass
  bx(1.2,0.9,1.2,0xbfb6a6,c-1.0,0.45,bz+1.4);solid('mu2',c-1.0,bz+1.4,1.2,1.2);
  const ms=new THREE.Mesh(new THREE.DodecahedronGeometry(0.28,0),new THREE.MeshToonMaterial({color:0xcfd6f5,gradientMap:gm,emissive:0x303a66}));ms.position.set(c-1.0,1.2,bz+1.4);scene.add(ms);MU2.stone=ms;
  const gl=new THREE.Mesh(new THREE.BoxGeometry(1.0,0.8,1.0),new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,opacity:0.18,depthWrite:false}));gl.position.set(c-1.0,1.3,bz+1.4);scene.add(gl);
  // a sky-ship model on a stand
  bx(3.2,0.3,1.4,0xbfb6a6,c+3.4,0.15,bz+1.2);solid('mu2',c+3.4,bz+1.2,3.2,1.4);
  {const g=new THREE.Group();g.position.set(c+3.4,0.9,bz+1.2);scene.add(g);const hull=mesh(lathe([V(0.001,-1.2),V(0.32,-0.8),V(0.4,0.2),V(0.3,0.9),V(0.001,1.3)],16),mc(0x8a5634));hull.rotation.z=Math.PI/2;g.add(hull);
    const bal=ell(0xd9a441,1.3,0.45,0.45,0,1.0,0,g);[-1,1].forEach(q=>cyl(0.02,0.02,0.6,0x5c3a22,q*0.6,0.5,0,g,6));cn(0.25,0.5,0xf3ead8,-1.35,0.2,0,g,0,Math.PI/2)}
  MU2.ship={x:c+3.4,z:bz+2.0};
  MU2.kid=addNPC('mu2',c-5.0,z+2.6,Math.PI,{shirt:0xe8a33d,hair:0x6b4226,style:'spiky',pants:0x3b3b48});
  MU2.gramps=addNPC('mu2',c-5.6,z+0.4,Math.PI/2,{shirt:0x5b4a3a,hair:0xd8d8d8,style:'bald',pants:0x4a4a55,skin:0xe8b48e});
  MU2.sci=addNPC('mu2',c+0.6,z+0.6,Math.PI,{shirt:0xf7f7f2,hair:0x6b4226,style:'short',coat:true,glasses:0x444444,pants:0x3b3b48});
  MU2.girl=addNPC('mu2',c+2.6,z+1.2,Math.PI,{shirt:0xffd23f,hair:0x3a2418,style:'bun',pants:0x4a5a7a});
  MU2.dad=addNPC('mu2',c+3.95,z+1.75,-Math.PI/2,{shirt:0x8a5634,hair:0x2b1d14,style:'short',pants:0x3b3b48});
  wallWin(MU2,c+1.2);plant('mu2',c+6.2,z+3.0,1.1)}
link(MU1.up,MU2.down);
// ===== the Crag Guild (Pewter Gym): 10 × 14 steps =====
const GY=mkRoom('gy',1070,11,14,0x9aa3ad,0xc7ccd2,'Bluestone Crag Keeper Guild');
const gyP=(x,y)=>({x:GY.cx-5.5+(x+0.5)*1.1,z:GY.cz-7+(y+0.5)});
{const c=GY.cx,z=GY.cz;
  const rock=(x,zz,s=1)=>{const r=ell(0x8fa0b4,0.5*s,0.4*s,0.45*s,x,0.35*s,zz);r.rotation.y=rr(0,6);ell(0x7d8ea3,0.28*s,0.22*s,0.26*s,x+0.3*s*(x>GY.cx?-1:1),0.18*s,zz+0.25*s);circs.push({room:'gy',x,z:zz,r:0.5*s})};
  // rock walls that make a single lane past the junior keeper
  for(let i=0;i<5;i++)rock(c+1.0+((i%2)*0.15),z-2.6+i*1.0,0.95);
  for(let i=0;i<3;i++)rock(c-3.0,z-2.6+i*1.1,0.9);
  [-4.85,-4.05,-3.25,-2.4].forEach(x=>rock(c+x,z+1.3,1.0));[1.9,2.8,3.7,4.5,4.95].forEach(x=>rock(c+x,z+1.9,1.0));
  [[c-4.5,z-5.6],[c+4.4,z-5.4],[c-4.6,z+3.0],[c+3.2,z-4.0],[c-3.6,z+5.0],[c+4.4,z+5.2]].forEach(([x,zz])=>rock(x,zz,1.1));
  // the leader's dais
  bx(3.2,0.25,1.8,0x7d8ea3,c-0.55,0.12,z-5.6,scene,0,false);
  // statues at the entrance
  [-1,1].forEach(s=>{const x=c+s*1.7,zz=z+4.6;bx(0.8,0.5,0.8,0x9a9488,x,0.25,zz);ell(0xb8c2cc,0.32,0.45,0.32,x,0.95,zz);ell(0xb8c2cc,0.22,0.22,0.22,x,1.5,zz);solid('gy',x,zz,0.8,0.8)});GY.statue=[{x:c-1.7,z:z+4.6},{x:c+1.7,z:z+4.6}];
  const b=gyP(4,1),j=gyP(3,6),gd=gyP(7,10);
  GY.leader=addNPC('gy',b.x,b.z,0,{shirt:0x8a6a4a,hair:0x2b1d14,style:'spiky',pants:0x4a5a4a,skin:0xd9a07a});
  GY.junior=addNPC('gy',j.x,j.z,Math.PI/2,{shirt:0x5b7d4a,hair:0x6b4226,style:'short',pants:0x3b3b48});
  GY.guide=addNPC('gy',gd.x,gd.z,-0.4,{shirt:0xf7f7f2,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444})}
link(cguildH.door,GY.mat);
// ===== healing hall =====
const HH2=mkRoom('hh2',1120,10,8,0xe9e2d8,0xfdf1f4,'Healing Hall');
{const c=HH2.cx,z=HH2.cz,bz=z-HH2.d/2;bx(4.2,1.0,0.8,0xd96a86,c,0.5,bz+1.6);bx(4.3,0.08,0.9,0xfaf3e6,c,1.04,bz+1.6);solid('hh2',c,bz+1.3,4.3,1.6);
  for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),glowM(0xf0cf86));s.position.set(c+1.2+(i%3)*0.22,1.12,bz+1.5+Math.floor(i/3)*0.2);scene.add(s)}
  wallWin(HH2,c-2.8);wallWin(HH2,c+2.8);plant('hh2',c-4.4,bz+0.45,1.1);plant('hh2',c+4.4,bz+0.45,1.1);rug(c,z+1.0,3.6,2.6,0xd96a86);
  [[-3.4,1.6],[3.4,1.6]].forEach(([x,zz])=>{bx(1.6,0.45,0.6,0x8a5634,c+x,0.3,z+zz);solid('hh2',c+x,z+zz,1.6,0.6)});
  bx(0.8,1.4,0.6,0x8aa0b8,c-4.3,0.7,z-0.6);bx(0.6,0.45,0.08,0x2b3a44,c-4.3,1.15,z-0.29);solid('hh2',c-4.3,z-0.6,0.8,0.6);HH2.vault={x:c-4.3,z:z-0.6};
  HH2.healer=addNPC('hh2',c,bz+0.55,0,{shirt:0x5aa845,hair:0xd9a441,style:'bun',pants:0x3f6b3a,skin:0xf6cdb8});
  HH2.gent=addNPC('hh2',c+3.4,z-0.4,-Math.PI/2,{shirt:0x2f363d,hair:0x9a9a9a,style:'short',pants:0x2b2b33,glasses:0x444444});
  {const t=cyl(0.25,0.3,0.7,0x6b4a33,c+2.6,0.35,z-0.4);solid('hh2',c+2.6,z-0.4,0.6,0.6);const ball=new THREE.Mesh(new THREE.SphereGeometry(0.2,16,12),new THREE.MeshToonMaterial({color:0xb8a8ff,gradientMap:gm,emissive:0x3a2a66}));ball.position.set(c+2.6,0.92,z-0.4);scene.add(ball)}
  HH2.sleepy=addNPC('hh2',c-1.8,z+2.4,0.6,{shirt:0xe8a33d,hair:0x6b4226,style:'spiky',pants:0x3b3b48},'sit');
  HH2.courier=addNPC('hh2',c+4.3,bz+1.4,-Math.PI/2,{shirt:0xd96a86,hair:0x8b5a2b,style:'bun',pants:0x4a4a62});bx(0.9,0.9,0.6,0xd96a86,c+3.6,0.45,bz+1.4);solid('hh2',c+3.6,bz+1.4,0.9,0.6);
  HH2.songAt={x:c-3.0,z:z+1.6}}
link(challH.door,HH2.mat);
// ===== shop =====
const SH2=mkRoom('sh2',1170,9,7,0xd9c4a0,0xeef3f8,'Shop');
{const c=SH2.cx,z=SH2.cz,bz=z-SH2.d/2;bx(0.8,1.0,3.0,0x3f7cc4,c-3.2,0.5,bz+2.2);bx(0.9,0.08,3.1,0xfaf3e6,c-3.2,1.04,bz+2.2);solid('sh2',c-3.2,bz+2.2,0.9,3.0);
  SH2.clerk=addNPC('sh2',c-3.95,bz+2.2,Math.PI/2,{shirt:0x3f7cc4,hair:0x2b1d14,style:'short',pants:0x3b3b48});
  [[0.4],[2.6]].forEach(([x])=>shelf('sh2',c+x,bz+0.3,1.8));
  for(let i=0;i<2;i++){const x=c+0.4+i*2.2,zz=z+0.8;bx(1.6,1.1,0.6,0xa86b3c,x,0.55,zz);for(let k=0;k<5;k++)ell([0xb48cff,0xa3a8b0,0x6fd0f5,0xff8a3d,0x7cd65a][k],0.1,0.1,0.1,x-0.6+k*0.3,1.2,zz);solid('sh2',x,zz,1.6,0.6)}
  wallWin(SH2,c-1.4);plant('sh2',c+4.0,z+2.8,1);
  SH2.kid=addNPC('sh2',c+1.4,z+2.2,Math.PI,{shirt:0xe8a33d,hair:0x6b4226,style:'spiky',pants:0x3b3b48});
  SH2.nerd=addNPC('sh2',c+3.4,z-0.6,-Math.PI/2,{shirt:0x7a5ab0,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444})}
link(cshopH.door,SH2.mat);
// ===== the house with the horned hare =====
const NH2=mkRoom('nh2',1220,9,7,0xb98a5e,0xf3e2c4,'Stonecutter House');
{const c=NH2.cx,z=NH2.cz,bz=z-NH2.d/2;table('nh2',c+1.0,z-0.6,1.8,1.1);chair(c+0.4,z-0.6,Math.PI/2);wallWin(NH2,c-1.8);shelf('nh2',c+2.8,bz+0.3,1.4);rug(c-1.2,z+1.0,3,1.8,0x6b7d8a);plant('nh2',c-3.8,z+2.6,1.1);
  NH2.man=addNPC('nh2',c+2.6,z+0.4,-Math.PI/2,{shirt:0x5b4a3a,hair:0x2b1d14,style:'short',pants:0x4a4a55});
  NH2.boy=addNPC('nh2',c-2.0,z+0.4,Math.PI/2,{shirt:0x6fb4ea,hair:0x6b4226,style:'spiky',pants:0x3b3b48});NH2.hareAt={x:c-0.9,z:z+0.5}}
link(hareH.door,NH2.mat);
// ===== the house of good advice =====
const TK2=mkRoom('tk2',1270,9,7,0xc9a77c,0xe6efe0,'Hillside House');
{const c=TK2.cx,z=TK2.cz,bz=z-TK2.d/2;table('tk2',c+0.4,z-0.4,2.0,1.2,0xa86b3c);chair(c-0.3,z-1.3,0,0x7a5a8a);chair(c+1.1,z-1.3,0,0x7a5a8a);wallWin(TK2,c+2.2);shelf('tk2',c-3.4,bz+0.3,1.6);rug(c+0.4,z+0.6,3.6,2.4,0x7a5a8a);plant('tk2',c+3.8,z+2.6,1.0);
  TK2.gambler=addNPC('tk2',c-2.2,z+0.8,Math.PI/2,{shirt:0x8a7a5a,hair:0x9a9a9a,style:'short',pants:0x4a4a55,skin:0xe8b48e});
  TK2.kid=addNPC('tk2',c+2.6,z+1.4,Math.PI,{shirt:0xd96f8a,hair:0x3a2418,style:'bob',pants:0x4a5a7a})}
link(talkH.door,TK2.mat);
// items lying on the ground, as in the original
const GROUND=[];function pouch(id,map,tx,ty,item,n=1){const p=tp(map,tx,ty),g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);
  ell(0xb07a3a,0.22,0.2,0.22,0,0.2,0,g);cyl(0.1,0.14,0.1,0x8a5634,0,0.38,0,g,10);ell(0xf0cf86,0.05,0.05,0.05,0,0.46,0,g);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(0.06,8,6),glowM(0xfff2c0));gl.position.set(0.16,0.42,0.12);g.add(gl);
  const it={id,item,n,g,x:p.x,z:p.z,c:{room:'out',x:p.x,z:p.z,r:0.32}};circs.push(it.c);GROUND.push(it);return it}
pouch('f_antidote','forest',25,11,'antidote');pouch('f_tonic','forest',12,29,'tonic');pouch('f_orb','forest',1,31,'orb');
pouch('r2_hpup','route2',13,45,'hpup');pouch('r2_moon','route2',13,54,'moonstone');
// ---------- butterflies over the flower beds ----------
const flies=[];[[tp('pallet',4,8),0xffd23f],[tp('pallet',13,14),0xff7a8a],[tp('viridian',25,10),0x7fc8ff],[tp('viridian',13,27),0xffffff]].map(([p,c])=>[p.x,p.z,c]).forEach(([x,z,c],i)=>{const g=new THREE.Group();scene.add(g);
  const wm=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});const wg=new THREE.CircleGeometry(0.12,10);const w1=new THREE.Mesh(wg,wm),w2=new THREE.Mesh(wg,wm);
  const p1=new THREE.Group(),p2=new THREE.Group();w1.position.x=0.12;w2.position.x=-0.12;p1.add(w1);p2.add(w2);g.add(p1,p2);flies.push({g,p1,p2,x,z,ph:i*1.7})});
function updateFlies(t){flies.forEach(f=>{const a=t*0.6+f.ph;f.g.position.set(f.x+Math.sin(a)*1.4,0.9+Math.sin(a*2.3)*0.25,f.z+Math.cos(a*0.8)*1.1);f.g.rotation.y=a;
  const fl=Math.sin(t*18+f.ph)*1.1;f.p1.rotation.set(Math.PI/2,0,0);f.p1.rotation.y=fl;f.p2.rotation.set(Math.PI/2,0,0);f.p2.rotation.y=-fl})}

// ---------- finish building ----------
scene.add(hero);
// =====================================================================
//  Stonestep Road (Route 3), Moonfoot Trail (Route 4), Moonfall Mountain (Mt. Moon)
// =====================================================================
const CLIFF=[0x9a8a72,0x8c7d68,0xa39478,0x857660],CWALL=[0x5b5048,0x51473f,0x665a50,0x4a4139];
// lumpy rock blocks (a subdivided box pushed around by smooth noise)
function rockBlock(seed,amp){const g=new THREE.BoxGeometry(T,1,T,3,3,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const n=Math.sin(x*4.1+seed)*Math.cos(z*3.7+seed*1.3)+Math.sin(y*5.3+x*2.1+seed*0.7)*0.6;const k=1+n*amp;p.setXYZ(i,x*k,y+(y>0.4?n*amp*0.6:0),z*k)}
  g.computeVertexNormals();return g}
igroup('cliff',rockBlock(1.3,0.07),mat(0xffffff));igroup('cwall',rockBlock(2.7,0.09),mat(0xffffff));
igroup('bollard',(()=>{const g=new THREE.CylinderGeometry(0.16,0.2,0.7,10);g.translate(0,0.35,0);return g})(),mc(0xe9e4da));
igroup('stalag',(()=>{const g=new THREE.ConeGeometry(0.2,1,6);g.translate(0,0.5,0);return g})(),mat(0xffffff),false);
igroup('rim',rbox(1,0.3,0.24,0.06),mc(0x7d6e5f),false);
igroup('mcrys',(()=>{const g=new THREE.OctahedronGeometry(0.16,0);g.scale(0.6,1.6,0.6);return g})(),glowM(0xc8dcff),false,false);
// mountains: cliff blocks along the edges, a rocky plateau behind them
MAPS.forEach(m=>{if(m.id!=='route3'&&m.id!=='route4')return;m.rows.forEach((row,ty)=>{for(let tx=0;tx<row.length;tx++){if(row[tx]!=='M')continue;const x=m.x0+(tx+0.5)*T,z=m.z0+(ty+0.5)*T;
  const edge=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,b])=>{const q=m.rows[ty+b]&&m.rows[ty+b][tx+a];return q&&q!=='M'&&q!=='Y'&&q!=='T'});
  if(edge){const h=rr(1.8,2.5);inst('cliff',x,h/2,z,((rnd()*4)|0)*Math.PI/2,1.02,h,1.02,CLIFF[(rnd()*4)|0]);if(rnd()<0.22)inst('boulder',x+rr(-0.3,0.3),h+0.08,z+rr(-0.3,0.3),rr(0,6),0.42,0.32,0.42,0x9a8a72)}
  else if(rnd()<0.05)inst('boulder',x,2.15,z,rr(0,6),0.6,0.45,0.6,0x8c7d68)}})});
stripTiles('M',(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.02),mc(0x8a7b64),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,2.05,(z0+z1)/2);scene.add(o)});
eachTile((c,x,z)=>{
  if(c==='B')inst('bollard',x,0,z);
  else if(c==='<'){inst('ledge',x-T/2+0.2,0.31,z,Math.PI/2);inst('ledgeTop',x-T/2+0.24,0.64,z,Math.PI/2)}
  else if(c==='>'){inst('ledge',x+T/2-0.2,0.31,z,Math.PI/2);inst('ledgeTop',x+T/2-0.24,0.64,z,Math.PI/2)}});
// caves: two floor levels, rock walls, moon crystals in the walls
const CAVEF={c:0x4d433a,u:0x6b5d4f,s:0x857462,H:0x4d433a};
for(const ch in CAVEF)stripTiles(ch,(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.02),mc(CAVEF[ch]),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,0.012,(z0+z1)/2);o.userData.cave=1;scene.add(o)});
stripTiles('Q',(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.02),mc(0x2c2621),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,2.75,(z0+z1)/2);scene.add(o)});
MAPS.forEach(m=>{if(!m.cave)return;const at=(tx,ty)=>(m.rows[ty]&&m.rows[ty][tx])||'Q';
  m.rows.forEach((row,ty)=>{for(let tx=0;tx<row.length;tx++){const c=row[tx],x=m.x0+(tx+0.5)*T,z=m.z0+(ty+0.5)*T;
    if(c==='Q'){const nb=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].filter(([a,b])=>at(tx+a,ty+b)!=='Q');if(!nb.length)continue;
      const h=rr(2.4,2.95);inst('cwall',x,h/2,z,((rnd()*4)|0)*Math.PI/2,1.03,h,1.03,CWALL[(rnd()*4)|0]);
      const f=nb.find(([a,b])=>!a||!b)||nb[0];
      if(rnd()<0.09)for(let k=0;k<3;k++)inst('mcrys',x+f[0]*0.62+rr(-0.25,0.25),rr(0.5,1.8),z+f[1]*0.62+rr(-0.25,0.25),rr(0,6),rr(0.7,1.2),rr(0.7,1.3),rr(0.7,1.2),null,rr(-0.5,0.5),rr(-0.5,0.5));
      else if(rnd()<0.18)inst('stalag',x+f[0]*0.55+rr(-0.3,0.3),0,z+f[1]*0.55+rr(-0.3,0.3),0,rr(0.9,1.4),rr(0.5,1.1),rr(0.9,1.4),CWALL[(rnd()*4)|0])}
    else if(c==='u'){[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{if(at(tx+a,ty+b)!=='c')return;
      if(b)inst('rim',x,0.15,z+b*(T/2-0.12),0,T,1,1);else inst('rim',x+a*(T/2-0.12),0.15,z,Math.PI/2,T,1,1)})}
    else if(c==='s'){for(let k=0;k<3;k++)bx(T*0.92,0.05,0.22,0x9a8874,x,0.03+k*0.04,z-0.45+k*0.45,scene,0,false)}
    else if(c==='c'&&rnd()<0.035)inst('boulder',x+rr(-0.4,0.4),0.08,z+rr(-0.4,0.4),rr(0,6),0.16,0.1,0.14,0x6a5d50)}})});
// ladders: a hole with a ladder going down, or a ladder up a shaft of light
const LADDER_UP=new Set(['moonb1:5,5','moonb1:25,9','moonb1:25,15','moonb1:27,3','moonb2:25,9','moonb2:21,17','moonb2:15,27','moonb2:5,7']);
const shaftM=new THREE.MeshBasicMaterial({color:0xfff4d8,transparent:true,opacity:0.16,depthWrite:false,side:THREE.DoubleSide});
function ladderAt(map,tx,ty){const p=tp(map,tx,ty),up=LADDER_UP.has(map+':'+tx+','+ty),g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);
  const wood=0x9a6a3c;
  if(up){[-1,1].forEach(q=>{const r=cyl(0.045,0.045,2.6,wood,q*0.3,1.25,-0.25,g,6);r.rotation.x=-0.22});for(let i=0;i<6;i++){const y=0.25+i*0.4;bx(0.62,0.05,0.07,wood,0,y,-0.25-Math.sin(0.22)*(y-1.25)+0.0,g,0,false)}
    const sh=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.9,6,14,1,true),shaftM);sh.position.set(0,3,-0.1);g.add(sh)}
  else{const h=new THREE.Mesh(new THREE.CircleGeometry(0.6,20),new THREE.MeshBasicMaterial({color:0x0b0806}));h.rotation.x=-Math.PI/2;h.position.y=0.02;g.add(h);
    const lip=mesh(new THREE.TorusGeometry(0.62,0.07,6,20),mc(0x6a5a4a),false);lip.rotation.x=-Math.PI/2;lip.position.y=0.04;g.add(lip);
    [-1,1].forEach(q=>cyl(0.04,0.04,0.7,wood,q*0.28,0.2,-0.3,g,6));bx(0.6,0.05,0.07,wood,0,0.46,-0.3,g,0,false)}
  return g}
// portals between floors (any direction) and to the outside
function adjFree(map,tx,ty){const m=MP[map];for(const [a,b] of [[0,1],[0,-1],[-1,0],[1,0]]){const c=m.rows[ty+b]&&m.rows[ty+b][tx+a];if(c&&!BLOCK.has(c)&&c!=='H')return[tx+a,ty+b]}return[tx,ty+1]}
function ladderPortal(map,tx,ty){ladderAt(map,tx,ty);const p=tp(map,tx,ty),[ax,ay]=adjFree(map,tx,ty),a=tp(map,ax,ay);
  const o={room:'out',x:p.x,z:p.z,r:0.62,need:0,any:true,ax:a.x,az:a.z,face:Math.atan2(a.x-p.x,a.z-p.z)};portals.push(o);return o}
[[['moon1',5,5],['moonb1',5,5]],[['moon1',17,11],['moonb1',25,9]],[['moon1',25,15],['moonb1',25,15]],[['moonb1',17,11],['moonb2',25,9]],
 [['moonb1',21,17],['moonb2',21,17]],[['moonb1',13,27],['moonb2',15,27]],[['moonb1',23,3],['moonb2',5,7]]].forEach(([a,b])=>link(ladderPortal(...a),ladderPortal(...b)));
// cave mouths on Moonfoot Trail
function caveMouth(tx,ty){const p=tp('route4',tx,ty),g=new THREE.Group();g.position.set(p.x,0,p.z+T*0.52);scene.add(g);
  const h=new THREE.Mesh(new THREE.CircleGeometry(0.78,20,0,Math.PI),new THREE.MeshBasicMaterial({color:0x0b0806}));h.position.set(0,0,0.02);g.add(h);
  const ar=mesh(new THREE.TorusGeometry(0.82,0.14,8,20,Math.PI),mc(0x7a6c5a));ar.position.z=0.04;g.add(ar);return g}
caveMouth(18,4);caveMouth(24,4);
const R4_CAVE=(()=>{const p=tp('route4',18,5),a=tp('route4',18,6);const o={room:'out',x:p.x,z:p.z,r:0.85,need:Math.PI,ax:a.x,az:a.z,face:0};portals.push(o);return o})();
const R4_EXIT=(()=>{const p=tp('route4',24,5),a=tp('route4',24,6);const o={room:'out',x:p.x,z:p.z,r:0.85,need:Math.PI,ax:a.x,az:a.z,face:0};portals.push(o);return o})();
const M1_MOUTH=(()=>{const p=tp('moon1',14,35),a=tp('moon1',14,33);const o={room:'out',x:p.x+0.75,z:p.z,r:1.1,need:0,ax:a.x+0.75,az:a.z,face:Math.PI};portals.push(o);return o})();
link(R4_CAVE,M1_MOUTH);link(R4_EXIT,ladderPortal('moonb1',27,3));
// the Healing Hall at the foot of the mountain
const pcH=bld('route4',10,2,4,4,11,{wall:0xfbf6ee,roof:0xd96a86,ridge:0xb04f6a,doorW:1.5,wins:[1.6],chimney:false,door:0xd96a86});wallSign(pcH,'HEALING HALL','#b04f6a',2.2);
const HH3=mkRoom('hh3',1320,10,8,0xe9e2d8,0xfdf1f4,'Healing Hall');
{const c=HH3.cx,z=HH3.cz,bz=z-HH3.d/2;bx(4.2,1.0,0.8,0xd96a86,c,0.5,bz+1.6);bx(4.3,0.08,0.9,0xfaf3e6,c,1.04,bz+1.6);solid('hh3',c,bz+1.3,4.3,1.6);
  for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),glowM(0xf0cf86));s.position.set(c+1.2+(i%3)*0.22,1.12,bz+1.5+Math.floor(i/3)*0.2);scene.add(s)}
  wallWin(HH3,c-2.8);wallWin(HH3,c+2.8);plant('hh3',c-4.4,bz+0.45,1.1);rug(c,z+1.0,3.6,2.6,0xd96a86);
  [[-3.4,1.6],[3.4,1.6]].forEach(([x,zz])=>{bx(1.6,0.45,0.6,0x8a5634,c+x,0.3,z+zz);solid('hh3',c+x,z+zz,1.6,0.6)});
  bx(0.8,1.4,0.6,0x8aa0b8,c-4.3,0.7,z-0.6);bx(0.6,0.45,0.08,0x2b3a44,c-4.3,1.15,z-0.29);solid('hh3',c-4.3,z-0.6,0.8,0.6);HH3.vault={x:c-4.3,z:z-0.6};
  bx(0.5,0.04,0.7,0xfaf3e6,c+1.2,1.09,bz+1.9);HH3.clip={x:c+1.2,z:bz+2.3};
  HH3.healer=addNPC('hh3',c,bz+0.55,0,{shirt:0x5aa845,hair:0xd9a441,style:'bun',pants:0x3f6b3a,skin:0xf6cdb8});
  HH3.boy=addNPC('hh3',c-1.4,z-0.2,Math.PI,{shirt:0x3f7cc4,hair:0x2b1d14,style:'spiky',pants:0x3b3b48});
  HH3.gent=addNPC('hh3',c+2.5,z-0.7,-Math.PI/2,{shirt:0x2f363d,hair:0x9a9a9a,style:'short',pants:0x2b2b33,glasses:0x444444});
  HH3.seller=addNPC('hh3',c+1.6,z+2.7,Math.PI,{shirt:0x8a7a5a,hair:0x3a2418,style:'bald',pants:0x4a4a55,skin:0xe8b48e},'walk',{R:0.7,ang:0,cx:c+1.6,cz:z+2.7});
  HH3.courier=addNPC('hh3',c+4.3,bz+1.4,-Math.PI/2,{shirt:0xd96a86,hair:0x8b5a2b,style:'bun',pants:0x4a4a62});bx(0.9,0.9,0.6,0xd96a86,c+3.6,0.45,bz+1.4);solid('hh3',c+3.6,bz+1.4,0.9,0.6)}
link(pcH.door,HH3.mat);
// signs
const SIGN_R3=(()=>{const p=tp('route3',59,9);return signBoard(p.x,p.z,['STONESTEP ROAD','Moonfall Mountain ahead'],{w:1.7,h:0.9})})();
const SIGN_MOON=(()=>{const p=tp('route4',17,7);return signBoard(p.x,p.z,['MOONFALL MOUNTAIN','Tunnel entrance'],{w:1.7,h:0.9})})();
const SIGN_R4=(()=>{const p=tp('route4',27,7);return signBoard(p.x,p.z,['MOONFOOT TRAIL','Moonfall Mt. – Azurmere'],{w:1.7,h:0.9})})();
const SIGN_ZUBAT=(()=>{const p=tp('moon1',15,23);return signBoard(p.x,p.z+0.95,['BEWARE!'],{w:1.2,h:0.6})})();
// trainers (Gen 1 positions and parties)
const TLOOK={young:c=>({shirt:c,hair:0x2b1d14,style:'spiky',pants:0x3b5a8a}),bug:c=>({shirt:c,hair:0x6b4226,style:'short',pants:0x3b3b48}),
  lass:c=>({shirt:c,hair:0x8b5a2b,style:'long',pants:0x4a5a7a}),hiker:()=>({shirt:0x8a5634,hair:0x3a2418,style:'bald',pants:0x5a4a3a,skin:0xd9a07a}),
  nerd:c=>({shirt:c,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444}),cloak:()=>({shirt:0x2b2440,hair:0x1d1d24,style:'short',pants:0x1d1d24,coat:0x2e2648})};
const TDIR={left:-Math.PI/2,right:Math.PI/2,down:0,up:Math.PI};
function addTrainer(id,map,tx,ty,dir,cls,base,party,look,text){const t={id,map,tx,ty,dir,cls,base,party,look,text};const p=tp(map,tx,ty);
  t.npc=addNPC('out',p.x,p.z,TDIR[dir],look);t.npc.ry0=t.npc.p.rotation.y;t.npc.hold=true;FTRAINERS.push(t);return t}
addTrainer('r3a','route3',10,6,'right','Bug keeper',10,[['silkling',10],['stingrub',10],['silkling',10]],TLOOK.bug(0x9bb83a),["Hey! I know you! We met in Ashwood Forest!","You beat me again!","There are other kinds of familiars than the ones in the forest!"]);
addTrainer('r3b','route3',14,4,'down','Youngster',15,[['tessling',11],['nagling',11]],TLOOK.young(0xe8a33d),["Hi! I like shorts! They're comfy and easy to wear!","I don't believe it!","Are you keeping familiars in the vault? Each shelf holds twenty orbs!"]);
addTrainer('r3c','route3',16,9,'left','Lass',15,[['wrenkin',9],['wrenkin',9]],TLOOK.lass(0xd96f8a),["You looked at me, didn't you?","You're mean!","Quit staring if you don't want to battle!"]);
addTrainer('r3d','route3',19,5,'down','Bug keeper',10,[['stingrub',9],['waxwrap',9],['silkling',9],['silkshell',9]],TLOOK.bug(0x5aa845),["Are you a keeper? Let's battle!","If I had new familiars I would've won!","If a vault shelf gets full, just switch to another shelf!"]);
addTrainer('r3e','route3',23,4,'left','Lass',15,[['tessling',10],['hornhare',10]],TLOOK.lass(0x7a5ab0),["That look you gave me… it's so intriguing!","Be nice!","Avoid battles by not letting people see you!"]);
addTrainer('r3f','route3',22,9,'left','Youngster',15,[['shrikit',14]],TLOOK.young(0x3f7cc4),["Hey! You're not wearing shorts!","Lost! Lost! Lost!","I always wear shorts, even in winter!"]);
addTrainer('r3g','route3',24,6,'right','Bug keeper',10,[['silkling',11],['silkshell',11]],TLOOK.bug(0xe8a33d),["You can battle my new familiars!","Done like dinner!","Trained familiars are stronger than wild ones!"]);
addTrainer('r3h','route3',33,10,'up','Lass',15,[['hushpuff',14]],TLOOK.lass(0x5aa8c8),["Eek! Did you just bump into me?","That's it?","Moonfoot Trail is at the foot of Moonfall Mountain."]);
addTrainer('m1a','moon1',5,6,'down','Hiker',35,[['stonetoad',10],['stonetoad',10],['cragwyrm',10]],TLOOK.hiker(),["Whoa! You gave me a fright! Oh, you're just a kid!","Wow! Shocked again!","Kids like you shouldn't be down here!"]);
addTrainer('m1b','moon1',12,16,'right','Youngster',15,[['tessling',10],['tessling',10],['strixling',10]],TLOOK.young(0xd0583f),["Did you come to explore too?","Losing stinks!","I came down here to show off to girls."]);
addTrainer('m1c','moon1',30,4,'down','Lass',15,[['mandrakin',11],['vinesprite',11]],TLOOK.lass(0xe8c33d),["Wow! It's way bigger in here than I thought!","Oh! I lost it!","How do you get out of here?"]);
addTrainer('m1d','moon1',24,31,'up','Scholar',25,[['lodelet',11],['blitzling',11]],TLOOK.nerd(0x7a5ab0),["What! Don't sneak up on me!","My familiars won't do!","I have to find stronger familiars."]);
addTrainer('m1e','moon1',16,23,'down','Lass',15,[['moonkin',14]],TLOOK.lass(0xf0a0c0),["What? I'm waiting for my friends to find me here.","I lost?","I heard there are some very rare fossils down here."]);
addTrainer('m1f','moon1',7,22,'down','Bug keeper',10,[['stingrub',11],['waxwrap',11]],TLOOK.bug(0x6fb4ea),["There are suspicious people in this cave. What about you?","You got me!","I saw them! I'm sure they're Nightcloaks!"]);
addTrainer('m1g','moon1',30,27,'right','Bug keeper',10,[['silkling',10],['silkshell',10],['silkling',10]],TLOOK.bug(0xc06a3a),["Go through this cave to get to Azurmere!","I lost.","Strixling is tough! But it can be useful if you befriend one."]);
addTrainer('b2a','moonb2',11,16,'down','Nightcloak',30,[['tessling',13],['strixling',13]],TLOOK.cloak(),["The Nightcloaks will find the fossils, wake them and sell them for coin!","Urgh! Now I'm mad!","You made me mad! The Nightcloaks will remember your face!"]);
addTrainer('b2b','moonb2',15,22,'down','Nightcloak',30,[['pangolet',11],['tessling',11],['strixling',11]],TLOOK.cloak(),["We are the Nightcloaks, the familiar thieves!","I blew it!","Darn it all! My associates won't stand for this!"]);
addTrainer('b2c','moonb2',29,11,'up','Nightcloak',30,[['strixling',12],['nagling',12]],TLOOK.cloak(),["We're pulling a big job here! Get lost, kid!","So, you are good.","If you find a fossil, hand it over and scram!"]);
addTrainer('b2d','moonb2',29,17,'left','Nightcloak',30,[['tessfang',16]],TLOOK.cloak(),["Little kids should leave grown-ups alone!","I'm steamed!","Familiars lived in this mountain long before people came."]);
addTrainer('r4a','route4',63,3,'right','Lass',15,[['ringcap',31],['ringcap',31],['ringhusk',31]],TLOOK.lass(0xd96f8a),["I came to get my mushroom familiars!","Oh! My cute mushroom familiars!","There might not be any more mushrooms here. I think I picked them all."]);
// people
const r3Nerd=NPCAT('route3',57,11,-Math.PI/2,TLOOK.nerd(0x5aa845));
const r4Woman=NPCAT('route4',9,8,0,{shirt:0xd96f8a,hair:0x8b5a2b,style:'bob',pants:0x4a5a7a},'walk',{R:1.2,ang:1});
const moonNerd=NPCAT('moonb2',12,8,Math.PI/2,TLOOK.nerd(0x3f7cc4));moonNerd.hold=true;
const FOSSILS=['dome','helix'].map((k,i)=>{const p=tp('moonb2',12+i,6),g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);
  ell(0xb8a888,0.3,0.14,0.26,0,0.12,0,g);if(k==='dome'){ell(0x7a5a3a,0.2,0.14,0.2,0,0.24,0,g);ell(0x5a4028,0.05,0.03,0.05,-0.07,0.33,0.08,g);ell(0x5a4028,0.05,0.03,0.05,0.07,0.33,0.08,g)}
  else{for(let j=0;j<8;j++){const a=j*0.8,r=0.04+j*0.022;ell(0x9a7a5a,0.05,0.05,0.05,Math.cos(a)*r,0.27,Math.sin(a)*r,g)}}
  const gl=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),glowM(0xfff2c0));gl.position.set(0.2,0.3,0.12);g.add(gl);
  const it={k,g,c:{room:'out',x:p.x,z:p.z,r:0.36}};circs.push(it.c);return it});
// items
pouch('r4_tm04','route4',57,3,'tm04');
pouch('m1_tonic1','moon1',2,20,'tonic');pouch('m1_moon','moon1',2,2,'moonstone');pouch('m1_candy','moon1',35,31,'candy');
pouch('m1_escape','moon1',36,23,'escape');pouch('m1_tonic2','moon1',20,33,'tonic');pouch('m1_tm12','moon1',5,32,'tm12');
pouch('b2_hpup','moonb2',25,21,'hpup');pouch('b2_tm01','moonb2',29,5,'tm01');
// =====================================================================
//  Azurmere (Cerulean City), Goldspan Bridge (Route 24), Seacliff Way (Route 25)
// =====================================================================
// cut trees (a Cut skill comes later) and bridge planks
const CUT_TREES={};eachTile((c,x,z,m,tx,ty)=>{if(c==='U'){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cyl(0.08,0.1,0.5,0x7a5232,0,0.25,0,g);ell(0x3f8a3a,0.42,0.38,0.42,0,0.72,0,g);ell(0x4d9a42,0.26,0.24,0.26,0.12,0.98,-0.05,g);CUT_TREES[m.id+':'+tx+':'+ty]={g,m,tx,ty}}});
stripTiles('N',(x0,x1,z0,z1)=>{const o=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0+0.02),mc(0xa8794a),false);o.rotation.x=-Math.PI/2;o.position.set((x0+x1)/2,0.05,(z0+z1)/2);scene.add(o);
  for(let z=z0+0.25;z<z1;z+=0.5){const l=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,0.01,0.04),plankM);l.position.set((x0+x1)/2,0.065,z);scene.add(l)}});
// a second stretch of ground for the far north-east
{const gr=mesh(new THREE.PlaneGeometry(170,92),mc(grassC),false);gr.rotation.x=-Math.PI/2;gr.position.set(315,-0.004,-358);gr.userData.ground2=1;scene.add(gr)}
// ----- buildings (Gen 1 footprints) -----
const AZW={wall:0xf4efe6,roof:0x3f7cc4,ridge:0x2c5a92};
const azBadgeH=bld('azur',8,10,6,2,9,Object.assign({},AZW,{wins:[1.3],backTx:9}));
const azHouse2=bld('azur',14,10,6,2,15,{wall:0xefe2c8,roof:0xd0583f,wins:[1.3]});
const azTrashH=bld('azur',26,10,6,2,27,{wall:0xe9eef2,roof:0x5aa845,ridge:0x3f7a3a,wins:[1.3],backTx:27});
const azHouseNE=bld('azur',34,10,6,2,35,{wall:0xf3e2c4,roof:0x8a5ab0,ridge:0x6a3a90,wins:[1.3]});
const azTradeH=bld('azur',12,14,6,2,13,{wall:0xf3e2c4,roof:0xe8a33d,ridge:0xb07a2a,wins:[1.3]});
const azHallH=bld('azur',18,14,4,4,19,{wall:0xfbf6ee,roof:0xd96a86,ridge:0xb04f6a,doorW:1.5,wins:[1.6],chimney:false,door:0xd96a86});wallSign(azHallH,'HEALING HALL','#b04f6a',2.2);
const azGuildH=bld('azur',24,16,8,4,30,{h:3.2,roofH:1.0,wall:0xdfeaf2,roof:0x2f7fbf,ridge:0x1f5f9f,doorW:1.6,wins:[-3.6,-1.2],chimney:false,door:0x2f7fbf});wallSign(azGuildH,'AZURMERE GUILD','#1f5f9f',3.2);
const azBikeH=bld('azur',12,22,4,4,13,{wall:0xfbf6ee,roof:0xd0583f,ridge:0xa03a2a,doorW:1.4,wins:[1.5],chimney:false,door:0xd0583f});wallSign(azBikeH,'BIKE SHOP','#a03a2a',2.0);
const azHouseS1=bld('azur',18,24,6,2,19,{wall:0xe9eef2,roof:0x6fb4ea,ridge:0x3f84ba,wins:[1.3]});
const azShopH=bld('azur',24,22,4,4,25,{wall:0xfbf6ee,roof:0x3f7cc4,ridge:0x2c5a92,doorW:1.4,wins:[1.5],chimney:false,door:0x3f7cc4});wallSign(azShopH,'SHOP','#2c5a92',1.6);
const azHouseS2=bld('azur',28,24,6,2,29,{wall:0xf3e2c4,roof:0x5aa845,ridge:0x3f7a3a,wins:[1.3]});
const seaCottage=bld('route25',44,1,4,3,45,{wall:0xfbf6ee,roof:0x2fb0a8,ridge:0x1f8a84,wins:[1.4],chimney:true});
// ----- Azurmere Cave (Cerulean Cave), sealed for now -----
{const p=tp('azur',4,11),g=new THREE.Group();g.position.set(p.x,0,p.z-T*0.48);scene.add(g);const h=new THREE.Mesh(new THREE.CircleGeometry(0.78,20,0,Math.PI),new THREE.MeshBasicMaterial({color:0x0b0806}));h.position.z=0.02;g.add(h);
  const ar=mesh(new THREE.TorusGeometry(0.82,0.14,8,20,Math.PI),mc(0x7a6c5a));ar.position.z=0.04;g.add(ar)}
// ----- signs -----
const SIGN_AZ=(()=>{const p=tp('azur',23,19);return signBoard(p.x,p.z,['AZURMERE','A mysterious blue aura surrounds it'],{w:1.8,h:0.9})})();
const SIGN_AZTIPS=(()=>{const p=tp('azur',17,29);return signBoard(p.x,p.z,['KEEPER TIPS'],{w:1.4,h:0.7})})();
const SIGN_AZGUILD=(()=>{const p=tp('azur',27,21);return signBoard(p.x,p.z,['AZURMERE GUILD','Leader: Nerissa'],{w:1.7,h:0.9})})();
const SIGN_BILL=(()=>{const p=tp('route25',43,3);return signBoard(p.x,p.z,['SEA COTTAGE','Tobin lives here'],{w:1.6,h:0.9})})();
// ----- interiors -----
function hallRoom(id,cx,name){const R=mkRoom(id,cx,10,8,0xe9e2d8,0xfdf1f4,name);const c=R.cx,z=R.cz,bz=z-R.d/2;
  bx(4.2,1.0,0.8,0xd96a86,c,0.5,bz+1.6);bx(4.3,0.08,0.9,0xfaf3e6,c,1.04,bz+1.6);solid(id,c,bz+1.3,4.3,1.6);
  for(let i=0;i<6;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(0.07,10,8),glowM(0xf0cf86));s.position.set(c+1.2+(i%3)*0.22,1.12,bz+1.5+Math.floor(i/3)*0.2);scene.add(s)}
  wallWin(R,c-2.8);wallWin(R,c+2.8);plant(id,c-4.4,bz+0.45,1.1);rug(c,z+1.0,3.6,2.6,0xd96a86);
  [[-3.4,1.6],[3.4,1.6]].forEach(([x,zz])=>{bx(1.6,0.45,0.6,0x8a5634,x+c,0.3,z+zz);solid(id,c+x,z+zz,1.6,0.6)});
  bx(0.8,1.4,0.6,0x8aa0b8,c-4.3,0.7,z-0.6);bx(0.6,0.45,0.08,0x2b3a44,c-4.3,1.15,z-0.29);solid(id,c-4.3,z-0.6,0.8,0.6);R.vault={x:c-4.3,z:z-0.6};
  R.healer=addNPC(id,c,bz+0.55,0,{shirt:0x5aa845,hair:0xd9a441,style:'bun',pants:0x3f6b3a,skin:0xf6cdb8});return R}
const HH4=hallRoom('hh4',1370,'Healing Hall');
HH4.nerd=addNPC('hh4',HH4.cx-1.6,HH4.cz+0.2,Math.PI/2,{shirt:0x7a5ab0,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444});
HH4.gent=addNPC('hh4',HH4.cx+2.6,HH4.cz-0.6,-Math.PI/2,{shirt:0x2f363d,hair:0x9a9a9a,style:'short',pants:0x2b2b33});
link(azHallH.door,HH4.mat);
const SH3=mkRoom('sh3',1420,9,7,0xd9c4a0,0xeef3f8,'Shop');
{const c=SH3.cx,z=SH3.cz,bz=z-SH3.d/2;bx(0.8,1.0,3.0,0x3f7cc4,c-3.2,0.5,bz+2.2);bx(0.9,0.08,3.1,0xfaf3e6,c-3.2,1.04,bz+2.2);solid('sh3',c-3.2,bz+2.2,0.9,3.0);
  SH3.clerk=addNPC('sh3',c-3.95,bz+2.2,Math.PI/2,{shirt:0x3f7cc4,hair:0x2b1d14,style:'short',pants:0x3b3b48});
  [[0.4],[2.6]].forEach(([x])=>shelf('sh3',c+x,bz+0.3,1.8));
  for(let i=0;i<2;i++){const x=c+0.4+i*2.2,zz=z+0.8;bx(1.6,1.1,0.6,0xa86b3c,x,0.55,zz);for(let k=0;k<5;k++)ell([0xb48cff,0xa3a8b0,0x6fd0f5,0xff8a3d,0x7cd65a][k],0.1,0.1,0.1,x-0.6+k*0.3,1.2,zz);solid('sh3',x,zz,1.6,0.6)}
  wallWin(SH3,c-1.4);plant('sh3',c+4.0,z+2.8,1);
  SH3.boy=addNPC('sh3',c+1.4,z+2.2,Math.PI,{shirt:0x6fb4ea,hair:0x6b4226,style:'spiky',pants:0x3b3b48});
  SH3.girl=addNPC('sh3',c-1.0,z+0.6,-Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a})}
link(azShopH.door,SH3.mat);
// the Guild: a pool with a walkway around it
const GY2=mkRoom('gy2',1470,11,14,0x9fc4dc,0xd6e8f2,'Azurmere Keeper Guild');
const gy2P=(x,y)=>({x:GY2.cx-5.5+(x+0.5)*1.1,z:GY2.cz-7+(y+0.5)});
{const c=GY2.cx,z=GY2.cz;const pool=(x0,y0,x1,y1)=>{const a=gy2P(x0,y0),b=gy2P(x1,y1),w=b.x-a.x+1.1,d=b.z-a.z+1.0,cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
    const wm=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshToonMaterial({color:0x3f9ad8,transparent:true,opacity:0.88,gradientMap:gm}));wm.rotation.x=-Math.PI/2;wm.position.set(cx,0.03,cz);wm.userData.water=1;scene.add(wm);
    bx(w+0.2,0.12,0.12,0xf4f4f4,cx,0.06,cz-d/2,scene,0,false);bx(w+0.2,0.12,0.12,0xf4f4f4,cx,0.06,cz+d/2,scene,0,false);bx(0.12,0.12,d,0xf4f4f4,cx-w/2,0.06,cz,scene,0,false);bx(0.12,0.12,d,0xf4f4f4,cx+w/2,0.06,cz,scene,0,false);
    solid('gy2',cx,cz,w,d)};
  pool(0,4,6,9);pool(0,0,2,1);pool(7,0,9,1);
  bx(3.0,0.25,1.2,0xf4f4f4,gy2P(4,1).x,0.12,gy2P(4,1).z-0.3,scene,0,false);
  [-1,1].forEach(s=>{const x=c+s*1.7,zz=z+4.6;bx(0.8,0.5,0.8,0x9a9488,x,0.25,zz);ell(0x8ad0f0,0.3,0.42,0.3,x,0.92,zz);ell(0x8ad0f0,0.2,0.2,0.2,x,1.45,zz);solid('gy2',x,zz,0.8,0.8)});GY2.statue=[{x:c-1.7,z:z+4.6},{x:c+1.7,z:z+4.6}];
  const L=gy2P(4,1),t1=gy2P(3,2),t2=gy2P(9,7),gd=gy2P(7,11);
  GY2.leader=addNPC('gy2',L.x,L.z,0,{shirt:0x3fb0d8,hair:0xe8813a,style:'bun',pants:0x2f5f8f,skin:0xf6cdb8});
  GY2.t1=addNPC('gy2',t1.x,t1.z,Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});
  GY2.t2=addNPC('gy2',t2.x,t2.z,-Math.PI/2,{shirt:0x2f7fbf,hair:0x2b1d14,style:'short',pants:0x2f7fbf});
  GY2.guide=addNPC('gy2',gd.x,gd.z,-0.4,{shirt:0xf7f7f2,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444})}
link(azGuildH.door,GY2.mat);
const BK=mkRoom('bk',1520,9,7,0xd9c4a0,0xf3f0e8,'Bike Shop');
{const c=BK.cx,z=BK.cz,bz=z-BK.d/2;bx(2.4,1.0,0.7,0xd0583f,c-1.6,0.5,bz+1.4);bx(2.5,0.08,0.8,0xfaf3e6,c-1.6,1.04,bz+1.4);solid('bk',c-1.6,bz+1.3,2.5,1.0);
  BK.clerk=addNPC('bk',c-1.6,bz+0.5,0,{shirt:0xd0583f,hair:0x2b1d14,style:'short',pants:0x3b3b48});
  const bike=(x,zz,col)=>{const g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=Math.PI/2;scene.add(g);[-0.42,0.42].forEach(q=>{const w=mesh(new THREE.TorusGeometry(0.3,0.04,6,18),mc(0x2b2b33));w.position.set(q,0.32,0);g.add(w)});
    bx(0.9,0.06,0.06,col,0,0.6,0,g);const s=bx(0.06,0.5,0.06,col,-0.2,0.45,0,g);s.rotation.z=0.3;bx(0.25,0.06,0.12,0x2b2b33,-0.26,0.72,0,g);bx(0.06,0.4,0.06,col,0.36,0.62,0,g);bx(0.06,0.06,0.4,0x2b2b33,0.36,0.82,0,g);solid('bk',x,zz,0.5,1.1)};
  bike(c+1.2,z-1.2,0xd0383a);bike(c+2.4,z-1.2,0x3f7cc4);bike(c+3.6,z-1.2,0x5aa845);bike(c+2.4,z+1.0,0xe8c33d);
  wallWin(BK,c+2.4);plant('bk',c-4.0,z+2.6,1);
  BK.woman=addNPC('bk',c-2.6,z+1.2,Math.PI/2,{shirt:0x8a7a5a,hair:0x8b5a2b,style:'bob',pants:0x4a4a55});
  BK.boy=addNPC('bk',c+1.0,z+1.6,Math.PI,{shirt:0x6fb4ea,hair:0x2b1d14,style:'spiky',pants:0x3b3b48})}
link(azBikeH.door,BK.mat);
const BH=mkRoom('bh',1570,9,7,0xc9a77c,0xe6efe0,'House');addBackDoor(BH);
{const c=BH.cx,z=BH.cz,bz=z-BH.d/2;table('bh',c+1.2,z+0.4,1.8,1.1);chair(c+0.6,z+0.4,Math.PI/2);shelf('bh',c-3.0,bz+0.3,1.6);rug(c-1.0,z+1.2,3.0,1.8,0x3f7cc4);plant('bh',c+3.8,z+2.6,1.0);wallWin(BH,c+2.6);
  BH.man=addNPC('bh',c-0.4,z+0.4,Math.PI/2,{shirt:0x6a5a4a,hair:0x8a8a8a,style:'short',pants:0x4a4a55,skin:0xe8b48e})}
link(azBadgeH.door,BH.mat);link(azBadgeH.back,BH.back);
const TH=mkRoom('th',1620,9,7,0xb98a5e,0xf3e2c4,'House');
{const c=TH.cx,z=TH.cz,bz=z-TH.d/2;table('th',c+0.6,z-0.4,2.0,1.2);chair(c-0.1,z-1.3,0,0x5aa845);shelf('th',c+3.0,bz+0.3,1.4);rug(c-1.4,z+1.2,3.0,1.8,0xe8a33d);plant('th',c-3.8,z+2.6,1.0);wallWin(TH,c-1.8);
  TH.granny=addNPC('th',c-2.2,z+0.2,Math.PI/2,{shirt:0x9a6a8a,hair:0xdcdcdc,style:'bun',pants:0x5a4a5a,skin:0xf0c8a8});
  TH.grandpa=addNPC('th',c+2.6,z+0.6,-Math.PI/2,{shirt:0x5a6a4a,hair:0xdcdcdc,style:'short',pants:0x4a4a55,skin:0xe8b48e})}
link(azTradeH.door,TH.mat);
const RH=mkRoom('rh',1670,9,7,0xb98a5e,0xe8e0d0,'Ransacked House');
{const c=RH.cx,z=RH.cz,bz=z-RH.d/2;
  // the hole the Nightcloaks broke through the back wall
  const hole=new THREE.Mesh(new THREE.CircleGeometry(0.75,16),new THREE.MeshBasicMaterial({color:0x1a120c}));hole.position.set(c,0.75,bz+0.04);scene.add(hole);
  for(let i=0;i<6;i++)ell(0xe8e0d0,rr(0.1,0.2),rr(0.06,0.12),rr(0.1,0.18),c+rr(-1,1),0.05,bz+rr(0.4,1.0));
  const p={room:'rh',x:c,z:bz+0.6,r:0.75,need:Math.PI,ax:c,az:bz+1.6,face:0};portals.push(p);RH.back=p;
  const tb=bx(1.6,0.12,1.0,0xa86b3c,c+2.4,0.2,z+0.6);tb.rotation.z=0.35;bx(1.4,0.12,0.12,0x6b4a33,c+2.0,0.1,z+1.4);
  shelf('rh',c-3.0,bz+0.3,1.6);for(let i=0;i<5;i++)bx(0.3,0.05,0.22,[0xd0583f,0x3f7cc4,0x5aa845,0xe8c33d,0x8a5ab0][i],c-2.8+rr(-1,1),0.03,bz+rr(1.2,2.2),scene,rr(0,3),false);
  RH.guru=addNPC('rh',c-1.6,bz+0.9,0,{shirt:0x8a7a5a,hair:0xdcdcdc,style:'short',pants:0x4a4a55,skin:0xe8b48e});
  RH.girl=addNPC('rh',c+1.8,z+1.6,Math.PI,{shirt:0xe8a33d,hair:0x6b4226,style:'bun',pants:0x4a5a7a},'walk',{R:0.8,ang:0,cx:c+1.6,cz:z+1.6})}
link(azTrashH.door,RH.mat);link(azTrashH.back,RH.back);
const TB=mkRoom('tb',1720,9,7,0xb98a5e,0xe6efe0,'Sea Cottage');
{const c=TB.cx,z=TB.cz,bz=z-TB.d/2;
  // the teleporter pods and the PC
  const pod=(x)=>{cyl(0.55,0.6,0.15,0x8a929a,x,0.08,bz+0.9,scene,20);const gl=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,1.9,20,1,true),new THREE.MeshBasicMaterial({color:0x9ad8f0,transparent:true,opacity:0.35,side:THREE.DoubleSide,depthWrite:false}));gl.position.set(x,1.05,bz+0.9);scene.add(gl);cyl(0.55,0.55,0.12,0x8a929a,x,2.05,bz+0.9,scene,20);solid('tb',x,bz+0.9,1.2,1.2)};
  pod(c+1.4);pod(c+3.2);cyl(0.05,0.05,1.8,0x2b2b33,c+2.3,1.6,bz+0.6,scene,6).rotation.z=Math.PI/2;
  bx(1.0,0.8,0.6,0x8aa0b8,c-3.4,0.4,bz+0.5);bx(0.8,0.55,0.08,0x2b3a44,c-3.4,1.05,bz+0.8);solid('tb',c-3.4,bz+0.5,1.0,0.6);TB.pc={x:c-3.4,z:bz+0.5};
  shelf('tb',c-1.4,bz+0.3,1.6);rug(c,z+1.2,3.6,2.0,0x2fb0a8);plant('tb',c+3.9,z+2.6,1);table('tb',c-2.6,z+1.2,1.6,1.0);
  TB.bill=addNPC('tb',c+0.2,z+0.4,Math.PI,{shirt:0x2fb0a8,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444});
  TB.podL={x:c+1.4,z:bz+0.9};TB.podR={x:c+3.2,z:bz+0.9}}
link(seaCottage.door,TB.mat);
// ----- people outside -----
const azRival=null;
const azGuard1=NPCAT('azur',28,12,0,{shirt:0x2f4f8f,hair:0x2b1d14,style:'short',pants:0x2b3b5a});
const azGuard2=NPCAT('azur',27,12,0,{shirt:0x2f4f8f,hair:0x3a2418,style:'short',pants:0x2b3b5a});
const azCoolM=NPCAT('azur',31,20,0,{shirt:0x5a8a4a,hair:0x2b1d14,style:'spiky',pants:0x3b3b48});
const azNerd1=NPCAT('azur',15,18,Math.PI,{shirt:0x7a5ab0,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444},'walk',{R:1.0,ang:0});
const azNerd2=NPCAT('azur',9,21,Math.PI/2,{shirt:0x5aa845,hair:0x6b4226,style:'short',pants:0x3b3b48},'walk',{R:1.2,ang:1});
const azCoolF1=NPCAT('azur',29,26,-Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});
const azCoolF2=NPCAT('azur',9,27,Math.PI/2,{shirt:0xe8c33d,hair:0x3a2418,style:'bob',pants:0x4a5a7a},'walk',{R:1.3,ang:2});
const azCaveGuard=NPCAT('azur',4,12,0,{shirt:0x3f7cc4,hair:0x2b1d14,style:'short',pants:0x3b3b48,glasses:0x444444});
const azThief=NPCAT('azur',30,8,0,TLOOK.cloak());azThief.hold=true;
// Nugget Bridge: five contest keepers and the recruiter at the end
addTrainer('r24a','route24',11,31,'left','Bug keeper',10,[['silkling',14],['stingrub',14]],TLOOK.bug(0x9bb83a),["This is Goldspan Bridge! Beat us five keepers and win a fabulous prize! Think you got what it takes?","Whoo! Good stuff!","I did my best, I've got no regrets!"]);
addTrainer('r24b','route24',10,28,'right','Lass',15,[['wrenkin',14],['thornhare',14]],TLOOK.lass(0xd96f8a),["I'm the second! Now it's serious!","How could I lose?","I did my best, no regrets!"]);
addTrainer('r24c','route24',11,25,'left','Youngster',15,[['tessling',14],['nagling',14],['strixling',14]],TLOOK.young(0xe8a33d),["Here's number three! I won't go easy!","Ow! Stomped flat!","I did my best, no regrets!"]);
addTrainer('r24d','route24',10,22,'right','Lass',15,[['wrenkin',16],['thornhare',16]],TLOOK.lass(0x7a5ab0),["I'm the fourth! Tired yet?","I lost too!","I did my best, no regrets!"]);
addTrainer('r24e','route24',11,19,'left','Junior keeper',20,[['rageling',18]],TLOOK.young(0x3f7cc4),["OK! I'm number five! I'll stomp you!","Whoa! Too much!","I did my best, no regrets!"]);
addTrainer('r24f','route24',5,20,'up','Junior keeper',20,[['tessling',14],['nagling',14]],TLOOK.young(0x5aa845),["I saw your feat from the grass!","I thought not!","I hid because the people on the bridge scared me!"]);
const r24Recruiter=NPCAT('route24',11,15,-Math.PI/2,{shirt:0x2b2440,hair:0x1d1d24,style:'short',pants:0x1d1d24});r24Recruiter.hold=true;
// Seacliff Way (Route 25)
addTrainer('r25a','route25',14,2,'down','Youngster',15,[['tessling',15],['shrikit',15]],TLOOK.young(0xe8a33d),["Local keepers come here to practise!","You're decent.","Every familiar has weaknesses. It's best to raise different kinds."]);
addTrainer('r25b','route25',18,5,'up','Youngster',15,[['slumberkin',17]],TLOOK.young(0x6fb4ea),["Dad took me to a great party on the Sea Swan!","I'm not mad!","On the Sea Swan I saw keepers from all over the world."]);
addTrainer('r25c','route25',24,4,'down','Junior keeper',20,[['tessling',14],['nagling',14]],TLOOK.young(0x5aa845),["I'm a cool guy. I've got a girlfriend!","Aww, darn…","Oh well. My girl will cheer me up."]);
addTrainer('r25d','route25',18,8,'right','Lass',15,[['hornhare',15],['thornhare',15]],TLOOK.lass(0xe8c33d),["Hi! My boyfriend is cool!","I was in bad condition!","I wish my guy was as good as you!"]);
addTrainer('r25e','route25',32,3,'left','Youngster',15,[['nagling',14],['pangolet',14]],TLOOK.young(0xd0583f),["I knew I had to fight you!","I knew I'd lose too!","If your familiar gets confused or falls asleep, switch it out!"]);
addTrainer('r25f','route25',37,4,'down','Lass',15,[['mandrakin',13],['wrenkin',13],['mandrakin',13]],TLOOK.lass(0xd96f8a),["My friend has a cute familiar. I'm so jealous!","I'm not so jealous!","You came from Moonfall Mountain? May I have a Moonkin?"]);
addTrainer('r25g','route25',8,4,'right','Hiker',35,[['brawnling',15],['stonetoad',15]],TLOOK.hiker(),["I just got down from Moonfall Mountain, but I'm ready!","You worked hard!","Drat! A Strixling bit me back in there."]);
addTrainer('r25h','route25',23,9,'up','Hiker',35,[['stonetoad',13],['stonetoad',13],['brawnling',13],['stonetoad',13]],TLOOK.hiker(),["I'm off to see a familiar collector at the cape!","You got me.","The collector has many rare kinds of familiars."]);
addTrainer('r25i','route25',13,7,'right','Hiker',35,[['cragwyrm',17]],TLOOK.hiker(),["You're going to see Tobin? First, let's fight!","You're something.","The trail below is a shortcut to Azurmere."]);
// items
pouch('r24_tm45','route24',10,5,'tm45');pouch('r25_tm19','route25',22,2,'tm19');
// =====================================================================
//  Willow Walk (Route 5), Saltmarsh Road (Route 6), Emberquay (Vermilion City),
//  the Deepway Tunnel (Underground Path) and the Sea Swan (S.S. Anne)
// =====================================================================
// the open sea south and west of Emberquay
{const a=mesh(new THREE.PlaneGeometry(140,60),waterM,false);a.rotation.x=-Math.PI/2;a.position.set(265,0.04,-16.5);scene.add(a);
  const b=mesh(new THREE.PlaneGeometry(45,55),waterM,false);b.rotation.x=-Math.PI/2;b.position.set(217.5,0.04,-73.5);scene.add(b)}
// ----- buildings -----
const r5Nursery=bld('route5',8,18,4,4,10,{wall:0xf3e2c4,roof:0xe8a33d,ridge:0xb07a2a,wins:[1.3]});wallSign(r5Nursery,'NURSERY','#b07a2a',1.8);
const r5Tunnel=bld('route5',16,24,4,4,17,{wall:0xe9e4da,roof:0x8a7a6a,ridge:0x6a5a4a,wins:[1.4],chimney:false});wallSign(r5Tunnel,'DEEPWAY TUNNEL','#6a5a4a',2.4);
const r5Gate=bld('route5',6,30,8,4,10,{h:3.0,wall:0xe7dccb,roof:0x7a6a5a,ridge:0x5a4a3a,wins:[-2.4,2.4],chimney:false,backTx:10});
const r6Gate=bld('route6',8,2,6,6,10,{h:3.0,wall:0xe7dccb,roof:0x7a6a5a,ridge:0x5a4a3a,wins:[-1.8,1.8],chimney:false});wallSign(r6Gate,'CITY GATE','#5a4a3a',1.9);
const r6Tunnel=bld('route6',16,10,4,4,17,{wall:0xe9e4da,roof:0x8a7a6a,ridge:0x6a5a4a,wins:[1.4],chimney:false});wallSign(r6Tunnel,'DEEPWAY TUNNEL','#6a5a4a',2.4);
const VMW={wall:0xf6ead8,roof:0xd8743a,ridge:0xa8522a};
const vmFishH=bld('verm',6,0,4,4,7,Object.assign({},VMW,{wins:[1.4]}));
const vmHallH=bld('verm',10,0,4,4,11,{wall:0xfbf6ee,roof:0xd96a86,ridge:0xb04f6a,doorW:1.5,wins:[1.6],chimney:false,door:0xd96a86});wallSign(vmHallH,'HEALING HALL','#b04f6a',2.2);
const vmSailorH=bld('verm',14,0,4,4,15,{wall:0xe9eef2,roof:0x3f7cc4,ridge:0x2c5a92,wins:[1.4]});
const vmHouseTR=bld('verm',20,0,4,4,21,Object.assign({},VMW,{wins:[1.4]}));
const vmHouse1=bld('verm',8,10,4,4,9,{wall:0xf3e2c4,roof:0x5aa845,ridge:0x3f7a3a,wins:[1.4]});
const vmHouse2=bld('verm',14,10,4,4,15,Object.assign({},VMW,{wins:[1.4]}));
const vmShopH=bld('verm',22,10,4,4,23,{wall:0xfbf6ee,roof:0x3f7cc4,ridge:0x2c5a92,doorW:1.4,wins:[1.5],chimney:false,door:0x3f7cc4});wallSign(vmShopH,'SHOP','#2c5a92',1.6);
const vmGuildH=bld('verm',8,16,6,4,12,{h:3.2,roofH:1.0,wall:0xf3ead0,roof:0xe8b830,ridge:0xb08a20,doorW:1.6,wins:[-2.4,-0.8],chimney:false,door:0xe8b830});wallSign(vmGuildH,'EMBERQUAY GUILD','#8a6a10',3.0);
const vmClubH=bld('verm',22,16,4,4,23,{wall:0xfbf0f4,roof:0xe07aa8,ridge:0xb05a88,wins:[1.4],chimney:false,door:0xe07aa8});wallSign(vmClubH,'FAN CLUB','#b05a88',1.8);
// a lighthouse on the breakwater and bollards along the quay
{const p=tp('verm',37,25),g=new THREE.Group();g.position.set(p.x,0,p.z);scene.add(g);
  cyl(0.9,1.1,0.6,0x9a9488,0,0.3,0,g);for(let i=0;i<5;i++)cyl(0.62-i*0.04,0.66-i*0.04,1.0,i%2?0xd0383a:0xf4f4f4,0,1.1+i*1.0,0,g,18);
  cyl(0.5,0.5,0.7,0x3a3f48,0,6.0,0,g,12);const lamp=new THREE.Mesh(new THREE.SphereGeometry(0.32,14,10),glowM(0xffe08a));lamp.position.y=6.0;g.add(lamp);const cap=new THREE.Mesh(new THREE.ConeGeometry(0.62,0.6,12),mc(0xd0383a));cap.position.y=6.65;g.add(cap);
  circs.push({room:'out',x:p.x,z:p.z,r:1.1})}
// ----- the Sea Swan, moored at the end of the quay -----
const SWAN=(()=>{const q=tp('verm',18,35),g=new THREE.Group();g.position.set(q.x+T/2,0,q.z+T/2+5.2);scene.add(g);
  const hull=mesh(rbox(30,3.2,8,0.6),mc(0xf4f2ee));hull.position.y=0.9;g.add(hull);
  bx(30.2,0.5,8.2,0x2f4a7a,0,-0.4,0,g,0,false);bx(30.1,0.35,8.1,0xd0383a,0,1.6,0,g,0,false);
  const bow=mesh(new THREE.ConeGeometry(4,5,4),mc(0xf4f2ee));bow.rotation.z=-Math.PI/2;bow.rotation.x=Math.PI/4;bow.scale.set(1,1,0.92);bow.position.set(17,0.9,0);g.add(bow);
  bx(18,2.4,5.6,0xfbf8f2,-1,3.7,0,g);bx(10,1.9,4.6,0xfbf8f2,-2,5.85,0,g);bx(5,1.4,3.6,0xf4efe6,-3,7.5,0,g);
  for(let i=0;i<8;i++)ell(0x2b3a50,0.22,0.22,0.06,-9+i*2.2,3.8,2.82,g,false);for(let i=0;i<5;i++)ell(0x2b3a50,0.2,0.2,0.06,-6+i*2,5.9,2.32,g,false);
  [[-5,0xd0383a],[1,0xd0383a]].forEach(([x,c])=>{cyl(0.9,1.0,3.2,c,x,8.6,0,g,16);cyl(0.92,0.92,0.5,0x2b2b33,x,10.3,0,g,16)});
  cyl(0.08,0.08,6,0x8a6a4a,9,6,0,g,8);cyl(0.06,0.06,4,0x8a6a4a,-12,5,0,g,8);
  // the gangway up from the quay
  const gw=bx(1.6,0.12,4.2,0xa8794a,-0.0,0.9,-5.6,g,0,false);gw.rotation.x=-0.28;
  const sg=mesh(new THREE.PlaneGeometry(4.2,0.9),new THREE.MeshToonMaterial({map:ctex(420,90,(x,w,h)=>{x.fillStyle='#2f4a7a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`700 56px ${FONT}`;x.fillText('SEA SWAN',w/2,h/2+3)}),gradientMap:gm}),false);
  sg.position.set(-12,2.0,-4.06);sg.rotation.y=Math.PI;g.add(sg);return g})();
// ----- the Deepway Tunnel and its two entrance houses -----
function stairsDown(id,x,z){bx(1.6,0.05,1.4,0x2b241e,x,0.03,z,scene,0,false);for(let i=0;i<4;i++)bx(1.5,0.06,0.25,0x6a5a4a,x,0.05,z-0.5+i*0.32,scene,0,false);
  bx(0.08,0.9,1.4,0x8a7a6a,x-0.85,0.45,z);bx(0.08,0.9,1.4,0x8a7a6a,x+0.85,0.45,z);solid(id,x-0.85,z,0.1,1.4);solid(id,x+0.85,z,0.1,1.4)}
function tunnelHouse(id,cx,name){const R=mkRoom(id,cx,7,6,0x9a8a7a,0xe9e4da,name),c=R.cx,bz=R.cz-R.d/2;stairsDown(id,c,bz+1.1);
  R.down={room:id,x:c,z:bz+1.0,r:0.7,need:Math.PI,ax:c,az:bz+2.3,face:0};portals.push(R.down);plant(id,c-2.9,R.cz+2.2,0.9);wallWin(R,c+2.2);return R}
const UGN=tunnelHouse('ugn',1920,'Deepway Tunnel (north)');UGN.girl=addNPC('ugn',UGN.cx+2.0,UGN.cz+0.6,-Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});
const UGS=tunnelHouse('ugs',2020,'Deepway Tunnel (south)');UGS.man=addNPC('ugs',UGS.cx-2.0,UGS.cz+0.6,Math.PI/2,{shirt:0x6a5a4a,hair:0x8a8a8a,style:'short',pants:0x4a4a55});
const UG=mkRoom('ug',1970,4,40,0x5a5048,0x7a6e62,'Deepway Tunnel');
{const c=UG.cx,bz=UG.cz-UG.d/2;stairsDown('ug',c,bz+1.1);UG.up={room:'ug',x:c,z:bz+1.0,r:0.7,need:Math.PI,ax:c,az:bz+2.4,face:0};portals.push(UG.up);
  for(let z=bz+4;z<UG.cz+UG.d/2-2;z+=4){[-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),glowM(0xffd27a));l.position.set(c+s*1.9,2.0,z);scene.add(l);bx(0.12,0.5,0.12,0x3a3028,c+s*1.95,1.7,z,scene,0,false)})}
  for(let i=0;i<14;i++)ell(0x6a5e52,rr(0.15,0.35),rr(0.1,0.2),rr(0.15,0.3),c+(rnd()<0.5?-1.6:1.6),0.08,bz+rr(3,38),scene,false)}
link(r5Tunnel.door,UGN.mat);link(UGN.down,UG.up);link(UG.mat,UGS.down);link(r6Tunnel.door,UGS.mat);
// ----- gates, closed for now -----
function cityGateRoom(id,cx){const R=mkRoom(id,cx,9,6,0xc9b89a,0xe7dccb,'City Gate'),c=R.cx,z=R.cz,bz=z-R.d/2;
  bx(3.2,1.0,0.7,0x7a6a5a,c,0.5,bz+1.4);solid(id,c,bz+1.4,3.2,0.7);bx(3.0,2.0,0.1,0x5a4a3a,c,1.0,bz+0.06);
  R.guard=addNPC(id,c-2.4,bz+1.4,0,{shirt:0x2f4f8f,hair:0x2b1d14,style:'short',pants:0x2b3b5a});plant(id,c+3.6,z+2.2,0.9);return R}
const G5=cityGateRoom('g5',2070),G6=cityGateRoom('g6',2120);link(r5Gate.back,G5.mat);link(r6Gate.door,G6.mat);
// ----- the Nursery (Day-Care) -----
const DC=mkRoom('dc',1870,9,7,0xc9a77c,0xf3e2c4,'Familiar Nursery');
{const c=DC.cx,z=DC.cz,bz=z-DC.d/2;table('dc',c-1.8,z-0.6,1.8,1.1);chair(c-1.8,z+0.3,Math.PI,0xe8a33d);shelf('dc',c+2.4,bz+0.3,1.6);rug(c,z+1.2,3.4,2.0,0xe8a33d);plant('dc',c-3.9,z+2.6,1);plant('dc',c+3.9,z+2.6,1);wallWin(DC,c-0.2);
  bx(2.6,0.35,1.6,0xd9c49a,c+2.6,0.18,z+0.6);solid('dc',c+2.6,z+0.6,2.6,1.6);for(let i=0;i<5;i++)ell([0xe8d8b8,0xf4e4c4,0xd8c8a8][i%3],0.28,0.12,0.22,c+1.6+i*0.5,0.4,z+0.6+(i%2?0.3:-0.3));
  DC.man=addNPC('dc',c-1.8,bz+0.9,0,{shirt:0x7a8a5a,hair:0xdcdcdc,style:'short',pants:0x4a4a55,skin:0xe8b48e})}
link(r5Nursery.door,DC.mat);
// ----- Emberquay interiors -----
const HH5=hallRoom('hh5',1770,'Healing Hall');
HH5.sailor=addNPC('hh5',HH5.cx-1.8,HH5.cz+0.4,Math.PI/2,{shirt:0xf4f4f4,hair:0x2b1d14,style:'short',pants:0x2f4a7a});
HH5.girl=addNPC('hh5',HH5.cx+2.6,HH5.cz-0.6,-Math.PI/2,{shirt:0xe8a33d,hair:0x6b4226,style:'bun',pants:0x4a5a7a});
link(vmHallH.door,HH5.mat);
const SH4=mkRoom('sh4',1820,9,7,0xd9c4a0,0xeef3f8,'Shop');
{const c=SH4.cx,z=SH4.cz,bz=z-SH4.d/2;bx(0.8,1.0,3.0,0x3f7cc4,c-3.2,0.5,bz+2.2);bx(0.9,0.08,3.1,0xfaf3e6,c-3.2,1.04,bz+2.2);solid('sh4',c-3.2,bz+2.2,0.9,3.0);
  SH4.clerk=addNPC('sh4',c-3.95,bz+2.2,Math.PI/2,{shirt:0x3f7cc4,hair:0x6b4226,style:'short',pants:0x3b3b48});
  [[0.4],[2.6]].forEach(([x])=>shelf('sh4',c+x,bz+0.3,1.8));
  for(let i=0;i<2;i++){const x=c+0.4+i*2.2,zz=z+0.8;bx(1.6,1.1,0.6,0xa86b3c,x,0.55,zz);for(let k=0;k<5;k++)ell([0xb48cff,0xa3a8b0,0x6fd0f5,0xff8a3d,0x7cd65a][k],0.1,0.1,0.1,x-0.6+k*0.3,1.2,zz);solid('sh4',x,zz,1.6,0.6)}
  wallWin(SH4,c-1.4);plant('sh4',c+4.0,z+2.8,1);
  SH4.man=addNPC('sh4',c+1.4,z+2.2,Math.PI,{shirt:0x5a6a4a,hair:0x3a2418,style:'short',pants:0x3b3b48});
  SH4.woman=addNPC('sh4',c-1.0,z+0.6,-Math.PI/2,{shirt:0xd96f8a,hair:0x2b1d14,style:'bob',pants:0x4a5a7a})}
link(vmShopH.door,SH4.mat);
function plainHouse(id,cx,roofCol,people){const R=mkRoom(id,cx,9,7,0xb98a5e,0xf3e2c4,'House'),c=R.cx,z=R.cz,bz=z-R.d/2;
  table(id,c+1.0,z-0.4,1.8,1.1);chair(c+0.4,z+0.4,Math.PI,roofCol);shelf(id,c-3.0,bz+0.3,1.6);rug(c-1.2,z+1.2,3.0,1.8,roofCol);plant(id,c+3.8,z+2.6,1.0);wallWin(R,c+2.0);
  R.p=people.map(([x,zz,ry,look])=>addNPC(id,c+x,z+zz,ry,look));return R}
const VH1=plainHouse('vh1',2220,0xd8743a,[[-1.6,0.2,Math.PI/2,{shirt:0x5a6a7a,hair:0xdcdcdc,style:'short',pants:0x4a4a55,skin:0xe8b48e}]]);
{const c=VH1.cx,bz=VH1.cz-VH1.d/2;for(let i=0;i<3;i++){const r=cyl(0.03,0.03,2.2,0x8a6a4a,c-2.4+i*0.5,1.1,bz+0.25,scene,6);r.rotation.z=0.2}}
link(vmFishH.door,VH1.mat);
const VH2=plainHouse('vh2',2270,0x3f7cc4,[[-1.4,0.4,Math.PI/2,{shirt:0xf4f4f4,hair:0x2b1d14,style:'short',pants:0x2f4a7a}],[2.4,1.4,-Math.PI/2,{shirt:0x8a5ab0,hair:0x8b5a2b,style:'long',pants:0x4a5a7a}]]);link(vmSailorH.door,VH2.mat);
const VH3=plainHouse('vh3',2320,0x5aa845,[[-1.6,0.4,Math.PI/2,{shirt:0x9a6a8a,hair:0xdcdcdc,style:'bun',pants:0x5a4a5a,skin:0xf0c8a8}]]);link(vmHouse1.door,VH3.mat);
const VH4=plainHouse('vh4',2520,0xd8743a,[[-1.4,0.6,Math.PI/2,{shirt:0x6fb4ea,hair:0x6b4226,style:'spiky',pants:0x3b3b48}]]);link(vmHouseTR.door,VH4.mat);
const VH5=plainHouse('vh5',2570,0xe8a33d,[[-1.2,0.2,Math.PI/2,{shirt:0x7a8a5a,hair:0x2b1d14,style:'short',pants:0x4a4a55}],[2.2,1.2,-Math.PI/2,{shirt:0xe8c33d,hair:0x3a2418,style:'bob',pants:0x4a5a7a}]]);link(vmHouse2.door,VH5.mat);
const FC=mkRoom('fc',2170,10,8,0xe8c8d8,0xfbf0f4,'Familiar Fan Club');
{const c=FC.cx,z=FC.cz,bz=z-FC.d/2;table('fc',c,z-0.6,2.6,1.2,0xe07aa8);[[-1.6,0],[1.6,0]].forEach(([x])=>chair(c+x,z-0.6,x<0?Math.PI/2:-Math.PI/2,0xb05a88));
  rug(c,z+1.6,4.4,2.2,0xe07aa8);plant('fc',c-4.4,z+3.2,1);plant('fc',c+4.4,z+3.2,1);wallWin(FC,c-2.6);wallWin(FC,c+2.6);
  const frame=(x,col)=>{bx(1.0,0.8,0.06,0xa86b3c,x,1.8,bz+0.05);bx(0.8,0.6,0.07,col,x,1.8,bz+0.06)};frame(c-1.0,0xf0cf86);frame(c+0.4,0x8ad0f0);frame(c+1.8,0xd96a86);
  FC.chair=addNPC('fc',c,bz+0.9,0,{shirt:0x6a4a8a,hair:0xdcdcdc,style:'short',pants:0x3b3b48,skin:0xe8b48e});
  FC.m1=addNPC('fc',c-2.6,z-0.6,Math.PI/2,{shirt:0xe8a33d,hair:0x3a2418,style:'short',pants:0x3b3b48});
  FC.m2=addNPC('fc',c+2.6,z-0.6,-Math.PI/2,{shirt:0x5aa845,hair:0x8b5a2b,style:'long',pants:0x4a5a7a})}
link(vmClubH.door,FC.mat);
// the Guild: fifteen bins, an electric gate, Volta at the back
const GY3=mkRoom('gy3',2370,11,14,0xd9d2b8,0xf0e6c8,'Emberquay Keeper Guild');
{const c=GY3.cx,z=GY3.cz,bz=z-GY3.d/2;GY3.bins=[];
  for(let r=0;r<3;r++)for(let k=0;k<5;k++){const x=c-4+k*2,zz=z+3.6-r*2.5;cyl(0.32,0.28,0.8,0x8a929a,x,0.4,zz,scene,14);cyl(0.36,0.36,0.08,0x6a7078,x,0.84,zz,scene,14);solid('gy3',x,zz,0.7,0.7);GY3.bins.push({x,z:zz,i:GY3.bins.length})}
  // planters either side of the gate
  [-1,1].forEach(s=>{bx(4.2,0.7,0.8,0x8a7a5a,c+s*3.4,0.35,bz+4.2);for(let i=0;i<4;i++)ell(0x4d9a42,0.35,0.35,0.35,c+s*(1.9+i*1.0),0.9,bz+4.2);solid('gy3',c+s*3.4,bz+4.2,4.2,0.8)});
  const gate=new THREE.Group();gate.position.set(c,0,bz+4.2);scene.add(gate);[-0.8,0.8].forEach(x=>cyl(0.1,0.12,1.6,0x3a3f48,x,0.8,0,gate,10));
  GY3.beams=[0.4,0.8,1.2].map(y=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.6,8),glowM(0xffe24a));b.rotation.z=Math.PI/2;b.position.y=y;gate.add(b);return b});
  solid('gy3',c,bz+4.2,1.6,0.4);GY3.gateSolid=solids[solids.length-1];GY3.gate=gate;
  [-1,1].forEach(s=>{const x=c+s*1.7,zz=z+6.0;bx(0.8,0.5,0.8,0x9a9488,x,0.25,zz);ell(0xffd84a,0.3,0.42,0.3,x,0.92,zz);ell(0xffd84a,0.2,0.2,0.2,x,1.45,zz);solid('gy3',x,zz,0.8,0.8)});GY3.statue=[{x:c-1.7,z:z+6.0},{x:c+1.7,z:z+6.0}];
  GY3.leader=addNPC('gy3',c,bz+1.4,0,{shirt:0x5a6a3a,hair:0xe8c33d,style:'spiky',pants:0x3a4a2a,skin:0xe0a880});
  GY3.t1=addNPC('gy3',c-3.6,bz+2.8,Math.PI/2,{shirt:0x2f363d,hair:0x9a9a9a,style:'short',pants:0x2b2b33});
  GY3.t2=addNPC('gy3',c+3.6,z+0.0,-Math.PI/2,{shirt:0xf4f4f4,hair:0x2b1d14,style:'short',pants:0x2f4a7a});
  GY3.t3=addNPC('gy3',c-4.6,z+5.2,Math.PI/2,{shirt:0x2b2b33,hair:0x5a3a8a,style:'spiky',pants:0x2b2b33});
  GY3.guide=addNPC('gy3',c+3.4,z+6.0,-0.4,{shirt:0xf7f7f2,hair:0x3a2418,style:'short',pants:0x3b3b48,glasses:0x444444})}
link(vmGuildH.door,GY3.mat);
// ----- the Sea Swan: the lower deck and the captain's cabin -----
const SS1=mkRoom('ss1',2420,12,16,0x9a6a40,0xf4efe6,'Sea Swan');
{const c=SS1.cx,z=SS1.cz,bz=z-SS1.d/2;
  for(let i=0;i<4;i++){const x=c-3.6+(i%2)*7.2,zz=z-3+Math.floor(i/2)*4;table('ss1',x,zz,1.4,1.4,0xf4f4f4);chair(x-0.9,zz,Math.PI/2,0x2f4a7a);chair(x+0.9,zz,-Math.PI/2,0x2f4a7a)}
  for(let i=0;i<5;i++){const x=c-5.97,zz=bz+2+i*3;const ring=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.09,8,20),mc(i%2?0xd0383a:0xf4f4f4));ring.position.set(x,1.6,zz);ring.rotation.y=Math.PI/2;scene.add(ring)}
  for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(0.32,16),glowM(0x9ad8f0));p.position.set(c+5.98,1.8,bz+2.5+i*3.4);p.rotation.y=-Math.PI/2;scene.add(p)}
  rug(c,z+0.5,2.2,12,0xd0383a);
  // the captain's door at the back
  bx(1.5,2.3,0.12,0xfaf6ec,c,1.15,bz+0.06);bx(1.2,2.1,0.14,0x2f4a7a,c,1.05,bz+0.09);
  SS1.cap={room:'ss1',x:c,z:bz+0.6,r:0.75,need:Math.PI,ax:c,az:bz+1.7,face:0};portals.push(SS1.cap);
  SS1.t1=addNPC('ss1',c-3.6,z+4.2,Math.PI/2,{shirt:0xf4f4f4,hair:0x2b1d14,style:'short',pants:0x2f4a7a});
  SS1.t2=addNPC('ss1',c+3.6,z+1.8,-Math.PI/2,{shirt:0x2f363d,hair:0x9a9a9a,style:'short',pants:0x2b2b33});
  SS1.t3=addNPC('ss1',c-2.0,bz+3.4,Math.PI/2,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a});
  SS1.waiter=addNPC('ss1',c+4.4,z+5.4,Math.PI,{shirt:0xf4f4f4,hair:0x3a2418,style:'short',pants:0x2b2b33});
  SS1.gent=addNPC('ss1',c+4.6,z-3.0,-Math.PI/2,{shirt:0x6a4a3a,hair:0xdcdcdc,style:'short',pants:0x2b2b33,skin:0xe8b48e})}
const SS2=mkRoom('ss2',2470,8,7,0x8a5a34,0xe9dcc4,"Captain's Cabin");
{const c=SS2.cx,z=SS2.cz,bz=z-SS2.d/2;table('ss2',c+1.8,bz+1.4,2.0,1.0,0x6b4a33);bx(1.2,1.4,0.5,0x6b4a33,c-2.6,0.7,bz+0.4);solid('ss2',c-2.6,bz+0.4,1.2,0.5);
  cyl(0.3,0.26,0.6,0x8a929a,c-0.6,0.3,bz+0.9,scene,12);solid('ss2',c-0.6,bz+0.9,0.6,0.6);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.06,8,20),mc(0x8a5a34));wheel.position.set(c+3.2,1.6,bz+0.2);scene.add(wheel);
  for(let i=0;i<8;i++){const s=bx(0.05,1.3,0.05,0x8a5a34,c+3.2,1.6,bz+0.2);s.rotation.z=i*Math.PI/8}
  rug(c,z+1.0,3.0,2.0,0x2f4a7a);wallWin(SS2,c+0.8);
  SS2.captain=addNPC('ss2',c-0.6,bz+1.6,Math.PI,{shirt:0xf4f4f4,hair:0xdcdcdc,style:'short',pants:0x2f4a7a,skin:0xe8b48e})}
link(SS1.cap,SS2.mat);
// the gangway: from the end of the quay onto the ship
const SWAN_IN=(()=>{const q=tp('verm',18,35);const p={room:'out',x:q.x+T/2,z:q.z+0.2,r:1.1,need:0,ax:q.x+T/2,az:q.z-1.3,face:Math.PI,any:true};portals.push(p);return p})();
link(SWAN_IN,SS1.mat);
// ----- signs -----
const SIGN_R5=(()=>{const p=tp('route5',17,29);return signBoard(p.x,p.z,['WILLOW WALK','Azurmere ↕ Amberfell'],{w:1.7,h:0.9})})();
const SIGN_R6=(()=>{const p=tp('route6',19,15);return signBoard(p.x,p.z,['SALTMARSH ROAD','Amberfell ↕ Emberquay'],{w:1.7,h:0.9})})();
const SIGN_VM=(()=>{const p=tp('verm',27,3);return signBoard(p.x,p.z,['EMBERQUAY','The port of glowing sunsets'],{w:1.8,h:0.9})})();
const SIGN_VMTIPS=(()=>{const p=tp('verm',7,13);return signBoard(p.x,p.z,['KEEPER TIPS'],{w:1.4,h:0.7})})();
const SIGN_VMTIPS2=(()=>{const p=tp('verm',37,13);return signBoard(p.x,p.z,['KEEPER TIPS'],{w:1.4,h:0.7})})();
const SIGN_VMPORT=(()=>{const p=tp('verm',29,15);return signBoard(p.x,p.z,['EMBERQUAY HARBOUR'],{w:1.6,h:0.7})})();
const SIGN_VMGUILD=(()=>{const p=tp('verm',7,19);return signBoard(p.x,p.z,['EMBERQUAY GUILD','Leader: Volta'],{w:1.6,h:0.9})})();
// ----- people outside -----
const vmDockSailor=NPCAT('verm',19,31,0,{shirt:0xf4f4f4,hair:0x2b1d14,style:'short',pants:0x2f4a7a});
const vmWorker=NPCAT('verm',30,9,-Math.PI/2,{shirt:0xe8a33d,hair:0x3a2418,style:'short',pants:0x5a4a3a});
const vmGirl=NPCAT('verm',17,6,0,{shirt:0xd96f8a,hair:0x8b5a2b,style:'long',pants:0x4a5a7a},'walk',{R:1.2,ang:0});
const vmOld=NPCAT('verm',12,14,Math.PI/2,{shirt:0x6a5a4a,hair:0xdcdcdc,style:'short',pants:0x4a4a55,skin:0xe8b48e});
const vmSailor2=NPCAT('verm',24,15,Math.PI,{shirt:0xf4f4f4,hair:0x6b4226,style:'short',pants:0x2f4a7a},'walk',{R:1.0,ang:1});
const r5Girl=NPCAT('route5',4,12,Math.PI/2,{shirt:0xe8c33d,hair:0x3a2418,style:'bob',pants:0x4a5a7a},'walk',{R:1.2,ang:0});
// trainers on Saltmarsh Road
addTrainer('r6a','route6',13,12,'left','Camper',20,[['tessling',14],['hornhare',14]],TLOOK.young(0x5a8a4a),["Who's there? Quit listening in on us!","I just can't win!","Whisper… whisper…"]);
addTrainer('r6b','route6',13,13,'left','Picnicker',20,[['mandrakin',16]],{shirt:0xe8a33d,hair:0x8b5a2b,style:'long',pants:0x4a5a7a},["Excuse me! He's my friend!","Oh no! Tell him I lost!","We're just talking… about you!"]);
addTrainer('r6c','route6',5,16,'down','Bug keeper',15,[['stingrub',16],['silkshell',16],['waxwrap',16]],TLOOK.bug(0x5a8a3a),["There aren't many bugs here, but I keep looking!","No! You're kidding!","I'll go find stronger bugs in the forest."]);
addTrainer('r6d','route6',17,23,'down','Bug keeper',15,[['silkling',20]],TLOOK.bug(0xc06a3a),["Ooh, you look like you'd be fun to battle!","Ooh! My poor Silkling!","I guess I need better bugs."]);

buildInst();
const outlined=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&(o.castShadow||o.userData.ol))outlined.push(o)});
outlined.forEach(o=>o.add(new THREE.Mesh(o.geometry,outlineMat)));

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){jump();e.preventDefault()}});
addEventListener('keyup',e=>{keys[e.code]=false});
const stick=document.getElementById('stick'),knob=document.getElementById('knob');
let sx=0,sz=0,sid=null;
const moveStick=e=>{const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,max=r.width/2-10;
  let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>max){dx*=max/d;dy*=max/d}knob.style.transform=`translate(${dx}px,${dy}px)`;sx=dx/max;sz=dy/max};
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)moveStick(e)});
const endStick=e=>{if(e.pointerId===sid){sid=null;sx=sz=0;knob.style.transform=''}};
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
document.getElementById('jump').addEventListener('pointerdown',e=>{e.preventDefault();jump()});
let vy=0,grounded=true,phase=0,sq=0,sqv=0;
function jump(){if(grounded&&!busy&&!(typeof storyFrozen==='function'&&storyFrozen())){vy=7;grounded=false;sq=-0.2;sqv=6}}

// ---------- worlds & doors ----------
let where='h2',busy=false,lock=null,zone='';
const fade=document.getElementById('fade'),toast=document.getElementById('toast');
function showToast(t){toast.textContent=t;toast.classList.remove('show');void toast.offsetWidth;toast.classList.add('show')}
const SKY=0xf6d7a7;
function setWorld(w){where=w;const indoor=w!=='out',c=indoor?0x2a1d16:SKY;scene.background.set(c);scene.fog.color.set(c);scene.fog.near=indoor?20:26;scene.fog.far=indoor?45:62;
  zone='';if(w!=='bat')showToast(indoor?rooms[w].name:'Dewbrook')}
function swingDoor(pv,open){if(!pv)return;const a0=pv.rotation.y,a1=open?1.6:0,t0=performance.now();const st=()=>{const k=Math.min(1,(performance.now()-t0)/220);pv.rotation.y=a0+(a1-a0)*k;if(k<1)requestAnimationFrame(st)};st()}
function go(p){busy=true;typeof sfx==='function'&&sfx(p.any?'hop':'door');swingDoor(p.piv,true);const dl=p.piv?200:0;setTimeout(()=>fade.style.opacity=1,dl);
  setTimeout(()=>{if(p.piv)p.piv.rotation.y=0;if(p.to.piv){p.to.piv.rotation.y=1.6;setTimeout(()=>swingDoor(p.to.piv,false),650)}const t=p.to;hero.position.set(t.ax,0,t.az);hero.rotation.y=t.face;vy=0;grounded=true;setWorld(t.room);lock=t;
    camera.position.copy(hero.position).add(camOff());fade.style.opacity=0;setTimeout(()=>busy=false,250)},280+dl)}
const camOut=new THREE.Vector3(0,9.5,8.6),camIn=new THREE.Vector3(0,8.2,8.2);
const camOff=()=>where==='out'?camOut:camIn;
const camPos=new THREE.Vector3(),look=new THREE.Vector3();const HV={x:0,z:0},HM={lean:0,sway:0,blink:2};let HOP=null;
const gY=(x,z)=>0;

// ---------- main loop ----------
function loop(){const dt=Math.min(clock.getDelta(),0.05),t=clock.elapsedTime;
  const frozen=busy||(typeof storyFrozen==='function'&&storyFrozen());
  let ix=frozen?0:sx,iz=frozen?0:sz;
  if(!frozen){if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;if(keys.KeyW||keys.ArrowUp)iz-=1;if(keys.KeyS||keys.ArrowDown)iz+=1}
  const mag=Math.min(1,Math.hypot(ix,iz)),il=Math.hypot(ix,iz)||1;
  // smooth acceleration / deceleration
  const tvx=mag>0.08?ix/il*5*mag:0,tvz=mag>0.08?iz/il*5*mag:0,ka=1-Math.exp(-dt*(mag>0.08?8:11));HV.x+=(tvx-HV.x)*ka;HV.z+=(tvz-HV.z)*ka;
  if(frozen){HV.x*=Math.exp(-dt*14);HV.z*=Math.exp(-dt*14)}
  const spd=Math.hypot(HV.x,HV.z);
  if(HOP){HOP.t+=dt/0.5;const k=Math.min(1,HOP.t);hero.position.z=HOP.z0+(HOP.z1-HOP.z0)*k;if(HOP.x1!=null)hero.position.x=HOP.x0+(HOP.x1-HOP.x0)*k;hero.position.y=Math.sin(k*Math.PI)*0.9;HV.x=HOP.x1!=null?Math.sign(HOP.x1-HOP.x0)*3:0;HV.z=HOP.x1!=null?0:3;phase+=dt*6;
    if(k>=1){HOP=null;hero.position.y=0;vy=0;grounded=true;sq=-0.32;sqv=0}}
  else if(spd>0.04){const hx=hero.position.x,hz=hero.position.z,a=mag>0.08?Math.atan2(ix,iz):Math.atan2(HV.x,HV.z);
    if(where==='out'&&!frozen&&grounded&&iz>0.4&&tileAt(hx,hz+0.8)==='L'){const m=mapAt(hx,hz+0.8),ty=Math.floor((hz+0.8-m.z0)/T),z1=m.z0+(ty+1.5)*T;
      if(walkable(hx,z1)){HOP={t:0,z0:hz,z1};typeof sfx==='function'&&sfx('hop');hero.rotation.y=0}}
    else if(where==='out'&&!frozen&&grounded&&Math.abs(ix)>0.4&&Math.abs(iz)<0.5){const dir=ix<0?-1:1,ch=tileAt(hx+dir*0.8,hz);
      if((dir<0&&ch==='<')||(dir>0&&ch==='>')){const m=mapAt(hx+dir*0.8,hz),tx=Math.floor((hx+dir*0.8-m.x0)/T),x1=m.x0+(tx+0.5+dir)*T,ty=Math.floor((hz-m.z0)/T),zc=m.z0+(ty+0.5)*T;
        if(walkable(x1,zc)){HOP={t:0,z0:hz,z1:zc,x0:hx,x1};typeof sfx==='function'&&sfx('hop');hero.rotation.y=dir*Math.PI/2}}}
    let nx=hx+HV.x*dt,nz=hz+HV.z*dt;const wx=nx,wz=nz;
    for(const o of circs)if(o.room===where){const dx=nx-o.x,dz=nz-o.z,d=Math.hypot(dx,dz),m=o.r+HR;if(d<m&&d>0){nx=o.x+dx/d*m;nz=o.z+dz/d*m}}
    for(const s of solids)if(s.room===where){const x0=s.x0-HR,x1=s.x1+HR,z0=s.z0-HR,z1=s.z1+HR;
      if(nx>x0&&nx<x1&&nz>z0&&nz<z1){const l=nx-x0,r=x1-nx,tt=nz-z0,b=z1-nz,m=Math.min(l,r,tt,b);if(m===l)nx=x0;else if(m===r)nx=x1;else if(m===tt)nz=z0;else nz=z1}}
    if(where==='out'&&walkable(hx,hz)){if(!stepOK(hx,hz,nx,nz)){if(stepOK(hx,hz,nx,hz))nz=hz;else if(stepOK(hx,hz,hx,nz))nx=hx;else{nx=hx;nz=hz}}}
    else if(where!=='out'&&rooms[where]){const rm=rooms[where];nx=Math.max(rm.cx-rm.w/2+HR,Math.min(rm.cx+rm.w/2-HR,nx));nz=Math.max(rm.cz-rm.d/2+HR,Math.min(rm.cz+rm.d/2-0.3,nz))}
    if(Math.abs(nx-wx)>1e-4)HV.x*=0.6;if(Math.abs(nz-wz)>1e-4)HV.z*=0.6;
    hero.position.x=nx;hero.position.z=nz;
    let diff=a-hero.rotation.y;diff=Math.atan2(Math.sin(diff),Math.cos(diff));hero.rotation.y+=diff*Math.min(1,dt*10);
    phase+=dt*spd*2.3;
    if(lock&&Math.hypot(nx-lock.x,nz-lock.z)>1.5)lock=null;
    if(!frozen&&mag>0.08)for(const p of portals)if(p.room===where&&p!==lock&&p.to&&Math.hypot(nx-p.x,nz-p.z)<p.r&&(p.any||Math.cos(a-p.need)>0.4)){if(typeof portalGuard==='function'&&!portalGuard(p))break;go(p);break}
  }else{phase+=(Math.round(phase/Math.PI)*Math.PI-phase)*Math.min(1,dt*8)}
  // fluid walk cycle: weight shift, lean, lagging arms, breathing, blinking
  const w=Math.min(1,spd/5),sw=Math.sin(phase)*0.75*w;
  legL.rotation.x=sw;legR.rotation.x=-sw;
  const fl=Math.min(1,dt*12);armL.rotation.x+=(-sw*0.9-armL.rotation.x)*fl;armR.rotation.x+=(sw*0.9-armR.rotation.x)*fl;
  armL.rotation.z=-0.25-w*0.08-Math.sin(t*2.2)*0.03*(1-w);armR.rotation.z=0.25+w*0.08+Math.sin(t*2.2)*0.03*(1-w);
  HM.lean+=(w*0.13-HM.lean)*Math.min(1,dt*6);HM.sway+=(Math.sin(phase)*0.06*w-HM.sway)*Math.min(1,dt*10);
  rig.rotation.x=HM.lean;rig.rotation.z=HM.sway;rig.position.y=Math.abs(Math.sin(phase))*0.08*w;
  HM.blink-=dt;if(HM.blink<-0.13)HM.blink=2+Math.random()*3.5;const eyeY=HM.blink<0?0.15:1;heroEyes.forEach(e=>e.scale.y+=(1.12*eyeY-e.scale.y)*Math.min(1,dt*30));
  sqv+=(-sq*220-sqv*11)*dt;sq+=sqv*dt;
  const sy=Math.max(0.5,1+sq+Math.sin(t*2.2)*0.012*(1-w)+(grounded?0:Math.max(-0.08,Math.min(0.14,vy*0.02)))),sxz=1/Math.sqrt(sy);rig.scale.set(sxz,sy,sxz);
  if(!HOP){vy-=20*dt;hero.position.y+=vy*dt;
  {const gy=gY(hero.position.x,hero.position.z);if(hero.position.y<=gy){if(!grounded){sq=-0.35*Math.min(1,-vy/8);sqv=0}hero.position.y=gy;vy=0;grounded=true}else if(grounded&&hero.position.y-gy<0.3)hero.position.y=gy}}
  // zone toasts outdoors
  if(where==='out'&&!frozen){const mz=mapAt(hero.position.x,hero.position.z),z=mz?mz.name:zone;if(zone&&z!==zone)showToast(z);zone=z;
    {const az=MP.azur,inAz=mz&&mz.id==='azur',vm=MP.verm,inVm=mz&&mz.id==='verm',S5=inVm&&hero.position.x>vm.x0+38.3*T,E9=inAz&&hero.position.x>az.x0+38.3*T,top=S5||E9;if(top&&!loop.endT){loop.endT=1;showToast("The road east isn't open yet…")}if(!top)loop.endT=0}}
  if(where==='bat'&&typeof battleCam==='function')battleCam(dt);else{camPos.copy(hero.position).add(camOff());camPos.x+=HV.x*0.3;camPos.z+=HV.z*0.3;
  if(camera.position.distanceTo(camPos)>12)camera.position.copy(camPos);else camera.position.lerp(camPos,1-Math.exp(-dt*4.5));
  const lt=new THREE.Vector3(hero.position.x+HV.x*0.22,hero.position.y+1,hero.position.z+HV.z*0.22);if(look.distanceTo(lt)>8)look.copy(lt);else look.lerp(lt,1-Math.exp(-dt*7));camera.lookAt(look);WIND.value=t;}
  sun.position.set(hero.position.x+12,20,hero.position.z+8);sun.target.position.copy(hero.position);
  if((loop.ck=(loop.ck||0)+dt)>0.3){loop.ck=0;updateChunks()}
  updateNPCs(dt,t);if(typeof onTick==='function')onTick(dt,t);
  if(where==='out'){updateWaves(t);updateFlies(t);if(hero.position.z<-14)updateGrass(dt,t)}
  if(where==='lab'){blinks.forEach(b=>b.l.material.color.setHex(Math.sin(t*3+b.p)>0?b.c:0x445055));
    if((loop.f=(loop.f||0)+1)%4===0){LB.scr.draw(LB.scr.ctx,LB.scr.cw,LB.scr.ch,t);LB.scr.needsUpdate=true}}
  if(where==='h1'||where==='h2'){const tv=rooms[where].tv;if((loop.f=(loop.f||0)+1)%5===0){tv.draw(tv.ctx,tv.cw,tv.ch,t);tv.needsUpdate=true}}
  if(typeof renderFrame==='function')renderFrame();else renderer.render(scene,camera);
  requestAnimationFrame(loop)}
// start upstairs in your room
hero.position.set(H2.cx-1.2,0,H2.cz+0.4);hero.rotation.y=0;setWorld('h2');camera.position.copy(hero.position).add(camOff());
blades.forEach((b,i)=>{_e.set(0,b.ry,0);_q.setFromEuler(_e);blades.im.setMatrixAt(i,new THREE.Matrix4().compose(_v.set(b.x,0,b.z),_q,_s.set(1.25,b.h,1.25)))});blades.im.instanceMatrix.needsUpdate=true;
loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
