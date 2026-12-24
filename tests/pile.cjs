// Measures many random piles: is every bright brick easy to see, and do teddy's ear and paw peek out on time?
// Usage: node tests/pile.cjs <url> [rooms]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:664}});await p.goto(process.argv[2]);await p.waitForTimeout(300);
const r=await p.evaluate(async N=>{const M=await import(location.href.replace(/[^/]*$/,'')+'js/game.js'),G=M.G,out={vis:[[],[],[]],start:{ear:[],paw:[],face:[]},p3:{ear:[],paw:[],face:[]}};G.paused=true;
for(let s=1;s<=N;s++){G.bricks=M.layout(s*104729);for(const ph of [1,2,3]){G.phase=ph;G.bricks.forEach(b=>b.state=b.layer<ph?'gone':'pile');G.bricks.forEach(b=>b.awake=b.layer===ph);out.vis[ph-1].push(Math.min(...M.debug.spots().map(q=>q.vis)));const e=M.debug.seen();if(ph===1)for(const k in e)out.start[k].push(e[k]);if(ph===3)for(const k in e)out.p3[k].push(e[k]);}}return out},+process.argv[3]||60);
const mm=a=>`min ${Math.min(...a).toFixed(2)}  avg ${(a.reduce((x,y)=>x+y)/a.length).toFixed(2)}  max ${Math.max(...a).toFixed(2)}`;
r.vis.forEach((a,i)=>console.log(`phase ${i+1} least-visible brick: ${mm(a)}`));for(const k in r.start)console.log(k,'| visible at start:',mm(r.start[k]),'| when phase 3 begins:',mm(r.p3[k]));await b.close();
process.exit(Math.min(...r.vis.flat())>=.55&&Math.min(...r.p3.ear,...r.p3.paw)>=.6?0:1)})()
