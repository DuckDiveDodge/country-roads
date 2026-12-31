/*
  Country Roads: reads chords and tabs, and listens to the guitar. No page code in here

  Copyright (C) 2026 DuckDiveDodge
  SPDX-License-Identifier: AGPL-3.0-only
*/

// ============================================================================
// Music parsing and listening. No page code in here
// ============================================================================

const NOTE_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const STANDARD_TUNING = [40, 45, 50, 55, 59, 64];

const pitchClassOf = s => {
  const b = {
    C: 0,
    D: 2,
    E: 4,
    F: 5,
    G: 7,
    A: 9,
    B: 11,
  }[s[0].toUpperCase()];
  return (b + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;
};

const CHORD_PATTERN =
  /^([A-G][#b]?)((?:6\/9|maj|min|dim|aug|sus|add|m|M|[0-9]|[#b+°ø()-])*)(?:\/([A-G][#b]?))?$/;

// shapes run low E to high e, -1 is a string you don't play
const parseFrets = s => [...s].map(c => (c === 'x' ? -1 : +c));

const OPEN_CHORDS = {
  C: 'x32010',
  D: 'xx0232',
  E: '022100',
  F: '133211',
  G: '320003',
  A: 'x02220',
  B: 'x24442',
  Am: 'x02210',
  Bm: 'x24432',
  Dm: 'xx0231',
  Em: '022000',
  Gm: '355333',
  Cm: 'x35543',
  'F#m': '244222',
  C7: 'x32310',
  D7: 'xx0212',
  E7: '020100',
  G7: '320001',
  A7: 'x02020',
  B7: 'x21202',
  Am7: 'x02010',
  Dm7: 'xx0211',
  Em7: '022030',
  Bm7: 'x20202',
  Cmaj7: 'x32000',
  Dmaj7: 'xx0222',
  Fmaj7: 'xx3210',
  Gmaj7: '320002',
  Amaj7: 'x02120',
  Emaj7: '021100',
  Cadd9: 'x32030',
  Gsus4: '330013',
  Dsus2: 'xx0230',
  Dsus4: 'xx0233',
  Asus2: 'x02200',
  Asus4: 'x02230',
  Esus4: '022200',
  Csus2: 'x30013',
  Fsus2: 'xx3013',
  A7sus4: 'x02030',
  'D/F#': '200232',
  'G/B': 'x20033',
  'C/G': '332010',
  'Am/G': '302210',
  'C/B': 'x22010',
  'D/A': 'x00232',
  'C/E': '032010',
  'A/C#': 'x42220',
  Dm7b5: 'xx0111',
  C6: 'x32210',
  G6: '320000',
  E7sus4: '020200',
  Em9: '020002',
  Aadd9: 'x02420',
  Eadd9: '022102',
  Gadd9: '320203',
  Bsus4: 'x24452',
  Fm: '133111',
  F7: '131211',
  Bb: 'x13331',
  Eb: 'x68886',
  Ab: '466544',
  'C#m': 'x46654',
  'G#m': '466444',
  D6: 'xx0202',
  A6: 'x02222',
  E6: '022120',
};

const E_SHAPES = {
  '': '022100',
  m: '022000',
  7: '020100',
  m7: '020000',
  maj7: '021100',
  sus4: '022200',
  5: '022xxx',
};
const A_SHAPES = {
  '': 'x02220',
  m: 'x02210',
  7: 'x02020',
  m7: 'x02010',
  maj7: 'x02120',
  sus2: 'x02200',
  sus4: 'x02230',
  5: 'x022xx',
  dim: 'x0121x',
  6: 'x02222',
  add9: 'x02420',
};

// another way to play the same chord, easiest first
const ALTERNATIVES = {
  Em7: ['020000', '022033'],
  G: ['320033'],
  Cadd9: ['x32033'],
  F: ['xx3211'],
  Bm: ['xx4432'],
  B: ['xx4442'],
  Gm: ['xx5333'],
  Cm: ['xx5543'],
  Bb: ['xx3331'],
  Fm: ['xx3111'],
  'F#m': ['xx4222'],
  D7sus4: ['xx0213'],
};
const pickedShapes = {};

const KNOWN_FINGERS = {
  x32010: '032010',
  xx0232: '000132',
  133211: '134211',
  '022100': '023100',
  320003: '210003',
  x02220: '001230',
  x02210: '002310',
  xx0231: '000231',
  '022000': '023000',
  x32310: '032410',
  xx0212: '000213',
  '020100': '020100',
  320001: '320001',
  x02020: '002030',
  x21202: '021304',
  x02010: '002010',
  xx0211: '000211',
  '022030': '012030',
  x20202: '010203',
  x32000: '032000',
  xx0222: '000123',
  xx3210: '003210',
  320002: '320001',
  x02120: '002130',
  '021100': '031200',
  x32030: '021030',
  330013: '230014',
  xx0230: '000130',
  xx0233: '000134',
  x02200: '001200',
  x02230: '001240',
  '022200': '023400',
  x30013: '030014',
  xx3013: '003014',
  x02030: '001030',
  200232: '200143',
  x20033: '010034',
  332010: '342010',
  302210: '402310',
  x00232: '000132',
  '032010': '032010',
  x42220: '041230',
  '020000': '020000',
  '022033': '012034',
  320033: '210034',
  x32033: '021034',
  xx3211: '003211',
  xx0111: '000111',
};

// f: frets low to high. Returns finger 1 to 4 per string, 0 for none
function fingers(frets) {
  const k = frets.map(v => (v < 0 ? 'x' : v)).join('');

  if (KNOWN_FINGERS[k]) return [...KNOWN_FINGERS[k]].map(Number);

  const pressed = frets
    .map((v, s) => [v, s])
    .filter(x => x[0] > 0)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const result = Array(6).fill(0);

  if (frets.filter(v => v >= 0).length < 2 || !pressed.length) return result;

  const lowestFret = pressed[0][0];
  const low = pressed.filter(x => x[0] === lowestFret);
  const isBarre = !frets.includes(0) && low.length > 1;
  const rest = isBarre ? pressed.filter(x => x[0] > lowestFret) : pressed;

  if (isBarre) {
    low.forEach(x => (result[x[1]] = 1));
  }

  if (rest.length > (isBarre ? 3 : 4)) {
    const g = [...new Set(rest.map(x => x[0]))];
    if (g.length <= (isBarre ? 3 : 4)) {
      rest.forEach(
        x =>
          (result[x[1]] = Math.min(
            4,
            Math.max(g.indexOf(x[0]) + (isBarre ? 2 : 1), x[0] - lowestFret + 1)
          ))
      );
    }

    return result;
  }

  // reach for the finger that sits over that fret, unless there wouldn't be enough left
  let n = isBarre ? 1 : 0;

  rest.forEach((x, i) => {
    n = Math.max(n + 1, Math.min(x[0] - lowestFret + 1, 5 - (rest.length - i)));
    result[x[1]] = n;
  });
  return result;
}

// shapes that slide up the neck; the lowest one that fits is used
const MOVABLE_SHAPES = {
  aug: ['x3211x', 'xx3221'],
  dim: ['x3454x', 'xx3101'],
  dim7: ['x3424x', 'xx3434'],
  m7b5: ['x3434x', '2x221x', 'xx0111'],
  '7sus4': ['x02030', '020200'],
  mmaj7: ['x02110', '021000'],
  m6: ['x02212', '1x011x'],
  9: ['x32333', '131213'],
  m9: ['x31333', '131113'],
  maj9: ['x3243x', '132213'],
  '6/9': ['x32233', '211122'],
  madd9: ['x02410', '024000'],
  add9: ['x02420', 'xx3213'],
  sus2: ['x02200', 'xx3013'],
  11: ['x33333', '131313'],
  m11: ['x33343', '111111'],
  13: ['x35355', '1x123x'],
  '7#9': ['x3234x', '131214'],
  '7b9': ['x3232x', '131212'],
  '7#5': ['x3x354', '1x122x'],
  '7b5': ['x3435x', '1x120x'],
};

Object.assign(OPEN_CHORDS, {
  'F/G': '3x3211',
  Eaug: '032110',
  Gaug: '321003',
  Daug: 'xx0332',
  Aaug: 'x03221',
  Edim7: '012020',
  Adim7: 'x01212',
  Em6: '022020',
  A9: 'x02423',
  Esus2: '024400',
  Gsus2: '300233',
});

const SAME_CHORD = {
  maj: '',
  M: '',
  min: 'm',
  mi: 'm',
  '-': 'm',
  '+': 'aug',
  '#5': 'aug',
  '°': 'dim',
  o: 'dim',
  ø: 'm7b5',
  ø7: 'm7b5',
  '°7': 'dim7',
  o7: 'dim7',
  M7: 'maj7',
  maj6: '6',
  sus: 'sus4',
  2: 'sus2',
  4: 'sus4',
  add2: 'add9',
  69: '6/9',
  '6add9': '6/9',
  mM7: 'mmaj7',
  'm#7': 'mmaj7',
  mM9: 'mmaj7',
  mmaj9: 'mmaj7',
  'm7-5': 'm7b5',
  'm7+5': 'm7',
  '7sus': '7sus4',
  '9sus4': '11',
  '9sus': '11',
  '7+': '7#5',
  '7aug': '7#5',
  aug7: '7#5',
  '7+5': '7#5',
  '7-5': '7b5',
  '7+9': '7#9',
  '7-9': '7b9',
  M9: 'maj9',
};

// LOSS: chord names shown with a simpler shape
const simplifiedChords = new Set();
const OPEN_PITCH_CLASSES = [4, 9, 2, 7, 11, 4];

const fretReach = f => {
  const h = f.filter(v => v > 0);
  return h.length ? Math.max(...h) - Math.min(...h) : 0;
};

function chordForms(r, quality) {
  const root = ROOT_NAMES[r];
  const found = [];

  if (OPEN_CHORDS[root + quality]) {
    found.push(parseFrets(OPEN_CHORDS[root + quality]));
  }

  const add = (k, base) => {
    const f = parseFrets(k);
    const d = (((r - base) % 12) + 12) % 12;
    for (const u of [d - 12, d]) {
      if (f.every(v => v < 0 || v + u >= 0)) {
        found.push(f.map(v => (v < 0 ? -1 : v + u)));
        break;
      }
    }
  };

  if (MOVABLE_SHAPES[quality]) {
    const l = [];

    for (const k of MOVABLE_SHAPES[quality]) {
      const f = parseFrets(k);
      const i = f.findIndex(v => v >= 0);
      l.push([k, (OPEN_PITCH_CLASSES[i] + f[i]) % 12]);
    }

    const n = found.length;

    l.forEach(x => add(...x));
    const t = found.splice(n).sort((a, b) => Math.max(...a) - Math.max(...b));

    found.push(...t);
  } else {
    if (quality in E_SHAPES) {
      add(E_SHAPES[quality], 4);
    }

    if (quality in A_SHAPES) {
      add(A_SHAPES[quality], 9);
    }

    const n = OPEN_CHORDS[root + quality] ? 1 : 0;
    const t = found.splice(n);
    const low = f => f.find(v => v >= 0);

    t.sort((a, b) => low(a) - low(b));
    found.push(...t);
  }

  return found;
}

const ROOT_NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

Object.assign(OPEN_CHORDS, {
  Abm: OPEN_CHORDS['G#m'],
});

// put another note in the bass: C/Bb
function withBassNote(l, b) {
  let best = null;
  let sc = 99;
  const notes = f =>
    new Set(f.map((v, s) => (v < 0 ? -1 : (OPEN_PITCH_CLASSES[s] + v) % 12)).filter(v => v >= 0));

  for (const f of l) {
    const want = notes(f);
    for (let s = 0; s < 3; s++) {
      const v = (((b - OPEN_PITCH_CLASSES[s]) % 12) + 12) % 12;
      for (const w of [v, v + 12]) {
        const g = f.map((x, i) => (i < s ? -1 : i === s ? w : x));
        const h = g.filter(x => x > 0);
        const have = notes(g);
        const lo = Math.min(...h);
        const n = g.includes(0) ? h.length : h.filter(x => x > lo).length + 1;

        if (
          g.filter(x => x >= 0).length < 4 ||
          g.slice(s).some((x, i, a) => x < 0 && i && a.slice(i).some(y => y >= 0) && i > 1) ||
          n > 4 ||
          fretReach(g) > 3 ||
          [...want].some(x => !have.has(x))
        )
          continue;

        const c = Math.max(...h) + fretReach(g) + s * 0.1 + l.indexOf(f) * 0.5;

        if (c < sc) {
          sc = c;
          best = g;
        }
      }
    }
  }

  return best;
}

function chordShape(name) {
  if (pickedShapes[name]) return parseFrets(pickedShapes[name]);

  if (OPEN_CHORDS[name]) return parseFrets(OPEN_CHORDS[name]);

  const match = CHORD_PATTERN.exec(name);

  if (!match) return null;

  let quality = match[2]
    .replace(/[()]/g, '')
    .replace(/^min/, 'm')
    .replace(/^mi(?=\d|$)/, 'm')
    .replace(/^-(?=\d|$)/, 'm');

  if (Object.hasOwn(SAME_CHORD, quality)) {
    quality = SAME_CHORD[quality];
  }

  const r = pitchClassOf(match[1]);
  const known = quality in E_SHAPES || quality in A_SHAPES || quality in MOVABLE_SHAPES;

  if (!known) {
    simplifiedChords.add(name);
    quality = /sus/.test(quality)
      ? /7|9|13/.test(quality)
        ? '7sus4'
        : 'sus4'
      : /^dim|^°/.test(quality)
        ? 'dim'
        : /#5|\+|aug/.test(quality)
          ? /^m(?!aj)/.test(quality)
            ? '5'
            : 'aug'
          : /b5|-5/.test(quality)
            ? /^m(?!aj)/.test(quality)
              ? 'dim'
              : '5'
            : /^maj/.test(quality)
              ? 'maj7'
              : /^mm/.test(quality)
                ? 'mmaj7'
                : /^m/.test(quality)
                  ? /7|9|11|13/.test(quality)
                    ? 'm7'
                    : 'm'
                  : /^(7|9|11|13)/.test(quality)
                    ? '7'
                    : '';
  }

  const options = chordForms(r, quality);

  if (!match[3]) return options[0];

  const b = pitchClassOf(match[3]);
  const k = options[0].findIndex(v => v >= 0);

  if ((OPEN_PITCH_CLASSES[k] + options[0][k]) % 12 === b) return options[0];

  const g = withBassNote(options, b);

  if (!g) {
    simplifiedChords.add(name);
  }

  return g || options[0];
}

const sectionName = l => {
  const b = /^\s*\[([^\]]{2,40})\]\s*(?:\(?x\s?\d+\)?)?\s*$/.exec(l);
  const n = b
    ? b[1].trim()
    : (/^\s*((?:(?:pre|post)[- ]?)?(?:intro|verses?|chorus(?:es)?|bridge|outro|hook|solo|interlude|instrumental|refrain|break|ending)(?:\s*\d+)?)\s*:?\s*$/i.exec(
        l
      ) || [])[1];
  return n && !CHORD_PATTERN.test(n) ? n[0].toUpperCase() + n.slice(1).toLowerCase() : null;
};

const isTab = l => {
  const b = l.replace(/^\s*[A-Ga-g][#b]?\s*(?=[|:\-])/, '');
  return (
    (b.match(/-/g) || []).length >= 4 &&
    /^[-0-9hpbrsxtvwlHPBRSXTVW½\/\\~|():.^*=<>{}\[\]\s]*$/.test(
      b.replace(/\|\s*\(?x?\s*\d+\s*x?\)?\s*$/i, '|').replace(/full/gi, '')
    )
  );
};

// "(G)" is a chord too, for one that's still ringing. Same width, so everything stays lined up
const openBrackets = l =>
  l.replace(/\(([A-G][^()\s]*)\)/g, (all, c) => (CHORD_PATTERN.test(c) ? ` ${c} ` : all));

function chordTokens(l) {
  const tokens = openBrackets(l).trim().replace(/[|]/g, ' | ').split(/\s+/).filter(Boolean);
  return tokens.length &&
    tokens.some(x => CHORD_PATTERN.test(x)) &&
    tokens.every(x => CHORD_PATTERN.test(x) || /^(\||%|N\.?C\.?|\(?x\d+\)?|\d+x|-|\/|:)$/i.test(x))
    ? tokens
    : null;
}

// ============================================================================
// Tunings and lyrics
// ============================================================================

// A tuning is six MIDI notes, low E string first. null means that string isn't used.
const isStandard = tuning => tuning.every((m, i) => m === STANDARD_TUNING[i]);

// half a step down is Eb Ab Db, not D# G# C#
const noteNamesFor = tuning =>
  !isStandard(tuning) && tuning.some(m => m != null && [3, 10].includes(m % 12))
    ? FLAT_NAMES
    : NOTE_NAMES;

// six letters, low string first, each at the pitch closest to where that string normally sits
const tuningFromLetters = letters =>
  letters.map((x, i) => {
    const s = STANDARD_TUNING[i];
    return s + ((((pitchClassOf(x) - s) % 12) + 18) % 12) - 6;
  });

const NAMED_TUNINGS = [
  [/\bdrop(?:ped)?[- ]?d\b(?![#b])/i, 'D A D G B E'],
  [/\bdrop(?:ped)?[- ]?c(?:#| sharp)|\bdrop(?:ped)?[- ]?db/i, 'C# G# C# F# A# D#'],
  [/\bdrop(?:ped)?[- ]?c\b(?!#)/i, 'C G C F A D'],
  [/\bopen[- ]?g\b/i, 'D G D G B D'],
  [/\bopen[- ]?d\b/i, 'D A D F# A D'],
  [/\bopen[- ]?e\b/i, 'E B E G# B E'],
  [/\b(?:half|1\/2|½|one half|semi)[- ]?(?:a )?(?:step|tone)|\b(?:1|one) (?:fret|semitone)\b|½/i, 'Eb Ab Db Gb Bb Eb'],
  [/\b(?:whole|full|1|one|a)[- ]?(?:step|tone)|\b(?:2|two) (?:frets|semitones|half steps)\b/i, 'D G C F A D'],
  [/\bstandard\b/i, 'E A D G B E'],
];

// "Tuning: Eb Ab Db Gb Bb Eb", "Tune down a half step", or just "Drop D" on a line of its own
function findTuning(text) {
  const lines = text.split('\n').slice(0, 5000);

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].slice(0, 200);
    const says = /^\W*(?:(?:guitars?|all strings|strings|capo[^,;]{0,12}[,;])\s+)?(?:(?:is|are)\s+)?tun(?:ing|ed|e)\b(.*)/i.exec(l);
    const alone =
      /^\W*(?:drop(?:ped)?[- ]?[a-d][#b]?|open[- ]?[a-g]|(?:half|whole|full|1\/2|½)[- ]steps? down|dadgad)(?:\s+tuning)?\W*$/i.test(
        l
      );

    if (!says && !alone) continue;

    // the letters can sit on the line below: "Tuning" and then "E A D G B E"
    const t = says ? (/[a-z]/i.test(says[1]) ? says[1] : says[1] + ' ' + (lines[i + 1] || '')) : l;
    const six =
      /(?:^|[\s:=(])([A-Ga-g][#b]?)((?:[\s,-]*[A-Ga-g][#b]?){5})(?![A-Za-z#])/.exec(t);

    if (six) return tuningFromLetters((six[1] + six[2]).match(/[A-Ga-g][#b]?/g));

    const named = NAMED_TUNINGS.find(([p]) => p.test(t));

    if (named && !/\bup\b/i.test(t)) return tuningFromLetters(named[1].split(' '));
  }

  return null;
}

const tabsToSpaces = l => l.replace(/\t/g, (_, at) => ' '.repeat(8 - (at % 8)));

// Are these words to sing? Not chords, tab, a section name, or a note about the song.
function isLyric(l) {
  if (!l || !/\p{L}/u.test(l) || l.length > 400) return false;
  if (isTab(l) || chordTokens(l) || sectionName(l)) return false;
  if (/^\s*[\[({<].*[\])}>]\s*$|https?:|www\.|\[[A-G][^\]\s]{0,12}\]/.test(l)) return false;
  if (
    /^\W*(capo|tuning|tuned?|key|tempo|bpm|time|strum\w*|artist|title|song|album|author|written|words|music|tabbed|transcribed|difficulty|chords?|note|notes|play|repeat|let ring|palm mute|p\.?m\.?|n\.?c\.?|riff|fill|x\d+|\d+x)\b\W*(:|=|$|\d|by\b|down\b|up\b|pattern|twice|this|x\d)/i.test(
      l
    )
  ) {
    return false;
  }

  // a strum pattern, or a count: "D DU UDU", "1 e & a 2"
  if (/^[\sDUXBdux\-↓↑.,|]+$/.test(l) || (/\d/.test(l) && /^[\s\d&+eanduh.|]+$/i.test(l))) {
    return false;
  }

  // a chord line with one name we don't know
  const words = l.trim().split(/\s+/);
  return (
    words.filter(x => CHORD_PATTERN.test(x) && x !== 'A').length < words.length / 2 ||
    !words.some(x => /^[A-G][#b]?(?:m|\d|sus|add|maj|\/)/.test(x) && CHORD_PATTERN.test(x))
  );
}

const MAX_LYRICS = 5000;

// long lines come in as a few short pieces, spread over the beats they have
function lyricPieces(words, t, beats) {
  const all = words.join(' ').slice(0, 400);
  const n = Math.max(1, Math.min(Math.floor(beats + 0.01), Math.ceil(all.length / 26)));
  const pieces = Array.from({ length: n }, () => []);
  let at = 0;

  for (const w of words) {
    pieces[Math.min(n - 1, Math.floor(((at + w.length / 2) / (all.length + 1)) * n))].push(w);
    at += w.length + 1;
  }

  return pieces
    .map((p, k) => ({ t: t + (beats * k) / n, x: p.join(' ').slice(0, 80) }))
    .filter(p => p.x);
}

// Words go with the chord written over them. A chord in the middle of a word takes the whole word.
function lyricsUnderChords(line, chords) {
  const out = chords.map(() => []);

  for (const m of line.matchAll(/\S+/g)) {
    const end = m.index + m[0].length;
    let k = chords.findIndex(c => c.col >= m.index && c.col < end);

    if (k < 0) {
      k = Math.max(0, chords.findLastIndex(c => c.col <= m.index));
    }

    out[k].push(m[0]);
  }

  return out;
}

// ============================================================================
// Time signatures and strum patterns
// ============================================================================

// A rhythm is kept with each song as one short piece of text, "time:spots:pattern":
//   6/8:12:D-DUDUD-DUDU   6/8 time, twelve places to strum in each bar, and what to do at each one
//   3/4:6:0               3/4 time, one strum per chord
// A pattern can run over several bars. Plain 4/4 with eight spots is stored as just the pattern, or 0.
//   D down, U up, B bass note, X muted strum, - nothing
const PLAIN_RHYTHM = { time: '4/4', spots: 8, pattern: '' };

// How many times you tap your foot in a bar, and how that beat can be split.
// 6/8, 9/8 and 12/8 are felt in groups of three, so 6/8 has two beats, not six.
function meterOf(time) {
  const [top, bottom] = time.split('/').map(Number);
  const small = bottom >= 8;
  const threes = small && top % 3 === 0;
  const beats = threes ? top / 3 : top;
  const names = small
    ? threes
      ? [
          [3, bottom === 8 ? 'Eighth notes' : '16th notes'],
          [6, 'Twice as fast'],
        ]
      : [
          [1, 'On each count'],
          [2, 'Twice as fast'],
          [3, 'Triplets'],
        ]
    : bottom === 2
      ? [
          [2, 'Quarter notes'],
          [4, 'Eighth notes'],
          [8, '16th notes'],
        ]
      : [
          [2, 'Eighth notes'],
          [3, 'Triplets'],
          [4, '16th notes'],
          [6, 'Fast triplets'],
        ];

  if (bottom === 8 && threes) {
    names[1][1] = '16th notes';
  }

  return {
    beats,
    threes,
    splits: names.map(([each, name]) => ({ spots: beats * each, name })),
    quarters: ((threes ? 3 : 1) * 4) / bottom, // how long one beat is, in quarter notes
  };
}

const isTime = time => {
  const m = /^(\d{1,2})\/(2|4|8|16)$/.exec(time);
  return !!m && +m[1] >= 1 && +m[1] <= 16;
};

function readRhythm(text) {
  if (/^[DUBX-]{8}$/.test(text)) return { ...PLAIN_RHYTHM, pattern: text };

  const m = /^(\d{1,2}\/\d{1,2}):(\d{1,3}):(0|[DUBX-]{1,600})$/.exec(text);

  if (!m || !isTime(m[1])) return { ...PLAIN_RHYTHM };

  const spots = +m[2];
  const pattern = m[3] === '0' ? '' : m[3];

  if (!meterOf(m[1]).splits.some(x => x.spots === spots) || pattern.length % spots) {
    return { ...PLAIN_RHYTHM, time: m[1], spots: meterOf(m[1]).splits[0].spots };
  }

  return { time: m[1], spots, pattern };
}

function writeRhythm({ time, spots, pattern }) {
  if (pattern && !/[DUB]/.test(pattern)) {
    pattern = 'D' + pattern.slice(1);
  }

  if (time === '4/4' && !pattern) return '0';
  if (time === '4/4' && spots === 8 && pattern.length === 8) return pattern;
  return `${time}:${spots}:${pattern || 0}`;
}

// A time signature written on the sheet, such as "6/8 sway" or "Time: 3/4". 6/8, 9/8 and 12/8 never mean anything else,
// but 3/4 or 2/4 could be a plain fraction, so those need a music word close by or a line to themselves.
function findTime(text) {
  const music =
    /time|signature|met(?:er|re)|sway|feel|strum|pattern|count|beat|bpm|tempo|waltz|shuffle|groove|rhythm/i;

  for (const line of text.split('\n')) {
    if (isTab(line)) continue;

    for (const m of line.matchAll(/(?<![\d\/.])(\d{1,2})\s?[\/⁄∕]\s?(2|4|8|16)(?![\d\/]|\s?\/)/g)) {
      const time = `${+m[1]}/${m[2]}`;
      const near = line.slice(Math.max(0, m.index - 40), m.index + 50);

      if (!isTime(time) || +m[1] < 2) continue;
      if (/^(?:6|9|12)\/8$/.test(time) || music.test(near)) return time;
      if (line.replace(/[^\w\/]/g, '').length < 8) return time;
    }

    const word =
      /\b(six|three|four|twelve)[- ](eight|four)\b(?=\s*(?:time|feel|sway|groove|pattern|beat|count))/i.exec(
        line
      );

    if (word) {
      const top = { six: 6, three: 3, four: 4, twelve: 12 }[word[1].toLowerCase()];
      return `${top}/${/eight/i.test(word[2]) ? 8 : 4}`;
    }
  }

  return '';
}

// A strum pattern written on the sheet, like "Strumming: D DU UDU" or "bass, down, down-up". Gives a rhythm, '?' if it
// can't be worked out, or '' if there isn't one. Sheets rarely say which beat a strum lands on, so downs and bass notes
// go on the beat and ups go between beats, which is how a strumming hand moves.
function findStrumPattern(text) {
  const time = findTime(text) || '4/4';
  const meter = meterOf(time);
  const STROKE =
    '(?:down(?:[- ]?strums?)?|up(?:[- ]?strums?)?|bass(?: note)?|root(?: note)?|muted?|chuck|rest|miss|pause|skip|dash|(?:[DUB]|x(?!\\s*\\d))+(?![a-z])|[↓⬇↑⬆]\\uFE0F?|[-–_.·])';
  const GAP = '[\\s,|/>→]*';
  const RUN = new RegExp('^[\\s:=]*(?:(?:is|goes)[\\s:]+)?((?:' + STROKE + GAP + ')+)', 'i');
  const lines = text.replace(/\r/g, '').split('\n');

  const toLetters = q =>
    q
      .replace(/bass(?: note)?|root(?: note)?/gi, 'B')
      .replace(/down(?:[- ]?strums?)?/gi, 'D')
      .replace(/up(?:[- ]?strums?)?/gi, 'U')
      .replace(/muted?|chuck/gi, 'X')
      .replace(/rest|miss|pause|skip|dash/gi, '·')
      .replace(/[↓⬇]\uFE0F?/g, 'D')
      .replace(/[↑⬆]\uFE0F?/g, 'U')
      .toUpperCase();

  const strokes = q => toLetters(q).replace(/[^DUBX]/g, '');

  const fitToBar = (q, at) => {
    const words = /down|up|bass|root/i.test(q);
    const f = toLetters(q);
    const k = strokes(q);
    const sizes = meter.splits.map(x => x.spots);
    const base = sizes[0];
    const rhythm = (spots, pattern) => writeRhythm({ time, spots, pattern });

    if (k.length < 2) return '';

    // lined up with a "1 & 2 & 3 & 4 &" row
    if (at) {
      if (!sizes.includes(at.length)) return '?';
      const o = Array(at.length).fill('-');
      for (let c = 0; c < f.length; c++) {
        if (/[DUBX]/.test(f[c])) {
          const n = at.map((x, i) => [Math.abs(x - c), i]).sort((a, b) => a[0] - b[0])[0];
          o[n[1]] = f[c];
        }
      }

      return o.filter(x => x !== '-').length === k.length ? rhythm(at.length, o.join('')) : '?';
    }

    let g = f.replace(/[\s,|/>→]/g, '').replace(/[–_.·]/g, words ? '·' : '-');

    if (words) {
      g = g.replace(/-/g, '').replace(/·/g, '-');
    }

    if (g.length === base) return rhythm(base, g);

    // twice as long: two bars, or one bar counted twice as fast
    if (!meter.threes && g.length === base * 2) {
      if (g.slice(0, base) === g.slice(base)) return rhythm(base, g.slice(0, base));
      const fast = /16ths?|sixteenth|\b1\s*e\s*(?:&|and|\+)\s*a\b/i.test(text);
      return rhythm(fast && sizes.includes(base * 2) ? base * 2 : base, g);
    }

    if (sizes.includes(g.length)) return rhythm(g.length, g);

    for (const bars of [2, 4]) {
      if (sizes.includes(g.length / bars)) return rhythm(g.length / bars, g);
    }

    // only the strokes are written, with nothing for the gaps
    if (k.length === meter.beats && !k.includes('U')) {
      const each = base / meter.beats;
      return rhythm(base, [...k].map(c => c + '-'.repeat(each - 1)).join(''));
    }

    if (time === '4/4' && k === 'DD') return 'D---D---';
    if (base !== meter.beats * 2) return '?';

    const o = Array(base).fill('-');
    let t = 0;

    for (const c of k) {
      if ((t % 2 === 1) !== (c === 'U')) {
        t++;
      }

      if (t >= base) return '?';
      o[t++] = c;
    }

    return rhythm(base, o.join(''));
  };

  const onlyPattern = line => {
    const l = line.replace(/^[\s*•|>]+|[\s*|]+$/g, '');
    const m = RUN.exec(l);
    return m && /^[\s,.|()]*(?:x\s*\d+|\d+\s*x)?[\s,.|()]*$/i.test(l.slice(m[0].length))
      ? m[1]
      : '';
  };

  // where each count sits in a row such as "1 & 2 & 3 & 4 &", "1 2 3 4 5 6" or "1 e & a 2 e & a"
  const countRow = l => {
    if (!/^[\s|]*1[\s&+ea]*(?:and\s*)?2[\s\d&+eand|]*$/i.test(l || '')) return null;
    const a = [...l.matchAll(/\d+|&|\+|and|e|a/gi)].map(m => m.index);
    return meter.splits.some(x => x.spots === a.length) ? a : null;
  };

  for (let i = 0; i < lines.length; i++) {
    const m =
      /\bstrum(?:s|ming)?\b(?:\s*patterns?)?|\b(?:beginner|easy|simple)(?:\s+pattern)?\s*:|\bpattern\s*:/i.exec(
        lines[i]
      );
    if (m) {
      const rest = lines[i].slice(m.index + m[0].length);
      const r = RUN.exec(rest);
      if (r) {
        const n = strokes(r[1]).length;
        if (n > 2 || (n === 2 && onlyPattern(rest))) return fitToBar(r[1]);
      }

      if (rest.replace(/\([^)]*\)|[\s:.]/g, '').length < 24) {
        for (let k = i + 1; k < Math.min(lines.length, i + 5); k++) {
          const q = onlyPattern(lines[k]);
          if (q && strokes(q).length > 1) {
            const at = /down|up|bass|root/i.test(q)
              ? null
              : countRow(lines[k - 1]) || countRow(lines[k + 1]);
            return fitToBar(at ? lines[k] : q, at);
          }
        }
      }
    } else {
      const q = onlyPattern(lines[i]);
      const at = countRow(lines[i - 1]) || countRow(lines[i + 1]);
      const label = /pattern|sway|beginner/i.test(lines[i - 1] || '');
      if (
        q &&
        !/[a-z]{3}/i.test(q.replace(/[DUBX]+/gi, '')) &&
        (label || !/down|up|bass|root/i.test(q)) &&
        /U|↑|⬆/i.test(q) &&
        /D|↓|⬇/i.test(q) &&
        strokes(q).length > 2
      ) {
        return fitToBar(at ? lines[i] : q, at);
      }
    }
  }

  return '';
}

// ============================================================================
// Playing marks in tabs: hammer-ons, pull-offs, slides, bends and so on
// ============================================================================

// What each symbol usually means. A legend on the sheet can change these.
const USUAL_MARKS = {
  h: 'hammer',
  p: 'pull',
  t: 'tap',
  '/': 'up',
  '\\': 'down',
  s: 'slide',
  sl: 'slide',
  b: 'bend',
  '^': 'bend',
  r: 'release',
  '~': 'vibrato',
  v: 'vibrato',
  w: 'vibrato',
};

// Reads a legend such as "h  Hammer-on" or "s = slide", and adds it to the usual meanings.
function readLegend(text) {
  const marks = { ...USUAL_MARKS };
  const words =
    /(?<![^\s,;|(])(sl|[hpbrstvw~^\/\\=*])\s*(?:[:=|–-]\s*|\s+)(hammer|pull|tap|slide\s*up|slide\s*down|slide|bend|release|vibrato)/gi;

  for (const [, symbol, word] of text.matchAll(words)) {
    marks[symbol.toLowerCase()] = word.toLowerCase().replace(/^slide\s*(up|down)$/, '$1');
  }

  return marks;
}

// Reads what follows a fret number, such as "h7p5" or "b9". Only the first note is picked;
// everything here happens to the string while it is still ringing.
// Returns the marks as [kind, fret] pairs (fret is null when there is none) and where to carry on reading.
function readMarks(line, start, end, fret, marks) {
  const found = [];
  let at = start;
  let now = fret;

  const number = digits => (+digits > 24 || digits.length > 2 ? +digits[0] : +digits);

  for (;;) {
    const rest = line.slice(at, end);
    const m = /^(-{0,2})(sl|[hpbrstvw~^\/\\=*])/i.exec(rest);
    const kind = m && marks[m[2].toLowerCase()];

    if (!kind) break;

    let used = m[0].length;

    if (kind === 'vibrato') {
      if (m[1]) break;
      while (at + used < end && marks[line[at + used].toLowerCase()] === 'vibrato') {
        used++;
      }

      found.push(['vibrato', null]);
      at += used;
      continue;
    }

    const after = rest.slice(used);

    if (kind === 'bend' || kind === 'release') {
      const half = /^\(?(?:1\/2|½)\)?/.exec(after);
      const full = /^\(?full\)?/i.exec(after);
      const to = /^-?\(?(\d+)\)?/.exec(after);
      let target = null;

      if (half) {
        target = now + 1;
      } else if (full) {
        target = now + 2;
      } else if (to) {
        target = number(to[1]);
        // "7b1" means bend by one whole step, not down to fret 1
        if (kind === 'bend' && target < now && target < 4) {
          target = now + target * 2;
        }
      } else if (kind === 'release') {
        target = fret;
      }

      const hit = half || full || to;
      found.push([kind, target]);
      now = target ?? now;
      at += used + (hit ? hit[0].length : 0);
      continue;
    }

    const slide = kind === 'up' || kind === 'down' || kind === 'slide';

    // "5--/7" slides into a freshly picked 7, so the 5 keeps out of it
    if (slide && m[1]) break;

    const to = /^-{0,3}\(?(\d+)\)?/.exec(after);

    if (!to) {
      if (slide) {
        found.push([kind === 'down' ? 'down' : 'up', null]);
        at += used;
      }

      break;
    }

    const target = number(to[1]);

    found.push([slide ? (target < now ? 'down' : 'up') : kind, target]);
    now = target;
    at += used + to[0].length;
  }

  return [found, at];
}

// The other notes a string passes through after the pick, as lists of notes like an event's own.
function laterNotes(event) {
  const later = [];
  const most = Math.max(0, ...(event.marks || []).map(m => m[1].length));

  for (let k = 0; k < most; k++) {
    const notes = event.n.map(([string, fret]) => {
      let now = fret;
      const mine = (event.marks || []).find(m => m[0] === string);

      (mine ? mine[1] : []).slice(0, k + 1).forEach(([kind, to]) => {
        if (to != null) {
          now = to;
        } else if (kind === 'bend') {
          now += 2; // a bend with no number is nearly always a whole step
        }
      });
      return [string, now];
    });

    if (notes.join() !== (later.at(-1) || event.n).join()) {
      later.push(notes);
    }
  }

  return later;
}

// A real song is nowhere near this long. The limits stop a sheet such as "G x32" repeated thousands of times from
// growing into millions of notes and freezing the page.
const MAX_BARS = 3000;
const MAX_EVENTS = 20000;

function parseText(text, options = {}) {
  const marks = readLegend(text);
  let lines = text
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ')
    .split('\n');

  // copied a whole web page? keep what's between the first [Section] and the site's own extras
  const a0 = lines.findIndex(l =>
    /^\s*\[(intro|verse|chorus|pre-?chorus|bridge|instrumental|riff|solo|outro|hook|interlude)/i.test(
      l
    )
  );

  if (a0 > 0) {
    lines = lines.slice(a0);
  }

  const z0 =
    a0 < 0
      ? -1
      : lines.findIndex(
          (l, i) =>
            i > 2 &&
            /^\s*(chords|strumming pattern|last update|please,? rate|rate this|more versions|comments?|\d+ comments|related tabs)\b/i.test(
              l
            )
        );

  if (z0 > 0) {
    lines = lines.slice(0, z0);
  }

  // the tuning and key lines are letters too, but nobody plays them, and a strum pattern can look like chords
  lines = lines.map((l, i) =>
    /^\s*[EeDC][b#]?\s+[AG][b#]?\s+[DCF][b#]?\s+[GFA][b#]?\s+[BA][b#]?\s+[EeD][b#]?\s*$/.test(l) ||
    /^\s*(key|tuning)\s*:?\s*$/i.test(lines[i - 1] || '') ||
    (/^\s*[BDU](?:[\s,]+[BDU])+\s*$/.test(l) && /\bstrum/i.test(lines[i - 1] || ''))
      ? ''
      : l
  );

  const use = options.use || 'all';
  // Chords on a sheet with no bar lines: 'auto', 'slower' or 'faster' go by where they sit over the words. A number is
  // bars for each one.
  const spaced = ['auto', 'slower', 'faster'].includes(options.perChord);
  const perChord = spaced ? 1 : options.perChord || 1;
  const time = findTime(text);
  // with no strumming chosen yet, count the bars the way the sheet says
  const rhythm = readRhythm(
    options.strum ?? (time ? `${time}:${meterOf(time).splits[0].spots}:0` : 0)
  );
  const meter = meterOf(rhythm.time);
  const beats = meter.beats; // in one bar
  const each = rhythm.spots / beats; // places to strum in one beat
  const st = rhythm.pattern;
  let nTab = 0;
  let nCh = 0;

  const result = {
    events: [],
    bars: 0,
    sections: [],
    tuning: options.tuning || STANDARD_TUNING,
    kind: 'chords',
    time,
    mutes: [],
    lyrics: [],
  };
  const sing = pieces =>
    result.lyrics.push(...pieces.slice(0, Math.max(0, MAX_LYRICS - result.lyrics.length)));

  // "Capo 4" or "capo on 2nd fret", all on one line. "Capo: none" and "no capo" mean fret 0.
  for (const [all, fret] of text.matchAll(/(?:\bno )?capo[^\d\n]{0,14}(?:(\d+)|$)/gim)) {
    if (/\bno(?:ne|t)?\b/i.test(all)) {
      result.capo = 0;
      break;
    }

    if (fret && +fret < 12) {
      result.capo = +fret;
      break;
    }
  }

  // "98 BPM", "Tempo: 98", or a printed note: "♩ = 98"
  const tp =
    /(\d{2,3})\s*bpm|(?:tempo|bpm)\D{0,4}(\d{2,3})|(?:♩|𝅘𝅥|\bquarter(?: note)?|\bq)[.\s)\]]*=\s*(?:ca?\.?\s*)?(\d{2,3})/iu.exec(
      text
    );

  if (tp) {
    result.bpm = +(tp[1] || tp[2] || tp[3]);
  }

  // six-line tab blocks
  let bar = 0;

  // chords
  const put = (name, t, len) => {
    const sh = chordShape(name);

    if (!sh) return;
    const n = sh.map((f, s) => [s, f]).filter(x => x[1] >= 0);

    if (!st)
      return result.events.push({
        t,
        n,
        c: name,
        d: 'D',
      });

    let any = 0;

    // the pattern keeps rolling from the start of the song, whatever the chords do
    for (let u = Math.ceil((t - 0.01) * each); u / each < t + len - 0.01; u++) {
      const at = u / each;
      const stroke = st[u % st.length];

      if (stroke === 'X') {
        result.mutes.push({ t: at, n });
      } else if (stroke !== '-') {
        any = 1;
        result.events.push(
          stroke === 'B'
            ? {
                t: at,
                n: [n[0]],
                full: n,
                b: name,
                d: 'B',
              }
            : {
                t: at,
                n,
                c: name,
                d: stroke,
              }
        );
      }
    }

    if (!any) {
      result.events.push({
        t,
        n,
        c: name,
        d: 'D',
      });
    }
  };

  const isFull = () => {
    if (bar < MAX_BARS && result.events.length < MAX_EVENTS) return false;
    result.cut = true;
    return true;
  };

  // no bar lines: the sheet doesn't say how long each chord lasts, so go by perChord. Half a bar puts them in pairs
  const withoutBars = chords => {
    result.loose = result.loose || chords.length > 0;
    return perChord < 1
      ? Array.from({ length: Math.ceil(chords.length / 2) }, (_, i) =>
          chords.slice(i * 2, i * 2 + 2)
        )
      : chords.map(x => [x]);
  };

  // plays a line of chords, and says where each one was written and when it comes
  const chordLine = l => {
    const tokens =
      chordTokens(l) && [...openBrackets(l).matchAll(/\||[^\s|]+/g)].map(m => [m[0], m.index]);
    let groups = [];
    let once;
    let long = 1; // bars for each group
    if (tokens) {
      const rep = tokens.map(([x]) => /^\(?x(\d+)\)?$|^(\d+)x$/i.exec(x)).find(Boolean);
      const hasBar = tokens.some(([x]) => x === '|');
      if (hasBar) {
        let g = [];
        for (const [x, col] of tokens) {
          if (x === '|') {
            if (g.length) {
              groups.push(g);
            }

            g = [];
          } else if (CHORD_PATTERN.test(x)) {
            g.push([x, col]);
          } else if (x === '%' && groups.length) {
            g.push(...groups[groups.length - 1].map(([c]) => [c, col]));
          }
        }

        if (g.length) {
          groups.push(g);
        }
      } else {
        groups = withoutBars(tokens.filter(([x]) => CHORD_PATTERN.test(x)));
        long = Math.max(1, perChord);
      }

      once = groups.length;

      if (rep) {
        const k = Math.min(32, +(rep[1] || rep[2]));
        groups = Array(k).fill(groups.slice(0, MAX_BARS)).flat();
      }
    } else {
      groups = withoutBars(
        [...l.matchAll(/\[([^\[\]\s]{1,30})\]/g)]
          .filter(m => CHORD_PATTERN.test(m[1]))
          .map(m => [m[1], m.index])
      );
      long = Math.max(1, perChord);
      once = groups.length;
    }

    const placed = [];

    for (const [k, g] of groups.entries()) {
      nCh++;
      if (use === 'tab') continue;
      if (isFull()) break;
      const len = (beats * long) / g.length;
      g.slice(0, 64).forEach(([c, col], i) => {
        put(c, bar * beats + i * len, len);
        // a repeated line is sung once: the sheet doesn't say what the words are after that
        if (k < once) {
          placed.push({ col, t: bar * beats + i * len, len });
        }
      });
      bar += long;
    }

    return placed;
  };

  // some sheets have an empty line after every line
  const written = lines.filter(l => l.trim() && !isTab(l)).length;
  const touching = lines.filter(
    (l, i) => i && l.trim() && lines[i - 1].trim() && !isTab(l) && !isTab(lines[i - 1])
  ).length;
  const doubleSpaced = written > 3 && touching < written * 0.1;

  let last = null; // the latest chord with words, in case the next line of words has no chord of its own
  const singUnder = (line, chords) => {
    const words = lyricsUnderChords(line, chords);

    words.slice(0, -1).forEach((w, k) => sing(lyricPieces(w, chords[k].t, chords[k].len)));

    const { t, len } = chords.at(-1);
    const from = result.lyrics.length;

    sing(lyricPieces(words.at(-1), t, len));
    last = { words: words.at(-1), t, len, from };
  };

  const taken = new Set(); // lines of words that already have a place

  // ---- Guessing the timing from the spacing ----
  // A sheet without bar lines still shows which word each chord lands on, and singers mostly give every line about the
  // same time. So a line of words gets a set length, and its chords share it. A chord on the last word is really the
  // start of what comes next. Everything here is counted in beats.
  const lineBeats = (() => {
    // about 3.3 seconds suits most songs, so a slow song gets fewer bars
    const bar = (beats * 60) / (options.bpm || 90);
    const near = [1, 2, 4].reduce((a, b) =>
      Math.abs(Math.log((b * bar) / 3.3)) < Math.abs(Math.log((a * bar) / 3.3)) ? b : a
    );
    const n = near * beats * ({ slower: 2, faster: 0.5 }[options.perChord] || 1);
    return n % 2 ? n * 2 : n; // it has to split in half
  })();
  const shortest = lineBeats / 2; // chords that share a line get this each
  let now = 0;
  let held = null; // the chord playing now: { name, t }
  let lastLength = lineBeats;
  let extraLines = 0;
  let riffChord = null; // written over the tab that comes next
  const waiting = []; // sections that start with the next line

  // Verses tend to hold every chord longer than choruses do, and to do it the same way each time. So keep track, for
  // each kind of section, of whether every chord so far has lasted a whole line.
  const kinds = new Map();
  let kind = { long: 0, short: 0 };
  let sectionStart = 0;
  const startKind = name => {
    const key = name.toLowerCase().replace(/[\s\d]+$/, '');
    kind = kinds.get(key) || { long: 0, short: 0 };
    kinds.set(key, kind);
    sectionStart = now;
  };
  const lengths = new Map();

  const change = (name, t, quick = false) => {
    if (held && t > held.t) {
      lastLength = t - held.t;
      if (!held.quick) {
        held.kind[lastLength >= lineBeats ? 'long' : 'short']++;
      }
      lengths.set(lastLength, (lengths.get(lastLength) || 0) + 1);
      put(held.name, held.t, lastLength);
    }
    held = { name, t, quick, kind };
  };

  // a chord that ended the last line, before one that starts this line, needs time of its own. But a riff or a line of
  // only chords that starts on that same chord is that chord, written again.
  const finishHeld = (again = null) => {
    if (!held || held.t !== now || held.name === again) return 0;
    const n = Math.min(lineBeats, Math.max(shortest, lastLength));
    now += n;
    return n;
  };

  const startSections = () => {
    if (!waiting.length) return;
    now = Math.ceil(now / beats) * beats;
    waiting.splice(0).forEach(name => {
      result.sections.push({ t: now, name });
      startKind(name);
    });
  };

  // back to counting in whole bars, before a tab or a line that has bar lines
  const settle = again => {
    if (!spaced) return;
    finishHeld(again);
    now = Math.ceil(now / beats) * beats;
    if (held) {
      change(null, now);
      held = null;
    }
    waiting.splice(0).forEach(name => result.sections.push({ t: now, name }));
    bar = now / beats;
  };

  const placeLine = (chords, words) => {
    const text = words.trimEnd();
    extraLines = 0;

    // just chords, like an intro: as long as this song's chords usually last
    if (!text) {
      finishHeld(chords[0].name);
      startSections();
      for (const c of chords) {
        change(c.name, now);
        now += options.typical || shortest;
      }
      return;
    }

    // "You belong with me, you belong with me", with a chord ending each half, is two lines written as one
    const comma = text.indexOf(',') + 1;
    if (
      chords.length === 2 &&
      comma > text.length * 0.35 &&
      comma < text.length * 0.65 &&
      chords[0].col < comma &&
      chords[0].col >= text.lastIndexOf(' ', comma - 1) &&
      chords[1].col >= text.lastIndexOf(' ') &&
      text.slice(0, comma).trim().split(/\s+/).length > 2
    ) {
      placeLine([chords[0]], text.slice(0, comma));
      placeLine([{ ...chords[1], col: chords[1].col - comma }], text.slice(comma));
      return;
    }

    const over = chords.filter(c => c.col < text.length);
    const after = chords.slice(over.length); // written past the last word
    const final = over.at(-1);
    const ends =
      final &&
      !after.length &&
      (over.length > 1
        ? final.col >= text.lastIndexOf(' ') && final.col >= text.length * 0.8
        : held && final.col > (text.length + text.search(/\S/)) / 2);
    const inside = ends ? over.slice(0, -1) : over;
    if (inside.length) finishHeld();

    startSections();

    const start = now;
    // chords squeezed together, like "G  D", are quick ones, so the others on that line are long
    const quick = over.map(
      (c, i) => (over[i + 1]?.col ?? 999) - c.col <= 3 || c.col - (over[i - 1]?.col ?? -999) <= 3
    );
    const longOnes = quick.includes(true) || (kind.long > 2 && !kind.short);
    const each = inside.map((c, i) => (longOnes && !quick[i] ? lineBeats : shortest));

    if (inside.length === 1) {
      each[0] = after.length ? shortest : lineBeats;
    }

    let length = each.reduce((x, y) => x + y, 0) || lineBeats;

    // three chords fill four places, if that's what keeps the section even: the last one is held
    if (
      !after.length &&
      inside.length > 1 &&
      inside.length % 2 &&
      (start + length - sectionStart) % lineBeats
    ) {
      length += shortest;
    }

    let at = start;

    inside.forEach((c, i) => {
      change(c.name, at, quick[i]);
      at += each[i];
    });
    sing(lyricPieces(text.trim().split(/\s+/), start, length));
    now = start + length;

    for (const c of after) {
      change(c.name, now);
      now += shortest;
    }

    if (ends) {
      change(final.name, now, quick.at(-1));
    }
  };

  // chords with no bar lines, and where each one is written. null if it's any other kind of line
  const looseChords = l => {
    const tokens = chordTokens(l);

    if (tokens?.includes('|')) return null;
    if (tokens) {
      const rep = tokens.map(x => /^\(?x(\d+)\)?$|^(\d+)x$/i.exec(x)).find(Boolean);
      return {
        chords: [...openBrackets(l).matchAll(/\S+/g)]
          .filter(m => CHORD_PATTERN.test(m[0]))
          .map(m => ({ name: m[0], col: m.index })),
        times: rep ? Math.min(32, +(rep[1] || rep[2])) : 1,
      };
    }

    let cut = 0;
    const chords = [];
    const words = l.replace(/\[([^\[\]\s]{1,30})\]/g, (all, name, at) => {
      if (CHORD_PATTERN.test(name)) {
        chords.push({ name, col: at - cut });
      }
      cut += all.length;
      return '';
    });

    return chords.length ? { chords, times: 1, words } : null;
  };

  // true if it took care of the line
  const spacedLine = i => {
    const l = tabsToSpaces(lines[i]);
    const loose = looseChords(l);

    if (!loose) {
      if (held && !taken.has(i) && isLyric(l) && l.trim().length <= 60 && extraLines < 2) {
        // words with no chord over them still take time
        extraLines++;
        startSections();
        sing(lyricPieces(l.trim().split(/\s+/), now, lineBeats));
        now += lineBeats;
        return true;
      }
      return !chordTokens(l);
    }

    result.loose = true;
    nCh += loose.chords.length;
    if (use === 'tab') return true;
    bar = Math.ceil(now / beats);
    if (isFull()) return true;

    let words = loose.words || '';

    if (!words.trim()) {
      const under = doubleSpaced && !(lines[i + 1] || '').trim() ? i + 2 : i + 1;
      if (isLyric(lines[under])) {
        taken.add(under);
        words = tabsToSpaces(lines[under]);
      }
    }

    for (let k = 0; k < loose.times && now < MAX_BARS * beats; k++) {
      placeLine(loose.chords, k ? '' : words);
    }

    return true;
  };

  const chordsAndWords = i => {
    const l = tabsToSpaces(lines[i]);

    // words with no chord over them carry on from the last chord
    if (last && !taken.has(i) && isLyric(l) && l.trim().length <= 60) {
      result.lyrics.length = last.from;
      sing(lyricPieces([...last.words, ...l.trim().split(/\s+/)], last.t, last.len));
      last = null;
      return;
    }
    const inline = !chordTokens(l) && /\[[A-G][^\[\]\s]{0,29}\]/.test(l);
    const placed = chordLine(l);

    if (!placed.length) return;
    last = null;

    // "[G]Hello [C]world": the words are on the same line, around the chords
    if (inline) {
      let cut = 0;
      let k = 0;
      const words = l.replace(/\[([^\[\]\s]{1,30})\]/g, (all, name, at) => {
        if (CHORD_PATTERN.test(name) && placed[k]) {
          placed[k++].col = at - cut;
        }
        cut += all.length;
        return '';
      });

      if (/\p{L}/u.test(words)) return singUnder(words, placed);

      k = 0;
      for (const m of l.matchAll(/\[([^\[\]\s]{1,30})\]/g)) {
        if (CHORD_PATTERN.test(m[1]) && placed[k]) {
          placed[k++].col = m.index;
        }
      }
    }

    const under = doubleSpaced && !(lines[i + 1] || '').trim() ? i + 2 : i + 1;

    if (isLyric(lines[under])) {
      taken.add(under);
      singUnder(tabsToSpaces(lines[under]), placed);
    }
  };

  // words by a tab usually go under it. If they're never under and often on top, they go on top.
  const edges = lines.map((l, i) => isTab(l) && !isTab(lines[i - 1] || '') && i).filter(Number);
  const onTop = i => isLyric(lines[i - 1]) && !chordTokens(lines[i - 2] || '');
  const wordsOnTop =
    edges.filter(onTop).length > 1 && !lines.some((l, i) => i && isTab(lines[i - 1]) && isLyric(l));

  // tabs: the smallest step a note can land on
  const step = meter.threes ? 6 : +rhythm.time.split('/')[1] >= 8 ? 2 : 4;

  for (let i = 0; i < lines.length; i++) {
    const nm = sectionName(lines[i]);

    if (nm && spaced && held) {
      waiting.push(nm);
      continue;
    }

    if (nm) {
      last = null;
      result.sections.push({
        t: bar * beats,
        name: nm,
      });
      startKind(nm);
      continue;
    }

    if (!isTab(lines[i])) {
      // a chord name sitting over a tab is only a label
      let k = i + 1;

      while (k < lines.length && !lines[k].trim()) {
        k++;
      }

      const over = k <= i + 2 && lines[k] && isTab(lines[k]) && chordTokens(lines[i]);

      if (!over && spaced && spacedLine(i)) continue;

      if (over) {
        riffChord = chordTokens(lines[i]).find(x => CHORD_PATTERN.test(x));
      } else {
        const first = chordTokens(lines[i])?.find(x => CHORD_PATTERN.test(x));
        settle(isLyric(lines[i + 1]) ? null : first);
        chordsAndWords(i);
        now = bar * beats;
      }

      continue;
    }

    let n = 0;

    while (i + n < lines.length && isTab(lines[i + n])) {
      n++;
    }

    last = null;
    settle(riffChord);
    riffChord = null;
    taken.add(i - 1).add(i + n); // words by a tab belong to the tab

    for (let b = 0; b + 6 <= n; b += 6) {
      nTab++;
      if (use === 'chords') continue;
      if (isFull()) break;
      const rep = Math.min(
        16,
        Math.max(
          1,
          ...lines
            .slice(i + b, i + b + 6)
            .map(
              l =>
                +(/\|\s*\(?(?:x\s*(\d+)|(\d+)\s*x)\)?\s*$/i.exec(l) || []).slice(1).find(Boolean) ||
                1
            )
        )
      );
      const e0 = result.events.length;
      const b0 = bar;

      let block = lines
        .slice(i + b, i + b + 6)
        .map(l => l.replace(/\|\s*\(?x?\s*\d+\s*x?\)?\s*$/i, '|'));

      const labels = block.map(l => /^\s*([A-Ga-g][#b]?)\s*(?=[|:\-])/.exec(l));

      if (labels.every(Boolean) && !result.tabTuning) {
        result.tabTuning = tuningFromLetters(labels.map(m => m[1]).reverse());
      }

      const sung = []; // where each beat of this block is written, to place the words
      const margin = labels[0] ? labels[0][0].length : /^\s*/.exec(block[0])[0].length;

      block = block.map((l, k) => (labels[k] ? l.slice(labels[k][0].length) : l.trimStart()));

      const width = Math.max(...block.map(l => l.length));

      block = block.map(l => l.padEnd(width, '-'));

      const cuts = [-1];

      for (let c = 0; c < width; c++) {
        if (block.filter(l => l[c] === '|').length >= 4) {
          cuts.push(c);
        }
      }

      if (cuts[cuts.length - 1] !== width - 1) {
        cuts.push(width);
      }

      const first = cuts.slice(0, -1).map((c, k) => {
        let i = c + 1;
        while (i < cuts[k + 1] && block.every(l => !/\d/.test(l[i]))) {
          i++;
        }

        return i < cuts[k + 1] ? i - c - 1 : 9;
      });

      const lead = Math.min(...first) > 3 ? 0 : Math.min(...first);

      for (let k = 0; k + 1 < cuts.length; k++) {
        const a = cuts[k] + 1;
        const z = cuts[k + 1];

        if (z - a < 3) continue;

        const cols = new Map();

        block.forEach((l, s) => {
          let singles = 0; // the end of a run like "111", which is three notes and not fret 1 and fret 11

          for (let c = a; c < z; c++) {
            const m = /^\d+/.exec(l.slice(c, z));

            if (!m) continue;
            let f = m[0];

            if (f.length > 2) {
              singles = c + f.length;
            }

            if (+f > 24 || c < singles) {
              f = f[0];
            }

            const before = l.slice(a, c);
            const ghost = /\($/.test(before) && l[c + f.length] === ')';
            const [found, next] = readMarks(l, c + f.length + (ghost ? 1 : 0), z, +f, marks);
            const lead = marks[(/(sl|[s\/\\])$/i.exec(before) || [''])[0].toLowerCase()];

            if (lead) {
              found.unshift([lead === 'down' ? 'from above' : 'from below', null]);
            }

            if (ghost) {
              found.unshift(['ghost', null]);
            }

            if (!cols.has(c)) {
              cols.set(c, []);
            }

            cols.get(c).push({
              s: 5 - s,
              f: +f,
              w: f.length,
              marks: found,
            });
            c = Math.max(c + f.length, next) - 1;
          }
        });

        // line up "10" with "-9"
        for (const c of [...cols.keys()].sort((x, y) => x - y)) {
          const p = cols.get(c);
          const q = cols.get(c + 1);
          if (p && q && p.some(n => n.w === 2) && !q.some(n => p.some(m => m.s === n.s))) {
            p.push(...q);
            cols.delete(c + 1);
          }
        }

        const ks = [...cols.keys()].sort((x, y) => x - y);
        const closed =
          cuts.filter((c, q) => q && c - cuts[q - 1] > 4).length > 1 || width <= 24 || width === 34;

        const w = z - a - lead;
        const len = closed ? 1 : Math.max(1, Math.ceil(w / (beats * step) - 0.15)); // a dash or two extra isn't another bar
        let last = -1;

        sung.push({ a, w, lead, len: len * beats, t: bar * beats });

        for (const c of ks) {
          let t = Math.round(((c - a - lead) / w) * len * beats * step) / step;
          if (t <= last) {
            t = last + 1 / step;
          }

          last = t;
          const event = {
            t: bar * beats + t,
            n: cols.get(c).map(({ s, f }) => [s, f]),
          };
          const marked = cols.get(c).filter(q => q.marks.length);

          if (marked.length) {
            event.marks = marked.map(q => [q.s, q.marks]);
          }

          result.events.push(event);
        }

        bar += len;
      }

      const one = result.events.slice(e0);
      const L = bar - b0;
      const words =
        wordsOnTop && !b && onTop(i) ? lines[i - 1] : b + 12 > n ? lines[i + b + 6] : '';

      if (sung.length && isLyric(words)) {
        const bars = new Map();

        // "A - maz - ing" is one word
        for (const m of tabsToSpaces(words).matchAll(/\S+(?:\s+-+\s+\S+|-{2,}\S+)*/g)) {
          const c = m.index - margin;
          const p = sung.findLast(p => p.a <= c) || sung[0];
          const beat = Math.max(0, Math.min(p.len - 0.01, ((c - p.a - p.lead) / p.w) * p.len));
          const k = p.t + Math.floor(beat / beats + 0.001) * beats;

          if (!bars.has(k)) {
            bars.set(k, { t: p.t + beat, words: [] });
          }

          bars.get(k).words.push(m[0].replace(/\s*-+\s+|-{2,}/g, '-'));
        }

        for (const [k, p] of bars) {
          // sing with the note, when there's one close by
          const near = one
            .map(e => e.t)
            .filter(t => t >= k - 0.01 && t < k + beats - 0.01 && Math.abs(t - p.t) < 1.01)
            .sort((x, y) => Math.abs(x - p.t) - Math.abs(y - p.t))[0];
          const t = near ?? p.t;

          sing(lyricPieces(p.words, t, k + beats - t));
        }
      }

      for (let q = 1; q < rep && !isFull(); q++) {
        one.forEach(e =>
          result.events.push({
            ...e,
            t: e.t + L * beats * q,
          })
        );
        bar += L;
      }
    }

    now = bar * beats;
    i += n - 1;
  }

  settle();

  // a line of only chords goes by the rest of the song, so read it again once that's known
  if (spaced && !options.typical && lengths.size) {
    const typical = [...lengths].sort((x, y) => y[1] - x[1] || x[0] - y[0])[0][0];
    if (typical !== shortest) return parseText(text, { ...options, typical });
  }

  // what the sheet asks for: letters down the side of the tab, unless they're only the usual ones
  const named = findTuning(text);

  result.askedTuning =
    result.tabTuning && !isStandard(result.tabTuning) ? result.tabTuning : named || result.tabTuning;
  result.tuning = result.askedTuning || result.tuning;
  result.lyrics.sort((x, y) => x.t - y.t);
  result.kind = nTab && nCh ? 'mixed' : nTab ? 'tab' : 'chords';
  result.bars = bar;
  result.sections = result.sections.filter(
    (q, i, a) =>
      q.t <
        (
          a[i + 1] || {
            t: bar * beats,
          }
        ).t &&
      result.events.some(
        e =>
          e.t >= q.t - 0.01 &&
          e.t <
            (
              a[i + 1] || {
                t: bar * beats,
              }
            ).t
      )
  );
  return result;
}

const eventToMidi = (ev, song) => ev.n.map(([s, f]) => song.tuning[s] + (song.capo || 0) + f);

// ============================================================================
// Listening
// ============================================================================

const fftTables = {}; // window, bit order and sines are worked out once per size

// x: samples (last n used), Hann window, returns magnitudes
function fftMag(x, n) {
  const table = (fftTables[n] ??= (() => {
    const L = Math.log2(n);
    const w = new Float32Array(n);
    const o = new Uint16Array(n);
    const c = new Float32Array(n / 2);
    const s = new Float32Array(n / 2);

    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0, v = i; b < L; b++, v >>= 1) {
        r = (r << 1) | (v & 1);
      }

      o[i] = r;
      w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n);
    }

    for (let i = 0; i < n / 2; i++) {
      c[i] = Math.cos((2 * Math.PI * i) / n);
      s[i] = -Math.sin((2 * Math.PI * i) / n);
    }

    return {
      w,
      o,
      c,
      s,
      re: new Float32Array(n),
      im: new Float32Array(n),
    };
  })());

  const { w, o, c, s, re, im } = table;
  const k0 = x.length - n;

  im.fill(0);

  for (let i = 0; i < n; i++) {
    re[o[i]] = x[k0 + i] * w[i];
  }

  for (let z = 2; z <= n; z <<= 1) {
    const half = z >> 1;
    const q = n / z;
    for (let i = 0; i < n; i += z) {
      for (let k = 0, j = 0; k < half; k++, j += q) {
        const a = i + k;
        const b = a + half;
        const tr = re[b] * c[j] - im[b] * s[j];
        const ti = re[b] * s[j] + im[b] * c[j];

        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }

  const m = new Float32Array(n / 2);

  for (let i = 0; i < n / 2; i++) {
    m[i] = (Math.hypot(re[i], im[i]) / n) * 4;
  }

  return m;
}

let tuningOffset = 0; // how far this guitar sits from standard pitch, in semitones

// spectrum peaks folded into 12 pitch classes
function hearSound(x, sr) {
  const n = 8192;
  const magnitudes = fftMag(x, n);
  const binWidth = sr / n;
  const ch = new Float32Array(12);
  const pk = [];
  let top = 0;

  for (let i = Math.floor(72 / binWidth); i < 1400 / binWidth; i++) {
    if (magnitudes[i] > top) {
      top = magnitudes[i];
    }
  }

  for (let i = Math.floor(72 / binWidth); i < 1400 / binWidth; i++) {
    const v = magnitudes[i];

    if (v < top * 0.03 || v < magnitudes[i - 1] || v <= magnitudes[i + 1]) continue;

    const d =
      (magnitudes[i + 1] - magnitudes[i - 1]) /
      (2 * (2 * v - magnitudes[i - 1] - magnitudes[i + 1]) || 1);
    const f = (i + d) * binWidth;
    const p = 69 + 12 * Math.log2(f / 440) - tuningOffset;
    const near = Math.round(p);
    const off = Math.abs(p - near);

    if (off > 0.42) continue;
    pk.push([p, v]);
    ch[(near + 120) % 12] += Math.sqrt(v / top) * (1 - off);
  }

  return {
    ch,
    pk,
    top,
  };
}

// cents sharp (+) or flat (-) for the whole sound
function centsOff(h) {
  let x = 0;
  let y = 0;
  for (const [p, v] of h.pk) {
    const a = (p - Math.round(p)) * 2 * Math.PI;
    x += v * Math.cos(a);
    y += v * Math.sin(a);
  }

  return (Math.atan2(y, x) / (2 * Math.PI)) * 100;
}

// Fret buzz. A clean string has thin overtones with quiet gaps between them; rattle fills the gaps.
// Returns how filled the 3 to 6 kHz gaps are, in dB (0 is pure rattle, -20 is clean). hum is the room's own noise per bin.
const highBins = (x, sr) => {
  const m = fftMag(x, 2048);
  const hz = sr / 2048;
  return m.slice((3000 / hz) | 0, (6000 / hz) | 0).map(v => v * v);
};

function buzzLevel(x, sr, hum) {
  const bins = highBins(x, sr);
  let raw = 0;
  let sum = 0;

  for (let i = 0; i < bins.length; i++) {
    raw += bins[i];
    if (hum) {
      bins[i] = Math.max(0, bins[i] - hum[i] * 4);
    }

    sum += bins[i];
  }

  if (sum < raw * 0.35 || !sum) return -30;
  const av = sum / bins.length;
  let lg = 0;

  for (const v of bins) {
    lg += Math.log(v + av * 0.003);
  }

  return (lg / bins.length - Math.log(av)) * 4.343;
}

const median = v => (v.length ? v.slice().sort((a, b) => a - b)[v.length >> 1] : null);

const HARMONIC_WEIGHTS = [1, 0.55, 0.3, 0.18, 0.1];
const HARMONIC_STEPS = [0, 12, 19, 24, 28];

function chordTemplate(ms) {
  const t = new Float32Array(12);
  for (const m of ms) {
    HARMONIC_STEPS.forEach((h, i) => (t[(m + h) % 12] += HARMONIC_WEIGHTS[i]));
  }

  for (let i = 0; i < 12; i++) {
    t[i] = Math.sqrt(t[i]);
  }

  return t;
}

const cosineSimilarity = (a, b) => {
  let d = 0;
  let x = 0;
  let y = 0;

  for (let i = 0; i < 12; i++) {
    d += a[i] * b[i];
    x += a[i] * a[i];
    y += b[i] * b[i];
  }

  return d / (Math.sqrt(x * y) || 1);
};

const RIVAL_CHORDS = [];

for (let r = 0; r < 12; r++) {
  RIVAL_CHORDS.push(
    {
      name: NOTE_NAMES[r],
      pcs: [r, (r + 4) % 12, (r + 7) % 12],
    },
    {
      name: NOTE_NAMES[r] + 'm',
      pcs: [r, (r + 3) % 12, (r + 7) % 12],
    }
  );
}

for (const r of RIVAL_CHORDS) {
  r.t = chordTemplate([48 + r.pcs[0], 60 + r.pcs[0], 48 + r.pcs[1], 48 + r.pcs[2], 60 + r.pcs[2]]);
}

const SINGLE_NOTES = NOTE_NAMES.map((name, i) => ({
  name,
  pcs: [i],
  t: chordTemplate([48 + i]),
}));

// does what we heard match these notes?
function judgeChord(heard, midiNotes) {
  const want = [...new Set(midiNotes.map(m => m % 12))];
  const t = chordTemplate(midiNotes);
  const c = cosineSimilarity(heard.ch, t);
  const max = Math.max(...heard.ch) || 1;

  const sub = (a, b) => a.every(x => b.includes(x));
  let best = {
    c: 0,
    name: '',
  };

  const rivals = want.length === 1 ? SINGLE_NOTES : [...RIVAL_CHORDS];

  if (want.length === 2) {
    for (let k = 1; k < 12; k++) {
      rivals.push({
        name: '',
        pcs: want.map(p => (p + k) % 12),
        t: chordTemplate(midiNotes.map(m => m + k)),
      });
    }
  }

  for (const r of rivals) {
    if (sub(r.pcs, want) || sub(want, r.pcs)) continue;
    const v = cosineSimilarity(heard.ch, r.t);
    if (v > best.c) {
      best = {
        c: v,
        name: r.name,
      };
    }
  }

  const lost = want.filter(p => heard.ch[p] < max * 0.22);

  let ok = c >= (want.length === 1 ? 0.7 : 0.76) && c >= best.c - 0.01 && !lost.length;

  // major against minor: the third that belongs must be the louder one
  for (const p of want) {
    if (want.includes((p + 7) % 12)) {
      const M = (p + 4) % 12;
      const m = (p + 3) % 12;
      if (
        want.includes(M) !== want.includes(m) &&
        heard.ch[want.includes(M) ? M : m] <= heard.ch[want.includes(M) ? m : M]
      ) {
        ok = false;
      }
    }
  }

  if (want.length === 1) {
    const lo = midiNotes[0];
    ok = ok && heard.pk.some(([p]) => Math.abs(p - lo) < 0.42 || Math.abs(p - lo - 12) < 0.42);
  }

  // close enough: nothing else fits better, and no note is truly missing
  const tri = RIVAL_CHORDS.find(r => r.pcs.length === want.length && sub(r.pcs, want));
  const near =
    want.length > 1 &&
    ((c >= 0.68 && c >= best.c && want.every(p => heard.ch[p] >= max * 0.1)) ||
      (!!tri && heardName(heard) === tri.name));

  return {
    ok,
    near: near || ok,
    c,
    best,
    lost: lost.map(p => NOTE_NAMES[p]),
  };
}

function heardName(h) {
  let b = {
    c: 0,
    name: '',
  };
  for (const r of [...RIVAL_CHORDS, ...SINGLE_NOTES]) {
    const v = cosineSimilarity(h.ch, r.t);
    if (v > b.c) {
      b = {
        c: v,
        name: r.name,
      };
    }
  }

  return b.c > 0.7 ? b.name : '';
}

// ============================================================================
// Is it a guitar, or somebody talking?
// ============================================================================

// A voice is one pitch with a stack of overtones, and it slides. A strum is several pitches at once, and they hold still.
// how much of the sound a single voice pitch would explain, 0 to 1
function oneVoice(heard) {
  let all = 0;
  const q = heard.pk.map(([p, v]) => {
    all += v;
    return [440 * 2 ** ((p - 69) / 12), v];
  });
  let best = 0;

  for (let f = 80; f < 420; f *= 1.012) {
    let e = 0;
    let lo = 0;

    for (const [x, v] of q) {
      const k = Math.round(x / f);
      if (k > 0 && Math.abs(x - k * f) < Math.min(f * 0.09, x * 0.02)) {
        e += v;
        if (k === 1) {
          lo += v;
        }
      }
    }

    if (lo < heard.top * 0.03) {
      e *= 0.75;
    }

    if (e > best) {
      best = e;
    }
  }

  return all ? best / all : 1;
}

// share of the strong peaks in b that were already there in a
function stillRinging(a, b) {
  const t = b.pk.filter(x => x[1] > b.top * 0.12);
  let n = 0;
  for (const [p] of t) {
    if (a.pk.some(x => Math.abs(x[0] - p) < 0.16)) {
      n++;
    }
  }

  return t.length ? n / t.length : 0;
}

// what this pluck added, leaving out strings that were already ringing
function onlyNewSound(heard, before) {
  if (!before) return heard;
  const ch = new Float32Array(12);
  const pk = [];
  let top = 0;

  for (const [p, v] of heard.pk) {
    let old = 0;
    for (const q of before.pk) {
      if (Math.abs(q[0] - p) < 0.35) {
        old = Math.max(old, q[1]);
      }
    }

    const n = v - old * 0.9;
    if (n > v * 0.12) {
      pk.push([p, n]);
      top = Math.max(top, n);
    }
  }

  for (const [p, n] of pk) {
    if (n > top * 0.03) {
      ch[(Math.round(p) + 120) % 12] += Math.sqrt(n / top);
    }
  }

  return {
    ch,
    pk,
    top,
  };
}

// the one string that best explains a set of peaks, and how much of the sound it explains
const HARMONIC_RATIOS = [0, 12, 19.02, 24, 27.86, 31.02];

function findString(heard, target) {
  if (!heard.pk.length) return null;
  let all = 0;

  for (const q of heard.pk) {
    all += q[1];
  }

  let b = null;
  const c = new Set([target]);

  for (const [p, v] of heard.pk) {
    if (v > heard.top * 0.15) {
      for (const k of [0, 12, 19.02]) {
        if (p - k > 38.5 && p - k < 89) {
          c.add(p - k);
        }
      }
    }
  }

  for (const m of c) {
    let e = 0;
    let x = 0;
    let f = 0;
    let at = m;
    let av = 0;

    HARMONIC_RATIOS.forEach((k, i) => {
      let g = 0;

      for (const [p, v] of heard.pk) {
        if (Math.abs(p - k - m) < 0.4 && v > g) {
          g = v;
          if (v > av) {
            av = v;
            at = p - k;
          }
        }
      }

      if (!i) {
        f = g;
      }

      e += g * [1, 0.9, 0.7, 0.7, 0.5, 0.5][i];
      x += g;
    });

    if (f < heard.top * 0.08) {
      e *= m < 50 ? 0.8 : 0.45;
    }

    if (!b || e > b.e) {
      b = {
        e,
        at,
        conf: x / all,
      };
    }
  }

  return b;
}

// how well the actual strings fit, not just the letter names. Tells an open strum from a fretted chord.
function fitStrings(heard, midiNotes) {
  const T = new Float32Array(110);
  const X = new Float32Array(110);

  for (const m of midiNotes) {
    HARMONIC_RATIOS.slice(0, 5).forEach((k, i) => (T[Math.round(m + k)] += HARMONIC_WEIGHTS[i]));
  }

  for (const [p, v] of heard.pk) {
    const k = Math.round(p);
    if (k < 110) {
      X[k] += Math.sqrt(v / heard.top);
    }
  }

  let d = 0;
  let a = 0;
  let b = 0;

  for (let i = 36; i < 110; i++) {
    const t = Math.sqrt(T[i]);
    d += t * X[i];
    a += t * t;
    b += X[i] * X[i];
  }

  return d / (Math.sqrt(a * b) || 1);
}

// Were these strings hit again, or are they only still ringing? A new strum lifts most of their overtones and little else.
const peakAt = (h, p) => {
  let o = 0;
  for (const z of h.pk) {
    if (Math.abs(z[0] - p) < 0.4 && z[1] > o) {
      o = z[1];
    }
  }

  return o;
};

const overtonesOf = ms =>
  [...new Set(ms.flatMap(m => [0, 12, 19, 24, 28, 31].map(k => m + k)))].filter(p => p < 89);

function wasRestruck(heard, before, P) {
  let n = 0;
  let up = 0;
  let all = 0;
  let mine = 0;

  for (const p of P) {
    const a = peakAt(heard, p);
    const b = peakAt(before, p);

    if (a < heard.top * 0.04 && b < before.top * 0.04) continue;
    n++;

    if (a > b * 1.2) {
      up++;
    }
  }

  for (const [p, v] of heard.pk) {
    const d = Math.max(0, v - peakAt(before, p));
    all += d;
    if (P.some(m => Math.abs(m - p) < 0.4)) {
      mine += d;
    }
  }

  return n > 0 && up / n >= 0.25 && mine >= all * 0.55;
}

const countStrings = (h, ms) => ms.filter(m => h.pk.some(([p]) => Math.abs(p - m) < 0.42)).length;

// a pluck is loudest at the start, a voice swells
class StrumTake {
  // follows one strum from its first instant and decides: right, wrong, or not a guitar
  constructor(midiNotes, at, hold = 0.2, limit = 9, before = null, ref = null) {
    this.h0 = before;
    this.one = new Set(midiNotes.map(m => m % 12)).size === 1;
    this.run = [];
    this.alt = [];
    this.ref = ref;
    this.op = 0;
    this.opn = 0;
    this.P = overtonesOf(midiNotes);
    const on =
      before && before.pk.length
        ? this.P.slice(0, Math.max(midiNotes.length, 2)).filter(
            p => peakAt(before, p) > before.top * 0.12
          ).length
        : 0;

    this.rang = on >= Math.max(1, midiNotes.length * 0.4);
    this.hit = !this.rang;
    this.limit = Math.min(0.55 + hold, limit);
    this.ms = midiNotes;
    this.at = at;
    this.hold = hold;
    this.h = [];
    this.good = null;
    this.bad = 0;
    this.real = 0;
    this.n = 0;
    this.best = null;
    this.near = 0;
    this.loose = 0;
  }
  push(heard, now, f = 0) {
    if (this.one) return this.single(heard, now, f);
    if (!this.hit) {
      this.hit = heard.top > this.h0.top * 6 || wasRestruck(heard, this.h0, this.P);
      if (!this.grew) {
        let u = 0;
        let o = 0;

        for (const [p, v] of heard.pk) {
          u += Math.max(0, v - peakAt(this.h0, p));
        }

        for (const q of this.h0.pk) {
          o += q[1];
        }

        this.grew = u > o * 0.4;
      }
    }

    const ms = this.ms;
    const pcs = new Set(ms.map(m => m % 12)).size;
    const old = this.h.findLast(x => now - x.now >= 0.045 && now - x.now <= 0.25);

    this.h.push({
      now,
      h: heard,
    });

    if (this.h.length > 12) {
      this.h.shift();
    }

    if (!old) return null;
    this.n++;

    const calm = stillRinging(old.h, heard) >= 0.7;
    const many = pcs < 2 || oneVoice(heard) < 0.8;
    const j = judgeChord(heard, ms);
    const g = calm && many;

    if (calm && oneVoice(heard) < 0.8) {
      this.real++;
      if (this.ref) {
        this.opn++;
        if (
          fitStrings(heard, this.ref.open) >
          Math.max(...this.ref.alts.map(a => fitStrings(heard, a))) + 0.03
        ) {
          this.op++;
        }
      }
    }

    const bare = this.opn >= 3 && this.op > this.opn * 0.6;
    const no = j => ({
      ok: false,
      j: {
        ...j,
        lost: [],
        open: true,
        name: 'open strings',
      },
    });

    // a real strum in a room is messier: count frames that fit best, even if they come and go
    if (pcs > 1 && stillRinging(old.h, heard) >= 0.55 && oneVoice(heard) < 0.86) {
      this.loose++;
      if (j.near) {
        this.near++;
      }
    }

    if (g && (!this.best || j.c >= this.best.c)) {
      this.best = j;
      j.name = heardName(heard);
    }

    if (g && j.ok && this.hit && countStrings(heard, ms) >= Math.min(ms.length, pcs < 2 ? 1 : 3)) {
      this.good ??= now;
      this.bad = 0;
      if (now - this.good >= this.hold)
        return bare
          ? no(j)
          : {
              ok: true,
              j,
            };
    } else if (++this.bad > 1) {
      this.good = null;
    }

    if (now - this.at > this.limit && !this.hit && (!this.grew || !this.best || this.best.ok)) {
      return {
        noise: true,
      };
    }

    if (
      now - this.at > this.limit &&
      this.hit &&
      this.near >= Math.min(5, Math.max(2, this.n * 0.25)) &&
      this.near >= this.loose * 0.35 &&
      this.loose >= this.n * 0.45
    ) {
      return bare
        ? no(this.best || j)
        : {
            ok: true,
            j: {
              ...j,
              ...this.best,
            },
          };
    }

    if (now - this.at > this.limit) {
      return this.best && this.real >= this.n * 0.5
        ? {
            ok: false,
            j: this.best,
          }
        : {
            noise: true,
          };
    }

    return null;
  }
  // One string. Name the note this pluck added, then see if it stays put: a plucked string holds its pitch, a voice wanders.
  single(heard, now, pitchNow) {
    const t = this.ms[0];

    const near = x => {
      const d = Math.abs(x - t);
      return Math.min(d, Math.abs(d - 12)) < 0.45;
    };

    const p = pitchNow ? 69 + 12 * Math.log2(pitchNow / 440) - tuningOffset : 0;
    const a = judgeChord(heard, this.ms);
    const w = this.h0 ? onlyNewSound(heard, this.h0) : heard;
    const b = judgeChord(w, this.ms);
    const r = findString(w, t);

    this.n++;
    this.max = Math.max(this.max || 0, heard.top);
    this.now = heard.top;

    if (this.rang && heard.top > this.h0.top * 6) {
      this.rang = false;
    }

    if (!this.best || b.c > this.best.c) {
      this.best = b;
    }

    const sure = r && r.conf > 0.55;
    const exact = r && Math.abs(r.at - t) < 0.45;
    const again =
      this.rang &&
      wasRestruck(heard, this.h0, this.P) &&
      Math.abs(
        (
          findString(heard, t) || {
            at: 0,
          }
        ).at - t
      ) < 0.45;
    const hit =
      (exact && (!this.rang || w.top > heard.top * 0.2)) ||
      again ||
      (!this.rang &&
        !sure &&
        ((p && near(p)) || a.ok || b.ok) &&
        w.pk.some(q => near(q[0]) && q[1] > w.top * 0.3));

    if (hit) {
      const lead = w.pk.filter(q => near(q[0])).sort((x, y) => y[1] - x[1])[0];
      this.run.push(again ? t : exact ? r.at : lead ? lead[0] : t);
      const v = this.run.slice(-9);
      if (v.length >= this.need() && Math.max(...v) - Math.min(...v) < 0.22) {
        return {
          ok: true,
          j: {
            ...b,
            name: '',
          },
        };
      }
    } else if (this.run.length && ++this.bad > 3) {
      this.run = [];
      this.bad = 0;
    }

    if (!exact && !again && sure && w.top > heard.top * 0.25) {
      this.alt.push(r.at);
    }

    const x = this.lean(12);

    if (x) return x;

    if (now - this.at < this.limit) return null;

    return (
      this.lean(6) || {
        noise: true,
      }
    );
  }
  // which other note was it, if one held still for n looks
  lean(n) {
    if (!this.one) return null;
    const v = this.alt.slice(-n);

    if (v.length < n || this.run.length >= v.length) return null;
    const lo = Math.min(...v);
    const hi = Math.max(...v);

    if (hi - lo > 0.13 || this.now > this.max * 0.97) return null;

    const m = Math.round((lo + hi) / 2);
    const d = m - this.ms[0];

    if (!d || (d === 12 && this.ms[0] < 50)) return null;
    return {
      ok: false,
      j: {
        ...this.best,
        lost: [],
        name: NOTE_NAMES[(m + 120) % 12],
        oct: d % 12 ? 0 : Math.sign(d),
      },
    };
  }
  need() {
    return this.hold < 0.12 ? 4 : 6;
  }
}

class OnsetDetector {
  // spots a new pluck, even over strings still ringing
  constructor(sr) {
    this.sr = sr;
    this.h = [];
    this.last = -9;
  }
  push(x, t, gate, th = 0.38) {
    const m = fftMag(x, 2048);
    const k = Math.floor(1500 / (this.sr / 2048));
    let e = 0;

    for (let i = 3; i < k; i++) {
      e += m[i];
    }

    this.level = e;
    const old = this.h.filter(a => t - a.t >= 0.03 && t - a.t <= 0.09)[0] || this.h.at(-1);
    let hit = false;

    if (old) {
      let up = 0;
      for (let i = 3; i < k; i++) {
        if (m[i] > old.m[i]) {
          up += m[i] - old.m[i];
        }
      }

      if (e > gate && up / (old.e + gate * 0.5) > th && t - this.last > 0.14) {
        hit = true;
        this.last = t;
      }
    }

    this.h.push({
      t,
      m,
      e,
    });

    while (this.h.length > 1 && t - this.h[0].t > 0.12) {
      this.h.shift();
    }

    return hit;
  }
}

// tuner: YIN on the last 4096 samples
function detectPitch(samples, sampleRate) {
  const W = 2048;
  const o = samples.length - 4096;
  const maxLag = Math.floor(sampleRate / 48);
  let sum = 0;
  let prev = 1;
  const d = new Float32Array(maxLag + 1);
  let p = 0;

  for (let i = o; i < samples.length; i++) {
    p += samples[i] * samples[i];
  }

  if (p / 4096 < 2e-6) return 0;

  for (let lag = 1; lag <= maxLag; lag++) {
    let s = 0;
    for (let i = 0; i < W; i += 2) {
      const q = samples[o + i] - samples[o + i + lag];
      s += q * q;
    }

    sum += s;
    d[lag] = (s * lag) / (sum || 1);
  }

  for (let l = Math.floor(sampleRate / 500); l < maxLag; l++) {
    if (d[l] < 0.14) {
      while (l + 1 < maxLag && d[l + 1] < d[l]) {
        l++;
      }

      const a = d[l - 1];
      const b = d[l];
      const c = d[l + 1];

      return sampleRate / (l + (a - c) / (2 * (a - 2 * b + c) || 1));
    }
  }

  return 0;
}

// plain string sound, for Hear it
function makePluck(midiNotes, sampleRate, sec, gap = 0.012) {
  const out = new Float32Array((sampleRate * sec) | 0);
  midiNotes.forEach((m, j) => {
    const N = sampleRate / (440 * 2 ** ((m - 69) / 12));
    const n = Math.floor(N - 0.5);
    const fr = N - 0.5 - n;
    const b = new Float32Array(n + 1);
    let lp = 0;

    for (let i = 0; i <= n; i++) {
      lp += 0.45 * (Math.random() * 2 - 1 - lp);
      b[i] = lp;
    }

    let k = 0;
    let z = 0;
    const off = (j * gap * sampleRate) | 0;

    for (let i = off; i < out.length; i++) {
      const a = b[k];
      const nx = b[(k + 1) % (n + 1)];
      const y = a * (1 - fr) * 0.5 + nx * 0.5 + a * fr * 0.5;

      out[i] += a * 0.3;
      b[k] = 0.9965 * y;
      z = y;
      k = (k + 1) % (n + 1);
    }
  });
  return out;
}
