/* SelectX stylesheet (lives inside the Shadow DOM, applied via adoptedStyleSheets so
   strict page CSPs cannot block it). Card sizes use em, driven by --sx-scale. */
(function (g) {
  const SX = (g.SX = g.SX || {});
  SX.CSS = `
:host{all:initial}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;-webkit-font-smoothing:antialiased}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.sx-defs{position:absolute;width:0;height:0;visibility:hidden}
.layer{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;user-select:none;-webkit-user-select:none;
  font-family:'Inter',-apple-system,'Segoe UI',Roboto,system-ui,sans-serif;--spring:cubic-bezier(.22,1,.36,1);color:#13253a;line-height:1.3}

/* ===================== TOOLBAR: PILL MODE ===================== */
.tb{position:absolute;pointer-events:none}
.tb.pillmode{width:var(--W);height:88px}
.tb.glide{transition:left calc(520ms / var(--sx-speed,1)) var(--spring),top calc(520ms / var(--sx-speed,1)) var(--spring)}
.pill{position:absolute;bottom:0;left:calc(var(--tail-x) - 32px);width:64px;height:64px;border-radius:32px;
  pointer-events:auto;cursor:pointer;overflow:hidden;
  background:linear-gradient(145deg,rgba(250,252,255,.92),rgba(226,237,252,.84) 55%,rgba(245,249,255,.92));
  -webkit-backdrop-filter:blur(18px) saturate(180%);backdrop-filter:blur(18px) saturate(180%);
  box-shadow:0 14px 30px -10px rgba(70,120,210,.42),0 4px 10px rgba(110,150,210,.2),
    inset 0 2px 3px rgba(255,255,255,.95),inset 0 -2px 6px rgba(160,190,240,.45),inset 0 0 0 1.5px rgba(255,255,255,.85);
  transition:width calc(420ms / var(--sx-speed,1)) var(--spring),height calc(420ms / var(--sx-speed,1)) var(--spring),
    left calc(420ms / var(--sx-speed,1)) var(--spring),border-radius calc(420ms / var(--sx-speed,1)) var(--spring),
    transform .24s cubic-bezier(.34,1.56,.64,1),opacity .22s ease}
.pill::before{content:"";position:absolute;inset:4px;border-radius:inherit;border-top:2.5px solid rgba(255,255,255,.95);
  border-left:2px solid rgba(255,255,255,.8);border-right:1px solid transparent;border-bottom:1px solid transparent;
  transform:rotate(-12deg);pointer-events:none;opacity:.9;transition:opacity .2s}
.tb.open .pill::before{opacity:0}
.tb.below .pill{bottom:auto;top:0}
.tb.open .pill{left:0;width:var(--W);height:88px;border-radius:44px}
.tb.pre .pill{opacity:0;transform:scale(.4) translateY(10px)}
.tb.dock .pill{transform:scale(.91);opacity:.82;transform-origin:32px 100%}
.tb.dock.below .pill{transform-origin:32px 0}
.tb.dock .pill:hover{transform:none;opacity:1}
.glyph{position:absolute;inset:0;display:grid;place-items:center;transition:opacity 160ms ease,transform 160ms ease}
.glyph svg{width:36px;height:36px}
.tb.open .glyph{opacity:0;transform:scale(.5)}
.tail{position:absolute;left:calc(var(--tail-x) - 12px);bottom:-10px;width:24px;height:11px;fill:rgba(236,243,253,.94);
  filter:drop-shadow(0 4px 4px rgba(90,130,200,.25));transition:left calc(420ms / var(--sx-speed,1)) var(--spring),opacity .2s}
.tb.below .tail{bottom:auto;top:-10px;transform:rotate(180deg)}
.tb.pre .tail{opacity:0}
.items{position:absolute;left:17px;top:0;height:88px;display:flex;pointer-events:none}
.tb.open .items{pointer-events:auto}
.sph{position:relative;width:70px;height:88px;display:flex;flex-direction:column;align-items:center;padding-top:9px;
  opacity:0;transform:translateY(6px) scale(.42);transition:opacity .16s ease,transform .2s ease;transition-delay:0ms}
.tb.open .sph{opacity:1;transform:none;
  transition:opacity .28s ease calc(120ms / var(--sx-speed,1) + var(--i) * 42ms / var(--sx-speed,1)),
    transform .42s cubic-bezier(.34,1.56,.64,1) calc(120ms / var(--sx-speed,1) + var(--i) * 42ms / var(--sx-speed,1))}
.sph .orb{display:block;width:46px;height:46px;transition:transform .24s cubic-bezier(.34,1.56,.64,1),filter .24s}
.sph .orb svg{width:100%;height:100%;display:block;overflow:visible}
.sph:hover .orb{transform:translateY(-3px) scale(1.06)}
.sph .lbl{margin-top:3px;font-size:12.5px;font-weight:500;color:#1f2d3d;letter-spacing:-.01em;transition:color .2s}
.sph .bar{position:absolute;bottom:5px;width:28px;height:3px;border-radius:3px;background:#0a66ff;
  box-shadow:0 2px 8px rgba(10,102,255,.65);opacity:0;transform:scaleX(.3);transition:opacity .2s,transform .26s var(--spring)}
.sph.active .lbl{color:#0a66ff;font-weight:600}
.sph.active .bar{opacity:1;transform:none}
.sph.hint .lbl{color:#3454f5}
.sph[data-id=define] .orb{filter:drop-shadow(0 7px 9px rgba(35,132,252,.38))}
.sph[data-id=translate] .orb{filter:drop-shadow(0 6px 9px rgba(75,90,245,.3))}
.sph[data-id=search] .orb{filter:drop-shadow(0 6px 8px rgba(125,152,185,.3))}
.sph[data-id=copy] .orb{filter:drop-shadow(0 6px 8px rgba(100,122,150,.3))}
.sph[data-id=listen] .orb{filter:drop-shadow(0 6px 9px rgba(118,98,245,.3))}
.sph[data-id=share] .orb{filter:drop-shadow(0 6px 8px rgba(46,175,112,.28))}
.sph[data-id=save] .orb{filter:drop-shadow(0 6px 8px rgba(230,158,45,.3))}

/* ===================== TOOLBAR: RADIAL MODE ===================== */
.rad{position:absolute;width:0;height:0;pointer-events:none}
.rad.glide{transition:left calc(520ms / var(--sx-speed,1)) var(--spring),top calc(520ms / var(--sx-speed,1)) var(--spring)}
.rad .hit{position:absolute;left:-190px;top:-190px;width:380px;height:380px;border-radius:50%;pointer-events:none}
.rad.open .hit{pointer-events:auto}
.rad .aura{position:absolute;left:-115px;top:-115px;width:230px;height:230px;border-radius:50%;
  background:radial-gradient(circle,rgba(148,195,255,.38) 0%,rgba(175,212,255,.22) 45%,rgba(210,230,255,0) 74%);
  opacity:0;transform:scale(.65);transition:opacity .45s ease,transform .55s var(--spring)}
.rad.open .aura{opacity:1;transform:scale(1.16)}
.rad .guides{position:absolute;left:-200px;top:-200px;width:400px;height:400px;opacity:0;transform:scale(.82);
  transition:opacity .45s ease,transform .55s var(--spring)}
.rad.open .guides{opacity:1;transform:none}
.rad .bubble{position:absolute;left:-24px;top:-24px;width:48px;height:52.4px;pointer-events:auto;cursor:pointer;
  filter:drop-shadow(0 8px 12px rgba(135,178,232,.46)) drop-shadow(0 3px 5px rgba(115,150,195,.24));
  transition:transform .35s cubic-bezier(.34,1.56,.64,1),opacity .22s ease}
.rad .bubble svg{width:100%;height:100%;display:block;overflow:visible;transform-origin:50% 45.8%}
.rad.open .bubble{transform:scale(1.03)}
.rad.pre .bubble{opacity:0;transform:scale(.4) translateY(8px)}
.rad.dock .bubble{transform:scale(.91);opacity:.82}
.rad.dock .bubble:hover,.rad.dock.open .bubble{transform:none;opacity:1}
.rad.below .bubble svg{transform:rotate(180deg)}
.rad.below .gg{transform-origin:110px 110px;transform:rotate(180deg)}
.sat{position:absolute;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;cursor:pointer;
  pointer-events:none;opacity:0;--bs:1;transform:translate(0,12px) scale(.28);
  transition:transform .3s cubic-bezier(.4,0,.2,1) calc((var(--n) - var(--i)) * 26ms),opacity .2s ease calc((var(--n) - var(--i)) * 22ms)}
.rad.open .sat{opacity:1;pointer-events:auto;transform:translate(var(--tx),var(--ty)) scale(var(--bs));
  transition:transform calc(560ms / var(--sx-speed,1)) cubic-bezier(.34,1.56,.64,1) calc(var(--i) * 55ms / var(--sx-speed,1)),
    opacity .26s ease calc(var(--i) * 55ms / var(--sx-speed,1))}
.sat.feat{--bs:1.15;z-index:5}
.sat:hover{--bs:1.18;z-index:6}
.sat svg{width:100%;height:100%;display:block;overflow:visible}
.sat[data-id=define] svg{filter:drop-shadow(0 8px 12px rgba(35,132,252,.38))}
.sat[data-id=translate] svg{filter:drop-shadow(0 7px 11px rgba(75,90,245,.3))}
.sat[data-id=search] svg{filter:drop-shadow(0 7px 10px rgba(125,152,185,.3))}
.sat[data-id=copy] svg{filter:drop-shadow(0 7px 10px rgba(100,122,150,.3))}
.sat[data-id=listen] svg{filter:drop-shadow(0 7px 10px rgba(118,98,245,.3))}
.sat[data-id=share] svg{filter:drop-shadow(0 7px 10px rgba(46,175,112,.28))}
.sat[data-id=save] svg{filter:drop-shadow(0 7px 10px rgba(230,158,45,.3))}
.sat.act svg{filter:drop-shadow(0 0 10px rgba(10,102,255,.6))}
.tip{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%) translateY(6px) scale(.88);background:#3d454d;color:#fff;
  font-size:13px;font-weight:500;padding:5px 14px 6px;border-radius:999px;white-space:nowrap;box-shadow:0 6px 16px rgba(35,45,58,.24);
  opacity:0;pointer-events:none;transition:opacity .22s ease,transform .26s cubic-bezier(.34,1.56,.64,1)}
.tip::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border:6px solid transparent;border-top-color:#3d454d;border-bottom:0}
.rad.open .sat.feat .tip,.sat:hover .tip{opacity:1;transform:translateX(-50%) translateY(0) scale(1)}

/* ===================== DICTIONARY CARD ===================== */
.cardpos{position:absolute;pointer-events:none}
.cardpos.fixed{position:fixed}
.cardpos.glide{transition:left calc(520ms / var(--sx-speed,1)) var(--spring),top calc(520ms / var(--sx-speed,1)) var(--spring)}
.card{container-type:inline-size;display:flex;flex-direction:column;position:relative;width:var(--card-w,fit-content);min-width:310px;max-width:min(32.5em,calc(100vw - 32px));max-height:calc(100vh - 5.5em);font-size:calc(16px * var(--sx-scale,1));pointer-events:none;opacity:0;
  transform:scale(.82) translateY(-10px);transform-origin:var(--pointer-x,50%) 0%;
  transition:transform calc(300ms / var(--sx-speed,1)) cubic-bezier(.16,1,.3,1),opacity calc(200ms / var(--sx-speed,1)) ease,filter .16s ease}
.card.above{transform:scale(.82) translateY(10px);transform-origin:var(--pointer-x,50%) 100%}
.card.in{opacity:1;transform:none;pointer-events:auto}
.card.in.tilt-r{transform:rotate(-1.6deg);transition:transform .2s ease-out}
.card.in.tilt-l{transform:rotate(1.6deg);transition:transform .2s ease-out}
.card.imp{opacity:0;transform:scale(.72) translateY(-16px);filter:blur(8px);pointer-events:none;
  transition:transform .16s ease-in,opacity .16s ease-in,filter .16s ease-in}
.card.in.pulse .shell{animation:hudPulseGlow 550ms ease-out}
@keyframes hudPulseGlow{
  0%{box-shadow:0 0 0 0 rgba(10,102,255,.0),0 1.6em 3.6em -.8em rgba(58,108,195,.34)}
  35%{box-shadow:0 0 0 .35em rgba(10,102,255,.45),0 0 2.2em .4em rgba(10,102,255,.5)}
  100%{box-shadow:0 0 0 0 rgba(10,102,255,0),0 1.6em 3.6em -.8em rgba(58,108,195,.34)}}
.ptr{position:absolute;left:calc(var(--pointer-x,50%) - .85em);top:-.62em;width:1.7em;height:.75em;z-index:3;
  fill:rgba(222,234,253,.96);filter:drop-shadow(0 -2px 3px rgba(90,130,200,.18));
  transition:left calc(520ms / var(--sx-speed,1)) var(--spring),opacity .25s ease,transform .25s ease}
.card.above .ptr{top:auto;bottom:-.62em;transform:rotate(180deg)}
.card.detached .ptr{opacity:0;transform:scale(.2)}
.shell{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;position:relative;border-radius:1.5em;padding:.45em;
  background:linear-gradient(145deg,rgba(225,237,255,calc(var(--sx-alpha,.78) + .12)) 0%,rgba(208,225,252,calc(var(--sx-alpha,.78) + .06)) 40%,
    rgba(224,236,255,calc(var(--sx-alpha,.78) + .1)) 72%,rgba(238,245,255,calc(var(--sx-alpha,.78) + .16)) 100%);
  -webkit-backdrop-filter:blur(var(--sx-blur,28px)) saturate(200%);backdrop-filter:blur(var(--sx-blur,28px)) saturate(200%);
  box-shadow:0 1.6em 3.6em -.8em rgba(58,108,195,.34),0 .5em 1.7em -.25em rgba(72,128,220,.22),
    inset 0 2px 3px rgba(255,255,255,.98),inset 0 -2px 5px rgba(155,190,245,.55),inset 0 0 0 2px rgba(255,255,255,.86)}
.card.min .well{display:none}
.card.min .shell{padding-bottom:.3em}
.topbar{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:.6em;padding:.05em .25em .45em;cursor:grab;touch-action:none}
.topbar:active{cursor:grabbing}
.tabs{display:flex;gap:.5em}
.tab{position:relative;display:inline-flex;align-items:center;gap:.5em;height:2.35em;padding:0 1.15em 0 1em;border-radius:999px;
  border:1px solid rgba(255,255,255,.58);background:linear-gradient(180deg,rgba(232,241,255,.52),rgba(215,229,250,.42));
  font-size:.92em;font-weight:500;color:#1f2d3d;box-shadow:inset 0 1px 1.5px rgba(255,255,255,.78),0 3px 9px rgba(85,125,190,.08);
  transition:transform .18s ease,background .2s ease}
.tab svg{width:1.15em;height:1.15em}
.tab:hover{transform:translateY(-1px);background:rgba(242,248,255,.72)}
.tab.on{color:#0b5cff;font-weight:600;border-color:rgba(255,255,255,.95);
  background:linear-gradient(180deg,rgba(255,255,255,.97),rgba(232,242,255,.9));
  box-shadow:0 .5em 1.2em -.25em rgba(55,115,215,.22),inset 0 1.5px 2px #fff,inset 0 0 0 1.5px rgba(255,255,255,.95)}
.tab.on::after{content:"";position:absolute;bottom:-1px;left:1.2em;right:1.2em;height:3px;border-radius:3px;background:#0b5cff;box-shadow:0 2px 8px rgba(11,92,255,.65)}
.wctl{display:flex;gap:.45em}
.wbtn{width:2em;height:2em;border-radius:50%;display:inline-grid;place-items:center;
  background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.96),rgba(232,241,255,.85) 62%,rgba(212,227,249,.9));
  box-shadow:0 .35em .8em -.2em rgba(70,112,180,.2),inset 0 1.5px 2px rgba(255,255,255,.98),inset 0 0 0 1.4px rgba(255,255,255,.9);
  transition:transform .16s ease}
.wbtn:hover{transform:scale(1.07)}
.wbtn svg{width:.95em;height:.95em}
.well{flex:1 1 auto;min-height:0;position:relative;border-radius:1.25em;padding:.75em .8em;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;
  scrollbar-width:thin;scrollbar-color:rgba(140,175,225,.5) transparent;
  background:linear-gradient(155deg,rgba(247,250,255,.84),rgba(234,242,255,.74) 48%,rgba(244,249,255,.86));
  border:1.6px solid rgba(255,255,255,.92);
  box-shadow:inset 0 2px 4px rgba(255,255,255,.98),inset 0 -2px 6px rgba(185,210,250,.42);
  transition:height calc(280ms / var(--sx-speed,1)) var(--spring)}
.well::-webkit-scrollbar{width:5px}
.well::-webkit-scrollbar-track{background:transparent}
.well::-webkit-scrollbar-thumb{background:rgba(120,165,225,.4);border-radius:99px}
.well::-webkit-scrollbar-thumb:hover{background:rgba(10,102,255,.6)}
.caustic{position:absolute;pointer-events:none}
.caustic.c1{top:-3em;right:-2em;width:14em;height:22em;transform:rotate(-18deg);filter:blur(8px);
  background:linear-gradient(135deg,rgba(255,255,255,0) 18%,rgba(255,255,255,.68) 46%,rgba(202,224,255,.42) 58%,rgba(255,255,255,0) 80%)}
.caustic.c2{top:5em;right:1.4em;width:10em;height:18em;transform:rotate(24deg);filter:blur(12px);
  background:radial-gradient(ellipse at center,rgba(255,255,255,.65),rgba(220,235,255,.25) 55%,rgba(255,255,255,0) 78%)}
.wc{position:relative;z-index:2;transition:opacity calc(130ms / var(--sx-speed,1)) ease,transform calc(130ms / var(--sx-speed,1)) ease}
.wc.fade{opacity:.25;transform:translateY(5px)}

/* breadcrumb */
.crumb{display:flex;flex-wrap:wrap;gap:.45em;margin-bottom:.7em}
.chip{display:inline-flex;align-items:center;height:1.9em;padding:0 .9em;border-radius:999px;font-size:.78em;font-weight:600;color:#0b4ed0;
  background:rgba(206,224,252,.85);box-shadow:inset 0 1px 1px rgba(255,255,255,.8);transition:transform .15s}
.chip:hover{transform:translateY(-1px)}
.chip.pin{color:#7a4a00;background:rgba(253,230,190,.9)}

/* headword row */
.hrow{display:flex;align-items:center;justify-content:space-between;gap:.7em;flex-wrap:wrap}
.hl{display:flex;align-items:center;gap:.55em;min-width:0}
.hw{font-family:'Newsreader',Georgia,'Times New Roman',serif;font-size:2.3em;font-weight:700;line-height:1;color:#091526;letter-spacing:-.02em;
  max-width:10em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hw.dev{font-family:'Noto Sans Devanagari','Nirmala UI','Mangal',sans-serif;font-size:2em}
.srcq{font-size:1.02em;font-weight:500;color:#1b2e46;line-height:1.35;max-height:4.2em;overflow:auto;flex:1;min-width:10em}
.orb2{position:relative;display:inline-grid;place-items:center;border-radius:50%;flex:none;transition:transform .18s var(--spring)}
.orb2:hover{transform:scale(1.07)}.orb2:active{transform:scale(.96)}
.orb2::before{content:"";position:absolute;inset:3px;border-radius:50%;border-top:2px solid rgba(255,255,255,.96);border-left:1.6px solid rgba(255,255,255,.85);
  border-right:1px solid transparent;border-bottom:1px solid transparent;transform:rotate(-12deg);pointer-events:none}
.orb2 svg{width:50%;height:50%}
.o-main{width:2.3em;height:2.3em;background:radial-gradient(circle at 30% 28%,#fff,#e3edff 54%,#c8dcff 88%,#dceaff);
  box-shadow:0 .45em .95em -.2em rgba(35,95,225,.28),inset 0 0 0 1.6px rgba(255,255,255,.96)}
.o-star{width:2.15em;height:2.15em;background:radial-gradient(circle at 30% 28%,#fff,#ebf2ff 60%,#d6e4fa 92%,#e8f1ff);
  box-shadow:0 .35em .8em -.2em rgba(75,115,180,.22),inset 0 0 0 1.5px rgba(255,255,255,.95)}
.o-star.on svg path{fill:#f59e0b;stroke:#d97706}
.o-sm{width:2.05em;height:2.05em;background:radial-gradient(circle at 30% 28%,#fff,#e4eeff 58%,#cce0ff 92%,#dfecff);
  box-shadow:0 .35em .8em -.2em rgba(30,102,240,.24),inset 0 0 0 1.5px rgba(255,255,255,.96)}
.speaking{animation:spk .45s ease-in-out infinite}
@keyframes spk{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
.lang{position:relative;display:inline-flex;align-items:center;gap:.5em;height:2.15em;padding:0 .8em 0 .55em;border-radius:999px;font-size:.86em;font-weight:500;color:#152232;
  border:1.5px solid rgba(255,255,255,.92);background:linear-gradient(180deg,rgba(246,250,255,.92),rgba(227,238,254,.84));
  box-shadow:0 .4em 1em -.25em rgba(70,115,190,.2),inset 0 1.5px 2px rgba(255,255,255,.98)}
.lang .fl{font-size:1.25em;line-height:1}
.lang svg{width:.95em;height:.95em}
.lang.static{padding-right:.9em}
.lmenu{position:absolute;right:0;top:calc(100% + .35em);width:15.5em;max-height:15em;overflow:auto;padding:.4em;border-radius:1em;z-index:8;display:none;
  grid-template-columns:1fr 1fr;gap:.2em;background:rgba(247,250,255,.98);box-shadow:0 1em 2.2em -.6em rgba(40,80,160,.4),inset 0 0 0 1.5px #fff}
.lmenu.show{display:grid}
.lopt{display:flex;align-items:center;gap:.45em;padding:.45em .55em;border-radius:.7em;font-size:.95em;text-align:left;color:#1b2b3f}
.lopt:hover{background:rgba(206,224,252,.7)}
.lopt.on{background:rgba(10,102,255,.12);color:#0b4ed0;font-weight:600}

.phon{display:flex;align-items:center;flex-wrap:wrap;gap:.45em;padding:.45em .1em .65em}
.tr-top{margin-bottom:.55em}
.det-pill{display:inline-flex;align-items:center;height:1.95em;padding:0 .75em;border-radius:999px;font-size:.78em;font-weight:600;color:#2b4770;
  background:rgba(210,226,252,.78);box-shadow:inset 0 1px 1px rgba(255,255,255,.82);white-space:nowrap}
.ph{font-size:1.05em;color:#5b6c82;letter-spacing:.01em}
.pos{display:inline-flex;align-items:center;height:1.65em;padding:0 .9em;border-radius:999px;font-size:.8em;font-weight:500;color:#0e51dc;
  background:rgba(210,226,252,.88);box-shadow:inset 0 1px 1px rgba(255,255,255,.75);transition:background .15s,color .15s}
button.pos:hover{background:rgba(190,213,250,.95)}
.pos.on{background:#0b5cff;color:#fff;box-shadow:0 .25em .7em rgba(11,92,255,.35)}
.rootnote{font-size:.78em;color:#4a5d75}
.rootnote b{color:#0b5cff;font-weight:600;cursor:pointer;text-decoration:underline dotted}


/* Intrinsic container query layout & side resize */
.card.resizing{transition:none!important}
.card.resizing .well,.card.resizing .wc{transition:none!important}
.rz-edge{position:absolute;top:16px;bottom:16px;width:14px;z-index:10;cursor:ew-resize;touch-action:none;user-select:none;-webkit-user-select:none}
.rz-edge-r{right:-7px}
.rz-edge-l{left:-7px}
.rz-edge::after{content:"";position:absolute;top:50%;transform:translateY(-50%);width:3.5px;height:32px;border-radius:99px;background:rgba(10,102,255,.25);opacity:0;transition:opacity .18s,background .18s,transform .18s}
.rz-edge-r::after{right:5px}
.rz-edge-l::after{left:5px}
.card:hover .rz-edge::after{opacity:.4}
.rz-edge:hover::after,.rz-edge.resizing::after{opacity:1;background:#0a66ff;transform:translateY(-50%) scaleX(1.3);box-shadow:0 0 8px rgba(10,102,255,.6)}
.card-body{display:flex;flex-wrap:wrap;gap:clamp(.75rem,2.2cqw,1.25rem);align-items:stretch}
.card-main{flex:1 1 18rem;min-width:0}
.card-side{flex:1 1 13rem;min-width:0;display:flex;flex-direction:column}
.card-side .sub1{flex:1;margin-bottom:0}
.card-heading{font-size:clamp(1.35rem,3.8cqw + .4rem,2.25rem)!important;line-height:1.15;margin:0 0 .3em}
.card-paragraph{font-size:clamp(.86rem,1.8cqw + .32rem,1.1rem);line-height:1.55;margin:0}

/* sub-cards */
.sub1,.sec{position:relative;border-radius:1em;margin-bottom:.5em;border:1.5px solid rgba(255,255,255,.92);
  background:linear-gradient(135deg,rgba(244,248,255,.82),rgba(229,239,254,.7));
  box-shadow:0 .45em 1.1em -.4em rgba(70,115,185,.16),inset 0 1.5px 2px rgba(255,255,255,.95)}
.sub1{display:flex;align-items:flex-start;justify-content:space-between;gap:.6em;padding:.7em .8em .7em 1.05em;overflow:hidden}
.tr-sub1{margin-bottom:0}
.sub1::before,.exbox::before{content:"";position:absolute;left:0;top:0;bottom:0;width:.34em;
  background:linear-gradient(180deg,rgba(110,175,255,.65),rgba(56,138,255,.92) 50%,rgba(110,175,255,.65));box-shadow:2px 0 10px rgba(56,138,255,.35)}
.s1l{display:flex;gap:.7em;min-width:0;flex:1}
.s1b{min-width:0;flex:1}
.badge{flex:none;width:1.75em;height:1.75em;border-radius:50%;display:grid;place-items:center;font-size:.9em;font-weight:600;color:#13253a;
  background:rgba(206,224,250,.88);box-shadow:inset 0 1px 1.5px rgba(255,255,255,.8);margin-top:.1em}
.lbl1{font-size:.82em;font-weight:500;color:#55677e;margin-bottom:.25em}
.native{font-family:'Noto Sans Devanagari','Nirmala UI','Mangal','Noto Sans',sans-serif;font-size:1.7em;font-weight:700;line-height:1.15;color:#0c234a;letter-spacing:-.01em;word-break:break-word}
.native.long{font-size:1.15em;font-weight:600;line-height:1.35}
.roman{display:inline-block;margin-top:.3em;padding:.12em .7em;border-radius:999px;font-size:.8em;font-weight:500;color:#2f56c8;background:rgba(214,228,252,.8);font-style:italic}
.gloss{font-family:'Noto Sans Devanagari','Nirmala UI','Mangal','Noto Sans',sans-serif;font-size:.95em;font-weight:600;color:#596b82;margin-top:.4em;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sec{padding:.65em .8em .7em}
.sec:last-child{margin-bottom:0}
.sh{display:flex;align-items:center;gap:.55em;margin-bottom:.5em}
.sh svg{width:1.05em;height:1.05em}
.st{font-size:.92em;font-weight:600;color:#101e30;letter-spacing:-.01em}
.mean{padding-left:1.6em;font-size:.86em;line-height:1.5;color:#26384d}
.mean p+p{margin-top:.25em}
.exbox{position:relative;border-radius:.9em;padding:.7em .9em .75em 1.1em;overflow:hidden;
  background:linear-gradient(135deg,rgba(235,243,255,.78),rgba(222,235,253,.68));border:1.2px solid rgba(255,255,255,.85)}
.exen{font-size:.88em;font-style:italic;color:#1e3046;line-height:1.4}
.exen strong{font-style:normal;font-weight:600;color:#0b5cff}
.exnt{margin-top:.3em;font-family:'Noto Sans Devanagari','Nirmala UI','Mangal','Noto Sans',sans-serif;font-size:.88em;font-weight:500;color:#53667e;line-height:1.45}
.syn{display:flex;flex-wrap:wrap;gap:.45em}
.pill2{height:1.95em;padding:0 1.05em;border-radius:999px;font-size:.82em;font-weight:500;color:#142336;
  border:1.2px solid rgba(255,255,255,.78);background:linear-gradient(180deg,rgba(217,230,250,.76),rgba(206,222,247,.68));
  box-shadow:0 3px 8px rgba(80,120,185,.08),inset 0 1px 1.5px rgba(255,255,255,.85);transition:background .16s,transform .16s}
.pill2:hover{background:rgba(232,241,255,.95);transform:translateY(-1px)}

.skel{height:1em;border-radius:.5em;margin:.55em 0;background:linear-gradient(90deg,rgba(214,228,250,.6),rgba(240,246,255,.95),rgba(214,228,250,.6));background-size:200% 100%;animation:sk 1.1s linear infinite}
@keyframes sk{to{background-position:-200% 0}}
.err{padding:.4em .2em;font-size:.88em;color:#42566e;line-height:1.5}

.lw{position:relative}
.rad.below .gv{transform:scaleY(-1)}
.skel:nth-child(2){width:72%}.skel:nth-child(3){width:90%}.skel:nth-child(4){width:55%}
/* quick settings popover */
.qs{position:absolute;top:3.6em;right:.7em;width:15.5em;padding:.9em;border-radius:1.1em;z-index:9;display:none;
  background:rgba(247,250,255,.98);box-shadow:0 1.2em 2.6em -.7em rgba(40,80,160,.45),inset 0 0 0 1.5px #fff}
.qs.show{display:block}
.qs h4{font-size:.8em;font-weight:600;color:#42566e;margin:.1em 0 .45em}
.qs .row{margin-bottom:.8em}
.qs input[type=range]{width:100%;accent-color:#0b5cff}
.seg{display:flex;gap:.3em}
.seg button{flex:1;height:2em;border-radius:.7em;font-size:.76em;font-weight:500;color:#1f2d3d;background:rgba(214,228,250,.65);transition:background .15s}
.seg button.on{background:#0b5cff;color:#fff}
.qs label{display:flex;align-items:center;gap:.5em;font-size:.82em;color:#1f2d3d}
.qs .studio{width:100%;height:2.3em;border-radius:.8em;font-size:.82em;font-weight:600;color:#fff;background:linear-gradient(180deg,#3d86ff,#0b5cff);box-shadow:0 .35em .9em -.2em rgba(11,92,255,.5)}

/* toast */
.toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(20px);padding:9px 18px;border-radius:999px;pointer-events:none;
  font-size:13.5px;font-weight:500;color:#fff;background:rgba(15,28,46,.82);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
  box-shadow:0 8px 24px rgba(10,20,40,.3);opacity:0;transition:opacity .25s ease,transform .25s ease;z-index:5}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
@media (prefers-reduced-motion:reduce){.tb *,.rad *,.card,.card *{animation-duration:.01ms!important}}
`;
})(globalThis);