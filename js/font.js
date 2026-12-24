// Home-made 5x7 pixel font (no third-party font). Each character is one row, written in base 32:
// 5 bits per row, 7 rows, plus up to 2 more rows for letters with tails.
// tools/build_font.py turns this same table into fonts/brick-pixel.woff2 for the menus.
export const GLYPHS = {
"A":"ehhvhhh","B":"uhhuhhu","C":"ehggghe","D":"uhhhhhu","E":"vgguggv","F":"vgguggg","G":"ehgnhhf","H":"hhhvhhh",
"I":"e44444e","J":"72222ic","K":"hikokih","L":"ggggggv","M":"hrllhhh","N":"hhpljhh","O":"ehhhhhe","P":"uhhuggg",
"Q":"ehhhlid","R":"uhhukih","S":"fgge11u","T":"v444444","U":"hhhhhhe","V":"hhhhha4","W":"hhhllla","X":"hha4ahh",
"Y":"hhha444","Z":"v1248gv",
"0":"ehjlphe","1":"4c4444e","2":"eh1248v","3":"v2421he","4":"26aiv22","5":"vgu11he","6":"68guhhe","7":"v124888","8":"ehhehhe","9":"ehhf12c",
"a":"00e1fhf","b":"ggmphhu","c":"00egghe","d":"11djhhf","e":"00ehvge","f":"698s888","g":"00fhhhf1e","h":"ggmphhh","i":"40c444e",
"j":"2062222ic","k":"ggikoki","l":"c44444e","m":"00qllll","n":"00mphhh","o":"00ehhhe","p":"00uhhhugg","q":"00fhhhf11","r":"00mpggg",
"s":"00fge1u","t":"88s8896","u":"00hhhjd","v":"00hhha4","w":"00hhlla","x":"00ha4ah","y":"00hhhhf1e","z":"00v248v",
".":"00000oo",",":"00000oo8g","!":"ggggg0g","?":"eh12404",":":"00oo0oo",";":"00oo0oo8g","'":"gg00000","’":"gg00000","\"":"kk00000",
"“":"kk00000","”":"kk00000","-":"000s000","–":"000v000","·":"000o000","/":"01248g0","%":"op248j3","+":"044v440","@":"ehnlnge","&":"cik8lid",
"(":"2488842",")":"8422248","…":"000000l","=":"00v0v00","#":"aavavaa","→":"042v240","←":"048v840","✓":"0112ka4"
};
export const SPACE_W = 3;
const cache = {};
export function glyph(ch){
  if(cache[ch]) return cache[ch];
  const src = GLYPHS[ch]; if(!src) return null;
  const rows = [...src].map(c=>parseInt(c,32));
  const all = rows.reduce((a,b)=>a|b,0);
  let l=0; while(l<4 && !(all>>(4-l)&1)) l++;
  let r=4; while(r>l && !(all>>(4-r)&1)) r--;
  const px=[]; rows.forEach((b,y)=>{ for(let x=l;x<=r;x++) if(b>>(4-x)&1) px.push([x-l,y]); });
  return cache[ch]={w:r-l+1,px};
}
export function textWidth(s){ let w=0; for(const c of s){ const g=glyph(c); w+=(g?g.w:SPACE_W)+1; } return Math.max(0,w-1); }
// Draw text on a canvas at whole-pixel size. align: 0 left, .5 centre, 1 right.
export function drawText(c,s,x,y,col,{align=0,scale=1,outline=null}={}){
  x=Math.round(x-textWidth(s)*scale*align); y=Math.round(y);
  if(outline){ for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) drawText(c,s,x+dx*Math.max(1,scale/2|0),y+dy*Math.max(1,scale/2|0),outline,{scale}); }
  c.fillStyle=col;
  for(const ch of s){ const g=glyph(ch); if(g) for(const [px,py] of g.px) c.fillRect(x+px*scale,y+py*scale,scale,scale); x+=((g?g.w:SPACE_W)+1)*scale; }
}
