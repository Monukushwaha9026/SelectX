/* SelectX icon artwork: 3D glass spheres, bubble and glyphs (pure SVG).
   Derived from 3d_translucent_selection_icon_*.html. */
(function (g) {
  const SX = (g.SX = g.SX || {});

  const grad = (id, a, b, c, d, hl) =>
    `<radialGradient id="${id}" cx="35%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#fff" stop-opacity=".98"/>
      <stop offset="52%" stop-color="${a}" stop-opacity=".93"/>
      <stop offset="84%" stop-color="${b}" stop-opacity=".92"/>
      <stop offset="100%" stop-color="${c}" stop-opacity=".98"/>
    </radialGradient>`;

  /* One hidden <svg> holding every gradient / filter / clip the artwork references. */
  SX.DEFS = `<svg class="sx-defs" width="0" height="0" aria-hidden="true"><defs>
    <filter id="satSoftBlur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="1.8"/></filter>
    <filter id="iconDropShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#0f2547" flood-opacity=".16"/></filter>
    ${grad('sphereGreen', '#effaf5', '#cef2df', '#e8fbf1')}
    ${grad('sphereSlate', '#f2f6fb', '#dce5f0', '#eef3f9')}
    ${grad('spherePurple', '#f3f0ff', '#dfd8ff', '#f0ecff')}
    ${grad('sphereIndigo', '#f1f2ff', '#d9ddff', '#eceeff')}
    ${grad('sphereBlue', '#ebf4ff', '#bfdbff', '#e3f0ff')}
    ${grad('spherePearl', '#f5f8fc', '#e1eaf5', '#f2f6fb')}
    ${grad('sphereAmber', '#fff9ee', '#fbe6c2', '#fff4e0')}
    <radialGradient id="satInnerRim" cx="50%" cy="46%" r="50%">
      <stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="76%" stop-color="#fff" stop-opacity="0"/>
      <stop offset="91%" stop-color="#fff" stop-opacity=".55"/><stop offset="100%" stop-color="#fff" stop-opacity=".95"/>
    </radialGradient>
    <linearGradient id="bookLeftGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#4da1ff"/><stop offset="100%" stop-color="#1867db"/></linearGradient>
    <linearGradient id="bookRightGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#76baff"/><stop offset="100%" stop-color="#2c7be5"/></linearGradient>
    <linearGradient id="purpleSpeakerGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7c6bff"/><stop offset="100%" stop-color="#4e38e8"/></linearGradient>
    <linearGradient id="amberRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f7b955"/><stop offset="55%" stop-color="#df8c1d"/><stop offset="100%" stop-color="#b86507"/></linearGradient>
    <linearGradient id="amberFoldGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffe09e"/><stop offset="100%" stop-color="#e59824"/></linearGradient>

    <!-- main bubble -->
    <clipPath id="bubbleClip"><path d="M 130.5 197.8 A 90 90 0 1 0 89.5 197.8 C 93.5 201.5, 103.5 215.5, 110 215.5 C 116.5 215.5, 126.5 201.5, 130.5 197.8 Z"/></clipPath>
    <radialGradient id="milkGlassGrad" cx="38%" cy="32%" r="70%" fx="35%" fy="30%">
      <stop offset="0%" stop-color="#fff" stop-opacity=".98"/><stop offset="46%" stop-color="#f2f7fd" stop-opacity=".94"/>
      <stop offset="78%" stop-color="#dce8f7" stop-opacity=".92"/><stop offset="93%" stop-color="#cfdff2" stop-opacity=".95"/>
      <stop offset="100%" stop-color="#eef5fc" stop-opacity=".98"/>
    </radialGradient>
    <radialGradient id="lensRimGrad" cx="50%" cy="46%" r="46%">
      <stop offset="0%" stop-color="#c3d7ee" stop-opacity="0"/><stop offset="68%" stop-color="#b6ceea" stop-opacity=".32"/>
      <stop offset="86%" stop-color="#a2c0e2" stop-opacity=".45"/><stop offset="95%" stop-color="#fff" stop-opacity=".88"/>
      <stop offset="100%" stop-color="#fff" stop-opacity=".96"/>
    </radialGradient>
    <linearGradient id="tailCausticGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#cddff3" stop-opacity=".4"/><stop offset="55%" stop-color="#fff" stop-opacity=".95"/><stop offset="100%" stop-color="#fff"/>
    </linearGradient>
    <linearGradient id="rimBorderGrad" x1="15%" y1="10%" x2="85%" y2="90%">
      <stop offset="0%" stop-color="#fff" stop-opacity=".98"/><stop offset="50%" stop-color="#bad4f2" stop-opacity=".78"/><stop offset="100%" stop-color="#eff6ff" stop-opacity=".96"/>
    </linearGradient>
    <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="iconDepth" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.6" flood-color="#1e2d41" flood-opacity=".16"/></filter>
  </defs></svg>`;

  /* The SelectX wing + sparkle glyph (path data from the reference bubble) */
  const STAR_PATHS = `
    <path d="M -34.5 -28.5 Q -39.5 -29.5 -37.5 -24.0 C -29.0 -8.0, -23.5 -2.5, -35.8 21.5 Q -39.2 28.5 -31.5 26.2 C -12.0 12.0, -4.5 11.5, 30.5 27.5 Q 38.8 30.2 35.8 22.0 C 26.5 4.5, 15.0 -2.0, 7.5 -6.5 C -5.0 -14.0, -18.5 -22.0, -34.5 -28.5 Z"/>
    <path d="M 19.2 -34.5 Q 20.5 -37.8 21.8 -34.5 Q 24.5 -23.5 35.5 -20.8 Q 38.8 -19.5 35.5 -18.2 Q 24.5 -15.5 21.8 -4.5 Q 20.5 -1.2 19.2 -4.5 Q 16.5 -15.5 5.5 -18.2 Q 2.2 -19.5 5.5 -20.8 Q 16.5 -23.5 19.2 -34.5 Z"/>`;

  /* Small glyph used inside the collapsed pill */
  SX.STAR = `<svg viewBox="-46 -46 92 92" aria-hidden="true"><g fill="#25313d" filter="url(#iconDepth)">${STAR_PATHS}</g></svg>`;

  /* Full 3D glass bubble with pointer tail (radial mode trigger). Circle centre = (110,110) */
  SX.bubbleSvg = () => `<svg viewBox="0 0 220 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g clip-path="url(#bubbleClip)">
      <rect x="0" y="0" width="220" height="240" fill="url(#milkGlassGrad)"/>
      <circle cx="110" cy="110" r="90" fill="url(#lensRimGrad)"/>
      <path d="M 35 98 A 77 77 0 0 1 162 53" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" opacity=".92" filter="url(#softGlow)"/>
      <path d="M 52 162 A 78 78 0 0 0 168 162" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75" filter="url(#softGlow)"/>
      <path d="M 94 195 Q 110 218 126 195 Z" fill="url(#tailCausticGrad)"/>
    </g>
    <path d="M 130.5 197.8 A 90 90 0 1 0 89.5 197.8 C 93.5 201.5, 103.5 215.5, 110 215.5 C 116.5 215.5, 126.5 201.5, 130.5 197.8 Z" fill="none" stroke="url(#rimBorderGrad)" stroke-width="2"/>
    <g class="gg"><g transform="translate(110,110) scale(.9)" filter="url(#iconDepth)" fill="#25313d">${STAR_PATHS}</g></g>
  </svg>`;

  /* Action glyphs inside the spheres (100x100 box) */
  const GLYPH = {
    define: {
      grad: 'sphereBlue',
      svg: `<path d="M 50 36 C 44 32.5, 34 32.5, 28 35 V 63 C 34 60.5, 44 60.5, 50 64 Z" fill="url(#bookLeftGrad)" stroke="#0d5bd9" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M 50 36 C 56 32.5, 66 32.5, 72 35 V 63 C 66 60.5, 56 60.5, 50 64 Z" fill="url(#bookRightGrad)" stroke="#0d5bd9" stroke-width="2.6" stroke-linejoin="round"/>
            <line x1="50" y1="36" x2="50" y2="64" stroke="#0a47b8" stroke-width="2.6" stroke-linecap="round"/>`
    },
    translate: {
      grad: 'sphereIndigo',
      svg: `<g fill="none" stroke="#3454F5" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round">
              <path d="M 41 29 v 5"/><path d="M 29 35 h 24"/>
              <path d="M 48 35 c -2 10 -8 17 -19 22"/><path d="M 34 40 c 5 6 11 12 18 16"/>
              <path d="M 52 67 l 8.5 -22 l 8.5 22"/><path d="M 54.8 60 h 11.4"/></g>`
    },
    search: {
      grad: 'spherePearl',
      svg: `<g transform="translate(50,50) scale(1.12)">
              <path d="M 17.6 2.3 C 17.6 0.8, 17.5 -0.6, 17.2 -2.0 H 0 V 5.2 H 10.0 C 9.6 7.6, 8.2 9.7, 6.2 11.0 V 15.8 H 12.1 C 15.6 12.6, 17.6 7.9, 17.6 2.3 Z" fill="#4285F4"/>
              <path d="M 0 18.0 C 5.0 18.0, 9.1 16.4, 12.1 13.6 L 6.2 9.0 C 4.6 10.1, 2.5 10.8, 0 10.8 C -4.8 10.8, -8.9 7.6, -10.3 3.2 H -16.4 V 8.0 C -13.4 14.0, -7.2 18.0, 0 18.0 Z" fill="#34A853"/>
              <path d="M -10.3 3.2 C -10.7 2.1, -10.9 1.1, -10.9 0 C -10.9 -1.1, -10.7 -2.1, -10.3 -3.2 V -8.0 H -16.4 C -17.7 -5.6, -18.4 -2.9, -18.4 0 C -18.4 2.9, -17.7 5.6, -16.4 8.0 L -10.3 3.2 Z" fill="#FBBC05"/>
              <path d="M 0 -10.8 C 2.7 -10.8, 5.1 -9.9, 7.0 -8.0 L 12.3 -13.3 C 9.1 -16.2, 5.0 -18.0, 0 -18.0 C -7.2 -18.0, -13.4 -14.0, -16.4 -8.0 L -10.3 -3.2 C -8.9 -7.6, -4.8 -10.8, 0 -10.8 Z" fill="#EA4335"/></g>`
    },
    copy: {
      grad: 'sphereSlate',
      svg: `<rect x="44" y="31" width="21" height="27" rx="4.5" fill="#9fb2c9" opacity=".45" stroke="#2d3b4b" stroke-width="3.6"/>
            <rect x="35" y="40" width="21" height="27" rx="4.5" fill="#eef4fb" stroke="#2d3b4b" stroke-width="3.8"/>`
    },
    listen: {
      grad: 'spherePurple',
      svg: `<path d="M 31 44 H 38 L 48 35 V 65 L 38 56 H 31 A 3 3 0 0 1 28 53 V 47 A 3 3 0 0 1 31 44 Z" fill="url(#purpleSpeakerGrad)" stroke="#4c35e0" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M 55 42 A 11 11 0 0 1 55 58" fill="none" stroke="#533de6" stroke-width="3.8" stroke-linecap="round"/>
            <path d="M 61.5 35.5 A 20 20 0 0 1 61.5 64.5" fill="none" stroke="#533de6" stroke-width="3.8" stroke-linecap="round"/>`
    },
    share: {
      grad: 'sphereGreen',
      svg: `<g fill="none" stroke="#18864b" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M 35 48 v 15 a 5 5 0 0 0 5 5 h 20 a 5 5 0 0 0 5 -5 v -15"/><path d="M 50 55 V 31"/><path d="M 41 39 l 9 -9 l 9 9"/></g>`
    },
    save: {
      grad: 'sphereAmber',
      svg: `<path d="M 36 31 H 60 A 4 4 0 0 1 64 35 V 67 L 50 57.5 L 36 67 V 35 A 4 4 0 0 1 36 31 Z" fill="url(#amberRibbonGrad)" stroke="#b36200" stroke-width="2.6" stroke-linejoin="round"/>
            <path d="M 40 35 H 52 V 53 L 40 60 Z" fill="url(#amberFoldGrad)" opacity=".65"/>`
    }
  };

  /* A complete glass sphere for an action id */
  SX.sphere = (id) => {
    const m = GLYPH[id];
    const strong = id === 'define';
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="url(#${m.grad})"/>
      <circle cx="50" cy="50" r="46" fill="url(#satInnerRim)"/>
      <path d="M 18 42 A 35 35 0 0 1 76 24" fill="none" stroke="#fff" stroke-width="${strong ? 4.2 : 3.8}" stroke-linecap="round" opacity=".92" filter="url(#satSoftBlur)"/>
      <path d="M 24 74 A 36 36 0 0 0 76 74" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75" filter="url(#satSoftBlur)"/>
      <circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="1.6" opacity=".9"/>
      <g filter="url(#iconDropShadow)">${m.svg}</g>
    </svg>`;
  };

  /* Small UI glyphs used by the card (24x24 viewBox) */
  SX.UI = {
    book: (c = '#0b5cff') => `<svg viewBox="0 0 24 22" fill="none"><path d="M12 4.2C9.2 2.2 4.6 2.1 1.8 3.6V18.4C4.6 17 9.2 17.1 12 19.2C14.8 17.1 19.4 17 22.2 18.4V3.6C19.4 2.1 14.8 2.2 12 4.2Z" fill="${c}22" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 4.4V19" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    translate: (c = '#1e2d3d') => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3.5V6.2M3.2 6.2H14.8M11.8 6.2C11.1 11.2 7.8 14.8 3.4 16.8M5.8 9.2C8.2 12.2 11.2 14.5 14.2 16.1"/><path d="M13.5 20.5L17.2 11.2L20.9 20.5M14.7 17.6H19.7"/></svg>`,
    gear: `<svg viewBox="0 0 24 24" fill="none" stroke="#182230" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    minus: `<svg viewBox="0 0 24 24" fill="none" stroke="#182230" stroke-width="2.5" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="#182230" stroke-width="2.4" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
    speaker: (a = '#4f2cff', b = '#3118d8') => `<svg viewBox="0 0 24 24" fill="none"><path d="M11 5L6 9H3C2.45 9 2 9.45 2 10V14C2 14.55 2.45 15 3 15H6L11 19V5Z" fill="${a}" stroke="${b}" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.2 8.8C16.2 9.8 16.7 11 16.7 12.2C16.7 13.4 16.2 14.6 15.2 15.6" stroke="${b}" stroke-width="2.2" stroke-linecap="round"/><path d="M18.4 6C20.1 7.7 21 9.9 21 12.2C21 14.5 20.1 16.7 18.4 18.4" stroke="${b}" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.3L14.65 8.67L20.58 9.53L16.29 13.71L17.3 19.62L12 16.83L6.7 19.62L7.71 13.71L3.42 9.53L9.35 8.67L12 3.3Z" stroke="#2d3b4e" stroke-width="2" stroke-linejoin="round"/></svg>`,
    quote: `<svg viewBox="0 0 24 20" fill="none"><path d="M9.6 2.2C6.1 4.2 4.2 7.2 4 11.2H9.2V18H2.2V12.2C2.2 6.8 5 2.9 9.6 1L9.6 2.2ZM20.8 2.2C17.3 4.2 15.4 7.2 15.2 11.2H20.4V18H13.4V12.2C13.4 6.8 16.2 2.9 20.8 1L20.8 2.2Z" fill="#0b5cff"/></svg>`,
    link: `<svg viewBox="0 0 24 24" fill="none" stroke="#0b5cff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    chevron: `<svg viewBox="0 0 24 24" fill="none" stroke="#182536" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`
  };
})(globalThis);