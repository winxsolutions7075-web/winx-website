/* ==========================================================
   Emulator Finder — picks the best emulator for the visitor's PC.
   Download links, logos and videos come from data/tools.json,
   so changing an affiliate link there updates the Finder too.

   The rules are in rank() below, written in plain order of priority.
   ========================================================== */

(() => {
  const { $, $$, esc, ICON } = WX;

  // Questions shown in the form (kept short on purpose)
  const QUESTIONS = [
    { key: 'ram', label: 'RAM', hint: 'Task Manager → Performance → Memory', options: [['2–4 GB'], ['4–8 GB'], ['8–16 GB'], ['16+ GB']] },
    { key: 'cpu', label: 'Processor', hint: 'Your CPU class', options: [['Weak', 'i3 · Pentium · Celeron'], ['Good', 'i5 · Ryzen 5'], ['High', 'i7 / i9 · Ryzen 7 / 9']] },
    { key: 'gpu', label: 'Graphics card', hint: 'GPU', options: [['Integrated', 'Intel / AMD built-in'], ['Good', 'GTX · MX · RX 500'], ['High', 'RTX · RX 6000+']] },
    { key: 'disk', label: 'Storage', hint: 'Where Windows is installed', options: [['HDD', 'Hard drive'], ['SSD', 'Solid state']] },
    { key: 'use', label: 'Main use', hint: '', options: [['Gaming'], ['Productivity'], ['Both']] },
  ];

  /* ---------- The recommendation rules ----------
     Answers are numbers: ram 0=2–4GB 1=4–8GB 2=8–16GB 3=16+GB · cpu/gpu 0=weak/integrated 1=good 2=high
     disk 0=HDD 1=SSD · use 0=Gaming 1=Productivity 2=Both

     1. 2–4 GB RAM with weak specs (weak CPU or integrated graphics)  → MEmu Play 9
     2. 2–4 GB RAM with decent CPU and GPU                            → LDPlayer
     3. Gaming, and 16 GB+ RAM or a high-end CPU + GPU                → GameLoop
     4. 4–16 GB RAM with a good/high CPU and GPU                      → MuMu Player (gaming, productivity or both)
     5. 8 GB+ RAM even with integrated graphics                       → MuMu Player
     6. 16 GB+ RAM, not gaming                                        → Both: MuMu Player · Productivity: BlueStacks
     7. Everything else (4–8 GB with weak CPU / integrated graphics)  → LDPlayer, with BlueStacks / MEmu as backups
  */
  function rank(s) {
    const ssd = s.disk === 1;
    const gaming = s.use === 0;
    const highEnd = s.ram === 3 || (s.cpu === 2 && s.gpu === 2);

    if (s.ram === 0 && (s.cpu === 0 || s.gpu === 0)) return { key: 'low', base: 95, order: ['memu', 'ldplayer', 'mumu'] };
    if (s.ram === 0) return { key: 'light', base: 92, order: ['ldplayer', 'memu', 'mumu'] };
    if (gaming && highEnd) return { key: 'gamingHigh', base: 96, order: ['gameloop', 'mumu', ssd ? 'googleplaygames' : 'bluestacks'] };
    if ((s.ram === 1 || s.ram === 2) && s.cpu >= 1 && s.gpu >= 1) {
      const alts = gaming ? ['gameloop', 'ldplayer'] : s.use === 1 ? ['bluestacks', 'ldplayer'] : ['bluestacks', 'gameloop'];
      return { key: 'mumuMid', base: 94, order: ['mumu', ...alts] };
    }
    if (s.ram >= 2 && s.gpu === 0) return { key: 'mumuIntegrated', base: 90, order: s.use === 1 ? ['mumu', 'bluestacks', 'ldplayer'] : ['mumu', 'ldplayer', 'bluestacks'] };
    if (s.ram === 3) {
      return s.use === 1
        ? { key: 'bigRamWork', base: 93, order: ['bluestacks', 'mumu', 'ldplayer'] }
        : { key: 'bigRam', base: 93, order: ['mumu', 'bluestacks', 'ldplayer'] };
    }
    return { key: 'other', base: 88, order: gaming ? ['ldplayer', 'memu', 'mumu'] : ['ldplayer', 'bluestacks', 'memu'] };
  }

  /* ---------- Why this emulator (shown under the result) ---------- */
  const WHY = {
    memu: {
      low: ['Built for low-end PCs — stays stable with only 2–4 GB of RAM', 'Light on the CPU and graphics, so it runs on integrated or 1 GB graphics cards', 'A good fit for everyday apps and casual games on older hardware'],
      default: ['Stable and light on older hardware', 'Good for everyday apps and casual games', 'Simple setup with flexible performance settings'],
    },
    ldplayer: {
      light: ['Very light on RAM and CPU — smooth even with 2–4 GB of RAM', 'Excellent keymapping for Free Fire, PUBG & COD Mobile', 'Android 9 and the new Android 14 engine to choose from'],
      default: ['Lightweight and fast — a solid pick for your specs', 'Excellent keymapping for Free Fire, PUBG & COD Mobile', 'Android 9 and the new Android 14 engine to choose from'],
    },
    mumu: {
      mumuMid: ['Smooth, high-frame-rate performance with 4–16 GB of RAM and a good CPU and GPU', 'Very low input lag — great for shooters and fast games', 'Runs apps and multitasking just as well as games'],
      mumuIntegrated: ['Runs well even on integrated graphics when you have 8 GB+ of RAM', 'Very low input lag and smooth frame rates', 'Runs apps and multitasking just as well as games'],
      default: ['High-FPS mode (up to 120 FPS) on capable hardware', 'Very low input lag — great for shooters', 'Modern Android base with wide game and app support'],
    },
    gameloop: {
      gamingHigh: ["Tencent's official emulator — made for PUBG Mobile & COD Mobile", 'Your strong hardware unlocks its high-frame-rate gaming mode', 'Ready-made controls for popular shooters'],
      default: ["Tencent's official emulator — made for PUBG Mobile & COD Mobile", 'Ready-made controls for popular shooters', 'Turbo engine gets the most out of a strong GPU'],
    },
    bluestacks: {
      default: ['The most polished all-rounder for apps and productivity', 'Multi-instance and Eco Mode for running several apps at once', 'Huge app compatibility and regular updates'],
    },
    googleplaygames: {
      default: ["Google's official app for playing Android games on PC", 'Games are tuned and verified to run on PC', 'Syncs progress with your phone through your Google account'],
    },
  };
  const whyFor = (id, key) => (WHY[id][key] || WHY[id].default);

  const state = {};

  function renderForm() {
    $('#questions').innerHTML = QUESTIONS.map(q => `
      <div class="q">
        <div class="q-label">${q.label}${q.hint ? `<small>${q.hint}</small>` : ''}</div>
        <div class="seg" role="radiogroup" aria-label="${q.label}" data-key="${q.key}">
          ${q.options.map(([label, sub], i) => `<button type="button" role="radio" aria-checked="false" data-i="${i}">${label}${sub ? `<small>${sub}</small>` : ''}</button>`).join('')}
        </div>
      </div>`).join('');

    $('#questions').addEventListener('click', e => {
      const b = e.target.closest('.seg button'); if (!b) return;
      const seg = b.parentElement;
      $$('button', seg).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
      state[seg.dataset.key] = +b.dataset.i;
      $('#configure').disabled = QUESTIONS.some(q => state[q.key] === undefined);
    });
  }

  function settingsFor(s) {
    const ramAlloc = ['1.5–2 GB', '3 GB', '4 GB', '6–8 GB'][s.ram];
    const cores = Math.min([2, 2, 4, 6][s.ram], [2, 4, 6][s.cpu]);
    const fps = s.gpu === 2 && s.cpu >= 1 ? '90–120 FPS' : (s.gpu === 0 && s.cpu === 0) || s.ram === 0 ? '30–40 FPS' : '60 FPS';
    const res = s.ram === 0 || (s.gpu === 0 && s.cpu === 0) ? '1280 × 720' : s.gpu === 2 ? '1920 × 1080' : '1600 × 900';
    return [['CPU cores', `${cores} cores`], ['RAM to allocate', ramAlloc], ['Frame rate', fps], ['Resolution', res], ['Graphics', s.gpu === 0 ? 'DirectX' : 'Vulkan / OpenGL']];
  }

  function run(tools) {
    const s = { ...state };
    const r = rank(s);
    const list = r.order.filter(id => tools[id]);
    const [bestId, ...restIds] = list;
    const best = tools[bestId];
    const pct = Math.min(98, r.base + (s.disk === 1 ? 1 : 0));
    const out = $('#result');

    out.innerHTML = `
      <div class="pop-in" style="display:grid;gap:22px">
        <div class="result-head">
          ${WX.logoTile(best)}
          <div><span class="badge-best">Best match for your PC</span><h2>${esc(best.name)}</h2></div>
          <div class="match"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><small>Match</small></div>
        </div>

        <ul class="why">${whyFor(bestId, r.key).map(t => `<li>${ICON.check}<span>${esc(t)}</span></li>`).join('')}</ul>

        <div class="result-actions">
          <a class="btn btn-primary" href="${esc(best.url)}" target="_blank" rel="noopener${best.affiliate ? ' sponsored' : ''}">${ICON.download} Download ${esc(best.name)}</a>
          ${best.video ? `<button class="btn btn-ghost" data-video="${esc(best.video)}" data-title="${esc(best.name)}">${ICON.yt} Watch review</button>` : ''}
        </div>

        <div style="display:grid;gap:10px">
          <span class="sub-label">Recommended settings</span>
          <div class="settings">${settingsFor(s).map(([k, v]) => `<div class="setting"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
        </div>

        ${restIds.length ? `<div style="display:grid;gap:10px">
          <span class="sub-label">Also good for you</span>
          <div class="alts">${restIds.slice(0, 2).map((id, i) => `
            <a class="alt" href="${esc(tools[id].url)}" target="_blank" rel="noopener${tools[id].affiliate ? ' sponsored' : ''}">
              ${WX.logoTile(tools[id])}<div><b>${esc(tools[id].name)}</b><small>${pct - 7 - i * 8}% match · Download</small></div>
            </a>`).join('')}</div>
        </div>` : ''}

        <p class="tip"><b>Pro tip:</b> turn on Virtualization (VT) in your BIOS — it can make any emulator 2–3× faster. <a href="/post.html?slug=enable-virtualization-vt">Here's how →</a></p>
      </div>`;

    if (window.innerWidth <= 920) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  window.WXFinder = { rank, QUESTIONS };   // exposed so the rules can be tested

  document.addEventListener('DOMContentLoaded', async () => {
    renderForm();
    const data = await WX.load('tools');
    const tools = Object.fromEntries((data?.tools || []).map(t => [t.id, t]));
    $('#finder-form').addEventListener('submit', e => {
      e.preventDefault();
      run(tools);
      // Make the result shareable, e.g. finder.html?ram=1&cpu=1&gpu=0&disk=1&use=0
      const u = new URL(location.href);
      QUESTIONS.forEach(q => u.searchParams.set(q.key, state[q.key]));
      history.replaceState(null, '', u);
    });

    // Pre-fill from a shared link and show the result straight away
    const p = WX.params();
    if (QUESTIONS.every(q => p.has(q.key))) {
      QUESTIONS.forEach(q => {
        const b = $(`.seg[data-key="${q.key}"] button[data-i="${+p.get(q.key)}"]`);
        if (b) b.click();
      });
      if (!$('#configure').disabled) run(tools);
    }
  });
})();
