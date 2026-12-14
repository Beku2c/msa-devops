const {test}=require('node:test'); const assert=require('node:assert/strict');const {checkOrder}=require('./server');
const response=(inStock)=>async()=>({ok:true,json:async()=>({inStock,available:inStock?20:0,version:'v1'})});
test('confirmed',async()=>{const [s,b]=await checkOrder('BOOK01',1,'test',response(true));assert.equal(s,200);assert.equal(b.inventoryVersion,'v1')});
test('rejected',async()=>assert.equal((await checkOrder('BOOK02',1,'test',response(false)))[0],409));
test('unavailable',async()=>assert.equal((await checkOrder('BOOK01',1,'test',async()=>{throw Error('down')}))[0],503));
test('invalid',async()=>assert.equal((await checkOrder('BOOK01',0,'test'))[0],400));
