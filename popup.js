(async function () {
  const $ = (id) => document.getElementById(id);
  document.getElementById('logo').innerHTML = SX.DEFS + SX.STAR;
  let cfg = await SX.getSettings();
  const save = async (patch) => { cfg = await SX.setSettings(patch); };

  $('power').checked = cfg.enabled;
  $('power').onchange = (e) => save({ enabled: e.target.checked });

  // pause on this domain
  let hostname = '';
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    hostname = new URL(tab.url).hostname;
  } catch (e) {}
  if (hostname) $('host').textContent = hostname; else $('pause').disabled = true;
  $('pause').checked = cfg.pausedDomains.includes(hostname);
  $('pause').onchange = (e) => {
    const set = new Set(cfg.pausedDomains);
    e.target.checked ? set.add(hostname) : set.delete(hostname);
    save({ pausedDomains: [...set] });
  };

  function seg(id, key) {
    const box = $(id);
    const paint = () => box.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.v === cfg[key]));
    box.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; await save({ [key]: b.dataset.v }); paint(); };
    paint();
  }
  seg('trigger', 'trigger');
  seg('style', 'toolbarStyle');

  $('lang').innerHTML = SX.TARGET_LANGS.map((l) => `<option value="${l.code}">${l.flag} ${l.name}</option>`).join('');
  $('lang').value = cfg.targetLang;
  $('lang').onchange = (e) => save({ targetLang: e.target.value });
  $('speed').value = String(cfg.ttsSpeed);
  $('speed').onchange = (e) => save({ ttsSpeed: +e.target.value });

  const today = new Date().setHours(0, 0, 0, 0);
  const recent = (await SX.getRecent()).filter((r) => r.ts >= today).slice(0, 3);
  const ul = $('recent');
  if (!recent.length) ul.innerHTML = '<li class="empty">No lookups yet today.</li>';
  recent.forEach((r) => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="w"></span><span class="t"></span><button title="Listen">🔊</button>`;
    li.querySelector('.w').textContent = r.word;
    li.querySelector('.t').textContent = r.tr || '';
    li.querySelector('button').onclick = () => {
      const u = new SpeechSynthesisUtterance(r.word);
      u.lang = SX.detectScript(r.word) ? SX.langByCode(SX.detectScript(r.word)).tts : 'en-US';
      u.rate = cfg.ttsSpeed;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    };
    ul.appendChild(li);
  });

  $('vault').onclick = () => { chrome.runtime.openOptionsPage(); window.close(); };
})();