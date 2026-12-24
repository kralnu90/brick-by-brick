// The playroom, the rocket and the sky.
import { canvas,R,ell,poly,rrect,bits,outlined,silhouette,INK,CREAM,COLOURS,EMBLEM,teddy,TEDDY } from './art.js';

// Work out where everything goes for a screen of W x H art pixels.
export function makeView(W,H,hudB,safeB){
  const cx=W>>1, tubTop=H-safeB-69, floorY=Math.max(hudB+52,Math.min(tubTop-140,tubTop-Math.min(170,Math.round((tubTop-hudB)*.68))));
  const pileTop=floorY-30, trackY=floorY+7, trackH=tubTop-5-trackY, tw=Math.min(W-8,186);
  return {W,H,cx,hudB,safeB,tubTop,floorY,pileTop,pileH:tubTop-4-pileTop,trackX:cx-(tw>>1),trackW:tw,trackY,trackH,tx:cx,ty:trackY+(trackH>>1)-1};
}
// Things that get put right as the room is tidied: [progress needed, x, y]
export const FIXES=V=>[[.1,V.cx-72,V.floorY-10],[.2,V.cx+2,V.floorY-34],[.3,V.cx-46,V.floorY-32],[.4,V.cx+54,V.floorY-26],[.5,V.cx-72,V.floorY-32],[.6,V.cx+66,V.floorY-42],[.7,V.cx-46,V.floorY-10],[.8,V.cx,V.hudB+8],[.9,V.cx+30,V.floorY-60]];

export function drawRoom(c,V,prog){
  const {W,H,cx,floorY:fy,hudB,tubTop}=V, st=Math.floor(prog*10+1e-6), on=n=>st>=n;
  // wall
  R(c,0,0,W,fy,'#83bab6');
  for(let y=4,j=0;y<fy-18;y+=16,j++) for(let x=(cx%24)-24+(j%2)*12;x<W;x+=24){ R(c,x,y+1,3,1,'#9accc6'); R(c,x+1,y,1,3,'#9accc6'); }
  R(c,0,fy-17,W,17,'#f0dcb8'); R(c,0,fy-18,W,1,INK); R(c,0,fy-17,W,2,'#fff1d6'); for(let x=cx%14;x<W;x+=14) R(c,x,fy-14,1,10,'#d9bd93'); R(c,0,fy-4,W,3,'#d9bd93'); R(c,0,fy-1,W,1,INK);
  // floorboards
  for(let y=fy,j=0;y<H;y+=13,j++){ R(c,0,y,W,13,j%2?'#dcab78':'#d5a16c'); R(c,0,y+12,W,1,'#b57f52'); for(let x=(cx+j*37)%74-74;x<W;x+=74){ R(c,x,y,1,12,'#b57f52'); R(c,x+20,y+5,9,1,'#c8935f'); } }
  R(c,0,fy,W,3,'#a87448');
  sides(c,V,on);
  // bunting
  if(fy-hudB>58){ const by=hudB+4, cols=['#e0483f','#f8c53a','#3c7ce0','#3fa856'];
    for(let i=0;i<9;i++){ const x=cx-88+i*20, sag=on(8)?Math.round(6-((i-4)**2)*.36):Math.round(i*2.4-2), k=cols[i%4]; R(c,x,by+sag,20,1,INK); poly(c,[[x+3,by+sag],[x+16,by+sag],[x+9,by+sag+13]],INK); poly(c,[[x+5,by+sag+1],[x+14,by+sag+1],[x+9,by+sag+10]],k); } }
  // window
  const wh=Math.min(74,fy-22-(hudB+(fy-hudB>58?18:4))), wy=fy-24-wh, wx=cx-24, ww=48;
  if(wh>16){ R(c,wx-2,wy-2,ww+4,wh+4,INK); R(c,wx-1,wy-1,ww+2,wh+2,'#fff1d6'); R(c,wx+2,wy+2,ww-4,wh-4,INK); R(c,wx+3,wy+3,ww-6,wh-6,on(2)?'#9fe0f5':'#7f9cc0');
    if(on(2)){ rrect(c,wx+8,wy+(wh*.45|0),16,5,2,'#fff'); rrect(c,wx+12,wy+(wh*.45|0)-3,8,5,2,'#fff'); ell(c,wx+36,wy+11,4,4,'#ffe68a'); }
    R(c,wx+23,wy+2,2,wh-4,'#fff1d6'); R(c,wx+2,wy+(wh>>1),ww-4,2,'#fff1d6');
    const cw=on(2)?9:20; for(const s of [0,1]){ const x=s?wx+ww+2-cw:wx-2; R(c,x,wy-3,cw,wh+7,INK); R(c,x+1,wy-2,cw-2,wh+5,'#e67f92'); for(let i=2;i<cw-2;i+=4) R(c,x+i,wy-2,1,wh+5,'#b9566f'); if(on(2)) R(c,x+1,wy+wh-8,cw-2,3,'#ffe08a'); }
    R(c,wx-7,wy-5,ww+14,3,INK); R(c,wx-6,wy-5,ww+12,2,'#a8703f'); R(c,wx-4,wy+wh+2,ww+8,4,INK); R(c,wx-3,wy+wh+3,ww+6,2,'#fff1d6'); }
  // picture above the shelf (only where the wall is tall enough)
  const py=fy-88; if(py>hudB+18){ c.save(); const t=canvas(34,30); R(t.x,2,2,30,26,INK); R(t.x,3,3,28,24,'#f8c53a'); R(t.x,5,5,24,20,'#2c2a6b'); ell(t.x,14,16,5,5,'#e8ecf8'); R(t.x,11,14,2,2,'#aab4d4'); R(t.x,16,17,2,2,'#aab4d4'); for(const [a,b] of [[8,8],[23,9],[25,18],[21,22]]) R(t.x,a,b,1,1,'#fff'); if(on(3)) c.drawImage(t,cx-76,py); else for(let x=0;x<34;x+=2) c.drawImage(t,x,0,2,30,cx-76+x,py+Math.round(x*.22),2,30); c.restore();
    R(c,cx+44,py+4,34,22,INK); R(c,cx+45,py+5,32,20,'#fff1d6'); bits(c,EMBLEM.red,cx+48,py+10,'#e0483f'); bits(c,EMBLEM.yellow,cx+60,py+10,'#c98527'); }
  // toy shelf: four cubes that fill up again
  const sx=cx-88, sy=fy-42; R(c,sx,sy,60,48,INK); R(c,sx+1,sy+1,58,46,'#c98a55'); R(c,sx+1,sy+1,58,3,'#ecb87f');
  for(let i=0;i<4;i++) { const x=sx+4+(i%2)*27,y=sy+5+(i>>1)*21; R(c,x,y,25,18,INK); R(c,x+1,y+1,23,17,'#7a4b3a'); R(c,x+1,y+1,23,3,'#5d3730'); }
  if(on(1)){ const x=sx+8,y=sy+27; for(const [i,k,h] of [[0,'#e0483f',14],[1,'#f8c53a',11],[2,'#3c7ce0',15],[3,'#3fa856',12]]){ R(c,x+i*4,y+17-h,4,h,INK); R(c,x+i*4,y+18-h,3,h-1,k);} }
  if(on(3)){ ell(c,sx+43,sy+14,7.5,7.5,INK); ell(c,sx+43,sy+14,6.5,6.5,'#e0483f'); ell(c,sx+43,sy+14,2.5,6.5,CREAM); R(c,sx+39,sy+10,2,2,'#ff8f78'); }
  if(on(5)){ const x=sx+9,y=sy+8; R(c,x,y,14,14,INK); R(c,x+1,y+1,12,12,'#8fb3c9'); R(c,x+3,y+3,3,3,CREAM); R(c,x+8,y+3,3,3,CREAM); R(c,x+4,y+4,1,1,INK); R(c,x+9,y+4,1,1,INK); R(c,x+3,y+9,8,2,INK); R(c,x+6,y-2,2,2,'#e0483f'); }
  if(on(7)){ const x=sx+35,y=sy+29; ell(c,x+8,y+9,8,5.5,INK); ell(c,x+8,y+9,7,4.5,'#f8c53a'); ell(c,x+12,y+3,4.8,4.8,INK); ell(c,x+12,y+3,3.8,3.8,'#f8c53a'); R(c,x+13,y+2,1,2,INK); R(c,x+16,y+4,3,2,'#e8733a'); }
  // side table, lamp and chair
  const tx=cx+36, ty=fy-20; R(c,tx+4,ty+4,5,24,INK); R(c,tx+42,ty+4,5,24,INK); R(c,tx+5,ty+5,3,22,'#a8703f'); R(c,tx+43,ty+5,3,22,'#a8703f'); R(c,tx,ty-3,52,9,INK); R(c,tx+1,ty-2,50,5,'#ecb87f'); R(c,tx+1,ty+3,50,2,'#a8703f');
  if(on(6)){ c.fillStyle='rgba(255,236,154,.28)'; ell(c,tx+31,ty-18,22,20,'rgba(255,236,154,.28)'); } R(c,tx+26,ty-6,11,4,INK); R(c,tx+27,ty-5,9,2,'#8a5cc2'); R(c,tx+30,ty-12,3,7,INK); poly(c,[[tx+26,ty-25],[tx+36,ty-25],[tx+41,ty-11],[tx+21,ty-11]],INK); poly(c,[[tx+27,ty-24],[tx+35,ty-24],[tx+39,ty-12],[tx+23,ty-12]],on(6)?'#ffec9a':'#a493b8');
  if(on(4)){ R(c,tx+3,ty-11,15,9,INK); R(c,tx+4,ty-10,13,3,'#3c7ce0'); R(c,tx+4,ty-6,13,3,'#e0483f'); R(c,tx+5,ty-8,12,1,CREAM); } else { R(c,tx+6,ty-6,12,4,INK); R(c,tx+7,ty-5,10,2,'#3c7ce0'); }
  if(on(9)){ const y=ty-3; R(c,tx+42,y-7,7,7,INK); R(c,tx+43,y-6,5,5,CREAM); R(c,tx+44,y-13,1,7,'#3fa856'); R(c,tx+46,y-11,1,5,'#3fa856'); ell(c,tx+44,y-14,2,2,'#e0483f'); ell(c,tx+47,y-12,1.6,1.6,'#f8c53a'); }
  track(c,V);
  // sunshine across the rug
  if(on(2)){ const a=.10+.012*st; poly(c,[[cx-20,fy+6],[cx+20,fy+6],[cx+58,tubTop-20],[cx-6,tubTop-20]],`rgba(255,240,170,${a})`); }
  // gloom lifts as the room comes back
  if(st<10){ c.fillStyle=`rgba(62,44,92,${(.34*(1-st/10)).toFixed(3)})`; c.fillRect(0,0,W,H); }
}
function track(c,V){ const {trackX:x,trackY:y,trackW:w,trackH:h,tx,ty}=V;
  const ring=(i,r,k)=>rrect(c,x+i,y+i,w-2*i,h-2*i,Math.max(2,r-i),k);
  ring(0,26,INK); ring(1,26,'#efc78d'); ring(3,26,'#a8703f'); ring(4,26,'#efc78d'); ring(7,26,'#a8703f'); ring(8,26,'#efc78d'); ring(10,26,INK);
  for(let i=28;i<w-28;i+=22){ R(c,x+i,y+1,1,9,'#a8703f'); R(c,x+i,y+h-10,1,9,'#a8703f'); } for(let i=28;i<h-26;i+=22){ R(c,x+1,y+i,9,1,'#a8703f'); R(c,x+w-10,y+i,9,1,'#a8703f'); }
  ring(11,26,'#fff1d6'); ring(15,26,'#6d45a8'); ring(17,26,'#9a72cf'); 
  // rug pattern: moons, stars and one big middle star
  const star=(X,Y,r,k)=>{ const p=[]; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r; p.push([X+Math.cos(a)*q,Y+Math.sin(a)*q]); } c.fillStyle=k; for(let yy=Math.floor(Y-r);yy<=Y+r;yy++) for(let xx=Math.floor(X-r);xx<=X+r;xx++){ let ins=false; for(let i=0,j=9;i<10;j=i++){ const [xi,yi]=p[i],[xj,yj]=p[j]; if((yi>yy)!==(yj>yy)&&xx<(xj-xi)*(yy-yi)/(yj-yi)+xi) ins=!ins; } if(ins) c.fillRect(xx,yy,1,1); } };
  const mid=y+(h>>1); ell(c,tx,mid,52,Math.min(48,h/2-22),'#b592e0'); star(tx,mid,Math.min(46,h/2-24),'#ffe08a');
  for(const [a,b] of [[-1,-1],[1,1]]){ const X=tx+a*(w/2-32),Y=mid+b*(h/2-31); ell(c,X,Y,8,8,'#ffe08a'); ell(c,X+4,Y-2,7,7,'#9a72cf'); } for(const [a,b] of [[1,-1],[-1,1]]) star(tx+a*(w/2-32),mid+b*(h/2-31),8,CREAM);
}
// Where the toy train is on its track, t from 0 to 1
export function trackPos(V,t){ const i=5,x=V.trackX+i,y=V.trackY+i,w=V.trackW-2*i-1,h=V.trackH-2*i-1,r=20, sw=w-2*r,sh=h-2*r,arc=Math.PI*r/2; let d=((t%1)+1)%1*(2*sw+2*sh+4*arc);
  const seg=[[sw,s=>[x+r+s,y]],[arc,s=>[x+w-r+Math.sin(s/r)*r,y+r-Math.cos(s/r)*r]],[sh,s=>[x+w,y+r+s]],[arc,s=>[x+w-r+Math.cos(s/r)*r,y+h-r+Math.sin(s/r)*r]],[sw,s=>[x+w-r-s,y+h]],[arc,s=>[x+r-Math.sin(s/r)*r,y+h-r+Math.cos(s/r)*r]],[sh,s=>[x,y+h-r-s]],[arc,s=>[x+r-Math.cos(s/r)*r,y+r-Math.sin(s/r)*r]]];
  for(const [l,f] of seg){ if(d<=l) return f(d); d-=l; } return [x+r,y]; }
export function drawTrain(c,V,t){ const per=2*(V.trackW+V.trackH); ['#e0483f','#f8c53a','#3c7ce0'].forEach((k,i)=>{ const [x,y]=trackPos(V,t-i*14/per).map(Math.round); R(c,x-6,y+3,13,3,'rgba(43,29,58,.35)'); R(c,x-6,y-7,13,11,INK); R(c,x-5,y-6,11,9,k); R(c,x-5,y-6,11,2,'rgba(255,255,255,.45)'); if(i===0){ R(c,x-2,y-12,5,6,INK); R(c,x-1,y-11,3,5,'#fff1d6'); } else R(c,x-3,y-4,7,3,'rgba(43,29,58,.45)'); }); }

// Extra furniture that only wide screens have room for.
function sides(c,V,on){ const {W,cx,floorY:fy}=V; if(W<236) return;
  // left: bed
  let x=cx-196,y=fy-34; R(c,x,y,88,20,INK); R(c,x+1,y+1,86,18,'#a8703f'); R(c,x+1,y+1,86,3,'#ecb87f'); R(c,x+2,y+16,84,92,INK); R(c,x+3,y+17,82,90,'#5d8fd6'); R(c,x+3,y+17,82,26,'#fff1d6'); rrect(c,x+22,y+20,44,17,5,INK); rrect(c,x+23,y+21,42,15,5,'#fff'); R(c,x+3,y+43,82,3,INK); R(c,x+3,y+46,82,6,'#86bdff');
  for(let i=0;i<9;i++) bits(c,['..#..','.###.','#####','.###.','..#..'],x+12+(i%3)*28,y+60+(i/3|0)*14,'#86bdff'); R(c,x,y+104,88,12,INK); R(c,x+1,y+105,86,9,'#a8703f'); R(c,x+1,y+105,86,2,'#ecb87f');
  // right: bookcase
  x=cx+104; y=fy-78; R(c,x,y,58,84,INK); R(c,x+1,y+1,56,82,'#c98a55'); R(c,x+1,y+1,56,3,'#ecb87f'); const bk=['#e0483f','#3c7ce0','#f8c53a','#3fa856','#8a5cc2','#e67f92'];
  for(let j=0;j<3;j++){ const Y=y+6+j*26; R(c,x+4,Y,50,22,INK); R(c,x+5,Y+1,48,21,'#7a4b3a'); const n=on(2+j*3)?10:4; for(let i=0;i<n;i++){ const h=13+((i*7+j*5)%6); R(c,x+6+i*4.6,Y+22-h,5,h,INK); R(c,x+6+i*4.6,Y+23-h,4,h-1,bk[(i+j*2)%6]); } }
  // beanbag
  x=cx+136; y=fy+74; ell(c,x,y+10,30,20,INK); ell(c,x,y+9,29,19,'#2f9a94'); ell(c,x-3,y+2,22,13,'#4fc4b8'); ell(c,x-4,y+4,14,8,'#2f9a94'); 
  if(W<420) return;
  // door on the far left, plant and wardrobe on the far right
  x=cx-256; y=fy-86; R(c,x,y,46,86,INK); R(c,x+1,y+1,44,85,'#fff1d6'); R(c,x+4,y+4,38,82,INK); R(c,x+5,y+5,36,81,'#d98a5c'); R(c,x+10,y+11,26,28,'#b96f45'); R(c,x+10,y+46,26,32,'#b96f45'); ell(c,x+36,y+44,2,2,'#ffe08a');
  x=cx+176; y=fy-92; R(c,x,y,66,98,INK); R(c,x+1,y+1,64,96,'#e9cfa6'); R(c,x+1,y+1,64,4,'#fff1d6'); R(c,x+32,y+8,2,86,INK); for(const a of [6,38]){ R(c,x+a,y+12,22,34,'#cda878'); R(c,x+a,y+54,22,34,'#cda878'); } R(c,x+28,y+46,2,8,INK); R(c,x+36,y+46,2,8,INK);
  // toy chest
  x=cx-232; y=fy+112; R(c,x,y,70,44,INK); R(c,x+1,y+1,68,14,'#ff8f78'); R(c,x+1,y+15,68,28,'#e0483f'); R(c,x+1,y+15,68,2,INK); bits(c,EMBLEM.yellow,x+30,y+24,'#ffec9a');
  if(W<560) return; x=cx+266; y=fy+6; R(c,x-12,y-10,25,22,INK); R(c,x-11,y-9,23,20,'#d98a5c'); for(const [a,b] of [[-12,-26],[10,-30],[0,-40],[-6,-20],[14,-18]]){ ell(c,x+a,y+b,9,11,INK); ell(c,x+a,y+b,8,10,'#3fa856'); ell(c,x+a-2,y+b-3,3,5,'#93e07c'); } }

/* ---------- rocket: 12 chunky pieces, bottom to top ---------- */
export const ROCKET={w:94,h:124};
export const PIECES=[
 {id:'engine',x:29,y:112,w:36,h:11,k:'red'},{id:'baseL',x:18,y:92,w:30,h:21,k:'yellow'},{id:'baseR',x:47,y:92,w:29,h:21,k:'blue'},
 {id:'finL',x:0,y:82,w:19,h:36,k:'green',s:'finL'},{id:'finR',x:75,y:82,w:19,h:36,k:'green',s:'finR'},{id:'belt',x:18,y:78,w:58,h:15,k:'red'},
 {id:'sideL',x:18,y:41,w:12,h:38,k:'blue'},{id:'window',x:29,y:41,w:36,h:38,k:'yellow',s:'window'},{id:'sideR',x:64,y:41,w:12,h:38,k:'blue'},
 {id:'collar',x:18,y:27,w:58,h:15,k:'green'},{id:'noseL',x:18,y:0,w:30,h:28,k:'red',s:'noseL'},{id:'noseR',x:47,y:0,w:29,h:28,k:'red',s:'noseR'}];
const pc={};
export function piece(p){ if(pc[p.id]) return pc[p.id]; const {w,h}=p,k=COLOURS[p.k],o=canvas(w,h),c=o.x;
  const shape=(i,col,dy=0)=>{ if(p.s==='noseL') poly(c,[[w-1-i,i],[w-7,i],[i,h-1-i],[w-1-i,h-1-i]],col); else if(p.s==='noseR') poly(c,[[i,i],[6,i],[w-1-i,h-1-i],[i,h-1-i]],col); else if(p.s==='finL') poly(c,[[w-1-i,i+dy],[w-4,i+dy],[i,h-13+i],[i,h-1-i],[w-1-i,h-7-i]],col); else if(p.s==='finR') poly(c,[[i,i+dy],[3,i+dy],[w-1-i,h-13+i],[w-1-i,h-1-i],[i,h-7-i]],col); else rrect(c,i,i,w-2*i,h-2*i,p.s||w<14?1:2,col); };
  shape(0,INK); shape(1,k.m);
  if(!p.s||p.s==='window'){ R(c,2,1,w-4,2,k.l); R(c,1,2,1,h-5,k.l); R(c,2,h-4,w-4,3,k.d); if(w>=28&&!p.s) bits(c,EMBLEM[p.k],(w-9)/2,(h-9)/2-(h>13?1:0),k.e); }
  if(p.s==='window'){ ell(c,17.5,18.5,16,16,INK); ell(c,17.5,18.5,15,15,'#e8ecf8'); ell(c,17.5,18.5,13.5,13.5,INK); ell(c,17.5,18.5,12.5,12.5,'#1d2a5c'); R(c,9,13,2,5,'#86bdff'); R(c,11,10,3,2,'#86bdff'); }
  if(p.s==='noseL'){ for(let i=2;i<h-3;i++) R(c,Math.round((w-7)*(1-i/(h-1)))+2,i,3,1,k.l); R(c,3,h-4,w-4,3,k.d); }
  if(p.s==='noseR') R(c,1,h-4,w-4,3,k.d);
  if(p.s==='noseR') for(let i=3;i<h-3;i++) R(c,Math.round(6+(w-7)*(i/(h-1))*.8)-3,i,3,1,k.d);
  if(p.s==='finL') R(c,w-3,4,2,h-14,k.l); if(p.s==='finR') R(c,1,4,2,h-14,k.l);
  const t=canvas(w,h); t.x.drawImage(silhouette(o,'rgba(43,29,58,.42)'),0,0); // ghost
  const inner=silhouette(o,'#000'); const edge=canvas(w,h); edge.x.drawImage(silhouette(o,'#fff1d6'),0,0); edge.x.globalCompositeOperation='destination-out'; const er=canvas(w,h); er.x.drawImage(inner,0,0); er.x.globalCompositeOperation='destination-in'; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) er.x.drawImage(inner,a,b); edge.x.drawImage(er,0,0); t.x.drawImage(edge,0,0);
  return pc[p.id]={img:o,ghost:t,lit:outlined(outlined(o,'#ffffff',2),INK)}; }

/* ---------- sky above the house ---------- */
const BANDS=[[0,'#9fe0f5'],[110,'#7fb4ec'],[230,'#7d84dc'],[350,'#5b4fae'],[480,'#372f80'],[640,'#1b1d4e']];
const STARS=[]; { let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647; for(let i=0;i<900;i++) STARS.push([r(),300+r()*2900,r(),r()]); }
export function drawSky(c,V,cam,time,still){ const {W,H}=V, base=cam; // screen y of the roof line
  BANDS.forEach(([a,k],i)=>{ const top=BANDS[i+1]?base-BANDS[i+1][0]:-9, y0=Math.max(0,top), y1=Math.min(H,base-a); if(y1>y0) R(c,0,y0,W,y1-y0,k); });
  BANDS.forEach(([a,k],i)=>{ if(!i) return; const y=Math.round(base-a), p=BANDS[i-1][1]; if(y<-8||y>H+8) return; for(let j=0;j<8;j++) for(let x=j%2;x<W;x+=j<4?2:4) R(c,x,y+j,1,1,k); for(let j=1;j<5;j++) for(let x=j%2;x<W;x+=4) R(c,x,y-j,1,1,p); });
  for(const [fx,alt,sz,ph] of STARS){ const y=Math.round(base-alt); if(y<0||y>H) continue; const x=Math.round(fx*W), tw=still?1:Math.sin(time/400+ph*9)>-.6; if(!tw) continue; if(sz>.9){ R(c,x-2,y,5,1,'#ffe68a'); R(c,x,y-2,1,5,'#ffe68a'); R(c,x,y,1,1,'#fff'); } else R(c,x,y,sz>.6?2:1,sz>.6?2:1,sz>.3?'#fff1d6':'#a9a4e8'); }
  for(const [fx,alt,w] of [[.12,60,34],[.8,95,40],[.3,170,30],[.72,215,34]]){ const x=Math.round(V.cx+(fx-.5)*Math.min(W,260)-w/2),y=Math.round(base-alt); if(y>-12&&y<H){ rrect(c,x,y,w,9,4,'#fff'); rrect(c,x+7,y-6,w-16,10,4,'#fff'); } }
  const my=Math.round(base-760); if(my>-40&&my<H+40){ const x=V.cx+62; ell(c,x,my,20,20,INK); ell(c,x,my,19,19,'#cfd4ea'); ell(c,x-3,my-3,14,14,'#eef0fb'); ell(c,x+6,my+4,4,4,'#b3b9da'); ell(c,x-8,my-4,3,3,'#b3b9da'); ell(c,x,my+11,2.5,2,'#b3b9da'); }
  if(base>-14&&base<H+14){ R(c,0,base-13,W,13,INK); for(let x=-(6);x<W;x+=12){ R(c,x,base-12,11,5,'#d9634f'); R(c,x+6,base-6,11,5,'#b84a45'); } } }

// A small still of the room for the before/after picture
export function snapshot(after,drawPile){ const V=makeView(188,330,46,0), full=canvas(V.W,V.H); drawRoom(full.x,V,after?1:0); full.x.drawImage(teddy(after?'happy':'open'),V.tx-TEDDY.cx,V.ty-TEDDY.cy); if(!after) drawPile(full.x,V); const y=V.floorY-52,o=canvas(V.W,V.tubTop-2-y); o.x.drawImage(full,0,-y); return o; }
