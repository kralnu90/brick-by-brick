// Menus, settings, saving, installing and updating. The game is in game.js.
import { VERSION,CHANGES } from './version.js';
import { canvas,brick,teddy,iconURL,logo,COLOUR_KEYS,SHAPE_KEYS } from './art.js';
import * as Game from './game.js';
import { G } from './game.js';
import { snapshot,SNAP,piece,PIECES } from './room.js';
import { unlock,setLevels,play } from './audio.js';

const $=s=>document.querySelector(s), KEY='brickbybrick.save', SKEY='brickbybrick.settings';
const store={get(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } },set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} },del(k){ try{ localStorage.removeItem(k); }catch(e){} }};
const SET=Object.assign({music:35,sfx:75,musicOn:true,sfxOn:true,vibrate:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches},store.get(SKEY)||{});
let screen='title', panels=[], sayT, bannerT, guard=false, installEvt=null, waiting=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/mac/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);

function applySettings(){ setLevels({music:SET.music/100,sfx:SET.sfx/100,musicOn:SET.musicOn,sfxOn:SET.sfxOn}); G.vibrate=SET.vibrate; G.reduced=SET.reduced; document.documentElement.classList.toggle('reduced',SET.reduced); store.set(SKEY,SET); }

/* ---------- hooks the game calls ---------- */
let ruleText='';
const showRule=()=>{ $('#msg').textContent=ruleText; $('#msg').classList.remove('say'); };
const hooks={
  measure(){ const probe=v=>{ const d=document.createElement('i'); d.style.cssText=`position:fixed;visibility:hidden;height:${v}`; document.body.append(d); const h=d.getBoundingClientRect().height; d.remove(); return h; }; return {top:probe('var(--st)')+104,bottom:probe('var(--sb)')}; },
  endBox(){ const e=$('#end'),l=e.offsetLeft-(getComputedStyle(e).transform==='none'?0:e.offsetWidth/2); return e.offsetTop>40?{left:0,right:innerWidth,bottom:e.offsetTop}:{left:0,right:l,bottom:innerHeight-14}; }, // the space the card leaves free
  rule(t){ ruleText=t; clearTimeout(sayT); showRule(); },
  say(t,ms=2300){ clearTimeout(sayT); $('#msg').textContent=t; $('#msg').classList.add('say'); sayT=setTimeout(showRule,ms); },
  announce(t){ $('#live').textContent=t; },
  progress(p,n0=0){ const n=Math.floor(p*100+1e-6); $('#meter i').style.width=n+'%'; $('#meter span').textContent=`Room tidy: ${n}%`+(G.size>60&&n0?` · ${n0.toLocaleString('en-GB')} left`:''); $('#meter').setAttribute('aria-valuenow',n); },
  banner(p){ const b=$('#banner'); b.className=''; b.innerHTML=['','Sort by colour<small>Bright bricks first. The sleepy ones underneath wake up later.</small>','Now sort by shape','Last bricks: colour and shape together'][p]+'<div></div>'; const d=b.lastChild; const list=p===1?COLOUR_KEYS.map(k=>['square',k]):p===2?SHAPE_KEYS.map(k=>[k,'none']):Game.COMBOS.map(([k,s])=>[s,k]); for(const [s,k] of list) d.append(sprite(brick(s,k).img,2)); b.hidden=true; void b.offsetWidth; b.hidden=false; clearTimeout(bannerT); bannerT=setTimeout(()=>{ b.className='out'; bannerT=setTimeout(()=>b.hidden=true,260); },p===1?3200:2000); },
  action(label,what){ const a=$('#action'); a.innerHTML=''; const i=document.createElement('b'); i.className='ic'; i.style.backgroundImage=`url(${iconURL('rocket')})`; a.append(i,label); a.className='btn primary big'; a.hidden=false; a.onclick=()=>{ a.hidden=true; play('tap'); if(what==='rocket') Game.startRocket(); else { $('#pauseBtn').hidden=true; Game.launch(); } }; },
  save(){ store.set(KEY,Game.saveState()); }, touch(){ unlock(); if(!$('#banner').hidden&&!$('#banner').className){ clearTimeout(bannerT); $('#banner').className='out'; bannerT=setTimeout(()=>$('#banner').hidden=true,260); } },
  liftoff(){ $('#hud').hidden=true; },
  end(){ store.del(KEY); $('#hud').hidden=true; const c=$('#ba'); [c.width,c.height]=SNAP; $('#baRange').value=0; slide(); $('#end').hidden=false; screen='end'; }};
// 0 is Before (buried), 100 is After (clean), and in between you watch the room being tidied.
function slide(){ const v=+$('#baRange').value; snapshot($('#ba').getContext('2d'),v/100,Game.drawPileFresh); $('#baRange').setAttribute('aria-valuetext',v===0?'Before':v===100?'After':v+'% tidy'); }
const slideTo=v=>{ $('#baRange').value=v; slide(); }, drag=e=>{ const r=$('#ba').getBoundingClientRect(); slideTo(Math.round((e.clientX-r.left-12)/(r.width-24)*100)); };
$('#baRange').addEventListener('input',slide); $('#baL').onclick=()=>slideTo(0); $('#baR').onclick=()=>slideTo(100);
$('#ba').addEventListener('pointerdown',e=>{ $('#ba').setPointerCapture(e.pointerId); drag(e); }); $('#ba').addEventListener('pointermove',e=>{ if($('#ba').hasPointerCapture(e.pointerId)) drag(e); });
const sprite=(img,s)=>{ const c=canvas(img.width,img.height); c.x.drawImage(img,0,0); c.style.width=img.width*s+'px'; c.style.height=img.height*s+'px'; return c; };

/* ---------- screens ---------- */
const hasSave=()=>{ const s=store.get(KEY); return s&&s.v===1&&Array.isArray(s.gone)&&(s.gone.length||s.stage!=='sort')?s:null; };
function clearScreens(){ $('#title').hidden=$('#end').hidden=$('#hud').hidden=$('#action').hidden=$('#banner').hidden=true; clearTimeout(bannerT); clearTimeout(sayT); }
function goTitle(){ closeAll(); clearScreens(); screen='title'; const s=hasSave(); if(s){ try{ Game.loadState(s,true); }catch(e){ store.del(KEY); Game.newRoom(); } } else Game.newRoom(); G.stage='title'; $('#title').hidden=false; drawTitle(); }
function drawTitle(){ const s=hasSave(); $('#playBtn span').textContent=s?'Continue':'Play'; const t=$('#titleTiles'); t.innerHTML=''; if(s) t.append(tile('again','New room',()=>open('size'))); t.append(tile('help','How to Play',()=>open('how')),tile('gear','Settings',()=>open('settings')),tile('more','More',()=>open('more'))); if(!standalone()&&(installEvt||iOS)) t.append(tile('install','Install',install)); t.classList.toggle('two',t.children.length>3); $('#ver').textContent='v'+VERSION; }
function begin(fresh,size=60){ closeAll(); clearScreens(); if(fresh) store.del(KEY); const s=fresh?null:hasSave(); $('#hud').hidden=false; $('#pauseBtn').hidden=false; screen='game'; ensureGuard(); let ok=false; if(s) try{ Game.loadState(s); ok=true; }catch(e){ store.del(KEY); } if(!ok) Game.newRoom(size); if(G.stage==='sort') Game.start(); G.paused=false; }
function tile(ic,label,fn){ const b=document.createElement('button'); b.className='btn tile'; b.innerHTML=`<b class="ic" style="background-image:url(${iconURL(ic)})"></b><span></span>`; b.lastChild.textContent=label; b.onclick=()=>{ unlock(); play('tap'); fn(); }; return b; }

/* ---------- panels, with one Back rule everywhere ---------- */
const P={
 size:['How many bricks?',b=>{ const d=el('div','stack sizes'); const go=n=>()=>{ const s=hasSave(); s?confirmBox('Start a new room?','Your half-tidied room will be cleared away.','New room',()=>begin(true,n)):begin(true,n); };
   for(const [n,name,note] of [[60,'Cosy room','A short tidy-up'],[300,'Big pile','Settle in for a while'],[1000,'Ridiculous pile','The most there is. It saves as you go']]){ const x=btn('',go(n),n===60?'primary':''); x.innerHTML='<b></b><span></span><small></small>'; x.children[0].textContent=n.toLocaleString('en-GB'); x.children[1].textContent=name; x.children[2].textContent=note; d.append(x); } b.append(d); }],
 pause:['Paused',b=>{ const d=el('div','stack'); d.append(btn('Resume',back,'primary')); const t=el('div','tiles'); t.append(tile('gear','Settings',()=>open('settings')),tile('help','How to Play',()=>open('how')),tile('again','Restart room',()=>confirmBox('Restart the room?','All the bricks will be tipped back out.','Restart',()=>begin(true,G.size))),tile('home','Main menu',goTitle)); d.append(t); b.append(d); }],
 more:['More',b=>{ const t=el('div','tiles'); t.append(tile('news','What’s New',()=>open('news')),tile('people','Credits',()=>open('credits')),tile('mail','Review',()=>open('review')),tile('heart','Support',()=>open('support')),tile('update','Get Latest Version',()=>open('latest'))); b.append(t); const p=el('p'); p.textContent='Brick by Brick v'+VERSION; p.style.cssText='margin:18px 0 0;text-align:center'; b.append(p); }],
 how:['How to Play',b=>{ const g=el('div','how'); const row=(c,t)=>{ const p=el('div'); p.textContent=t; g.append(c,p); };
   row(sprite(brick('square','red').lit,2),'Tap a bright brick, then tap its tub. Or drag it in.'); row(sprite(brick('square','blue').nap,2),'Bright bricks are ready to sort. Sleepy ones, eyes shut, are tucked under and wake up later.'); row(sprite(brick('long','blue').img,2),'First, sort by colour. Each colour has its own picture too.'); row(sprite(brick('slope','none').img,2),'Next, sort by shape. Colour won’t matter.'); row(sprite(brick('wheel','green').img,2),'Last, match the colour and the shape together.'); row(sprite(teddy('happy'),1),'Someone is under all those bricks. Dig them out!'); row(sprite(piece(PIECES[7]).img,1.5),'Then build a rocket and launch teddy into space.'); b.append(g);
   const p=el('p'); p.textContent='There’s no timer and you can’t lose. Bigger piles have more layers to dig through. A wrong tub just hands the brick back.'; b.append(p); if(matchMedia('(hover:hover)').matches){ const k=el('p'); k.textContent='Keyboard: arrow keys pick a brick, 1 to 4 pick a tub, Esc pauses.'; b.append(k); } }],
 settings:['Settings',b=>{ const vol=(name,k,on)=>{ const s=el('div','set'),l=el('label'); l.textContent=name; l.htmlFor='s_'+k; const i=el('input'); i.type='range'; i.id='s_'+k; i.min=0; i.max=100; i.value=SET[k]; i.oninput=()=>{ SET[k]=+i.value; if(!SET[on]&&SET[k]) t.click(); applySettings(); }; i.onchange=()=>play('pop',2); const t=toggle(on,name); s.append(l,t,i); b.append(s); };
   vol('Music','music','musicOn'); vol('Sound effects','sfx','sfxOn');
   const sw=(name,k,note)=>{ const s=el('div','set'),l=el('span'); l.textContent=name; s.append(l,toggle(k,name)); if(note){ const n=el('small'); n.textContent=note; s.append(n); } b.append(s); };
   sw('Vibration','vibrate',navigator.vibrate?'A tiny buzz when a brick clicks home.':'This device or browser can’t vibrate, so this won’t do anything here.'); sw('Reduced motion','reduced','Calmer animations. No shaking or flying confetti.');
   b.append(btn('Reset save data',()=>confirmBox('Reset save data?','This clears your room and your settings.','Reset',()=>{ store.del(KEY); store.del(SKEY); screen='title'; location.reload(); }),'danger')); }],
 news:['What’s New',b=>{ for(const [v,t] of CHANGES){ const h=el('h3'),p=el('p'); h.textContent='v'+v; p.textContent=t; b.append(h,Array.isArray(t)?list(t):p); } }],
 credits:['Credits',b=>{ b.innerHTML='<img class="logo" src="icons/kralnu-logo.png" width="112" height="112" alt="Kralnu Games logo"><p style="text-align:center">Brick by Brick<br>by Kralnu Games</p><p>Ideas, design and testing by Kris. Built with Claude, an AI by Anthropic. Produced with Muse, an AI by Meta.</p><p>The pixel art, lettering, music and sounds were all made for this game. Nothing third-party is used.</p><p><a href="https://kralnugames.com" target="_blank" rel="noopener">kralnugames.com</a><br><a href="mailto:hello@kralnugames.com">hello@kralnugames.com</a></p>'; }],
 review:['Review',b=>{ b.innerHTML='<p>Tell us what felt good and what didn’t. It opens an email to hello@kralnugames.com.</p>'; const a=el('a','btn'); a.href='mailto:hello@kralnugames.com?subject='+encodeURIComponent('Brick by Brick v'+VERSION+' feedback'); a.textContent='Write an email'; b.append(a); }],
 support:['Support',b=>{ b.innerHTML='<p>Enjoying the game? You can support Kralnu Games on Ko-fi.</p>'; const a=el('a','btn'); a.href='https://ko-fi.com/kralnu90'; a.target='_blank'; a.rel='noopener'; a.textContent='ko-fi.com/kralnu90'; b.append(a); }],
 latest:['Get Latest Version',b=>{ const p=el('p'); p.textContent='You have v'+VERSION+'. Checking…'; b.append(p); const go=btn('Reload the latest copy',async()=>{ go.disabled=true; p.textContent='Downloading a fresh copy…'; const why=await getLatest(); if(why){ p.textContent=why; go.textContent='Try again'; go.disabled=false; } }); b.append(go); const n=el('p'); n.style.marginTop='14px'; n.textContent='Your room and settings are kept.'; b.append(n); online().then(v=>{ if(go.disabled) return; p.textContent=!v?`You have v${VERSION}. Couldn’t check for a newer one, there may be no connection.`:newer(v)?`You have v${VERSION}. Version ${v} is ready.`:`You have v${VERSION}, the latest version.`; }); }],
 install:['Install',b=>{ b.innerHTML='<p>To put Brick by Brick on your home screen:</p><ul><li>Tap the Share button in Safari.</li><li>Choose “Add to Home Screen”.</li></ul>'; }]};
const el=(t,c)=>{ const e=document.createElement(t); if(c) e.className=c; return e; };
const list=t=>{ const u=el('ul'); for(const x of t){ const l=el('li'); l.textContent=x; u.append(l); } return u; };
const btn=(t,f,c)=>{ const b=el('button','btn '+(c||'')); b.textContent=t; b.onclick=()=>{ unlock(); play('tap'); f(); }; return b; };
function toggle(k,name){ const b=el('button','btn tog'); b.setAttribute('role','switch'); b.setAttribute('aria-label',name); const d=()=>{ b.textContent=SET[k]?'On':'Off'; b.setAttribute('aria-checked',!!SET[k]); }; d(); b.onclick=()=>{ SET[k]=!SET[k]; applySettings(); d(); unlock(); play('tap'); if(k==='vibrate'&&SET[k]&&navigator.vibrate) navigator.vibrate(30); }; return b; }
function render(){ const top=panels[panels.length-1]; $('#veil').hidden=!top; G.paused=!!top; if(!top) return; $('#pTitle').textContent=top.title; const b=$('#pBody'); b.innerHTML=''; top.draw(b); b.scrollTop=0; $('#panel').focus({preventScroll:true}); }
function open(name){ panels.push({title:P[name][0],draw:P[name][1],name}); ensureGuard(); render(); }
function confirmBox(title,text,yes,fn){ panels.push({title,draw(b){ const p=el('p'); p.textContent=text; const d=el('div','stack'); d.append(btn(yes,fn,'danger'),btn('Keep it as it is',back)); b.append(p,d); }}); ensureGuard(); render(); }
function closeAll(){ panels=[]; render(); }
function back(){ if(panels.length){ panels.pop(); render(); } else if(screen==='game'){ if(G.stage!=='launch') open('pause'); } else if(screen==='end') goTitle(); else return false; return true; }
// The phone's own Back button does the same as ours
function ensureGuard(){ if(!guard){ history.pushState({g:1},''); guard=true; } }
addEventListener('popstate',()=>{ guard=false; if(back()){ if(panels.length||screen!=='title') ensureGuard(); } else if(screen==='title') history.back(); });
addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(!(screen==='game'&&!panels.length&&Game.deselect())) back(); return; } if(panels.length&&e.key==='Tab'){ const f=[...$('#panel').querySelectorAll('button,a,input')],a=document.activeElement; if(e.shiftKey&&(a===f[0]||a===$('#panel'))){ f[f.length-1].focus(); e.preventDefault(); } else if(!e.shiftKey&&a===f[f.length-1]){ f[0].focus(); e.preventDefault(); } return; } if(screen==='game'&&!panels.length){ unlock(); if(Game.key(e.key)) e.preventDefault(); } });
$('#back').onclick=()=>{ play('tap'); back(); }; $('#veil').onclick=e=>{ if(e.target.id==='veil') back(); };
$('#pauseBtn').onclick=()=>{ unlock(); play('tap'); open('pause'); };
$('#playBtn').onclick=()=>{ unlock(); play('tap'); hasSave()?begin(false):open('size'); }; $('#again').onclick=()=>{ unlock(); play('tap'); begin(true,G.size); }; $('#endHome').onclick=()=>{ play('tap'); goTitle(); };
const suspend=()=>{ if(screen==='game'&&G.stage!=='end') hooks.save(); }; addEventListener('pagehide',suspend); document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });

/* ---------- install and updates ---------- */
addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=e; if(screen==='title') drawTitle(); }); addEventListener('appinstalled',()=>{ installEvt=null; if(screen==='title') drawTitle(); });
async function install(){ if(installEvt){ const e=installEvt; e.prompt(); await e.userChoice; installEvt=null; drawTitle(); } else open('install'); }
const newer=v=>{ const a=String(v).split('.').map(Number),b=VERSION.split('.').map(Number); for(let i=0;i<3;i++) if((a[i]||0)!==(b[i]||0)) return (a[i]||0)>(b[i]||0); return false; };
async function online(){ try{ const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'}); return r.ok?(await r.json()).version:null; }catch(e){ return null; } }
// Updating never deletes the copy you have. The new one is fully downloaded first, and only then do we switch over.
// Returns nothing when it worked (the page reloads), or a plain sentence saying why it didn't.
const NOSIGNAL='No connection right now. Your game still works offline.', FAILED='That download didn’t finish. Your game is unchanged.';
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('too slow')),ms))]);
const installed=w=>new Promise((yes,no)=>{ const look=()=>{ if(w.state==='redundant') no(Error('install failed')); else if(w.state!=='installing') yes(w); }; w.addEventListener('statechange',look); look(); });
let updating=null;
const getLatest=()=>updating||(updating=runUpdate().finally(()=>{ updating=null; }));
async function runUpdate(){ suspend(); const v=await within(online(),10000).catch(()=>null); if(!v&&!waiting) return NOSIGNAL;
  try{ const reg=await navigator.serviceWorker?.getRegistration();
    if(reg){ if(!waiting) await within(reg.update(),20000); const w=waiting||reg.waiting||reg.installing;
      if(w){ await within(installed(w),60000); if(w.state!=='activated'){ const swapped=new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true})); w.postMessage('go'); await within(swapped,10000); } }
      else if(newer(v)) return 'The new version is still on its way out. Try again in a few minutes.';
      else if(reg.active){ const ch=new MessageChannel(), done=new Promise((yes,no)=>{ ch.port1.onmessage=e=>e.data?yes():no(Error('refresh failed')); }); reg.active.postMessage('refresh',[ch.port2]); await within(done,60000); } }
    else { const all=[location.pathname,...performance.getEntriesByType('resource').map(r=>r.name).filter(u=>u.startsWith(location.origin)&&!u.includes('version.json'))]; await within(Promise.all([...new Set(all)].map(u=>fetch(u,{cache:'reload'}).then(r=>{ if(!r.ok) throw Error(u); return r.blob(); }))),60000); }
  }catch(e){ return await online()?FAILED:NOSIGNAL; }
  suspend(); location.reload(); return ''; }
const offer=()=>{ if(!updating) $('#update').hidden=false; }; $('#updNo').onclick=()=>$('#update').hidden=true;
$('#updBtn').onclick=async()=>{ const s=$('#update span'),b=$('#updBtn'); if(b.disabled) return; b.disabled=true; s.textContent='Downloading the new version…'; const why=await getLatest(); if(why){ s.textContent=why; b.textContent='Try again'; b.disabled=false; } };
if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').then(reg=>{ const see=w=>{ if(w&&navigator.serviceWorker.controller){ waiting=w; offer(); } }; see(reg.waiting); reg.addEventListener('updatefound',()=>{ const w=reg.installing; w&&w.addEventListener('statechange',()=>{ if(w.state==='installed') see(w); else if(w===waiting) waiting=null; }); }); }).catch(()=>{}); }
online().then(v=>{ if(v&&newer(v)) offer(); });

/* ---------- go ---------- */
document.querySelectorAll('[data-ic]').forEach(e=>e.style.backgroundImage=`url(${iconURL(e.dataset.ic)})`);
$('#logo').getContext('2d').drawImage(logo(),0,0);
applySettings(); Game.init($('#cv'),hooks); goTitle(); if(document.fonts) document.fonts.load('18px "Brick Pixel"').catch(()=>{});
window.BBB={debug:Game.debug,G,version:VERSION};
