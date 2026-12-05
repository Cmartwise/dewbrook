// =====================================================================
//  Art styles — a post-processing pass over the finished frame.
//  game.js calls renderFrame() instead of renderer.render().
//  Button top-right (or key V) cycles the styles; the choice is remembered.
// =====================================================================
const STYLE_LIST=[['lush','Lush'],['anime','Anime'],['painted','Painted'],['cartoon','Cartoon'],['pixel','Pixel'],['ps1','Retro PS1'],['diorama','Diorama'],['storybook','Storybook']];
let styleI=0,postRT=null,lowRT=null,postScene=null,postCam=null,postMat=null;const _sz=new THREE.Vector2();
try{const s=localStorage.getItem('db_style');const i=STYLE_LIST.findIndex(x=>x[0]===s);if(i>=0)styleI=i;if(!localStorage.getItem('db_anime_mig')){styleI=1;localStorage.setItem('db_lush_mig','1');localStorage.setItem('db_anime_mig','1');localStorage.setItem('db_style','anime')}}catch(e){}

const POST_FRAG=`
uniform sampler2D tDiffuse;uniform vec2 res;uniform vec2 lowRes;uniform int mode;uniform float time;varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}
float bayer2(vec2 p){p=mod(floor(p),2.0);float i=p.x+2.0*p.y;return i<0.5?0.0:i<1.5?0.5:i<2.5?0.75:0.25;}
float bayer4(vec2 p){return bayer2(p)*0.25+bayer2(floor(p/2.0))*1.0*0.75+0.0;}
vec3 sat(vec3 c,float s){return mix(vec3(lum(c)),c,s);}
float vig(vec2 uv,float k){vec2 d=uv-0.5;return 1.0-dot(d,d)*k;}
void main(){vec2 uv=vUv;vec3 c=texture2D(tDiffuse,uv).rgb;
 if(mode==1){                                    // PIXEL
   vec2 lp=floor(uv*lowRes);float d=bayer2(lp)-0.4;
   c=floor(c*6.0+d*0.35+0.5)/6.0;c=sat(c,1.15);c*=vig(uv,0.35);
 }else if(mode==2){                              // RETRO PS1
   vec2 lp=floor(uv*lowRes);float d=bayer4(lp)-0.5;
   c=floor(c*14.0+d+0.5)/14.0;c=sat(c,0.85);c=mix(c,c*vec3(0.95,1.0,1.04),0.6);
   c=(c-0.5)*1.12+0.5;c*=0.94+0.06*step(0.5,mod(gl_FragCoord.y,3.0));c*=vig(uv,0.9);
 }else if(mode==3){                              // DIORAMA (tilt-shift)
   float k=smoothstep(0.1,0.45,abs(uv.y-0.5));vec2 px=1.0/res;vec3 acc=vec3(0.0);
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){acc+=texture2D(tDiffuse,uv+vec2(float(i),float(j))*px*k*3.5).rgb;}
   c=mix(c,acc/25.0,k);c=sat(c,1.4);c=(c-0.5)*1.1+0.52;c*=vig(uv,0.8);
 }else if(mode==4){                              // STORYBOOK (watercolour)
   vec2 px=1.6/res;
   vec3 b=(texture2D(tDiffuse,uv+vec2(px.x,0.0)).rgb+texture2D(tDiffuse,uv-vec2(px.x,0.0)).rgb+texture2D(tDiffuse,uv+vec2(0.0,px.y)).rgb+texture2D(tDiffuse,uv-vec2(0.0,px.y)).rgb)*0.25;
   float tl=lum(texture2D(tDiffuse,uv+vec2(-px.x,px.y)).rgb),tr=lum(texture2D(tDiffuse,uv+vec2(px.x,px.y)).rgb),bl=lum(texture2D(tDiffuse,uv+vec2(-px.x,-px.y)).rgb),br=lum(texture2D(tDiffuse,uv+vec2(px.x,-px.y)).rgb);
   float e=length(vec2(tr+br-tl-bl,tl+tr-bl-br));
   c=mix(c,b,0.55);c=mix(c,floor(c*7.0+0.5)/7.0,0.35);
   float bl2=vnoise(uv*res/90.0)*0.6+vnoise(uv*res/28.0)*0.4;c*=0.9+0.16*bl2;
   c=sat(c,0.82);c=mix(c,vec3(0.98,0.94,0.85),0.14);
   c*=1.0-smoothstep(0.12,0.45,e)*0.5;
   float g=hash(floor(uv*res*0.7));c*=0.95+0.05*g;c*=vig(uv,0.55);
 }
 else if(mode==5){                              // PAINTED: soft glow, gentle grade, vignette
   vec2 px=1.0/res;vec3 bl=vec3(0.0);
   for(int i=0;i<12;i++){float a=float(i)*0.5236+0.26;vec2 o=vec2(cos(a),sin(a));
     bl+=max(texture2D(tDiffuse,uv+o*px*6.0).rgb-0.86,0.0)+max(texture2D(tDiffuse,uv+o*px*15.0).rgb-0.86,0.0)*0.6;}
   c+=bl/12.0*0.9;float l=lum(c);c=mix(vec3(l),c,1.06);
   c=c*vec3(1.02,1.0,0.97);c=mix(c,c*vec3(0.9,0.94,1.05),smoothstep(0.5,0.0,l)*0.3);
   c=(c-0.5)*1.04+0.49;c*=vig(uv,0.4);
 }
 gl_FragColor=vec4(c,1.0);}`;

function initPost(){postScene=new THREE.Scene();postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  postMat=new THREE.ShaderMaterial({uniforms:{tDiffuse:{value:null},res:{value:new THREE.Vector2(1,1)},lowRes:{value:new THREE.Vector2(1,1)},mode:{value:0},time:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:POST_FRAG,depthTest:false,depthWrite:false});
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),postMat));resizePost()}
function resizePost(){if(!postMat)return;renderer.getDrawingBufferSize(_sz);const w=Math.max(1,_sz.x),h=Math.max(1,_sz.y);
  if(postRT)postRT.dispose();postRT=(renderer.capabilities.isWebGL2&&THREE.WebGLMultisampleRenderTarget)?new THREE.WebGLMultisampleRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}):new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});if(postRT.samples!==undefined)postRT.samples=4;
  const mode=STYLE_LIST[styleI][0],rows=mode==='pixel'?190:mode==='ps1'?240:h,lh=Math.min(h,rows),lw=Math.max(1,Math.round(lh*w/h));
  if(lowRT)lowRT.dispose();lowRT=new THREE.WebGLRenderTarget(lw,lh,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  postMat.uniforms.res.value.set(w,h);postMat.uniforms.lowRes.value.set(lw,lh)}
function renderFrame(){const mode=STYLE_LIST[styleI][0];
  if(mode==='cartoon'){renderer.setRenderTarget(null);renderer.render(scene,camera);return}
  if(!postMat)initPost();const low=mode==='pixel'||mode==='ps1',tgt=low?lowRT:postRT;
  renderer.setRenderTarget(tgt);renderer.render(scene,camera);
  postMat.uniforms.tDiffuse.value=tgt.texture;postMat.uniforms.mode.value=['cartoon','pixel','ps1','diorama','storybook','painted'].indexOf(mode);
  postMat.uniforms.time.value=performance.now()/1000;renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
function setStyle(i){styleI=(i+STYLE_LIST.length)%STYLE_LIST.length;try{localStorage.setItem('db_style',STYLE_LIST[styleI][0])}catch(e){}
  resizePost();if(styleBtn)styleBtn.textContent='Style: '+STYLE_LIST[styleI][1]+(matchMedia('(hover:hover) and (pointer:fine)').matches?' (V)':'');
  if(typeof showToast==='function')showToast(STYLE_LIST[styleI][1])}
let styleBtn=null;

(function(){const st=document.createElement('style');st.textContent='#stylebtn{position:fixed;top:12px;right:12px;z-index:5;border:0;border-radius:20px;background:rgba(31,93,69,.88);color:#f0cf86;font:700 14px Fredoka,system-ui,sans-serif;padding:8px 14px;min-height:38px;box-shadow:0 3px 10px rgba(0,0,0,.25);cursor:pointer}#stylebtn:active{transform:translateY(1px)}';
  document.head.appendChild(st);styleBtn=document.createElement('button');styleBtn.id='stylebtn';styleBtn.type='button';document.body.appendChild(styleBtn);
  styleBtn.textContent='Style: '+STYLE_LIST[styleI][1]+(matchMedia('(hover:hover) and (pointer:fine)').matches?' (V)':'');
  styleBtn.addEventListener('click',e=>{e.stopPropagation();setStyle(styleI+1)});
  addEventListener('keydown',e=>{if(e.code==='KeyV'&&!busy)setStyle(styleI+1)});
  addEventListener('resize',()=>setTimeout(resizePost,0))})();
