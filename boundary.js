'use strict';
const BaseField = typeof module === 'undefined' ? Field : require('./field').Field;
const flux = difference => Math.trunc(difference / 8);

class ResourceField extends BaseField {
  constructor(...args) {
    super(...args);
    this.stock = new Uint8Array(this.cells.length).fill(16);
    this.spare = new Uint8Array(this.cells.length);
  }

  step() {
    super.step(); // Proposed phases in cells, old phases in buffer.
    const {stock:s, spare, width:w, cells, buffer} = this;
    for (let i=0; i<s.length; i++) {
      const x = i%w, v = s[i];
      let available = v + (x < w/2 ? 1 : 0)
        + flux(s[x ? i-1 : i+w-1]-v)
        + flux(s[x===w-1 ? i-w+1 : i+1]-v)
        + flux(s[(i+w)%s.length]-v)
        + flux(s[(i+s.length-w)%s.length]-v);
      if (cells[i] !== buffer[i]) {
        if (available >= 2) available -= 2;
        else cells[i] = buffer[i];
      }
      spare[i] = Math.min(32, available);
    }
    this.stock = spare;
    this.spare = s;
  }
}

function compareFields(a,b,map) {
  const counts = Array(12).fill(0);
  const w = a.width, n = a.cells.length;
  const delta = i => (b.cells[i]-a.cells[i]+12)%12;
  for (let i=0; i<n; i++) counts[delta(i)]++;
  const most = Math.max(...counts), offset = counts.indexOf(most);
  let links=0, stock=0;
  for (let i=0; i<n; i++) {
    const d = delta(i);
    links += d !== delta(i%w===w-1 ? i-w+1 : i+1);
    links += d !== delta((i+w)%n);
    const changed = a.stock && a.stock[i] !== b.stock[i];
    if (changed) stock++;
    if (map) map[i] = d !== offset ? 2 : changed ? 1 : 0;
  }
  const sites = n-most;
  return {offset, sites, links, stock, outcome:sites===0 ? 'recovered' : sites<=25 ? 'residual' : 'spread'};
}

class Pair {
  constructor(seed, rule) {
    if (!['original','limited'].includes(rule)) throw new Error('Unknown rule');
    const Model = rule==='limited' ? ResourceField : BaseField;
    this.rule = rule;
    this.control = new Model(seed);
    this.probe = new Model(seed);
  }

  step() {
    this.control.step();
    const f = this.probe;
    f.step();
    if (f.tick===800) {
      const center = f.width*f.height/2+f.width/2;
      for (let y=-2; y<=2; y++) for (let x=-2; x<=2; x++) {
        const i = center+y*f.width+x;
        f.cells[i] = (f.cells[i]+6)%12;
      }
    }
  }

  read(map) {
    return {seed:this.control.seed, rule:this.rule, elapsed:this.control.tick-800,
      ...compareFields(this.control,this.probe,map)};
  }
}

if (typeof module !== 'undefined') {
  module.exports = {ResourceField, Pair, compareFields};
  if (require.main === module) {
    console.log('seed,rule,elapsed,offset,sites,links,stock,outcome');
    for (const seed of [31,47,59,71,83,97,109,127,149]) {
      for (const rule of ['original','limited']) {
        const pair = new Pair(seed,rule);
        for (const t of [0,12,60,120,240]) {
          while (pair.control.tick < 800+t) pair.step();
          console.log(Object.values(pair.read()).join(','));
        }
      }
    }
  }
}
