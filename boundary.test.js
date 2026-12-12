const test = require('node:test');
const assert = require('node:assert/strict');
const {ResourceField,Pair,compareFields} = require('./boundary');
const {Field} = require('./field');

test('uniform rotation leaves phase and edge metrics unchanged',()=>{
  const a=new Field(47), b=new Field(47);
  b.cells=b.cells.map(v=>(v+7)%12);
  assert.deepEqual(compareFields(a,b),{offset:7,sites:0,links:0,stock:0,outcome:'recovered'});
});

test('resource exchange matches independent edge ledger with seams and saturation',()=>{
  const f=new ResourceField(31,10,7);
  f.stock.set(Array.from(f.cells,(_,i)=>i%33));
  for(let t=0;t<50;t++){
    const ledger=Array.from(f.stock);
    const phases=new Field(31,10,7);
    phases.cells.set(f.cells);
    phases.step();
    for(let i=0;i<70;i++){
      for(const j of [(i+10)%70,i%10===9?i-9:i+1]){
        const d=f.stock[i]-f.stock[j];
        const moved=Math.sign(d)*Math.floor(Math.abs(d)/8);
        ledger[i]-=moved;
        ledger[j]+=moved;
      }
    }
    for(let i=0;i<70;i++){
      ledger[i]+=i%10<5?1:0;
      if(ledger[i]<2) phases.cells[i]=f.cells[i];
      if(phases.cells[i]!==f.cells[i]) ledger[i]-=2;
      ledger[i]=Math.min(32,ledger[i]);
    }
    f.step();
    assert.deepEqual([...f.stock],ledger);
    assert.deepEqual(f.cells,phases.cells);
  }
});

for(const rule of ['original','limited']) test(rule+' pulse and seed 127 endpoint',()=>{
  const p=new Pair(127,rule);
  while(p.control.tick<799) p.step();
  assert.deepEqual(p.control,p.probe);
  p.step();
  const {sites,links,stock}=p.read();
  assert.deepEqual([sites,links,stock],[25,20,0]);
  for(let i=0;i<240;i++) p.step();
  assert.equal(p.read().sites,rule==='original'?0:272);
});
