/* =========================================================
   VAPE SHOP SKY — catalogue & product page
   ========================================================= */
(() => {
  const { $, $$, reduce, fine, hasGsap } = window.FX;
  const gsap = window.gsap;
  const main = $('#storeMain');
  if (!main) return;

  const params = new URLSearchParams(location.search);
  const isProduct = location.pathname.endsWith('product.html');
  const TYPES = ['All', 'Devices', 'NicSalt', 'E-liquid', 'Disposables', 'Accessories'];
  const catMap = {
    'Pod kits': 'Devices',
    NicSalt: 'NicSalt',
    'E-liquids': 'E-liquid',
    Disposables: 'Disposables',
    Accessories: 'Accessories'
  };
  const heart =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4S3.6 15.2 3.6 9.5a4.35 4.35 0 0 1 8.4-1.4 4.35 4.35 0 0 1 8.4 1.4c0 5.7-8.4 10.9-8.4 10.9Z"/></svg>';
  const num = (n) => String(n).padStart(2, '0');

  const animateCards = (cards) => {
    if (!hasGsap || reduce) return;
    gsap.fromTo(cards, { y: 26, autoAlpha: 0 }, {
      y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, ease: 'power2.out', overwrite: true
    });
  };

  /* =========================================================
     PRODUCT PAGE
     ========================================================= */
  if (isProduct) {
    const product = products.find((p) => p.slug === params.get('item'));

    if (!product) {
      main.innerHTML = `<section class="not-found">
        <div class="not-found__ghost" aria-hidden="true">404</div>
        <span class="eyebrow eyebrow--lime"><i></i> Nothing here</span>
        <h1>Product not <em style="font-family:var(--font-serif);font-style:italic;font-weight:400;color:var(--lime)">found</em><span class="dot">.</span></h1>
        <p>That page has drifted off. Let's find something else for you in the collection.</p>
        <a class="btn btn--lime" href="catalog.html">Explore the collection <span>↗</span></a>
      </section>`;
      window.FX.refresh(main);
      return;
    }

    document.title = product.name + ' — Vape Shop Sky';
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `Explore ${product.name} at Vape Shop Sky. View details, current pricing and ordering on our existing store.`);

    const desc =
      product.slug === 'uwell-caliburn-g5-vision-kit'
        ? 'Meet the Uwell Caliburn G5 Vision — a 3.0″ full-screen pod kit with a 1600mAh built-in battery and Storm mode. A new point of view on your everyday, part of the Caliburn G5 series.'
        : `A curated ${product.type.toLowerCase()} pick from the Vape Shop Sky collection. Explore the full details, confirm current pricing and order securely on our existing store.`;

    const specs =
      product.slug === 'uwell-caliburn-g5-vision-kit'
        ? [['Series', 'Uwell Caliburn G5'], ['Battery', '1600mAh built-in'], ['Display', '3.0″ full colour'], ['Mode', 'Storm mode']]
        : [['Category', product.type], ['Selection', 'Curated by Vape Shop Sky'], ['Ordering', 'On our existing store'], ['Availability', 'Confirm when ordering']];

    const related = products
      .filter((p) => p.slug !== product.slug)
      .sort((a, b) => (b.type === product.type) - (a.type === product.type))
      .slice(0, 4);

    const badge = ['Authentic', 'Adults only', product.type];

    main.innerHTML = `<div class="product-page">
      <div class="product-view">
        <div class="product-visual">
          <div class="product-stage" data-tilt="4" data-cursor="VIEW" style="--photo-bg:${product.bg || '#f4f3ec'}">
            <span class="product-stage__tag">Vape Shop Sky / ${product.type}</span>
            <span class="product-stage__ring" aria-hidden="true"></span>
            <span class="product-stage__ring product-stage__ring--b" aria-hidden="true"></span>
            <span class="product-stage__glow" aria-hidden="true"></span>
            <img class="product-stage__img" src="assets/${product.img}.webp" alt="${product.name}" width="800" height="800">
            <canvas class="smoke-canvas" data-smoke="dark" data-smoke-strength="0.7" aria-hidden="true"></canvas>
            <span class="product-stage__num" aria-hidden="true">${num(products.indexOf(product) + 1)}</span>
            <span class="product-stage__glare" data-glare aria-hidden="true"></span>
          </div>
          <div class="product-visual__note"><span>Curated by Vape Shop Sky</span><span>18+ / Nicotine product</span></div>
        </div>

        <div class="product-info">
          <nav class="crumb" aria-label="Breadcrumb">
            <a href="index.html">Home</a><span class="crumb-sep">/</span>
            <a href="catalog.html">Collection</a><span class="crumb-sep">/</span>
            <span>${product.name}</span>
          </nav>
          <span class="eyebrow eyebrow--lime"><i></i> Your next discovery</span>
          <h1>${product.name}<span class="dot">.</span></h1>
          <a class="product-type-link" href="catalog.html?category=${encodeURIComponent(product.type)}">${product.type} <span>↗</span></a>
          <p class="product-description">${desc}</p>
          <div class="product-price">৳${product.price} <del>৳${product.old}</del></div>
          <p class="price-note">Price shown from our current store. Please confirm price and availability when ordering.</p>
          <div class="product-actions">
            <a class="btn btn--lime" data-magnetic href="https://vapeshopsky.com/products/${product.slug}">Order on our store <span>↗</span></a>
            <button class="save-detail" type="button" data-save="${product.slug}" data-name="${product.name}" aria-label="Save ${product.name}">${heart}</button>
          </div>
          <div class="product-badges">${badge.map((b) => `<span>${b}</span>`).join('')}</div>
          <div class="product-specs">
            ${specs.map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`).join('')}
            <div><span>Ordering</span><strong>Securely on our store ↗</strong></div>
            <div><span>Support</span><strong>WhatsApp our team</strong></div>
          </div>
          <p class="product-help">Need a hand? <a href="https://wa.me/8801777580971">Chat with our team ↗</a></p>
        </div>
      </div>

      <section class="related">
        <div class="section-head">
          <div class="section-head__main">
            <span class="eyebrow eyebrow--lime"><i></i> More to discover</span>
            <h2 class="section-title">You might <em>also like</em><span class="dot">.</span></h2>
          </div>
          <a class="under-link under-link--light" href="catalog.html">Explore the collection <span>↗</span></a>
        </div>
        <div class="product-grid related__grid" id="relatedGrid">
          ${related.map((p, i) => window.FX.card(p, i)).join('')}
        </div>
      </section>

      <div class="product-dock">
        <div class="product-dock__price"><span>৳${product.price}</span><del>৳${product.old}</del></div>
        <a class="btn btn--lime" href="https://vapeshopsky.com/products/${product.slug}">Order <span>↗</span></a>
        <button class="product-dock__save" type="button" data-save="${product.slug}" data-name="${product.name}" aria-label="Save ${product.name}">${heart}</button>
      </div>
    </div>`;

    window.FX.refresh(main);
    if (window.SmokeFX) window.SmokeFX.initAll(main);
    window.FX.bindSaves(main, () => window.FX.syncSaveButtons(main));

    window.FX.whenReady(() => {
      if (!hasGsap || reduce) return;
      gsap.from('.product-stage', { y: 40, autoAlpha: 0, scale: 0.96, duration: 1, ease: 'power3.out' });
      gsap.from('.product-info > *', { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: 'power3.out', delay: 0.15 });
      gsap.from('.product-dock', { y: 30, autoAlpha: 0, duration: 0.6, delay: 0.7, ease: 'power3.out' });
      gsap.to('.product-stage__ring', { rotation: 360, duration: 60, ease: 'none', repeat: -1 });
      gsap.from('.related .section-head, .related__grid .p-card', {
        y: 30, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'power2.out',
        scrollTrigger: { trigger: '.related', start: 'top 80%', once: true }
      });
      window.ScrollTrigger.refresh();
    });

    return;
  }

  /* =========================================================
     CATALOGUE
     ========================================================= */
  let category = catMap[params.get('category')] || params.get('category') || 'All';
  if (!TYPES.includes(category)) category = 'All';
  let search = params.get('q') || '';
  let savedOnly = params.get('saved') === '1';
  let sort = 'featured';

  const countFor = (type) => products.filter((p) => type === 'All' || p.type === type).length;

  main.innerHTML = `<div class="catalog-page">
    <section class="page-hero">
      <div class="page-hero__bg" aria-hidden="true">
        <span class="page-hero__glow"></span>
        <span class="page-hero__ghost" id="heroGhost">${savedOnly ? 'SAVED' : 'COLLECTION'}</span>
      </div>
      <div class="page-hero__inner">
        <div class="page-hero__main">
          <nav class="crumb" aria-label="Breadcrumb">
            <a href="index.html">Home</a><span class="crumb-sep">/</span>
            <span>${savedOnly ? 'Saved items' : 'The collection'}</span>
          </nav>
          <span class="eyebrow eyebrow--lime"><i></i> ${savedOnly ? 'Your saved edit' : 'Something good awaits'}</span>
          <h1 id="collectionTitle">${savedOnly ? 'Saved <em>items</em>' : 'The <em>collection</em>'}<span class="dot">.</span></h1>
        </div>
        <div class="page-hero__side">
          <p id="collectionIntro">${savedOnly ? 'The pieces you have your eye on. Saved in this browser, ready whenever you are.' : 'Discover our featured devices, flavours and everyday essentials — thoughtfully picked for the way you vape.'}</p>
          <div class="page-hero__stats">
            <div><strong>${num(products.length)}</strong><span>Curated picks</span></div>
            <div><strong>05</strong><span>Categories</span></div>
            <div><strong>18+</strong><span>Adults only</span></div>
          </div>
        </div>
      </div>
    </section>

    <div class="catalog-body">
      <div class="catalog-layout">
        <aside class="catalog-sidebar" aria-label="Filter by category">
          <div class="side-block">
            <h3>Shop by category</h3>
            <div class="side-cat-block">
              ${TYPES.map((t) => `<button class="side-cat ${!savedOnly && t === category ? 'is-active' : ''}" type="button" data-category="${t}">${t === 'All' ? 'All products' : t}<small>${num(countFor(t))}</small></button>`).join('')}
              <div class="side-sep"></div>
              <button class="side-cat side-cat--saved ${savedOnly ? 'is-active' : ''}" type="button" data-category="saved">Saved items <small>♡</small></button>
            </div>
          </div>
          <p class="side-note">Looking for something else? Browse the complete, current inventory on <a href="https://vapeshopsky.com/products">our existing store ↗</a>.</p>
        </aside>

        <div class="catalog-main">
          <div class="catalog-tools">
            <form class="catalog-search" id="catalogSearch" role="search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
              <input id="catalogInput" type="search" placeholder="Search the collection…" aria-label="Search the collection" value="${search.replace(/"/g, '&quot;')}">
              <button type="submit" aria-label="Search">↗</button>
            </form>
            <label class="sort-wrap">Sort by
              <select id="sort">
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="az">Name: A to Z</option>
              </select>
            </label>
          </div>

          <div class="saved-note ${savedOnly ? 'is-visible' : ''}" id="savedNote">
            <span>♡</span> Showing your saved items.
            <a href="catalog.html">See all products ↗</a>
          </div>

          <div class="catalog-results">
            <span id="resultCount"></span>
            <span>Curated selection</span>
          </div>

          <div class="product-grid catalog-grid" id="catalogGrid"></div>
          <div class="empty catalog-empty" id="catalogEmpty" hidden></div>

          <div class="catalog-note">
            This preview features a curated selection. Browse the complete, current inventory on
            <a href="https://vapeshopsky.com/products">our existing store ↗</a>. Prices and availability should be confirmed there.
          </div>
        </div>
      </div>
    </div>
  </div>`;

  const input = $('#catalogInput');
  const sortEl = $('#sort');
  const grid = $('#catalogGrid');
  const resultCount = $('#resultCount');
  const emptyEl = $('#catalogEmpty');
  const savedNote = $('#savedNote');
  const titleEl = $('#collectionTitle');
  const introEl = $('#collectionIntro');
  const ghostEl = $('#heroGhost');

  const hexPrice = (p) => Number(p.price.replace(/,/g, ''));

  function setEmptyMessage() {
    emptyEl.innerHTML = savedOnly
      ? `<span>♡</span><p>Nothing saved yet. Tap the heart on any product to keep it here.<br><a href="catalog.html">Browse the collection ↗</a></p>`
      : `<span>✳</span><p>No products found. Try another search or category.<br><a href="catalog.html">View all products ↗</a></p>`;
  }

  function render() {
    let items = products.filter((p) =>
      (category === 'All' || p.type === category) &&
      (!savedOnly || window.FX.isSaved(p.slug)) &&
      (`${p.name} ${p.type}`.toLowerCase().includes(search.toLowerCase()))
    );

    if (sort === 'low' || sort === 'high') {
      items = items.sort((a, b) => (hexPrice(a) - hexPrice(b)) * (sort === 'low' ? 1 : -1));
    } else if (sort === 'az') {
      items = items.sort((a, b) => a.name.localeCompare(b.name));
    }

    grid.innerHTML = items.map((p, i) => window.FX.card(p, i)).join('');
    resultCount.innerHTML = `<b>${items.length}</b> product${items.length === 1 ? '' : 's'}`;
    emptyEl.hidden = items.length > 0;
    if (!items.length) setEmptyMessage();
    savedNote.classList.toggle('is-visible', savedOnly);

    $$('[data-category]').forEach((b) => {
      b.classList.toggle('is-active', savedOnly ? b.dataset.category === 'saved' : b.dataset.category === category);
    });

    window.FX.tilt(grid);
    window.FX.syncSaveButtons(grid);
    window.FX.bindSaves(grid, () => {
      window.FX.tilt(grid);
      window.FX.syncSaveButtons(grid);
      if (savedOnly) render();
    });
    animateCards($$('.p-card', grid));
  }

  $$('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => {
      savedOnly = btn.dataset.category === 'saved';
      category = savedOnly ? 'All' : btn.dataset.category;
      if (savedOnly) {
        titleEl.innerHTML = 'Saved <em>items</em><span class="dot">.</span>';
        introEl.textContent = 'The pieces you have your eye on. Saved in this browser, ready whenever you are.';
        ghostEl.textContent = 'SAVED';
        document.title = 'Saved items — Vape Shop Sky';
      } else {
        titleEl.innerHTML = 'The <em>collection</em><span class="dot">.</span>';
        introEl.textContent = 'Discover our featured devices, flavours and everyday essentials — thoughtfully picked for the way you vape.';
        ghostEl.textContent = 'COLLECTION';
        document.title = 'The collection — Vape Shop Sky';
      }
      render();
    });
  });

  $('#catalogSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    search = input.value.trim();
    render();
  });
  input.addEventListener('input', () => {
    search = input.value.trim();
    render();
  });
  sortEl.addEventListener('change', () => {
    sort = sortEl.value;
    render();
  });

  render();
  window.FX.refresh(main);

  window.FX.whenReady(() => {
    if (!hasGsap || reduce) return;
    gsap.from('.page-hero__main > *, .page-hero__side > *', {
      y: 26, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', delay: 0.05
    });
    gsap.to('.page-hero__ghost', {
      x: -50, ease: 'none',
      scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  });
})();
