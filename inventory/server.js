const http = require('node:http');
const { version, implementation } = require('./version');
const stock = { BOOK01: 20, BOOK02: 0 };
function check(sku, quantity) {
  if (!sku || !Number.isSafeInteger(quantity) || quantity < 1) return [400, {error:'Invalid sku or quantity',version}];
  const available = stock[sku] ?? 0;
  return [200, {sku,quantity,available,inStock:available >= quantity,version,implementation}];
}
function handler(req,res) {
  const u = new URL(req.url,'http://localhost');
  let status, body;
  if (req.method==='GET' && u.pathname==='/health') [status,body]=[200,{status:'UP',version}];
  else if (req.method==='GET' && u.pathname==='/api/inventory/check') {
    [status,body]=check(u.searchParams.get('sku'),Number(u.searchParams.get('quantity')));
    console.log(JSON.stringify({event:'inventory_check',requestId:req.headers['x-request-id'],version,status,sku:body.sku}));
  } else [status,body]=[404,{error:'Not found',version}];
  res.writeHead(status,{'Content-Type':'application/json'}); res.end(JSON.stringify(body));
}
if(require.main===module) http.createServer(handler).listen(3000,'0.0.0.0');
module.exports={check,handler};
