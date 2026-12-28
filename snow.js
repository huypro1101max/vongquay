(() => {
const c = document.createElement('canvas');
c.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483646';
const btn = document.createElement('div');
btn.textContent = '❄️';
btn.title = 'Bật/tắt tuyết';
btn.style.cssText = 'position:fixed;top:10px;right:10px;font-size:22px;cursor:pointer;z-index:2147483647;user-select:none';
document.documentElement.append(c, btn);
const g = c.getContext('2d'), W = 4;
let on = true, balls = [], bits = [], ledges = [], held = null, start = null;
btn.onclick = () => { on = !on; btn.style.opacity = on ? 1 : 0.4; held = null; };
function resize() { c.width = innerWidth; c.height = innerHeight; }
addEventListener('resize', resize); resize();
const heights = new Map();
const flakes = Array.from({ length: 220 }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 0.6 + Math.random() ** 3 * 3, a: 0.35 + Math.random() * 0.55, p: Math.random() * 6 }));

// các mặt để tuyết đọng: đáy màn hình, nút, ô nhập, tiêu đề
function scan() {
  ledges = [{ key: c, l: 0, w: c.width, y: c.height, max: 60 }];
  for (const el of document.querySelectorAll('button,input,h1,h2,h3,table')) {
    const r = el.getBoundingClientRect();
    if (r.width > 30 && r.top > 0 && r.top < c.height) ledges.push({ key: el, l: r.left, w: r.width, y: r.top, max: 22 });
  }
  for (const s of ledges) {
    const n = Math.ceil(s.w / W);
    if (!heights.has(s.key) || heights.get(s.key).length !== n) heights.set(s.key, new Array(n).fill(0));
    s.h = heights.get(s.key);
  }
}
const col = (s, x) => Math.floor((x - s.l) / W);
const hAt = (s, x) => s.h[col(s, x)] || 0;
const inside = (s, x) => x >= s.l && x < s.l + s.w;
const snowAt = (x, y) => ledges.find(s => inside(s, x) && hAt(s, x) > 3 && y < s.y + 3 && y > s.y - hAt(s, x) - 12);

function burst(x, y, n) {
  for (let i = 0; i < n; i++) bits.push({ x, y, vx: Math.random() * 6 - 3, vy: -Math.random() * 4, life: 40 });
}
// lăn: gom tuyết dưới quả cầu, cầu to dần
function roll(b) {
  for (const s of ledges) {
    if (!inside(s, b.x) || Math.abs(b.y + b.r - s.y) > 30) continue;
    const i = col(s, b.x);
    for (let k = i - 3; k <= i + 3; k++) {
      if (!(s.h[k] > 1) || b.r >= 45) continue;
      const take = Math.min(s.h[k], 4);
      s.h[k] -= take; b.r += take * 0.03;
    }
  }
}
function down(x, y) {
  if (!on) return false;
  scan();
  let b = [...balls].reverse().find(b => Math.hypot(b.x - x, b.y - y) < b.r);
  if (!b && snowAt(x, y)) { b = { x, y: snowAt(x, y).y - 8, r: 8, vy: 0 }; balls.push(b); }
  if (!b) return false;
  held = b; start = { x, y };
  return true;
}
function move(x, y) {
  if (!held) return;
  held.x = x; held.y = y;
  const s = ledges.find(s => inside(s, x) && Math.abs(y - s.y) < 45);
  if (s) { held.y = s.y - held.r; roll(held); }
}
function up(x, y) {
  if (!held) return;
  if (Math.hypot(x - start.x, y - start.y) < 5 && held.r > 12) { held.deco = !held.deco; burst(held.x, held.y - held.r, 25); }
  held.vy = 0; held = null;
}
addEventListener('mousedown', e => { if (e.target !== btn && down(e.clientX, e.clientY)) e.preventDefault(); });
addEventListener('mousemove', e => move(e.clientX, e.clientY));
addEventListener('mouseup', e => up(e.clientX, e.clientY));
addEventListener('touchstart', e => { const t = e.touches[0]; if (e.target !== btn && down(t.clientX, t.clientY)) e.preventDefault(); }, { passive: false });
addEventListener('touchmove', e => { if (!held) return; e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
addEventListener('touchend', e => up(e.changedTouches[0].clientX, e.changedTouches[0].clientY));

function dot(x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function fall() {
  const done = [];
  for (const b of [...balls].sort((a, z) => z.y - a.y)) {
    if (b === held) continue;
    let rest = c.height - b.r, under = null;
    for (const s of ledges) if (inside(s, b.x) && s.y >= b.y + b.r - 12) rest = Math.min(rest, s.y - b.r);
    for (const o of done) {
      const top = o.y - o.r - b.r + 6;
      if (Math.abs(b.x - o.x) < o.r && b.y < o.y && top < rest) { rest = top; under = o; }
    }
    b.vy += 0.6; b.y += b.vy;
    if (b.y >= rest) { b.y = rest; b.vy = 0; if (under) b.x += (under.x - b.x) * 0.2; } // hít vào giữa
    done.push(b);
  }
}
function drawBall(b) {
  const { x, y, r } = b;
  dot(x, y, r, '#fff');
  if (!b.deco) return;
  const head = !balls.some(o => o !== b && Math.abs(o.x - x) < r && o.y < y - r * 0.5);
  if (!head) { dot(x, y - r * 0.25, r * 0.1, '#222'); dot(x, y + r * 0.25, r * 0.1, '#222'); return; }
  dot(x - r * 0.3, y - r * 0.25, r * 0.11, '#222'); dot(x + r * 0.3, y - r * 0.25, r * 0.11, '#222');
  g.fillStyle = '#ff8c1a'; g.beginPath(); g.moveTo(x, y - r * 0.1); g.lineTo(x + r * 0.9, y + r * 0.08); g.lineTo(x, y + r * 0.2); g.fill();
  g.fillStyle = '#d6333f'; g.fillRect(x - r * 0.85, y + r * 0.6, r * 1.7, r * 0.3); g.fillRect(x + r * 0.3, y + r * 0.7, r * 0.3, r * 0.9);
}
function draw() {
  requestAnimationFrame(draw);
  g.clearRect(0, 0, c.width, c.height);
  if (!on) return;
  scan();
  for (const f of flakes) {
    const wind = Math.sin(Date.now() / 4000) * 0.4;
    f.y += 0.35 + f.r * 0.35; f.p += 0.01 + f.r * 0.004; f.x += Math.sin(f.p) * 0.4 + wind * f.r * 0.5;
    f.x = (f.x + c.width) % c.width;
    const s = ledges.find(s => inside(s, f.x) && f.y >= s.y - hAt(s, f.x) && f.y < s.y - hAt(s, f.x) + 4);
    if (s || f.y > c.height) {
      if (s) { const i = col(s, f.x);
        for (let k = i - 3; k <= i + 3; k++) if (k >= 0 && k < s.h.length && s.h[k] < s.max) s.h[k] += f.r * (1 - Math.abs(k - i) / 4) * 0.7; }
      f.y = -5; f.x = Math.random() * c.width;
    }
    g.globalAlpha = f.a; dot(f.x, f.y, f.r, '#fff');
  }
  g.globalAlpha = 1; g.shadowColor = '#7aa7d9'; g.shadowBlur = 4;
  g.fillStyle = '#eef6ff';
  for (const s of ledges) {
    // làm mượt: tuyết cao trượt bớt sang chỗ thấp
    for (let i = 0; i < s.h.length - 1; i++) {
      const d = (s.h[i] - s.h[i + 1]) * 0.08;
      s.h[i] -= d; s.h[i + 1] += d;
    }
    g.beginPath(); g.moveTo(s.l, s.y);
    s.h.forEach((h, i) => g.lineTo(s.l + i * W, s.y - h));
    g.lineTo(s.l + s.w, s.y); g.fill();
  }
  fall();
  balls.forEach(drawBall);
  bits = bits.filter(p => p.life-- > 0);
  for (const p of bits) { p.x += p.vx; p.y += p.vy; p.vy += 0.2; dot(p.x, p.y, 2, '#fff'); }
  g.shadowBlur = 0;
}
draw();
})();
