// Every sound is made by the browser as it plays. No audio files, nothing to license.
let ctx,sfx,mus,noiseBuf,timer,next=0,step=0; const S={music:.35,sfx:.75,musicOn:true,sfxOn:true};
export function setLevels(o){ Object.assign(S,o); if(ctx){ sfx.gain.setTargetAtTime(S.sfxOn?S.sfx:0,ctx.currentTime,.02); mus.gain.setTargetAtTime(S.musicOn?S.music*.5:0,ctx.currentTime,.05); } }
export function unlock(){ try{ if(!ctx){ const A=window.AudioContext||window.webkitAudioContext; if(!A) return; ctx=new A(); const comp=ctx.createDynamicsCompressor(); comp.connect(ctx.destination); sfx=ctx.createGain(); mus=ctx.createGain(); sfx.connect(comp); mus.connect(comp); sfx.gain.value=S.sfxOn?S.sfx:0; mus.gain.value=S.musicOn?S.music*.5:0; noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; next=ctx.currentTime+.3; timer=setInterval(music,120); } if(ctx.state!=='running'&&!document.hidden) ctx.resume(); }catch(e){} }
document.addEventListener('visibilitychange',()=>{ if(!ctx) return; document.hidden?ctx.suspend():ctx.resume().then(()=>{ next=Math.max(next,ctx.currentTime+.1); }).catch(()=>{}); });
function tone(f,t0,dur,{type='sine',vol=.2,to=f,out=sfx,att=.004}={}){ const t=ctx.currentTime+t0,o=ctx.createOscillator(),g=ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(to!==f) o.frequency.exponentialRampToValueAtTime(to,t+dur); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g).connect(out); o.start(t); o.stop(t+dur+.03); }
function noise(t0,dur,{vol=.2,f=2000,to=f,q=1,type='bandpass',att=.002}={}){ const t=ctx.currentTime+t0,s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain(); s.buffer=noiseBuf; s.loop=true; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,t); b.frequency.exponentialRampToValueAtTime(to,t+dur); g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(vol,t+att); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(b).connect(g).connect(sfx); s.start(t,Math.random()); s.stop(t+dur+.03); }
const PENTA=[523,587,659,784,880,1047];
const FX={
 lift(){ noise(0,.03,{vol:.22,f:3200,q:2}); tone(420,0,.06,{type:'triangle',vol:.14,to:560}); },
 drop(){ noise(0,.035,{vol:.16,f:1800,q:2}); tone(300,0,.07,{type:'triangle',vol:.12,to:220}); },
 pop(n=0){ noise(0,.03,{vol:.3,f:2600,q:1.5}); tone(210,0,.09,{type:'triangle',vol:.3,to:120}); tone(PENTA[n%6],.03,.2,{vol:.16}); tone(PENTA[n%6]*2,.03,.1,{vol:.04}); },
 last(){ noise(0,.05,{vol:.45,f:2000,q:1}); tone(170,0,.2,{type:'triangle',vol:.45,to:80}); [523,659,784,1047].forEach((f,i)=>tone(f,.06+i*.05,.5,{vol:.13})); },
 wrong(){ tone(330,0,.13,{vol:.16,to:300}); tone(262,.13,.18,{vol:.15,to:245}); },
 nudge(){ tone(240,0,.07,{type:'triangle',vol:.1,to:200}); },
 fix(){ tone(1175,0,.25,{vol:.06}); tone(1568,.07,.3,{vol:.05}); },
 phase(){ [392,523,659,784].forEach((f,i)=>tone(f,i*.09,.35,{type:'triangle',vol:.14})); noise(.02,.12,{vol:.06,f:900,to:3000}); },
 peek(){ [659,880,1109].forEach((f,i)=>tone(f,i*.1,.4,{vol:.13})); },
 found(){ [523,659,784,1047,1319,1047,1319,1568].forEach((f,i)=>{ tone(f,i*.11,.45,{vol:.15}); tone(f/2,i*.11,.3,{type:'triangle',vol:.07}); }); },
 piece(n=0){ noise(0,.045,{vol:.35,f:1900,q:1.4}); tone(150,0,.12,{type:'triangle',vol:.32,to:95}); tone(330*Math.pow(2,[0,2,4,5,7,9,11,12,14,16,17,19][n%12]/12),.03,.28,{vol:.15}); },
 count(go){ tone(go?880:440,0,go?.6:.2,{type:'triangle',vol:.25}); },
 launch(){ noise(0,5,{vol:.5,f:120,to:500,q:.5,type:'lowpass',att:.5}); noise(.2,3.6,{vol:.18,f:300,to:3400,q:.7,att:.8}); tone(55,0,3.5,{type:'triangle',vol:.3,to:110,att:.3}); },
 space(){ [523,784,988,1175,1568].forEach((f,i)=>tone(f,i*.16,1.4,{vol:.09,att:.05})); },
 tap(){ noise(0,.02,{vol:.14,f:2800,q:2}); tone(520,0,.05,{type:'triangle',vol:.1}); }};
export function play(name,arg){ if(!ctx||!S.sfxOn||ctx.state!=='running') return; try{ FX[name](arg); }catch(e){} }
// Quiet music-box loop: four gentle chords, 8 steps each
const CH=[[261,330,392,494],[220,262,330,392],[175,220,262,330],[196,247,294,330]], MEL=[4,-1,2,-1,3,-1,-1,1, 3,-1,2,-1,0,-1,-1,-1, 2,-1,3,-1,4,-1,5,-1, 3,-1,-1,1,2,-1,-1,-1];
function music(){ if(ctx.state!=='running') return; if(next<ctx.currentTime-.5) next=ctx.currentTime+.05; while(next<ctx.currentTime+.35){ const t=next-ctx.currentTime,i=step%32,ch=CH[i>>3]; if(S.musicOn&&S.music>0){ if(i%8===0) ch.forEach(f=>tone(f/2,t,3,{vol:.075,out:mus,att:.5})); if(i%8===4) tone(ch[0]/2,t,.8,{type:'triangle',vol:.09,out:mus}); tone(ch[[0,2,1,3][i%4]],t,.5,{vol:.05,out:mus}); const m=MEL[i]; if(m>=0&&(step>>5)%3!==2) tone(PENTA[m],t,1.1,{vol:.09,out:mus}); } step++; next+=.33; } }
