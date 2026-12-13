/* SelectX content script
   - Shadow DOM host (#selectx-root)
   - Toolbar: PILL expansion or RADIAL expansion (Settings > Toolbar)
   - Dictionary / Translate card, drag + resize, quick settings
   - 4-rule spatial physics engine for word-to-word selection
*/
(function () {
  'use strict';
  if (window.__selectxLoaded) return;
  window.__selectxLoaded = true;

  const SX = globalThis.SX;
  let cfg = SX.normalize(null);

  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const esc = SX.esc;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const short = (s, n = 26) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  const send = (msg) => {
    try {
      return chrome.runtime.sendMessage(msg).catch((e) => ({ ok: false, error: String((e && e.message) || e) }));
    } catch (e) {
      return Promise.resolve({ ok: false, error: 'SelectX was updated. Refresh this page.' });
    }
  };

  let host, root, layer, toastEl;
  const st = { sel: null, tb: null, card: null, clearTimer: 0 };

  /* ============================================================ INIT */
  async function init() {
    try { cfg = await SX.getSettings(); } catch (e) { return; }
    buildHost();
    applyCfg();
    bindEvents();
  }

  function buildHost() {
    host = document.createElement('div');
    host.id = 'selectx-root';
    host.style.cssText = 'position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647;pointer-events:none;';
    root = host.attachShadow({ mode: 'open' });
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(SX.CSS);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      const s = document.createElement('style');
      s.textContent = SX.CSS;
      root.appendChild(s);
    }

const tmp = document.createElement('div');
tmp.innerHTML = SX.DEFS + '<div class="layer"></div><div class="toast"></div>';
root.append(...tmp.childNodes);
    layer = root.querySelector('.layer');
    toastEl = root.querySelector('.toast');
    document.documentElement.appendChild(host);

    // keep the page selection alive when clicking our UI
    root.addEventListener('mousedown', (e) => {
      const t = e.target;
      if (t && t.closest && t.closest('input,select,textarea')) return;
      e.preventDefault();
    });
  }

  function applyCfg() {
    host.style.setProperty('--sx-speed', String(cfg.springSpeed || 1));
  }

  const paused = () => cfg.pausedDomains.includes(location.hostname);
  const inHost = (e) => (e.composedPath ? e.composedPath().includes(host) : false);

  /* ============================================================ EVENTS */
  function bindEvents() {
    document.addEventListener('mouseup', (e) => {
      if (inHost(e)) return;
      const g = { alt: e.altKey, dbl: e.detail >= 2 };
      setTimeout(() => handleSelection(g), 12);
    }, true);

    document.addEventListener('keydown', (e) => {
      if (inHost(e)) return;
      if (e.key === 'Escape') {
        if (st.card) closeCard(false);
        else if (st.tb) closeAll();
      }
    }, true);

    document.addEventListener('keyup', (e) => {
      if (inHost(e) || cfg.trigger !== 'instant') return;
      const kbSel = (e.shiftKey && /^Arrow|Home|End/.test(e.key)) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a');
      if (kbSel) setTimeout(() => handleSelection({ alt: false, dbl: false }), 160);
    }, true);

    window.addEventListener('resize', debounce(relayout, 120));
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    try {
      chrome.storage.onChanged.addListener(onStorage);
      chrome.runtime.onMessage.addListener(onMessage);
    } catch (e) { /* extension reloaded */ }
  }

  let isScrolling = false;
  let scrollEndTimer = 0;

  function onScroll() {
    isScrolling = true;
    clearTimeout(scrollEndTimer);
    scrollEndTimer = setTimeout(() => {
      isScrolling = false;
    }, 150);

    if (st.tb && st.tb.openState) {
      st.tb.close();
    }
  }

  function onStorage(changes, area) {
    if (area !== 'local' || !changes[SX.KEYS.settings]) return;
    const old = cfg;
    cfg = SX.normalize(changes[SX.KEYS.settings].newValue);
    applyCfg();
    if (!cfg.enabled || paused()) { closeAll(); return; }
    const toolbarChanged =
      old.toolbarStyle !== cfg.toolbarStyle || JSON.stringify(old.spheres) !== JSON.stringify(cfg.spheres);
    if (toolbarChanged && st.sel && st.tb) replaceToolbar(st.sel);
    if (st.card && old.frost !== cfg.frost) applyFrost(st.card);
  }

  function onMessage(msg) {
    if (!msg || msg.type !== 'sx-context-define' || !cfg.enabled) return;
    const info = getSelectionInfo();
    if (!info) return;
    clearTimeout(st.clearTimer);
    if (!st.card) { st.sel = info; replaceToolbar(info); }
    else if (!sameSel(st.sel, info)) onNewSelection(info);
    openCard(null);
  }

  /* ============================================================ SELECTION */
  function rectDoc(r) {
    return { l: r.left + scrollX, t: r.top + scrollY, w: r.width, h: r.height,
             cx: r.left + scrollX + r.width / 2, cy: r.top + scrollY + r.height / 2 };
  }

  function getSelectionInfo() {
    const s = window.getSelection();
    if (!s || s.rangeCount === 0 || s.isCollapsed) return null;
    const text = s.toString().replace(/\s+/g, ' ').trim();
    if (!text || text.length > 600) return null;
    const a = document.activeElement;
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName))) return null;
    const range = s.getRangeAt(0);
    let rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rects.length) {
      const b = range.getBoundingClientRect();
      if (!b.width && !b.height) return null;
      rects = [b];
    }
    return { text, f: rectDoc(rects[0]), l: rectDoc(rects[rects.length - 1]) };
  }

  function sameSel(a, b) {
    return a && b && a.text === b.text && Math.abs(a.f.cx - b.f.cx) < 2 && Math.abs(a.f.cy - b.f.cy) < 2;
  }

  function wordCount(t) {
    const n = t.trim().split(/\s+/).filter(Boolean).length;
    const sc = SX.detectScript(t);
    if (n === 1 && (sc === 'ja' || sc === 'zh-CN' || sc === 'ko') && t.length > 8) return 4;
    return n;
  }

  function handleSelection(g) {
    if (!cfg.enabled || paused()) return;
    const info = getSelectionInfo();
    if (!info) { scheduleClear(); return; }
    const gated =
      (cfg.trigger === 'alt' && !g.alt) ||
      (cfg.trigger === 'dblclick' && !(g.dbl && !/\s/.test(info.text)));
    if (gated) { scheduleClear(); return; }
    clearTimeout(st.clearTimer);
    if (sameSel(st.sel, info)) return;
    onNewSelection(info);
  }

  function scheduleClear() {
    clearTimeout(st.clearTimer);
    st.clearTimer = setTimeout(() => {
      if (!st.tb && !st.card) return;
      if (st.card && st.card.detached) { // pinned HUD stays
        if (st.tb) { st.tb.destroy(); st.tb = null; }
        return;
      }
      closeAll();
    }, 260); // delay so a double-click (click, then select) doesn't flash-close
  }

  function relayout() {
    if (st.sel && st.tb) st.tb.place(st.sel, computeSides(st.sel, !!st.card).tb, false);
    if (st.card && !st.card.detached) placeCard(false);
  }

  /* ============================================================ SIDES / PLACEMENT */
  function computeSides(info, cardOpen) {
    const vh = window.innerHeight;
    const top = info.f.t - scrollY;
    const bot = info.l.t + info.l.h - scrollY;
    const radial = cfg.toolbarStyle === 'radial';
    let tb = top > (radial ? 235 : 125) ? 'above' : 'below';
    if (!cardOpen) return { tb, card: null, extra: 0 };
    let card = (top + bot) / 2 > vh * 0.65 && top > 300 ? 'above' : 'below'; // bottom-35% flip
    let extra = 0;
    if (card === 'above') tb = 'below';
    else if (tb === 'below') extra = radial ? 82 : 108;
    return { tb, card, extra };
  }

  /* ============================================================ TOOLBAR */
  const activeIds = () => cfg.spheres.filter((s) => s.on).map((s) => s.id);

  function glide(el) {
    el.classList.add('glide');
    clearTimeout(el._g);
    el._g = setTimeout(() => el.classList.remove('glide'), 650);
  }

  function buildToolbar(info, side) {
    return cfg.toolbarStyle === 'radial' ? buildRadial(info, side) : buildPill(info, side);
  }

  /* ---------- PILL: container expands first, icons bloom after ---------- */
  function buildPill(info, side) {
    const ids = activeIds();
    const W = Math.max(ids.length, 1) * 70 + 34;
    const el = document.createElement('div');
    el.className = 'tb pillmode pre';
    el.style.setProperty('--W', W + 'px');
    el.innerHTML =
      `<div class="pill"><div class="glyph">${SX.STAR}</div><div class="items">` +
      ids.map((id) =>
        `<button class="sph" data-id="${id}" type="button"><span class="orb">${SX.sphere(id)}</span>` +
        `<span class="lbl">${SX.SPHERE_LABELS[id]}</span><i class="bar"></i></button>`).join('') +
      `</div></div><svg class="tail" viewBox="0 0 24 11"><path d="M0 0H24L14.3 9.2Q12 11.3 9.7 9.2Z"/></svg>`;
    el.querySelectorAll('.sph').forEach((b, i) => b.style.setProperty('--i', i));
    layer.appendChild(el);

    const t = { kind: 'pill', el, W, side, openState: false, timer: 0 };
    const pill = el.querySelector('.pill');

    t.place = (inf, sd, anim) => {
      t.side = sd;
      const vw = document.documentElement.clientWidth;
      const cxv = inf.f.cx - scrollX;
      const leftV = clamp(cxv - W / 2, 8, Math.max(8, vw - W - 8));
      const tailX = clamp(cxv - leftV, 22, W - 22);
      if (anim) glide(el);
      el.style.left = leftV + scrollX + 'px';
      el.style.top = (sd === 'above' ? inf.f.t - 14 - 10 - 88 : inf.l.t + inf.l.h + 14 + 10) + 'px';
      el.style.setProperty('--tail-x', tailX + 'px');
      el.classList.toggle('below', sd === 'below');
    };
    t.open = () => { clearTimeout(t.timer); el.classList.add('open'); t.openState = true; };
    t.close = () => { el.classList.remove('open'); t.openState = false; };
    t.dock = (on) => el.classList.toggle('dock', on);
    t.setActive = (id) => el.querySelectorAll('.sph').forEach((b) => b.classList.toggle('active', b.dataset.id === id));
    t.setHint = (id) => el.querySelectorAll('.sph').forEach((b) => b.classList.toggle('hint', b.dataset.id === id));
    t.destroy = () => { clearTimeout(t.timer); el.classList.add('pre'); setTimeout(() => el.remove(), 230); };

    pill.addEventListener('pointerenter', () => {
      if (isScrolling) return;
      clearTimeout(t.timer);
      t.open();
    });
    pill.addEventListener('pointermove', () => {
      if (isScrolling || t.openState) return;
      clearTimeout(t.timer);
      t.open();
    });
    pill.addEventListener('pointerleave', () => {
      clearTimeout(t.timer);
      t.timer = setTimeout(() => t.close(), 200);
    });
    pill.addEventListener('click', (e) => {
      const b = e.target.closest('.sph');
      if (b) { if (t.openState) onAction(b.dataset.id); } else t.open(); // tap-to-open on touch
    });

    t.place(info, side, false);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('pre')));
    return t;
  }

  /* ---------- RADIAL: glass bubble, spheres fan out on an arc ---------- */
  function radialOrder(ids) {
    const ref = ['share', 'copy', 'listen', 'define', 'translate', 'search', 'save']; // matches the reference artwork
    const dflt = SX.DEFAULT_ORDER.filter((x) => ids.includes(x));
    return ids.join() === dflt.join() ? ref.filter((x) => ids.includes(x)) : ids;
  }

  function buildRadial(info, side) {
    const R = 118;
    const ids = radialOrder(activeIds());
    const n = ids.length;
    const ang = (i) => (n > 1 ? 172 + i * (196 / (n - 1)) : 270);
    const rad = (a) => (a * Math.PI) / 180;
    const spokes = ids.map((_, i) =>
      `<line x1="0" y1="0" x2="${(R * Math.cos(rad(ang(i)))).toFixed(1)}" y2="${(R * Math.sin(rad(ang(i)))).toFixed(1)}"/>`).join('');

    const el = document.createElement('div');
    el.className = 'rad pre';
    el.innerHTML =
      `<div class="hit"></div><div class="aura"></div>` +
      `<svg class="guides" viewBox="-200 -200 400 400"><g class="gv">` +
      `<circle r="${R}" fill="none" stroke="#b8d4f4" stroke-width="1.4" opacity=".6"/>` +
      `<circle r="64" fill="none" stroke="#d5e5fa" stroke-width="1.2" opacity=".55"/>` +
      `<g stroke="#d0e2f8" stroke-width="1.2" opacity=".5">${spokes}</g></g></svg>` +
      ids.map((id) => `<div class="sat" data-id="${id}">${SX.sphere(id)}<div class="tip">${SX.SPHERE_LABELS[id]}</div></div>`).join('') +
      `<div class="bubble">${SX.bubbleSvg()}</div>`;
    const sats = [...el.querySelectorAll('.sat')];
    sats.forEach((s, i) => { s.style.setProperty('--i', i); s.style.setProperty('--n', n - 1); });
    layer.appendChild(el);

    const t = { kind: 'radial', el, side, openState: false, timer: 0 };
    const defaultFeat = ids.includes('define') ? 'define' : ids[0];
    const feat = (id) => sats.forEach((s) => s.classList.toggle('feat', s.dataset.id === id));

    t.place = (inf, sd, anim) => {
      t.side = sd;
      const vw = document.documentElement.clientWidth;
      const m = R + 40;
      const cxv = vw < 2 * m ? vw / 2 : clamp(inf.f.cx - scrollX, m, vw - m);
      const cy = sd === 'above' ? inf.f.t - 14 - 23 : inf.l.t + inf.l.h + 14 + 23;
      if (anim) glide(el);
      el.style.left = cxv + scrollX + 'px';
      el.style.top = cy + 'px';
      el.classList.toggle('below', sd === 'below');
      sats.forEach((s, i) => {
        const a = rad(ang(i));
        const y = R * Math.sin(a) * (sd === 'below' ? -1 : 1);
        s.style.setProperty('--tx', (R * Math.cos(a)).toFixed(1) + 'px');
        s.style.setProperty('--ty', y.toFixed(1) + 'px');
      });
    };
    t.open = () => { clearTimeout(t.timer); el.classList.add('open'); t.openState = true; feat(defaultFeat); };
    t.close = () => { el.classList.remove('open'); t.openState = false; feat(null); };
    t.dock = (on) => el.classList.toggle('dock', on);
    t.setActive = (id) => sats.forEach((s) => s.classList.toggle('act', s.dataset.id === id));
    t.setHint = () => {};
    t.destroy = () => { clearTimeout(t.timer); el.classList.remove('open'); el.classList.add('pre'); setTimeout(() => el.remove(), 230); };

    el.querySelectorAll('.bubble,.hit,.sat').forEach((n2) => {
      n2.addEventListener('pointerenter', () => {
        if (isScrolling) return;
        clearTimeout(t.timer);
        t.open();
      });
      n2.addEventListener('pointermove', () => {
        if (isScrolling || t.openState) return;
        clearTimeout(t.timer);
        t.open();
      });
      n2.addEventListener('pointerleave', () => {
        clearTimeout(t.timer);
        t.timer = setTimeout(t.close, 240);
      });
    });
    el.querySelector('.bubble').addEventListener('click', () => t.open());
    sats.forEach((s) => {
      s.addEventListener('pointerenter', () => feat(s.dataset.id));
      s.addEventListener('click', () => onAction(s.dataset.id));
    });

    t.place(info, side, false);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('pre')));
    return t;
  }

  function replaceToolbar(info) {
    if (st.tb) st.tb.destroy();
    const sides = computeSides(info, !!st.card);
    st.tb = buildToolbar(info, sides.tb);
    st.tb.setHint(wordCount(info.text) > 3 ? 'translate' : null); // smart auto-routing hint
    if (st.card) {
      st.tb.dock(true);
      st.tb.setActive(st.card.mode === 'dict' ? 'define' : 'translate');
    }
  }

  /* ============================================================ ACTIONS */
  function onAction(id) {
    const info = st.sel;
    if (!info) return;
    switch (id) {
      case 'define': openCard(null); break;
      case 'translate': openCard('translate'); break;
      case 'search': {
        const eng = SX.SEARCH[cfg.searchEngine] || SX.SEARCH.google;
        send({ type: 'search', url: eng.url + encodeURIComponent(info.text) });
        break;
      }
      case 'copy': copyText(info.text).then(() => toast('Copied to clipboard')); break;
      case 'listen': speak(info.text, langOf(info.text), null); break;
      case 'share': doShare(info); break;
      case 'save': saveSelection(info); break;
    }
    if (st.tb) {
      setTimeout(() => st.tb && st.tb.close(), 160);
    }
  }

  const langOf = (t) => {
    const c = SX.detectScript(t);
    return c ? SX.langByCode(c).tts : 'en-US';
  };

  function speak(text, lang, btn) {
    if (btn) { btn.classList.add('speaking'); setTimeout(() => btn.classList.remove('speaking'), 1100); }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = cfg.ttsSpeed || 1;
      speechSynthesis.speak(u);
    } catch (e) { /* speech unavailable */ }
  }

  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); }
    catch (e) {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ }
      ta.remove();
    }
  }

  async function doShare(info) {
    const data = { title: document.title, text: info.text, url: location.href };
    if (navigator.share) {
      try { await navigator.share(data); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    await copyText(`“${info.text}” — ${document.title} (${location.href})`);
    toast('Citation link copied');
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }

  /* ---------- Vault ---------- */
  function entryFrom(word, d, idx) {
    const m = d.meanings[idx] || d.meanings[0] || {};
    const pt = (m.pos && d.tr.posTr && d.tr.posTr[m.pos]) || { text: d.tr.text, roman: d.tr.roman };
    return {
      id: SX.vaultId(word, d.tr.lang || cfg.targetLang),
      word,
      tr: d.foreign ? d.tr.text : pt.text,
      roman: d.foreign ? d.tr.srcRoman : pt.roman,
      lang: d.tr.lang || cfg.targetLang,
      pos: m.pos || '',
      phonetic: d.phonetic || '',
      definition: (m.defs && m.defs[0]) || '',
      example: m.example || '',
      exampleTr: m.exTr || '',
      url: location.href,
      title: document.title,
      ts: Date.now()
    };
  }

  async function saveSelection(info) {
    const c = st.card;
    let d = c && c.word === info.text && c.mode === 'dict' && c.data && c.data.ok ? c.data : null;
    if (!d) {
      toast('Saving…');
      const script = cfg.autoDetect ? SX.detectScript(info.text) : null;
      d = await send({ type: 'lookup', text: info.text, tl: cfg.targetLang, foreign: !!script && wordCount(info.text) <= 3 });
    }
    if (!d || !d.ok) { toast('Could not save. Check your connection.'); return; }
    await SX.vaultSave(entryFrom(info.text, d, c && c.word === info.text ? c.posIdx : 0));
    toast(`Saved “${short(info.text, 22)}” to Vault`);
    if (c && c.word === info.text) { c.saved = true; const s = c.el.querySelector('.o-star'); if (s) s.classList.add('on'); }
  }

  async function toggleStar() {
    const c = st.card;
    if (!c || !c.data || !c.data.ok) return;
    const lang = c.data.tr.lang || cfg.targetLang;
    if (c.saved) {
      await SX.vaultRemove(SX.vaultId(c.word, lang));
      c.saved = false; toast('Removed from Vault');
    } else {
      await SX.vaultSave(entryFrom(c.word, c.data, c.posIdx));
      c.saved = true; toast('Saved to Vault');
    }
    const s = c.el.querySelector('.o-star');
    if (s) s.classList.toggle('on', c.saved);
  }

  /* ============================================================ SPATIAL PHYSICS ENGINE */
  function onNewSelection(info) {
    const prev = st.sel;
    st.sel = info;
    const c = st.card;
    if (!c) { replaceToolbar(info); return; }
    if (c.detached) { rule3(info); return; }
    const dist = Math.hypot(info.f.cx - prev.f.cx, info.f.cy - prev.f.cy);
    if (dist > cfg.glideThreshold) rule1(info);
    else rule2(prev, info);
  }

  /* Rule 1: distant word -> reverse-vacuum implode + fresh Frame-1 bubble */
  function rule1(info) {
    closeCard(true);
    replaceToolbar(info);
  }

  /* Rule 2: adjacent word -> magnetic glide with inertial tilt, content cross-fades */
  function rule2(prev, info) {
    const c = st.card;
    const dir = info.f.cx >= prev.f.cx ? 'r' : 'l';
    const sides = computeSides(info, true);
    st.tb.place(info, sides.tb, true);
    c.posEl.classList.add('glide');
    placeCard(true);
    clearTimeout(c._gt);
    c._gt = setTimeout(() => c.posEl.classList.remove('glide'), 650);
    c.el.classList.add(dir === 'r' ? 'tilt-r' : 'tilt-l');
    setTimeout(() => c.el.classList.remove('tilt-r', 'tilt-l'), 240);
    loadWord(info.text, { push: true, mode: wordCount(info.text) > 3 ? 'translate' : 'dict' });
  }

  /* Rule 3: detached HUD -> never teleport; new bubble at the word, card pulses + updates */
  function rule3(info) {
    const c = st.card;
    replaceToolbar(info);
    c.el.classList.remove('pulse');
    void c.el.offsetWidth;
    c.el.classList.add('pulse');
    setTimeout(() => c.el.classList.remove('pulse'), 600);
    loadWord(info.text, { push: true, mode: wordCount(info.text) > 3 ? 'translate' : 'dict' });
  }

  /* Rule 4: liquid height morph (used whenever card content changes) */
  function morph(c, fn) {
    const w = c.well;
    if (c.min) { fn(); return; }
    const h0 = w.offsetHeight;
    w.style.height = h0 + 'px';
    fn();
    w.style.height = 'auto';
    const h1 = w.offsetHeight;
    w.style.height = h0 + 'px';
    void w.offsetHeight;
    w.style.height = h1 + 'px';
    clearTimeout(c._mt);
    c._mt = setTimeout(() => { w.style.height = ''; }, 340);
  }

  /* ============================================================ CARD */
  function cardShell() {
    return `<div class="card">
      <svg class="ptr" viewBox="0 0 24 11"><path d="M0 11H24L14.3 1.8Q12 -.3 9.7 1.8Z"/></svg>
      <div class="shell">
        <div class="topbar">
          <div class="tabs">
            <button class="tab on" data-tab="dict" type="button">${SX.UI.book()}<span>Dictionary</span></button>
            <button class="tab" data-tab="translate" type="button">${SX.UI.translate()}<span>Translate</span></button>
          </div>
          <div class="wctl">
            <button class="wbtn" data-act="qs" type="button" title="Quick settings">${SX.UI.gear}</button>
            <button class="wbtn" data-act="min" type="button" title="Minimize">${SX.UI.minus}</button>
            <button class="wbtn" data-act="close" type="button" title="Close">${SX.UI.close}</button>
          </div>
        </div>
        <div class="well"><i class="caustic c1"></i><i class="caustic c2"></i><div class="wc"></div></div>
      </div>
     <div class="qs"></div>
      <div class="rz-edge rz-edge-l" title="Drag to resize"></div>
      <div class="rz-edge rz-edge-r" title="Drag to resize"></div>
    </div>`;
  }

  function applyFrost(c) {
    const fr = SX.FROST[cfg.frost] || SX.FROST.silk;
    c.el.style.setProperty('--sx-blur', fr.blur + 'px');
    c.el.style.setProperty('--sx-alpha', String(fr.alpha));
  }

  function createCard() {
    const posEl = document.createElement('div');
    posEl.className = 'cardpos';
    posEl.innerHTML = cardShell();
    layer.appendChild(posEl);
    const el = posEl.querySelector('.card');
    const c = {
      posEl, el, well: el.querySelector('.well'), wc: el.querySelector('.wc'), qs: el.querySelector('.qs'),
      mode: 'dict', word: '', data: null, posIdx: 0, history: [], detached: false, side: 'below',
      min: false, saved: false, req: 0, scale: clamp(cfg.scale, 0.62, 1.35)
    };
    el.style.setProperty('--sx-scale', String(c.scale));
    if (cfg.cardWidth) { el.style.setProperty('--card-w', cfg.cardWidth + 'px'); c.cardWidth = cfg.cardWidth; }
    applyFrost(c);
    st.card = c;
    wireCard(c);
    return c;
  }

  function openCard(forceMode) {
    const info = st.sel;
    if (!info) return;
    const mode = forceMode || (wordCount(info.text) > 3 ? 'translate' : 'dict');
    let c = st.card;
    const fresh = !c;
    if (fresh) c = createCard();
    const sides = computeSides(info, true);
    if (st.tb && st.tb.side !== sides.tb) st.tb.place(info, sides.tb, true);
    if (!c.detached) placeCard(false);
    if (fresh) requestAnimationFrame(() => requestAnimationFrame(() => c.el.classList.add('in')));
    if (st.tb) { st.tb.dock(true); if (st.tb.openState) st.tb.close(); }
    loadWord(info.text, { mode });
  }

  function closeCard(imp) {
    const c = st.card;
    if (!c) return;
    st.card = null;
    c.el.classList.remove('in');
    if (imp) c.el.classList.add('imp');
    if (st.tb) { st.tb.dock(false); st.tb.setActive(null); }
    setTimeout(() => c.posEl.remove(), imp ? 190 : 360);
  }

  function closeAll() {
    closeCard(false);
    if (st.tb) { st.tb.destroy(); st.tb = null; }
    st.sel = null;
  }

  function placeCard() {
    const c = st.card, info = st.sel;
    if (!c || !info || c.detached) return;
    const sides = computeSides(info, true);
    c.side = sides.card;
    const vw = document.documentElement.clientWidth;
    const w = c.el.offsetWidth;
    const cxv = info.l.cx - scrollX;
    const leftV = clamp(cxv - w / 2, 8, Math.max(8, vw - w - 8));
    const px = clamp(cxv - leftV, 28, w - 28);
    c.posEl.style.left = leftV + scrollX + 'px';
    c.el.style.setProperty('--pointer-x', px + 'px');
    c.el.classList.toggle('above', c.side === 'above');
    if (c.side === 'below') {
      c.posEl.style.transform = '';
      c.posEl.style.top = info.l.t + info.l.h + 14 + sides.extra + 'px';
    } else {
      c.posEl.style.transform = 'translateY(-100%)';
      c.posEl.style.top = info.f.t - 14 + 'px';
    }
  }

  function wireResizeEdge(c) {
    const el = c.el;
    const handles = el.querySelectorAll('.rz-edge');

    handles.forEach((h) => {
      h.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const isRight = h.classList.contains('rz-edge-r');
        const startX = e.clientX;
        const startW = el.getBoundingClientRect().width;
        const startLeft = parseFloat(c.posEl.style.left) || c.posEl.getBoundingClientRect().left;

        h.classList.add('resizing');
        el.classList.add('resizing');
        try { h.setPointerCapture(e.pointerId); } catch (err) {}

        const move = (ev) => {
          const deltaX = ev.clientX - startX;
          const minW = 300;
          const maxW = Math.max(340, window.innerWidth - 32);

          let newWidth;
          if (isRight) {
            newWidth = clamp(startW + deltaX, minW, maxW);
          } else {
            newWidth = clamp(startW - deltaX, minW, maxW);
            const appliedDelta = newWidth - startW;
            c.posEl.style.left = (startLeft - appliedDelta) + 'px';
          }

          el.style.setProperty('--card-w', newWidth + 'px');
          c.cardWidth = newWidth;

          if (!c.detached && st.sel) {
            placeCard();
          }
        };

        const up = (ev) => {
          h.classList.remove('resizing');
          el.classList.remove('resizing');
          h.removeEventListener('pointermove', move);
          h.removeEventListener('pointerup', up);
          try { h.releasePointerCapture(ev.pointerId); } catch (err) {}

          if (c.cardWidth) {
            cfg.cardWidth = c.cardWidth;
            SX.setSettings({ cardWidth: c.cardWidth });
          }
        };

        h.addEventListener('pointermove', move);
        h.addEventListener('pointerup', up);
      });

      h.addEventListener('dblclick', (e) => {
        e.preventDefault();
        e.stopPropagation();
        el.style.removeProperty('--card-w');
        delete c.cardWidth;
        delete cfg.cardWidth;
        SX.setSettings({ cardWidth: null });
        if (!c.detached && st.sel) placeCard();
      });
    });
  }

  /* ---------- Card wiring: clicks, drag, resize ---------- */
  function wireCard(c) {
    const el = c.el;
    el.addEventListener('click', onCardClick);
    el.addEventListener('input', (e) => {
      if (e.target.dataset && e.target.dataset.qs === 'scale') {
        setScale(c, e.target.value / 100, false);
        const h = c.qs.querySelector('h4');
        if (h) h.textContent = 'Window size · ' + e.target.value + '%';
      }
    });
    el.addEventListener('change', (e) => {
      const q = e.target.dataset && e.target.dataset.qs;
      if (q === 'scale') SX.setSettings({ scale: c.scale });
      if (q === 'auto') SX.setSettings({ autoPronounce: e.target.checked });
    });
    el.querySelector('.topbar').addEventListener('pointerdown', startDrag);
    wireResizeEdge(c);
  }

  function onCardClick(e) {
    const c = st.card;
    if (!c) return;
    const t = e.target;
    if (!t.closest('.lmenu,.lang')) { const m = c.el.querySelector('.lmenu'); if (m) m.classList.remove('show'); }
    if (!t.closest('.qs,[data-act=qs]')) c.qs.classList.remove('show');
    const b = t.closest('[data-act],[data-tab],[data-pos],[data-syn],[data-lang],[data-frost],[data-preset],[data-root]');
    if (!b) return;
    const d = b.dataset;
    if (d.tab) { if (d.tab !== c.mode) loadWord(c.word, { mode: d.tab }); return; }
    if (d.pos !== undefined) { c.posIdx = +d.pos; morph(c, () => paintBody(c)); return; }
    if (d.syn) { loadWord(d.syn, { push: true, mode: 'dict' }); return; }
    if (d.root) { loadWord(d.root, { push: true, mode: 'dict' }); return; }
    if (d.lang) { setLang(c, d.lang); return; }
    if (d.frost) { cfg.frost = d.frost; applyFrost(c); SX.setSettings({ frost: d.frost }); renderQS(c); return; }
    if (d.preset) { setScale(c, +d.preset, true); renderQS(c); return; }
    switch (d.act) {
      case 'close': closeCard(false); break;
      case 'min': c.min = !c.min; c.el.classList.toggle('min', c.min); break;
      case 'qs': renderQS(c); c.qs.classList.toggle('show'); break;
      case 'langmenu': { const m = c.el.querySelector('.lmenu'); if (m) m.classList.toggle('show'); break; }
      case 'speak-en': speak(c.word, langOf(c.word), b); break;
      case 'speak-tr': {
        const dd = c.data; if (!dd) break;
        const m = dd.meanings[c.posIdx];
        const pt = (c.mode === 'dict' && m && dd.tr.posTr && dd.tr.posTr[m.pos]) || { text: dd.tr.text };
        const lang = dd.foreign ? 'en-US' : SX.langByCode(dd.tr.lang).tts;
        speak(pt.text, lang, b);
        break;
      }
      case 'star': toggleStar(); break;
      case 'back': { const prev = c.history.pop(); if (prev) loadWord(prev, { push: false }); break; }
      case 'reanchor': reanchor(c); break;
      case 'studio': send({ type: 'openOptions' }); break;
    }
  }

  function setScale(c, v, persist) {
    c.scale = clamp(v, 0.62, 1.35);
    c.el.style.setProperty('--sx-scale', String(c.scale));
    if (!c.detached) placeCard();
    if (persist) SX.setSettings({ scale: c.scale });
  }

  function setLang(c, code) {
    cfg.targetLang = code;
    SX.setSettings({ targetLang: code });
    loadWord(c.word, { mode: c.mode });
  }

  function renderQS(c) {
    const pct = Math.round(c.scale * 100);
    c.qs.innerHTML =
      `<div class="row"><h4>Window size · ${pct}%</h4><input type="range" min="80" max="122" step="1" value="${pct}" data-qs="scale">` +
      `<div class="seg">${[['Compact', 0.85], ['Balanced', 1], ['Large', 1.15]].map(([n, v]) =>
        `<button data-preset="${v}" class="${Math.abs(c.scale - v) < 0.01 ? 'on' : ''}" type="button">${n}</button>`).join('')}</div></div>` +
      `<div class="row"><h4>Glass frost</h4><div class="seg">${['crystal', 'silk', 'solid'].map((f) =>
        `<button data-frost="${f}" class="${cfg.frost === f ? 'on' : ''}" type="button">${cap(f)}</button>`).join('')}</div></div>` +
      `<div class="row"><label><input type="checkbox" data-qs="auto" ${cfg.autoPronounce ? 'checked' : ''}> Auto-pronounce on open</label></div>` +
      `<button class="studio" data-act="studio" type="button">Open full SelectX Studio ↗</button>`;
  }

  /* drag = detach into a floating HUD */
  function startDrag(e) {
    const c = st.card;
    if (!c || e.button !== 0 || e.target.closest('button')) return;
    const bar = e.currentTarget;
    const r = c.el.getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY;
    const offX = e.clientX - r.left, offY = e.clientY - r.top;
    let started = false;
    try { bar.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const move = (ev) => {
      if (!started) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 4) return;
        started = true;
        detach(c);
      }
      const w = c.el.offsetWidth;
      c.posEl.style.left = clamp(ev.clientX - offX, 0, Math.max(0, innerWidth - w)) + 'px';
      c.posEl.style.top = clamp(ev.clientY - offY, 0, Math.max(0, innerHeight - 48)) + 'px';
    };
    const up = (ev) => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up);
      try { bar.releasePointerCapture(ev.pointerId); } catch (err) { /* ignore */ }
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up);
  }

  function detach(c) {
    if (c.detached) return;
    const r = c.el.getBoundingClientRect();
    c.detached = true;
    c.posEl.classList.add('fixed');
    c.posEl.style.transform = '';
    c.posEl.style.left = r.left + 'px';
    c.posEl.style.top = Math.max(8, r.top) + 'px';
    c.el.classList.add('detached');
    morph(c, () => paintBody(c)); // shows the re-anchor chip
  }

  function reanchor(c) {
    const r = c.el.getBoundingClientRect();
    c.detached = false;
    c.posEl.style.left = r.left + scrollX + 'px';
    c.posEl.style.top = r.top + scrollY + 'px';
    c.posEl.style.transform = '';
    c.posEl.classList.remove('fixed');
    c.el.classList.remove('detached');
    void c.posEl.offsetWidth;
    c.posEl.classList.add('glide');
    placeCard();
    setTimeout(() => c.posEl.classList.remove('glide'), 650);
    morph(c, () => paintBody(c));
  }

  /* ============================================================ DATA + RENDER */
  function syncTabs(c) {
    c.el.querySelectorAll('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === c.mode));
    if (st.tb) st.tb.setActive(c.mode === 'dict' ? 'define' : 'translate');
  }

  async function loadWord(text, opts) {
    const { push = false, mode = null } = opts || {};
    const c = st.card;
    if (!c) return;
    if (push && c.word && c.word !== text) c.history.push(c.word);
    if (mode) c.mode = mode;
    c.word = text;
    c.posIdx = 0;
    const rid = ++c.req;
    syncTabs(c);

    if (c.wc.firstChild) c.wc.classList.add('fade');
    else c.wc.innerHTML = skeleton();

    const script = cfg.autoDetect ? SX.detectScript(text) : null;
    const foreign = c.mode === 'dict' && !!script && wordCount(text) <= 3;
    const res = await send(
      c.mode === 'dict'
        ? { type: 'lookup', text, tl: cfg.targetLang, foreign }
        : { type: 'translate', text, tl: cfg.targetLang }
    );
    if (st.card !== c || rid !== c.req) return;

    c.data = res && res.ok ? res : null;
    c.err = res && res.error;
    c.saved = false;
    if (c.data) {
      const lang = c.data.tr.lang || cfg.targetLang;
      SX.pushRecent({ word: text, tr: c.data.tr.text, lang }).catch(() => {});
      c.saved = await SX.vaultHas(SX.vaultId(text, lang)).catch(() => false);
      if (st.card !== c || rid !== c.req) return;
    }
    morph(c, () => paintBody(c));
    if (!c.detached) placeCard();
    if (c.mode === 'dict' && cfg.autoPronounce && c.data) speak(text, langOf(text), null);
  }

  function paintBody(c) {
    c.wc.classList.remove('fade');
    c.wc.innerHTML = bodyHTML(c);
  }

  const skeleton = () => '<div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div>';

  function bodyHTML(c) {
    if (!c.data) {
      return `${crumb(c)}<div class="err">Couldn’t load this lookup. ${esc(c.err || 'Check your connection and try again.')}</div>`;
    }
    return c.mode === 'dict' ? dictHTML(c) : translateHTML(c);
  }

  function crumb(c) {
    const bits = [];
    if (c.history.length) bits.push(`<button class="chip" data-act="back" type="button">← ${esc(short(c.history[c.history.length - 1], 20))}</button>`);
    if (c.detached) bits.push(`<button class="chip pin" data-act="reanchor" type="button">⚓ Pinned HUD · Click to re-anchor</button>`);
    return bits.length ? `<div class="crumb">${bits.join('')}</div>` : '';
  }

  function langPill(code, interactive) {
    const L = SX.langByCode(code);
    const menu = interactive
      ? `<div class="lmenu">${SX.TARGET_LANGS.map((l) =>
          `<button class="lopt${l.code === code ? ' on' : ''}" data-lang="${l.code}" type="button"><span>${l.flag}</span>${l.name}</button>`).join('')}</div>`
      : '';
    const attr = interactive ? ' data-act="langmenu"' : '';
    return `<div class="lw"><button class="lang${interactive ? '' : ' static'}"${attr} type="button"><span class="fl">${L.flag}</span><span>${L.name}</span>${interactive ? SX.UI.chevron : ''}</button>${menu}</div>`;
  }

  const spk = (act, cls) => `<button class="orb2 ${cls}" data-act="${act}" type="button" title="Listen">${SX.UI.speaker(cls === 'o-main' ? '#4f2cff' : '#0a66ff', cls === 'o-main' ? '#3118d8' : '#0051de')}</button>`;

  function highlight(sentEsc, word) {
    const w = String(word || '').trim();
    if (!w) return sentEsc;
    const re = new RegExp('(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*)', 'i');
    return sentEsc.replace(re, '<strong>$1</strong>');
  }

  function dictHTML(c) {
    const d = c.data;
    const m = d.meanings[c.posIdx] || null;
    const dev = !!SX.detectScript(c.word);
    const pt = (m && d.tr.posTr && d.tr.posTr[m.pos]) || { text: d.tr.text, roman: d.tr.roman };
    const trLang = SX.langByCode(d.tr.lang || cfg.targetLang);
    const nativeText = d.foreign ? d.tr.text : pt.text;
    const roman = !d.foreign && cfg.showRoman && pt.roman ? pt.roman : '';

    const posPills = d.meanings.length > 1
      ? d.meanings.map((x, i) => `<button class="pos${i === c.posIdx ? ' on' : ''}" data-pos="${i}" type="button">${esc(x.pos)}</button>`).join('')
      : d.meanings.map((x) => `<span class="pos">${esc(x.pos)}</span>`).join('');
    const srcRoman = d.foreign && cfg.showRoman && d.tr.srcRoman ? `<span class="roman">${esc(d.tr.srcRoman)}</span>` : '';
    const rootNote = d.root
      ? `<span class="rootnote">form of <b data-root="${esc(d.root.to)}">${esc(d.root.to)}</b></span>` : '';
    const rightPill = d.foreign
      ? `<div class="lw"><span class="lang static"><span>Detected · ${esc(SX.langByCode(d.srcLang || SX.detectScript(c.word) || 'hi').name)}</span></span></div>`
      : langPill(d.tr.lang || cfg.targetLang, true);

    const exampleWord = d.foreign ? d.tr.text.split(/\s+/)[0] : d.root ? d.root.to : c.word;
    const meaningHTML = m
      ? m.defs.map((x) => `<p>${esc(x)}</p>`).join('')
      : '<p>No dictionary entry found. The translation above still applies.</p>';
    const example = m && m.example
      ? `<div class="sec"><div class="sh">${SX.UI.quote}<span class="st">Example</span></div>
         <div class="exbox"><div class="exen">${highlight(esc(m.example), exampleWord)}</div>${m.exTr ? `<div class="exnt">${esc(m.exTr)}</div>` : ''}</div></div>`
      : '';
    const syn = m && m.synonyms.length
      ? `<div class="sec"><div class="sh">${SX.UI.link}<span class="st">Similar words</span></div>
         <div class="syn">${m.synonyms.map((s) => `<button class="pill2" data-syn="${esc(s)}" type="button">${esc(s)}</button>`).join('')}</div></div>`
      : '';

    return `${crumb(c)}
       <div class="hrow"><div class="hl">
        ${spk('speak-en', 'o-main')}
        <button class="orb2 o-star${c.saved ? ' on' : ''}" data-act="star" type="button" title="Save to Vault">${SX.UI.star}</button></div>
        ${rightPill}</div>
      <div class="phon">${srcRoman}${d.phonetic ? `<span class="ph">${esc(d.phonetic)}</span>` : ''}${posPills}${rootNote}</div>
      <div class="sub1"><div class="s1l"><div class="badge">1</div><div>
          <div class="lbl1">${trLang.name} Translation</div>
          <div class="native">${esc(nativeText)}</div>
          ${roman ? `<span class="roman">${esc(roman)}</span>` : ''}
          ${!d.foreign && m && m.gloss ? `<div class="gloss">${esc(m.gloss)}</div>` : ''}
        </div></div>${spk('speak-tr', 'o-sm')}</div>
      <div class="sec"><div class="sh">${SX.UI.book()}<span class="st">Meaning</span></div><div class="mean">${meaningHTML}</div></div>
      ${example}${syn}`;
  }

  function translateHTML(c) {
    const d = c.data;
    const tr = d.tr;
    const L = SX.langByCode(tr.lang || cfg.targetLang);
    const det = d.srcLang || tr.src || '';
    const detName = det ? SX.langByCode(det.split('-')[0] === 'zh' ? 'zh-CN' : det).name : '';
    const long = tr.text.length > 22;
    const rom = cfg.showRoman && tr.roman ? `<span class="roman">${esc(tr.roman)}</span>` : '';
    return `${crumb(c)}
      <div class="hrow tr-top"><div class="hl">${detName ? `<span class="rootnote det-pill">${esc(detName)} →</span>` : ''}${spk('speak-en', 'o-sm')}</div>
        ${langPill(tr.lang || cfg.targetLang, tr.lang !== 'en')}</div>
      <div class="sub1 tr-sub1"><div class="s1l"><div class="badge">1</div><div class="s1b">
          <div class="lbl1">${L.name} Translation</div>
          <div class="native${long ? ' long' : ''} card-paragraph">${esc(tr.text)}</div>${rom}
        </div></div>${spk('speak-tr', 'o-sm')}</div>`;
  }

  init();
})();