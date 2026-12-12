'use strict';

// Twelve phases, synchronous updates, periodic edges. No observer state.
class Field {
  constructor(seed, width = 240, height = 144) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
        !Number.isInteger(width) || !Number.isInteger(height) || width < 3 || height < 3)
      throw new RangeError('Invalid field parameters');
    this.seed = seed;
    this.width = width;
    this.height = height;
    this.tick = 0;
    let s = seed;
    this.cells = Uint8Array.from({length: width * height}, () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return Math.floor(s * 12 / 4294967296);
    });
    this.buffer = new Uint8Array(this.cells.length);
  }

  step() {
    const {width:w, cells:a, buffer:b} = this;
    for (let i = 0; i < a.length; i++) {
      const x = i % w;
      const next = (a[i] + 1) % 12;
      const advance = a[x ? i-1 : i+w-1] === next ||
        a[x === w-1 ? i-w+1 : i+1] === next ||
        a[(i+w) % a.length] === next || a[(i+a.length-w) % a.length] === next;
      b[i] = advance ? next : a[i];
    }
    this.cells = b;
    this.buffer = a;
    this.tick++;
  }
}

function observe(field) {
  const {width:w, height, seed, tick, cells:a} = field;
  const n = a.length;
  const counts = Array(12).fill(0);
  let close = 0, equal = 0, changes = 0;
  for (let i = 0; i < n; i++) {
    counts[a[i]]++;
    const right = Math.abs(a[i]-a[i % w === w-1 ? i-w+1 : i+1]);
    const down = Math.abs(a[i]-a[(i+w)%n]);
    equal += (right === 0) + (down === 0);
    close += (right <= 1 || right === 11) + (down <= 1 || down === 11);
    if (a[i] !== field.buffer[i]) changes++;
  }
  // Exact expectation over all permutations without replacement.
  const baseline = counts.reduce((v,c) => v+c*(c-1),0)/(n*(n-1));
  const nearNull = baseline + 2*counts.reduce((v,c,i) =>
    v+c*counts[(i+1)%12],0)/(n*(n-1));
  const near = close/(2*n);
  const agreement = equal/(2*n);
  return {rule:'cycle12-v1', seed, width:w, height, tick, counts, near, nearNull, agreement,
    baseline, excess:agreement-baseline, activity:tick ? changes/n : null};
}

if (typeof module !== 'undefined') module.exports = {Field, observe};
