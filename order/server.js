const http=require('node:http');
const {randomUUID}=require('node:crypto');
const {performance}=require('node:perf_hooks');
const inventoryUrl=process.env.INVENTORY_URL || 'http://inventory:3000';
async function checkOrder(sku,quantity,requestId,lookup=fetch){
  if(!sku || !Number.isSafeInteger(quantity) || quantity<1) return [400,{status:'INVALID',requestId}];
  try {
    const u=new URL('/api/inventory/check',inventoryUrl);u.searchParams.set('sku',sku);u.searchParams.set('quantity',quantity);
    const r=await lookup(u,{headers:{'x-request-id':requestId},signal:AbortSignal.timeout(2000)});
    if(!r.ok) throw Error('inventory HTTP '+r.status);
    const b=await r.json();
    if(!['v1','v2'].includes(b.version)||typeof b.inStock!=='boolean') throw Error('Invalid inventory response');
    return [b.inStock?200:409,{status:b.inStock?'CONFIRMED':'REJECTED',sku,quantity,inventoryVersion:b.version,available:b.available,requestId}];
  } catch(e){return [503,{status:'PENDING',error:'Inventory unavailable',requestId}];}
}
async function handler(req,res){
 const u=new URL(req.url,'http://localhost'); const start=performance.now();
 const requestId=req.headers['x-request-id']||randomUUID(); let status,body;
 if(req.method==='GET'&&u.pathname==='/health') [status,body]=[200,{status:'UP'}];
 else if(req.method==='GET'&&u.pathname==='/api/orders/check'){
   [status,body]=await checkOrder(u.searchParams.get('sku'),Number(u.searchParams.get('quantity')),requestId);
   console.log(JSON.stringify({event:'order_check',requestId,inventoryVersion:body.inventoryVersion||'unknown',status,elapsedMs:+(performance.now()-start).toFixed(2)}));
 }else [status,body]=[404,{error:'Not found'}];
 res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body));
}
if(require.main===module) http.createServer(handler).listen(3000,'0.0.0.0');
module.exports={checkOrder,handler};
