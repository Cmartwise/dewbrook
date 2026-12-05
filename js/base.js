// Rosnice — shared engine bits (from Little Walker 3D)
if(typeof THREE==='undefined'){document.getElementById('err').style.display='grid';throw new Error('three.js failed to load')}
if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.getElementById('hint').textContent='WASD / arrows to walk · E to interact · Space to jump';

const LOWQ=(()=>{try{const o=JSON.parse(localStorage.getItem('db_opts')||'{}');return o.gfx?o.gfx==='low':matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
const renderer=new THREE.WebGLRenderer({antialias:!LOWQ,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=LOWQ?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0xf6d7a7);
scene.fog=new THREE.Fog(0xf6d7a7,25,60);
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,0.1,200);

scene.add(new THREE.HemisphereLight(0xfff4e0,0x6b8f4e,0.75));
const sun=new THREE.DirectionalLight(0xffe2b0,0.9);
sun.position.set(12,20,8);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:60});
scene.add(sun,sun.target);
scene.children[0].intensity=0.55;sun.intensity=0.7;sun.shadow.bias=-0.0015;sun.shadow.normalBias=0.03;

const gm=new THREE.DataTexture(new Uint8Array([88,88,92,255,150,148,150,255,212,210,208,255,255,255,255,255]),4,1,THREE.RGBAFormat);
gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const nightGlass=[];
const mat=(c)=>new THREE.MeshToonMaterial({color:c,gradientMap:gm});
// cartoon outline: back faces pushed out along normals
const outlineMat=new THREE.ShaderMaterial({side:THREE.BackSide,fog:true,
  uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{t:{value:0.028}}]),
  vertexShader:'#include <fog_pars_vertex>\nuniform float t;void main(){vec4 mvPosition=modelViewMatrix*vec4(position+normal*t,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nvoid main(){gl_FragColor=vec4(.2,.13,.09,1.);\n#include <fog_fragment>\n}'});
const mesh=(g,m,cast=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;return o};
const V=(x,y)=>new THREE.Vector2(x,y);
// smooth lathe shape from a few profile points
const lathe=(pts,seg=28)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(40),seg);
// capsule: rounded stick, pivot at top
const capsule=(r,len)=>{const pts=[];
  for(let i=0;i<=10;i++){const t=-Math.PI/2+i/10*Math.PI/2;pts.push(V(Math.cos(t)*r,Math.sin(t)*r))}
  for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;pts.push(V(Math.cos(t)*r,len+Math.sin(t)*r))}
  const g=new THREE.LatheGeometry(pts,20);g.translate(0,-len,0);return g};

// rolling ground
const rbox=(w,h,d,b=0.08)=>{const sh=new THREE.Shape(),W=w/2-b,H=h/2-b,r=Math.min(W,H)*0.35;
  sh.moveTo(-W+r,-H);sh.lineTo(W-r,-H);sh.quadraticCurveTo(W,-H,W,-H+r);sh.lineTo(W,H-r);sh.quadraticCurveTo(W,H,W-r,H);
  sh.lineTo(-W+r,H);sh.quadraticCurveTo(-W,H,-W,H-r);sh.lineTo(-W,-H+r);sh.quadraticCurveTo(-W,-H,-W+r,-H);
  const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(0.01,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});
  g.center();return g};
const put=(g,m,x,y,z,ry=0,par=scene)=>{const o=mesh(g,m);o.position.set(x,y,z);o.rotation.y=ry;par.add(o);return o};
const label=(txt)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');
  x.fillStyle='rgba(59,42,26,.85)';x.beginPath();x.roundRect?x.roundRect(4,8,248,48,24):x.rect(4,8,248,48);x.fill();
  x.fillStyle='#fff';x.font='600 28px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,33);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.scale.set(1.8,0.45,1);sp.renderOrder=5;return sp};
const hero=new THREE.Group(),rig=new THREE.Group();hero.add(rig);let heroEyes=[];
const red=mat(0x2a7f7a),skin=mat(0xf4cba8),dark=mat(0x2b2b33,0.5),white=mat(0xffffff,0.3),blue=mat(0x2f6fb0,0.7),pink=mat(0xff9a9a,0.6);
const body=mesh(lathe([V(0.001,0),V(0.3,0.04),V(0.44,0.25),V(0.42,0.5),V(0.3,0.72),V(0.001,0.8)]),red);
body.position.y=0.55;
const head=mesh(new THREE.SphereGeometry(0.42,32,24),skin);head.position.y=1.68;head.scale.set(1,0.95,0.97);
const eye=(x)=>{const g=new THREE.Group();
  const w=mesh(new THREE.SphereGeometry(0.085,16,12),white,false);w.scale.set(1,1.25,0.6);
  const p=mesh(new THREE.SphereGeometry(0.05,16,12),dark,false);p.position.set(0,-0.01,0.04);p.scale.set(1,1.2,0.6);
  const h=mesh(new THREE.SphereGeometry(0.016,8,6),white,false);h.position.set(0.018,0.025,0.07);
  g.add(w,p,h);g.position.set(x,1.72,0.37);g.rotation.y=x*1.2;return g};
const cheek=(x)=>{const c=mesh(new THREE.SphereGeometry(0.07,14,10),pink,false);c.scale.set(1,0.6,0.4);c.position.set(x,1.58,0.36);c.rotation.y=x*1.5;return c};
const hat=mesh(new THREE.SphereGeometry(0.44,32,16,0,Math.PI*2,0,Math.PI/2),blue);hat.position.y=1.74;hat.scale.set(1,0.85,1);
const brim=mesh(new THREE.TorusGeometry(0.42,0.06,12,32),blue);brim.rotation.x=Math.PI/2;brim.position.y=1.76;
const pom=mesh(new THREE.SphereGeometry(0.1,16,12),white);pom.position.y=2.15;
const limb=(r,len,m,hand)=>{const g=new THREE.Group();g.add(mesh(capsule(r,len),m));
  const e=mesh(new THREE.SphereGeometry(hand?r*1.5:r*1.3,16,12),hand?skin:dark);
  e.position.set(0,-len-r*0.6,hand?0:0.06);if(!hand)e.scale.set(1,0.7,1.5);g.add(e);return g};
const legL=limb(0.1,0.32,dark,false),legR=limb(0.1,0.32,dark,false);
legL.position.set(-0.17,0.62,0);legR.position.set(0.17,0.62,0);
const armL=limb(0.085,0.36,red,true),armR=limb(0.085,0.36,red,true);
armL.position.set(-0.4,1.12,0);armR.position.set(0.4,1.12,0);armL.rotation.z=-0.25;armR.rotation.z=0.25;
rig.add(body,head,eye(-0.14),eye(0.14),cheek(-0.25),cheek(0.25),legL,legR,armL,armR);
// ---- shared face/hair helpers ----
const blob=(m,rx,ry,rz,x,y,z,par,cast=true)=>{const o=mesh(new THREE.SphereGeometry(1,18,14),m,cast);o.scale.set(rx,ry,rz);o.position.set(x,y,z);par.add(o);return o};
const smile=(par,y,z,col,w=0.09)=>{const m=mesh(new THREE.TorusGeometry(w,0.016,8,20,Math.PI),mat(col),false);m.rotation.z=Math.PI;m.position.set(0,y,z);par.add(m);return m};
const glasses=(par,y,z,col,cat)=>{const gm2=mat(col),g=new THREE.Group();
  [-1,1].forEach(sd=>{const r=mesh(new THREE.TorusGeometry(cat?0.125:0.11,cat?0.024:0.012,10,28),gm2,false);r.position.x=sd*0.15;if(cat)r.scale.set(1.12,0.85,1);g.add(r);
    if(cat){const tip=mesh(new THREE.ConeGeometry(0.03,0.09,8),gm2,false);tip.position.set(sd*0.285,0.07,0);tip.rotation.z=-sd*0.9;g.add(tip)}
    const arm=mesh(new THREE.BoxGeometry(0.015,0.015,0.36),gm2,false);arm.position.set(sd*(cat?0.29:0.265),0.02,-0.18);g.add(arm)});
  const br=mesh(new THREE.TorusGeometry(0.04,cat?0.018:0.01,6,12,Math.PI),gm2,false);g.add(br);
  g.position.set(0,y,z);par.add(g);return g};
// ---- Ika: curly dark hair, round metal glasses, grin ----
{const hair=mat(0x3a2418),n=90;
  for(let i=0;i<n;i++){const yy=1-2*(i+0.5)/n,r=Math.sqrt(1-yy*yy),th=i*2.39996;const dx=Math.cos(th)*r,dz=Math.sin(th)*r;
    if(yy<-0.05&&dz>-0.3)continue; if(dz>0.35&&yy<0.55)continue; if(yy<-0.45)continue;
    blob(hair,0.12,0.12,0.12,dx*0.43,1.7+yy*0.41,dz*0.43,rig).scale.setScalar(0.1+((i*7)%5)*0.012)}
  blob(skin,0.07,0.1,0.05,-0.42,1.64,0,rig);blob(skin,0.07,0.1,0.05,0.42,1.64,0,rig);
  glasses(rig,1.72,0.43,0x6b4a33,false);smile(rig,1.56,0.4,0x8a4636,0.1);
  heroEyes=rig.children.filter(c=>c.isGroup&&c.position.y===1.72);heroEyes.forEach(e=>e.scale.setScalar(1.12));}
// ---- keeper outfit: pointed hat, short hooded cloak, satchel, crystal staff ----
const OUTFIT={};
{const navy=mat(0x2c3f7a),navyD=mat(0x22305e),gold=mat(0xe8c15a),wood=mat(0x8a5a32),leather=mat(0x7a4b2a);
  // soft wizard hat sitting on the curls
  const hatG=new THREE.Group();hatG.position.set(0,2.02,-0.02);hatG.rotation.x=-0.12;rig.add(hatG);
  const hb=mesh(new THREE.CylinderGeometry(0.5,0.52,0.05,32),navy);hatG.add(hb);
  const band=mesh(new THREE.CylinderGeometry(0.33,0.34,0.08,28),gold);band.position.y=0.06;hatG.add(band);
  const c1=mesh(new THREE.CylinderGeometry(0.2,0.33,0.32,28),navy);c1.position.y=0.22;hatG.add(c1);
  const c2=mesh(new THREE.CylinderGeometry(0.08,0.2,0.26,20),navy);c2.position.set(0,0.48,-0.03);c2.rotation.x=-0.25;hatG.add(c2);
  const c3=mesh(new THREE.ConeGeometry(0.08,0.24,16),navy);c3.position.set(0,0.67,-0.12);c3.rotation.x=-0.7;hatG.add(c3);
  const star=(()=>{const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?0.035:0.085,a=i/10*Math.PI*2;const x=Math.sin(a)*r,y=Math.cos(a)*r;i?sh.lineTo(x,y):sh.moveTo(x,y)}
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.02,bevelEnabled:false});return mesh(g,gold,false)})();star.position.set(0,0.24,0.27);star.rotation.x=-0.45;hatG.add(star);
  OUTFIT.hat=hatG;OUTFIT.hatBand=band;
  // short cloak hanging behind, with a hood folded at the neck
  const ck=new THREE.LatheGeometry([V(0.3,1.38),V(0.44,1.2),V(0.5,0.9),V(0.56,0.5)].map(v=>V(v.x,v.y)),24,Math.PI-1.35,2.7);
  const cloak=mesh(ck,new THREE.MeshToonMaterial({color:0x2c3f7a,gradientMap:gm,side:THREE.DoubleSide}));rig.add(cloak);
  const hood=blob(navyD,0.3,0.17,0.16,0,1.36,-0.3,rig);
  const trim=mesh(new THREE.TorusGeometry(0.36,0.03,8,28,Math.PI),gold);trim.rotation.set(-Math.PI/2,0,0);trim.position.y=1.37;rig.add(trim);
  const clasp=mesh(new THREE.SphereGeometry(0.06,14,10),gold);clasp.position.set(0,1.3,0.36);rig.add(clasp);
  OUTFIT.cloak=cloak;OUTFIT.clasp=clasp;OUTFIT.trim=trim;
  // satchel across the chest
  const strap=mesh(new THREE.TorusGeometry(0.47,0.025,6,30),leather,false);strap.position.set(0,1.0,0);strap.rotation.set(0,0,0.75);strap.scale.set(1,1,0.86);rig.add(strap);
  const bag=mesh(rbox(0.26,0.22,0.12,0.04),leather);bag.position.set(-0.36,0.68,0.2);bag.rotation.y=-0.6;rig.add(bag);blob(gold,0.025,0.025,0.02,-0.31,0.7,0.28,rig,false);
  // staff held in the right hand
  const st=new THREE.Group();st.position.set(0.06,-0.43,0.12);st.rotation.z=-0.12;st.rotation.x=0.12;armR.add(st);
  const pole=mesh(new THREE.CylinderGeometry(0.03,0.04,1.55,10),wood);pole.position.y=0.2;st.add(pole);
  const head=new THREE.Group();head.position.y=1.1;st.add(head);
  const ring=mesh(new THREE.TorusGeometry(0.13,0.025,8,22),wood);head.add(ring);
  [-1,1].forEach(s=>{const p=mesh(new THREE.CylinderGeometry(0.018,0.025,0.16,6),wood);p.position.set(s*0.1,-0.1,0);p.rotation.z=s*0.5;head.add(p)});
  const socket=mesh(new THREE.OctahedronGeometry(0.07,0),new THREE.MeshToonMaterial({color:0x8a8f9a,gradientMap:gm,transparent:true,opacity:0.55}),false);head.add(socket);
  OUTFIT.staff=st;OUTFIT.staffHead=head;OUTFIT.socket=socket;OUTFIT.gems=[]}
