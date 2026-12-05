// Node checks for the pure game engines: node tests/engines.test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..', 'src', 'js');
const ctx = { console, Math, Date, Intl, JSON, Array, Object, String, Number, setTimeout, clearTimeout };
ctx.globalThis = ctx;
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['core.js', 'games/sudoku.js', 'games/wordsearch.js', 'games/crossword.js', 'games/checkers.js', 'games/chess.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const S = ctx.S;
S.state = S.defaultState();
let failures = 0;
const check = (name, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); if (!ok) failures++; };

// --- chess perft (standard reference counts) ---
const E = S.chessEngine;
let t0 = Date.now();
check('chess perft start d1 = 20', E.perft(E.init(), 1) === 20);
check('chess perft start d2 = 400', E.perft(E.init(), 2) === 400);
check('chess perft start d3 = 8902', E.perft(E.init(), 3) === 8902);
const p4 = E.perft(E.init(), 4);
check('chess perft start d4 = 197281', p4 === 197281, `(${p4}, ${Date.now() - t0} ms)`);
// "Kiwipete": castling, en passant, promotions, pins
const kiwi = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
check('kiwipete d1 = 48', E.perft(E.fromFen(kiwi), 1) === 48);
check('kiwipete d2 = 2039', E.perft(E.fromFen(kiwi), 2) === 2039);
const k3 = E.perft(E.fromFen(kiwi), 3);
check('kiwipete d3 = 97862', k3 === 97862, `(${k3})`);
// position 3 (en passant / pins along ranks)
const pos3 = '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1';
check('pos3 d4 = 43238', E.perft(E.fromFen(pos3), 4) === 43238);
// position 4 (promotions, castling through check)
const pos4 = 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1';
check('pos4 d3 = 9467', E.perft(E.fromFen(pos4), 3) === 9467);
// AI finds mate in one: white Qh7#? use a simple back-rank mate
const mate1 = E.fromFen('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');
const m = E.bestMove(mate1, 2, 0);
const after = E.make(mate1, m);
check('chess AI plays mate in one (Ra8#)', E.legal(after).length === 0 && E.inCheck(after), `${m.from}->${m.to}`);
t0 = Date.now(); E.bestMove(E.init(), 3, 0);
check('chess medium move under 3 s', Date.now() - t0 < 3000, `(${Date.now() - t0} ms)`);

// --- sudoku: unique solutions ---
for (const lvl of [1, 2, 3]) {
  let ok = true, givensSum = 0;
  for (let i = 0; i < 100; i++) {
    const g = S.games.sudoku.generate(lvl);
    if (g.countSolutions(g.puzzle) !== 1) ok = false;
    for (let k = 0; k < g.puzzle.length; k++) if (g.puzzle[k] && g.puzzle[k] !== g.sol[k]) ok = false;
    givensSum += g.puzzle.filter(Boolean).length;
  }
  check(`sudoku level ${lvl}: 100 puzzles, each with exactly one solution`, ok, `(avg givens ${(givensSum / 100).toFixed(1)})`);
}

// --- word search: every word sits on its cells ---
for (const lang of ['en', 'de']) for (const lvl of [1, 2, 3]) {
  let ok = true;
  for (let i = 0; i < 50; i++) {
    const g = S.games.wordsearch.generate(lang, lvl);
    if (!g) { ok = false; break; }
    g.words.forEach(w => { if (w.cells.map(c => g.grid[c]).join('') !== w.word) ok = false; });
    if (g.grid.some(ch => !ch)) ok = false;
  }
  check(`word search ${lang} level ${lvl}: words readable in grid`, ok);
}

// --- crossword: letters agree at crossings, no accidental words ---
function cwValid(g) {
  const L = g.letters, words = new Set(g.words.map(w => w.word + '|' + w.r + ',' + w.c + '|' + w.dir));
  // every maximal run of 2+ letters (across and down) must be one of the placed words
  for (const dir of ['A', 'D']) {
    for (let a = 0; a < (dir === 'A' ? g.rows : g.cols); a++) {
      let run = '', start = null;
      for (let b = 0; b <= (dir === 'A' ? g.cols : g.rows); b++) {
        const k = dir === 'A' ? a + ',' + b : b + ',' + a;
        if (L[k]) { if (!run) start = dir === 'A' ? [a, b] : [b, a]; run += L[k]; }
        else {
          if (run.length >= 2 && !words.has(run + '|' + start[0] + ',' + start[1] + '|' + dir)) return 'stray run ' + run;
          run = '';
        }
      }
    }
  }
  for (const w of g.words) for (let k = 0; k < w.word.length; k++) {
    const key = (w.r + (w.dir === 'D' ? k : 0)) + ',' + (w.c + (w.dir === 'A' ? k : 0));
    if (L[key] !== w.word[k]) return 'clash in ' + w.word;
  }
  return null;
}
for (const lang of ['en', 'de']) for (const lvl of [1, 2, 3]) {
  let err = null, counts = [];
  for (let i = 0; i < 60 && !err; i++) {
    const g = S.games.crossword.generate(lang, lvl);
    err = cwValid(g);
    counts.push(g.words.length);
    if (g.rows > 7 || g.cols > 7) err = 'too big ' + g.rows + 'x' + g.cols;
  }
  const min = Math.min(...counts);
  check(`crossword ${lang} level ${lvl}: valid grids`, !err, err || `(min words ${min}, avg ${(counts.reduce((a, b) => a + b, 0) / counts.length).toFixed(1)})`);
}

// --- checkers: forced capture + multi-jump + crowning ---
const C = S.checkersEngine;
const b0 = C.init();
check('checkers opening has 7 moves', C.moves(b0, 'w').length === 7);
const b1 = new Array(64).fill('.');
b1[5 * 8 + 0] = 'w'; b1[4 * 8 + 1] = 'b'; b1[2 * 8 + 3] = 'b'; b1[7 * 8 + 7] = 'w';
const ms = C.moves(b1, 'w');
check('checkers capture is forced and double jump found', ms.length === 1 && ms[0].caps.length === 2 && ms[0].path.length === 2, JSON.stringify(ms));
const b2 = new Array(64).fill('.'); b2[1 * 8 + 2] = 'w'; b2[7 * 8 + 1] = 'b';
const crowned = C.apply(b2, C.moves(b2, 'w')[0]);
check('checkers man is crowned on the top row', crowned.indexOf('W') >= 0 && crowned.indexOf('W') < 8);
const ai = C.bestMove(C.init(), 'b', 5, 0);
check('checkers AI returns a legal move', !!ai);

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
