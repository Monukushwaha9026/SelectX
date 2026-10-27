(async function () {
  const $ = (id) => document.getElementById(id);
  document.body.insertAdjacentHTML('afterbegin', SX.DEFS);
  let cfg = await SX.getSettings();
  const flash = () => { $('saved').classList.add('show'); clearTimeout(flash.t); flash.t = setTimeout(() => $('saved').classList.remove('show'), 1200); };
  const save = async (patch) => { cfg = await SX.setSettings(patch); flash(); };

  // tabs
  $('tabs').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('on', p.id === b.dataset.tab));
  };

  /* ---- Vault ---- */
  async function renderVault() {
    const v = await SX.getVault();
    $('count').textContent = v.length ? `${v.length} saved ${v.length === 1 ? 'word' : 'words'}` : '';
    const g = $('grid'); g.innerHTML = '';
    if (!v.length) { g.innerHTML = '<div class="empty">Nothing saved yet. Select a word and tap Save, or the star on the card.</div>'; return; }
    v.forEach((e) => {
      const d = document.createElement('div'); d.className = 'card';
      const h = document.createElement('h3'); h.textContent = e.word;
      const t = document.createElement('div'); t.className = 'tr'; t.textContent = e.tr || '';
      d.append(h, t);
      if (e.roman) { const r = document.createElement('span'); r.className = 'rm'; r.textContent = e.roman; d.append(r); }
      if (e.definition) { const p = document.createElement('p'); p.textContent = e.definition; d.append(p); }
      const x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.title = 'Delete';
      x.onclick = async () => { await SX.vaultRemove(e.id); renderVault(); };
      d.append(x); g.append(d);
    });
  }
  $('export').onclick = async () => {
    const v = await SX.getVault();
    const q = (s) => '"' + String(s || '').replace(/"/g, '""') + '"';
    const rows = v.map((e) => [
      q(e.word + (e.phonetic ? '  ' + e.phonetic : '')),
      q([e.tr, e.roman, e.definition, e.example && '“' + e.example + '”', e.exampleTr].filter(Boolean).join('<br>')),
      q('selectx')
    ].join(','));
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'selectx-vault.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  renderVault();
  chrome.storage.onChanged.addListener((c) => { if (c[SX.KEYS.vault]) renderVault(); });

  /* ---- Toolbar style (Pill / Radial) ---- */
  const place = (id, x, y) => `<span class="m" style="left:${x}px;top:${y}px">${SX.sphere(id)}</span>`;
  const ids = ['define', 'translate', 'search', 'copy', 'listen', 'share', 'save'];
  $('prevPill').innerHTML = '<i class="glassbar"></i>' + ids.map((id, i) => place(id, 18 + i * 34, 46)).join('');
  $('prevRadial').innerHTML = ids.map((id, i) => {
    const a = (172 + i * 32.7) * Math.PI / 180;
    return place(id, 50 + 190 * 0 + 120 + 70 * Math.cos(a) * 1.5 - 15, 88 + 62 * Math.sin(a) - 15);
  }).join('');
  const paintStyle = () => document.querySelectorAll('.stylecard').forEach((b) => b.classList.toggle('on', b.dataset.v === cfg.toolbarStyle));
  $('styleCards').onclick = async (e) => { const b = e.target.closest('.stylecard'); if (!b) return; await save({ toolbarStyle: b.dataset.v }); paintStyle(); };
  paintStyle();

  /* ---- Sphere customizer ---- */
  function renderSpheres() {
    const ul = $('spheres'); ul.innerHTML = '';
    cfg.spheres.forEach((s, i) => {
      const li = document.createElement('li'); if (!s.on) li.className = 'off';
      li.innerHTML = `${SX.sphere(s.id)}<span class="n">${SX.SPHERE_LABELS[s.id]}</span>
        <button data-d="-1" title="Move up">↑</button><button data-d="1" title="Move down">↓</button>
        <label><input type="checkbox" ${s.on ? 'checked' : ''}></label>`;
      li.querySelectorAll('button').forEach((b) => b.onclick = async () => {
        const j = i + +b.dataset.d; if (j < 0 || j >= cfg.spheres.length) return;
        const arr = cfg.spheres.slice(); [arr[i], arr[j]] = [arr[j], arr[i]];
        await save({ spheres: arr }); renderSpheres();
      });
      li.querySelector('input').onchange = async (e) => {
        const arr = cfg.spheres.map((x) => ({ ...x }));
        if (!e.target.checked && arr.filter((x) => x.on).length <= 1) { e.target.checked = true; return; } // keep at least one
        arr[i].on = e.target.checked; await save({ spheres: arr }); renderSpheres();
      };
      ul.append(li);
    });
  }
  renderSpheres();

  $('engine').innerHTML = Object.entries(SX.SEARCH).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
  $('engine').value = cfg.searchEngine;
  $('engine').onchange = (e) => save({ searchEngine: e.target.value });

  /* ---- Languages ---- */
  $('target').innerHTML = SX.TARGET_LANGS.map((l) => `<option value="${l.code}">${l.flag} ${l.name}</option>`).join('');
  $('target').value = cfg.targetLang;
  $('target').onchange = (e) => save({ targetLang: e.target.value });
  [['roman', 'showRoman'], ['detect', 'autoDetect'], ['auto', 'autoPronounce']].forEach(([id, key]) => {
    $(id).checked = cfg[key]; $(id).onchange = (e) => save({ [key]: e.target.checked });
  });

  /* ---- Appearance ---- */
  const paintSeg = (id, key) => document.querySelectorAll('#' + id + ' button').forEach((b) => b.classList.toggle('on', String(b.dataset.v) === String(cfg[key])));
  [['spring', 'springSpeed', Number], ['frost', 'frost', String]].forEach(([id, key, cast]) => {
    $(id).onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; await save({ [key]: cast(b.dataset.v) }); paintSeg(id, key); };
    paintSeg(id, key);
  });
  $('glide').value = cfg.glideThreshold; $('glideV').textContent = cfg.glideThreshold + ' px';
  $('glide').oninput = (e) => { $('glideV').textContent = e.target.value + ' px'; };
  $('glide').onchange = (e) => save({ glideThreshold: +e.target.value });
  $('scale').value = Math.round(cfg.scale * 100); $('scaleV').textContent = $('scale').value + '%';
  $('scale').oninput = (e) => { $('scaleV').textContent = e.target.value + '%'; };
  $('scale').onchange = (e) => save({ scale: e.target.value / 100 });
})();