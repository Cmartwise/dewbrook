// =====================================================================
//  Dewbrook sound: a small chiptune engine (2 pulse voices, triangle bass,
//  noise drums), original tunes for each area, jingles and sound effects.
//  Everything is generated in code — no audio files.
// =====================================================================
const OPT=Object.assign({text:'medium',anim:true,style:'shift',music:0.5,sfx:0.7},(()=>{try{return JSON.parse(localStorage.getItem('db_opts')||'{}')}catch(e){return {}}})());
function saveOpts(){try{localStorage.setItem('db_opts',JSON.stringify(OPT))}catch(e){}}
const AU={ctx:null,mus:null,fx:null,waves:{},noise:null,song:null,songId:null,want:null,next:0,step:0,timer:null,jingle:null};
function auInit(){if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=AU.ctx=new C();
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ctx.destination);
  AU.mus=ctx.createGain();AU.mus.connect(comp);AU.fx=ctx.createGain();AU.fx.connect(comp);auVol();
  [0.125,0.25,0.5].forEach(d=>{const n=40,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)re[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*d);AU.waves[d]=ctx.createPeriodicWave(re,im)});
  const nb=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),dd=nb.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;AU.noise=nb;
  AU.timer=setInterval(auPump,25);if(AU.want)playSong(AU.want,true)}
function auVol(){if(!AU.ctx)return;AU.mus.gain.value=OPT.music*0.55;AU.fx.gain.value=OPT.sfx*0.6}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,auInit,{capture:true,passive:true}));
const mtof=m=>440*Math.pow(2,(m-69)/12);
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function noteNum(s){const m=/^([A-G])([#b]?)(\d)$/.exec(s);if(!m)return null;return 12*(+m[3]+1)+NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
function chordOf(s){const m=/^([A-G])([#b]?)(m?)/.exec(s);const r=NOTE[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return {r,tones:[0,m[3]?3:4,7]}}
// one voice note
function tone(dest,t,dur,midi,{wave='sq25',vol=0.1,slide=0,att=0.006,rel=0.04}={}){const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain();
  if(wave==='tri')o.type='triangle';else if(wave==='sine')o.type='sine';else o.setPeriodicWave(AU.waves[wave==='sq12'?0.125:wave==='sq50'?0.5:0.25]);
  const f=typeof midi==='number'&&midi<200?mtof(midi):midi;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*slide),t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.setValueAtTime(vol*0.8,t+Math.max(att,dur-rel));g.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+0.02)}
function noiseHit(dest,t,dur,{vol=0.1,hp=5000,lp=0}={}){const ctx=AU.ctx,s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=AU.noise;
  f.type=lp?'lowpass':'highpass';f.frequency.value=lp||hp;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t,Math.random()*0.5);s.stop(t+dur+0.02)}
function kick(dest,t,vol=0.25){const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+0.12);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.16);o.connect(g);g.connect(dest);o.start(t);o.stop(t+0.2)}
// ---------- songs ----------
// mel: "NOTE/steps" tokens (16 steps per bar, r = rest); chords: one per bar
const SONGS={
 title:{bpm:92,chords:'C G Am Em F C Dm G',bass:'root4',arp:'up',drum:'none',
  mel:'G4/2 C5/2 E5/4 D5/2 C5/2 E5/4 D5/6 B4/2 G4/8 A4/2 C5/2 E5/4 G5/4 E5/4 G5/6 E5/2 B4/8 A4/2 C5/2 F5/4 E5/2 F5/2 A5/4 G5/6 E5/2 C5/8 D5/2 F5/2 A5/4 G5/2 F5/2 E5/4 D5/8 G4/4 B4/4'},
 home:{bpm:104,chords:'F C Dm Bb F C Bb C',bass:'root2',arp:'pad',drum:'soft',
  mel:'A4/4 C5/4 F5/4 E5/2 D5/2 E5/4 G5/4 E5/4 C5/4 D5/4 F5/2 E5/2 D5/4 A4/4 Bb4/6 C5/2 D5/8 C5/4 A4/2 C5/2 F5/4 A5/4 G5/6 F5/2 E5/4 C5/4 D5/4 F5/4 Bb5/4 A5/2 G5/2 G5/8 E5/4 C5/4'},
 route:{bpm:132,chords:'G D Em C G D C D',bass:'walk',arp:'none',drum:'march',harm:true,
  mel:'G4/2 B4/2 D5/2 G5/4 F#5/2 E5/2 D5/2 A4/4 D5/2 F#5/2 A5/6 r/2 B4/2 E5/2 G5/2 B5/4 A5/2 G5/2 F#5/2 E5/4 G5/2 E5/2 C5/8 D5/2 G5/2 B5/4 A5/2 G5/2 D5/4 F#5/2 A5/2 D6/4 C6/2 B5/2 A5/4 G5/2 E5/2 C5/2 E5/2 G5/4 C6/4 B5/4 A5/4 F#5/4 D5/4'},
 town:{bpm:116,chords:'D Bm G A D Bm Em A',bass:'pump',arp:'up',drum:'soft',
  mel:'F#5/4 A5/2 F#5/2 E5/2 D5/2 E5/4 F#5/4 D5/4 B4/8 G4/2 B4/2 D5/2 G5/2 F#5/4 E5/4 E5/6 C#5/2 A4/8 D5/2 F#5/2 A5/4 B5/2 A5/2 F#5/4 D6/4 B5/4 F#5/8 G5/2 F#5/2 E5/4 D5/2 E5/2 G5/4 F#5/4 E5/4 C#5/4 E5/4'},
 forest:{bpm:96,chords:'Am F G Em Am F E E',bass:'root4',arp:'up',drum:'none',
  mel:'E5/6 C5/2 A4/4 B4/4 C5/4 A4/4 F4/8 D5/6 B4/2 G4/4 A4/2 B4/2 G4/8 E4/8 A4/2 C5/2 E5/4 D5/2 C5/2 B4/4 C5/2 D5/2 E5/4 F5/4 E5/4 D5/4 C5/4 B4/4 G#4/4 B4/16'},
 hall:{bpm:88,chords:'C F C G Am F G C',bass:'root2',arp:'pad',drum:'none',
  mel:'E5/4 G5/4 C6/8 A5/4 F5/4 C5/8 G5/4 E5/2 G5/2 C6/4 E6/4 D6/12 r/4 C6/4 A5/4 E5/8 F5/4 A5/4 C6/8 B5/4 D6/4 B5/4 G5/4 C6/12 r/4'},
 guild:{bpm:140,chords:'Em C D B Em C Am B',bass:'walk',arp:'none',drum:'battle',harm:true,
  mel:'E5/2 E5/2 G5/2 E5/2 B5/4 A5/2 G5/2 E5/2 G5/2 C6/4 B5/2 A5/2 G5/4 F#5/2 A5/2 D6/4 C6/2 A5/2 F#5/4 D#5/4 F#5/4 B5/8 G5/2 F#5/2 E5/2 B4/2 E5/4 G5/4 C6/4 B5/2 A5/2 G5/4 E5/4 A5/2 G5/2 F#5/2 E5/2 C6/4 A5/4 B5/8 D#5/4 F#5/4'},
 wild:{bpm:168,chords:'Am Am F G Am Am F E',bass:'walk',arp:'up',drum:'battle',
  mel:'A4/2 C5/2 E5/2 A5/2 G5/2 E5/2 C5/2 E5/2 A5/4 G5/2 A5/2 C6/4 B5/4 A5/2 F5/2 C5/2 F5/2 A5/4 G5/4 G5/2 D5/2 B4/2 D5/2 G5/4 B5/4 C6/2 B5/2 A5/2 E5/2 A5/4 C6/4 E6/4 D6/2 C6/2 B5/4 A5/4 F5/2 A5/2 C6/2 A5/2 D6/4 C6/4 B5/4 G#5/4 E5/4 B4/4'},
 trainer:{bpm:172,chords:'Dm Bb C A Dm Bb Gm A',bass:'walk',arp:'up',drum:'battle',
  mel:'D5/2 F5/2 A5/2 D6/2 C6/2 A5/2 F5/2 A5/2 Bb5/4 A5/2 G5/2 F5/4 D5/4 E5/2 G5/2 C6/2 E6/2 D6/4 C6/4 C#6/4 A5/4 E5/4 C#5/4 F5/2 E5/2 D5/2 A5/2 D6/4 F6/4 E6/2 D6/2 C6/2 Bb5/2 A5/4 G5/4 G5/2 Bb5/2 D6/2 G6/2 F6/4 D6/4 E6/4 C#6/4 A5/4 E5/4'},
 leader:{bpm:176,chords:'Em Em C D Em Em Am B',bass:'walk',arp:'up',drum:'battle',harm:true,
  mel:'B4/2 E5/2 G5/2 B5/2 E6/4 D6/2 B5/2 C6/2 B5/2 A5/2 G5/2 F#5/4 G5/4 E5/2 G5/2 C6/2 E6/2 D6/2 C6/2 B5/2 G5/2 A5/4 F#5/4 D5/4 F#5/4 G5/4 B5/4 E6/4 G6/4 F#6/2 E6/2 D6/2 B5/2 G5/4 E5/4 A5/2 C6/2 E6/2 A6/2 G6/4 E6/4 D#6/4 B5/4 F#5/4 D#5/4'},
 victory:{bpm:120,chords:'C F G C',bass:'pump',arp:'up',drum:'soft',
  mel:'C5/2 E5/2 G5/2 C6/6 B5/2 C6/2 A5/4 F5/4 A5/4 C6/4 B5/4 D6/4 B5/2 A5/2 G5/4 E5/4 G5/4 C6/8'}};
const JINGLES={
 heal:{bpm:140,mel:'C5/2 E5/2 G5/2 E5/2 C6/4 G5/4 E6/8 r/8',chords:'C C'},
 levelup:{bpm:150,mel:'C5/2 E5/2 G5/2 C6/6 r/4',chords:'C'},
 item:{bpm:150,mel:'G5/2 G5/2 G5/2 C6/6 r/4',chords:'C'},
 catch:{bpm:140,mel:'G5/2 E5/2 C5/2 E5/2 G5/2 C6/2 E6/4 D6/2 E6/6 r/8',chords:'C C'},
 crystal:{bpm:132,mel:'C5/2 E5/2 G5/2 C6/2 E5/2 G5/2 C6/2 E6/2 G6/8 E6/4 G6/12 r/8',chords:'C C G C'},
 save:{bpm:160,mel:'E5/2 G5/2 C6/4 r/8',chords:'C'}};
function compile(S){const toks=S.mel.trim().split(/\s+/),mel=[];let p=0;toks.forEach(t=>{const[n,d]=t.split('/');const st=+d;if(n!=='r')mel.push({s:p,m:noteNum(n),d:st});p+=st});
  const bars=Math.ceil(p/16),ch=S.chords.split(' ').map(chordOf);return {S,mel,len:bars*16,ch,bars}}
const COMP={};for(const k in SONGS)COMP[k]=compile(SONGS[k]);for(const k in JINGLES)COMP['j_'+k]=compile(Object.assign({bass:'root2',arp:'none',drum:'none'},JINGLES[k]));
function schedStep(c,st,t,sd){const S=c.S,bar=Math.floor(st/16),b=st%16,C=c.ch[bar%c.ch.length],dest=AU.mus;
  c.mel.forEach(n=>{if(n.s===st){tone(dest,t,n.d*sd*0.92,n.m,{wave:'sq25',vol:0.085});if(S.harm){let h=n.m-3;for(let k=3;k<10;k++)if(C.tones.includes(((n.m-k-C.r)%12+12)%12)){h=n.m-k;break}tone(dest,t,n.d*sd*0.9,h,{wave:'sq50',vol:0.035})}}});
  const root=36+C.r,fifth=root+7;
  if(S.bass==='root4'&&b%4===0)tone(dest,t,sd*3.6,root+(b===8?12:0),{wave:'tri',vol:0.2});
  if(S.bass==='root2'&&b%8===0)tone(dest,t,sd*7.5,b?fifth:root,{wave:'tri',vol:0.2});
  if(S.bass==='pump'&&b%2===0)tone(dest,t,sd*1.6,root+(b%4?12:0),{wave:'tri',vol:0.18});
  if(S.bass==='walk'&&b%2===0)tone(dest,t,sd*1.7,[root,fifth,root+12,fifth][(b/2)%4],{wave:'tri',vol:0.18});
  if(S.arp==='up'){const tn=C.tones.concat([12]);tone(dest,t,sd*0.9,60+C.r+tn[b%4]-(C.r>4?12:0),{wave:'sq12',vol:0.022})}
  if(S.arp==='pad'&&b===0)C.tones.forEach(x=>tone(dest,t,sd*15.5,60+C.r+x-(C.r>4?12:0),{wave:'sq12',vol:0.016,att:0.08,rel:0.3}));
  if(S.drum==='soft'){if(b%4===2)noiseHit(dest,t,0.04,{vol:0.025});if(b===0)kick(dest,t,0.12)}
  if(S.drum==='march'){if(b%2===0)noiseHit(dest,t,0.03,{vol:0.03});if(b===0||b===8)kick(dest,t,0.18);if(b===4||b===12)noiseHit(dest,t,0.1,{vol:0.07,hp:1500})}
  if(S.drum==='battle'){noiseHit(dest,t,0.025,{vol:b%2?0.015:0.03});if(b%4===0)kick(dest,t,0.2);if(b===4||b===12)noiseHit(dest,t,0.12,{vol:0.09,hp:1200})}}
function auPump(){if(!AU.ctx)return;const now=AU.ctx.currentTime;const c=AU.jingle||AU.song;if(!c)return;const sd=60/c.S.bpm/4;
  if(AU.next<now-0.2)AU.next=now+0.05;
  while(AU.next<now+0.15){if(AU.step>=c.len){if(AU.jingle){AU.jingle=null;const r=AU.resume;AU.song=r?r.c:null;AU.step=r?r.step:0;if(AU.song)continue;return}AU.step=0}
    schedStep(c,AU.step,AU.next,sd);AU.next+=sd;AU.step++}}
function playSong(id,force){AU.want=id;if(!AU.ctx)return;if(!force&&AU.songId===id)return;AU.songId=id;
  if(AU.jingle){AU.resume={c:id?COMP[id]:null,step:0};return}AU.song=id?COMP[id]:null;AU.step=0;AU.next=AU.ctx.currentTime+0.08}
function jingle(id){if(!AU.ctx)return;if(!AU.jingle)AU.resume={c:AU.song,step:AU.step};AU.jingle=COMP['j_'+id];AU.step=0;AU.next=AU.ctx.currentTime+0.05}
// ---------- sound effects ----------
function sfx(k){if(!AU.ctx||!OPT.sfx)return;const t=AU.ctx.currentTime+0.01,d=AU.fx;
  switch(k){
   case 'tick':tone(d,t,0.04,1320,{wave:'sq50',vol:0.05});break;
   case 'door':noiseHit(d,t,0.18,{vol:0.12,lp:900});tone(d,t+0.02,0.12,180,{wave:'sq50',vol:0.05,slide:0.5});break;
   case 'hit':noiseHit(d,t,0.14,{vol:0.2,lp:3000});tone(d,t,0.12,320,{wave:'sq50',vol:0.08,slide:0.25});break;
   case 'faint':tone(d,t,0.7,700,{wave:'sq25',vol:0.08,slide:0.08});break;
   case 'up':[0,4,7,12].forEach((x,i)=>tone(d,t+i*0.06,0.07,72+x,{wave:'sq25',vol:0.06}));break;
   case 'down':[12,7,4,0].forEach((x,i)=>tone(d,t+i*0.06,0.07,60+x,{wave:'sq25',vol:0.06}));break;
   case 'throw':tone(d,t,0.3,260,{wave:'sq12',vol:0.06,slide:4});break;
   case 'shake':noiseHit(d,t,0.05,{vol:0.1,lp:1200});tone(d,t,0.05,220,{wave:'sq50',vol:0.05});break;
   case 'bang':tone(d,t,0.07,1568,{wave:'sq25',vol:0.07});tone(d,t+0.08,0.12,2093,{wave:'sq25',vol:0.07});break;
   case 'hop':tone(d,t,0.18,300,{wave:'sq25',vol:0.05,slide:2.2});break;
   case 'zap':tone(d,t,0.2,900,{wave:'sq12',vol:0.05,slide:0.3});noiseHit(d,t,0.15,{vol:0.05});break;
   case 'run':noiseHit(d,t,0.3,{vol:0.08,hp:2000});break}}
