import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const base='https://raw.githubusercontent.com/jiamo-coder/leego-design-ui/main/';
const local=readFileSync(new URL('../SKILL.md',import.meta.url),'utf8').match(/Version: (\d+\.\d+\.\d+)/)[1];
const parts=s=>{if(!/^\d+\.\d+\.\d+$/.test(s))throw Error('invalid version');return s.split('.').map(Number)};
async function get(url){
 if(!url.startsWith(base)||!new URL(url).href.startsWith(base))throw Error('invalid source');
 const r=await fetch(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 return Buffer.from(await r.arrayBuffer());
}
try{
 const m=JSON.parse(await get(base+'latest.json'));
 if(m.standard.id!=='leego-design-ui'||m.channel!=='stable')throw Error('invalid manifest');
 const version=m.standard.version;
 const diff=parts(version).map((n,i)=>n-parts(local)[i]).find(n=>n!==0)||0;
 if(diff<0)throw Error('older remote version');
 const keys=process.argv.slice(2);
 if(diff>0&&!keys.includes('skillSnapshot'))keys.unshift('skillSnapshot');
 const results=[];
 for(const key of keys){
  const a=key.split('.').reduce((o,k)=>o?.[k],m.resources);
  const b=await get(a.url);
  if(createHash('sha256').update(b).digest('hex')!==a.sha256)throw Error('SHA-256 mismatch');
  results.push({key,sha256:a.sha256,text:b.toString()});
 }
 console.log(JSON.stringify({version,local,source:'verified',results}));
}catch(e){console.log(JSON.stringify({version:local,source:'local',reason:e.message}))}
