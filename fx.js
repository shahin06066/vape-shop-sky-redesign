/* =========================================================
   VAPE SHOP SKY — shared interface layer
   Age gate, chrome, search, cursor, tilt, reveals, marquees,
   saved-items store and the shared product card renderer.
   ========================================================= */
(() => {
  const doc = document;
  const root = doc.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!window.gsap;
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));
  const SVG_HEART =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S3.6 15.2 3.6 9.5a4.35 4.35 0 0 1 8.4-1.4 4.35 4.35 0 0 1 8.4 1.4c0 5.7-8.4 10.9-8.4 10.9Z"/></svg>';

  const FX = (window.FX = { reduce, fine, hasGsap, $, $$ });

  /* ---------------- saved items ---------------- */
  const KEY = 'vss-saved';
  const readSaved = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };
  FX.saved = readSaved();

  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(FX.saved)); } catch (e) {}
    FX.renderSavedCount();
  };
  FX.renderSavedCount = () => {
    $$('[data-fav-count]').forEach((el) => (el.textContent = FX.saved.length));
  };
  FX.isSaved = (slug) => FX.saved.includes(slug);
  FX.toggleSaved = (slug) => {
    FX.saved = FX.isSaved(slug) ? FX.saved.filter((s) => s !== slug) : [...FX.saved, slug];
    persist();
    return FX.isSaved(slug);
  };

  FX.syncSaveButtons = (scope = doc) => {
    $$('[data-save]', scope).forEach((btn) => {
      const on = FX.isSaved(btn.dataset.save);
      btn.classList.toggle('is-saved', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.setAttribute(
        'aria-label',
        (on ? 'Remove ' : 'Save ') + (btn.dataset.name || 'this product') + (on ? ' from' : ' to') + ' your saved items'
      );
    });
  };
  FX.bindSaves = (scope, onChange) => {
    $$('[data-save]', scope).forEach((btn) => {
      if (btn.dataset.saveBound) return;
      btn.dataset.saveBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const on = FX.toggleSaved(btn.dataset.save);
        FX.syncSaveButtons(doc);
        FX.toast(on ? 'Saved to your collection' : 'Removed from your collection');
        if (onChange) onChange();
      });
    });
  };

  /* ---------------- toast ---------------- */
  FX.toast = (message) => {
    let t = $('#toast');
    if (!t) {
      t = doc.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('aria-live', 'polite');
      doc.body.appendChild(t);
    }
    t.textContent = message;
    t.classList.add('is-visible');
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => t.classList.remove('is-visible'), 2600);
  };

  /* ---------------- shared card ---------------- */
  FX.card = (p, index = 0) => {
    const on = FX.isSaved(p.slug);
    const num = String(index + 1).padStart(2, '0');
    return `<article class="p-card" data-tilt data-cursor="VIEW">
      <div class="p-card__visual" style="--photo-bg:${p.bg || '#f4f3ec'}">
        <span class="p-card__tag">${p.tag || 'New in'}</span>
        <button class="p-card__save ${on ? 'is-saved' : ''}" type="button" data-save="${p.slug}" data-name="${p.name}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Save'} ${p.name} ${on ? 'from' : 'to'} your saved items">${SVG_HEART}</button>
        <a class="p-card__media" href="product.html?item=${p.slug}" aria-label="View ${p.name}">
          <img src="assets/${p.img}.webp" alt="${p.name}" loading="lazy" width="800" height="800">
        </a>
        <button class="p-card__quick" type="button" data-quick="${p.slug}">Quick view <span>↗</span></button>
        <span class="p-card__num">${num}</span>
        <span class="p-card__glare" data-glare aria-hidden="true"></span>
      </div>
      <div class="p-card__body">
        <div class="p-card__meta"><span class="p-card__type">${p.type}</span><span class="p-card__stock">In stock</span></div>
        <div class="p-card__head">
          <a class="p-card__name" href="product.html?item=${p.slug}">${p.name}</a>
          <a class="p-card__arrow" href="product.html?item=${p.slug}" aria-label="View ${p.name}">↗</a>
        </div>
        <div class="p-card__price">৳${p.price}<del>৳${p.old}</del></div>
      </div>
    </article>`;
  };

  /* ---------------- ready queue ---------------- */
  let ready = false;
  const readyQueue = [];
  FX.whenReady = (fn) => (ready ? fn() : readyQueue.push(fn));
  const fireReady = () => {
    if (ready) return;
    ready = true;
    FX.ready = true;
    readyQueue.splice(0).forEach((fn) => {
      try { fn(); } catch (e) { console.error(e); }
    });
  };

  /* ---------------- age gate ---------------- */
  const AGE_KEY = 'vss-age-ok';
  const gateHTML = `
    <div class="age-gate" id="ageGate" role="dialog" aria-modal="true" aria-labelledby="ageTitle">
      <div class="age-gate__glow" aria-hidden="true"></div>
      <div class="age-gate__star" aria-hidden="true">✳</div>
      <div class="age-gate__card">
        <a class="brand brand--gate" href="index.html" aria-label="Vape Shop Sky home">
          <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="brand-type">VAPE<span>SHOP</span><em>SKY</em></span>
        </a>
        <span class="eyebrow eyebrow--lime"><i></i> Adults only · 18+</span>
        <h2 id="ageTitle">Are you<br><em>18</em> or over<span class="dot">.</span></h2>
        <p>This store contains nicotine products and is intended for adults only. Nicotine is an addictive substance.</p>
        <div class="age-gate__actions">
          <button class="btn btn--lime" type="button" id="ageYes">Yes, let me in <span>↗</span></button>
          <a class="btn btn--ghost" href="https://www.google.com">No, take me out</a>
        </div>
        <small>By entering you confirm you are of legal age in your country.</small>
      </div>
      <div class="age-gate__stamp" aria-hidden="true">
        <span>18<sup>+</sup></span>
        <small>VERIFY<br>YOUR AGE</small>
      </div>
    </div>`;

  let accepted = false;
  try { accepted = sessionStorage.getItem(AGE_KEY) === '1'; } catch (e) {}

  const buildGate = () => {
    if (accepted) { fireReady(); return; }
    doc.body.insertAdjacentHTML('beforeend', gateHTML);
    root.classList.add('is-locked');
    const gate = $('#ageGate');
    const yes = $('#ageYes');
    const close = () => {
      try { sessionStorage.setItem(AGE_KEY, '1'); } catch (e) {}
      root.classList.remove('is-locked');
      const finish = () => {
        gate.remove();
        fireReady();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      };
      if (hasGsap && !reduce) {
        gsap.timeline({ onComplete: finish })
          .to('.age-gate__card, .age-gate__stamp', { y: -30, autoAlpha: 0, duration: 0.45, ease: 'power3.in' })
          .to(gate, { autoAlpha: 0, duration: 0.4 }, '-=.15');
      } else {
        finish();
      }
    };
    setTimeout(() => yes.focus({ preventScroll: true }), 400);
    yes.addEventListener('click', close);
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && doc.body.contains(gate)) close();
    }, { once: true });
    if (hasGsap && !reduce) {
      gsap.from('.age-gate__card', { y: 40, autoAlpha: 0, duration: 0.8, ease: 'power3.out', delay: 0.15 });
      gsap.from('.age-gate__stamp', { scale: 0.8, autoAlpha: 0, duration: 0.8, ease: 'power3.out', delay: 0.3 });
      gsap.from('.age-gate__star', { autoAlpha: 0, rotation: -30, duration: 1.2, ease: 'power2.out' });
      gsap.to('.age-gate__star', { rotation: 15, duration: 8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  };

  /* ---------------- UI chrome ---------------- */
  const initChrome = () => {
    /* header state + progress */
    const header = $('#siteHeader');
    const progress = $('#scrollProgress');
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (header) header.classList.toggle('is-scrolled', y > 12);
        if (progress) {
          const h = doc.documentElement.scrollHeight - window.innerHeight;
          progress.style.transform = `scaleX(${h > 0 ? Math.min(y / h, 1) : 0})`;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* mobile menu */
    const menu = $('#menuOverlay');
    const burger = $('#menuToggle');
    if (menu && burger) {
      const setMenu = (open) => {
        menu.classList.toggle('is-open', open);
        burger.classList.toggle('is-open', open);
        burger.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-hidden', String(!open));
        root.classList.toggle('is-locked', open);
        if (hasGsap && !reduce) {
          gsap.to(menu, { autoAlpha: open ? 1 : 0, duration: 0.4, ease: 'power2.out', overwrite: true });
          const links = $$('.menu__link', menu);
          if (open) {
            gsap.fromTo(links, { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', delay: 0.08, overwrite: true });
          }
        }
      };
      burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
      $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
      doc.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) setMenu(false);
      });
    }

    /* search overlay */
    const searchHTML = `
      <div class="search-modal" id="searchModal" role="dialog" aria-modal="true" aria-labelledby="searchTitle" aria-hidden="true">
        <div class="search-modal__inner">
          <div class="search-modal__top">
            <span class="eyebrow eyebrow--lime" id="searchTitle"><i></i> Search the store</span>
            <button class="search-modal__close" type="button" data-search-close aria-label="Close search">Close <span>✕</span></button>
          </div>
          <form class="search-modal__form" id="searchForm" action="catalog.html" method="get">
            <input type="search" name="q" id="searchField" placeholder="Try “Caliburn”, “NicSalt”, “watermelon”…" autocomplete="off" aria-label="Search products">
            <button type="submit" aria-label="Search">↗</button>
          </form>
          <div class="search-modal__results" id="searchResults" aria-live="polite"></div>
          <div class="search-modal__tags"><span>Popular</span>
            <button type="button" data-search-term="Caliburn">Caliburn</button>
            <button type="button" data-search-term="NicSalt">NicSalt</button>
            <button type="button" data-search-term="Disposables">Disposables</button>
            <button type="button" data-search-term="Coffee">Coffee</button>
          </div>
        </div>
      </div>`;
    doc.body.insertAdjacentHTML('beforeend', searchHTML);
    const modal = $('#searchModal');
    const field = $('#searchField');
    const results = $('#searchResults');
    let searchOpen = false;

    const renderResults = () => {
      if (!window.products) return;
      const q = field.value.trim().toLowerCase();
      if (!q) {
        results.innerHTML = `<div class="search-modal__hint">Search ${window.products.length} curated products — devices, nic salts, e-liquids and essentials.</div>`;
        return;
      }
      const hits = window.products.filter((p) => `${p.name} ${p.type}`.toLowerCase().includes(q)).slice(0, 6);
      results.innerHTML = hits.length
        ? hits.map((p) => `<a class="search-hit" href="product.html?item=${p.slug}">
            <span class="search-hit__img" style="--photo-bg:${p.bg || '#f4f3ec'}"><img src="assets/${p.img}.webp" alt="" loading="lazy"></span>
            <span class="search-hit__name">${p.name}</span>
            <span class="search-hit__type">${p.type}</span>
            <span class="search-hit__price">৳${p.price}</span>
            <span class="search-hit__go">↗</span>
          </a>`).join('')
        : `<div class="search-modal__empty">No matches for “${field.value.trim()}”. <a href="catalog.html">Browse everything ↗</a></div>`;
    };
    const setSearch = (open) => {
      searchOpen = open;
      modal.classList.toggle('is-open', open);
      modal.setAttribute('aria-hidden', String(!open));
      root.classList.toggle('is-locked', open);
      if (open) {
        renderResults();
        setTimeout(() => field.focus({ preventScroll: true }), 250);
        if (hasGsap && !reduce) {
          gsap.fromTo('.search-modal__inner', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.55, ease: 'power3.out', overwrite: true });
        }
      }
    };
    FX.setSearch = setSearch;
    $$('[data-search-open]').forEach((btn) => btn.addEventListener('click', () => setSearch(true)));
    $$('[data-search-close]', modal).forEach((btn) => btn.addEventListener('click', () => setSearch(false)));
    modal.addEventListener('click', (e) => { if (e.target === modal) setSearch(false); });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchOpen) setSearch(false);
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setSearch(true); }
    });
    field.addEventListener('input', renderResults);
    $$('[data-search-term]').forEach((btn) => btn.addEventListener('click', () => {
      field.value = btn.dataset.searchTerm;
      renderResults();
      field.focus();
    }));
    $('#searchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = field.value.trim();
      window.location.href = 'catalog.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    FX.renderSavedCount();
    FX.syncSaveButtons(doc);
  };

  /* ---------------- quick view ---------------- */
  const initQuickView = () => {
    if (!window.products) return;
    const heart =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S3.6 15.2 3.6 9.5a4.35 4.35 0 0 1 8.4-1.4 4.35 4.35 0 0 1 8.4 1.4c0 5.7-8.4 10.9-8.4 10.9Z"/></svg>';
    doc.body.insertAdjacentHTML('beforeend', `
      <div class="qv" id="quickView" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="qvTitle">
        <div class="qv__scrim" data-qv-close></div>
        <div class="qv__panel">
          <button class="qv__close" type="button" data-qv-close aria-label="Close quick view">Close <span>✕</span></button>
          <div class="qv__media" id="qvMedia">
            <span class="qv__badge" id="qvType"></span>
            <img id="qvImg" src="assets/g5-vision.webp" alt="" width="800" height="800">
            <span class="qv__glow" aria-hidden="true"></span>
          </div>
          <div class="qv__info">
            <span class="eyebrow eyebrow--lime"><i></i> Quick view</span>
            <h2 class="qv__title" id="qvTitle"></h2>
            <div class="qv__price" id="qvPrice"></div>
            <p class="qv__desc" id="qvDesc"></p>
            <div class="qv__specs" id="qvSpecs"></div>
            <div class="qv__actions">
              <a class="btn btn--lime" id="qvLink" href="#">View full details <span>↗</span></a>
              <button class="qv__save" id="qvSave" type="button" aria-pressed="false">${heart}<span>Save</span></button>
            </div>
            <p class="qv__note">Adults only · Order securely on our existing store</p>
          </div>
        </div>
      </div>`);

    const modal = $('#quickView');
    const img = $('#qvImg');
    const media = $('#qvMedia');
    const typeEl = $('#qvType');
    const title = $('#qvTitle');
    const price = $('#qvPrice');
    const desc = $('#qvDesc');
    const specs = $('#qvSpecs');
    const link = $('#qvLink');
    const saveBtn = $('#qvSave');
    let slug = null;
    let open = false;

    const syncSave = () => {
      const on = slug ? FX.isSaved(slug) : false;
      saveBtn.classList.toggle('is-saved', on);
      saveBtn.setAttribute('aria-pressed', String(on));
      saveBtn.querySelector('span').textContent = on ? 'Saved' : 'Save';
    };

    const close = () => {
      if (!open) return;
      open = false;
      modal.setAttribute('aria-hidden', 'true');
      root.classList.remove('is-locked');
      if (hasGsap && !reduce) {
        gsap.to('.qv__panel', {
          y: 26, autoAlpha: 0, duration: 0.3, ease: 'power2.in',
          onComplete: () => modal.classList.remove('is-open')
        });
      } else {
        modal.classList.remove('is-open');
      }
    };

    const openQuick = (s) => {
      const p = window.products.find((x) => x.slug === s);
      if (!p) return;
      slug = s;
      img.src = `assets/${p.img}.webp`;
      img.alt = p.name;
      media.style.setProperty('--photo-bg', p.bg || '#f4f3ec');
      typeEl.textContent = p.type;
      title.textContent = p.name;
      price.innerHTML = `৳${p.price} <del>৳${p.old}</del>`;
      desc.textContent = p.slug === 'uwell-caliburn-g5-vision-kit'
        ? 'A 3.0″ full-screen pod kit with a 1600mAh built-in battery and Storm mode. A new point of view on your everyday.'
        : `A curated ${p.type.toLowerCase()} pick from the Vape Shop Sky collection, chosen for the way you vape.`;
      specs.innerHTML = [
        ['Category', p.type],
        ['Price', `৳${p.price}`],
        ['Ordering', 'On our existing store'],
        ['Availability', 'Confirm when ordering']
      ].map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join('');
      link.href = `product.html?item=${p.slug}`;
      syncSave();
      open = true;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      root.classList.add('is-locked');
      if (hasGsap && !reduce) {
        gsap.fromTo('.qv__panel',
          { y: 40, autoAlpha: 0, scale: 0.97 },
          { y: 0, autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
        gsap.fromTo('#qvImg', { scale: 1.06, autoAlpha: 0.6 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power3.out', overwrite: true });
      }
    };

    FX.openQuick = openQuick;
    doc.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-quick]');
      if (trigger) { e.preventDefault(); openQuick(trigger.dataset.quick); return; }
      if (e.target.closest('[data-qv-close]')) close();
    });
    saveBtn.addEventListener('click', () => {
      if (!slug) return;
      const on = FX.toggleSaved(slug);
      FX.syncSaveButtons(doc);
      syncSave();
      FX.toast(on ? 'Saved to your collection' : 'Removed from your collection');
    });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && open) close();
    });
  };

  /* ---------------- custom cursor ---------------- */
  const initCursor = () => {
    if (!fine || reduce) return;
    const cursor = doc.createElement('div');
    cursor.className = 'cursor';
    cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__ring"></span><span class="cursor__label"></span>';
    doc.body.appendChild(cursor);
    root.classList.add('has-cursor');
    const dot = $('.cursor__dot', cursor);
    const ring = $('.cursor__ring', cursor);
    const label = $('.cursor__label', cursor);
    const moveDot = hasGsap ? gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power2.out' }) : null;
    const moveDotY = hasGsap ? gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power2.out' }) : null;
    const moveRing = hasGsap ? gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' }) : null;
    const moveRingY = hasGsap ? gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' }) : null;
    const moveLabel = hasGsap ? gsap.quickTo(label, 'x', { duration: 0.3, ease: 'power3.out' }) : null;
    const moveLabelY = hasGsap ? gsap.quickTo(label, 'y', { duration: 0.3, ease: 'power3.out' }) : null;

    const place = (x, y) => {
      if (hasGsap) {
        moveDot(x); moveDotY(y); moveRing(x); moveRingY(y); moveLabel(x); moveLabelY(y);
      } else {
        dot.style.transform = ring.style.transform = `translate(${x}px, ${y}px)`;
      }
    };
    window.addEventListener('pointermove', (e) => place(e.clientX, e.clientY), { passive: true });
    doc.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[data-cursor], a, button');
      if (!target) return;
      const custom = target.getAttribute('data-cursor');
      cursor.classList.add('is-active');
      if (custom) {
        label.textContent = custom;
        cursor.classList.add('has-label');
      }
    });
    doc.addEventListener('mouseout', (e) => {
      if (e.target.closest('[data-cursor]')) {
        cursor.classList.remove('has-label');
        label.textContent = '';
      }
      if (!e.relatedTarget || !e.relatedTarget.closest('[data-cursor], a, button')) {
        cursor.classList.remove('is-active');
      }
    });
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    doc.documentElement.addEventListener('mouseleave', () => (cursor.style.opacity = '0'));
    doc.documentElement.addEventListener('mouseenter', () => (cursor.style.opacity = '1'));
  };

  /* ---------------- tilt ---------------- */
  FX.tilt = (scope = doc) => {
    if (!fine || reduce || !hasGsap) return;
    $$('[data-tilt]:not([data-tilt-ready])', scope).forEach((el) => {
      el.dataset.tiltReady = '1';
      const max = parseFloat(el.dataset.tilt) || 8;
      const glare = $('[data-glare]', el);
      gsap.set(el, { transformPerspective: 1100, transformStyle: 'preserve-3d' });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        rx(-py * max);
        ry(px * max);
        if (glare) {
          glare.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
          glare.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
          glare.style.opacity = '1';
        }
      });
      el.addEventListener('pointerleave', () => {
        rx(0); ry(0);
        if (glare) glare.style.opacity = '0';
      });
    });
  };

  /* ---------------- reveals ---------------- */
  FX.reveal = (scope = doc) => {
    const els = $$('[data-reveal]:not([data-reveal-ready])', scope);
    if (!els.length) return;
    if (reduce || !hasGsap) {
      els.forEach((el) => { el.dataset.revealReady = '1'; el.style.opacity = '1'; el.style.transform = 'none'; });
      return;
    }
    els.forEach((el) => {
      el.dataset.revealReady = '1';
      gsap.fromTo(el,
        { y: 48, rotationX: -10, scale: 0.985, transformPerspective: 720, autoAlpha: 0 },
        {
          y: 0,
          rotationX: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 1,
          ease: 'power3.out',
          transformOrigin: '50% 100%',
          delay: parseFloat(el.dataset.delay) || 0,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        }
      );
    });
  };

  /* ---------------- parallax ---------------- */
  FX.parallax = (scope = doc) => {
    if (!hasGsap || reduce || !window.ScrollTrigger) return;
    $$('[data-parallax]:not([data-parallax-ready])', scope).forEach((el) => {
      el.dataset.parallaxReady = '1';
      const amt = parseFloat(el.dataset.parallax) || 0.12;
      gsap.to(el, {
        yPercent: -amt * 100,
        ease: 'none',
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8
        }
      });
    });
  };

  /* ---------------- marquee ---------------- */
  FX.marquee = (scope = doc) => {
    $$('[data-marquee]', scope).forEach((wrap) => {
      if (wrap.dataset.marqueeReady) return;
      wrap.dataset.marqueeReady = '1';
      const track = $('.marquee__track', wrap);
      if (!track) return;
      const speed = parseFloat(wrap.dataset.marquee) || 26;
      if (hasGsap && !reduce) {
        gsap.to(track, { xPercent: -50, duration: speed, ease: 'none', repeat: -1 });
      }
    });
  };

  /* ---------------- counters ---------------- */
  FX.counters = (scope = doc) => {
    $$('[data-count]:not([data-count-ready])', scope).forEach((el) => {
      el.dataset.countReady = '1';
      const target = parseInt(el.dataset.count, 10) || 0;
      if (!hasGsap || reduce) { el.textContent = String(target).padStart(2, '0'); return; }
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target,
        duration: 1.6,
        ease: 'power2.out',
        snap: { v: 1 },
        onUpdate: () => { el.textContent = String(Math.round(obj.v)).padStart(2, '0'); },
        scrollTrigger: { trigger: el, start: 'top 92%', once: true }
      });
    });
  };

  /* ---------------- magnetic ---------------- */
  FX.magnetic = (scope = doc) => {
    if (!fine || reduce || !hasGsap) return;
    $$('[data-magnetic]:not([data-magnetic-ready])', scope).forEach((el) => {
      el.dataset.magneticReady = '1';
      const strength = parseFloat(el.dataset.magnetic) || 18;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        xTo(((e.clientX - r.left) / r.width - 0.5) * strength);
        yTo(((e.clientY - r.top) / r.height - 0.5) * strength);
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  };

  FX.refresh = (scope = doc) => {
    FX.tilt(scope);
    FX.reveal(scope);
    FX.parallax(scope);
    FX.marquee(scope);
    FX.magnetic(scope);
    FX.counters(scope);
    FX.syncSaveButtons(scope);
    FX.bindSaves(scope, () => {});
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };

  /* ---------------- boot ---------------- */
  const boot = () => {
    if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
    initChrome();
    initQuickView();
    initCursor();
    buildGate();
    FX.refresh(doc);
    if (!accepted) root.classList.add('is-locked');
    window.addEventListener('load', () => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
