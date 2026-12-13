/* SelectX shared: constants, settings, vault and helpers.
   Loaded by content script, popup and options page. */
(function (g) {
  const SX = (g.SX = g.SX || {});

  SX.KEYS = { settings: 'sx_settings', vault: 'sx_vault', recent: 'sx_recent' };
  SX.DEFAULT_ORDER = ['define', 'translate', 'search', 'copy', 'listen', 'share', 'save'];
  SX.SPHERE_LABELS = {
    define: 'Define', translate: 'Translate', search: 'Search',
    copy: 'Copy', listen: 'Listen', share: 'Share', save: 'Save'
  };

  SX.DEFAULTS = {
    enabled: true,
    pausedDomains: [],
    trigger: 'instant',          // instant | alt | dblclick
    toolbarStyle: 'pill',        // pill | radial   <-- chosen in Settings > Toolbar
    spheres: SX.DEFAULT_ORDER.map((id) => ({ id, on: true })),
    searchEngine: 'google',
    targetLang: 'hi',
    ttsSpeed: 1,
    showRoman: true,
    autoDetect: true,
    autoPronounce: false,
    scale: 1,                    // 0.62 - 1.35
    cardWidth: null,
    frost: 'silk',               // crystal | silk | solid
    springSpeed: 1,              // 1.35 snappy | 1 liquid | 0.7 cinematic
    glideThreshold: 150          // px, Rule 1 vs Rule 2
  };

  SX.LANGS = [
    { code: 'hi', name: 'Hindi', flag: '🇮🇳', tts: 'hi-IN' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸', tts: 'es-ES' },
    { code: 'fr', name: 'French', flag: '🇫🇷', tts: 'fr-FR' },
    { code: 'de', name: 'German', flag: '🇩🇪', tts: 'de-DE' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵', tts: 'ja-JP' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦', tts: 'ar-SA' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺', tts: 'ru-RU' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹', tts: 'pt-PT' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷', tts: 'ko-KR' },
    { code: 'zh-CN', name: 'Chinese', flag: '🇨🇳', tts: 'zh-CN' },
    { code: 'it', name: 'Italian', flag: '🇮🇹', tts: 'it-IT' },
    { code: 'bn', name: 'Bengali', flag: '🇧🇩', tts: 'bn-IN' },
    { code: 'mr', name: 'Marathi', flag: '🇮🇳', tts: 'mr-IN' },
    { code: 'ta', name: 'Tamil', flag: '🇮🇳', tts: 'ta-IN' },
    { code: 'te', name: 'Telugu', flag: '🇮🇳', tts: 'te-IN' },
    { code: 'en', name: 'English', flag: '🇺🇸', tts: 'en-US' }
  ];
  SX.langByCode = (c) => SX.LANGS.find((l) => l.code === c) || SX.LANGS[0];
  SX.TARGET_LANGS = SX.LANGS.filter((l) => l.code !== 'en');

  SX.SEARCH = {
    google: { name: 'Google', url: 'https://www.google.com/search?q=' },
    perplexity: { name: 'Perplexity', url: 'https://www.perplexity.ai/search?q=' },
    wikipedia: { name: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=' },
    chatgpt: { name: 'ChatGPT', url: 'https://chatgpt.com/?q=' }
  };

  SX.FROST = {
    crystal: { blur: 14, alpha: 0.58 },
    silk: { blur: 28, alpha: 0.78 },
    solid: { blur: 40, alpha: 0.96 }
  };

  SX.esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Detect non-Latin script -> language code (null = Latin / English) */
  SX.detectScript = function (t) {
    const tests = [
      ['hi', /[\u0900-\u097F]/], ['bn', /[\u0980-\u09FF]/], ['ta', /[\u0B80-\u0BFF]/],
      ['te', /[\u0C00-\u0C7F]/], ['ar', /[\u0600-\u06FF]/], ['ru', /[\u0400-\u04FF]/],
      ['ja', /[\u3040-\u30FF]/], ['ko', /[\uAC00-\uD7AF]/], ['zh-CN', /[\u4E00-\u9FFF]/]
    ];
    for (const [c, r] of tests) if (r.test(t)) return c;
    return null;
  };

  function normalize(saved) {
    const s = Object.assign({}, SX.DEFAULTS, saved || {});
    const seen = new Set();
    const list = [];
    for (const it of Array.isArray(s.spheres) ? s.spheres : []) {
      if (it && SX.DEFAULT_ORDER.includes(it.id) && !seen.has(it.id)) {
        seen.add(it.id);
        list.push({ id: it.id, on: it.on !== false });
      }
    }
    for (const id of SX.DEFAULT_ORDER) if (!seen.has(id)) list.push({ id, on: true });
    s.spheres = list;
    return s;
  }

  SX.getSettings = async function () {
    const o = await chrome.storage.local.get(SX.KEYS.settings);
    return normalize(o[SX.KEYS.settings]);
  };
  SX.setSettings = async function (patch) {
    const cur = await SX.getSettings();
    const next = Object.assign({}, cur, patch);
    await chrome.storage.local.set({ [SX.KEYS.settings]: next });
    return next;
  };
  SX.normalize = normalize;

  /* Vocabulary Vault */
  SX.getVault = async function () {
    const o = await chrome.storage.local.get(SX.KEYS.vault);
    return Array.isArray(o[SX.KEYS.vault]) ? o[SX.KEYS.vault] : [];
  };
  SX.vaultId = (word, lang) => String(word).toLowerCase().trim() + '|' + lang;
  SX.vaultSave = async function (entry) {
    const v = await SX.getVault();
    const i = v.findIndex((e) => e.id === entry.id);
    if (i >= 0) v[i] = entry; else v.unshift(entry);
    await chrome.storage.local.set({ [SX.KEYS.vault]: v });
  };
  SX.vaultRemove = async function (id) {
    const v = (await SX.getVault()).filter((e) => e.id !== id);
    await chrome.storage.local.set({ [SX.KEYS.vault]: v });
  };
  SX.vaultHas = async function (id) {
    return (await SX.getVault()).some((e) => e.id === id);
  };

  /* Recent lookups */
  SX.pushRecent = async function (item) {
    const o = await chrome.storage.local.get(SX.KEYS.recent);
    let list = Array.isArray(o[SX.KEYS.recent]) ? o[SX.KEYS.recent] : [];
    list = list.filter((r) => r.word.toLowerCase() !== item.word.toLowerCase());
    list.unshift(Object.assign({ ts: Date.now() }, item));
    await chrome.storage.local.set({ [SX.KEYS.recent]: list.slice(0, 30) });
  };
  SX.getRecent = async function () {
    const o = await chrome.storage.local.get(SX.KEYS.recent);
    return Array.isArray(o[SX.KEYS.recent]) ? o[SX.KEYS.recent] : [];
  };
})(globalThis);