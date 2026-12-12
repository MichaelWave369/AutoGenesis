'use strict';
const el = id => document.getElementById(id);
const ctx = el('field').getContext('2d');
const frame = ctx.createImageData(240,144);
const colors = ['0b1226','192e53','1a5674','168d96','48cfbf','bef9d8',
  'ffe9ae','ffb36f','e76462','a13663','572d60','292147']
  .map(hex => hex.match(/../g).map(s => parseInt(s,16)).concat(255));
const plot = el('plot').getContext('2d');
const pct = v => v === null ? '—' : (100*v).toFixed(2)+'%';
let world = new Field(369), running = false, samples = [], last = 0;
function draw() {
  const m = observe(world);
  samples.push(m);
  if (samples.length > 240) samples.shift();
  world.cells.forEach((v,i) => frame.data.set(colors[v],4*i));
  ctx.putImageData(frame,0,0);
  el('clock').value = 'Seed '+m.seed+' · Tick '+m.tick;
  for (const [id,key] of Object.entries({near:'near',baseline:'nearNull',same:'agreement',activity:'activity'}))
    el(id).textContent = pct(m[key]);
  plot.clearRect(0,0,500,180);
  for (const key of ['near','nearNull']) {
    plot.strokeStyle = key === 'near' ? '#78eed5' : '#c2ceda';
    plot.setLineDash(key === 'near' ? [] : [8,6]);
    plot.lineWidth = 3;
    plot.beginPath();
    samples.forEach((s,i) => plot.lineTo(i*500/239,176-172*s[key]));
    plot.stroke();
  }
}
function play(value) {
  running = value;
  el('play').textContent = running ? 'Pause' : 'Run';
}
function restart(seed) {
  world = new Field(seed);
  samples = [];
  draw();
}
el('play').onclick = () => play(!running);
el('step').onclick = () => { play(false); world.step(); draw(); };
el('reset').onclick = () => { play(false); restart(world.seed); };
el('restart').onsubmit = event => {
  event.preventDefault();
  restart(el('seed').valueAsNumber);
  play(true);
};
el('save').onclick = () => {
  play(false);
  const data = {...observe(world), cells:Array.from(world.cells)};
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
  link.download = 'autogenesis-'+world.seed+'-'+world.tick+'.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),5000);
};
function loop(now) {
  const interval = 1000/Number(el('speed').value);
  if (running && now-last >= interval) {
    last = now - Math.min(interval, (now-last)%interval);
    world.step();
    draw();
  }
  requestAnimationFrame(loop);
}
draw();
play(!matchMedia('(prefers-reduced-motion: reduce)').matches);
requestAnimationFrame(loop);
