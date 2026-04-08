/* ═══════════════════════════════════════════════════════════
   SPENDSMART – Landing.js v3
   • Expense-themed animated canvas background
   • Scroll reveal (simple fade)
   • Counter animation
   • Nav scroll class
   ═══════════════════════════════════════════════════════════ */

/* ──────────────────────────────────────────────────────────
   1. PAGE LOADER
   ────────────────────────────────────────────────────────── */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (loader) {
    setTimeout(() => loader.classList.add('fade-out'), 400);
  }
});

/* ──────────────────────────────────────────────────────────
   2. NAV SCROLL CLASS
   ────────────────────────────────────────────────────────── */
const nav = document.getElementById('landing-nav');
if (nav) {
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
}

/* ──────────────────────────────────────────────────────────
   3. EXPENSE-THEMED ANIMATED CANVAS BACKGROUND
   ────────────────────────────────────────────────────────── */
(function initExpenseCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Check dark mode
  function isDark() {
    return document.body.classList.contains('dark-mode');
  }

  // Resize
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // ── Color scheme ──
  // Light: very subtle dark-blue tint symbols
  // Dark: very subtle blue-tinted symbols

  // ── Symbol types to float ──
  const TYPES = [
    { draw: drawCurrencySymbol, label: '₹' },
    { draw: drawCurrencySymbol, label: '$' },
    { draw: drawBarChart       },
    { draw: drawTrendArrow     },
    { draw: drawCoin           },
    { draw: drawReceipt        },
    { draw: drawPieSlice       },
    { draw: drawCurrencySymbol, label: '%' },
  ];

  const PARTICLE_COUNT = 28;
  const particles = [];

  function randomBetween(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Create particles
  function createParticle() {
    const type = pick(TYPES);
    return {
      x:      randomBetween(0, canvas.width),
      y:      randomBetween(0, canvas.height),
      size:   randomBetween(14, 36),
      vx:     randomBetween(-0.18, 0.18),
      vy:     randomBetween(-0.25, -0.08),   // mostly drift upward slowly
      alpha:  randomBetween(0.04, 0.12),
      alphaTarget: randomBetween(0.04, 0.12),
      alphaDelta: randomBetween(0.0003, 0.0008) * (Math.random() > 0.5 ? 1 : -1),
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-0.003, 0.003),
      type,
    };
  }

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = createParticle();
    // Spread initial positions across full canvas height
    p.y = randomBetween(0, canvas.height);
    particles.push(p);
  }

  // ── Draw functions ──

  function drawCurrencySymbol(ctx, size, label) {
    ctx.font = `${Math.round(size * 0.85)}px "DM Sans", "Inter", sans-serif`;
    ctx.fontWeight = 'bold';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label || '₹', 0, 0);
  }

  function drawBarChart(ctx, size) {
    const w = size * 0.22;
    const gap = size * 0.08;
    const heights = [0.5, 0.85, 0.35, 0.65, 0.45];
    const totalW = heights.length * (w + gap) - gap;
    let x = -totalW / 2;
    heights.forEach(h => {
      const barH = size * h;
      ctx.beginPath();
      ctx.rect(x, -barH / 2, w, barH);
      ctx.fill();
      x += w + gap;
    });
  }

  function drawTrendArrow(ctx, size) {
    const s = size * 0.4;
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.4);
    ctx.lineTo(-s * 0.1, -s * 0.4);
    ctx.lineTo(s * 0.5, -s * 0.8);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(s * 0.5, -s * 0.8);
    ctx.lineTo(s * 0.15, -s * 0.5);
    ctx.lineTo(s * 0.8, -s * 0.55);
    ctx.closePath();
    ctx.fill();
  }

  function drawCoin(ctx, size) {
    const r = size * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.09;
    ctx.stroke();
    // ₹ inside
    ctx.font = `bold ${Math.round(r * 0.85)}px "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('₹', 0, 1);
  }

  function drawReceipt(ctx, size) {
    const w = size * 0.55;
    const h = size * 0.75;
    const lh = size * 0.12;
    const lw1 = size * 0.3;
    const lw2 = size * 0.2;
    // Body
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.07;
    ctx.lineJoin = 'round';
    ctx.strokeRect(-w/2, -h/2, w, h);
    // Lines (text rows)
    const lineYs = [-h/2 + h*0.2, -h/2 + h*0.38, -h/2 + h*0.56, -h/2 + h*0.74];
    lineYs.forEach((ly, i) => {
      ctx.beginPath();
      ctx.moveTo(-lw1/2, ly);
      ctx.lineTo((i % 2 === 0 ? lw1 : lw2)/2, ly);
      ctx.stroke();
    });
  }

  function drawPieSlice(ctx, size) {
    const r = size * 0.38;
    // Full circle outline
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = size * 0.09;
    ctx.stroke();
    // Slice fill (35%)
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -Math.PI/2, -Math.PI/2 + 2.2);
    ctx.closePath();
    ctx.globalAlpha *= 0.5;
    ctx.fill();
    ctx.globalAlpha /= 0.5;
    // Divider line
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();
  }

  // ── Main loop ──
  function getSymbolColor() {
    return isDark() ? 'rgba(100, 160, 255, 1)' : 'rgba(30, 60, 140, 1)';
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const color = getSymbolColor();

    particles.forEach(p => {
      // Move
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;

      // Breathe alpha
      p.alpha += p.alphaDelta;
      if (p.alpha > 0.13 || p.alpha < 0.03) {
        p.alphaDelta *= -1;
        p.alpha = Math.max(0.03, Math.min(0.13, p.alpha));
      }

      // Wrap when off screen
      if (p.y < -60) {
        p.y = canvas.height + 60;
        p.x = randomBetween(0, canvas.width);
      }
      if (p.x < -60)  p.x = canvas.width + 60;
      if (p.x > canvas.width + 60)  p.x = -60;

      // Draw
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;

      if (p.type.label) {
        drawCurrencySymbol(ctx, p.size, p.type.label);
      } else {
        p.type.draw(ctx, p.size);
      }

      ctx.restore();
    });

    requestAnimationFrame(animate);
  }

  animate();
})();

/* ──────────────────────────────────────────────────────────
   4. SCROLL REVEAL
   ────────────────────────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay ? parseInt(el.dataset.delay) : 0;
        setTimeout(() => el.classList.add('in-view'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ──────────────────────────────────────────────────────────
   5. COUNTER ANIMATION (hero stats)
   ────────────────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.hero-stat-value[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      if (target === 0) { el.textContent = '0'; observer.unobserve(el); return; }
      const duration = 1200;
      const start = performance.now();
      const update = (now) => {
        const pct = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - pct, 3);
        el.textContent = Math.round(eased * target).toLocaleString();
        if (pct < 1) requestAnimationFrame(update);
      };
      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();
