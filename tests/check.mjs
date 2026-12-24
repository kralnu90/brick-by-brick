// Quick checks with no browser: versions agree, every offline file exists, and 3,000 rooms are all solvable.
import fs from 'fs'; const root=new URL('../',import.meta.url), read=f=>fs.readFileSync(new URL(f,root),'utf8'); let bad=0; const ok=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) bad++; };
const v=JSON.parse(read('version.json')).version; ok(read('js/version.js').includes(`VERSION='${v}'`)&&read('sw.js').includes(`VERSION='${v}'`),'version '+v+' matches in all three places');
const files=[...read('sw.js').match(/FILES=\[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]); ok(files.every(f=>f==='./'||fs.existsSync(new URL(f,root))),files.length+' offline files exist');
ok(fs.readdirSync(new URL('js/',root)).every(f=>files.includes('js/'+f)),'every script is saved for offline');
const all=['index.html','sw.js','manifest.webmanifest','js/main.js','js/game.js','js/version.js','js/room.js'].map(read).join(' '); ok(!/gmail/i.test(all)&&[...all.matchAll(/mailto:([^?"'<]+)/g)].every(m=>m[1]==='hello@kralnugames.com'),'every email link goes to hello@kralnugames.com');
globalThis.document={addEventListener(){}}; const {layout,matches,split,SPLIT,TOTAL}=await import('../js/game.js'); let n=0;
for(let s=1;s<=3000;s++){ const b=layout(s*7919); if(b.length!==TOTAL||SPLIT.some((k,i)=>b.filter(x=>x.layer===i+1).length!==k)||b.some(x=>[0,1,2,3].filter(i=>matches(x,x.layer,i)).length!==1)) n++; }
ok(n===0,'3,000 random rooms: '+TOTAL+' bricks, split '+SPLIT.join('/')+', each brick has exactly one right tub'); for(const size of [300,1000]){ let w=0; for(let s=1;s<=12;s++){ const b=layout(s*7919,size); if(b.length!==size||split(size).some((k,i)=>b.filter(x=>x.phase===i+1).length!==k)||b.some(x=>[0,1,2,3].filter(i=>matches(x,x.phase,i)).length!==1)) w++; } ok(!w,`12 random ${size}-brick piles: split ${split(size).join('/')}, each brick has exactly one right tub`); }
process.exit(bad?1:0);
