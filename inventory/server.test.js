const {test}=require('node:test'); const assert=require('node:assert/strict');
const {check}=require('./server'); const {version}=require('./version');
test('stock available and correct version',()=>{const [status,b]=check('BOOK01',1);assert.equal(status,200);assert.equal(b.inStock,true);assert.equal(b.version,version)});
test('stock unavailable',()=>assert.equal(check('BOOK02',1)[1].inStock,false));
test('invalid quantity',()=>assert.equal(check('BOOK01',0)[0],400));
