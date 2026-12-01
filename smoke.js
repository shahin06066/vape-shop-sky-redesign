/* =========================================================
   VAPE SHOP SKY — canvas vapour / smoke system
   Attaches to any <canvas data-smoke="light|dark"> element.
   Emits soft puffs from the top of the product inside the
   parent, drifts them upward, and pauses when off-screen.
   ========================================================= */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const hasIO = 'IntersectionObserver' in window;
  let spriteLight = null;
  let spriteDark = null;

  function makeSprite(kind) {
    const s = document.createElement('canvas');
    s.width = s.height = 128;
    const c = s.getContext('2d');
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    const rgba = (a) => (kind === 'dark'
      ? `rgba(126,112,160,${a})`
      : `rgba(230,238,226,${a})`);
    g.addColorStop(0, rgba(0.85));
    g.addColorStop(0.32, rgba(0.44));
    g.addColorStop(0.66, rgba(0.14));
    g.addColorStop(1, rgba(0));
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    return s;
  }

  function init(canvas) {
    if (!canvas || canvas.dataset.smokeReady) return;
    canvas.dataset.smokeReady = '1';
    if (reduce) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const kind = canvas.dataset.smoke === 'dark' ? 'dark' : 'light';
    const strength = Math.max(0.15, Math.min(1.6, parseFloat(canvas.dataset.smokeStrength || '1')));
    if (kind === 'dark') {
      if (!spriteDark) spriteDark = makeSprite('dark');
    } else if (!spriteLight) {
      spriteLight = makeSprite('light');
    }
    const sprite = kind === 'dark' ? spriteDark : spriteLight;

    const parts = [];
    const state = { x: 0, y: 0, scale: 1 };
    let w = 1;
    let h = 1;
    let raf = 0;
    let last = 0;
    let acc = 0;
    let visible = true;

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const r = parent.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function findSource(parent) {
      return parent.querySelector(
        '[data-smoke-source], .stage__device img, .theatre__device img, .product-stage__img'
      );
    }

    function measure() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const pr = parent.getBoundingClientRect();
      const src = findSource(parent);
      if (src) {
        const r = src.getBoundingClientRect();
        state.x = r.left + r.width / 2 - pr.left;
        state.y = r.top + r.height * 0.055 - pr.top;
        state.scale = Math.max(0.55, Math.min(1.7, r.height / 520));
      } else {
        state.x = pr.width / 2;
        state.y = pr.height * 0.26;
        state.scale = 1;
      }
    }

    function spawn() {
      measure();
      const s = state.scale;
      const n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        parts.push({
          x: state.x + (Math.random() - 0.5) * 22 * s,
          y: state.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.26,
          vy: -(0.55 + Math.random() * 0.6) * (0.7 + s * 0.4),
          r: (6 + Math.random() * 7) * s,
          grow: (26 + Math.random() * 36) * s,
          life: 2.4 + Math.random() * 2,
          age: 0,
          seed: Math.random() * Math.PI * 2,
          swirl: 0.5 + Math.random() * 1.1,
          alpha: (kind === 'dark' ? 0.15 : 0.2) * (0.7 + Math.random() * 0.6) * strength
        });
      }
      if (parts.length > 72) parts.splice(0, parts.length - 72);
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (!last) last = t;
      let dt = (t - last) / 1000;
      last = t;
      if (dt > 0.05) dt = 0.05;
      if (!visible || document.hidden) return;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = kind === 'light' ? 'lighter' : 'source-over';

      acc += dt;
      while (acc > 0.11) { acc -= 0.11; spawn(); }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age >= p.life) { parts.splice(i, 1); continue; }
        const q = p.age / p.life;
        const e = 1 - Math.pow(1 - q, 2.2);
        const px = p.x + Math.sin(p.age * p.swirl + p.seed) * (5 + 20 * q) + p.vx * p.age * 30;
        const py = p.y + p.vy * p.age * 70 - q * q * 20;
        const rad = p.r + p.grow * e;
        ctx.globalAlpha = Math.max(0, Math.sin(Math.min(q, 1) * Math.PI) * p.alpha);
        ctx.drawImage(sprite, px - rad, py - rad, rad * 2, rad * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    function start() {
      if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
    }
    function stop() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    resize();
    measure();
    if ('ResizeObserver' in window && canvas.parentElement) {
      new ResizeObserver(resize).observe(canvas.parentElement);
    }
    if (hasIO) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
      }, { rootMargin: '140px' }).observe(canvas);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop(); else start();
    });
    start();
  }

  function initAll(scope = document) {
    (scope.querySelectorAll ? scope.querySelectorAll('[data-smoke]') : []).forEach(init);
  }

  window.SmokeFX = { init, initAll };

  const boot = () => initAll(document);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
