const c = document.createElement('canvas');
c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647';
document.documentElement.appendChild(c);
const g = c.getContext('2d');
const W = 6; // bề rộng mỗi cột tuyết
let pile = [];
function resize() {
  c.width = innerWidth; c.height = innerHeight;
  pile = new Array(Math.ceil(innerWidth / W)).fill(0);
}
addEventListener('resize', resize);
resize();
const flakes = Array.from({ length: 120 }, () => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight,
  r: 1 + Math.random() * 2.5, p: Math.random() * 6
}));
// rê chuột qua đống tuyết để gạt
addEventListener('mousemove', e => {
  const i = Math.floor(e.clientX / W);
  for (let k = i - 5; k <= i + 5; k++)
    if (k >= 0 && k < pile.length && e.clientY > innerHeight - pile[k] - 20)
      pile[k] = Math.max(0, Math.min(pile[k], innerHeight - e.clientY - 10));
}, { passive: true });
function draw() {
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#dcefff';
  g.shadowColor = '#7aa7d9';
  g.shadowBlur = 3;
  for (const f of flakes) {
    f.y += f.r * 0.5; f.p += 0.02; f.x += Math.sin(f.p) * 0.5;
    const i = Math.floor(f.x / W);
    if (f.y > c.height - (pile[i] || 0)) {
      if (i >= 0 && i < pile.length && pile[i] < 90)
        for (let k = i - 2; k <= i + 2; k++)
          if (k >= 0 && k < pile.length) pile[k] += f.r * (k === i ? 0.6 : 0.3);
      f.y = -5; f.x = Math.random() * c.width;
    }
    g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill();
  }
  g.beginPath(); g.moveTo(0, c.height);
  pile.forEach((h, i) => g.lineTo(i * W, c.height - h));
  g.lineTo(c.width, c.height); g.fill();
  requestAnimationFrame(draw);
}
draw();
addEventListener('touchmove', e => dispatchEvent(new MouseEvent('mousemove', e.touches[0])), { passive: true });
