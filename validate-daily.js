// Blocks a bad daily update. Usage: node validate-daily.js [file] [today]
const fs=require('fs'),path=require('path');global.window={};require('./indian-travel-guide/data.js');
const file=process.argv[2]||path.join(__dirname,'indian-travel-guide/daily.json');
const today=process.argv[3]||new Date(Date.now()+198e5).toISOString().slice(0,10);
const ids=new Set(window.ITG.map(p=>p.id)),bad=[],D=/^\d{4}-\d\d-\d\d$/,T=/^([01]\d|2[0-3]):[0-5]\d$/;
const day=d=>D.test(d)&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)==d,url=u=>/^https:\/\/[^\s"<>]+$/.test(u||''),txt=(t,n)=>typeof t=='string'&&t.trim().length>5&&t.length<=n&&!/[<>]/.test(t);
const gap=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
let u;try{const raw=fs.readFileSync(file,'utf8');if(raw.length>60000)bad.push('file too large');u=JSON.parse(raw)}catch(e){console.log('BAD: not valid JSON',e.message);process.exit(1)}
for(const k of Object.keys(u))if(!['date','alerts','fix','unsafe'].includes(k))bad.push('unknown key '+k);
if(u.date!==today)bad.push(`date ${u.date} is not today ${today}`);
for(const[i,a]of Object.entries(u.alerts||{})){if(!ids.has(i))bad.push('unknown place '+i);if(!Array.isArray(a)||!a.length||a.length>2){bad.push(i+': 1 or 2 notices only');continue}
  for(const x of a){if(!day(x.from)||!day(x.to)||x.from>x.to)bad.push(i+': notice dates');else{if(x.to<today)bad.push(i+': notice already over');if(gap(x.from,x.to)>200)bad.push(i+': notice longer than 200 days')}
    if(!txt(x.text,320))bad.push(i+': notice text');if(!txt(x.src,80)||!url(x.url))bad.push(i+': notice needs a named https source');
    for(const k of Object.keys(x))if(!['from','to','text','src','url'].includes(k))bad.push(i+': unknown notice key '+k)}}
const ok={hrs:v=>txt(v,220),free:v=>txt(v,320),paid:v=>txt(v,420),
  slots:v=>Array.isArray(v)&&v.length>0&&v.length<6&&v.every(s=>s.length==2&&T.test(s[0])&&T.test(s[1])&&s[0]<s[1]),
  closed:v=>Array.isArray(v)&&v.every(c=>c.length==3&&day(c[0])&&day(c[1])&&c[0]<=c[1]&&gap(c[0],c[1])<=300&&txt(c[2],160)),
  alert:v=>v===null,date:v=>day(v)&&v<=today,src:v=>Array.isArray(v)&&v.length==2&&txt(v[0],80)&&url(v[1])};
for(const[i,f]of Object.entries(u.fix||{})){if(!ids.has(i))bad.push('unknown place '+i);for(const[k,v]of Object.entries(f))if(!ok[k])bad.push(i+': may not change '+k);else if(!ok[k](v))bad.push(i+': bad '+k);
  if(!f.src||!f.date)bad.push(i+': fix needs src and date');if(!!f.hrs!=!!f.slots)bad.push(i+': change hrs and slots together')}
for(const i of u.unsafe||[])if(!ids.has(i))bad.push('unknown place '+i);
console.log(bad.length?'BAD:\n- '+bad.join('\n- '):`OK ${u.date}: ${Object.keys(u.alerts||{}).length} places with notices, ${Object.keys(u.fix||{}).length} corrections, ${(u.unsafe||[]).length} hidden links`);process.exit(bad.length?1:0);
