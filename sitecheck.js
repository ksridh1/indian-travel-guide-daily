// Opens each official website once and reports what differs from the last run. Finishes in under a minute.
const fs=require('fs'),path=require('path');global.window={};require('./indian-travel-guide/data.js');
const F=path.join(__dirname,'site-state.json'),old=fs.existsSync(F)?JSON.parse(fs.readFileSync(F,'utf8')):{},now={},out=[];
const jobs=[];for(const p of window.ITG){const s=new Set([p.site,p.book,...(p.src||[]).map(x=>x[1])].filter(Boolean));for(const u of s)jobs.push([p.id,u])}
const GAMBLE=/\b(slot gacor|gacor|situs|togel|judi|casino|betting site|toto ?macau|jackpot|maxwin|deposit pulsa)\b/i;
async function one([id,u]){const k=id+' '+u;let r;
  try{const x=await fetch(u,{redirect:'follow',signal:AbortSignal.timeout(9000),headers:{'user-agent':'Mozilla/5.0 (compatible; TravelGuide/1.0)'}});
    const h=(await x.text()).slice(0,600000),t=h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ');
    const times=[...new Set((t.match(/\b\d{1,2}([:.]\d\d)?\s*(am|pm|a\.m\.?|p\.m\.?)/gi)||[]).map(z=>z.toLowerCase().replace(/[\s.]/g,'')))].sort().join(' ');
    r={st:x.status,host:new URL(x.url).host.replace(/^www\./,''),title:((h.match(/<title[^>]*>([^<]*)/i)||[])[1]||'').trim().slice(0,100),times:times.slice(0,400),gamble:(t.slice(0,60000).match(new RegExp(GAMBLE,'gi'))||[]).length>=3||GAMBLE.test((h.match(/<title[^>]*>([^<]*)/i)||[])[1]||'')};
  }catch(e){r={st:0}}
  const o=old[k];now[k]=r.st==200||!o?r:{...o,st:r.st};
  if(r.gamble)out.push(`UNSAFE? ${k} looks like a gambling page: ${r.title}`);
  if(o){if(r.st!=o.st)out.push(`STATUS ${k}: ${o.st} -> ${r.st}`);if(r.st==200&&o.host){if(r.host!=o.host)out.push(`MOVED ${k}: ${o.host} -> ${r.host}`);if(r.title!=o.title)out.push(`TITLE ${k}: "${o.title}" -> "${r.title}"`);if(r.times!=o.times)out.push(`TIMES ${k}: [${o.times}] -> [${r.times}]`)}}
}
(async()=>{const q=[...jobs];await Promise.all(Array.from({length:14},async()=>{while(q.length)await one(q.shift())}));
  const again=jobs.filter(j=>now[j[0]+' '+j[1]].st==0);for(let i=out.length;i--;)if(/^STATUS .* -> 0$/.test(out[i]))out.splice(i,1);await Promise.all(again.map(one));
  fs.writeFileSync(F,JSON.stringify(now,null,1));const st=Object.values(now).reduce((a,r)=>(a[r.st]=(a[r.st]||0)+1,a),{});
  console.log(`${jobs.length} official pages opened. Status counts: ${JSON.stringify(st)}. ${Object.keys(old).length?'':'First run: nothing to compare yet.'}`);console.log(out.sort().join('\n')||'No differences.');process.exit(0)})();
