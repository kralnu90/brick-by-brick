// The game itself: the pile, sorting, teddy, the rocket and the launch.
import { canvas,R,ell,rrect,bits,brick,tub,teddy,windowFace,TEDDY,INK,CREAM,COLOURS,SHAPES,COLOUR_KEYS,SHAPE_KEYS,EMBLEM } from './art.js';
import { drawText } from './font.js';
import { makeView,drawRoom,drawSky,piece,PIECES,ROCKET,FIXES } from './room.js';
import { play } from './audio.js';

export const SPLIT=[24,20,16], TOTAL=60;
// Pile sizes. Each number in a list is one layer of bricks, top layer first, grouped by phase.
const LAYERS={60:[[24],[20],[16]],300:[Array(5).fill(24),Array(4).fill(24),[24,24,20,16]],1000:[[25,25,25,25,...Array(12).fill(24)],Array(14).fill(24),[...Array(10).fill(24),20,16]]};
export const SIZES=Object.keys(LAYERS).map(Number), split=n=>LAYERS[n].map(a=>a.reduce((x,y)=>x+y,0));
export const COMBOS=[['red','long'],['blue','square'],['yellow','slope'],['green','wheel']];
const TILTS=[-24,-12,0,0,12,24];
const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return((t^t>>>14)>>>0)/4294967296; };
const ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- laying out the pile ---------- */
// Three layers. Layer 1 (top) is sorted by colour, layer 2 by shape, layer 3 is wrapped round teddy
// and only ever holds the four colour-and-shape pairs, so no brick can be impossible.
// The gaps left at (-20,-30) and (17,27) are teddy's ear and paw.
const HUG=[[8,-15],[-19,-4],[26,-37],[4,9],[-36,17],[35,5],[-14,31],[54,-18],[-52,-10],[-47,40],[4,-58],[-48,-40],[52,28],[14,55],[-20,56],[56,-46]];
const PEEKS=[[-22,-29],[18,29]]; // layer 2 bricks that hide the ear and the paw
export function layout(seed,size=60){
  const r=rng(seed), shuffle=a=>{ for(let i=a.length-1;i>0;i--){ const j=r()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const REF=165, big=size>60, y0=big?-14:12, plan=LAYERS[size].flatMap((ns,p)=>ns.map(n=>({n,phase:p+1}))), N=plan.length, bricks=[];
  const kind=[(i)=>[COLOUR_KEYS[i%4],SHAPE_KEYS[(i+(i>>2))%4]],(i)=>[COLOUR_KEYS[(i+(i>>2))%4],SHAPE_KEYS[i%4]],(i)=>COMBOS[i%4]];
  plan.forEach((l,i)=>{ l.no=i+1; l.pts=[]; l.kinds=shuffle([...Array(l.n)].map((_,j)=>kind[l.phase-1](j))); });
  const add=(l,[colour,shape],x,y,abs)=>{ l.pts.push([x,abs?y+REF*.52:y]); bricks.push({layer:l.no,phase:l.phase,colour,shape,tilt:TILTS[abs?1+(r()*4|0):r()*6|0],x,y,abs,state:'pile'}); };
  const d=(a,b)=>Math.hypot((a[0]-b[0])/1.2,a[1]-b[1]);
  const spread=(l,kinds,hx,y0,y1)=>{ const below=plan.slice(l.no,l.no+2); for(const k of kinds){ let best,score=-1; for(let i=0;i<90;i++){ const p=[(r()*2-1)*hx,y0+r()*(y1-y0)]; let s=60; for(const q of l.pts) s=Math.min(s,d(p,q)); const edge=Math.min(hx-Math.abs(p[0]),p[1]-y0,y1-p[1])<2?2:0; for(const o of below) for(const q of o.pts) s=Math.min(s,d(p,q)*(o.no===N?2.4:1.9)); s+=edge; if(s>score){ score=s; best=p; } } add(l,k,...best,false); }
    // settle: nudge neighbours apart so nobody in the same layer is hidden
    const all=bricks.filter(b=>b.layer===l.no), L=all.filter(b=>!b.abs); for(let n=0;n<60;n++) for(const a of L) for(const b of all) if(a!==b){ const by=b.abs?b.y+REF*.52:b.y, dx=(a.x-b.x)/1.25||.1, dy=a.y-by, m=Math.hypot(dx,dy); if(m<30){ const f=(30-m)/m*.22; a.x=clamp(a.x+dx*1.25*f,-hx,hx); a.y=clamp(a.y+dy*f,y0,y1); } } };
  const hug=plan[N-1], over=plan[N-2];
  HUG.forEach(([x,y],i)=>add(hug,hug.kinds[i],x+(r()*3-1.5),y+(r()*3-1.5),true));
  PEEKS.forEach(([x,y],i)=>add(over,over.kinds[i],x,y,true)); spread(over,over.kinds.slice(2),70,14,REF-14);
  for(let i=N-3;i>=0;i--) spread(plan[i],plan[i].kinds,73,y0,REF-13);
  for(const b of bricks) if(!b.abs) b.y/=REF;
  bricks.sort((a,b)=>b.layer-a.layer||(a.abs?a.y:a.y*100)-(b.abs?b.y:b.y*100)); bricks.forEach((b,i)=>b.id=i);
  return bricks;
}
export const matches=(b,phase,i)=>phase===1?b.colour===COLOUR_KEYS[i]:phase===2?b.shape===SHAPE_KEYS[i]:b.colour===COMBOS[i][0]&&b.shape===COMBOS[i][1];

/* ---------- state ---------- */
export const G={stage:'title',phase:1,bricks:[],placed:[],V:null,reduced:false,vibrate:true,hooks:{}};
let cv,c,css=2,bg,bgKey,flights=[],bits2=[],pops=[],lock=0,sel=null,drag=null,top=1,tubFill=[],tubAnim=[0,0,0,0],tubFlip=0,hot=-1,shake=0,now=0,last=0,fixed=0,hop=0,hopAmt=0,mood='open',moodT=0,wiggle=0,beats={},beatCheck=0,misses={},scene={},tray=[],raf,landed=0;
const H=()=>G.hooks, vib=p=>{ if(G.vibrate&&navigator.vibrate) try{ navigator.vibrate(p); }catch(e){} };
const T=ms=>G.reduced?ms*.45:ms;
export const sortedCount=()=>G.bricks.filter(b=>b.state==='gone').length;
export const progress=()=>sortedCount()/G.bricks.length;
// A brick is awake when it belongs to this phase and is either in the top layer left or has been dug clear.
const REACH=6, DEPTH=11; // how far down a brick can wake, and how many layers are worth drawing
function wake(now){ top=1e9; for(const b of G.bricks) if(b.state!=='gone'&&b.layer<top) top=b.layer; for(const b of G.bricks){ if(b.awake||b.state==='gone'||b.phase!==G.phase||b.layer>top+REACH) continue; if(b.layer===top||clear(b)){ b.awake=true; b.li=now?1:0; } } }
function clear(b){ const s=brick(b.shape,b.colour,b.tilt),[bx,by]=pos(b),x0=Math.round(bx-s.w/2),y0=Math.round(by-s.h/2); let all=0,hid=0; const over=[]; for(let i=b.id+1;i<G.bricks.length;i++){ const o=G.bricks[i]; if(o.state==='gone'||o.layer===b.layer) continue; const p=pos(o); if(Math.abs(p[0]-bx)<42&&Math.abs(p[1]-by)<38){ const t=brick(o.shape,o.colour,o.tilt); over.push([t,Math.round(p[0]-t.w/2),Math.round(p[1]-t.h/2)]); } } if(!over.length) return true;
  for(let y=1;y<s.h;y+=3)for(let x=1;x<s.w;x+=3) if(s.hit(x,y)){ all++; if(over.some(([t,ox,oy])=>t.hit(x+x0-ox,y+y0-oy))) hid++; } return hid/all<.25; }
const left=l=>G.bricks.filter(b=>b.phase===l&&b.state!=='gone').length;

export function init(canvasEl,hooks){ cv=canvasEl; c=cv.getContext('2d'); G.hooks=hooks; cv.addEventListener('pointerdown',down); cv.addEventListener('pointermove',move); cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',cancel); cv.addEventListener('contextmenu',e=>e.preventDefault()); addEventListener('resize',resize); resize(); raf=requestAnimationFrame(frame); }
export function resize(){ const dpr=Math.min(window.devicePixelRatio||1,4), w=innerWidth,h=innerHeight, fit=Math.min(w/180,h/300)*dpr, whole=Math.max(1,Math.floor(fit+.001)), s=w<350&&whole<fit*.92?fit:whole; css=s/dpr; // whole-number scaling keeps pixels even; very small phones trade that for bigger bricks
  cv.width=Math.ceil(w/css); cv.height=Math.ceil(h/css); cv.style.width=cv.width*css+'px'; cv.style.height=cv.height*css+'px'; const m=H().measure(); G.V=makeView(cv.width,cv.height,Math.ceil(m.top/css),Math.ceil(m.bottom/css)); G.css=css; bgKey=''; c.imageSmoothingEnabled=false; document.documentElement.style.setProperty('--px',css+'px'); }

export function newRoom(size=60,seed=(Math.random()*1e9)|0){ if(!LAYERS[size]) size=60; G.size=size; G.seed=seed; G.bricks=layout(seed,size); G.phase=1; G.placed=[]; reset(); wake(true); G.stage='sort'; }
function reset(){ flights=[]; bits2=[]; pops=[]; sel=drag=null; lock=0; tubFill=[[],[],[],[]]; tubFlip=0; fixed=0; hop=hopAmt=0; mood='open'; beats={}; misses={}; scene={}; tray=[]; bgKey=''; landed=0; shake=0; hot=-1; }
export function saveState(){ return {v:1,size:G.size,seed:G.seed,phase:G.phase,gone:G.bricks.filter(b=>b.state==='gone').map(b=>b.id),stage:G.stage==='launch'||G.stage==='end'?'rocket':G.stage,placed:G.placed.slice(),beats:{...beats}}; }
export function loadState(s,preview){ if(!s||s.v!==1||!['sort','found','rocket'].includes(s.stage)||!Array.isArray(s.gone)||!Array.isArray(s.placed)) throw Error('bad save'); newRoom(s.size||60,s.seed); const gone=new Set(s.gone); G.bricks.forEach(b=>{ if(gone.has(b.id)) b.state='gone'; });
  // work the phase out again from the bricks, so a save can never get stuck between phases
  G.phase=left(1)?1:left(2)?2:3; wake(true); beats=s.beats||{}; fixed=Math.floor(progress()*10+1e-6); landed=sortedCount();
  if(preview) return;
  if(sortedCount()===G.bricks.length){ if(s.stage==='rocket'){ G.placed=s.placed.filter(id=>PIECES.some(p=>p.id===id)); startRocket(true); } else foundTeddy(); } else rule(); }
const changed=()=>H().save&&H().save();
export function start(){ rule(); H().progress(progress(),left(1)+left(2)+left(3)); if(G.phase===1&&!sortedCount()) banner(1,true); }
function rule(){ H().rule(G.phase===1?(!sortedCount()?'Tap a bright brick, then its colour tub. Sleepy bricks wake up later.':sortedCount()<3?'Lovely. Dragging works too.':'Sort by colour, bright bricks first'):G.phase===2?'Sort by shape. Any colour will do.':'Match the colour and the shape'); }
function banner(p,first){ H().banner(p); if(!first) lock=now+T(1500); }

/* ---------- where things are ---------- */
const pos=b=>{ const V=G.V; return b.abs?[V.tx+b.x,V.ty+b.y]:[V.cx+b.x,V.pileTop+b.y*V.pileH]; };
const tubRect=i=>{ const V=G.V,sp=Math.min(V.W-2,196)/4; return {x:Math.round(V.cx-sp*2+sp*i+(sp-43)/2),y:V.tubTop,w:43,h:66}; };
const slotPos=i=>[G.V.cx+(i-1)*61,G.V.tubTop+35];
const rocketPos=()=>[G.V.cx-8,Math.max(G.V.hudB+2,G.V.ty+40-ROCKET.h)];
const teddyPos=()=>{ const V=G.V,k=scene.slide||0; return [V.tx-k*(V.W>230?70:54),V.ty+k*8]; };
const active=b=>b.state==='pile'&&b.awake;
function brickAt(x,y,strict){ // the top brick under the finger, exactly as drawn
  for(let i=G.bricks.length-1;i>=0;i--){ const b=G.bricks[i]; if(b.state!=='pile') continue; const s=brick(b.shape,b.colour,b.tilt),[bx,by]=pos(b); if(s.hit(x-Math.round(bx-s.w/2),y-Math.round(by-s.h/2))){ if(active(b)||strict) return b; const n=near(x,y,5); return n||b; } }
  return strict?null:near(x,y,9); }
function near(x,y,r){ let best=null,bd=r; for(const b of G.bricks) if(active(b)){ const s=brick(b.shape,b.colour,b.tilt),[bx,by]=pos(b); const d=Math.hypot(Math.max(0,Math.abs(x-bx)-s.w/2),Math.max(0,Math.abs(y-by)-s.h/2)); if(d<bd){ bd=d; best=b; } } return best; }
const tubAt=(x,y)=>{ if(y<G.V.tubTop-6) return -1; const sp=Math.min(G.V.W-2,196)/4,i=Math.floor((x-(G.V.cx-sp*2))/sp); return i>=0&&i<4?i:-1; };

/* ---------- input: tap-tap and drag share one path ---------- */
const pt=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/css,(e.clientY-r.top)/css]; };
function down(e){ if(!e.isPrimary||e.button) return; H().touch(); const [x,y]=pt(e); if(G.paused) return;
  if(G.stage==='sort'){ if(now<lock||tubFlip) return; const t=tubAt(x,y); if(t>=0){ if(sel) attempt(sel,t); else { play('nudge'); tubAnim[t]=1; H().say('Pick a brick first, then a tub.'); } return; }
    const b=brickAt(x,y); if(!b){ if(sel){ sel=null; play('drop'); } return; }
    if(!active(b)){ b.nudge=1; play('nudge'); H().say('Still asleep under there. Pick a bright one.'); return; }
    const was=sel===b; sel=b; b.lift=b.lift||0; play('lift'); drag={b,x0:x,y0:y,x,y,moved:false,was}; grab(e); }
  else if(G.stage==='rocket'&&!scene.done){ const i=tray.findIndex((p,i)=>p&&Math.abs(x-slotPos(i)[0])<30&&y>G.V.tubTop-4); if(i>=0){ play('lift'); drag={p:tray[i],i,x0:x,y0:y,x,y,moved:false}; grab(e); } }
  else if(G.stage==='found'||G.stage==='rocket'||G.stage==='end'){ const [tx,ty]=G.stage==='end'?[scene.ex||0,scene.ey||0]:teddyPos(); if(!scene.aboard&&Math.abs(x-tx)<34&&Math.abs(y-ty)<42){ doHop(8); play('tap'); mood='happy'; moodT=now+900; } } }
function grab(e){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); }
function move(e){ if(!drag||!e.isPrimary) return; const [x,y]=pt(e); drag.x=x; drag.y=y; if(!drag.moved&&Math.hypot(x-drag.x0,y-drag.y0)*css>8) drag.moved=true; if(drag.b) hot=drag.moved?dropTub(x,y):-1; }
const dropTub=(x,y)=>{ const t=tubAt(x,y); return t>=0?t:tubAt(x,y-10); };
function up(e){ if(!drag||!e.isPrimary) return; const d=drag; drag=null; hot=-1; const [x,y]=pt(e);
  if(d.b){ if(!d.moved){ if(d.was){ sel=null; play('drop'); } return; } const t=dropTub(x,y), from=[x,y-12]; if(t>=0) attempt(d.b,t,from); else { sel=null; const b=d.b; b.state='busy'; fly(from,()=>pos(b),T(200),0,()=>{ b.state='pile'; play('drop'); },{b}); } }
  else { const [rx,ry]=rocketPos(), over=x>rx-14&&x<rx+ROCKET.w+14&&y>ry-12&&y<ry+ROCKET.h+16; if(!d.moved||over) placePiece(d.i,d.moved?[x,y-12]:null); else { const i=d.i; d.p.busy=true; fly([x,y-12],()=>slotPos(i),T(200),0,()=>{ d.p.busy=false; play('drop'); },{p:d.p}); } } }
function cancel(){ if(!drag) return; const d=drag; drag=null; hot=-1; if(d.b) sel=null; }
export function deselect(){ if(sel){ sel=null; return true; } return false; }
export function key(k){ if(G.paused) return false; if(G.stage==='sort'&&now>=lock&&!tubFlip){ if(k==='ArrowRight'||k==='ArrowLeft'||k==='ArrowUp'||k==='ArrowDown'){ const L=G.bricks.filter(active).sort((a,b)=>pos(a)[0]-pos(b)[0]); if(!L.length) return true; const i=L.indexOf(sel),s=k==='ArrowRight'||k==='ArrowDown'?1:-1; sel=L[i<0?0:(i+s+L.length)%L.length]; sel.lift=0; play('lift'); H().announce(COLOURS[sel.colour].name+' '+SHAPES[sel.shape].name.toLowerCase()+' brick'); return true; } if('1234'.includes(k)&&sel){ attempt(sel,+k-1); return true; } }
  if(G.stage==='rocket'&&!scene.done&&'123'.includes(k)&&tray[+k-1]&&!tray[+k-1].busy){ placePiece(+k-1); return true; } return false; }

/* ---------- sorting ---------- */
function fly(from,to,dur,arc,done,what,spin){ flights.push({from,to,t0:now,dur,arc:G.reduced?0:arc,done,spin,...what}); }
function attempt(b,t,from){ sel=null; const s=pos(b); from=from||[s[0],s[1]-7]; const r=tubRect(t), mouth=()=>[tubRect(t).x+21,tubRect(t).y+4];
  if(matches(b,G.phase,t)){ b.state='gone'; wake(); const n=sortedCount(), lastOne=n===G.bricks.length; misses={}; changed(); H().progress(progress(),left(1)+left(2)+left(3));
    fly(from,mouth,T(from[1]>r.y-20?110:300),from[1]>r.y-20?4:34,()=>{ landed=n; play(lastOne?'last':'pop',n); vib(lastOne?[30,40,60]:14); tubAnim[t]=1; tubFill[t].push([b.shape,b.colour]); puff(r.x+21,r.y+4,COLOURS[b.colour].l,7); if(n<=3) rule(); fixUp(); nextPhase(); },{b,shrink:true}); }
  else { b.state='busy'; const m=misses[b.id]=(misses[b.id]||0)+1; fly(from,()=>{ const p=mouth(); return [p[0],p[1]-10]; },T(200),16,()=>{ play('wrong'); vib(8); tubAnim[t]=-1; const p=mouth(); b.wob=now; fly([p[0],p[1]-10],()=>[mouth()[0],mouth()[1]-10],T(300),0,()=>fly([p[0],p[1]-10],()=>pos(b),T(280),26,()=>{ b.state='pile'; play('drop'); },{b}),{b,wob:true}); 
      const good=[0,1,2,3].findIndex(i=>matches(b,G.phase,i)); if(m>1) setTimeout(()=>{ if(G.stage==='sort') tubAnim[good]=1.4; },T(420));
      H().say(G.phase===1?`Not that tub. This brick is ${b.colour}.`:G.phase===2?`Not that tub. This one is a ${b.shape} ${b.shape==='wheel'?'piece':'brick'}.`:`Not that tub. This is a ${b.colour} ${b.shape}${b.shape==='wheel'?'':' brick'}.`); },{b}); } }
function nextPhase(){ if(G.stage!=='sort'||flights.some(f=>f.b)) return; if(!sortedCount()) return;
  const p=left(1)?1:left(2)?2:left(3)?3:4; if(p===G.phase) return;
  if(p===4) return foundTeddy(); G.phase=p; wake(); sel=drag=null; tubFlip=now+1; rule(); play('phase'); vib([12,50,12]); banner(p); changed(); }
function fixUp(){ const st=Math.floor(landed/G.bricks.length*10+1e-6); while(fixed<st){ fixed++; const f=FIXES(G.V)[fixed-1]; if(f){ play('fix'); sparkle(f[1],f[2]); } } }
const BEATS=[['ear',-20,-30,7,.6,'Look, a fluffy ear!'],['paw',17,28,8,.6,'A little paw! Who’s under there?'],['face',0,-14,17,.62,'A face! Keep going, nearly there.']];
function seen(dx,dy,r){ let n=0,o=0; for(let y=-r;y<=r;y+=3)for(let x=-r;x<=r;x+=3) if(x*x+y*y<=r*r){ n++; if(!brickAt(G.V.tx+dx+x,G.V.ty+dy+y,true)) o++; } return o/n; }
function checkBeats(){ if(G.phase<2) return; for(const [k,dx,dy,r,need,msg] of BEATS){ if(beats[k]||(k==='face'&&G.phase<3)) continue; if(seen(dx,dy,r)>=need){ beats[k]=1; changed(); play('peek'); wiggle=now+900; mood='blink'; moodT=now+260; sparkle(G.V.tx+dx,G.V.ty+dy); H().say(msg,3200); return; } } }

/* ---------- teddy found, rocket, launch ---------- */
function doHop(a){ hop=now; hopAmt=G.reduced?Math.min(3,a):a; }
function foundTeddy(){ G.stage='found'; scene={t:now}; fixed=10; landed=G.bricks.length; mood='happy'; moodT=now+1e9; doHop(12); play('found'); vib([20,60,20,60,40]); confetti(G.V.tx,G.V.ty-30,G.reduced?10:46); H().rule('You found teddy!'); H().progress(1); changed(); const id=scene; setTimeout(()=>{ if(scene===id) doHop(10); },700); setTimeout(()=>{ if(scene===id&&G.stage==='found') H().action('Build a rocket','rocket'); },1900); }
export function startRocket(resume){ G.stage='rocket'; fixed=10; scene={t:now,slide:resume?1:0,sliding:!resume}; mood='happy'; moodT=now+900; H().rule('Tap or drag each piece onto the rocket.'); H().progress(1); const rest=PIECES.filter(p=>!G.placed.includes(p.id)); tray=[0,1,2].map(i=>rest[i]?{...rest[i]}:null); scene.next=3; scene.rest=rest; if(!resume) play('phase'); changed(); if(!rest.length) rocketDone(); }
function placePiece(i,from){ const p=tray[i]; if(!p||p.busy) return; tray[i]=null; G.placed.push(p.id); const n=G.placed.length; changed(); fly(from||slotPos(i),()=>{ const [x,y]=rocketPos(); return [x+p.x+p.w/2,y+p.y+p.h/2]; },T(from?140:320),from?0:22,()=>{ p.on=true; scene.on=(scene.on||0)+1; play('piece',n-1); vib(16); const [x,y]=rocketPos(); puff(x+p.x+p.w/2,y+p.y+p.h/2,CREAM,8); doHop(4); if(n%4===0){ mood='happy'; moodT=now+700; } if(G.placed.length===PIECES.length&&!flights.some(f=>f.p)) rocketDone(); },{p,place:true}); 
  const nx=scene.rest[scene.next++]; if(nx) setTimeout(()=>{ if(G.stage==='rocket'){ tray[i]={...nx,born:now}; } },T(180)); }
function rocketDone(){ if(scene.done) return; scene.done=true; const id=scene; H().rule('Rocket ready! Helmet on, teddy.'); mood='happy'; moodT=now+1e9;
  setTimeout(()=>{ if(scene!==id) return; scene.helmet=true; play('peek'); sparkle(teddyPos()[0],teddyPos()[1]-20); doHop(8); },T(600));
  setTimeout(()=>{ if(scene!==id) return; scene.jump=now; play('lift'); },T(1700));
  setTimeout(()=>{ if(scene!==id) return; scene.aboard=true; const [x,y]=rocketPos(); play('pop',5); vib(20); puff(x+47,y+60,'#fff',14); H().rule('Teddy is aboard!'); H().action('Launch','launch'); },T(1700)+650); }
export function launch(){ G.stage='launch'; const id=scene={...scene,t:now,count:0}; H().rule('Hold on tight, teddy!'); [3,2,1].forEach((n,i)=>setTimeout(()=>{ if(scene===id){ scene.count=n; scene.ct=now; play('count'); vib(18); } },i*800+150)); setTimeout(()=>{ if(scene!==id) return; scene.count=0; scene.lift=now; H().liftoff(); play('count',true); play('launch'); vib([60,40,60,40,60,40,120,40,200]); },2550); }
function endScene(){ G.stage='end'; scene={t:now,ex:0,ey:0}; mood='happy'; moodT=now+1e9; play('space'); H().end(); }

/* ---------- little bits of joy ---------- */
function puff(x,y,k,n){ for(let i=0;i<(G.reduced?3:n);i++){ const a=Math.random()*6.28,v=20+Math.random()*50; bits2.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-25,g:140,k,s:1+(Math.random()*2|0),end:now+350+Math.random()*200}); } }
function sparkle(x,y){ pops.push({x,y,t:now}); }
function confetti(x,y,n){ const ks=['#e0483f','#3c7ce0','#f8c53a','#3fa856','#e67f92','#fff1d6']; for(let i=0;i<n;i++){ const a=-Math.PI/2+(Math.random()-.5)*2.4,v=70+Math.random()*130; bits2.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:150,k:ks[i%6],s:2+(i%2),end:now+1400+Math.random()*900}); } }

/* ---------- drawing ---------- */
const blit=(img,x,y)=>c.drawImage(img,Math.round(x),Math.round(y));
function frame(t){ raf=requestAnimationFrame(frame); const dt=Math.min(50,t-last||16); last=t; now+=dt; 
  if(!G.V) return; try{ draw(dt); }catch(e){ if(!G.err){ G.err=e; console.error(e); } } }
function draw(dt){ const V=G.V; c.setTransform(1,0,0,1,0,0);
  // finish flights
  for(const f of flights.slice()) if(now-f.t0>=f.dur){ flights.splice(flights.indexOf(f),1); f.done&&f.done(); }
  if(G.stage==='sort'&&now>beatCheck){ beatCheck=now+140; checkBeats(); }
  if(G.stage==='launch'||G.stage==='end') return drawLaunch(dt);
  const st=Math.floor((G.stage==='sort'||G.stage==='title'?landed/G.bricks.length:1)*10+1e-6), key=st+'|'+V.W+'|'+V.H+'|'+V.hudB; if(key!==bgKey){ bgKey=key; bg=canvas(V.W,V.H); drawRoom(bg.x,V,st/10); }
  c.drawImage(bg,0,0);
  if(scene.sliding){ scene.slide=Math.min(1,(now-scene.t)/T(700)); if(scene.slide===1) scene.sliding=false; }
  if(G.stage==='rocket') drawRocketSpot();
  drawTeddy();
  if(G.stage==='sort'||G.stage==='title'){ for(const b of G.bricks) if(b.awake&&b.li<1) b.li=Math.min(1,(b.li||0)+dt/400); drawPile(c,V,sel,drag,now); }
  if(G.stage==='sort') drawTubs(dt); else if(G.stage==='rocket'&&!scene.done) drawTray();
  drawFlights(); drawHeld(); drawBits(dt); }
export function drawPile(c,V,sel,drag,t=0,fresh){ const P=b=>b.abs?[V.tx+b.x,V.ty+b.y]:[V.cx+b.x,V.pileTop+b.y*V.pileH];
  const keep=fresh?Math.round(G.bricks.length*(1-t)):0, peak=fresh?(keep?G.bricks[keep-1].layer:0):top;
  for(const b of G.bricks){ if(b.layer>peak+DEPTH) continue; if(fresh&&b.id>=keep) break; if(!fresh&&(b.state!=='pile'||(b===sel))) continue; const s=brick(b.shape,b.colour,b.tilt); let [x,y]=P(b); if(b.nudge&&!fresh){ x+=Math.sin(b.nudge*18)*1.6*b.nudge; b.nudge=Math.max(0,b.nudge-.05); } x=Math.round(x-s.w/2); y=Math.round(y-s.h/2);
    const li=fresh?(b.layer===peak?1:0):b.awake?b.li:0; if(li>0){ c.globalAlpha=.32*li; c.drawImage(s.shade,x+1,y+3); c.globalAlpha=1; c.drawImage(s.img,x,y); } if(li<1){ c.globalAlpha=1-li; c.drawImage(s.nap,x,y); c.globalAlpha=1; } } }
// The pile as it was when p of it had been tidied (bricks are numbered from the bottom up)
export const drawPileFresh=(cx,V,p)=>drawPile(cx,V,null,null,p,true);
function drawHeld(){ if(sel&&sel.state==='pile'){ const s=brick(sel.shape,sel.colour,sel.tilt); let [x,y]=pos(sel); sel.lift=Math.min(1,(sel.lift||0)+.2); const dr=drag&&drag.moved; if(dr){ x=drag.x; y=drag.y-12; } else y-=6*sel.lift+(G.reduced?0:Math.round(Math.sin(now/260))); x=Math.round(x-s.w/2); y=Math.round(y-s.h/2); c.globalAlpha=.34; c.drawImage(s.shade,x+3,y+(dr?14:11)); c.globalAlpha=1; c.drawImage(s.lit,x-3,y-3); }
  if(drag&&drag.p&&drag.moved){ const q=piece(drag.p); blit(q.lit,drag.x-drag.p.w/2-3,drag.y-12-drag.p.h/2-3); } }
function drawFlights(){ for(const f of flights){ const k=clamp((now-f.t0)/f.dur,0,1),e=ease(k),to=f.to(); let x=f.from[0]+(to[0]-f.from[0])*e,y=f.from[1]+(to[1]-f.from[1])*e-Math.sin(k*Math.PI)*f.arc; if(f.wob&&!G.reduced) x+=Math.sin(k*Math.PI*5)*4*(1-k*.4);
  if(f.b){ const s=brick(f.b.shape,f.b.colour,f.b.tilt); c.save(); if(f.shrink&&k>.6){ c.beginPath(); c.rect(0,0,G.V.W,to[1]+3+(1-k)*30); c.clip(); y+=(k-.6)*20; } blit(s.img,x-s.w/2,y-s.h/2); c.restore(); }
  else blit(piece(f.p).img,x-f.p.w/2,y-f.p.h/2); } }
function drawTeddy(){ if(scene.aboard) return; const V=G.V; let [x,y]=teddyPos(); if(moodT&&now>moodT){ mood='open'; moodT=0; } if(!moodT&&!G.reduced&&Math.floor(now/90)%43===0){ mood='blink'; moodT=now+130; }
  let hy=0; const hk=(now-hop)/420; if(hop&&hk<1) hy=Math.sin(hk*Math.PI)*hopAmt; if(wiggle>now&&!G.reduced) x+=Math.round(Math.sin(now/45)*1.5);
  if(scene.jump){ const k=clamp((now-scene.jump)/650,0,1),[rx,ry]=rocketPos(); x+=(rx+47-x)*k; y+=(ry+58-y)*k; hy=Math.sin(k*Math.PI)*(G.reduced?6:46); }
  c.fillStyle='rgba(43,29,58,.28)'; if(!scene.jump) ell(c,x,y+34,30-hy*.5,6,'rgba(43,29,58,.28)'); const wave=G.stage==='found'&&!G.reduced?1+(Math.floor(now/220)%2)*2:0; blit(teddy(mood,!!scene.helmet,wave),x-TEDDY.cx,y-TEDDY.cy-hy); }
let tubArt={};
function drawTubs(dt){ const V=G.V; let p=G.phase,squash=1; if(tubFlip){ const k=(now-tubFlip)/T(620); if(k>=1) { tubFlip=0; tubFill=[[],[],[],[]]; } else { squash=Math.abs(Math.cos(k*Math.PI)); if(k<.5) p--; else tubFill=[[],[],[],[]]; } }
  const w=Math.min(V.W,204),mx=V.cx-(w>>1); rrect(c,mx,V.tubTop+20,w,V.H-V.tubTop+20,V.W>204?6:0,INK); rrect(c,mx,V.tubTop+21,w,V.H-V.tubTop+20,V.W>204?6:0,'#5a3f7e'); R(c,mx+4,V.tubTop+23,w-8,1,'#7d5cab');
  for(let i=0;i<4;i++){ const r=tubRect(i), ck=p===1?COLOUR_KEYS[i]:p===3?COMBOS[i][0]:null, sk=p===2?SHAPE_KEYS[i]:p===3?COMBOS[i][1]:null, id=p+'-'+i, art=tubArt[id]||(tubArt[id]=tubFace(r,ck,sk));
    let a=tubAnim[i],dx=0,dy=0; if(a>0){ dy=G.reduced?0:Math.round(Math.sin(a*Math.PI*2)*4*Math.min(1,a)); tubAnim[i]=Math.max(0,a-dt/320); } else if(a<0){ dx=G.reduced?0:Math.round(Math.sin(a*20)*2*-a); tubAnim[i]=Math.min(0,a+dt/420); }
    const W=Math.max(2,Math.round(r.w*squash)),x=r.x+((r.w-W)>>1)+dx,y=r.y+dy-(hot===i?3:0); if(hot===i||(sel&&!drag&&!G.reduced&&false)){ R(c,x-2,y-2,r.w+4,r.h+4,'#fff'); R(c,x-1,y-1,r.w+2,r.h+2,INK); }
    c.drawImage(art,x,y,W,r.h);
    const fill=tubFill[i]; if(fill.length&&squash>.95){ c.save(); c.beginPath(); c.rect(x+3,y-12,37,20); c.clip(); fill.slice(-2).forEach(([s,k],j)=>{ const b=brick(s,k,j?12:-12); blit(b.img,x+(j?26:15)-b.w/2,y-2-Math.min(3,fill.length)-(j?0:1)); }); c.restore(); R(c,x+3,y+8,37,1,INK); } } }
function tubFace(r,ck,sk){ const main=ck?COLOURS[ck]:{m:'#c79bd8',l:'#ecd2f5',d:'#8f62a6'}, o=canvas(r.w,r.h),x=o.x; x.drawImage(tub(r.w,r.h,main),0,0); rrect(x,2,14,39,49,3,INK); rrect(x,3,15,37,47,2,CREAM);
  const two=ck&&sk; if(sk){ const b=brick(sk,ck||'none',0), s=b.w>33?31/b.w:1; if(s<1){ const q=brick(sk,ck||'none',0).img; x.drawImage(q,4,0,31,22,6,two?18:21,31,22); R(x,36,two?21:24,1,16,INK); } else x.drawImage(b.img,Math.round((r.w-b.w)/2),two?16:20); }
  else { const e=EMBLEM[ck]; e.forEach((row,j)=>{ for(let i=0;i<9;i++) if(row[i]==='#') R(x,12+i*2+.5,24+j*2,2,2,ck==='yellow'?'#a8631a':COLOURS[ck].d); }); }
  if(two){ // colour badge word on the first line, shape word on the second
    drawText(x,COLOURS[ck].name,r.w/2-.5,45,INK,{align:.5}); const nm=SHAPES[sk].name; drawText(x,nm,r.w/2-.5,53,INK,{align:.5}); }
  else drawText(x,sk?SHAPES[sk].name:COLOURS[ck].name,r.w/2-.5,51,INK,{align:.5}); return o; }
function drawRocketSpot(){ const [x,y]=rocketPos(), flying=new Set(flights.filter(f=>f.place).map(f=>f.p.id)); ell(c,x+47,y+ROCKET.h+1,44,6,'rgba(43,29,58,.3)'); const pulse=G.reduced?1:.75+.25*Math.sin(now/300);
  for(const p of PIECES){ const on=G.placed.includes(p.id)&&!flying.has(p.id), q=piece(p); if(!on){ const aim=drag&&drag.p&&drag.p.id===p.id; c.globalAlpha=aim?1:pulse; blit(q.ghost,x+p.x,y+p.y); if(aim) blit(q.ghost,x+p.x,y+p.y); c.globalAlpha=1; } }
  for(const p of PIECES) if(G.placed.includes(p.id)&&!flying.has(p.id)) blit(piece(p).img,x+p.x,y+p.y); if(scene.aboard) blit(windowFace(),x+29+5,y+41+6); }
function drawTray(){ const V=G.V,w=Math.min(V.W,204),mx=V.cx-(w>>1); rrect(c,mx,V.tubTop,w,V.H-V.tubTop+20,V.W>204?6:0,INK); rrect(c,mx,V.tubTop+1,w,V.H-V.tubTop+20,V.W>204?6:0,'#5a3f7e'); 
  for(let i=0;i<3;i++){ const [x,y]=slotPos(i); rrect(c,x-30,y-27,60,54,4,INK); rrect(c,x-29,y-26,58,52,3,'#7d5cab'); const p=tray[i]; if(!p||p.busy||(drag&&drag.p===p&&drag.moved)) continue; const q=piece(p), k=p.born?clamp((now-p.born)/T(200),0,1):1, held=drag&&drag.p===p; if(held) blit(q.lit,x-p.w/2-3,y-p.h/2-6); else blit(q.img,x-p.w/2,y-p.h/2+(1-k)*10); } }
function drawBits(dt){ const s=dt/1000; bits2=bits2.filter(b=>b.end>now); for(const b of bits2){ b.vy+=b.g*s; b.x+=b.vx*s; b.y+=b.vy*s; R(c,b.x,b.y,b.s,b.s,b.k); }
  pops=pops.filter(p=>now-p.t<650); for(const p of pops){ const k=(now-p.t)/650,r=3+k*11; for(let i=0;i<8;i++){ const a=i*Math.PI/4; const l=k<.6?3:1; R(c,p.x+Math.cos(a)*r-1,p.y+Math.sin(a)*r-1,l,l,i%2?'#fff':'#ffe68a'); } } }

function drawLaunch(dt){ const V=G.V,[rx,ry]=rocketPos(); let alt=0,cam=0,fade=0;
  if(scene.lift){ const s=(now-scene.lift)/1000, D=G.reduced?1.8:6; if(G.reduced){ alt=s*30; fade=clamp(s/1.4,0,1); } else { alt=s<4?26*s*s*s*.9:26*64*.9+(s-4)*1100*(1-(s-4)/6); cam=Math.max(0,alt-Math.min(alt,24)); } if(s>=D){ endScene(); } }
  const end=G.stage==='end'; if(end) cam=2940; const sh=scene.lift&&!G.reduced&&!end?Math.max(0,1-(now-scene.lift)/3200)*2.4:0, sx=Math.round((Math.random()-.5)*2*sh);
  cam=Math.round(cam); drawSky(c,V,cam,now,G.reduced); if(cam<V.H+20){ if(!bg||bgKey!=='L'+V.W+V.H){ bgKey='L'+V.W+V.H; bg=canvas(V.W,V.H); drawRoom(bg.x,V,1); } c.drawImage(bg,sx,cam); }
  if(fade&&!end){ c.globalAlpha=fade; drawSky(c,V,2940,now,true); c.globalAlpha=1; }
  if(end) return drawEnd(dt);
  const x=rx+sx, y=ry-alt+cam+(scene.count?Math.round(Math.sin(now/30)*.5):0);
  if(scene.lift){ const n=G.reduced?1:4; for(let i=0;i<n;i++) bits2.push({x:x+40+Math.random()*14,y:y+ROCKET.h+8,vx:(Math.random()-.5)*(alt<60?190:40),vy:alt<60?10+Math.random()*20:90+Math.random()*70,g:-20,k:['#fff','#fff1d6','#d9d3ee'][Math.random()*3|0],s:3+(Math.random()*4|0),end:now+500+Math.random()*600}); }
  drawBits(dt);
  if(scene.lift){ const fl=14+Math.round(Math.random()*8); ell(c,x+47,y+ROCKET.h+fl*.55,11,fl,'#e8733a'); ell(c,x+47,y+ROCKET.h+fl*.4,8,fl*.72,'#f8c53a'); ell(c,x+47,y+ROCKET.h+fl*.25,4,fl*.4,'#fff'); }
  else ell(c,x+47,ry+ROCKET.h+1,44,6,'rgba(43,29,58,.3)');
  for(const p of PIECES) blit(piece(p).img,x+p.x,y+p.y); blit(windowFace(),x+34,y+47);
  if(scene.count){ const k=(now-scene.ct)/800, s=G.reduced?8:k<.12?10:8; drawText(c,String(scene.count),V.cx-50,V.ty-34,'#ffe08a',{scale:s,align:.5,outline:INK}); } }
// Teddy and the rocket have landed on the moon. Everything stands on ground that is always above the card.
function drawEnd(dt){ const V=G.V, m=H().endBox(), x0=m.left/css, x1=m.right/css, ground=Math.round(m.bottom/css)-7, cx=Math.round((x0+x1)/2), t=now-scene.t, still=G.reduced, inn=still?1:ease(clamp(t/1300,0,1)), out=still?1:clamp((t-1500)/650,0,1);
  const ex=cx+58, ey=Math.max(18,ground-114); ell(c,ex,ey,14,14,INK); ell(c,ex,ey,13,13,'#3c7ce0'); ell(c,ex-4,ey-4,6,4,'#3fa856'); ell(c,ex+5,ey+5,5,4,'#3fa856'); R(c,ex-2,ey+9,7,2,'#eef6ff');
  const mr=Math.max(260,V.W*1.1); ell(c,cx,ground-9+mr,mr,mr,INK); ell(c,cx,ground-8+mr,mr,mr,'#cfd4ea'); ell(c,cx,ground-4+mr,mr,mr,'#b9bfdc'); for(const [a,w] of [[-104,9],[-4,7],[96,8]]) ell(c,cx+a,ground+3,w,2.2,'#9aa1c6');
  const rx=cx-86, ry=ground-ROCKET.h-1-Math.round((1-inn)*(ground+30)); ell(c,rx+47,ground-1,40*inn+2,4,'rgba(43,29,58,.35)');
  if(inn<1&&t>60){ const fl=9+Math.random()*7; ell(c,rx+47,ry+ROCKET.h+fl*.5,8,fl,'#e8733a'); ell(c,rx+47,ry+ROCKET.h+fl*.3,5,fl*.6,'#ffe08a'); } for(const p of PIECES) blit(piece(p).img,rx+p.x,ry+p.y); if(!out) blit(windowFace(),rx+34,ry+47);
  let hy=0; const hk=(now-hop)/420; if(hop&&hk<1) hy=Math.sin(hk*Math.PI)*hopAmt; const tx=Math.round(rx+47+(cx+46-rx-47)*ease(out)), ty=ground-36; scene.ex=tx; scene.ey=ty;
  if(out){ if(!scene.out){ scene.out=1; play('pop',4); } if(out===1&&scene.out===1){ scene.out=2; play('drop'); puff(tx,ground,'#eef0fb',10); } ell(c,tx,ground-1,28,4,'rgba(43,29,58,.35)'); blit(teddy('happy',true,still?1:1+(Math.floor(now/260)%2)*2),tx-TEDDY.cx,ty-TEDDY.cy-hy-(still?0:Math.sin(out*Math.PI)*22)); }
  scene.box=[rx,ry,cx+46+34-rx,ground-ry]; drawBits(dt); }

// Read-only helpers for the automated tests in tests/
export const debug={cost:()=>{ const t=performance.now(); wake(); const a=performance.now(); layout(1,G.size); const b=performance.now(); return {wakeMs:+(a-t).toFixed(1),newPileMs:Math.round(b-a)}; },seen:()=>Object.fromEntries(BEATS.map(b=>[b[0],seen(b[1],b[2],b[3])])),state:()=>({stage:G.stage,phase:G.phase,sorted:sortedCount(),landed,sel:sel&&sel.id,locked:now<lock||!!tubFlip,busy:flights.length,beats:{...beats},placed:G.placed.length,err:G.err&&String(G.err.stack),box:scene.box&&scene.box.map(v=>v*css)}),
 spots:()=>G.bricks.filter(active).map(b=>{ const s=brick(b.shape,b.colour,b.tilt),[bx,by]=pos(b); let vis=0,all=0,sx=0,sy=0; const free=[]; for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++) if(s.hit(x,y)){ all++; const X=Math.round(bx-s.w/2)+x,Y=Math.round(by-s.h/2)+y; if(brickAt(X+.5,Y+.5,true)===b){ vis++; sx+=X; sy+=Y; free.push([X,Y]); } } const mx=sx/vis,my=sy/vis; free.sort((p,q)=>Math.hypot(p[0]-mx,p[1]-my)-Math.hypot(q[0]-mx,q[1]-my)); const f=free[0]; return {id:b.id,colour:b.colour,shape:b.shape,vis:vis/all,x:f?(f[0]+.5)*css:null,y:f?(f[1]+.5)*css:null,w:s.w*css,h:s.h*css,tub:[0,1,2,3].filter(i=>matches(b,G.phase,i))}; }),
 tub:i=>{ const r=tubRect(i); return [(r.x+21)*css,(r.y+34)*css]; }, tray:()=>tray.map((p,i)=>p&&!p.busy?[slotPos(i)[0]*css,slotPos(i)[1]*css]:null), rocket:()=>{ const [x,y]=rocketPos(); return [(x+47)*css,(y+60)*css]; }};
