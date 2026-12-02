/* ==========================================================
   WinX Solutions — shared site script
   All content comes from /data/*.json (editable in /admin).
   ========================================================== */

const WX = (() => {
  const ICON = {
    yt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5.1v13.8a1 1 0 0 0 1.5.9l10.8-6.9a1 1 0 0 0 0-1.7L9.5 4.2A1 1 0 0 0 8 5.1Z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 5-5m-5 5-5-5M4 19h16"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6 6-6-6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    // topics
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2Z"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
    pad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7A4.7 4.7 0 0 0 2 9.7v4.6A3.7 3.7 0 0 0 5.7 18c1 0 1.9-.4 2.6-1.1L10 15h4l1.7 1.9c.7.7 1.6 1.1 2.6 1.1a3.7 3.7 0 0 0 3.7-3.7V9.7A4.7 4.7 0 0 0 17.3 5Z"/></svg>',
    cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>',
  };

  const NAV = [
    ['index.html', 'Home'],
    ['videos.html', 'Videos'],
    ['finder.html', 'Emulator Finder'],
    ['downloads.html', 'Downloads'],
    ['software.html', 'Software'],
    ['blog.html', 'Blog'],
    ['about.html', 'About'],
    ['contact.html', 'Contact'],
  ];

  /* ---------- helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const params = () => new URLSearchParams(location.search);

  const cache = {};
  function load(name) {
    if (!cache[name]) {
      cache[name] = fetch(`/data/${name}.json`, { cache: 'no-cache' })
        .then(r => { if (!r.ok) throw new Error(name); return r.json(); })
        .catch(() => null);
    }
    return cache[name];
  }

  function shortNum(n) {
    if (!n) return '0';
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return String(n);
  }
  const fmtDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const readTime = text => Math.max(1, Math.round((text || '').split(/\s+/).length / 200)) + ' min read';
  const subscribeUrl = site => `${site.channel.url}?sub_confirmation=1`;

  /* ---------- tiny markdown renderer (for blog posts) ---------- */
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
        const safe = /^(https?:|\/|#|mailto:)/i.test(u) ? u : '#';
        const ext = /^https?:/i.test(safe) ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${safe}"${ext}>${t}</a>`;
      });
  }
  function md(src = '') {
    const lines = src.replace(/\r/g, '').split('\n');
    let html = '', list = null, para = [];
    const flushPara = () => { if (para.length) { html += `<p>${inline(para.join(' '))}</p>`; para = []; } };
    const flushList = () => { if (list) { html += `</${list}>`; list = null; } };
    for (const raw of lines) {
      const line = raw.trim();
      let m;
      if (!line) { flushPara(); flushList(); continue; }
      if ((m = line.match(/^(#{2,4})\s+(.*)/))) { flushPara(); flushList(); const l = m[1].length; html += `<h${l}>${inline(m[2])}</h${l}>`; continue; }
      if ((m = line.match(/^[-*]\s+(.*)/))) { flushPara(); if (list !== 'ul') { flushList(); html += '<ul>'; list = 'ul'; } html += `<li>${inline(m[1])}</li>`; continue; }
      if ((m = line.match(/^\d+\.\s+(.*)/))) { flushPara(); if (list !== 'ol') { flushList(); html += '<ol>'; list = 'ol'; } html += `<li>${inline(m[1])}</li>`; continue; }
      if ((m = line.match(/^>\s?(.*)/))) { flushPara(); flushList(); html += `<blockquote>${inline(m[1])}</blockquote>`; continue; }
      flushList(); para.push(line);
    }
    flushPara(); flushList();
    return html;
  }

  /* ---------- header & footer ---------- */
  function header(site) {
    const page = document.body.dataset.page;
    const links = NAV.map(([href, label]) => `<a href="/${href}" class="${href.startsWith(page) ? 'active' : ''}">${label}</a>`).join('');
    return `
      <header class="site-header">
        <div class="container nav">
          <a class="brand" href="/index.html" aria-label="WinX Solutions home"><img src="/assets/img/logo.svg" alt="">WinX Solutions</a>
          <nav class="nav-links" aria-label="Main">${links}</nav>
          <div class="nav-cta">
            <a class="btn btn-primary btn-sm" href="${subscribeUrl(site)}" target="_blank" rel="noopener">${ICON.yt}<span class="btn-sub-text">Subscribe</span></a>
            <button class="menu-btn" aria-label="Open menu"><span></span></button>
          </div>
        </div>
      </header>`;
  }

  function footer(site) {
    const year = new Date().getFullYear();
    return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-about">
              <a class="brand" href="/index.html"><img src="/assets/img/logo.svg" alt="">WinX Solutions</a>
              <p>${esc(site.channel.tagline)} Android emulators, free software, PC tips and honest reviews.</p>
              <a class="btn btn-primary btn-sm" href="${subscribeUrl(site)}" target="_blank" rel="noopener">${ICON.yt} Subscribe on YouTube</a>
            </div>
            <div><h4>Explore</h4><ul>
              <li><a href="/videos.html">Videos</a></li><li><a href="/finder.html">Emulator Finder</a></li>
              <li><a href="/downloads.html">Downloads</a></li><li><a href="/software.html">Software</a></li></ul></div>
            <div><h4>Channel</h4><ul>
              <li><a href="/blog.html">Blog</a></li><li><a href="/about.html">About</a></li>
              <li><a href="/contact.html">Contact</a></li><li><a href="${site.channel.url}" target="_blank" rel="noopener">YouTube</a></li></ul></div>
            <div><h4>Legal</h4><ul>
              <li><a href="/legal.html#privacy">Privacy Policy</a></li><li><a href="/legal.html#affiliate">Affiliate Disclosure</a></li>
              <li><a href="/legal.html#terms">Terms of Use</a></li></ul></div>
          </div>
          <div class="footer-bottom">
            <span>© ${year} WinX Solutions. All rights reserved.</span>
            <span>Product names and logos belong to their respective owners.</span>
          </div>
        </div>
        <div class="wordmark" aria-hidden="true">WinX Solutions</div>
      </footer>`;
  }

  /* ---------- video modal ---------- */
  function ensureModal() {
    let m = $('#video-modal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'video-modal'; m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = `<div class="modal-inner"><div class="modal-bar"><h3></h3><button class="modal-close" aria-label="Close">${ICON.close}</button></div><div class="frame"></div></div>`;
    document.body.appendChild(m);
    const close = () => { m.classList.remove('open'); $('.frame', m).innerHTML = ''; document.body.style.overflow = ''; };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.modal-close')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('open')) close(); });
    return m;
  }
  const embedUrl = id => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&modestbranding=1`;
  function openVideo(id, title = '') {
    const m = ensureModal();
    $('h3', m).textContent = title;
    $('.frame', m).innerHTML = `<iframe src="${embedUrl(id)}" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    m.classList.add('open'); document.body.style.overflow = 'hidden';
  }
  // Any element with data-video opens the player
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-video]');
    if (!el) return;
    e.preventDefault();
    openVideo(el.dataset.video, el.dataset.title || '');
  });

  /* ---------- components ---------- */
  function categorize(video, site) {
    const t = video.title.toLowerCase();
    return site.videoCategories.filter(c => c.keywords.some(k => t.includes(k.toLowerCase()))).map(c => c.name);
  }

  function videoCard(v, cats = []) {
    return `
      <button class="card card-hover video-card reveal" data-video="${esc(v.id)}" data-title="${esc(v.title)}">
        <div class="thumb">
          <img src="${esc(v.thumb)}" alt="" loading="lazy">
          ${v.duration ? `<span class="duration">${esc(v.duration)}</span>` : ''}
          <span class="mini-play">${ICON.play}</span>
        </div>
        <div class="body">
          ${cats[0] ? `<span class="cat">${esc(cats[0])}</span>` : ''}
          <h3>${esc(v.title)}</h3>
          <div class="meta"><span>${esc(v.viewsText)} views</span><span class="sep"></span><span>${esc(v.published)}</span></div>
        </div>
      </button>`;
  }

  function logoTile(t) {
    const letter = esc((t.name || '?').charAt(0));
    if (!t.logo) return `<span class="logo-tile mono">${letter}</span>`;
    return `<span class="logo-tile"><img src="${esc(t.logo)}" alt="${esc(t.name)} logo" loading="lazy" onerror="this.parentNode.classList.add('mono');this.parentNode.textContent='${letter}'"></span>`;
  }

  function toolCard(t) {
    return `
      <article class="card card-hover tool-card reveal">
        <div class="top">${logoTile(t)}<div><h3>${esc(t.name)}</h3><span class="cat">${esc(t.category)}</span></div></div>
        <p>${esc(t.description)}</p>
        <div class="actions">
          <a class="btn btn-primary btn-sm" href="${esc(t.url)}" target="_blank" rel="noopener${t.affiliate ? ' sponsored' : ''}">${ICON.download} Download</a>
        </div>
      </article>`;
  }

  function postCard(p) {
    return `
      <a class="card card-hover post-card reveal" href="/post.html?slug=${encodeURIComponent(p.slug)}">
        <span class="cat">${esc(p.category)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.excerpt)}</p>
        <div class="foot"><span>${fmtDate(p.date)}</span><span>${readTime(p.body)}</span></div>
      </a>`;
  }

  function liteEmbed(el, v) {
    el.innerHTML = `<div class="lite-yt" style="background-image:url('https://i.ytimg.com/vi/${esc(v.id)}/maxresdefault.jpg'), url('https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg')" role="button" aria-label="Play ${esc(v.title)}" tabindex="0"><span class="play-btn">${ICON.play}</span></div>`;
    const go = () => { el.innerHTML = `<iframe src="${embedUrl(v.id)}" title="${esc(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`; };
    const lite = el.firstElementChild;
    lite.addEventListener('click', go);
    lite.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  }

  /* ---------- brand names (static row, hover highlight only) ---------- */
  function brands(el, names = []) {
    if (!el) return;
    el.innerHTML = names.map(n => `<span class="brand-name" tabindex="0"><span>${esc(n)}</span></span>`).join('');
  }


  /* ---------- scroll reveal ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' })
    : null;
  function reveal(root = document) {
    $$('.reveal:not(.in)', root).forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 8, 6) * 60}ms`;
      io ? io.observe(el) : el.classList.add('in');
    });
  }

  /* ---------- chips + search filter (Videos / Downloads / Blog) ---------- */
  function filterUI({ chipsEl, searchEl, categories, initial = 'All', onChange }) {
    let cat = categories.includes(initial) ? initial : 'All';
    let q = '';
    chipsEl.innerHTML = ['All', ...categories].map(c => `<button class="chip ${c === cat ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
    chipsEl.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      cat = b.dataset.cat;
      $$('.chip', chipsEl).forEach(x => x.classList.toggle('active', x === b));
      const u = new URL(location.href);
      cat === 'All' ? u.searchParams.delete('cat') : u.searchParams.set('cat', cat);
      history.replaceState(null, '', u);
      onChange(cat, q);
    });
    if (searchEl) searchEl.addEventListener('input', () => { q = searchEl.value.trim().toLowerCase(); onChange(cat, q); });
    onChange(cat, q);
  }

  /* ---------- boot (runs on every page) ---------- */
  async function boot() {
    const site = await load('site');
    if (!site) return;
    const h = $('#site-header'), f = $('#site-footer');
    if (h) h.outerHTML = header(site);
    if (f) f.outerHTML = footer(site);
    const btn = $('.menu-btn');
    if (btn) btn.addEventListener('click', () => document.body.classList.toggle('nav-open'));
    $$('[data-subscribe]').forEach(a => { a.href = subscribeUrl(site); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-email]').forEach(a => { a.href = `mailto:${site.channel.email}`; if (!a.children.length) a.textContent = site.channel.email; });
    reveal();
  }
  document.addEventListener('DOMContentLoaded', boot);

  return { ICON, $, $$, esc, params, load, shortNum, fmtDate, readTime, md, categorize, videoCard, logoTile, toolCard, postCard, liteEmbed, brands, reveal, filterUI, openVideo, subscribeUrl };
})();
