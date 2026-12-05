/* ===== art: icons, mascot, game + skill metadata ===== */
(function () {
  var I = function (body, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + body + '</svg>';
  };
  S.icons = {
    back: I('<path d="M15 5l-7 7 7 7"/>'),
    next: I('<path d="M9 5l7 7-7 7"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>', ' stroke-width="3"'),
    sound: I('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'),
    text: I('<path d="M3 18l4.5-12L12 18M4.6 14h5.8"/><path d="M14 18l3-8 3 8M15 15.5h4"/>'),
    flame: I('<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.4 2.5-5.3 3.6-8.4.4 1.7 1.3 2.8 2.5 3.3.1-2.4 1.3-4.6 3.2-6.3.1 3.4 3.7 5.9 3.7 10.1 0 4.2-2.6 7.4-6.5 7.4z" fill="currentColor" stroke="none"/>'),
    snow: I('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>'),
    family: I('<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.4"/><path d="M2.5 19.5c.6-3.4 2.8-5.4 5.5-5.4s4.9 2 5.5 5.4M14 14.6c.9-.6 1.9-.9 3-.9 2.3 0 3.9 1.6 4.5 4.6"/>'),
    gear: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    today: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    games: I('<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>'),
    progress: I('<path d="M4 19.5h16"/><path d="M6.5 16v-4M11 16V8M15.5 16v-6M20 16V5"/>'),
    info: I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/>'),
    alert: I('<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.5M12 17.3v.1"/>'),
    lock: I('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    tag: I('<path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.4 1.4 0 0 1 0 2l-7.1 7.1a1.4 1.4 0 0 1-2 0z"/><circle cx="8.3" cy="8.3" r="1.4"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    gift: I('<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5v8h14v-8M12 8.5v12M12 8.5C10.5 5 7 4.6 7 6.6 7 8.5 12 8.5 12 8.5zM12 8.5c1.5-3.5 5-3.9 5-1.9 0 1.9-5 1.9-5 1.9z"/>'),
    thumb: I('<path d="M7 10.5v10H4v-10zM7 10.5L11 3c1.7 0 2.6 1.2 2.3 2.9L12.7 9.5h5.6a2 2 0 0 1 2 2.4l-1.4 6.6a2.5 2.5 0 0 1-2.4 2H7"/>'),
    undo: I('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
    bulb: I('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    eraser: I('<path d="M8 20h12M5.6 15.6l7.8-7.8 4.2 4.2-6.3 6.3a2.4 2.4 0 0 1-3.4 0L5.6 16.9a.9.9 0 0 1 0-1.3z"/><path d="M13.4 7.8l1.9-1.9a1.5 1.5 0 0 1 2.1 0l2.6 2.6a1.5 1.5 0 0 1 0 2.1L18.1 12.5"/>'),
    help: I('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7M12 17.2v.1"/>'),
    refresh: I('<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.3 4.6L20 15.5M20 20v-4.5h-4.5"/>'),
    mail: I('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>'),
    card: I('<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19M6 15h4"/>'),
    bank: I('<path d="M3 10l9-5.5 9 5.5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3.5 20.5h17"/>'),
    shield: I('<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.4"/>'),
    sliders: I('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
    share: I('<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 13v6.5h14V13"/>'),
    pause: I('<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'),
    hand: I('<path d="M8 12.5V5.8a1.5 1.5 0 0 1 3 0v5.7M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V5.8a1.5 1.5 0 0 1 3 0v7.4c0 4.2-2.6 7.3-6.4 7.3-2.3 0-3.8-1-5.1-2.9l-2.4-3.6a1.5 1.5 0 0 1 2.4-1.8L8 14"/>'),
    crown: I('<path d="M4 17.5L3 7.5l5 4 4-6.5 4 6.5 5-4-1 10z" fill="currentColor" stroke="none"/>'),
    apple: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.2.7-3 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 3-1.4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 2.8v18.4c0 .5.5.8 1 .6l15.6-8.7c.5-.3.5-1 0-1.3L5 3.2c-.5-.3-1 0-1 .5z"/></svg>'
  };

  /* skill icons */
  S.skillIcons = {
    memory: I('<rect x="4" y="6" width="11" height="14" rx="2"/><path d="M8 3.5h10a2 2 0 0 1 2 2V17"/>'),
    words: I('<path d="M4 19l5-14 5 14M5.8 14h6.4"/><path d="M16 9.5h4M18 7.5v12"/>'),
    logic: I('<path d="M9 4.5h3.5a2 2 0 1 1 4 0H19v5a2 2 0 1 0 0 4v5.5h-5.5a2 2 0 1 0-4 0H4.5v-5.5a2 2 0 1 1 0-4V4.5H9"/>'),
    attention: I('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>')
  };
  S.skills = {
    memory: { en: 'Memory', de: 'Gedächtnis' },
    words: { en: 'Words', de: 'Wortschatz' },
    logic: { en: 'Logic', de: 'Logik' },
    attention: { en: 'Attention', de: 'Aufmerksamkeit' }
  };
  S.skillName = function (k) { return S.T(S.skills[k].en, S.skills[k].de); };
  S.skillChip = function (k) {
    return S.h('span.skill.sk-' + k, S.svg(S.skillIcons[k]), S.skillName(k));
  };

  /* game icons */
  var G = {
    pairs: I('<rect x="3" y="5" width="9" height="13" rx="2" transform="rotate(-8 7.5 11.5)"/><rect x="12" y="5" width="9" height="13" rx="2" transform="rotate(8 16.5 11.5)"/>'),
    shopping: I('<path d="M3.5 9h17l-1.7 10a2 2 0 0 1-2 1.6H7.2a2 2 0 0 1-2-1.6z"/><path d="M8.5 9l3-5.5M15.5 9l-3-5.5M9 13.5v3M15 13.5v3M12 13.5v3"/>'),
    sudoku: I('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>'),
    wordsearch: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/><path d="M8 12.5l2.5-5 2.5 5M8.8 11h3.4"/>'),
    crossword: I('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/><rect x="9.2" y="3.5" width="5.6" height="5.7" fill="currentColor"/><rect x="3.5" y="14.8" width="5.7" height="5.7" fill="currentColor"/>'),
    checkers: I('<ellipse cx="12" cy="15.5" rx="8" ry="3.5"/><path d="M4 15.5v-3c0-1.9 3.6-3.5 8-3.5s8 1.6 8 3.5v3"/><ellipse cx="12" cy="9" rx="8" ry="3.5" fill="currentColor" fill-opacity=".18"/>'),
    chess: I('<path d="M7 20.5h10M8 17.5h8l-1-4.5H9zM9 13l-1-5h1.8V5.5h1.5V7h1.4V5.5h1.5V8H16l-1 5"/>'),
    quickspot: I('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>')
  };
  /* habit lever icons */
  S.leverIcons = {
    training: G.sudoku,
    move: I('<circle cx="13.5" cy="4.5" r="2"/><path d="M10 21l2.5-6 2.5 2.5V21M7.5 12.5l2.5-4.5 4 1.5 2.5 3.5M12 8l-1.5 5.5"/>'),
    social: S.icons.family,
    sleep: I('<path d="M19.5 14.8A8 8 0 1 1 9.2 4.5a6.4 6.4 0 0 0 10.3 10.3z"/>'),
    calm: I('<path d="M3 8.5h11a3 3 0 1 0-3-3M3 12.5h15a3 3 0 1 1-3 3M3 16.5h7"/>'),
    new: I('<path d="M12 3l2.3 5.6 6 .5-4.6 3.9 1.4 5.9L12 15.8 6.9 18.9l1.4-5.9L3.7 9.1l6-.5z"/>')
  };
  S.gameMeta = {
    pairs: { skill: 'memory', mins: 2, en: 'Pairs', de: 'Paare', icon: G.pairs },
    shopping: { skill: 'memory', mins: 3, en: 'Shopping list', de: 'Einkaufsliste', icon: G.shopping },
    sudoku: { skill: 'logic', mins: 3, en: 'Sudoku', de: 'Sudoku', icon: G.sudoku },
    wordsearch: { skill: 'attention', mins: 4, en: 'Word search', de: 'Wortsuche', icon: G.wordsearch },
    crossword: { skill: 'words', mins: 5, en: 'Mini crossword', de: 'Mini-Kreuzworträtsel', icon: G.crossword },
    checkers: { skill: 'logic', mins: 15, board: true, en: 'Checkers', de: 'Dame', icon: G.checkers },
    chess: { skill: 'logic', mins: 20, board: true, en: 'Chess', de: 'Schach', icon: G.chess },
    quickspot: { skill: 'attention', mins: 2, en: 'Quick spot', de: 'Schnell finden', icon: G.quickspot }
  };
  S.gameName = function (id) { var m = S.gameMeta[id]; return S.T(m.en, m.de); };
  S.gameIcon = function (id) {
    var m = S.gameMeta[id];
    return S.h('span.gic.sk-' + m.skill, { style: { background: 'var(--' + { memory: 'mem', words: 'wrd', logic: 'lgc', attention: 'att' }[m.skill] + '-t)' } }, S.svg(m.icon));
  };

  /* mascot: the cream cloud with big eyes looking up (the team's character).
     Drawn as SVG so it stays sharp at every size and can float and blink (CSS: .mascot, .m-eye).
     cls: 'sm' | 'lg' | 'plain' (no green glow behind it) */
  var mascotN = 0;
  var CLOUD = [[535, 494, 70], [655, 480, 68], [772, 494, 70], [876, 566, 70], [882, 662, 72], [800, 758, 64],
    [682, 776, 60], [566, 760, 60], [426, 700, 64], [394, 608, 70], [520, 560, 90], [640, 560, 95], [760, 560, 90],
    [520, 680, 90], [640, 690, 95], [760, 680, 92], [470, 640, 80], [820, 620, 85]];
  function cloudShapes(dy) {
    return CLOUD.map(function (b) { return '<circle cx="' + b[0] + '" cy="' + (b[1] + (dy || 0)) + '" r="' + b[2] + '"/>'; }).join('');
  }
  S.mascot = function (cls) {
    var id = 'mg' + (++mascotN), plain = /\bplain\b/.test(cls || '');
    return S.svg(
      '<svg viewBox="260 250 760 760">' +
      '<defs><radialGradient id="' + id + 'g" gradientUnits="userSpaceOnUse" cx="640" cy="630" r="380">' +
      '<stop offset="0" stop-color="#7eac62"/><stop offset=".56" stop-color="#8fba70"/><stop offset=".82" stop-color="#d3e2ab"/><stop offset="1" stop-color="#b7cf97"/></radialGradient>' +
      '<linearGradient id="' + id + 'c" gradientUnits="userSpaceOnUse" x1="0" y1="410" x2="0" y2="840"><stop offset="0" stop-color="#fffbf3"/><stop offset="1" stop-color="#f4ead6"/></linearGradient></defs>' +
      (plain ? '' : '<circle class="m-glow" cx="640" cy="630" r="380" fill="url(#' + id + 'g)"/>') +
      '<g class="m-body"><g transform="translate(640 630) scale(' + (plain ? '1.06' : '.84') + ') translate(-640 -630)">' +
      (plain ? '<g fill="#cbbd9b" stroke="#cbbd9b" stroke-width="18">' + cloudShapes(0) + '</g>'
        : '<g fill="#2f5a2a" opacity=".16">' + cloudShapes(16) + '</g>') +
      '<g fill="url(#' + id + 'c)">' + cloudShapes(0) + '</g>' +
      '<g class="m-eye"><ellipse cx="566" cy="652" rx="40" ry="46" fill="#d8d0b6"/><ellipse cx="580" cy="628" rx="25" ry="20" fill="#1b2a1d" transform="rotate(-20 580 626)"/></g>' +
      '<g class="m-eye"><ellipse cx="716" cy="624" rx="42" ry="47" fill="#d8d0b6"/><ellipse cx="730" cy="599" rx="25" ry="20" fill="#1b2a1d" transform="rotate(-20 730 597)"/></g>' +
      '<path d="M627 664q13 15 26 0" fill="none" stroke="#1b2a1d" stroke-width="8" stroke-linecap="round"/></g></g>' +
      '</svg>', 'mascot' + (cls ? ' ' + cls : ''));
  };
})();
