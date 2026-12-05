// =====================================================================
//  "Anime" style (Genshin-like): two-tone cel shading with soft edges and
//  blue-violet shadows, rim light, thin coloured outlines, a painted sky
//  dome with drifting clouds, bright bloom. Builds on the Lush world.
// =====================================================================
const RAMP=(()=>{const d=new Uint8Array(256*4);for(let i=0;i<256;i++){d[i*4]=d[i*4+1]=d[i*4+2]=i;d[i*4+3]=255}const t=new THREE.DataTexture(d,256,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const CEL_U={uShadow:{value:new THREE.Color(0.56,0.58,0.82)},uLight:{value:new THREE.Color(1.06,1.02,0.96)},uEdge:{value:0.62},uRim:{value:new THREE.Color(1.0,0.96,0.86)}};
const CEL_CODE=`vec3 litC=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
 float Lc=dot(litC,vec3(0.299,0.587,0.114))/max(dot(diffuseColor.rgb,vec3(0.299,0.587,0.114)),0.002);
 float band=smoothstep(uEdge-0.05,uEdge+0.05,Lc);float hi=smoothstep(1.25,1.45,Lc);
 vec3 celC=diffuseColor.rgb*mix(uShadow,uLight,band)*(1.0+0.06*hi);
 vec3 vdir=normalize(vViewPosition);float rim=pow(1.0-clamp(dot(normal,vdir),0.0,1.0),4.0);
 celC+=uRim*rim*(0.04+0.14*band)*diffuseColor.rgb*1.4;
 vec3 outgoingLight=celC+totalEmissiveRadiance;`;
const CEL_CACHE=new Map();
function toCel(src,o){const kind=o&&o.isInstancedMesh?(o.instanceColor?'IC':'I'):'M';let byK=CEL_CACHE.get(src);if(!byK){byK={};CEL_CACHE.set(src,byK)}if(byK[kind])return byK[kind];
  const c=new THREE.MeshToonMaterial({color:src.color.clone(),map:src.map||null,emissive:src.emissive?src.emissive.clone():new THREE.Color(0),emissiveIntensity:src.emissiveIntensity??1,
    transparent:src.transparent,opacity:src.opacity,side:src.side,vertexColors:src.vertexColors,depthWrite:src.depthWrite,alphaTest:src.alphaTest,gradientMap:RAMP});
  c.userData.cel=true;c.userData.fromStd=src;
  const prev=(src.onBeforeCompile&&src.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile)?src.onBeforeCompile:null;
  c.onBeforeCompile=sh=>{if(prev)prev(sh);Object.assign(sh.uniforms,CEL_U);
    sh.fragmentShader='uniform vec3 uShadow,uLight,uRim;uniform float uEdge;\n'+sh.fragmentShader.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',CEL_CODE)};
  const pk=src.customProgramCacheKey?src.customProgramCacheKey():'';c.customProgramCacheKey=()=>'cel|'+pk+'|'+(prev?prev.toString():'');byK[kind]=c;return c}
function celScene(on){scene.traverse(o=>{if(!o.isMesh||o===skyDome)return;const m=o.material;
  if(on){if(m&&m.isMeshStandardMaterial){o.userData.stdMat=m;o.material=toCel(m,o)}}
  else if(o.userData.stdMat){o.material=o.userData.stdMat;delete o.userData.stdMat}})}
// thinner, cooler outlines
const OL_MATS=new Set();scene.traverse(o=>{if(o.isMesh&&isOutline(o.material))OL_MATS.add(o.material)});
function outlineStyle(on){OL_MATS.forEach(m=>{if(m.uniforms&&m.uniforms.t){if(m.userData.t0==null)m.userData.t0=m.uniforms.t.value;m.uniforms.t.value=on?m.userData.t0*0.62:m.userData.t0}})}
// painted sky dome with drifting clouds
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(170,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{time:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float time;varying vec3 vD;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
  void main(){float y=clamp(vD.y,-0.2,1.);vec3 top=vec3(0.24,0.52,0.92),hor=vec3(0.78,0.9,1.0),warm=vec3(1.0,0.93,0.82);
   vec3 c=mix(hor,top,smoothstep(0.0,0.55,y));c=mix(c,warm,smoothstep(0.25,0.0,y)*0.45);
   vec2 uv=vD.xz/(vD.y+0.35)*1.6+vec2(time*0.012,time*0.004);float cl=fbm(uv);cl=smoothstep(0.52,0.78,cl)*smoothstep(-0.02,0.2,y);
   float sh=smoothstep(0.55,0.85,fbm(uv+vec2(0.06,0.05)));vec3 cc=mix(vec3(1.0),vec3(0.78,0.82,0.95),sh*0.6);
   c=mix(c,cc,cl*0.92);gl_FragColor=vec4(c,1.);}`}));
skyDome.frustumCulled=false;skyDome.renderOrder=-10;skyDome.visible=false;scene.add(skyDome);
// grade: bright, saturated, soft bloom, light painterly haze at the top of the screen
const ANIME_FRAG=`uniform sampler2D tDiffuse,tAO;uniform vec2 res,aoRes;uniform float useAO,time,taps;varying vec2 vUv;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb;
 if(useAO>0.5){float ao=0.0,ws=0.0;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=vec2(float(x),float(y))*1.5/aoRes;ao+=texture2D(tAO,uv+o).r;ws+=1.0;}ao/=ws;c*=mix(1.0,ao,0.45);}
 vec2 px=1.0/res;vec3 bl=vec3(0.);for(int i=0;i<16;i++){if(float(i)>=taps)break;float a=float(i)*6.2832/taps+0.2;vec2 o=vec2(cos(a),sin(a));
  bl+=max(texture2D(tDiffuse,uv+o*px*8.0).rgb-0.8,0.0)+max(texture2D(tDiffuse,uv+o*px*22.0).rgb-0.8,0.0)*0.8;}
 c+=bl/taps*0.55;
 c=c/(1.0+max(c-1.0,0.0)*0.6);float l=lum(c);c=mix(vec3(l),c,1.28);c=pow(max(c,0.0),vec3(0.96));
 c=mix(c,c*vec3(0.9,0.93,1.08),smoothstep(0.35,0.0,l)*0.4);
 c=mix(c,vec3(1.0,0.97,0.9),smoothstep(0.55,1.0,uv.y)*0.10);
 float v=length(uv-0.5);c*=1.0-smoothstep(0.5,0.9,v)*0.22;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;
let animeMat=null,animeScene=null;
function initAnimePost(){animeMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},tAO:{value:null},res:{value:new THREE.Vector2()},aoRes:{value:new THREE.Vector2()},useAO:{value:1},time:{value:0},taps:{value:16}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:ANIME_FRAG,depthTest:false,depthWrite:false});
  animeScene=new THREE.Scene();animeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),animeMat))}
function setAnime(on){if(on===animeOn)return;animeOn=on;if(on&&!animeMat)initAnimePost();
  if(on){celScene(true)}else celScene(false);outlineStyle(on);
  scene.traverse(o=>{if(o.isMesh&&isOutline(o.material))o.visible=on||!lushOn});updateChunks()}
{const _ss=setStyle;setStyle=function(i){const was=animeOn;if(was&&STYLE_LIST[(i+STYLE_LIST.length)%STYLE_LIST.length][0]!=='anime')setAnime(false);_ss(i);setAnime(STYLE_LIST[styleI][0]==='anime')}}
{let ct=0,_cn=0;const _o=onTick;onTick=function(dt,t){_o(dt,t);
  const out=where==='out'||where==='bat';skyDome.visible=animeOn&&out;if(skyDome.visible){skyDome.position.copy(camera.position);skyDome.material.uniforms.time.value=t}
  if(animeOn&&((ct-=dt)<=0||scene.children.length!==_cn)){ct=2;celScene(true);_cn=scene.children.length}if(where==='out')cullChunks();}}
if(STYLE_LIST[styleI][0]==='anime')setAnime(true);
