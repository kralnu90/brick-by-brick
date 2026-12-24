// All pixel art is drawn by this code at 1 canvas pixel = 1 art pixel, then scaled up in whole steps.
import { drawText } from './font.js';
export const INK='#2b1d3a', CREAM='#fff1d6';
export const COLOURS={
  red:   {name:'Red',   m:'#e0483f',l:'#ff8f78',d:'#a02a42',e:CREAM},
  blue:  {name:'Blue',  m:'#3c7ce0',l:'#86bdff',d:'#274f9e',e:CREAM},
  yellow:{name:'Yellow',m:'#f8c53a',l:'#ffec9a',d:'#c98527',e:'#6b3a1e'},
  green: {name:'Green', m:'#3fa856',l:'#93e07c',d:'#22704f',e:CREAM}};
export const SHAPES={long:{name:'Long',w:38,h:22},square:{name:'Square',w:26,h:26},slope:{name:'Slope',w:32,h:27},wheel:{name:'Wheel',w:27,h:27}};
export const COLOUR_KEYS=Object.keys(COLOURS), SHAPE_KEYS=Object.keys(SHAPES);

export function canvas(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); const x=c.getContext('2d',{willReadFrequently:w<200&&h<200}); x.imageSmoothingEnabled=false; c.x=x; return c; }
export function R(c,x,y,w,h,col){ c.fillStyle=col; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h)); }
export function ell(c,cx,cy,rx,ry,col){ c.fillStyle=col; for(let y=Math.ceil(cy-ry);y<=cy+ry;y++){ const t=1-((y-cy)/(ry+.2))**2; if(t<0)continue; const w=Math.sqrt(t)*rx; const a=Math.round(cx-w),b=Math.round(cx+w); c.fillRect(a,y,b-a+1,1);} }
export function poly(c,pts,col){ // scanline fill, no smoothing
  c.fillStyle=col; const ys=pts.map(p=>p[1]); for(let y=Math.min(...ys);y<=Math.max(...ys);y++){ const xs=[]; for(let i=0;i<pts.length;i++){ const [x1,y1]=pts[i],[x2,y2]=pts[(i+1)%pts.length]; if(y1===y2){ if(y===y1) xs.push(x1,x2); } else if(y>=Math.min(y1,y2)&&y<=Math.max(y1,y2)) xs.push(x1+(x2-x1)*(y-y1)/(y2-y1)); } if(xs.length){ const a=Math.round(Math.min(...xs)),b=Math.round(Math.max(...xs)); c.fillRect(a,y,b-a+1,1);} } }
export function rrect(c,x,y,w,h,r,col){ c.fillStyle=col; for(let i=0;i<h;i++){ const d=i<r?r-i:i>=h-r?r-(h-1-i):0; const k=d?Math.round(r-Math.sqrt(Math.max(0,r*r-(d-.5)**2))):0; c.fillRect(x+k,y+i,w-2*k,1);} }
export function bits(c,rows,x,y,col,map){ rows.forEach((r,j)=>{ for(let i=0;i<r.length;i++){ const ch=r[i]; if(ch==='.'||ch===' ')continue; c.fillStyle=map&&map[ch]||col; c.fillRect(Math.round(x)+i,Math.round(y)+j,1,1);} }); }
// Grow a silhouette by one pixel in a flat colour, behind the sprite.
export function outlined(src,col,n=1){ const o=canvas(src.width+2*n,src.height+2*n), t=silhouette(src,col); for(let dx=-n;dx<=n;dx++)for(let dy=-n;dy<=n;dy++) if(Math.abs(dx)+Math.abs(dy)<=n+(n>1?1:0)) o.x.drawImage(t,n+dx,n+dy); o.x.drawImage(src,n,n); return o; }
export function silhouette(src,col){ const t=canvas(src.width,src.height); t.x.drawImage(src,0,0); t.x.globalCompositeOperation='source-in'; R(t.x,0,0,t.width,t.height,col); return t; }

/* ---------- colour emblems: every colour also has its own picture ---------- */
export const EMBLEM={
 red:   ['.##...##.','####.####','#########','#########','#########','.#######.','..#####..','...###...','....#....'],
 blue:  ['....#....','....#....','...###...','..#####..','.#######.','.##.####.','.##..###.','..#####..','...###...'],
 yellow:['....#....','.#..#..#.','...###...','..#####..','#########','..#####..','...###...','.#..#..#.','....#....'],
 green: ['......###','...######','..#####.#','.####.##.','.###.###.','.##.####.','.#.####..','#.####...','#........']};

/* ---------- bricks: chunky peg-and-badge toy blocks ---------- */
function rawBrick(shape,k){
  const p=COLOURS[k]||{m:'#cbb9a4',l:'#efe2cd',d:'#957f74'}, {w,h}=SHAPES[shape], o=canvas(w,h), c=o.x;
  const peg=(x,y,pw=6)=>{ R(c,x,y,pw,5,INK); R(c,x+1,y+1,pw-2,4,p.l); };
  let at;
  if(shape==='long'||shape==='square'){
    const n=shape==='long'?4:3, gap=(w-n*6)/(n+.0); for(let i=0;i<n;i++) peg(Math.round(gap/2+i*(6+gap)),0);
    rrect(c,0,3,w,h-3,2,INK); R(c,1,4,w-2,h-6,p.m); R(c,2,h-2,w-4,1,p.d);
    R(c,1,4,w-2,2,p.l); R(c,1,4,1,h-11,p.l); R(c,1,h-7,w-2,5,p.d); R(c,1,h-7,w-2,1,INK+'55'); R(c,1,4,1,1,INK);R(c,w-2,4,1,1,INK);
    at=[w/2,(4+h-7)/2+1];
  } else if(shape==='slope'){
    peg(2,0,8);
    poly(c,[[0,4],[11,4],[31,20],[31,26],[0,26]],INK); poly(c,[[1,5],[10,5],[30,21],[30,25],[1,25]],p.m);
    for(let i=0;i<4;i++) poly(c,[[1,5+i],[10,5+i],[30,21+i],[30,21+i]],i<3?p.l:p.d);
    for(let i=0;i<20;i++) R(c,11+i,5+Math.round(i*.8),1,4,p.l); poly(c,[[1,9],[10,9],[30,25],[1,25]],p.m); poly(c,[[1,21],[25,21],[30,25],[1,25]],p.d);
    R(c,1,8,9,1,p.d); at=[9,16];
  } else {
    ell(c,13,13,13,13,INK); ell(c,13,14,12,11.5,p.d); ell(c,13,12,12,11,p.m);
    for(let i=0;i<8;i++){ const a=i*Math.PI/4+.39; R(c,13+Math.cos(a)*10.5-1,12+Math.sin(a)*9.6-1,3,3,p.d); }
    ell(c,13,12,8.2,7.6,INK); ell(c,13,12,7.2,6.6,p.l); at=[13,12.5]; o.hub=true;
  }
  return {o,at,p};
}
function scale2x(id,w,h){ // edge-aware doubling so turned bricks keep crisp pixel edges
  const s=new Uint32Array(id), d=new Uint32Array(w*h*4), g=(x,y)=>s[Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x))];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const P=g(x,y),A=g(x,y-1),B=g(x+1,y),C=g(x-1,y),D=g(x,y+1),i=(y*2*w*2)+x*2; d[i]=C===A&&C!==D&&A!==B?A:P; d[i+1]=A===B&&A!==C&&B!==D?B:P; d[i+2*w]=D===C&&D!==B&&C!==A?C:P; d[i+2*w+1]=B===D&&B!==A&&D!==C?D:P; }
  return d; }
function turn(src,deg){
  if(!deg) return src; const w=src.width,h=src.height; let W=w,H=h,d=new Uint32Array(src.x.getImageData(0,0,w,h).data.buffer);
  for(let i=0;i<3;i++){ d=scale2x(d,W,H); W*=2; H*=2; }
  const a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a), ow=Math.ceil(Math.abs(w*co)+Math.abs(h*si))+1, oh=Math.ceil(Math.abs(w*si)+Math.abs(h*co))+1, o=canvas(ow,oh), im=o.x.createImageData(ow,oh), t=new Uint32Array(im.data.buffer);
  for(let y=0;y<oh;y++)for(let x=0;x<ow;x++){ const X=x+.5-ow/2,Y=y+.5-oh/2, sx=Math.floor((X*co+Y*si+w/2)*8), sy=Math.floor((-X*si+Y*co+h/2)*8); if(sx>=0&&sy>=0&&sx<W&&sy<H) t[y*ow+x]=d[sy*W+sx]; }
  o.x.putImageData(im,0,0); return o; }
const brickCache={};
// Returns the sprite, a white-outlined version, a shadow, a sleeping version, its size and a hit test
export function brick(shape,colour,deg=0){
  const key=shape+colour+deg; if(brickCache[key]) return brickCache[key];
  const {o,at,p}=rawBrick(shape,colour), img=o.width&&turn(o,deg), out=canvas(img.width,img.height); out.x.drawImage(img,0,0);
  if(EMBLEM[colour]){ const a=deg*Math.PI/180, dx=at[0]-o.width/2, dy=at[1]-o.height/2; const ex=Math.round(img.width/2+dx*Math.cos(a)-dy*Math.sin(a)-4.5), ey=Math.round(img.height/2+dx*Math.sin(a)+dy*Math.cos(a)-4.5); bits(out.x,EMBLEM[colour],ex,ey,o.hub?(colour==='yellow'?p.e:p.d):p.e); }
  // Asleep: flat dusk grey, eyes shut, no badge. Reads as 'not yet' without needing colour.
  const nap=()=>{ const q=EMBLEM[colour]?brick(shape,'none',deg).img:out,t=canvas(out.width,out.height); t.x.drawImage(img,0,0); t.x.globalCompositeOperation='source-atop'; t.x.globalAlpha=.55; t.x.drawImage(q,0,0); t.x.globalAlpha=1; R(t.x,0,0,t.width,t.height,'rgba(70,56,104,.66)'); t.x.globalCompositeOperation='source-over'; const a=deg*Math.PI/180,dx=at[0]-o.width/2,dy=at[1]-o.height/2; bits(t.x,['#...#.#...#','#...#.#...#','.###...###.'],Math.round(img.width/2+dx*Math.cos(a)-dy*Math.sin(a)-5.5),Math.round(img.height/2+dx*Math.sin(a)+dy*Math.cos(a)-1.5),'#cdbfe6'); return t; };
  const alpha=out.x.getImageData(0,0,out.width,out.height).data;
  return brickCache[key]={img:out,lit:outlined(outlined(out,'#ffffff',2),INK),shade:silhouette(out,'#2b1d3a'),get nap(){ return this._n||(this._n=nap()); },w:out.width,h:out.height,hit:(x,y)=>x>=0&&y>=0&&x<out.width&&y<out.height&&alpha[((y|0)*out.width+(x|0))*4+3]>0};
}

/* ---------- teddy ---------- */
export const TEDDY={w:76,h:84,cx:38,cy:46}; // cx,cy is the point placed on the rug
const F='#c98548',FL='#e2a869',FD='#96582f',PAD='#f3cf9c';
function ball(c,x,y,rx,ry,m=F,l=FL,d=FD){ ell(c,x,y,rx+1,ry+1,INK); ell(c,x,y,rx,ry,d); ell(c,x-.6,y-1,rx-1,ry-1.4,m); ell(c,x-rx*.32,y-ry*.42,rx*.45,ry*.36,l); }
const teddyCache={};
export function teddy(mood='open',helmet=false,wave=0){
  const key=mood+helmet+wave; if(teddyCache[key]) return teddyCache[key];
  const o=canvas(TEDDY.w,TEDDY.h), c=o.x, X=38;
  ball(c,X-20,16,8,8); ell(c,X-20,17,4,4,PAD); ball(c,X+20,16,8,8); ell(c,X+20,17,4,4,PAD); // ears
  if(wave) ball(c,X+25,44-wave*3,6,9); else ball(c,X+22,55,7,10);
  ball(c,X-22,55,7,10);
  ball(c,X,60,19,18); ell(c,X,63,12,12,PAD); R(c,X,52,1,4,FD);R(c,X,58,1,3,FD);R(c,X,63,1,3,FD); // tummy seam
  ball(c,X-17,73,10,8.5); ball(c,X+17,73,10,8.5);
  for(const s of [-17,17]){ ell(c,X+s,75,4.5,3.6,PAD); R(c,X+s-5,69,2,2,PAD); R(c,X+s-1,68,2,2,PAD); R(c,X+s+3,69,2,2,PAD); }
  ball(c,X,31,24,20); // head
  ell(c,X,38,11,8,PAD); // muzzle
  // scarf
  R(c,X-16,49,33,6,INK); R(c,X-15,50,31,4,'#8a5cc2'); R(c,X-15,50,31,1,'#b994e8'); R(c,X+7,53,9,12,INK); R(c,X+8,54,7,10,'#8a5cc2'); R(c,X+8,58,7,2,'#ffe08a'); R(c,X-9,50,3,4,'#ffe08a');
  ell(c,X,34,4,2.4,INK); R(c,X-2,33,2,1,'#a48bb5'); R(c,X,36,1,3,INK);
  bits(c,['#.......#','##.....##','.#######.'],X-4,39,INK);
  if(mood==='happy'){ bits(c,['...###...','..#####..','.##...##.'],X-15,26,INK); bits(c,['...###...','..#####..','.##...##.'],X+7,26,INK); }
  else if(mood==='blink'){ R(c,X-14,29,7,2,INK); R(c,X+8,29,7,2,INK); }
  else for(const s of [-11,11]){ ell(c,X+s,28,3.2,4.2,INK); R(c,X+s-2,25,2,3,'#fff'); R(c,X+s+1,30,1,1,'#fff'); }
  ell(c,X-17,36,3,2,'#ef9a86'); ell(c,X+17,36,3,2,'#ef9a86');
  // a mended patch on one ear side of the head
  R(c,X+9,14,8,7,INK); R(c,X+10,15,6,5,'#7fb8c9'); R(c,X+11,16,1,1,CREAM); R(c,X+14,18,1,1,CREAM);
  if(helmet){ // glass bubble helmet
    const g=canvas(TEDDY.w,TEDDY.h); ell(g.x,X,29,33,29,INK); ell(g.x,X,29,32,28,'#f4f7ff'); ell(g.x,X,29,30,26,'#9fc4f0'); g.x.globalCompositeOperation='destination-out'; ell(g.x,X,29,29,25,'#000'); 
    ell(c,X,29,29,25,"rgba(159,206,255,.12)"); c.drawImage(g,0,0);
    for(let i=0;i<9;i++) R(c,X-24+(i>5?1:0)+Math.round((i-4)**2*.18),13+i,3,1,'#fff'); R(c,X-24,26,2,4,'#fff');
    R(c,X-19,52,39,7,INK); R(c,X-18,53,37,5,'#e8ecf8'); R(c,X-18,56,37,2,'#aab4d4'); R(c,X-3,53,6,5,'#e0483f');
  }
  return teddyCache[key]=o;
}
// Small helmeted face for the rocket window
export function windowFace(){ if(teddyCache.win) return teddyCache.win; const o=canvas(26,26),c=o.x; ell(c,12.5,12.5,12.5,12.5,'#1d2a5c'); 
  for(const s of [-7,7]){ ell(c,12.5+s,6,3.6,3.6,INK); ell(c,12.5+s,6,2.6,2.6,F); } ell(c,12.5,15,10,8.6,INK); ell(c,12.5,15,9,7.6,F); ell(c,12.5,18,5,3.6,PAD); R(c,7,12,3,4,INK); R(c,16,12,3,4,INK); R(c,7,12,1,1,'#fff'); R(c,16,12,1,1,'#fff'); R(c,11,16,4,2,INK); R(c,10,19,1,1,INK);R(c,11,20,4,1,INK);R(c,15,19,1,1,INK);
  R(c,4,6,2,4,'#dff0ff');R(c,6,4,3,2,'#dff0ff'); return teddyCache.win=o; }

/* ---------- tubs ---------- */
export function tub(w,h,main){ const o=canvas(w,h),c=o.x,p=main||{m:'#e9cfa6',l:'#fff1d6',d:'#b98f68'};
  rrect(c,0,0,w,12,3,INK); rrect(c,1,1,w-2,10,3,p.d); R(c,4,3,w-8,6,'#3a2850'); // open mouth
  poly(c,[[1,8],[w-2,8],[w-4,h-1],[3,h-1]],INK); poly(c,[[2,9],[w-3,9],[w-5,h-2],[4,h-2]],p.m); R(c,1,8,w-2,4,INK); R(c,2,9,w-4,2,p.l); R(c,5,h-4,w-10,2,p.d); return o; }

/* ---------- small menu icons, 12x12 ---------- */
export const ICONS={
 gear:['.....##.....','.#.####.#...','###....###..','.##....##...','###.##.####.','##.####.###.','##.####.###.','###.##.####.','.##....##...','###....###..','.#.####.#...','.....##.....'],
 more:['............','............','............','............','.##..##..##.','.##..##..##.','.##..##..##.','............','............','............','............','............'],
 help:['...#####....','..##...##...','..##...##...','.......##...','......##....','.....##.....','.....##.....','............','.....##.....','.....##.....','............','............'],
 news:['.....##.....','.....##.....','....####....','############','.##########.','..########..','...######...','..########..','..###..###..','.##......##.','............','............'],
 people:['...####.....','..######....','..######....','...####.....','............','..######....','.########...','##########..','##########..','##########..','............','............'],
 mail:['............','###########.','##.......##.','#.##...##.#.','#...###...#.','#.........#.','#.........#.','#.........#.','###########.','............','............','............'],
 heart:['............','.###...###..','#####.#####.','###########.','###########.','###########.','.#########..','..#######...','...#####....','....###.....','.....#......','............'],
 update:['....#####...','..###...##..','.##......##.','.##.........','######......','.####...##..','..##...####.','......######','.........##.','.##......##.','..##...###..','...#####....'],
 install:['.....##.....','.....##.....','.....##.....','.....##.....','..##.##.##..','...######...','....####....','.....##.....','.##......##.','.##......##.','.##########.','............'],
 play:['..##........','..####......','..######....','..########..','..#########.','..#########.','..########..','..######....','..####......','..##........','............','............'],
 pause:['............','.###...###..','.###...###..','.###...###..','.###...###..','.###...###..','.###...###..','.###...###..','.###...###..','.###...###..','............','............'],
 home:['.....#......','....###.....','...#####....','..#######...','.#########..','###########.','..#######...','..##...##...','..##...##...','..##...##...','............','............'],
 again:['............','....#####.#.','...##...###.','..##....###.','..##...####.','..##........','..##.....##.','...##...##..','....#####...','............','............','............'],
 rocket:['.....##.....','....####....','...######...','...##..##...','...##..##...','...######...','..########..','.##########.','.##.####.##.','.#..####..#.','.....##.....','.....##.....']};
export function iconURL(name,col=INK){ const o=canvas(12,12); bits(o.x,ICONS[name],0,0,col); return o.toDataURL(); }

/* ---------- title logo built from blocks ---------- */
export function logo(){ const o=canvas(172,92),c=o.x, ks=['red','yellow','blue','green'];
  const word=(s,x,y,sc,off)=>{ const cols=[]; let i=0,cx=x; for(const ch of s){ const k=COLOURS[ks[(i+++off)%4]]; for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-2,-2],[2,-2],[-2,2],[2,2],[0,4],[-2,4],[2,4]]) drawText(c,ch,cx+dx,y+dy,INK,{scale:sc}); cols.push([ch,cx,k]); cx+=6*sc-(ch==='I'?2*sc:0); }
    for(const [ch,px,k] of cols){ drawText(c,ch,px,y+2,k.d,{scale:sc}); drawText(c,ch,px,y,k.m,{scale:sc}); const t=canvas(o.width,o.height); drawText(t.x,ch,px,y,k.l,{scale:sc}); for(let r=0;r<7;r++) c.drawImage(t,0,y+r*sc,o.width,1,0,y+r*sc,o.width,1); } };
  word('BRICK',18,4,5,0); word('BRICK',18,54,5,2);
  rrect(c,70,40,32,14,3,INK); rrect(c,71,41,30,12,3,CREAM); drawText(c,'BY',86,44,INK,{align:.5}); return o; }
