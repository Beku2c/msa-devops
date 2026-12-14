const {performance}=require('node:perf_hooks');
const label=process.argv[2]||'test';const total=120, concurrency=5;
const runId=label+'-'+Date.now(); const url='http://127.0.0.1:3000/api/orders/check?sku=BOOK01&quantity=1';
async function main(){
 const startedAt=new Date().toISOString(); const rows=[];let next=0;
 async function worker(){while(next<total){const i=next++;const start=performance.now();let code=0,version='unknown',ok=false;
   try{const r=await fetch(url,{headers:{'x-request-id':`${runId}-${i}`},signal:AbortSignal.timeout(5000)});code=r.status;const b=await r.json();version=['v1','v2'].includes(b.inventoryVersion)?b.inventoryVersion:'unknown';ok=code===200&&b.status==='CONFIRMED'&&version!=='unknown';}catch(e){}
   rows.push({i,code,version,ok,ms:performance.now()-start});}}
 await Promise.all(Array.from({length:concurrency},worker));
 const elapsed=rows.map(x=>x.ms).sort((a,b)=>a-b);const counts={v1:0,v2:0,unknown:0};const http={};for(const x of rows){counts[x.version]++;http[x.code]=(http[x.code]||0)+1;}
 const result={label,runId,startedAt,endedAt:new Date().toISOString(),total,concurrency,counts,success:rows.filter(x=>x.ok).length,successPercent:+(100*rows.filter(x=>x.ok).length/total).toFixed(2),p95Ms:+elapsed[Math.ceil(.95*total)-1].toFixed(2),http};
 console.log(JSON.stringify(result,null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1});
