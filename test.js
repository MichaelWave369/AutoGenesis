const test = require('node:test');
const assert = require('node:assert/strict');
const {Field,observe} = require('./field');

test('synchronous transitions match an independent coordinate implementation', () => {
  const f = new Field(23,17,9);
  for (let t=0;t<80;t++) {
    const expected = f.cells.map((v,i) => {
      const x=i%17, y=Math.floor(i/17);
      const neighbors = [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy]) =>
        f.cells[((y+dy+9)%9)*17+(x+dx+17)%17]);
      return neighbors.includes((v+1)%12) ? (v+1)%12 : v;
    });
    f.step();
    assert.deepEqual(f.cells,expected);
  }
});

test('a frozen uniform world has no excess agreement', () => {
  const f = new Field(0,4,4);
  f.cells.fill(11);
  f.step();
  const m = observe(f);
  assert.deepEqual([m.activity,m.near,m.nearNull,m.excess],[0,1,1,0]);
});

test('shuffle expectations match enumeration of distinct ordered sites', () => {
  const f = new Field(42,7,5);
  let same=0, near=0, n=0;
  f.cells.forEach((a,i)=>f.cells.forEach((b,j)=>{
    if(i===j) return;
    n++;
    same += a===b;
    near += [0,1,11].includes((a-b+12)%12);
  }));
  assert.equal(observe(f).baseline,same/n);
  assert.ok(Math.abs(observe(f).nearNull-near/n)<1e-14);
});

test('observer reads leave the trajectory intact', () => {
  const a=new Field(369), b=new Field(369);
  for(let i=0;i<30;i++){ observe(a); a.step(); b.step(); }
  assert.deepEqual(a,b);
});

test('seed 369 reaches a 12-tick orbit', () => {
  const f = new Field(369);
  while(f.tick<800) f.step();
  const state=f.cells.slice();
  for(let i=0;i<12;i++) f.step();
  assert.deepEqual(f.cells,state);
});
