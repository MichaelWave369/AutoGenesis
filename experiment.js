'use strict';
const {Field,observe} = require('./field');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
if (process.argv[2]) {
  const data = JSON.parse(readFileSync(process.argv[2],'utf8'));
  assert(Number.isInteger(data.tick) && data.tick >= 0 && data.tick <= 100000,
    'Replay supports ticks 0 through 100000');
  const field = new Field(data.seed);
  while (field.tick < data.tick) field.step();
  assert.deepEqual(data,{...observe(field),cells:Array.from(field.cells)});
  console.log('Exact replay passed');
} else {
  console.log('seed,tick,agreement,baseline,near,nearNull,activity');
  for (const seed of [0,1,2,3,5,8,13,21,369]) {
    const field = new Field(seed);
    for (const t of [0,25,100,200,400,800,1000]) {
      while (field.tick < t) field.step();
      const m = observe(field);
      console.log([seed,t,m.agreement,m.baseline,m.near,m.nearNull,m.activity].join(','));
    }
  }
}
