/* =========================================================
   VAPE SHOP SKY — home page
   ========================================================= */
(() => {
  const { $, $$, reduce, fine, hasGsap } = window.FX;
  const gsap = window.gsap;

  const categories = [
    ['Pod kits', 'Devices', 'cat-device'],
    ['NicSalt', 'Smooth favourites', 'cat-salt-crop'],
    ['E-liquids', 'Find your flavour', 'cat-juice-crop'],
    ['Disposables', 'Ready to go', 'cat-puff-crop'],
    ['Accessories', 'The essentials', 'cat-access-crop']
  ];

  /* ---------------- categories ---------------- */
  const categoryGrid = $('#categoryGrid');
  if (categoryGrid) {
    categoryGrid.innerHTML = categories.map(([name, sub, img], i) => `
      <a class="cat-card" href="catalog.html?category=${encodeURIComponent(name)}" data-tilt="6">
        <span class="cat-card__top">
          <span class="cat-card__num">${String(i + 1).padStart(2, '0')} / ${sub}</span>
          <span class="cat-card__go" aria-hidden="true">↗</span>
        </span>
        <span class="cat-card__img"><img src="assets/${img}.webp" alt="${name}" loading="lazy" width="800" height="800"></span>
        <span class="cat-card__body">
          <span class="cat-card__name">${name}</span>
          <span class="cat-card__sub">${sub}</span>
        </span>
        <span class="cat-card__glare" data-glare aria-hidden="true"></span>
      </a>`).join('');
  }

  /* ---------------- products ---------------- */
  const grid = $('#productGrid');
  const count = $('#productCount');
  const empty = $('#emptyState');
  let selected = 'All';

  function animateCards(cards) {
    if (!hasGsap || reduce) return;
    gsap.fromTo(cards, { y: 26, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'power2.out', overwrite: true
    });
  }

  function render() {
    if (!grid) return;
    const items = products.filter((p) => selected === 'All' || p.type === selected);
    grid.innerHTML = items.map((p, i) => window.FX.card(p, i)).join('');
    if (count) count.textContent = `Showing ${items.length} product${items.length === 1 ? '' : 's'}`;
    if (empty) empty.hidden = items.length > 0;
    window.FX.tilt(grid);
    window.FX.syncSaveButtons(grid);
    window.FX.bindSaves(grid, () => {
      window.FX.tilt(grid);
      window.FX.syncSaveButtons(grid);
    });
    animateCards($$('.p-card', grid));
  }

  $$('.pill[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (selected === btn.dataset.filter) return;
      selected = btn.dataset.filter;
      $$('.pill[data-filter]').forEach((b) => b.classList.toggle('is-active', b === btn));
      render();
    });
  });

  render();

  /* ---------------- showcase rail ---------------- */
  const initShowcase = () => {
    const section = $('#showcase');
    const rail = $('#showcaseRail');
    const track = $('#showcaseTrack');
    if (!section || !rail || !track || !window.products) return;

    track.innerHTML = products.map((p, i) => window.FX.card(p, i)).join('');
    track.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
    window.FX.tilt(track);
    window.FX.syncSaveButtons(track);
    window.FX.bindSaves(track, () => window.FX.syncSaveButtons(track));

    const bar = $('#showcaseBar');
    const prev = $('[data-rail-prev]');
    const next = $('[data-rail-next]');
    const setBar = (v) => { if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; };
    const step = () => {
      const card = track.querySelector('.p-card');
      const cs = getComputedStyle(track);
      const gap = parseFloat(cs.columnGap || cs.gap) || 22;
      return card ? card.getBoundingClientRect().width + gap : Math.round(window.innerWidth * 0.6);
    };
    const isPinned = () => section.classList.contains('is-pinned');
    const go = (dir) => {
      if (isPinned()) window.scrollBy({ top: dir * step(), left: 0, behavior: 'smooth' });
      else rail.scrollBy({ left: dir * step(), behavior: 'smooth' });
    };
    if (prev) prev.addEventListener('click', () => go(-1));
    if (next) next.addEventListener('click', () => go(1));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    });

    /* drag with a mouse when the rail is a native scroller */
    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (isPinned() || e.pointerType === 'touch') return;
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startLeft = rail.scrollLeft;
      rail.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = Math.abs(dx);
      rail.scrollLeft = startLeft - dx;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    rail.addEventListener('click', (e) => {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    const updateNativeBar = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      setBar(max > 0 ? rail.scrollLeft / max : 0);
    };
    rail.addEventListener('scroll', () => { if (!isPinned()) updateNativeBar(); }, { passive: true });
    updateNativeBar();

    if (!hasGsap || reduce || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1025px)', () => {
      section.classList.add('is-pinned');
      rail.scrollLeft = 0;
      const padding = () => {
        const cs = getComputedStyle(rail);
        return (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
      };
      const distance = () => Math.max(0, track.scrollWidth - (rail.clientWidth - padding()));
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setBar(self.progress)
        }
      });
      return () => {
        section.classList.remove('is-pinned');
        if (tween.scrollTrigger) tween.scrollTrigger.kill();
        tween.kill();
        gsap.set(track, { clearProps: 'x' });
      };
    });
    mm.add('(max-width: 1024px)', () => {
      section.classList.remove('is-pinned');
      updateNativeBar();
    });
  };

  initShowcase();

  /* ---------------- motion ---------------- */
  const bootMotion = () => {
    if (!hasGsap || reduce) return;

    /* hero intro */
    const intro = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.1 });
    intro
      .from('.hero__eyebrow', { y: 16, autoAlpha: 0, duration: 0.6 })
      .from('.hero__title .line', { yPercent: 112, rotate: 2.5, duration: 1.15, stagger: 0.11 }, '-=.25')
      .from('.hero__lede', { y: 18, autoAlpha: 0, duration: 0.7 }, '-=.75')
      .from('.hero__actions .btn', { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, '-=.55')
      .from('.hero__meta', { y: 16, autoAlpha: 0, duration: 0.6 }, '-=.5')
      .from('.hero__stage', { autoAlpha: 0, scale: 0.94, duration: 1.2 }, '-=1')
      .from('.stage__chip', { y: 12, autoAlpha: 0, duration: 0.5, stagger: 0.09 }, '-=.6');

    /* idle float + orbits */
    gsap.to('#heroFloat', { y: -15, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('#heroDevice', { rotationZ: 1.6, duration: 4.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('#ringA', { rotation: 360, duration: 70, ease: 'none', repeat: -1 });
    gsap.to('#ringB', { rotation: -360, duration: 46, ease: 'none', repeat: -1 });

    /* pointer tilt on the hero stage */
    if (fine) {
      const stage = $('#heroStage');
      if (stage) {
        const ry = gsap.quickTo(stage, 'rotationY', { duration: 1, ease: 'power3.out' });
        const rx = gsap.quickTo(stage, 'rotationX', { duration: 1, ease: 'power3.out' });
        $('.hero').addEventListener('pointermove', (e) => {
          const r = $('.hero').getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ry(px * 9);
          rx(-py * 6);
        });
        $('.hero').addEventListener('pointerleave', () => { ry(0); rx(0); });
      }
    }

    /* hero scroll-out parallax */
    gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    })
      .to('.hero__copy', { y: -80, autoAlpha: 0.3 }, 0)
      .to('.hero__stage', { y: -46, scale: 1.06, rotate: 1.5 }, 0)
      .to('.hero__ghost', { x: -90 }, 0)
      .to('.hero__grid', { y: -50 }, 0)
      .to('.hero .smoke-canvas', { autoAlpha: 0.2 }, 0);

    /* category cards */
    gsap.from('.cat-card', {
      y: 54, autoAlpha: 0, duration: 0.85, stagger: 0.07, ease: 'power3.out',
      scrollTrigger: { trigger: '.category-grid', start: 'top 85%', once: true }
    });

    /* theatre */
    const device = $('#theatreDevice');
    if (device) {
      gsap.fromTo(device,
        { rotationY: -26, rotationZ: -3 },
        {
          rotationY: 26, rotationZ: 3, ease: 'none',
          scrollTrigger: { trigger: '.theatre', start: 'top 80%', end: 'bottom bottom', scrub: 1 }
        }
      );
      gsap.to('.theatre__ring--a', { rotation: 360, duration: 80, ease: 'none', repeat: -1 });
      gsap.to('.theatre__ring--b', { rotation: -360, duration: 52, ease: 'none', repeat: -1 });
    }

    const meter = $('#theatreMeter');
    if (meter) {
      gsap.fromTo(meter, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.theatre', start: 'top 62%', end: 'bottom bottom', scrub: true }
      });
    }

    const badge = $('#theatreBadge');
    const setActiveFeature = (feature) => {
      $$('[data-feature]').forEach((f) => f.classList.toggle('is-active', f === feature));
      if (!badge) return;
      const label = feature.dataset.label;
      badge.innerHTML = `<i></i> ${label}`;
      gsap.fromTo(badge, { y: 8, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out', overwrite: true });
    };
    $$('[data-feature]').forEach((feature) => {
      ScrollTrigger.create({
        trigger: feature,
        start: 'top 70%',
        end: 'bottom 30%',
        onEnter: () => setActiveFeature(feature),
        onEnterBack: () => setActiveFeature(feature)
      });
    });

    /* editorial */
    const sphere = $('#editorialSphere');
    const star = $('#editorialStar');
    if (sphere) gsap.to(sphere, { y: -20, duration: 5.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    if (star) gsap.to(star, { rotation: 360, duration: 46, ease: 'none', repeat: -1 });
    const art = $('.editorial__art');
    if (art) {
      gsap.from(art, {
        scale: 0.9, autoAlpha: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: art, start: 'top 85%', once: true }
      });
    }
  };

  window.FX.whenReady(bootMotion);
})();
