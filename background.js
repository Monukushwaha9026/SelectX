/* SelectX service worker
   - Free Dictionary API + Google Translate GTX, fetched in parallel (CORS-safe here)
   - in-memory cache
   - context menu: "Look up with SelectX"
*/

const cache = new Map();
async function cached(key, fn) {
  if (cache.has(key)) return cache.get(key);
  const val = await fn();
  cache.set(key, val);
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return val;
}

/* ---------- Google Translate (GTX) ---------- */
function gtx(text, tl, sl = 'auto') {
  return cached(`g|${sl}|${tl}|${text}`, async () => {
    const url =
      'https://translate.googleapis.com/translate_a/single?client=gtx' +
      `&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&dt=bd&q=${encodeURIComponent(text)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('translate ' + r.status);
    const d = await r.json();
    let out = '', roman = '', srcRoman = '';
    for (const seg of d[0] || []) {
      if (typeof seg[0] === 'string') out += seg[0];
      else {
        if (typeof seg[2] === 'string') roman += (roman ? ' ' : '') + seg[2];
        if (typeof seg[3] === 'string') srcRoman += (srcRoman ? ' ' : '') + seg[3];
      }
    }
    const byPos = {};
    for (const p of d[1] || []) byPos[String(p[0]).toLowerCase()] = (p[1] || []).slice(0, 5);
    return { text: out.trim(), roman, srcRoman, src: d[2] || '', byPos };
  });
}

/* If the text is already in the target language, translate to English instead */
async function translateText(text, tl) {
  let r = await gtx(text, tl);
  let lang = tl;
  if (r.src && r.src === tl && tl !== 'en') {
    r = await gtx(text, 'en');
    lang = 'en';
  }
  return Object.assign({}, r, { lang });
}

/* ---------- Free Dictionary ---------- */
function dictFetch(word) {
  return cached('d|' + word, async () => {
    const r = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word));
    if (!r.ok) return null;
    const j = await r.json();
    if (!Array.isArray(j) || !j.length) return null;
    let phonetic = '', audio = '';
    const byPos = new Map();
    for (const e of j) {
      phonetic = phonetic || e.phonetic || (e.phonetics || []).find((p) => p.text)?.text || '';
      audio = audio || (e.phonetics || []).find((p) => p.audio)?.audio || '';
      for (const m of e.meanings || []) {
        const o = byPos.get(m.partOfSpeech) || { pos: m.partOfSpeech, defs: [], example: '', synonyms: [] };
        for (const d of m.definitions || []) {
          if (o.defs.length < 2) o.defs.push(d.definition);
          if (!o.example && d.example) o.example = d.example;
          (d.synonyms || []).forEach((s) => o.synonyms.push(s));
        }
        (m.synonyms || []).forEach((s) => o.synonyms.push(s));
        byPos.set(m.partOfSpeech, o);
      }
    }
    const meanings = [...byPos.values()].slice(0, 4).map((o) => ({
      pos: o.pos, defs: o.defs, example: o.example, synonyms: [...new Set(o.synonyms)].slice(0, 5)
    }));
    return { phonetic, audio, meanings };
  });
}

/* Candidate root forms: brighter -> bright, running -> run, studies -> study ... */
function stems(w) {
  const out = new Set();
  const undouble = (s) => (s.length > 2 && s.at(-1) === s.at(-2) ? s.slice(0, -1) : s);
  if (w.endsWith('ies')) out.add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) out.add(w.slice(0, -2));
  if (w.endsWith('s')) out.add(w.slice(0, -1));
  if (w.endsWith('ier')) out.add(w.slice(0, -3) + 'y');
  if (w.endsWith('iest')) out.add(w.slice(0, -4) + 'y');
  if (w.endsWith('est')) { out.add(w.slice(0, -3)); out.add(undouble(w.slice(0, -3))); out.add(w.slice(0, -2)); }
  if (w.endsWith('er')) { out.add(w.slice(0, -2)); out.add(undouble(w.slice(0, -2))); out.add(w.slice(0, -1)); }
  if (w.endsWith('ed')) { out.add(w.slice(0, -2)); out.add(undouble(w.slice(0, -2))); out.add(w.slice(0, -1)); }
  if (w.endsWith('ing')) { const b = w.slice(0, -3); out.add(b); out.add(undouble(b)); out.add(b + 'e'); }
  if (w.endsWith('ly')) out.add(w.slice(0, -2));
  out.delete(w);
  return [...out].filter((s) => s.length > 2);
}
async function dictWithRoot(word) {
  const direct = await dictFetch(word).catch(() => null);
  if (direct) return Object.assign(structuredClone(direct), { root: null });
  for (const s of stems(word)) {
    const hit = await dictFetch(s).catch(() => null);
    if (hit) return Object.assign(structuredClone(hit), { root: { from: word, to: s } });
  }
  return null;
}

/* ---------- Full lookup (Promise.all pipeline) ---------- */
function doLookup({ text, tl, foreign }) {
  return cached(`L|${foreign ? 1 : 0}|${tl}|${text.toLowerCase()}`, async () => {
    let tr, srcLang = '', headEn = '';

    if (foreign) {
      // Non-Latin script word: translate to English, then define the English word
      const t = await gtx(text, 'en');
      srcLang = t.src;
      tr = { text: t.text, roman: '', srcRoman: t.srcRoman, lang: 'en', posTr: {}, byPos: {} };
      headEn = t.text.toLowerCase().replace(/[^a-z' -]/g, '').trim().split(/\s+/)[0] || '';
    } else {
      headEn = text.toLowerCase().trim();
    }

    const [dict, trRes] = await Promise.all([
      headEn ? dictWithRoot(headEn).catch(() => null) : null,
      foreign ? null : translateText(text, tl)
    ]);
    if (!foreign) {
      tr = { text: trRes.text, roman: trRes.roman, srcRoman: '', lang: trRes.lang, posTr: {}, byPos: trRes.byPos };
    }

    const meanings = dict ? dict.meanings : [];
    const exLang = foreign ? srcLang || tl : tr.lang;

    await Promise.all(
      meanings.map(async (m) => {
        const jobs = [];
        if (!foreign) {
          const term = tr.byPos[m.pos] && tr.byPos[m.pos][0];
          if (term && term !== tr.text) {
            jobs.push(
              gtx(term, 'en', tr.lang)
                .then((r) => { tr.posTr[m.pos] = { text: term, roman: r.srcRoman }; })
                .catch(() => { tr.posTr[m.pos] = { text: term, roman: '' }; })
            );
          } else {
            tr.posTr[m.pos] = { text: tr.text, roman: tr.roman };
          }
          if (m.defs[0]) jobs.push(gtx(m.defs[0], exLang).then((r) => { m.gloss = r.text; }).catch(() => {}));
        }
        if (m.example) jobs.push(gtx(m.example, exLang).then((r) => { m.exTr = r.text; }).catch(() => {}));
        await Promise.all(jobs);
      })
    );

    return {
      ok: true,
      text,
      foreign: !!foreign,
      srcLang,
      phonetic: dict ? dict.phonetic : '',
      audio: dict ? dict.audio : '',
      root: dict ? dict.root : null,
      meanings,
      tr
    };
  });
}

async function handle(msg, sender) {
  switch (msg.type) {
    case 'lookup':
      return doLookup(msg);
    case 'translate': {
      const r = await translateText(msg.text, msg.tl);
      return { ok: true, text: msg.text, tr: r, srcLang: r.src };
    }
    case 'search':
      if (/^https:\/\//.test(msg.url)) await chrome.tabs.create({ url: msg.url, active: true });
      return { ok: true };
    case 'openOptions':
      await chrome.runtime.openOptionsPage();
      return { ok: true };
    default:
      return { ok: false, error: 'unknown message' };
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  handle(msg, sender)
    .then(sendResponse)
    .catch((e) => sendResponse({ ok: false, error: String((e && e.message) || e) }));
  return true; // async response
});

/* ---------- Context menu ---------- */
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'selectx-define',
      title: 'Look up “%s” with SelectX',
      contexts: ['selection']
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'selectx-define' && tab && tab.id != null) {
    chrome.tabs.sendMessage(tab.id, { type: 'sx-context-define', text: info.selectionText || '' }).catch(() => {});
  }
});