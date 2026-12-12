'use strict';
const byId = id => document.getElementById(id);
const screenContext = byId('scene').getContext('2d');
const pixels = screenContext.createImageData(240,144);
const diff = new Uint8Array(240*144);
const palette = Array.from({length:12}, (_,i) =>
  [0,4,8].map(j => Math.round(145+100*Math.cos((i+j)*Math.PI/6))));
const colors = [[6,13,22],[247,173,78],[91,242,211]];
const resources = Array.from({length:33}, (_,n) => [10+7*n,19+5*n,35+2*n]);
let pair, active;
for (const seed of [31,47,59,71,83,97,109,127,149])
  byId('trial').add(new Option(seed,seed));
byId('trial').value = '127';

function render() {
  const m = pair.read(diff);
  const mode = byId('mode').value;
  const tick = pair.control.tick;
  for (let i=0; i<diff.length; i++) {
    const j = mode==='detail' ? (48+Math.floor(i/720))*240+80+Math.floor(i%240/3) : i;
    const rgb = mode==='stock' ? resources[pair.probe.stock[j]]
      : mode==='control' || mode==='probe' ? palette[pair[mode].cells[j]] : colors[diff[j]];
    pixels.data.set(rgb,i*4);
  }
  screenContext.putImageData(pixels,0,0);
  byId('legend').textContent = mode==='stock' ? 'Dark to gold · 0 to 32 units'
    : ['probe','control'].includes(mode) ? 'Each color represents one of twelve phases.'
    : 'Mint · different phase   /   Gold · resource difference only   /   Dark · match';
  byId('status').textContent = tick<800 ? 'Identical twins' : 'After pulse +'+m.elapsed;
  byId('time').value = 'Tick '+tick+' / 1040';
  byId('sites').textContent = m.sites.toLocaleString();
  byId('stats').textContent = m.links+' changed links · '+m.stock+' resource differences';
  byId('result').textContent = tick===1040 ? 'Final phase outcome · '+m.outcome :
    tick<800 ? 'No disturbance yet.' : 'Measuring until tick 1040.';
  byId('toggle').textContent = active ? 'Pause' : tick<800 ? 'Prepare' : 'Run';
  byId('toggle').disabled = tick===1040;
  byId('next').disabled = active || tick===1040;
}
function resetPair() {
  active = false;
  pair = new Pair(Number(byId('trial').value),byId('rule').value);
  if (byId('mode').value==='stock' && !pair.probe.stock) byId('mode').value='detail';
  byId('mode').options[4].disabled = !pair.probe.stock;
  render();
}
byId('trial').onchange = byId('rule').onchange = byId('reset').onclick = resetPair;
byId('mode').onchange = render;
byId('toggle').onclick = () => { active = !active; render(); };
byId('next').onclick = () => { pair.step(); render(); };
function animatePair() {
  if (active) {
    const stop = pair.control.tick<800 ? 800 : 1040;
    const end = Math.min(stop,pair.control.tick+(stop===800 ? 8 : 1));
    while (pair.control.tick<end) pair.step();
    if (end===stop) active=false;
    render();
  }
  requestAnimationFrame(animatePair);
}
resetPair();
requestAnimationFrame(animatePair);
