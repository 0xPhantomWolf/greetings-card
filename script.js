const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
let w, h, dpr;
let particles = [];
let auto = true; // auto fireworks state
let lastAuto = 0;
let lastTime = performance.now();

function resize() {
  dpr = Math.max(1, window.devicePixelRatio || 1);
  w = canvas.width = Math.floor(window.innerWidth * dpr);
  h = canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
}
window.addEventListener('resize', resize);
resize();

// Utility: random in range
const R = (min, max) => Math.random() * (max - min) + min;

function burst(x, y, hueBase = 140) {
  const count = Math.floor(R(36, 64));
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = R(1.2, 3.2);
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: R(0.9, 1.4),
      age: 0,
      size: R(2, 3.5),
      color: `hsl(${hueBase + R(-18, 18)}, 80%, ${R(52, 70)}%)`
    });
  }
}

function step(t) {
  const dt = (t - lastTime) / 1000; // seconds since last frame
  lastTime = t;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // auto spawn
  if (auto && t - lastAuto > 850) {
    lastAuto = t;
    const x = R(0.2 * w, 0.8 * w);
    const y = R(0.15 * h, 0.45 * h);
    burst(x / dpr, y / dpr, 140); // adjust for display scaling
  }

  // physics & draw
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    p.vy += 0.02; // gravity
    p.vx *= 0.995;
    p.vy *= 0.995; // slight air drag
    p.x += p.vx * 2;
    p.y += p.vy * 2;
    const alpha = Math.max(0, 1 - p.age / p.life);
    if (alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  requestAnimationFrame(step);
}
requestAnimationFrame(step);

// Interactions
const celebrateBtn = document.getElementById('celebrateBtn');
const toggleFireBtn = document.getElementById('toggleFireBtn');
const autoState = document.getElementById('autoState');

function celebrateAt(x, y) {
  burst(x * dpr, y * dpr, 140); // DPI-safe
}

window.addEventListener('pointerdown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'button') return; // skip buttons
  celebrateAt(e.clientX, e.clientY);
});

celebrateBtn.addEventListener('click', () => {
  const rect = document.querySelector('.hero').getBoundingClientRect();
  celebrateAt(rect.left + rect.width * 0.66, rect.top + rect.height * 0.35);
});

toggleFireBtn.addEventListener('click', () => {
  auto = !auto;
  toggleFireBtn.setAttribute('aria-pressed', String(auto));
  autoState.textContent = auto ? 'On' : 'Off';
});

  