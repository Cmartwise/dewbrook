// =====================================================================
//  "Lush" look: physically-lit materials, soft sun + sky light, ambient
//  occlusion, filmic grade, blended ground textures and dense nature props.
//  Other art styles keep the original cartoon materials.
// =====================================================================
OPT.gfx=OPT.gfx||(matchMedia('(pointer:coarse)').matches?'low':'high');
const isLush=()=>STYLE_LIST[styleI][0]==='lush'||STYLE_LIST[styleI][0]==='anime';let animeOn=false;
// ---------- material swap ----------
const STD_CACHE=new Map();
function toStd(m,o){const kind=o&&o.isInstancedMesh?(o.instanceColor?'IC':'I'):'M';let byK=STD_CACHE.get(m);if(!byK){byK={};STD_CACHE.set(m,byK)}if(byK[kind])return byK[kind];
  const s=new THREE.MeshStandardMaterial({color:m.color.clone(),map:m.map||null,emissive:m.emissive?m.emissive.clone():new THREE.Color(0),emissiveIntensity:m.emissiveIntensity??1,emissiveMap:m.emissiveMap||null,
    transparent:m.transparent,opacity:m.opacity,side:m.side,vertexColors:m.vertexColors,depthWrite:m.depthWrite,depthTest:m.depthTest,alphaTest:m.alphaTest,roughness:0.86,metalness:0});
  const prev=(m.onBeforeCompile&&m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile)?m.onBeforeCompile:null;
  s.onBeforeCompile=sh=>{if(prev)prev(sh);sh.uniforms.uNoiseT={value:TEX_NOISE};
    sh.vertexShader='varying vec3 vWPd;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWPd=(modelMatrix*vec4(transformed,1.)).xyz;\n#ifdef USE_INSTANCING\nvWPd=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#endif');
    sh.fragmentShader='uniform sampler2D uNoiseT;varying vec3 vWPd;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat dn=texture2D(uNoiseT,vWPd.xz*0.35+vWPd.y*0.21).r*0.6+texture2D(uNoiseT,vWPd.xy*0.9+vWPd.z*0.37).r*0.4;diffuseColor.rgb*=mix(0.9,1.06,dn);')};
  s.customProgramCacheKey=()=>'lushd|'+(prev?prev.toString():'');
  s.userData.fromToon=m;byK[kind]=s;return s}
const isOutline=m=>m&&m.isShaderMaterial&&m.side===THREE.BackSide;
let lushOn=false;const SPECIAL=new Map();
function specialStd(m,kind){const key=kind+'|'+m.uuid;if(SPECIAL.has(key))return SPECIAL.get(key);
  const s=new THREE.MeshStandardMaterial({color:m.color.clone(),roughness:kind==='roof'?0.8:0.92,metalness:0});s.userData.fromToon=m;
  s.onBeforeCompile=sh=>{sh.uniforms.uNoiseT={value:TEX_NOISE};
    sh.vertexShader='varying vec3 vWPd;varying vec3 vWN;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvWPd=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*objectNormal);');
    const roof=`float rw=0.36,rhh=0.2;float row=floor(vWPd.y/rhh);float fy=fract(vWPd.y/rhh);float fx=fract((vWPd.x+row*0.18)/rw);
      float sh2=mix(0.72,1.0,smoothstep(0.0,0.35,fy))*mix(0.8,1.0,smoothstep(0.0,0.07,fx)*smoothstep(1.0,0.93,fx));float vr=texture2D(uNoiseT,vec2(row*0.13,floor((vWPd.x+row*0.18)/rw)*0.21)).r;
      float up=smoothstep(0.25,0.5,abs(vWN.y));diffuseColor.rgb*=mix(1.0,sh2*mix(0.88,1.08,vr),up);`;
    const wall=`float pn=texture2D(uNoiseT,vWPd.xy*0.6+vWPd.z*0.4).r*0.6+texture2D(uNoiseT,vWPd.zy*1.7).r*0.4;diffuseColor.rgb*=mix(0.86,1.05,pn)*(0.8+0.2*smoothstep(0.35,1.3,vWPd.y));`;
    sh.fragmentShader='uniform sampler2D uNoiseT;varying vec3 vWPd;varying vec3 vWN;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='roof'?roof:wall))};
  s.customProgramCacheKey=()=>'lush-'+kind;SPECIAL.set(key,s);return s}
function convertScene(on){scene.traverse(o=>{if(!o.isMesh)return;const m=o.material;
  if(isOutline(m)){o.visible=!on||animeOn||!!o.userData.keepOl;return}
  if(on){if(m&&m.isMeshToonMaterial&&!m.userData.cel){o.userData.toonMat=m;o.material=(o.userData.roof||o.userData.wall)?specialStd(m,o.userData.roof?'roof':'wall'):toStd(m,o)}}
  else if(o.userData.toonMat){o.material=o.userData.toonMat;delete o.userData.toonMat}})}
{const _uc=updateChunks;updateChunks=function(){_uc();if(lushOn&&!animeOn)CHUNKS.forEach(c=>{if(c.om)c.om.visible=false})}}
// ---------- lights ----------
const hemi=scene.children.find(o=>o.isHemisphereLight);const L0={hemi:hemi.intensity,hc:hemi.color.getHex(),hg:hemi.groundColor.getHex(),sun:sun.intensity,sc:sun.color.getHex()};
function setLights(on){if(on){hemi.intensity=0.5;hemi.color.set(0xc4d8ff);hemi.groundColor.set(0x4a4a30);sun.intensity=1.0;sun.color.set(0xffe2b8)}
  else{hemi.intensity=L0.hemi;hemi.color.set(L0.hc);hemi.groundColor.set(L0.hg);sun.intensity=L0.sun;sun.color.set(L0.sc)}}
function applyQuality(){const q=OPT.gfx,sz=q==='high'?4096:q==='medium'?2048:1024;
  if(sun.shadow.mapSize.x!==sz){sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  const span=q==='high'?30:25;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});sun.shadow.camera.updateProjectionMatrix();
  renderer.setPixelRatio(q==='low'?1:Math.min(devicePixelRatio,2));if(typeof resizePost==='function')resizePost();lushResize();PROPS.forEach(p=>p.dens=q)}
// ---------- procedural ground textures ----------
function canvasTex(n,draw,rep=true){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');draw(x,n);const t=new THREE.CanvasTexture(c);
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=renderer.capabilities.getMaxAnisotropy?Math.min(8,renderer.capabilities.getMaxAnisotropy()):4;return t}
function wrapDraw(x,n,fn){for(const dx of[-n,0,n])for(const dy of[-n,0,n]){x.save();x.translate(dx,dy);fn();x.restore()}}
let gseed=99;const grn=()=>(gseed=(gseed*16807)%2147483647)/2147483647;
const TEX_GRASS=canvasTex(512,(x,n)=>{x.fillStyle='#5e9a40';x.fillRect(0,0,n,n);
  for(let i=0;i<90;i++){const px=grn()*n,py=grn()*n,r=20+grn()*60,c=grn()<0.5?'rgba(72,120,48,.22)':'rgba(128,170,72,.18)';wrapDraw(x,n,()=>{x.fillStyle=c;x.beginPath();x.arc(px,py,r,0,7);x.fill()})}
  for(let i=0;i<5200;i++){const px=grn()*n,py=grn()*n,l=4+grn()*9,a=-Math.PI/2+(grn()-0.5)*0.9,g=90+grn()*90|0,c=`rgba(${g*0.55|0},${g},${g*0.38|0},${0.35+grn()*0.4})`;
    wrapDraw(x,n,()=>{x.strokeStyle=c;x.lineWidth=1+grn()*1.2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()})}});
const TEX_DIRT=canvasTex(512,(x,n)=>{x.fillStyle='#b8946a';x.fillRect(0,0,n,n);
  for(let i=0;i<70;i++){const px=grn()*n,py=grn()*n,r=15+grn()*50,c=grn()<0.5?'rgba(150,112,72,.25)':'rgba(214,186,140,.22)';wrapDraw(x,n,()=>{x.fillStyle=c;x.beginPath();x.arc(px,py,r,0,7);x.fill()})}
  for(let i=0;i<900;i++){const px=grn()*n,py=grn()*n,r=1+grn()*3.5,g=120+grn()*80|0;wrapDraw(x,n,()=>{x.fillStyle=`rgba(${g},${g*0.85|0},${g*0.7|0},.8)`;x.beginPath();x.ellipse(px,py,r,r*0.75,grn()*3,0,7);x.fill();
    x.fillStyle='rgba(255,245,220,.35)';x.beginPath();x.arc(px-r*0.3,py-r*0.3,r*0.4,0,7);x.fill()})}});
const TEX_STONE=canvasTex(512,(x,n)=>{x.fillStyle='#5d6672';x.fillRect(0,0,n,n);const rows=9,h=n/rows;
  for(let r=0;r<rows;r++){let px=(r%2)*h*0.5;while(px<n){const w=h*(0.8+grn()*0.7),g=128+grn()*45|0,b=Math.min(255,g+12+grn()*10|0);const X=px,Y=r*h;
    wrapDraw(x,n,()=>{x.fillStyle=`rgb(${g-6},${g},${b})`;x.beginPath();x.roundRect?x.roundRect(X+2,Y+2,w-4,h-4,8):x.rect(X+2,Y+2,w-4,h-4);x.fill();x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X+5,Y+4,w-12,3)});px+=w}}});
const TEX_NOISE=canvasTex(256,(x,n)=>{const d=x.createImageData(n,n);let s=5;for(let i=0;i<n*n;i++){s=(s*16807)%2147483647;const v=s%256;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);x.filter='blur(6px)';x.drawImage(x.canvas,0,0)});
// splat map over the whole valley: R = dirt/sand, G = forest floor / tall grass, B = cobbles
const SPL={x0:-100,z0:-410,w:500,h:470,ppu:3};
const TEX_SPLAT=(()=>{const W=SPL.w*SPL.ppu,H=SPL.h*SPL.ppu,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);
  const P=(wx,wz)=>[(wx-SPL.x0)*SPL.ppu,(wz-SPL.z0)*SPL.ppu],ts=T*SPL.ppu;let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  MAPS.forEach(m=>{const stony=m.id==='crag';for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){const ch=m.rows[ty][tx];let col=null;
    if(ch==='P')col=stony?'#2a10ff':'#ff1000';else if(ch==='W')col='#c03000';else if(ch==='G')col='#00a000';else if(ch==='T'||ch==='C')col='#10b000';else if(ch==='R'||ch==='K')col='#3030c0';else if(ch==='f')col='#006000';
    if(!col)continue;const[px,pz]=P(m.x0+tx*T,m.z0+ty*T);x.fillStyle=col;x.fillRect(px,pz,ts+1,ts+1);
    if(ch==='P'||ch==='W')for(let k=0;k<9;k++){x.beginPath();x.arc(px+r()*ts,pz+(r()<0.5?0:ts),ts*(0.15+r()*0.25),0,7);x.fill();x.beginPath();x.arc(px+(r()<0.5?0:ts),pz+r()*ts,ts*(0.15+r()*0.25),0,7);x.fill()}}});
  const c2=document.createElement('canvas');c2.width=W;c2.height=H;const y=c2.getContext('2d');y.filter='blur(5px)';y.drawImage(c,0,0);
  const t=new THREE.CanvasTexture(c2);t.flipY=false;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t})();
const groundStd=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,metalness:0});
groundStd.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uSplat:{value:TEX_SPLAT},uGrass:{value:TEX_GRASS},uDirt:{value:TEX_DIRT},uStone:{value:TEX_STONE},uNoise:{value:TEX_NOISE},
    uB:{value:new THREE.Vector4(SPL.x0,SPL.z0,SPL.w,SPL.h)}});
  sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
  sh.fragmentShader='uniform sampler2D uSplat,uGrass,uDirt,uStone,uNoise;uniform vec4 uB;varying vec3 vWP;\n'+sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );',`
    vec2 suv=(vWP.xz-uB.xy)/uB.zw;vec3 sp=(suv.x>0.&&suv.x<1.&&suv.y>0.&&suv.y<1.)?texture2D(uSplat,suv).rgb:vec3(0.);
    float nz=texture2D(uNoise,vWP.xz*0.012).r,nz2=texture2D(uNoise,vWP.xz*0.05+0.3).r;
    vec3 g=texture2D(uGrass,vWP.xz*0.22).rgb;g*=mix(vec3(0.86,0.92,0.78),vec3(1.12,1.08,0.86),nz);g=mix(g,g*vec3(0.72,0.84,0.66),sp.g);
    vec3 d=texture2D(uDirt,vWP.xz*0.28).rgb*mix(0.9,1.08,nz2);vec3 s=texture2D(uStone,vWP.xz*0.36).rgb;
    float dm=smoothstep(0.25,0.62,sp.r+(nz2-0.5)*0.35),sm=smoothstep(0.3,0.6,sp.b+(nz2-0.5)*0.3);
    vec3 col=mix(g,d,dm);col=mix(col,s,sm);col=mix(col,col*0.86,smoothstep(0.55,0.95,sp.r)*(1.-sm)*0.4);
    vec4 diffuseColor=vec4(col,1.);`)};
let groundMesh=null,groundMesh2=null;const pathMeshes=[];
scene.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const p=o.geometry.parameters;
  if(o.geometry.type==='PlaneGeometry'&&p.width===520&&p.height===420)groundMesh=o;
  else if(o.userData.ground2)groundMesh2=o;
  else if(o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.y-0.025)<0.001&&o.material&&o.material.color&&o.material.color.getHex()===0xd9b878)pathMeshes.push(o)});
// ---------- irregular rocks (all styles) ----------
function roughen(geo,amt){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;const k=1+((h-Math.floor(h))-0.5)*amt;p.setXYZ(i,x*k,y*k*0.92,z*k)}p.needsUpdate=true;geo.computeVertexNormals()}
if(IG.rock)roughen(IG.rock.geo,0.35);if(IG.boulder)roughen(IG.boulder.geo,0.3);
// ---------- nature props (lush only) ----------
const PROPS=[];
function bladeGeo(n,h){const pos=[],col=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*0.5,r=0.05+Math.random()*0.08,hh=h*(0.7+Math.random()*0.5),lean=0.12+Math.random()*0.15;
    const cx=Math.cos(a)*r,cz=Math.sin(a)*r,px=-Math.sin(a)*0.025,pz=Math.cos(a)*0.025,tx=cx+Math.cos(a)*lean,tz=cz+Math.sin(a)*lean;
    pos.push(cx-px,0,cz-pz, cx+px,0,cz+pz, tx,hh,tz);col.push(0.22,0.38,0.14, 0.22,0.38,0.14, 0.62,0.82,0.38)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function fernGeo(){const parts=[];for(let i=0;i<7;i++){const g=new THREE.SphereGeometry(0.5,6,4);g.scale(0.09,0.02,0.42);g.translate(0,0.03,0.38);g.rotateX(-0.55);g.rotateY(i/7*Math.PI*2);parts.push(g)}return mergeGeos(parts)}
function mergeGeos(list){let n=0;list.forEach(g=>{g=g.index?g.toNonIndexed():g;n+=g.attributes.position.count});const pos=new Float32Array(n*3),nor=new Float32Array(n*3);let o=0;
  list.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));return g}
function propMat(c,opts={}){const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.9,metalness:0},opts));return m}
const solidOut=solids.filter(s=>s.room==='out');
const freeAt=(x,z)=>!solidOut.some(s=>x>s.x0-0.2&&x<s.x1+0.2&&z>s.z0-0.2&&z<s.z1+0.2)&&!circs.some(c=>c.room==='out'&&Math.hypot(c.x-x,c.z-z)<c.r+0.15);
function buildProps(){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const grassG=bladeGeo(6,0.42),grassM=propMat(0xffffff,{vertexColors:true,side:THREE.DoubleSide});windify(grassM,0,2.6,0.07);
  const fernM=propMat(0x4f8a3a,{side:THREE.DoubleSide});windify(fernM,0,2,0.04);const fernG=fernGeo();
  const pebG=new THREE.DodecahedronGeometry(1,0);roughen(pebG,0.4);const pebM=propMat(0xffffff);
  const stemG=new THREE.CylinderGeometry(0.035,0.045,0.18,6).translate(0,0.09,0),capG=new THREE.SphereGeometry(0.11,10,6,0,Math.PI*2,0,Math.PI/2).translate(0,0.17,0);
  const stemM=propMat(0xf0e6d2),capM=propMat(0xffffff);
  const leafG=new THREE.IcosahedronGeometry(1,2);roughen(leafG,0.12);const leafM=propMat(0xffffff);windify(leafM,-1,0.5,0.06);
  MAPS.forEach(m=>{const L={grass:[],fern:[],peb:[],mush:[]};
    for(let ty=0;ty<m.h;ty++)for(let tx=0;tx<m.w;tx++){const ch=m.rows[ty][tx],x0=m.x0+tx*T,z0=m.z0+ty*T;
      const nearT=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const q=m.rows[ty+b]&&m.rows[ty+b][tx+a];return q==='T'});
      if(ch==='.'||ch==='f'){for(let k=0;k<4;k++){const x=x0+r()*T,z=z0+r()*T;if(freeAt(x,z))L.grass.push([x,z,0.7+r()*0.6,r()*6])}
        if(nearT&&r()<0.75){const x=x0+r()*T,z=z0+r()*T;if(freeAt(x,z))L.fern.push([x,z,0.8+r()*0.6,r()*6])}
        if(m.id==='forest'&&r()<0.12){const x=x0+r()*T,z=z0+r()*T;if(freeAt(x,z))L.mush.push([x,z,0.7+r()*0.7,r()*6])}}
      if((ch==='.'||ch==='P')&&r()<0.3){const x=x0+r()*T,z=z0+r()*T;if(freeAt(x,z))L.peb.push([x,z,0.05+r()*0.07,r()*6])}}
    const mk=(geo,mt,list,sy,yo,cast,colF)=>{if(!list.length)return null;const im=new THREE.InstancedMesh(geo,mt,list.length);im.castShadow=cast;im.receiveShadow=true;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Vv=new THREE.Vector3(),Sv=new THREE.Vector3();
      list.forEach((p,i)=>{E.set(0,p[3],0);Q.setFromEuler(E);M.compose(Vv.set(p[0],yo,p[1]),Q,Sv.set(p[2],p[2]*sy,p[2]));im.setMatrixAt(i,M);if(colF)im.setColorAt(i,colF(i))});if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);im.visible=false;return im};
    const PC=[0x9a9488,0x8a7d6b,0xa8a29a,0x7d7468],MC2=[0xc0392b,0xb5651d,0xd9a441,0xc0392b];
    const set={map:m,cx:m.x0+m.w*T/2,cz:m.z0+m.h*T/2,r:Math.hypot(m.w,m.h)*T/2+30,ims:[
      [mk(grassG,grassM,L.grass,1,0,false),'grass'],[mk(fernG,fernM,L.fern,1,0,false),'fern'],
      [mk(pebG,pebM,L.peb,0.6,0.02,false,i=>new THREE.Color(PC[i%4])),'peb'],[mk(stemG,stemM,L.mush,1,0,false),'mush'],[mk(capG,capM,L.mush,1,0,false,i=>new THREE.Color(MC2[i%4])),'mush']]};
    PROPS.push(set)});
  // fuller tree crowns: small leaf clusters around each existing crown
  if(IG.crown&&IG.crown.m.length){const list=[],cols=[];const LC=[0x4d8f42,0x5fa04a,0x3f7a3a,0x58994a];
    IG.crown.m.forEach((M,i)=>{const e=M.elements,sx=Math.hypot(e[0],e[1],e[2]);if(sx<0.6)return;const x=e[12],y=e[13],z=e[14];
      for(let k=0;k<3;k++){const a=r()*Math.PI*2,el=(r()-0.3)*1.2;list.push([x+Math.cos(a)*sx*0.8,y+Math.sin(el)*sx*0.7,z+Math.sin(a)*sx*0.8,sx*(0.3+r()*0.16)]);cols.push(LC[(r()*4)|0])}});
    const byC={};list.forEach((p,i)=>{const key=Math.floor(p[0]/48)+','+Math.floor(p[2]/48);(byC[key]=byC[key]||[]).push(i)});
    for(const key in byC){const idx=byC[key],im=new THREE.InstancedMesh(leafG,leafM,idx.length);im.castShadow=true;im.receiveShadow=true;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Vv=new THREE.Vector3(),Sv=new THREE.Vector3();let cx=0,cz=0;
      idx.forEach((i,j)=>{const p=list[i];M.compose(Vv.set(p[0],p[1],p[2]),Q,Sv.set(p[3],p[3]*0.85,p[3]));im.setMatrixAt(j,M);im.setColorAt(j,new THREE.Color(cols[i]));cx+=p[0];cz+=p[2]});im.instanceColor.needsUpdate=true;
      scene.add(im);im.visible=false;PROPS.push({cx:cx/idx.length,cz:cz/idx.length,r:40,ims:[[im,'leaf']]})}}}
let propsBuilt=false,propT=0;
function updateProps(dt){if((propT-=dt)>0)return;propT=0.3;const on=lushOn&&where==='out'&&OPT.gfx!=='low',hx=hero.position.x,hz=hero.position.z;
  PROPS.forEach(p=>{const near=on&&Math.hypot(p.cx-hx,p.cz-hz)<p.r+50;p.ims.forEach(([im,k])=>{if(!im)return;im.visible=near&&(OPT.gfx==='high'||k==='leaf'||k==='peb'||k==='fern')})})}
// ---------- post: ambient occlusion + filmic grade ----------
let depthRT=null,aoRT=null,aoMat=null,lushMat=null,lushScene=null;const depthOnly=new THREE.MeshBasicMaterial({colorWrite:false});
const AO_FRAG=`uniform sampler2D tDepth;uniform vec2 res;uniform float near,far,p11;varying vec2 vUv;
float lin(float d){return near*far/(far-d*(far-near));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){float d=texture2D(tDepth,vUv).r;if(d>=0.9999){gl_FragColor=vec4(1.);return;}float z=lin(d);
 float R=0.8,rpx=R*p11*res.y*0.5/z;rpx=clamp(rpx,2.0,60.0);float occ=0.0,wsum=0.0,rot=hash(vUv*res)*6.283;
 for(int i=0;i<6;i++){float a=rot+float(i)*0.5236;vec2 dir=vec2(cos(a),sin(a));
  for(int j=1;j<=2;j++){vec2 o=dir*rpx*float(j)*0.5/res;float z1=lin(texture2D(tDepth,vUv+o).r),z2=lin(texture2D(tDepth,vUv-o).r);
   float zp=2.0/(1.0/z1+1.0/z2);float dz=z-zp;float rw=1.0-smoothstep(R*1.2,R*3.0,z-min(z1,z2));occ+=clamp(dz/(R*0.4),0.0,1.0)*rw;wsum+=1.0;}}
 float ao=1.0-occ/wsum;gl_FragColor=vec4(vec3(ao),1.);}`;
const LUSH_FRAG=`uniform sampler2D tDiffuse,tAO;uniform vec2 res,aoRes;uniform float useAO,exposure,time;varying vec2 vUv;
vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb;
 if(useAO>0.5){float ao=0.0,ws=0.0;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 o=vec2(float(x),float(y))*1.5/aoRes;float w=1.0/(1.0+float(x*x+y*y));ao+=texture2D(tAO,uv+o).r*w;ws+=w;}ao/=ws;
  c*=mix(1.0,ao,0.9);}
 vec2 px=1.0/res;vec3 bl=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*0.5236+0.26;vec2 o=vec2(cos(a),sin(a));
  bl+=max(texture2D(tDiffuse,uv+o*px*7.0).rgb-0.9,0.0)+max(texture2D(tDiffuse,uv+o*px*18.0).rgb-0.9,0.0)*0.7;}
 c+=bl/12.0*0.4;
 c=aces(c*exposure);float l=lum(c);c=mix(vec3(l),c,1.22);
 c=mix(c,c*vec3(0.86,0.93,1.06),smoothstep(0.45,0.0,l)*0.35);c=mix(c,c*vec3(1.05,1.01,0.93),smoothstep(0.45,1.0,l)*0.3);
 float v=length(uv-0.5);c*=1.0-smoothstep(0.42,0.85,v)*0.35;
 c+=(fract(sin(dot(uv*res+time,vec2(12.9898,78.233)))*43758.5453)-0.5)*0.012;
 gl_FragColor=vec4(c,1.);}`;
function lushResize(){renderer.getDrawingBufferSize(_sz);const w=Math.max(1,_sz.x),h=Math.max(1,_sz.y),hw=Math.max(1,w>>1),hh=Math.max(1,h>>1);
  if(depthRT)depthRT.dispose();if(aoRT)aoRT.dispose();depthRT=new THREE.WebGLRenderTarget(hw,hh);depthRT.depthTexture=new THREE.DepthTexture(hw,hh);depthRT.depthTexture.type=THREE.UnsignedIntType;
  aoRT=new THREE.WebGLRenderTarget(hw,hh,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  if(aoMat){aoMat.uniforms.res.value.set(hw,hh)}if(lushMat){lushMat.uniforms.res.value.set(w,h);lushMat.uniforms.aoRes.value.set(hw,hh)}}
function initLushPost(){const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}';
  aoMat=new THREE.ShaderMaterial({uniforms:{tDepth:{value:null},res:{value:new THREE.Vector2()},near:{value:0.1},far:{value:200},p11:{value:1}},vertexShader:vs,fragmentShader:AO_FRAG,depthTest:false,depthWrite:false});
  lushMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},tAO:{value:null},res:{value:new THREE.Vector2()},aoRes:{value:new THREE.Vector2()},useAO:{value:1},exposure:{value:0.95},time:{value:0}},vertexShader:vs,fragmentShader:LUSH_FRAG,depthTest:false,depthWrite:false});
  lushScene={ao:new THREE.Scene(),out:new THREE.Scene()};lushScene.ao.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),aoMat));lushScene.out.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),lushMat));lushResize()}
{const _rf=renderFrame;renderFrame=function(){if(!isLush())return _rf();if(!postMat)initPost();if(!lushMat)initLushPost();
  const useAO=OPT.gfx==='high';
  renderer.setRenderTarget(postRT);renderer.render(scene,camera);
  if(useAO){const bg=scene.background;scene.overrideMaterial=depthOnly;renderer.setRenderTarget(depthRT);renderer.render(scene,camera);scene.overrideMaterial=null;
    aoMat.uniforms.tDepth.value=depthRT.depthTexture;aoMat.uniforms.near.value=camera.near;aoMat.uniforms.far.value=camera.far;aoMat.uniforms.p11.value=camera.projectionMatrix.elements[5];
    renderer.setRenderTarget(aoRT);renderer.render(lushScene.ao,postCam)}
  const PM=(animeOn&&typeof animeMat!=='undefined'&&animeMat)?animeMat:lushMat;if(PM!==lushMat){PM.uniforms.tDiffuse.value=postRT.texture;PM.uniforms.tAO.value=aoRT.texture;PM.uniforms.useAO.value=useAO?1:0;PM.uniforms.taps.value=OPT.gfx==='low'?6:OPT.gfx==='medium'?10:16;PM.uniforms.time.value=performance.now()/1000%100;PM.uniforms.res.value.copy(lushMat.uniforms.res.value);PM.uniforms.aoRes.value.copy(lushMat.uniforms.aoRes.value);renderer.setRenderTarget(null);renderer.render(animeScene,postCam);return}
  lushMat.uniforms.tDiffuse.value=postRT.texture;lushMat.uniforms.tAO.value=aoRT.texture;lushMat.uniforms.useAO.value=useAO?1:0;lushMat.uniforms.time.value=performance.now()/1000%100;
  renderer.setRenderTarget(null);renderer.render(lushScene.out,postCam)}}
// ---------- lumpy foliage (swapped in for crowns and bushes) ----------
const LUMPY=(()=>{const lo=OPT.gfx==='low',g=new THREE.SphereGeometry(1,lo?14:20,lo?10:14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const d=1+0.11*Math.sin(5*x+1)*Math.sin(5*y+2)*Math.sin(5*z+3)+0.07*Math.sin(11*x+y*7)*Math.sin(9*z+2)+0.05*Math.sin(17*y+3*x)*Math.cos(15*z);p.setXYZ(i,x*d,y*d,z*d)}g.computeVertexNormals();return g})();
CHUNKS.forEach(c=>{if(IG.crown&&c.im.geometry===IG.crown.geo&&(c.im.material===IG.crown.matl||c.im.material===IG.bush.matl))c.foliage=true});
function swapFoliage(on){CHUNKS.forEach(c=>{if(!c.foliage)return;c.im.geometry=on?LUMPY:IG.crown.geo;if(c.om)c.om.geometry=c.im.geometry})}
// ---------- switching ----------
function setLush(on){if(on===lushOn)return;lushOn=on;if(on&&!propsBuilt){buildProps();propsBuilt=true}
  convertScene(on);setLights(on);swapFoliage(on);[groundMesh,groundMesh2].forEach(gm2=>{if(!gm2)return;if(on){gm2.userData.toonMat=gm2.userData.toonMat||gm2.material;gm2.material=groundStd}else if(gm2.userData.toonMat)gm2.material=gm2.userData.toonMat})
  pathMeshes.forEach(p=>p.visible=!on);CHUNKS.forEach(c=>{if(c.om&&on&&!animeOn)c.om.visible=false});updateChunks();propT=0}
{const _ss=setStyle;setStyle=function(i){_ss(i);setLush(isLush())}}
{let convT=0,_cn=0,lastQ=OPT.gfx;const _o=onTick;onTick=function(dt,t){_o(dt,t);if(OPT.gfx!==lastQ){lastQ=OPT.gfx;applyQuality()}
  if(lushOn&&((convT-=dt)<=0||scene.children.length!==_cn)){convT=2;convertScene(true);_cn=scene.children.length}updateProps(dt)}}
// graphics quality in Options
{const _oh=optionsHTML;optionsHTML=function(){return _oh().replace('<div class="orow"><b>Art style</b>',`<div class="orow"><b>Graphics</b><div class="seg">${[['low','Low'],['medium','Medium'],['high','High']].map(([v,l])=>`<button class="mi sg${OPT.gfx===v?' on':''}" data-k="gfx" data-v="${v}">${l}</button>`).join('')}</div><small>High adds soft shadows in corners and dense grass. Use Low on slower computers and phones.</small></div><div class="orow"><b>Art style</b>`)}}
applyQuality();setLush(isLush());
