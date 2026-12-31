/*
  Country Roads: playing, grading, tuner, settings, song builder and uploads

  Copyright (C) 2026 DuckDiveDodge
  SPDX-License-Identifier: AGPL-3.0-only
*/

{
  const $ = i => document.getElementById(i);
  const escapeHtml = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  // ==========================================================================
  // Saved songs and settings
  // ==========================================================================

  const store = {
    // damaged data of the wrong kind counts as nothing saved
    get(k, d) {
      try {
        const v = JSON.parse(localStorage.getItem(k)) ?? d;
        return typeof v === typeof d && Array.isArray(v) === Array.isArray(d) ? v : d;
      } catch {
        return d;
      }
    },
    // false when the browser refuses, usually because its storage is full
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch {
        return false;
      }
    },
  };

  // The songs everyone starts with. All four are old enough to be in the public domain, and the chords were arranged
  // for this page. README.md says where the words come from.
  const STARTER_SONGS = [
    // folk song, in print by 1887
    {
      name: 'Red River Valley (simplified)',
      text: `
[Verse chords]
          | G           | D           | G      | G |
From this   valley they   say you are   going,   We will
| G                | G              | D      | D |
  miss your bright   eyes and sweet   smile,   For they
| G           | G          | C        | C |
  say you are   taking the   sunshine   That has
| D              | D          | G      | G |
  brightened our   pathway a-   while.

[Verse melody]
e|-----------------|-----------------|-----------------|-----------------|
B|-----------------|-0-------0---0---|-0-----------0---|-----------------|
G|-------------0---|-----------------|---------2-------|-2---0-----------|
D|---------0-------|-----------------|-----------------|-----------------|
A|-----------------|-----------------|-----------------|-----------------|
E|-----------------|-----------------|-----------------|-----------------|
           From this valley they       say you are       going,

e|-----------------|-----------------|-----------------|-----------------|
B|-----------------|-0-----------0---|-3-------1---0---|-----------------|
G|-------------0---|---------0-------|-----------------|-2---------------|
D|---------0-------|-----------------|-----------------|-----------------|
A|-----------------|-----------------|-----------------|-----------------|
E|-----------------|-----------------|-----------------|-----------------|
           We will   miss your bright  eyes and sweet    smile,

e|-----------------|-----------------|-----------------|-----------------|
B|---------3---1---|-0-------0-------|-------------0---|-3---1-----------|
G|-----------------|-------------2---|-0-------2-------|-----------------|
D|-----------------|-----------------|-----------------|-----------------|
A|-----------------|-----------------|-----------------|-----------------|
E|-----------------|-----------------|-----------------|-----------------|
           For they  say you are       taking the        sunshine

e|-----------------|-----------------|-----------------|-----------------|
B|-----------------|-----------------|---------0-------|-----------------|
G|-----------------|-------------0---|-2-----------2---|-0---------------|
D|---------2---2---|-0-------4-------|-----------------|-----------------|
A|-----------------|-----------------|-----------------|-----------------|
E|-----------------|-----------------|-----------------|-----------------|
           That has  brightened our    pathway a-        while.`.slice(1),
      bpm: 100,
      capo: 0,
      tuning: STANDARD_TUNING,
      strum: 0,
      use: 'all',
    },
    // words by John Newton, 1779. The tune, New Britain, is from the early 1800s
    {
      name: 'Amazing Grace (simplified)',
      text: `
[Verse chords]
   | G      | G          | C         | G |
A-   mazing   grace, how   sweet the   sound, that
| G       | G           | D   | D |
  saved a   wretch like   me!   I
| G        | G         | C      | G |
  once was   lost, but   now am   found, was
| G          | D     | G    | G |
  blind, but   now I   see.

[Verse melody]
e|-------------|-------------|-------------|-------------|-------------|
B|-------------|---------0---|-0-----------|-------------|-------------|
G|-------------|-0---------0-|---------2---|-0-----------|-------------|
D|---------0---|-------------|-------------|---------2---|-0-------0---|
A|-------------|-------------|-------------|-------------|-------------|
E|-------------|-------------|-------------|-------------|-------------|
           A-    mazing        grace, how    sweet the     sound, that

e|-------------|-------------|-------------|-------------|
B|---------0---|-0-----------|-3-----------|---------0---|
G|-0---------0-|---------2---|-------------|-------------|
D|-------------|-------------|-------------|-------------|
A|-------------|-------------|-------------|-------------|
E|-------------|-------------|-------------|-------------|
   saved a       wretch like   me!                   I

e|-------------|-------------|-------------|-------------|
B|-3-------0---|-0-----------|-------------|-------------|
G|-----------0-|---------2---|-0-----------|-------------|
D|-------------|-------------|---------2---|-0-------0---|
A|-------------|-------------|-------------|-------------|
E|-------------|-------------|-------------|-------------|
   once was      lost, but     now am        found, was

e|-------------|-------------|-------------|
B|---------0---|-0-----------|-------------|
G|-0---------0-|---------2---|-0-----------|
D|-------------|-------------|-------------|
A|-------------|-------------|-------------|
E|-------------|-------------|-------------|
   blind, but    now I         see.`.slice(1),
      bpm: 80,
      capo: 0,
      tuning: STANDARD_TUNING,
      strum: '3/4:6:0',
      use: 'all',
    },
    // English ballad, in print by the 1800s
    {
      name: 'Scarborough Fair',
      text: `
[Verse 1]
   | Am            | Am        | G           | Am |
O,   where are you   going? To   Scarborough   Fair,
| C        | Am          | D        | Am |
  Parsley,   sage, rose-   mary and   thyme.
    | Am        | C    | C               | G |
Re-   member me   to a   lass that lives   there,
    | Am       | G     | Em            | Am |
For   once she   was a   true lover of   mine.

[Verse 2]
| Am          | Am        | G       | Am |
  Tell her to   make me a   cambric   shirt,
| C        | Am          | D        | Am |
  Parsley,   sage, rose-   mary and   thyme,
      | Am      | C       | C       | G |
With-   out any   seam or   needle-   work,
    | Am        | G    | Em            | Am |
And   she shall   be a   true lover of   mine.`.slice(1),
      bpm: 100,
      capo: 0,
      tuning: STANDARD_TUNING,
      strum: '3/4:6:0',
      use: 'all',
    },
    // American folk song, collected in 1917
    {
      name: 'In the Pines',
      text: `
[Chorus]
       | A             | A                | D         | A |
In the   pines, in the   pines, where the   sun never   shines,
      | A                 | E         | A      | A |
And I   shivered when the   cold wind   blows.

[Verse]
       | A            | A           | D      | A |
Little   girl, little   girl, don't   lie to   me.
      | A       | E         | A      | A |
Where   did you   stay last   night?
  | A             | A                | D         | A |
I   stayed in the   pines, where the   sun never   shines,
      | A                 | E         | A      | A |
And I   shivered when the   cold wind   blows.`.slice(1),
      bpm: 90,
      capo: 0,
      tuning: STANDARD_TUNING,
      strum: '3/4:6:0',
      use: 'all',
    },
  ];

  // Scales to practice. They have their own list, so they stay out of the song list, and they can't be edited or deleted.
  // Each string is written "frets", low E first, for one position of the scale.
  const SCALES = (() => {
    const shapes = [
      ['Em pentatonic', '0 3|0 2|0 2|0 2|0 3|0 3', 1],
      ['Em pentatonic', '3 5|2 5|2 5|2 4|3 5|3 5', 2],
      ['Em pentatonic', '5 7|5 7|5 7|4 7|5 8|5 7', 3],
      ['Em pentatonic', '7 10|7 10|7 9|7 9|8 10|7 10', 4],
      ['Em pentatonic', '10 12|10 12|9 12|9 12|10 12|10 12', 5],
      ['Am pentatonic', '5 8|5 7|5 7|5 7|5 8|5 8', 1],
      ['Am pentatonic', '8 10|7 10|7 10|7 9|8 10|8 10', 2],
      ['Am pentatonic', '10 12|10 12|10 12|9 12|10 13|10 12', 3],
      ['Am pentatonic', '0 3|0 3|0 2|0 2|1 3|0 3', 4],
      ['Am pentatonic', '3 5|3 5|2 5|2 5|3 5|3 5', 5],
      ['C major', '|3|0 2 3|0 2|0 1|', 0],
      ['G major', '3|0 2 3|0 2 4|0 2|0 1 3|0 2 3', 0],
    ];

    return shapes.map(([scale, frets, position]) => {
      const up = frets
        .split('|')
        .flatMap((f, string) => (f ? f.split(' ').map(x => [string, +x]) : []));
      const notes = [...up, ...up.slice(0, -1).reverse()];
      const all = up.map(n => n[1]);

      return {
        id: `${scale} ${position}`,
        group: scale,
        name: `${scale}, ${position ? `position ${position}` : 'open position'} (frets ${Math.min(...all)}–${Math.max(...all)})`,
        bpm: 80,
        capo: 0,
        tuning: STANDARD_TUNING,
        strum: 0,
        events: notes.map((n, t) => ({ t, n: [n] })), // one note a beat, up and back down
        sections: [],
        bars: Math.ceil(notes.length / 4),
      };
    });
  })();

  // just the chords and tab, to tell whether two sheets differ only in their words
  const withoutWords = text =>
    text
      .split('\n')
      .map(l => l.trim().replace(/ +/g, ' '))
      .filter(l => !l || /^(?:\||\[|[A-Ge]\|)/.test(l))
      .join('\n');

  Object.assign(pickedShapes, store.get('roads.shapes', {}));

  let songs = store
    .get('roads.songs', STARTER_SONGS)
    .filter(q => q && (typeof q.text === 'string' || Array.isArray(q.events)))
    .map(q =>
      Array.isArray(q.tuning) && q.tuning.length === 6 ? q : { ...q, tuning: STANDARD_TUNING }
    );

  if (!songs.length) {
    songs = [...STARTER_SONGS];
  }

  // Songs saved before 2027 have the first starter song without its words, and not the other three. Add them once.
  if (store.get('roads.starters', 1) < 2) {
    const plain = STARTER_SONGS[0];

    for (const q of songs) {
      if (q.text && q.name === plain.name && withoutWords(q.text) === withoutWords(plain.text)) {
        q.text = plain.text;
      }
    }

    songs.push(...STARTER_SONGS.filter(q => !songs.some(z => z.name === q.name)));

    if (!store.get('roads.songs', []).length || store.set('roads.songs', songs)) {
      store.set('roads.starters', 2);
    }
  }

  for (const q of songs) {
    if (q.runs) {
      q.runs = q.runs
        .map(z => {
          const m = /^(\d+\|\d+\|\w+)\|(\d+)\|([DUB0-]+)$/.exec(z.k);

          if (m) {
            z.k = m[1] + '|' + m[3];
            z.v = +m[2];
          }

          delete z.st;
          delete z.pl;
          return z;
        })
        .sort((a, b) => a.d - b.d);
    }
  }

  // which list is showing, and where you are in it
  let onScales = store.get('roads.onScales', false) === true;
  const songList = () => (onScales ? SCALES : songs);
  const lastOpen = () =>
    Math.min(Math.max(0, +store.get(onScales ? 'roads.scale' : 'roads.song', 0) || 0), songList().length - 1);
  let currentSong = lastOpen();
  let song;
  let allEvents = [];
  let songEvents = [];
  let guitarProScore = null;

  let formPattern = '0';
  let foundPattern = '';
  let foundTime = '';
  const patternOf = s => writeRhythm(readRhythm(s.strum));
  const firstBeat = () => (+$('from').value - 1) * barBeats();
  const lastBeat = () => +$('to').value * barBeats();
  const barBeats = () => (isDrill() ? 4 : song.beats || 4);

  const SETTING_IDS = ['buzz', 'mode', 'speed', 'loop', 'click', 'lat'];
  const savedSettings = store.get('roads.settings', {});

  for (const k of SETTING_IDS) {
    if (k in savedSettings) {
      $(k)[$(k).type === 'checkbox' ? 'checked' : 'value'] = savedSettings[k];
    }
  }

  // phones take much longer than computers to pass sound along, so start them closer to right
  if (!('lat' in savedSettings) && matchMedia('(hover: none) and (pointer: coarse)').matches) {
    $('lat').value = 225;
  }

  const saveSettings = () => {
    store.set(
      'roads.settings',
      Object.fromEntries(
        SETTING_IDS.map(k => [k, $(k).type === 'checkbox' ? $(k).checked : $(k).value])
      )
    );
    $('speedo').textContent = $('speed').value + '%';
    $('lato').textContent = $('lat').value + ' ms';
  };

  // ==========================================================================
  // What is happening right now
  // ==========================================================================

  const STRING_NAMES = ['low E', 'A', 'D', 'G', 'B', 'high E'];

  // run state
  let isPlaying = false;
  let isFinished = false;
  let eventIndex = 0;
  let songPosition = -2;
  let startTime = 0;
  let pendingTake = null;
  let results = [];
  let hitFlashes = [];
  let muteUntil = 0;
  let lastClick = -99;
  let previousHit = null;
  let pausedAt = 0;

  const CHORD_BY_FRETS = {};

  for (const k in OPEN_CHORDS) {
    CHORD_BY_FRETS[
      parseFrets(OPEN_CHORDS[k])
        .map((f, s) => [s, f])
        .filter(x => x[1] >= 0)
        .join('|')
    ] = k;
  }

  let audioContext;
  let analyser;
  let fastAnalyser;
  let micStream;
  let onsetDetector;
  let sampleBuffer = new Float32Array(8192);
  let fastBuffer = new Float32Array(2048);

  const isWaitMode = () => $('mode').value !== 'time';
  const isDrill = () => $('mode').value === 'drill';
  const beatsPerSecond = () => (song.bpm * $('speed').value) / 6000;
  const eventLabel = e =>
    e.c ||
    e.b ||
    CHORD_BY_FRETS[
      e.n
        .slice()
        .sort((a, b) => a[0] - b[0])
        .join('|')
    ] ||
    (e.n.length === 1
      ? noteNamesFor(song.tuning)[(eventToMidi(e, song)[0] - (song.capo || 0)) % 12]
      : 'Notes');

  // What you heard, named the way the sheet would. Tuned down half a step, an E shape sounds like Eb but is still called E.
  const asWritten = (n, isChord) => {
    const m = /^([A-G][#b]?)(m?)$/.exec(n || '');

    if (!m) return n;
    const by = (song.capo || 0) + (isChord ? song.shift : 0);
    const names = isChord ? NOTE_NAMES : noteNamesFor(song.tuning);
    return names[(((pitchClassOf(m[1]) - by) % 12) + 12) % 12] + m[2];
  };

  // how long until event i is due, from the last chord you got right
  const gapBefore = i => (i ? (songEvents[i].t - songEvents[i - 1].t) / beatsPerSecond() : 0);
  const dueTime = i => (previousHit == null || !i ? null : previousHit + gapBefore(i));
  const micDelay = () => $('lat').value / 1000;

  const timingWord = d => (Math.abs(d) < 0.12 ? 'On time' : d > 0 ? 'Behind' : 'Ahead');

  const timingText = d =>
    Math.abs(d) < 0.095 ? 'on time' : Math.abs(d).toFixed(1) + ' s ' + (d > 0 ? 'behind' : 'ahead');

  const listenTime = i =>
    Math.min(
      0.2,
      Math.max(0.07, Math.min(gapBefore(i) || 9, songEvents[i + 1] ? gapBefore(i + 1) : 9) * 0.45)
    );

  const showMessage = (a, b = '') => {
    $('say1').textContent = a;
    $('say2').textContent = b;
  };

  // ==========================================================================
  // Opening, adding and editing songs
  // ==========================================================================

  // leave out notes on strings the tuning doesn't use
  const usedNotes = (n, tuning) => n.filter(([string]) => tuning[string] != null);

  function buildSong(source) {
    const beats = meterOf(readRhythm(source.strum).time).beats;
    const parsed = source.events
      ? source
      : parseText(source.text, {
          strum: source.strum || 0,
          use: source.use,
          perChord: source.perChord,
          bpm: source.bpm,
        });

    // Songs saved before the form filled in the tuning may still say Standard over a tab that says otherwise.
    const tuning =
      source.tuned || source.events || !isStandard(source.tuning)
        ? source.tuning
        : parsed.tabTuning || source.tuning;

    const steps = tuning.map((m, i) => (m == null ? null : m - STANDARD_TUNING[i])).filter(d => d != null);
    const onStrings = list =>
      tuning.includes(null)
        ? list
            .map(e => ({
              ...e,
              n: usedNotes(e.n, tuning),
              ...(e.full && { full: usedNotes(e.full, tuning) }),
            }))
            .filter(e => e.n.length)
        : list;
    const events = onStrings(parsed.events);

    return {
      ...source,
      beats,
      events,
      mutes: onStrings(parsed.mutes || []),
      bars: parsed.bars,
      sections: parsed.sections,
      // words go higher where a note has a slide, bend or other mark over it
      lyrics: (parsed.lyrics || []).map(l => ({
        ...l,
        high: events.some(e => e.marks && Math.abs(e.t - l.t) < 0.05),
      })),
      tuning,
      shift: steps.every(d => d === steps[0]) ? steps[0] : 0, // every string moved the same amount
    };
  }

  function openSong(index) {
    currentSong = index;
    store.set(onScales ? 'roads.scale' : 'roads.song', index);
    song = buildSong(songList()[index]);
    allEvents = song.events;

    const option = (s, k) => `<option value="${k}">${escapeHtml(s.name)}</option>`;

    $('song').innerHTML = onScales
      ? [...new Set(SCALES.map(s => s.group))]
          .map(
            g =>
              `<optgroup label="${g}">${SCALES.map((s, k) => (s.group === g ? option(s, k) : '')).join('')}</optgroup>`
          )
          .join('')
      : songs.map(option).join('');
    $('listname').textContent = onScales ? 'Scales' : 'Songs';
    $('song').ariaLabel = onScales ? 'Scale' : 'Song';
    $('edit').hidden = $('del').hidden = onScales;
    $('song').value = index;
    cancelDelete();

    fillDrillPickers();
    $('from').value = 1;
    $('to').value = $('to').max = $('from').max = song.bars || 1;
    fillPartPicker();

    const s = songList()[index];

    setStrumPattern(patternOf(s));

    if (editingIndex != null) {
      clearForm();
    }

    reset();
  }

  // The form below is for adding a song. It stays empty until you paste something or press Edit song.
  let editingIndex = null;

  function clearForm() {
    clearBuilder();
    foundPattern = foundTime = '';
    $('time').value = '4/4';
    setFormPattern('0');
    $('strumf').hidden = false;
    $('timel').hidden = false;
    editingIndex = null;
    guitarProScore = null;

    for (const k of ['text', 'songtitle', 'file']) {
      $(k).value = '';
    }

    $('bpm').value = 90;
    $('capo').value = 0;
    tuningPicked = false;
    setFormTuning(STANDARD_TUNING);
    $('use').value = 'all';
    $('text').readOnly = false;
    $('usel').hidden = $('trackl').hidden = $('perl').hidden = true;
    $('per').value = 'auto';
    $('loadh').textContent = 'Add a song';
    $('save').textContent = 'Save and play';
    $('clear').textContent = 'Clear';
    $('loadmsg').textContent = '';
  }

  // The tuning in the form. Like Strumming: pick one from the list, or change any string and it becomes "My own".
  let formTuning = STANDARD_TUNING;
  let tuningPicked = false; // chosen by hand, so a pasted sheet leaves it alone
  let onNewTuning = () => {};

  function setFormTuning(tuning, own) {
    formTuning = tuning;
    const key = tuning.join();
    const known = [...$('tuning').options].some(o => o.value === key);

    $('tuning').value = own || !known ? 'own' : key;
    $('strings').hidden = $('tuning').value === STANDARD_TUNING.join();

    // from 8 frets lower to 7 higher. Letters that come up twice say which is which
    $('strings').innerHTML = tuning
      .map((m, i) => {
        const s = STANDARD_TUNING[i];
        const names = noteNamesFor(tuning);
        const pitches = Array.from({ length: 16 }, (_, k) => s - 8 + k);

        if (m != null && !pitches.includes(m)) {
          pitches.push(m);
        }

        return `<label>${STRING_NAMES[i][0].toUpperCase() + STRING_NAMES[i].slice(1)}<select data-s="${i}" autocomplete="off">${pitches
          .map(p => {
            const twice = pitches.some(q => q !== p && (q - p) % 12 === 0);
            return `<option value="${p}"${p === m ? ' selected' : ''}>${names[p % 12]}${twice ? (p < s ? ', low' : ', high') : ''}</option>`;
          })
          .join('')}<option value=""${m == null ? ' selected' : ''}>Off</option></select></label>`;
      })
      .join('');
    onNewTuning();
  }

  function editSong(index) {
    const source = songs[index];

    clearForm();
    editingIndex = index;
    $('songtitle').value = source.name;
    $('bpm').value = source.bpm;
    $('capo').value = source.capo || 0;
    tuningPicked = true;
    setFormTuning(buildSong(source).tuning);

    $('text').value = source.text || '(Loaded from a Guitar Pro file)';
    $('text').readOnly = !source.text;
    $('use').value = source.use || 'all';
    setFormPattern(patternOf(source));
    foundPattern = source.text ? findStrumPattern(source.text) : '';
    foundTime = source.text ? findTime(source.text) : '';
    $('timel').hidden = !source.text;
    $('strumf').hidden =
      !source.text ||
      !parseText(source.text, {
        use: source.use,
      }).events.some(e => e.d);
    $('usel').hidden = !source.text || parseText(source.text).kind !== 'mixed';
    $('per').value = source.perChord || 1; // songs saved before this setting got one bar each
    $('perl').hidden = !source.text || !parseText(source.text, { use: source.use }).loose;
    $('loadh').textContent = 'Editing ' + source.name;
    $('save').textContent = 'Save changes';
    $('clear').textContent = 'Cancel';
  }

  // a message that clears itself, unless something else has been said since
  const showBriefly = (id, t) => {
    const e = $(id);
    e.textContent = t;
    clearTimeout(e.t_);
    e.t_ = setTimeout(() => {
      if (e.textContent === t) {
        e.textContent = '';
      }
    }, 7000);
  };

  function cancelDelete() {
    if ($('del').classList.contains('sure')) {
      $('delmsg').textContent = '';
    }

    $('del').classList.remove('sure');
    $('del').textContent = 'Delete song';
  }

  // ==========================================================================
  // Choosing which part of the song to play
  // ==========================================================================

  let dragStart = null;
  const songSections = () => (isDrill() ? [] : song.sections || []);

  const sectionAt = t => {
    let k = -1;
    songSections().forEach((q, i) => {
      if (q.t <= t + 0.01) {
        k = i;
      }
    });
    return k;
  };

  const sectionEnd = i =>
    (
      songSections()[i + 1] || {
        t: song.bars * barBeats(),
      }
    ).t;
  let shownSection = -2;

  function fillPartPicker() {
    const l = song.sections || [];
    $('part').innerHTML =
      '<option value="-1">Whole song</option>' +
      l.map((q, i) => `<option value="${i}">${escapeHtml(q.name)}</option>`).join('');
    syncPart();
  }

  function syncPart() {
    const l = song.sections || [];
    const a = (+$('from').value - 1) * barBeats();
    const b = +$('to').value * barBeats();
    const k = l.findIndex(
      (q, i) =>
        q.t === a &&
        (
          l[i + 1] || {
            t: song.bars * barBeats(),
          }
        ).t === b
    );

    $('part').value = k;
    $('partl').hidden = isDrill() || l.length < 2;
  }

  // ==========================================================================
  // One-minute chord drill
  // ==========================================================================

  const COMMON_CHORDS =
    'G Cadd9 Em7 D C Em Am A E F Dm Bm A7 B7 D7 E7 G7 C7 Am7 Dm7 Fmaj7 Cmaj7 Dsus4 Asus2'.split(
      ' '
    );

  function drillEvents() {
    return Array.from(
      {
        length: 240,
      },
      (_, i) => {
        const c = $(i % 2 ? 'dB' : 'dA').value;
        return {
          t: i * 4,
          c,
          n: chordShape(c)
            .map((f, s) => [s, f])
            .filter(x => x[1] >= 0),
        };
      }
    );
  }

  function fillDrillPickers() {
    const own = [...new Set(allEvents.map(e => e.c).filter(Boolean))];
    const l = [...new Set([...own, ...COMMON_CHORDS])];
    const sv = store.get('roads.drill', []);
    for (const [k, i] of [
      ['dA', 0],
      ['dB', 1],
    ]) {
      $(k).innerHTML = l.map(c => `<option>${escapeHtml(c)}</option>`).join('');
      $(k).value = l.includes(sv[i]) ? sv[i] : l[i];
    }
  }

  const drillTally = () => {
    const g = results.filter(q => q && q.ok).slice(1);
    return {
      all: g.length,
      clean: g.filter(q => !q.tries && !q.buzz).length,
    };
  };

  function finishDrill() {
    isPlaying = false;
    isFinished = true;
    pendingTake = null;
    $('play').textContent = 'Start again';
    const t = drillTally();
    const k = [$('dA').value, $('dB').value].sort().join(' / ');
    const h = store.get('roads.drillBest', {});
    const old = h[k];

    if (!(old >= t.clean)) {
      h[k] = t.clean;
    }

    store.set('roads.drillBest', h);

    $('done').innerHTML =
      `<div class="big">${t.clean}</div><div>clean ${t.clean === 1 ? 'switch' : 'switches'} between ${escapeHtml($('dA').value)} and ${escapeHtml($('dB').value)} in a minute</div><div class="two2"><span>All switches <b>${t.all}</b></span><span>Your best <b>${Math.max(t.clean, old || 0)}</b></span></div><div>${old == null ? 'That sets your starting point.' : t.clean > old ? `New best. It was ${old}.` : t.clean === old ? 'You matched your best.' : ''}</div><button class="go" id="again">Go again</button>`;

    $('done').hidden = false;
    $('again').onclick = () => {
      reset();
      startPlaying();
    };
    showMessage('Done');
  }

  // ==========================================================================
  // Playing, pausing and starting over
  // ==========================================================================

  function reset() {
    let a = Math.max(1, +$('from').value || 1);
    let b = Math.max(a, +$('to').value || 1);

    songEvents = isDrill()
      ? drillEvents()
      : allEvents.filter(e => e.t >= (a - 1) * barBeats() - 0.01 && e.t < b * barBeats() - 0.01);
    dragStart = null;
    $('drill').hidden = !isDrill();
    document.querySelectorAll('.nd').forEach(x => (x.hidden = isDrill()));
    $('pat').hidden = isDrill();
    syncPart();

    showBest();
    isPlaying = isFinished = false;
    eventIndex = 0;
    pendingTake = null;
    results = songEvents.map(() => null);
    hitFlashes = [];
    lowestSpeed = +$('speed').value;
    songPosition = (songEvents[0] ? songEvents[0].t : 0) - (isWaitMode() ? 0 : 0);
    lastClick = -99;
    previousHit = null;
    pausedAt = 0;
    $('done').hidden = true;
    $('play').textContent = 'Start';
    drawChordRow();
    updateSign();

    showMessage('Ready', micStream ? 'Press Start.' : 'Turn the mic on,\nthen press Start.');
  }

  function startAudio() {
    audioContext = audioContext || new (window.AudioContext || webkitAudioContext)();
    audioContext.resume();
    return audioContext;
  }

  function startPlaying() {
    stopDelayTest();
    if (!songEvents.length) return showMessage('Nothing to play', 'Load a tab below.');
    startAudio();

    if (isFinished) {
      reset();
    }

    if (isWaitMode() && !micStream) {
      return showMessage('Mic is off', 'Turn it on, or switch to Hero to play without a rating.');
    }

    if ($('tune').ariaPressed === 'true') {
      $('tune').click();
    }

    isPlaying = !isPlaying;

    if (previousHit != null || dragStart != null) {
      if (isPlaying) {
        const g = audioContext.currentTime - pausedAt;
        if (previousHit != null) {
          previousHit += g;
        }

        if (dragStart != null) {
          dragStart += g;
        }
      } else {
        pausedAt = audioContext.currentTime;
      }
    }

    $('play').textContent = isPlaying ? 'Pause' : 'Resume';

    if (isPlaying) {
      if (!isWaitMode()) {
        // count in one bar, or two when the bars are short
        const lead = results.some(Boolean) ? 0 : barBeats() * Math.ceil(3 / barBeats());
        songPosition -= lead;
        startTime = audioContext.currentTime - songPosition / beatsPerSecond();
        lastClick = Math.ceil(songPosition) - 1;
      }

      showMessage(
        isWaitMode() ? 'Go' : 'Count in',
        isWaitMode()
          ? isDrill()
            ? dragStart == null
              ? 'Your minute starts when you play the first chord.'
              : ''
            : previousHit == null
              ? 'Take your time on the first chord.'
              : ''
          : ''
      );
    } else {
      showMessage('Paused');
    }
  }

  function pausePlaying() {
    isPlaying = false;
    pendingTake = null;
    pausedAt = audioContext.currentTime;
    $('play').textContent = 'Resume';
    showMessage('Paused', 'Close the tuner or press Resume to go on.');
  }

  // ==========================================================================
  // Scores kept with each song
  // ==========================================================================

  // A pass is compared with passes of the same bars, mode and strum pattern. Speed counts toward the record: the same score
  // at a faster speed always wins, and a faster pass can win with a slightly lower score, but not with a sloppy one.
  const passWorth = q => q.p * q.p * q.v;
  const passSetup = () => [$('from').value, $('to').value, $('mode').value, strumPattern].join('|');
  const matchingPasses = () => (songList()[currentSong].runs || []).filter(q => q.k === passSetup());
  const lateText = a => (a == null ? '' : Math.abs(a) < 0.095 ? 'on time' : timingText(a));

  const bestPass = l =>
    l.length ? l.reduce((a, b) => (passWorth(b) > passWorth(a) ? b : a)) : null;
  const describePass = q => `${q.p}% at ${q.v}% speed${q.a != null ? `, ${lateText(q.a)}` : ''}`;

  // ==========================================================================
  // Roads you can earn
  // ==========================================================================

  // 100% on a whole song of 30 bars or more. earnedSongs.a holds songs done at 70% speed or faster, earnedSongs.f at full speed.
  const MIN_BARS_TO_EARN = 30;
  const ROAD_GOALS = {
    wood: ['a', 1],
    red: ['f', 1],
    gold: ['f', 10],
    rainbow: ['f', 50],
    space: ['f', 100],
  };

  const cleanIdList = v =>
    [
      ...new Set(
        (Array.isArray(v) ? v : []).filter(x => typeof x === 'string' && /^[0-9a-z]{1,14}$/.test(x))
      ),
    ].slice(0, 5000);

  let earnedSongs = (q => ({
    a: cleanIdList(q.a),
    f: cleanIdList(q.f),
  }))(store.get('roads.earned', {}));
  let lowestSpeed = 100;

  const isRoadOpen = k =>
    k === 'original' ||
    (Object.hasOwn(ROAD_GOALS, k) && earnedSongs[ROAD_GOALS[k][0]].length >= ROAD_GOALS[k][1]);

  // the same song counts once, whatever it's called and however it's strummed
  function songId(songData) {
    let h = 5381;
    let h2 = 52711;
    let last = '';

    for (const e of songData.events) {
      const x =
        Math.floor(e.t / (songData.beats || 4) + 0.001) +
        ':' +
        (e.full || e.n).map(n => n.join('f')).join('.');
      if (x === last) continue;
      last = x;

      for (let i = 0; i < x.length; i++) {
        h = ((h * 33) ^ x.charCodeAt(i)) >>> 0;
        h2 = (h2 * 31 + x.charCodeAt(i)) >>> 0;
      }
    }

    return h.toString(36) + h2.toString(36);
  }

  const songCounts = q => q.bars >= MIN_BARS_TO_EARN && q.events.length >= MIN_BARS_TO_EARN;

  function recordEarned(earnedOn, speed) {
    const was = Object.keys(ROAD_GOALS).filter(isRoadOpen);
    const n0 = earnedSongs.a.length + earnedSongs.f.length;

    if (!songCounts(earnedOn) || speed < 70)
      return {
        fresh: [],
        more: false,
      };
    const id = songId(earnedOn);

    if (!earnedSongs.a.includes(id)) {
      earnedSongs.a.push(id);
    }

    if (speed >= 100 && !earnedSongs.f.includes(id)) {
      earnedSongs.f.push(id);
    }

    store.set('roads.earned', earnedSongs);
    updateRoadPicker();
    return {
      fresh: Object.keys(ROAD_GOALS).filter(k => isRoadOpen(k) && !was.includes(k)),
      more: earnedSongs.a.length + earnedSongs.f.length > n0,
    };
  }

  const nextRoad = () => Object.keys(ROAD_GOALS).find(k => !isRoadOpen(k));

  function setRoad(id) {
    if (!(id === 'original' || (Object.hasOwn(ROADS, id) && isRoadOpen(id)))) {
      id = 'original';
    }

    currentRoad = id === 'original' ? ORIGINAL_ROAD : ROADS[id];
    store.set('roads.road', id);
    $('rd').value = id;
  }

  const goalText = k => {
    const [b, n] = ROAD_GOALS[k];
    return n > 1
      ? `${earnedSongs[b].length} of ${n} songs at full speed`
      : b === 'a'
        ? '1 song at 70% speed'
        : '1 song at full speed';
  };

  // the picker stays out of sight until the first road is earned
  function updateRoadPicker() {
    const chosen = store.get('roads.road', 'original');
    const ids = Object.keys(ROAD_GOALS);

    $('rd').innerHTML = ['original', ...ids]
      .map(
        id =>
          `<option value="${id}"${isRoadOpen(id) ? '' : ' disabled'}>${escapeHtml((ROADS[id] || ORIGINAL_ROAD).name)}${isRoadOpen(id) ? '' : ` (${goalText(id)}, 100%)`}</option>`
      )
      .join('');
    $('rd').value = isRoadOpen(chosen) ? chosen : 'original';
    $('rd').hidden = !ids.some(isRoadOpen);
    placeTop();
  }

  const scaleRuns = () => Object.fromEntries(SCALES.filter(q => q.runs).map(q => [q.id, q.runs]));
  const saveScaleRuns = () => store.set('roads.scaleRuns', scaleRuns());

  // each setup keeps two passes: the record and the latest one
  function savePass(percent, averageLate) {
    const old = matchingPasses();
    const record = bestPass(old);
    const now = {
      k: passSetup(),
      p: percent,
      v: +$('speed').value,
      a: averageLate == null ? null : Math.round(averageLate * 100) / 100,
      d: Date.now(),
    };
    const pr = !record || passWorth(now) > passWorth(record);

    const played = songList()[currentSong];

    played.runs = [
      ...(played.runs || []).filter(q => q.k !== now.k),
      ...(pr ? [] : [record]),
      now,
    ].slice(-200);

    if (onScales) {
      saveScaleRuns();
    } else {
      store.set('roads.songs', songs);
    }

    showBest();
    return {
      now,
      rec: record,
      pr: !!record && pr,
      last: old.at(-1),
    };
  }

  function showBest() {
    const q = isDrill() ? null : bestPass(matchingPasses());
    $('pb').textContent = q ? `Record: ${describePass(q)}` : '';
  }

  function finish() {
    isPlaying = false;
    isFinished = true;
    $('play').textContent = 'Start again';

    const graded = results.filter(Boolean);

    if (!micStream || !graded.length) {
      if ($('loop').checked) {
        reset();
        return startPlaying();
      }

      return showMessage('Done', micStream ? '' : 'Turn the mic on to get a rating.');
    }

    const percent = Math.round(results.reduce((a, r) => a + (r ? r.pts : 0), 0) / results.length);
    const byChord = {};

    songEvents.forEach((e, i) => {
      const k = eventLabel(e);
      const b = (byChord[k] = byChord[k] || [0, 0]);
      b[0] += results[i] ? results[i].pts : 0;
      b[1]++;
    });

    const offsets = results.filter(r => r && r.time != null).map(r => r.dt);
    const averageOffset = offsets.length
      ? offsets.reduce((a, b) => a + b, 0) / offsets.length
      : null;
    const averageText =
      averageOffset == null
        ? ''
        : Math.abs(averageOffset) < 0.095
          ? 'On tempo on average'
          : `${timingText(averageOffset)} on average`;

    // songs with both kinds get a score for each: strums are chords, plucks are one or two notes at a time
    const scoreFor = f => {
      const v = results.filter((q, i) => f(songEvents[i])).map(q => (q ? q.pts : 0));
      return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
    };

    const isStrum = e => !!e.c || e.n.length > 2;
    const strumScore = scoreFor(isStrum);
    const pluckScore = scoreFor(e => !isStrum(e));
    const both = strumScore != null && pluckScore != null;

    const log = savePass(percent, isWaitMode() ? averageOffset : null);

    const lateFor = f => {
      const v = results.filter((q, i) => q && q.time != null && f(songEvents[i])).map(q => q.dt);
      return isWaitMode() && v.length
        ? `<small>${lateText(v.reduce((a, b) => a + b, 0) / v.length)}</small>`
        : '';
    };

    const whole = +$('from').value === 1 && +$('to').value === song.bars;
    const earned =
      percent === 100 && whole
        ? recordEarned(song, lowestSpeed)
        : {
            fresh: [],
            more: false,
          };
    const newRoad = earned.fresh.at(-1);
    const upNext = nextRoad();

    if ($('loop').checked) {
      reset();
      startPlaying();

      if (newRoad) {
        return showMessage(
          'New road!',
          `You earned ${earned.fresh.map(k => ROADS[k].name).join(' and ')}. Pick it at the top, beside the theme.`
        );
      }

      return showMessage(
        log.pr ? `New record: ${percent}%` : 'Last pass: ' + percent + '%',
        [
          both ? `Strumming ${strumScore}%, plucking ${pluckScore}%` : '',
          averageText,
          log.pr
            ? `It was ${log.rec.p}% at ${log.rec.v}% speed`
            : log.rec
              ? `Your record is ${log.rec.p}% at ${log.rec.v}% speed`
              : '',
        ]
          .filter(Boolean)
          .join('. ')
      );
    }

    const pbMsg = !log.rec
      ? '<div>That sets your record for this song.</div>'
      : `<div class="pr">${log.pr ? `<b>New record!</b> It was ${describePass(log.rec)}.` : passWorth(log.now) === passWorth(log.rec) ? 'You matched your record.' : `Your record is ${describePass(log.rec)}.`}</div>${log.last.d !== log.rec.d ? `<div>Last time you got ${describePass(log.last)}.</div>` : ''}`;

    const off = results
      .filter(r => r && r.ok && r.dt != null)
      .map(r => r.dt)
      .sort((a, b) => a - b);
    const mid = off.length ? Math.round(off[off.length >> 1] * 1000) : null;

    const first = results.filter(r => r && r.ok && (isWaitMode() ? r.tries === 0 : true)).length;

    const avg = k => {
      const v = results
        .map(r => (r && r[k] != null ? r[k] : k === 'notes' ? 0 : null))
        .filter(x => x != null);
      return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
    };

    const tm = avg('time');

    const played = results.filter((q, i) => q && q.ok && songEvents[i].n.length > 1);
    const cents = median(
      results
        .filter(q => q && q.ok)
        .map(q => q.off)
        .filter(x => x != null)
    );
    const tuneMsg =
      cents != null && Math.abs(cents) >= 15
        ? `<div>Your guitar sounds about ${Math.abs(Math.round(cents / 5) * 5)} cents ${cents < 0 ? 'flat' : 'sharp'}. Check the tuner.</div>`
        : '';

    const two = `<div class="two2"><span>Right notes <b>${avg('notes')}%</b></span>${$('buzz').value !== '99' && played.length ? `<span>Buzz-free <b>${Math.round((played.filter(q => !q.buzz).length / played.length) * 100)}%</b></span>` : ''}${tm != null ? `<span>Timing <b>${tm}%</b></span>` : ''}</div>`;

    // each chord change, slowest first
    const ch = {};

    results.forEach((q, i) => {
      if (i && q && q.time != null && eventLabel(songEvents[i - 1]) !== eventLabel(songEvents[i])) {
        const k = eventLabel(songEvents[i - 1]) + ' to ' + eventLabel(songEvents[i]);
        (ch[k] = ch[k] || []).push(q.dt);
      }
    });

    const cl = Object.entries(ch)
      .map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const mx = Math.max(1, ...cl.map(c => Math.abs(c[1])));

    const slow = cl
      .map(
        ([k, d]) =>
          `<li class="c"><b>${escapeHtml(k)}</b><span><i data-w="${Math.max(3, (Math.abs(d) / mx) * 100)}"></i></span><span>${timingText(d)}</span></li>`
      )
      .join('');

    const unl = newRoad
      ? `<div class="unl"><span><b>New road:</b> ${earned.fresh.map(k => escapeHtml(ROADS[k].name)).join(' and ')}</span><button id="useroad">Use ${escapeHtml(ROADS[newRoad].name)}</button></div>${upNext ? `<div>Next up is ${escapeHtml(ROADS[upNext].name)}: 100% on ${ROAD_GOALS[upNext][1] > 1 ? ROAD_GOALS[upNext][1] + ' whole songs' : 'a whole song'} at full speed.</div>` : '<div>That’s every road there is!</div>'}`
      : earned.more && upNext && ROAD_GOALS[upNext][1] > 1
        ? `<div>${earnedSongs.f.length} of ${ROAD_GOALS[upNext][1]} songs toward ${escapeHtml(ROADS[upNext].name)}.</div>`
        : '';

    $('done').innerHTML =
      `<div class="big">${percent}%</div>${unl}<div>${first} of ${results.length} ${isWaitMode() ? 'right on the first try' : 'hit'}${!isWaitMode() && mid != null ? `. Usually ${Math.abs(mid) < 25 ? 'right on the beat' : Math.abs(mid) + ' ms ' + (mid > 0 ? 'late' : 'early')}` : ''}.</div>${tuneMsg}${isWaitMode() && averageText ? `<div>${averageText}</div>` : ''}${both ? `<div class="two2"><span>Strumming <b>${strumScore}%</b>${lateFor(isStrum)}</span><span>Plucking <b>${pluckScore}%</b>${lateFor(e => !isStrum(e))}</span></div>` : ''}${pbMsg}${two}<ul>${
        isWaitMode()
          ? slow
          : Object.entries(byChord)
              .map(([k, b]) => [k, Math.round(b[0] / b[1])])
              .sort((a, b) => a[1] - b[1])
              .slice(0, 6)
              .map(
                ([k, p]) =>
                  `<li><b>${escapeHtml(k)}</b><span><i data-w="${Math.max(3, p)}"></i></span><span>${p}%</span></li>`
              )
              .join('')
      }</ul><button class="go" id="again">Go again</button>`;

    // the site's security policy blocks inline styles in HTML, so the bars get their width here
    $('done')
      .querySelectorAll('[data-w]')
      .forEach(x => (x.style.width = x.dataset.w + '%'));

    if (newRoad) {
      $('useroad').onclick = () => {
        setRoad(newRoad);
        $('useroad').textContent = 'Road changed';
        $('useroad').disabled = true;
      };
    }

    $('done').hidden = false;
    $('again').onclick = () => {
      reset();
      startPlaying();
    };
    showMessage('Done');
  }

  // ==========================================================================
  // Chord diagrams
  // ==========================================================================

  const fretsOf = e => {
    const f = Array(6).fill(-1);
    (e.full || e.n).forEach(([s, v]) => (f[s] = v));
    return f;
  };

  function diagram(frets, fingerNumbers, hot = [], bass = -1) {
    const hi = frets.filter(v => v > 0);
    const firstFret = hi.length && Math.max(...hi) > 4 ? Math.min(...hi) : 1;
    const stringX = i => 18 + i * 15.5;
    const Y = v => 18 + v * 24;

    let g = `<g stroke="#fff" stroke-width="1.5">`;

    for (let i = 0; i < 6; i++) {
      g += `<path d="M${stringX(i)} 18V114"/>`;
    }

    for (let i = 0; i < 5; i++) {
      g += `<path d="M18 ${Y(i)}H95.5" stroke-width="${i || firstFret > 1 ? 1.5 : 4}"/>`;
    }

    if (bass >= 0) {
      g += `<path d="M${stringX(bass)} 18V114" stroke="var(--mv)" stroke-width="6"/>`;
    }

    g += '</g><g fill="#fff" font-size="12" text-anchor="middle" font-weight="800">';
    frets.forEach((v, i) => {
      const flat =
        fingerNumbers[i] &&
        fingerNumbers.filter((f, k) => f === fingerNumbers[i] && frets[k] === v).length > 1;
      if (hot[i] && !flat && v > 0 && v - firstFret < 4) {
        g += `<circle cx="${stringX(i)}" cy="${Y(v - firstFret) + 12}" r="10.2" fill="var(--sign2)" stroke="var(--mv)" stroke-width="1.7"/>`;
      }
    });

    // one finger flat across several strings: one long shape over all of them
    const barre = {};

    frets.forEach((v, i) => {
      const f = fingerNumbers[i];

      if (f && v > 0 && v - firstFret < 4) {
        const b = (barre[f] ??= { v, from: i, to: i, hot: hot[i] });
        b.to = b.v === v ? i : b.to;
      }
    });

    for (const [f, b] of Object.entries(barre)) {
      if (b.to === b.from) {
        delete barre[f];
        continue;
      }

      const left = stringX(b.from) - 7.6;
      const y = Y(b.v - firstFret) + 12;

      g +=
        `<rect x="${left}" y="${y - 7.6}" width="${stringX(b.to) - left + 7.6}" height="15.2" rx="7.6"${b.hot ? ' fill="var(--mv)"' : ''}/>` +
        `<text x="${(stringX(b.from) + stringX(b.to)) / 2}" y="${y + 4.5}" fill="${b.hot ? '#2b1410' : 'var(--sign)'}">${f}</text>`;
    }

    frets.forEach((v, i) => {
      const own = barre[fingerNumbers[i]];

      if (own && own.v === v) return;
      const y = Y(v - firstFret) + 12;
      const h = hot[i];
      g +=
        v <= 0
          ? `<text x="${stringX(i)}" y="12">${v ? '×' : '○'}</text>`
          : v - firstFret < 4
            ? `<circle cx="${stringX(i)}" cy="${y}" r="7.6"${h ? ' fill="var(--mv)"' : ''}/>` +
              (fingerNumbers[i]
                ? `<text x="${stringX(i)}" y="${y + 4.5}" fill="${h ? '#2b1410' : 'var(--sign)'}">${fingerNumbers[i]}</text>`
                : '')
            : '';
    });

    return g + (firstFret > 1 ? `<text x="6" y="34">${firstFret}</text>` : '') + '</g>';
  }

  // ==========================================================================
  // The row of chord changes
  // ==========================================================================

  let chordRow = [];
  let rowIndexOf = [];
  let flyingNotes = [];

  // collapse repeats, then find the shortest loop
  function drawChordRow() {
    const seq = [];
    const sections = songSections();
    const here = songEvents[Math.min(eventIndex, songEvents.length - 1)];

    shownSection = here ? sectionAt(here.t) : -1;
    const sectionIndex = shownSection;
    const nx = sections[sectionIndex + 1];

    $('rowh').hidden = !sections[sectionIndex];

    if (sections[sectionIndex]) {
      $('rowh').innerHTML =
        `<b>${escapeHtml(sections[sectionIndex].name)}</b>${nx && songEvents.some(e => e.t >= nx.t) ? ` then ${escapeHtml(nx.name)}` : ''}`;
    }

    rowIndexOf = songEvents.map(e => {
      if (sectionAt(e.t) !== sectionIndex) return -1;
      if (
        (e.n.length > 1 || e.b) &&
        (!seq.length ||
          eventLabel(seq.at(-1)) !== eventLabel(e) ||
          fretsOf(seq.at(-1)).join() !== fretsOf(e).join())
      ) {
        seq.push(e);
      }

      return seq.length - 1;
    });

    const k = seq.map(e => eventLabel(e) + fretsOf(e));
    let n = k.length;

    for (let p = 2; p <= k.length / 2; p++) {
      if (k.every((x, i) => x === k[i % p])) {
        n = p;
        break;
      }
    }

    const looped = n < k.length || $('loop').checked || n <= 8;

    chordRow = seq.slice(0, Math.min(n, 40));
    rowIndexOf = rowIndexOf.map(i => (i < 0 ? -1 : i % n));

    const FN = ['', 'pointer', 'middle', 'ring', 'pinky'];
    const spot = (f, g, n) =>
      f
        .map((v, i) => (g[i] === n && v > 0 ? i + ':' + v : ''))
        .filter(Boolean)
        .join();

    const step = (a, b) => {
      const f = fretsOf(a);
      const g = fingers(f);
      const F = fretsOf(b);
      const G = fingers(F);
      const keep = [1, 2, 3, 4].filter(n => spot(f, g, n) && spot(f, g, n) === spot(F, G, n));
      const mv = [1, 2, 3, 4].some(n => spot(F, G, n) && !keep.includes(n));

      return {
        keep,
        hot: G.map(n => n && !keep.includes(n)),
        txt:
          f.join() === F.join()
            ? ''
            : keep.length
              ? 'Keep ' + keep.map(n => FN[n]).join(' and ') + (mv ? '' : ' down')
              : '',
      };
    };

    const arrow = t =>
      `<div class="ar${t ? (t.length > 20 ? ' lg' : '') : ' no'}"><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M3 10H29M21 3L31 10L21 17" fill="none" stroke="currentColor" stroke-width="4"/></svg>${t ? `<span>${t}</span>` : ''}</div>`;

    $('rowkey').hidden = chordRow.length < 2;
    $('rowin').innerHTML = chordRow.length
      ? chordRow
          .map((e, i) => {
            const pr = i ? chordRow[i - 1] : looped && chordRow.length > 1 ? chordRow.at(-1) : null;
            const st = pr ? step(pr, e) : null;
            return (
              (i ? arrow(st.txt) : '') +
              `<div class="cd" data-i="${i}"><b>${escapeHtml(eventLabel(e))}</b><svg viewBox="0 0 104 116" aria-hidden="true">${diagram(fretsOf(e), fingers(fretsOf(e)), st ? st.hot : [])}</svg></div>`
            );
          })
          .join('') +
        (looped && chordRow.length > 1
          ? arrow(
              (q => (q ? q + ', back' : 'Back') + ' to ' + escapeHtml(eventLabel(chordRow[0])))(
                step(chordRow.at(-1), chordRow[0]).txt
              )
            )
          : '')
      : '<p>This one is single notes, so there are no chords to show.</p>';
    markChordRow();
  }

  function markChordRow() {
    const k = rowIndexOf[Math.min(eventIndex, songEvents.length - 1)];
    document.querySelectorAll('#rowin .cd').forEach((d, i) => {
      const on = i === k;
      if (on !== d.classList.contains('on')) {
        d.classList.toggle('on', on);
        if (on && !$('row').hidden) {
          const b = $('rowin');
          b.scrollLeft = d.offsetLeft - b.clientWidth / 2 + d.offsetWidth / 2;
        }
      }
    });
  }

  // ==========================================================================
  // Strum pattern
  // ==========================================================================

  // is this the same chord strummed again? Bass notes in between don't count
  const isSameChordAgain = i => {
    if (!i || !songEvents[i].c || !songEvents[i].d) return false;
    let k = i - 1;
    while (k >= 0 && songEvents[k].b === songEvents[i].c) {
      k--;
    }

    return k >= 0 && songEvents[k].c === songEvents[i].c;
  };

  const PATTERN_SYMBOLS = {
    D: '↓',
    U: '↑',
    B: 'B',
    X: '×',
    '-': '·',
  };
  const PATTERN_WORDS = {
    D: 'down',
    U: 'up',
    B: 'bass note',
    X: 'muted strum',
    '-': 'nothing',
  };
  // what you say out loud at each spot in a bar
  function countLabels({ time, spots }) {
    const meter = meterOf(time);
    const each = spots / meter.beats;

    return Array.from({ length: spots }, (_, i) => {
      if (meter.threes) {
        return each === 3 ? String(i + 1) : i % 2 ? '&amp;' : String(i / 2 + 1);
      }

      const part = i % each;
      const say = {
        2: ['&amp;'],
        3: ['&amp;', 'a'],
        4: ['e', '&amp;', 'a'],
      }[each];

      return part ? (say ? say[part - 1] : '·') : String(i / each + 1);
    });
  }

  let strumPattern = '0';
  let rhythmNow = readRhythm(0);
  let shownBar = 0;

  function setStrumPattern(p) {
    strumPattern = String(p);
    rhythmNow = readRhythm(p);
    shownBar = 0;
    drawPattern();
  }

  // the bar of the pattern you are in, under the message at the top
  function drawPattern() {
    const { spots, pattern } = rhythmNow;
    const labels = countLabels(rhythmNow);

    $('pat').innerHTML = [...pattern.slice(shownBar * spots, (shownBar + 1) * spots)]
      .map((c, i) => `<i><b>${PATTERN_SYMBOLS[c]}</b>${labels[i]}</i>`)
      .join('');
    $('pat').classList.toggle('many', spots > 8);
  }

  // A few common patterns for each time. Anything else goes in "My own".
  const PRESETS = {
    '4/4:8': ['D---D---', 'D-D-D-D-', 'D-D-DUD-', 'D-DU-UDU', 'DUDUDUDU', 'B-D-D-D-', 'B-D-B-D-'],
    '3/4:6': ['D-D-D-', 'D-DUDU', 'B-D-D-'],
    '6/8:6': ['D--D--', 'D-DUDU'],
  };

  // the pattern in the song form. It only counts once the song is saved.
  function setFormPattern(p) {
    formPattern = writeRhythm(readRhythm(p));

    const rhythm = readRhythm(formPattern);
    const { time, spots, pattern } = rhythm;
    const meter = meterOf(time);
    const usual = [...$('time').options].some(o => o.value === time);
    const down = 'D' + '-'.repeat(spots / meter.beats - 1);
    // every ready-made pattern for this time. Picking one also sets how fast its smallest strums are
    const presets = meter.splits.flatMap(x =>
      (PRESETS[`${time}:${x.spots}`] || []).map(v =>
        writeRhythm({ time, spots: x.spots, pattern: v })
      )
    );
    const downs = writeRhythm({ time, spots, pattern: down.repeat(meter.beats) });

    if (!presets.includes(downs)) {
      presets.unshift(downs);
    }

    $('time').value = usual && $('time').value !== 'other' ? time : 'other';
    $('timeo').hidden = $('time').value !== 'other';
    [$('timea').value, $('timeb').value] = time.split('/');

    $('strum').innerHTML =
      '<option value="">Once per chord</option>' +
      presets
        .map(v => `<option value="${v}">${[...readRhythm(v).pattern].join(' ')}</option>`)
        .join('') +
      '<option value="own">My own</option>';
    $('strum').value = !pattern ? '' : presets.includes(formPattern) ? formPattern : 'own';

    $('slotw').hidden = !pattern;
    $('split').innerHTML = meter.splits
      .map(x => `<option value="${x.spots}">${x.name}</option>`)
      .join('');
    $('split').value = spots;
    $('pbars').value = Math.max(1, pattern.length / spots);

    const labels = countLabels(rhythm);
    const each = spots / meter.beats;

    $('slots').innerHTML = Array.from({ length: pattern.length / spots }, (_, bar) => {
      const row = [...pattern.slice(bar * spots, (bar + 1) * spots)].map((c, i) => {
        const say = labels[i].replace('&amp;', 'and');
        return `<button type="button" data-k="${bar * spots + i}"${i % each ? '' : ' class="beat"'} aria-label="${pattern.length > spots ? `Bar ${bar + 1}, ` : ''}beat ${Math.floor(i / each) + 1}, ${say}: ${PATTERN_WORDS[c]}"><b>${PATTERN_SYMBOLS[c]}</b>${labels[i]}</button>`;
      });
      return `<div class="pbar">${row.join('')}</div>`;
    }).join('');

    drawBarPicture(rhythm);
  }

  // the little picture in the "?" next to Strumming
  function drawBarPicture(rhythm) {
    const meter = meterOf(rhythm.time);
    const base = { time: rhythm.time, spots: meter.splits[0].spots };
    const labels = countLabels(base);
    const each = base.spots / meter.beats;

    $('barpic').style.gridTemplateColumns = `repeat(${base.spots}, minmax(0, 1fr))`;
    $('barpic').innerHTML =
      `<b>One bar of ${rhythm.time}</b>` +
      `<i>beat</i>`.repeat(meter.beats) +
      labels.map(x => `<u>${x}</u>`).join('');
    $('barpic')
      .querySelectorAll('i')
      .forEach(x => (x.style.gridColumn = `span ${each}`));
    $('barpic').setAttribute(
      'aria-label',
      `One bar of ${rhythm.time} has ${meter.beats} ${meter.beats === 1 ? 'beat' : 'beats'}, counted ${labels.join(' ').replace(/&amp;/g, 'and')}.`
    );
  }

  // change the time, how finely it is split, or how many bars it runs, keeping the strums that still fit
  function reshapePattern(change) {
    const old = readRhythm(formPattern);
    const next = { ...old, ...change };
    const splits = meterOf(next.time).splits;

    if (!splits.some(x => x.spots === next.spots)) {
      next.spots = splits[0].spots;
    }

    if (old.pattern) {
      const bars = change.bars || (change.time ? 1 : old.pattern.length / old.spots);
      const from = old.spots / meterOf(old.time).beats;
      const to = next.spots / meterOf(next.time).beats;
      const spread = Array(next.spots * bars).fill('-');

      for (let i = 0; i < spread.length; i++) {
        const bar = Math.floor(i / next.spots) % (old.pattern.length / old.spots);
        const at = ((i % next.spots) / to) * from;
        if (Math.abs(at - Math.round(at)) < 0.01 && Math.round(at) < old.spots) {
          spread[i] = old.pattern[bar * old.spots + Math.round(at)];
        }
      }

      next.pattern = spread.join('');
    }

    setFormPattern(writeRhythm(next));
  }

  function markPatternBeat() {
    const e = songEvents[eventIndex];
    const { time, spots, pattern } = rhythmNow;
    const each = spots / meterOf(time).beats;
    const at = e && e.d && pattern ? Math.round(e.t * each) % pattern.length : -1;

    if (at >= 0 && Math.floor(at / spots) !== shownBar) {
      shownBar = Math.floor(at / spots);
      drawPattern();
    }

    [...$('pat').children].forEach((x, i) => x.classList.toggle('on', at >= 0 && i === at % spots));
  }

  let keyOpen = false;

  function showKey() {
    $('fkey').hidden = !keyOpen || $('fq').hidden;
    $('fq').ariaExpanded = keyOpen;
  }

  // "hammer on to 7, pull off to 5"
  function markWords(event) {
    if (!event.marks) return '';
    const to = f => (f == null ? '' : ' to ' + (f || 'open'));
    const words = {
      hammer: f => 'hammer on' + to(f),
      pull: f => 'pull off' + to(f),
      tap: f => 'tap' + (f == null ? '' : ' ' + f),
      up: f => 'slide up' + to(f),
      down: f => 'slide down' + to(f),
      release: () => 'let it back down',
      vibrato: () => 'shake it',
      ghost: () => 'very soft',
      'from below': () => 'slide in from below',
      'from above': () => 'slide in from above',
    };
    const said = [];

    for (const [string, list] of event.marks) {
      let now = event.n.find(n => n[0] === string)[1];
      for (const [kind, f] of list) {
        const w = kind === 'bend' ? 'bend up ' + bendSize(now, f) : words[kind](f);
        if (!said.includes(w)) said.push(w);
        now = f ?? now;
      }
    }

    return said.join(', ');
  }

  // one fret is a half step, two is a full step
  const bendSize = (from, to) => {
    const frets = to == null ? 2 : Math.max(1, to - from);
    return frets === 1 ? '½' : frets === 2 ? 'full' : frets === 3 ? '1½' : String(frets / 2);
  };

  function updateSign() {
    const event = songEvents[eventIndex];
    const nextEvent =
      event && songEvents.slice(eventIndex + 1).find(x => eventLabel(x) !== eventLabel(event));

    markPatternBeat();

    if (event && sectionAt(event.t) !== shownSection) {
      drawChordRow();
    }

    $('now').textContent = event ? eventLabel(event) : '–';
    const sc = event ? sectionAt(event.t) : -1;
    const S0 = songSections()[sc];
    const S1 =
      nextEvent && sectionAt(nextEvent.t) !== sc ? songSections()[sectionAt(nextEvent.t)] : null;

    const how = event ? markWords(event) : '';

    $('next').textContent =
      (how ? how + (nextEvent ? ', ' : '') : '') +
      (nextEvent ? 'then ' + eventLabel(nextEvent) + (S1 ? ', ' + S1.name : '') : '');
    $('signTop').textContent = [
      S0 ? S0.name : song.capo ? '' : 'Play',
      song.capo ? 'Capo ' + song.capo : '',
    ]
      .filter(Boolean)
      .join(', ');
    markChordRow();

    if (!event) {
      $('dia').innerHTML = '';
      $('alt').hidden = $('fq').hidden = true;
      showKey();
      return;
    }

    const frets = fretsOf(event);
    const fingerNumbers = fingers(frets);
    const lone = event.b ? event.n[0][0] : -1;

    $('dia').innerHTML = diagram(frets, fingerNumbers, [], lone);

    const nm = ['low E', 'A', 'D', 'G', 'B', 'high E'];

    $('dia').setAttribute(
      'aria-label',
      frets
        .map((v, i) =>
          v > 0
            ? `${nm[i]} string fret ${v}${fingerNumbers[i] ? ' finger ' + fingerNumbers[i] : ''}`
            : ''
        )
        .filter(Boolean)
        .join(', ') + (event.b ? `. Bass note: just the ${stringName(lone)} string` : '')
    );

    $('fq').hidden = !fingerNumbers.some(Boolean);
    showKey();
    $('alt').hidden = !ALTERNATIVES[event.c || event.b];
  }

  // ==========================================================================
  // Grading
  // ==========================================================================

  function gradeEvent(index, ok, offset, judged, at) {
    judged = {
      ...judged,
      name: asWritten(judged.name, !!songEvents[index].c),
      lost: (judged.lost || []).map(n => asWritten(n, !!songEvents[index].c)),
    };
    const it = songEvents[index].b
      ? `the ${stringName(songEvents[index].n[0][0])} string`
      : eventLabel(songEvents[index]);
    const result = results[index] || {
      tries: 0,
    };

    result.ok = ok;

    if (isDrill()) {
      const root = c => /^[A-G][#b]?m?/.exec(c || '')?.[0];

      if (!ok) {
        if (index && root(judged.name) === root(songEvents[index - 1].c)) return; // still on the last chord, no harm done

        result.tries++;
        result.pts = 0;
        results[index] = result;
        return showMessage('Not yet', judged.name ? `Sounded like ${judged.name}` : '');
      }

      result.notes = 100;
      result.pts = 100;
      results[index] = result;
      hitFlashes.push({
        i: index,
        at: performance.now(),
      });

      if (dragStart == null) {
        dragStart = at;
      }

      eventIndex++;
      updateSign();
      const n = drillTally().all;

      return showMessage(
        n ? `${n} ${n === 1 ? 'switch' : 'switches'}` : 'Go',
        n ? '' : `Now ${eventLabel(songEvents[eventIndex])}`
      );
    }

    if (isWaitMode()) {
      // heard the right chord but too briefly to be sure: don't count it against you
      if (
        !ok &&
        !judged.oct &&
        judged.name &&
        (judged.name === songEvents[index].c ||
          (!songEvents[index].b && judged.name === eventLabel(songEvents[index])))
      ) {
        return showMessage(
          'Almost',
          songEvents[index].n.length === 1
            ? `That was close to ${judged.name}. Pluck it once more.`
            : `That was close to ${judged.name}. Strum once and let it ring.`
        );
      }

      if (!ok) {
        result.tries++;
        result.pts = result.notes = 0;
        results[index] = result;
        return showMessage(
          'Not yet',
          judged.oct
            ? `That's a ${judged.name}, but too ${judged.oct > 0 ? 'high' : 'low'}. Check which string it's on.`
            : judged.open
              ? `That sounded like open strings. Press down the ${eventLabel(songEvents[index])}.`
              : judged.lost.length && judged.c > 0.6 && judged.lost.length < 3
                ? `Couldn't hear the ${judged.lost.join(' or ')}. Check that string.`
                : judged.name
                  ? `Sounded like ${judged.name}. Try ${it} again.`
                  : 'Try that again.'
        );
      }

      const d = dueTime(index);

      result.notes = [100, 60][result.tries] ?? 30;
      result.dt = d == null ? null : at - d;
      result.time =
        d == null
          ? null
          : Math.max(
              0,
              Math.round(100 - Math.max(0, Math.abs(result.dt) - 0.07) * beatsPerSecond() * 50)
            );

      result.pts = result.time == null ? result.notes : (result.notes + result.time) / 2;
      results[index] = result;
      hitFlashes.push({
        i: index,
        at: performance.now(),
      });

      showMessage(
        d == null ? 'Nice' : timingWord(result.dt),
        result.tries
          ? `Got ${songEvents[index].b ? '' : 'the '}${it}`
          : `${it[0].toUpperCase() + it.slice(1)} on the first try`
      );

      previousHit = at;
      lastClick = Math.floor(songEvents[index].t);
      eventIndex++;
      updateSign();

      if (eventIndex >= songEvents.length) {
        setTimeout(() => isPlaying && finish(), 700);
      }
    } else {
      const a = Math.abs(offset);

      result.dt = offset;
      result.notes = ok ? 100 : 0;
      result.time = ok ? Math.max(0, Math.round(100 - Math.max(0, a - 0.07) * 285)) : null;
      result.pts = ok ? (100 + result.time) / 2 : 0;
      results[index] = result;

      if (ok) {
        hitFlashes.push({
          i: index,
          at: performance.now(),
        });
      }

      showMessage(
        ok ? (a < 0.07 ? 'Perfect' : offset > 0 ? 'Behind' : 'Ahead') : 'Wrong notes',
        ok
          ? eventLabel(songEvents[index]) + (songEvents[index].b ? ' bass note' : '')
          : judged.name
            ? `Sounded like ${judged.name}`
            : ''
      );
    }
  }

  // The tuner expects one of your six strings. It waits for a note that holds still near one, then says how far off it is.
  let recentPitches = [];
  let roomNoise = null;
  let roomNoiseAt = 0;
  let heardAt = 0;

  // ==========================================================================
  // Tuner
  // ==========================================================================

  // Match my guitar: hear each open string once, then listen relative to that instead of to standard pitch.
  let matchReadings = null;
  const stringName = i => STRING_NAMES[i];
  const letterOf = m => noteNamesFor(song.tuning)[m % 12];
  // "low E string, tune to D"
  const tuneTo = i =>
    song.tuning[i] === STANDARD_TUNING[i] ? '' : `, tune to ${letterOf(song.tuning[i])}`;
  const usedStrings = () => [0, 1, 2, 3, 4, 5].filter(i => song.tuning[i] != null);
  const capital = t => t[0].toUpperCase() + t.slice(1);

  // "Drop D tuning. ", or the letters for a tuning without a name
  function tuningText() {
    if (isStandard(song.tuning)) return '';
    const known = [...$('tuning').options].find(o => o.value === song.tuning.join());
    return `${known ? known.text : song.tuning.map(m => (m == null ? '×' : letterOf(m))).join(' ')} tuning. `;
  }

  const centsText = c => `${Math.abs(Math.round(c * 100))} cents ${c > 0 ? 'sharp' : 'flat'}`;

  const middleValue = v => {
    const a = v.slice().sort((x, y) => x - y);
    return (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2;
  };

  const askForPluck = () => `${tuningText()}Pluck one string${song.capo ? ', with the capo off' : ''}`;

  const askForString = () =>
    ($('tuneout').textContent =
      `${matchReadings.length + 1} of ${usedStrings().length}: pluck the ${stringName(usedStrings()[matchReadings.length])} string${song.capo && !matchReadings.length ? `, with the capo on fret ${song.capo}` : ''}`);

  function readMatchString(pitchNow) {
    const index = matchReadings.length;
    const used = usedStrings();
    const cp = song.capo || 0;
    const w = k => song.tuning[used[k]] + cp;
    const b = index ? middleValue(matchReadings) : 0;
    const d = pitchNow - w(index) - b;

    if (Math.abs(d) > (index ? 1.6 : 3.4)) {
      if (index && Math.abs(pitchNow - w(index - 1) - matchReadings[index - 1]) < 0.6) return;
      $('tuneout').textContent =
        `That's too far from ${letterOf(song.tuning[used[index]])} for the ${stringName(used[index])} string. Try it again${song.capo ? ', and check the capo' : ''}.`;
      recentPitches = [];
      return;
    }

    matchReadings.push(pitchNow - w(index));
    recentPitches = [];
    if (matchReadings.length < used.length) return askForString();

    const m = middleValue(matchReadings);
    const off = matchReadings.map((x, k) => [x - m, used[k]]).filter(x => Math.abs(x[0]) > 0.2);

    matchReadings = null;
    tuningOffset = Math.abs(m) < 0.03 ? 0 : m;
    store.set('roads.guitarPitch', tuningOffset);
    updateMatchButton();

    $('tuneout').textContent =
      (tuningOffset
        ? `Matched. Your guitar is ${centsText(tuningOffset)}, and the app listens there now.`
        : 'Your guitar is already at standard pitch.') +
      (off.length
        ? ` But tune the ${off.map(([c, k]) => `${stringName(k)} string (${centsText(c)} next to the others)`).join(' and the ')}.`
        : '');
  }

  function updateMatchButton() {
    const on = $('tune').ariaPressed === 'true';
    $('match').hidden = !on;
    $('tuner').classList.toggle('open', on);
    // one button: once your guitar is matched, it becomes the way back
    $('match').textContent = matchReadings
      ? 'Stop matching'
      : tuningOffset
        ? 'Use standard pitch'
        : 'Match my guitar';
  }

  // what the tuner says before it hears a string
  function showTunerPrompt() {
    if ($('tune').ariaPressed !== 'true') return;
    $('tuneout').textContent = micStream
      ? (tuningOffset ? `Matched to your guitar, ${centsText(tuningOffset)}. ` : '') + askForPluck()
      : 'Turn the mic on first';
  }

  function showTuning(f) {
    if (!f) {
      recentPitches = [];
      return;
    }

    recentPitches.push(69 + 12 * Math.log2(f / 440));
    if (recentPitches.length < 14) return;
    recentPitches = recentPitches.slice(-14);

    const v = recentPitches.slice().sort((a, b) => a - b);

    if (v[12] - v[1] > 0.25) return;
    if (matchReadings) return readMatchString(v[7]);
    const p = v[7] - tuningOffset;

    // Always the open strings, even when the song uses a capo: people tune with the capo off.
    const strings = usedStrings();
    const gap = i => Math.abs(p - song.tuning[i]);
    const near = strings.reduce((a, b) => (gap(b) < gap(a) ? b : a));
    let at = strings.filter(i => song.tuning[i] === song.tuning[near]);

    if (gap(near) > 2.5) {
      // a string still on its way from the usual tuning to this one
      at = strings
        .filter(i => {
          const ends = [song.tuning[i], STANDARD_TUNING[i]];
          return p > Math.min(...ends) - 0.6 && p < Math.max(...ends) + 0.6;
        })
        .sort((a, b) => Math.abs(p - STANDARD_TUNING[a]) - Math.abs(p - STANDARD_TUNING[b]))
        .slice(0, 1);

      if (!at.length) return;
    }

    const c = Math.round((p - song.tuning[at[0]]) * 100);
    const names = at.map(stringName);
    const last = names.pop();
    const which = names.length ? `${names.join(', ')} or ${last}` : last;
    const far =
      Math.abs(c) > 150
        ? `about ${Math.round(Math.abs(c) / 100)} notes too ${c > 0 ? 'high' : 'low'}`
        : `${Math.abs(c)} cents ${c > 0 ? 'sharp' : 'flat'}`;

    $('tuneout').textContent =
      `${capital(which)} string${at.map(tuneTo).find(Boolean) || ''}: ` +
      (Math.abs(c) < 6 ? 'in tune' : `${far}, ${c > 0 ? 'loosen' : 'tighten'}`);
  }

  const repeatedStrumOk = p =>
    p.tk.hit &&
    (p.tk.near >= 2 ||
      (isSameChordAgain(p.i) &&
        !!p.tk.best &&
        (p.tk.best.c > 0.6 || asWritten(p.tk.best.name, true) === songEvents[p.i].c)));

  // ==========================================================================
  // Mic delay test
  // ==========================================================================

  // Four clicks to listen to, then eight to strum along with. The delay is how late the strums usually arrive.
  let delayTest = null;
  const DELAY_TEST_BEAT = 2 / 3;
  const showDelayMessage = t => ($('latm').textContent = t);

  function measureDelay(clicks, on) {
    const delays = clicks
      .map(c => {
        let b = null;
        for (const t of on) {
          const x = t - c;
          if (x > -0.12 && x < 0.5 && (b == null || x < b)) {
            b = x;
          }
        }

        return b;
      })
      .filter(x => x != null)
      .sort((a, b) => a - b);

    if (delays.length < 5)
      return {
        few: true,
      };

    const m = (delays[(delays.length - 1) >> 1] + delays[delays.length >> 1]) / 2;
    const k = delays.filter(x => Math.abs(x - m) < 0.06);

    return k.length < Math.max(5, delays.length * 0.74)
      ? {
          loose: true,
        }
      : {
          ms: Math.round((k.reduce((a, b) => a + b, 0) / k.length) * 200) * 5,
        };
  }

  function stopDelayTest(t = '') {
    if (!delayTest) return;
    clearInterval(delayTest.id);

    for (const o of delayTest.osc) {
      try {
        o.stop();
      } catch {}
    }

    delayTest = null;
    $('latb').textContent = 'Test';
    $('latn').textContent = '';
    showDelayMessage(t);
  }

  $('latb').onclick = async () => {
    if (delayTest) return stopDelayTest();
    if (!micStream) {
      await $('mic').onclick();
    }

    if (!micStream) return showDelayMessage('Turn the mic on first.');

    if ($('tune').ariaPressed === 'true') {
      $('tune').click();
    }

    if (isPlaying) {
      pausePlaying();
      showMessage('Paused', 'Press Resume to go on.');
    }

    const t0 = startAudio().currentTime + 0.8;
    const c = Array.from(
      {
        length: 12,
      },
      (_, i) => t0 + i * DELAY_TEST_BEAT
    );

    delayTest = {
      c,
      on: [],
      osc: c.map((t, i) => playTestClick(i % 4 === 0, t)),
    };
    $('latb').textContent = 'Stop';
    showDelayMessage(
      'Just listen for the first bar, four clicks. Start strumming the open strings on the fifth click, the higher one.'
    );

    let shown = 0;

    delayTest.id = setInterval(() => {
      const n = audioContext.currentTime;
      // a phone plays sound late, so the words wait for the click you hear
      const heardBy = n - Math.min(0.3, audioContext.outputLatency || 0);
      const k = c.filter(t => t <= heardBy).length;

      if (k > 4 && shown <= 4) {
        showDelayMessage('Strum the open strings, once per click.');
      }

      if (k !== shown) {
        shown = k;
        $('latn').textContent = k <= 4 ? `Listen: ${k} of 4` : `Strum: ${k - 4} of 8`;
      }

      // the fourth click is over: get ready
      if (k === 4 && heardBy > c[3] + 0.2) {
        $('latn').textContent = 'Strum on the next click';
      }

      if (n < c[11] + 0.6) return;
      const early = c
        .slice(0, 4)
        .filter(x => delayTest.on.some(t => t - x > -0.1 && t - x < DELAY_TEST_BEAT - 0.15)).length;
      const r = measureDelay(
        c.slice(4),
        delayTest.on.filter(t => t > c[4] - 0.12)
      );

      if (early > 2) {
        return stopDelayTest(
          'It heard sound during the first four clicks. Wait for those to finish before you strum. If you did wait, turn your speakers down or use headphones.'
        );
      }

      if (r.few) {
        return stopDelayTest(
          'It didn’t hear enough strums. Strum a little louder, once per click, and try again.'
        );
      }

      if (r.loose) {
        return stopDelayTest(
          'Your strums weren’t steady enough to measure. Try again, right along with the clicks.'
        );
      }

      const v = Math.min(400, Math.max(0, r.ms));

      $('lat').value = v;
      saveSettings();
      stopDelayTest(`Done. Your mic delay is set to ${v} ms.`);
    }, 40);
  };

  // Fast strums on a held chord come too close together to study each one, so hearing the strum is enough.
  const isQuickRepeat = p =>
    isSameChordAgain(p.i) && gapBefore(p.i) < 0.3 && (!p.tk.best || repeatedStrumOk(p));

  const namesIn = lists =>
    lists.flatMap(n => eventToMidi({ n }, song)).map(m => NOTE_NAMES[m % 12]);
  // is this wrong note only the one before, still on its way through a hammer-on, slide or bend?
  const isStillRinging = (i, heard) =>
    i > 0 &&
    !!songEvents[i - 1].marks &&
    namesIn(laterNotes(songEvents[i - 1])).includes(heard.j.name);
  const passesThrough = (i, heard) =>
    !!songEvents[i].marks &&
    namesIn(laterNotes(songEvents[i])).includes(heard.j.name) &&
    !namesIn([songEvents[i].n]).includes(heard.j.name);

  function hearFrame(now) {
    fastAnalyser.getFloatTimeDomainData(fastBuffer);
    const hit = onsetDetector.push(
      fastBuffer,
      now,
      0.012,
      isPlaying &&
        songEvents[eventIndex] &&
        (isSameChordAgain(eventIndex) ||
          songEvents[eventIndex].d === 'B' ||
          (songEvents[eventIndex + 1] &&
            (songEvents[eventIndex + 1].d === 'B' || isSameChordAgain(eventIndex + 1))))
        ? 0.25
        : 0.38
    );

    $('meter').firstChild.style.width = Math.min(100, onsetDetector.level * 120) + '%';

    if (delayTest) {
      if (hit) {
        delayTest.on.push(now);
      }

      return;
    }

    if ($('tune').ariaPressed === 'true') {
      analyser.getFloatTimeDomainData(sampleBuffer);
      showTuning(detectPitch(sampleBuffer, audioContext.sampleRate));
      return;
    }

    if (!isPlaying || now < muteUntil) return;

    const cp = song.capo || 0;
    const refOf = e =>
      e.c
        ? {
            open: usedStrings().map(i => song.tuning[i] + cp),
            alts: [
              eventToMidi(e, song),
              ...(ALTERNATIVES[e.c]
                ? [OPEN_CHORDS[e.c], ...ALTERNATIVES[e.c]].map(k =>
                    parseFrets(k)
                      .map((f, q) => [f, q])
                      .filter(x => x[0] >= 0 && song.tuning[x[1]] != null)
                      .map(([f, q]) => song.tuning[q] + cp + f)
                  )
                : []),
            ],
          }
        : null;

    let before = null;

    if (hit) {
      analyser.getFloatTimeDomainData(sampleBuffer);
      before = hearSound(sampleBuffer.subarray(0, 8192), audioContext.sampleRate);
    }

    const at = now - micDelay();
    const newTake = (i, notes) =>
      new StrumTake(
        eventToMidi(notes, song),
        now,
        isSameChordAgain(i) ? Math.min(0.08, listenTime(i)) : listenTime(i),
        isWaitMode() ? 9 : songEvents[i + 1] ? Math.max(0.3, gapBefore(i + 1) * 0.85) : 9,
        before,
        refOf(songEvents[i])
      );
    const take = (i, dt) =>
      (pendingTake = {
        i,
        at: now,
        on: at,
        dt,
        fz: [],
        off: [],
        tk: newTake(i, songEvents[i]),
        // by the time we listen, a hammer-on or bend may already have moved the note: that's fine too
        later: laterNotes(songEvents[i]).map(n => newTake(i, { n })),
      });

    if (hit && (!pendingTake || now - pendingTake.at > 0.14)) {
      // a quick wrong note still counts, even if the next pluck cuts it short
      if (pendingTake && isWaitMode() && isQuickRepeat(pendingTake)) {
        const p = pendingTake;
        pendingTake = null;
        gradeEvent(p.i, true, p.dt, p.tk.best || { name: '' }, p.on);
      }

      if (pendingTake && isWaitMode()) {
        const l = pendingTake.tk.lean(5);
        if (l && !isStillRinging(pendingTake.i, l) && !passesThrough(pendingTake.i, l)) {
          const p = pendingTake;
          pendingTake = null;
          gradeEvent(p.i, false, p.dt, l.j, p.on);
        }
      }

      // while the next chord is still rolling in, extra strums on the old one are fine
      if (isWaitMode()) {
        const d = dueTime(eventIndex);
        const gap = gapBefore(eventIndex);

        if (eventIndex < songEvents.length) {
          // a strum has to wait for the line. The small allowance is what still feels like "on time"
          if (d == null || at >= d - Math.min(gap * 0.4, 0.12)) {
            take(eventIndex);
          } else if (at > d - Math.min(gap * 0.4, 1 / beatsPerSecond())) {
            showMessage('Too early', 'Wait for it to reach the line.');
          }
        }
      } else {
        const b = (at - startTime) * beatsPerSecond();
        let k = -1;
        let bd = 9;

        songEvents.forEach((e, i) => {
          if (results[i]) return;
          const d = Math.abs(e.t - b) / beatsPerSecond();
          const gap = Math.min(i ? gapBefore(i) : 9, songEvents[i + 1] ? gapBefore(i + 1) : 9);
          if (d < Math.min(0.28, Math.max(0.09, gap * 0.5)) && d < bd) {
            bd = d;
            k = i;
          }
        });

        if (k >= 0) {
          const quick = pendingTake && isQuickRepeat(pendingTake);
          if (pendingTake && pendingTake.i !== k && (pendingTake.tk.best || quick)) {
            gradeEvent(
              pendingTake.i,
              quick || repeatedStrumOk(pendingTake),
              pendingTake.dt,
              pendingTake.tk.best || { name: '' }
            );
          }

          take(k, (b - songEvents[k].t) / beatsPerSecond());
        }
      }
    }

    if (pendingTake && now - pendingTake.at > 0.11) {
      analyser.getFloatTimeDomainData(sampleBuffer);
      const p = pendingTake;
      const h = hearSound(sampleBuffer, audioContext.sampleRate);
      const pitchNow = p.tk.one ? detectPitch(sampleBuffer, audioContext.sampleRate) : 0;
      let r = p.tk.push(h, now, pitchNow);

      for (const other of p.later) {
        const q = other.push(h, now, pitchNow);
        if (q && q.ok && !(r && r.ok)) {
          r = q;
        }
      }

      // the last note's hammer-on or bend arriving late is not a try at this one
      if (r && !r.ok && !r.noise && (isStillRinging(p.i, r) || passesThrough(p.i, r))) {
        pendingTake = null;
        return;
      }

      // same chord strummed again: the timing is what counts, so don't be fussy about every string
      if (r && !r.ok && !r.noise && !(r.j.open && !isSameChordAgain(p.i)) && repeatedStrumOk(p)) {
        r.ok = true;
      }

      if (now - p.at > 0.15) {
        p.fz.push(buzzLevel(sampleBuffer, audioContext.sampleRate, roomNoise));
      }

      p.off.push(centsOff(h));

      if (r) {
        pendingTake = null;
        const d = isWaitMode() ? dueTime(p.i) : null;

        if (
          r.noise ||
          (!r.ok &&
            d != null &&
            p.on < d &&
            (!p.tk.one || asWritten(r.j.name) === eventLabel(songEvents[p.i - 1])))
        ) {
          return;
        }

        gradeEvent(p.i, r.ok, p.dt, r.j, p.on);

        const q = results[p.i];

        if (q && r.ok) {
          q.off = median(p.off);
          q.buzz = !p.tk.one && $('buzz').value !== '99' && median(p.fz) > +$('buzz').value;
          if (q.buzz) {
            flyingNotes.push({
              at: performance.now(),
              i: p.i,
            });
          }
        }
      }
    } else if (!pendingTake && onsetDetector.level < 0.02 && now - roomNoiseAt > 0.25) {
      roomNoiseAt = now;
      analyser.getFloatTimeDomainData(sampleBuffer);
      const b = highBins(sampleBuffer, audioContext.sampleRate);
      if (!roomNoise) {
        roomNoise = b;
      } else {
        for (let i = 0; i < b.length; i++) {
          roomNoise[i] += (b[i] - roomNoise[i]) * 0.05;
        }
      }
    }
  }

  // ==========================================================================
  // The main loop, the metronome and the count-in
  // ==========================================================================

  function onFrame() {
    if (audioContext && micStream && audioContext.currentTime - heardAt > 0.014) {
      heardAt = audioContext.currentTime;
      hearFrame(heardAt);
    }

    if (isPlaying) {
      if (isWaitMode()) {
        const n = audioContext.currentTime;
        if (eventIndex >= songEvents.length) {
          songPosition =
            songEvents[songEvents.length - 1].t + (n - micDelay() - previousHit) * beatsPerSecond();
        } else if (isDrill()) {
          songPosition += (songEvents[eventIndex].t - songPosition) * 0.22;
          if (dragStart != null && n - micDelay() - dragStart >= 60 && !pendingTake) {
            finishDrill();
          }
        } else if (previousHit == null) {
          songPosition = songEvents[eventIndex].t;
        } else {
          // stop at every strum until it is played, even when the chord stays the same
          songPosition = Math.min(
            songEvents[eventIndex].t,
            songEvents[eventIndex].t - (dueTime(eventIndex) - n) * beatsPerSecond()
          );
          const b = Math.floor(songPosition + 0.02);
          if (b > lastClick) {
            lastClick = b;
            if ($('click').checked) {
              playClick(b % barBeats() === 0);
            }
          }
        }
      } else {
        const n = audioContext.currentTime;

        songPosition = (n - startTime) * beatsPerSecond();

        if ($('say1').textContent === 'Count in' && songPosition >= songEvents[0].t) {
          showMessage(micStream ? 'Go' : 'Mic is off', micStream ? '' : 'Turn it on to get a score.');
        }

        const b = Math.floor(songPosition + 0.02);

        if (b > lastClick) {
          lastClick = b;
          // the count-in always plays, so you know when to come in
          if (b < songEvents[0].t - 0.02) {
            playSticks();
          } else if ($('click').checked) {
            playClick(b % barBeats() === 0);
          }
        }

        const late = 0.32 * beatsPerSecond();

        songEvents.forEach((e, i) => {
          if (
            !results[i] &&
            (!pendingTake || pendingTake.i !== i) &&
            songPosition - e.t > late + ($('lat').value / 1000) * beatsPerSecond()
          ) {
            results[i] = {
              ok: false,
              pts: 0,
            };
            if (micStream) {
              showMessage('Missed', eventLabel(e));
            }
          }
        });

        let k = songEvents.findIndex(e => e.t > songPosition - 0.15);

        if (k < 0) {
          k = songEvents.length - 1;
        }

        if (k !== eventIndex) {
          eventIndex = k;
          updateSign();
        }

        if (songPosition > songEvents[songEvents.length - 1].t + Math.max(1.5, beatsPerSecond())) {
          finish();
        }
      }
    }

    drawFrame();
    requestAnimationFrame(onFrame);
  }

  // a soft edge, so the mic doesn't take a click for a strum
  // A short wooden knock: a tap of noise, and tones that die away fast. Each tone is [pitch, loudness, seconds].
  // Low sound is cut out, so the mic doesn't take it for a string.
  function playKnock({ tap, tapFade = 0.002, tones, cut, top, volume, soft = 0.0012 }, when) {
    const rate = audioContext.sampleRate;
    const knock = audioContext.createBuffer(1, Math.round(rate * 0.12), rate);
    const samples = knock.getChannelData(0);

    for (let i = 0; i < samples.length; i++) {
      const t = i / rate;
      samples[i] = tap * (Math.random() * 2 - 1) * Math.exp(-t / tapFade);
      for (const [pitch, loud, fade] of tones) {
        samples[i] += loud * Math.sin(2 * Math.PI * pitch * t) * Math.exp(-t / fade);
      }
      samples[i] *= Math.min(1, t / soft); // a hard edge would have low sound in it
    }

    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();
    let end = source;

    for (let i = 0; i < 4; i++) {
      const highs = audioContext.createBiquadFilter();
      highs.type = 'highpass';
      highs.frequency.value = cut;
      end = end.connect(highs);
    }

    if (top) {
      const lows = audioContext.createBiquadFilter();
      lows.type = 'lowpass';
      lows.frequency.value = top;
      end = end.connect(lows);
    }

    source.buffer = knock;
    gain.gain.value = volume;
    end.connect(gain).connect(audioContext.destination);
    source.start(when);
    return source;
  }

  // The mic delay test keeps its own short, high click. The mic doesn't mistake it for a strum.
  function playTestClick(isAccent, when = audioContext.currentTime) {
    const oscillator = audioContext.createOscillator();
    const g = audioContext.createGain();

    oscillator.frequency.value = isAccent ? 4200 : 3500;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(0.4, when + 0.004);

    g.gain.exponentialRampToValueAtTime(0.001, when + 0.03);
    oscillator.connect(g).connect(audioContext.destination);
    oscillator.start(when);
    oscillator.stop(when + 0.04);
    return oscillator;
  }

  // two drumsticks tapped together, for the count-in
  const playSticks = (when = audioContext.currentTime) =>
    playKnock(
      {
        tap: 0.7,
        tones: [
          [2700, 0.6, 0.012],
          [4100, 0.35, 0.008],
        ],
        cut: 2300,
        volume: 0.36,
      },
      when
    );

  // The metronome: a drumstick tapped lightly on a drum, a little firmer on the first beat of a bar. It's nearly all
  // noise, because one clear tone sounds like a beep. The low part of a real drum is left out, or the mic would hear it.
  const playClick = (isAccent, when = audioContext.currentTime) =>
    playKnock(
      {
        tap: 1,
        tapFade: 0.011,
        tones: [
          [2480, 0.16, 0.005],
          [3270, 0.12, 0.004],
        ],
        cut: 2300,
        top: 4200,
        volume: isAccent ? 0.26 : 0.18,
      },
      when
    );

  // ==========================================================================
  // Drawing
  // ==========================================================================

  const canvas = $('road');
  const ctx = canvas.getContext('2d');
  let currentRoad = ORIGINAL_ROAD;
  let scene = 'dusk';
  let viewWidth;
  let viewHeight;
  let backdrop;

  // Between resizes the backdrop is a still picture. While the window changes it is repainted, so everything follows the road.
  let settleTimer;
  let lastMixed = 0;

  function reshuffleScene(id) {
    if (RESHUFFLED_SCENES.includes(id)) {
      sceneSeed = (1 + Math.random() * 2147483645) | 0;
      return true;
    }
  }

  const SCENE_HEIGHT = 720;
  const roadHalf = () => Math.min(viewWidth * 0.44, (viewHeight / SCENE_HEIGHT) * 400);

  function resizeCanvas() {
    const pixelRatio = Math.min(2, devicePixelRatio || 1);
    const now = performance.now();

    viewWidth = canvas.clientWidth;
    viewHeight = canvas.clientHeight;
    canvas.width = viewWidth * pixelRatio;
    canvas.height = viewHeight * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (!viewWidth || !viewHeight) return;

    if (scene === 'stage' && now - lastMixed > 140) {
      reshuffleScene(scene);
      lastMixed = now;
    } // the crowd keeps moving while you drag

    backdrop = backdrop || document.createElement('canvas');
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const b = backdrop.getContext('2d');
    const scale = viewHeight / SCENE_HEIGHT;

    b.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, 0, 0);
    paintScene(
      scene,
      b,
      viewWidth / scale,
      SCENE_HEIGHT,
      SCENE_HEIGHT * 0.36,
      SCENE_HEIGHT * 0.86,
      roadHalf() / scale
    );
  }

  function setScene(id) {
    scene = SCENES[id] ? id : 'dusk';
    document.documentElement.dataset.scene = scene;
    reshuffleScene(scene);
    document.documentElement.style.setProperty('--halo', SCENES[scene].halo);
    $('scene').value = scene;
    store.set('roads.theme', scene);

    if (viewWidth) {
      resizeCanvas();
    }
  }

  // a chunky block arrow lying over the road: shadow, dark outline, thick side, then a lit top face
  function drawArrow(x, y, height, up, color) {
    const width = height * 0.42;
    const t = up ? -1 : 1;
    const deep = height > 13 ? height * 0.15 : 0;

    const shape = (ox, oy) => {
      ctx.beginPath();
      [
        [-0.32, -0.5],
        [0.32, -0.5],
        [0.32, 0.05],
        [1, 0.05],
        [0, 0.5],
        [-1, 0.05],
        [-0.32, 0.05],
      ].forEach(([a, b], i) =>
        ctx[i ? 'lineTo' : 'moveTo'](x + ox + width * a, y + oy + t * height * b)
      );
      ctx.closePath();
    };

    ctx.lineJoin = 'round';

    if (deep) {
      ctx.fillStyle = 'rgba(12,8,20,.38)';
      shape(height * 0.09, deep + height * 0.09);
      ctx.fill();
    }

    ctx.lineWidth = Math.max(3, height * 0.12);
    ctx.strokeStyle = '#1d1626';
    shape(0, deep);
    ctx.stroke();
    shape(0, 0);
    ctx.stroke();

    for (let o = deep; o > 0; o -= 1) {
      shape(0, o);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.fillStyle = 'rgba(38,16,52,.5)';
      ctx.fill();
    }

    shape(0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    if (!deep) return;

    const light = ctx.createLinearGradient(0, y - height / 2, 0, y + height / 2);

    light.addColorStop(0, 'rgba(255,255,255,.5)');
    light.addColorStop(0.45, 'rgba(255,255,255,0)');
    light.addColorStop(1, 'rgba(60,24,80,.26)');
    ctx.fillStyle = light;
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.lineWidth = Math.max(1.5, height * 0.07);
    ctx.strokeStyle = 'rgba(255,255,255,.75)';
    ctx.translate(height * 0.02, height * 0.035);
    shape(0, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Hammer-ons, slides, bends and so on, in a small dark tag sitting on top of the note.
  function drawMarks(list, fret, x, y, size) {
    const letters = { hammer: 'h', pull: 'p', tap: 't' };
    const pieces = [];
    let now = fret;

    for (const [kind, to] of list) {
      if (letters[kind]) {
        pieces.push(['text', letters[kind] + to]);
      } else if (kind === 'bend') {
        pieces.push(['curve up', ''], ['text', bendSize(now, to)]);
      } else if (kind === 'release') {
        pieces.push(['curve down', '']);
      } else if (kind === 'vibrato') {
        pieces.push(['wave', '']);
      } else if (kind === 'up' || kind === 'from below') {
        pieces.push(['line up', '']);
      } else if (kind === 'down' || kind === 'from above') {
        pieces.push(['line down', '']);
      }

      if ((kind === 'up' || kind === 'down') && to != null) {
        pieces.push(['text', String(to)]);
      }

      now = to ?? now;
    }

    if (!pieces.length) return;

    ctx.save();
    ctx.font = `800 ${size}px Overpass,sans-serif`;
    const widths = pieces.map(([kind, t]) =>
      kind === 'text' ? ctx.measureText(t).width : size * (kind === 'wave' ? 0.95 : 0.62)
    );
    const gap = size * 0.12;
    const total = widths.reduce((a, b) => a + b, 0) + gap * (pieces.length - 1);

    ctx.fillStyle = '#1d1626e6';
    ctx.beginPath();
    ctx.roundRect(
      x - total / 2 - size * 0.32,
      y - size * 0.6,
      total + size * 0.64,
      size * 1.2,
      size * 0.4
    );
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#fff1e4';
    ctx.lineWidth = Math.max(1.6, size * 0.13);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    let left = x - total / 2;

    pieces.forEach(([kind, t], i) => {
      const w = widths[i];
      const h = size * 0.32;

      if (kind === 'text') {
        ctx.fillText(t, left, y + size * 0.06);
      } else {
        const right = left + w;
        const tip = size * 0.2;

        ctx.beginPath();

        if (kind === 'wave') {
          ctx.moveTo(left, y);
          for (let k = 0; k < 3; k++) {
            const at = left + (w / 3) * k;
            ctx.quadraticCurveTo(at + w / 12, y - h, at + w / 6, y);
            ctx.quadraticCurveTo(at + w / 4, y + h, at + w / 3, y);
          }
        } else if (kind.startsWith('line')) {
          const d = kind === 'line up' ? 1 : -1;
          ctx.moveTo(left + size * 0.06, y + h * d);
          ctx.lineTo(right - size * 0.06, y - h * d);
        } else {
          const d = kind === 'curve up' ? 1 : -1;
          const cx = right - tip;
          ctx.moveTo(left, y + h * d);
          ctx.quadraticCurveTo(cx, y + h * d, cx, y - h * d);
          ctx.moveTo(cx - tip, y - (h - tip) * d);
          ctx.lineTo(cx, y - h * d);
          ctx.lineTo(cx + tip, y - (h - tip) * d);
        }

        ctx.stroke();
      }

      left += w + gap;
    });
    ctx.restore();
  }

  // Words ride above the notes they start on. Once they cross the line they wait just under it, so you can still read
  // them while you sing, until the next ones arrive.
  function drawLyrics(project, half, hitLine) {
    const lines = (isDrill() ? [] : song.lyrics || []).filter(
      l => l.t > firstBeat() - 0.01 && l.t < lastBeat() - 0.01
    );
    const R = Math.min(24, half * 0.13);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i];
      const d = l.t - songPosition;
      const next = lines[i + 1] ? lines[i + 1].t - songPosition : 99;

      if (d > 14 || d < -1.5 * barBeats() || next < 0.15) continue;
      const p = project(Math.max(0, d));
      const size = Math.max(15, Math.min(27, half * 0.125)) * p.s;

      if (size < 8) continue;
      const above = p.y - R * p.s * (l.high ? 2.6 : 1.45) - size * 0.55;
      const below = Math.min(viewHeight - 30 - size * 0.55, hitLine + R * 1.1 + size * 0.55);
      const u = Math.min(1, Math.max(0, -d / 0.3));

      ctx.globalAlpha = Math.min(1, (14 - d) / 4);
      ctx.font = `800 ${size}px Overpass,sans-serif`;
      const wide = ctx.measureText(l.x).width;
      const fit = Math.min(1, Math.min(viewWidth - 20, half * 2.3) * Math.max(p.s, 0.3) / wide);

      ctx.save();
      ctx.translate(viewWidth / 2, above + (below - above) * u);
      ctx.scale(fit, fit);
      ctx.lineWidth = Math.max(3, size * 0.28);
      ctx.strokeStyle = '#1d1626';
      ctx.strokeText(l.x, 0, 0);
      ctx.fillStyle = '#fff1e4';
      ctx.fillText(l.x, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawFrame() {
    if (!viewWidth) return;
    const theme = {
      ...SCENES[scene],
      ...currentRoad,
    };

    ctx.drawImage(backdrop, 0, 0, viewWidth, viewHeight);

    const horizon = viewHeight * 0.36;
    const hitLine = viewHeight * 0.86;
    const centerX = viewWidth / 2;
    const half = roadHalf();

    // quick patterns get a longer road, so their notes don't pile up
    const roomy = isDrill() ? 1 : Math.max(1, rhythmNow.spots / meterOf(rhythmNow.time).beats / 2);
    const project = dt => {
      const s = 1 / (1 + Math.max(-0.25, dt * roomy) * 0.42);
      return {
        s,
        y: horizon + (hitLine - horizon) * s,
      };
    };

    const laneX = (l, s) => centerX + ((l - 2.5) / 3) * half * s;

    const n = project(-0.25);
    const q = ctx.createLinearGradient(0, horizon, 0, viewHeight);

    theme.road.forEach((c, i) => q.addColorStop([0, 0.35, 1][i], c));

    const bs = (viewHeight - horizon) / (hitLine - horizon);

    ctx.fillStyle = q;
    ctx.beginPath();
    ctx.moveTo(centerX - 2, horizon);
    ctx.lineTo(centerX + 2, horizon);
    ctx.lineTo(centerX + half * 1.04 * bs, viewHeight);
    ctx.lineTo(centerX - half * 1.04 * bs, viewHeight);
    ctx.fill();

    if (currentRoad.far) {
      currentRoad.far(ctx, {
        cx: centerX,
        hy: horizon,
        half,
        H: viewHeight,
        now: performance.now(),
      });
    }

    if (currentRoad.top) {
      currentRoad.top(ctx, {
        cx: centerX,
        half,
        w: songPosition,
        q: dt => {
          const s = 1 / (1 + Math.max(-0.53, dt) * 0.42);
          return {
            s,
            y: horizon + (hitLine - horizon) * s,
          };
        },
      });
    }

    ctx.strokeStyle = theme.edge;
    ctx.lineWidth = 3;

    for (const k of [-1.04, 1.04]) {
      ctx.beginPath();
      ctx.moveTo(centerX, horizon);
      ctx.lineTo(centerX + k * half * bs, viewHeight);
      ctx.stroke();
    }

    // arrows, bar lines and words stay white even when the road's edge glows
    theme.edge = currentRoad.mark || theme.edge;

    if (currentRoad.glow) {
      for (let l = 0; l < 6; l++) {
        ctx.strokeStyle = currentRoad.hue[l] + '30';
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(centerX, horizon);
        ctx.lineTo(centerX + ((l - 2.5) / 3) * half * bs, viewHeight);
        ctx.stroke();
      }
    }

    for (let l = 0; l < 6; l++) {
      ctx.strokeStyle =
        currentRoad.hue[l] + (currentRoad.solid ? '' : currentRoad.glow ? 'dd' : '88');
      ctx.lineWidth = 3.6 - l * 0.5;
      ctx.beginPath();
      ctx.moveTo(centerX, horizon);
      ctx.lineTo(centerX + ((l - 2.5) / 3) * half * bs, viewHeight);
      ctx.stroke();
    }

    const bar = barBeats();

    for (let b = Math.ceil(songPosition); b < songPosition + 16; b++) {
      const p = project(b - songPosition);

      ctx.strokeStyle = theme.edge + (b % bar ? '1c' : '66');
      ctx.lineWidth = b % bar ? 1 : 2;
      ctx.beginPath();
      ctx.moveTo(centerX - half * p.s, p.y);
      ctx.lineTo(centerX + half * p.s, p.y);
      ctx.stroke();
    }

    for (const q of songSections()) {
      const d = q.t - songPosition - 1;

      if (d < -0.2 || d > 15 || !songEvents.some(e => e.t >= q.t - 0.01 && e.t < q.t + 4)) continue;
      const p = project(d);
      const z = half * 0.27 * p.s;

      if (z < 5) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (15 - d) / 3);
      ctx.translate(centerX, p.y);
      ctx.scale(1, 0.62);
      ctx.font = `800 ${z}px Overpass,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = ctx.measureText(q.name).width;
      const m = half * 1.7 * p.s;

      if (w > m) {
        ctx.scale(m / w, 1);
      }

      ctx.fillStyle = theme.edge;
      ctx.fillText(q.name, 0, 0);
      ctx.restore();
    }

    // hit line
    ctx.fillStyle = theme.hit;
    ctx.fillRect(centerX - half * 1.04, hitLine - 3, half * 2.08, 6);

    const now = performance.now();

    // muted strums: shown so you can play them, never scored
    for (const m of isDrill() ? [] : song.mutes || []) {
      const d = m.t - songPosition;

      if (d > 12 || d < -0.1 || m.t < firstBeat() - 0.01 || m.t > lastBeat() - 0.01) continue;
      const p = project(d);
      const r = Math.max(2, Math.min(24, half * 0.13) * p.s) * 0.42;

      ctx.globalAlpha = Math.min(1, (12 - d) / 4);
      ctx.strokeStyle = theme.edge;
      ctx.lineWidth = Math.max(1.2, r * 0.42);
      ctx.beginPath();
      for (const [string] of m.n) {
        const x = laneX(string, p.s);
        ctx.moveTo(x - r, p.y - r * 0.8);
        ctx.lineTo(x + r, p.y + r * 0.8);
        ctx.moveTo(x + r, p.y - r * 0.8);
        ctx.lineTo(x - r, p.y + r * 0.8);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (let i = songEvents.length - 1; i >= 0; i--) {
      const e = songEvents[i];
      const d = e.t - songPosition;

      if (d > 16 || d < -0.6) continue;
      const r = results[i];
      const p = project(d);
      const R = Math.max(3, Math.min(24, half * 0.13) * p.s);
      const done = r && r.ok;

      if (done) continue;

      ctx.globalAlpha = d < -0.05 && !isWaitMode() ? 0.45 : Math.min(1, (16 - d) / 4);
      const ss = e.n.map(x => x[0]);
      const a = Math.min(...ss);
      const z = Math.max(...ss);
      const ax = laneX(z, p.s) + R * 1.8;

      if (e.d && e.d !== 'B' && R > 4) {
        drawArrow(ax, p.y, R * 1.7, e.d === 'U', e.d === 'U' ? theme.hit : theme.edge);
      }

      // Hero keeps it simple: a repeated strum is just a bar. Learning shows the frets every time.
      if (isSameChordAgain(i) && i !== eventIndex && !isWaitMode()) {
        ctx.fillStyle = theme.edge + (e.d === 'U' ? '70' : 'b0');
        ctx.beginPath();
        ctx.roundRect(
          laneX(a, p.s) - R,
          p.y - R * 0.18,
          laneX(z, p.s) - laneX(a, p.s) + R * 2,
          R * 0.36,
          R * 0.18
        );
        ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }

      if (ss.length > 1) {
        ctx.fillStyle = '#fff1e455';
        ctx.beginPath();
        ctx.roundRect(
          laneX(a, p.s) - R * 1.25,
          p.y - R * 0.5,
          laneX(z, p.s) - laneX(a, p.s) + R * 2.5,
          R,
          R * 0.5
        );
        ctx.fill();
      }

      for (const [s, f] of e.n) {
        const x = laneX(s, p.s);

        ctx.fillStyle = '#1b1226aa';
        ctx.beginPath();
        ctx.ellipse(x, p.y + R * 0.35, R, R * 0.8, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = currentRoad.hue[s];
        ctx.beginPath();
        ctx.ellipse(x, p.y, R, R * 0.82, 0, 0, 7);
        ctx.fill();
        const dark = currentRoad.hue[s] === '#14101c';

        if (currentRoad.ring) {
          ctx.strokeStyle = dark ? '#fff' : '#14101c';
          ctx.lineWidth = Math.max(1, R * 0.13);
          ctx.stroke();
        }

        if (R > 7) {
          ctx.fillStyle = dark ? '#fff' : '#24152e';
          ctx.font = `800 ${R * 1.15}px Overpass,sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const mine = (e.marks || []).find(m => m[0] === s);
          const ghost = mine && mine[1].some(m => m[0] === 'ghost');

          if (ghost) {
            ctx.font = `800 ${R * 0.88}px Overpass,sans-serif`;
          }

          ctx.fillText(ghost ? `(${f})` : f, x, p.y + R * 0.08);

          if (mine) {
            drawMarks(mine[1], f, x, p.y - R * 1.42, Math.max(11, R * 0.92));
          }
        }
      }

      const nm = e.c || e.b;

      if (
        nm &&
        R > 6 &&
        (!i || (songEvents[i - 1].c || songEvents[i - 1].b) !== nm || i === eventIndex)
      ) {
        ctx.font = `800 ${Math.max(13, R * 1.1)}px Overpass,sans-serif`;
        ctx.textAlign = 'right';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(3, R * 0.24);
        ctx.strokeStyle = '#1d1626';
        ctx.strokeText(nm, laneX(a, p.s) - R * 1.5, p.y);
        ctx.fillStyle = '#fff1e4';
        ctx.fillText(nm, laneX(a, p.s) - R * 1.5, p.y);
      }

      ctx.globalAlpha = 1;
    }

    drawLyrics(project, half, hitLine);

    hitFlashes = hitFlashes.filter(f => now - f.at < 420);

    for (const f of hitFlashes) {
      const u = (now - f.at) / 420;

      ctx.globalAlpha = 1 - u;
      ctx.lineWidth = 4;

      for (const [s] of songEvents[f.i] ? songEvents[f.i].n : []) {
        ctx.strokeStyle = currentRoad.hue[s];
        ctx.beginPath();
        ctx.arc(laneX(s, 1), hitLine, 16 + u * 34, 0, 7);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    flyingNotes = flyingNotes.filter(f => now - f.at < 1500);

    for (const f of flyingNotes) {
      const e = songEvents[f.i];

      if (!e) continue;
      const u = (now - f.at) / 1500;
      const x = laneX(e.n.at(-1)[0], 1) - half * 0.12;

      ctx.save();
      ctx.globalAlpha = Math.min(1, 2.4 * (1 - u));
      ctx.translate(Math.min(viewWidth - 70, x + u * 50), hitLine - 30 - u * 90);
      ctx.rotate(-0.12 + u * 0.2);
      ctx.font = '800 28px Overpass,sans-serif';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#2b1c3a';
      ctx.strokeText('Buzzed', 0, 0);
      ctx.fillStyle = '#ffd08a';
      ctx.fillText('Buzzed', 0, 0);
      ctx.restore();
    }

    if (isDrill() && dragStart != null && !isFinished) {
      const left = Math.max(
        0,
        1 - ((isPlaying ? audioContext.currentTime : pausedAt) - dragStart) / 60
      );

      ctx.fillStyle = theme.halo + 'b0';
      ctx.fillRect(0, 0, viewWidth, 6);
      ctx.fillStyle = theme.hit;
      ctx.fillRect(0, 0, viewWidth * left, 6);
    }

    ctx.font = '800 18px Overpass,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1d1626';
    ctx.fillStyle = '#fff1e4';
    song.tuning.forEach((m, l) => {
      const n = m == null ? '×' : letterOf(m); // × is a string this tuning leaves off
      const x = laneX(l, (viewHeight - 10 - horizon) / (hitLine - horizon));
      ctx.strokeText(n, x, viewHeight - 10);
      ctx.fillText(n, x, viewHeight - 10);
    });
  }

  // ==========================================================================
  // Controls
  // ==========================================================================

  const showSettings = on => {
    $('set').hidden = !on;
    $('setb').ariaExpanded = on;
    store.set('roads.showSettings', on);
  };

  $('setb').onclick = () => showSettings($('set').hidden);

  if (store.get('roads.showSettings', false)) {
    showSettings(true);
  }

  const showChordRow = on => {
    $('row').hidden = !on;
    $('rowb').ariaExpanded = on;
    $('rowb').textContent = on ? 'Hide chord changes' : 'Show chord changes';
    store.set('roads.showChords', on);
  };

  $('rowb').onclick = () => showChordRow($('row').hidden);

  if (store.get('roads.showChords', false)) {
    showChordRow(true);
  }

  $('loop').addEventListener('change', drawChordRow);

  $('play').onclick = startPlaying;
  $('restart').onclick = reset;
  $('skip').onclick = () => {
    if (!songEvents.length || isFinished) return;
    if (!isWaitMode()) return;
    results[eventIndex] = {
      ok: false,
      pts: 0,
      tries: 1,
    };
    pendingTake = null;
    eventIndex++;
    previousHit = isPlaying ? audioContext.currentTime : null;
    updateSign();

    if (eventIndex >= songEvents.length) {
      eventIndex = songEvents.length - 1;
      finish();
    } else if (!isPlaying) {
      songPosition = songEvents[eventIndex].t;
    }
  };

  $('fq').onclick = () => {
    keyOpen = !keyOpen;
    showKey();
  };

  $('alt').onclick = () => {
    const e = songEvents[eventIndex];
    const nm = e && (e.c || e.b);

    if (!nm) return;
    const a = [OPEN_CHORDS[nm], ...ALTERNATIVES[nm]];
    const k = a.indexOf(pickedShapes[nm] || OPEN_CHORDS[nm]);

    pickedShapes[nm] = a[(k + 1) % a.length];
    store.set('roads.shapes', pickedShapes);

    const n = usedNotes(
      parseFrets(pickedShapes[nm])
        .map((f, s) => [s, f])
        .filter(x => x[1] >= 0),
      song.tuning
    );

    for (const x of allEvents) {
      if (x.c === nm) {
        x.n = n;
      } else if (x.b === nm) {
        x.full = n;
        x.n = [n[0]];
      }
    }

    pendingTake = null;
    drawChordRow();
    updateSign();
  };

  $('hear').onclick = () => {
    const e = songEvents[Math.min(eventIndex, songEvents.length - 1)];

    if (!e) return;
    startAudio();
    const d = makePluck(
      eventToMidi(e, song).map(m => m + tuningOffset),
      audioContext.sampleRate,
      1.8
    );
    // then each hammer-on, slide or bend, a moment later on the same string
    const rate = audioContext.sampleRate;

    laterNotes(e).forEach((n, k) => {
      const from = Math.round(rate * 0.32 * (k + 1));
      const next = makePluck(
        eventToMidi({ n }, song).map(m => m + tuningOffset),
        rate,
        1.8
      );
      const fade = rate * 0.02;

      for (let i = from; i < d.length; i++) {
        const mix = Math.min(1, (i - from) / fade);
        d[i] = d[i] * (1 - mix) + next[i - from] * 0.8 * mix;
      }
    });
    const b = audioContext.createBuffer(1, d.length, audioContext.sampleRate);

    b.copyToChannel(d, 0);
    const s = audioContext.createBufferSource();
    const v = audioContext.createGain();

    v.gain.value = 0.5;
    s.buffer = b;
    s.connect(v).connect(audioContext.destination);
    s.start();
    muteUntil = audioContext.currentTime + 1.9;
    pendingTake = null;
  };

  $('mic').onclick = async () => {
    const a = startAudio();

    $('micmsg').textContent = '';

    if (micStream) {
      stopDelayTest();
      micStream.getTracks().forEach(t => t.stop());
      micStream = null;
      $('mic').textContent = 'Turn mic on';
      $('meter').firstChild.style.width = 0;
      matchReadings = null;
      updateMatchButton();
      showTunerPrompt();
      return;
    }

    const { id: want, name: nm } = store.get('roads.mic', {});
    const ask = id =>
      navigator.mediaDevices.getUserMedia({
        audio: {
          ...(id
            ? {
                deviceId: {
                  exact: id,
                },
              }
            : {}),
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

    try {
      micStream = await (want
        ? ask(want).catch(e => {
            if (e.name === 'NotAllowedError') throw e;
            return ask();
          })
        : ask());
      // the browser can hand out new ids, so fall back on the name
      if (nm && micStream.getAudioTracks()[0].label !== nm) {
        const d = (await navigator.mediaDevices.enumerateDevices()).find(
          x => x.kind === 'audioinput' && x.label === nm
        );
        if (d) {
          const s2 = await ask(d.deviceId).catch(() => null);
          if (s2) {
            micStream.getTracks().forEach(t => t.stop());
            micStream = s2;
          }
        }
      }
    } catch (e) {
      $('micmsg').textContent =
        e.name === 'NotFoundError'
          ? 'No microphone found. Plug one in and try again.'
          : 'The mic is blocked. Allow it for this page and in your browser, then press the button again. If that doesn’t work, try Chrome.';
      return;
    }

    const src = a.createMediaStreamSource(micStream);
    const lp = a.createBiquadFilter();

    lp.type = 'lowpass';
    lp.frequency.value = 1500;
    analyser = a.createAnalyser();
    analyser.fftSize = 8192;
    fastAnalyser = a.createAnalyser();
    fastAnalyser.fftSize = 2048;
    src.connect(analyser);
    src.connect(lp).connect(fastAnalyser);
    onsetDetector = new OnsetDetector(a.sampleRate);
    $('mic').textContent = 'Turn mic off';

    if (!isPlaying) {
      showMessage('Ready', 'Press Start.');
    }

    showTunerPrompt();
    listMics();
  };

  // which microphone or audio interface to listen to. Browsers only name them once the mic is allowed.
  async function listMics() {
    if (!micStream) return;
    let inputs = [];

    try {
      inputs = (await navigator.mediaDevices.enumerateDevices()).filter(
        d => d.kind === 'audioinput' && d.deviceId
      );
    } catch {}

    if (!micStream || !inputs.length) return;

    const now = micStream.getAudioTracks()[0]?.getSettings().deviceId;

    $('inp').innerHTML = inputs
      .map(
        (d, i) =>
          `<option value="${escapeHtml(d.deviceId)}">${escapeHtml(d.label || 'Input ' + (i + 1))}</option>`
      )
      .join('');
    $('inp').value = inputs.some(d => d.deviceId === now) ? now : inputs[0].deviceId;
  }

  $('inp').onchange = async () => {
    if (!$('inp').value) return;
    store.set('roads.mic', {
      id: $('inp').value,
      name: $('inp').selectedOptions[0].text,
    });
    pendingTake = null;
    roomNoise = null;

    if (micStream) {
      await $('mic').onclick();
      await $('mic').onclick();
    }
  };

  if (navigator.mediaDevices) {
    navigator.mediaDevices.ondevicechange = listMics;
  }

  $('tune').onclick = () => {
    stopDelayTest();
    const on = $('tune').ariaPressed !== 'true';

    $('tune').ariaPressed = on;

    if (on && isPlaying) {
      pausePlaying();
    }

    matchReadings = null;
    recentPitches = [];
    updateMatchButton();
    $('tuneout').textContent = '';
    showTunerPrompt();
  };

  $('match').onclick = () => {
    if (!micStream) {
      return ($('tuneout').textContent = 'Turn the mic on first');
    }

    recentPitches = [];

    if (tuningOffset && !matchReadings) {
      tuningOffset = 0;
      store.set('roads.guitarPitch', 0);
      updateMatchButton();
      $('tuneout').textContent = `Back to standard pitch. ${askForPluck()}`;
      return;
    }

    if (matchReadings) {
      matchReadings = null;
      $('tuneout').textContent = askForPluck();
    } else {
      matchReadings = [];
      askForString();
    }

    updateMatchButton();
  };

  setFormPattern('0'); // fill in the Strumming list
  setFormTuning(STANDARD_TUNING);

  for (const k of ['dA', 'dB']) {
    $(k).onchange = () => {
      store.set('roads.drill', [$('dA').value, $('dB').value]);
      reset();
    };
  }

  for (const k of SETTING_IDS) {
    $(k).addEventListener('input', () => {
      const b = beatsPerSecond();

      saveSettings();

      if (k === 'mode') {
        reset();
      }

      if (k === 'speed') {
        lowestSpeed =
          isPlaying || results.some(Boolean)
            ? Math.min(lowestSpeed, +$('speed').value)
            : +$('speed').value;
      }

      if (k === 'speed' && isPlaying && !isWaitMode()) {
        startTime = audioContext.currentTime - songPosition / beatsPerSecond();
      }
    });
  }

  const ownPattern = () => {
    const { time, spots, pattern } = readRhythm(formPattern);
    if (pattern) return pattern;
    if (time === '4/4' && spots === 8) return 'D-DU-UDU';
    const each = spots / meterOf(time).beats;
    return ('D' + '-'.repeat(each - 1)).repeat(spots / each);
  };

  $('tuning').onchange = e => {
    const own = e.target.value === 'own';

    tuningPicked = true;
    setFormTuning(own ? formTuning : e.target.value.split(',').map(Number), own);
  };

  $('strings').onchange = e => {
    const string = e.target.dataset.s;
    const next = [...$('strings').querySelectorAll('select')].map(x =>
      x.value ? +x.value : null
    );

    // at least one string has to stay on
    if (next.some(m => m != null)) {
      tuningPicked = true;
      setFormTuning(next, isStandard(next));
    } else {
      setFormTuning(formTuning, true);
    }

    $('strings').querySelector(`[data-s="${string}"]`).focus();
  };

  $('strum').onchange = e => {
    const own = e.target.value === 'own';
    setFormPattern(
      own || !e.target.value
        ? writeRhythm({ ...readRhythm(formPattern), pattern: own ? ownPattern() : '' })
        : e.target.value
    );
    if (own) {
      $('strum').value = 'own';
    }
  };

  $('time').onchange = e => {
    if (e.target.value === 'other') {
      $('timeo').hidden = false;
      $('timea').focus();
    } else {
      reshapePattern({ time: e.target.value });
    }
    readSongText($('text').value);
  };
  $('timea').onchange = $('timeb').onchange = () => {
    const top = Math.min(16, Math.max(1, Math.round(+$('timea').value) || 4));
    reshapePattern({ time: `${top}/${$('timeb').value}` });
    readSongText($('text').value);
  };
  $('split').onchange = e => reshapePattern({ spots: +e.target.value });
  $('pbars').onchange = e => reshapePattern({ bars: +e.target.value });

  $('slots').onclick = e => {
    const b = e.target.closest('button');

    if (!b) return;
    const rhythm = readRhythm(formPattern);
    const v = [...rhythm.pattern];
    const k = +b.dataset.k;

    v[k] = {
      '-': 'D',
      D: 'U',
      U: 'B',
      B: 'X',
      X: '-',
    }[v[k]];
    setFormPattern(writeRhythm({ ...rhythm, pattern: v.join('') }));
    $('slots').querySelector(`[data-k="${k}"]`).focus();
  };

  $('scene').innerHTML = Object.entries(SCENES)
    .map(([k, v]) => `<option value="${k}">${v.name}</option>`)
    .join('');
  $('scene').onchange = e => setScene(e.target.value);

  $('part').onchange = e => {
    const i = +e.target.value;
    const l = song.sections || [];

    $('from').value = i < 0 ? 1 : Math.floor(l[i].t / barBeats()) + 1;
    $('to').value =
      i < 0
        ? song.bars
        : Math.max(
            1,
            Math.ceil(
              (
                l[i + 1] || {
                  t: song.bars * barBeats(),
                }
              ).t / barBeats()
            )
          );
    reset();
  };

  $('from').onchange = $('to').onchange = reset;
  $('song').onchange = e => openSong(+e.target.value);

  function showList(scales) {
    onScales = scales;
    store.set('roads.onScales', scales);
  }

  $('swap').onclick = () => {
    if (isPlaying) {
      pausePlaying();
    }

    showList(!onScales);
    openSong(lastOpen());
  };

  document.addEventListener('pointerdown', e => {
    if (e.target !== $('del')) {
      cancelDelete();
    }
  });
  $('del').addEventListener('blur', cancelDelete);

  $('edit').onclick = () => {
    editSong(currentSong);
    $('loadh').scrollIntoView({
      behavior: 'smooth',
    });
  };

  $('clear').onclick = clearForm;

  // About: a bubble over the page. The link, Escape or a click anywhere else closes it
  const showAbout = on => {
    $('about').hidden = !on;
    $('aboutb').ariaExpanded = on;
  };

  $('aboutb').onclick = () => showAbout($('about').hidden);

  addEventListener('click', e => {
    if (!$('about').hidden && !e.target.closest('#about, #aboutb')) {
      showAbout(false);
    }
  });

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('about').hidden) {
      showAbout(false);
      $('aboutb').focus();
    }
  });

  for (const q of document.querySelectorAll('.q')) {
    q.onclick = () => {
      const t = $(q.getAttribute('aria-controls'));
      t.hidden = !t.hidden;
      q.setAttribute('aria-expanded', !t.hidden);
    };
  }

  // ==========================================================================
  // Moving to another device
  // ==========================================================================

  // Mic choice and mic delay stay behind, because they belong to the device.
  const PORTABLE_SETTINGS = ['mode', 'speed', 'buzz', 'loop', 'click'];
  const showMoveMessage = t => ($('movemsg').textContent = t);
  const asObject = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

  const settingsBackup = () => ({
    ...Object.fromEntries(
      PORTABLE_SETTINGS.map(k => [k, $(k).type === 'checkbox' ? $(k).checked : $(k).value])
    ),
    scene,
    ref: Math.round(tuningOffset * 1000) / 1000,
    pick: {
      ...pickedShapes,
    },
    drill: store.get('roads.drill', []),
  });

  // Files and links can come from anywhere, so every value is checked before it's used.
  function restoreBackup(backup) {
    backup = asObject(backup);

    for (const k of PORTABLE_SETTINGS) {
      const e = $(k);
      const v = backup[k];
      if (e.type === 'checkbox') {
        if (typeof v === 'boolean') {
          e.checked = v;
        }
      } else if (e.type === 'range') {
        if (isFinite(v) && v != null && v !== '') {
          e.value = v;
        }
      } else if ([...e.options].some(o => o.value === String(v))) {
        e.value = String(v);
      }
    }

    if (typeof backup.ref === 'number' && Math.abs(backup.ref) <= 3.5) {
      tuningOffset = backup.ref;
      store.set('roads.guitarPitch', tuningOffset);
    }

    for (const [c, f] of Object.entries(asObject(backup.pick))) {
      if (Object.hasOwn(ALTERNATIVES, c) && [OPEN_CHORDS[c], ...ALTERNATIVES[c]].includes(f)) {
        pickedShapes[c] = f;
      }
    }

    store.set('roads.shapes', pickedShapes);

    if (
      Array.isArray(backup.drill) &&
      backup.drill.length === 2 &&
      backup.drill.every(c => typeof c === 'string' && CHORD_PATTERN.test(c))
    ) {
      store.set('roads.drill', backup.drill);
    }

    saveSettings();

    if (typeof backup.scene === 'string' && Object.hasOwn(SCENES, backup.scene)) {
      setScene(backup.scene);
    }

    openSong(currentSong);
  }

  // the same song or scale on two devices: keep each setup's record and latest pass
  function mergeRuns(z, runs) {
    const seen = new Set((z.runs || []).map(y => y.d));
    z.runs = [...(z.runs || []), ...runs.filter(y => !seen.has(y.d))].sort(
      (a, b) => a.d - b.d
    );
    z.runs = z.runs
      .filter((y, i, l) => {
        const m = l.filter(v => v.k === y.k);
        return y === m.at(-1) || y === bestPass(m);
      })
      .slice(-200);
  }

  const cleanRuns = list =>
    (Array.isArray(list) ? list : [])
      .filter(
        z =>
          z &&
          /^\d{1,4}\|\d{1,4}\|(wait|time)\|(?:[DUBX0-]{1,8}|\d{1,2}\/\d{1,2}:\d{1,3}:[DUBX0-]{1,600})$/.test(
            z.k
          ) &&
          Number.isInteger(z.v) &&
          z.v >= 25 &&
          z.v <= 120 &&
          Number.isInteger(z.p) &&
          z.p >= 0 &&
          z.p <= 100 &&
          Number.isFinite(z.d)
      )
      .slice(-200)
      .map(z => ({
        k: z.k,
        p: z.p,
        v: z.v,
        a: Number.isFinite(z.a) ? z.a : null,
        d: z.d,
      }));

  function cleanSong(raw) {
    raw = asObject(raw);
    const int = (v, a, b, d) =>
      Number.isFinite(+v) && v != null ? Math.min(b, Math.max(a, Math.round(+v))) : d;
    const sec = l =>
      (Array.isArray(l) ? l : [])
        .slice(0, 200)
        .filter(y => y && isFinite(y.t))
        .map(y => ({
          t: +y.t,
          name: String(y.name).slice(0, 60),
        }));

    const clean = {
      name: String(raw.name || 'Untitled song').slice(0, 60),
      bpm: int(raw.bpm, 30, 260, 90),
      capo: int(raw.capo, 0, 11, 0),
      strum: (q => (q === '0' ? 0 : q))(writeRhythm(readRhythm(raw.strum))),
      tuning:
        Array.isArray(raw.tuning) &&
        raw.tuning.length === 6 &&
        raw.tuning.some(m => m != null) &&
        raw.tuning.every(m => m === null || (Number.isInteger(m) && m > 20 && m < 90))
          ? raw.tuning
          : STANDARD_TUNING,
    };

    if (raw.tuned) {
      clean.tuned = 1;
    }

    const rn = cleanRuns(raw.runs);

    if (rn.length) {
      clean.runs = rn;
    }

    if (typeof raw.text === 'string' && raw.text) {
      clean.text = raw.text.slice(0, 300000);
      clean.use = ['all', 'chords', 'tab'].includes(raw.use) ? raw.use : 'all';
      if (['auto', 'slower', 'faster', 0.5, 1, 2, 4].includes(raw.perChord)) {
        clean.perChord = raw.perChord;
      }
      return parseText(clean.text, {
        use: clean.use,
      }).events.length
        ? clean
        : null;
    }

    if (!Array.isArray(raw.events)) return null;
    clean.events = raw.events
      .slice(0, 20000)
      .filter(
        e =>
          e &&
          isFinite(e.t) &&
          Array.isArray(e.n) &&
          e.n.length &&
          e.n.every(
            z =>
              Array.isArray(z) &&
              Number.isInteger(z[0]) &&
              z[0] >= 0 &&
              z[0] < 6 &&
              Number.isInteger(z[1]) &&
              z[1] >= 0 &&
              z[1] <= 30
          )
      )
      .map(e => ({
        t: +e.t,
        n: e.n.map(z => [z[0], z[1]]),
      }));

    if (!clean.events.length) return null;
    clean.sections = sec(raw.sections);
    clean.bars = Math.max(
      int(raw.bars, 1, 5000, 1),
      Math.ceil((clean.events.at(-1).t + 0.01) / meterOf(readRhythm(clean.strum).time).beats)
    );
    return clean;
  }

  $('exp').onclick = () => {
    const name = 'country-roads-backup.json';
    const data = JSON.stringify({
      app: 'country-roads',
      v: 1,
      settings: settingsBackup(),
      songs,
      scales: scaleRuns(),
      best: store.get('roads.drillBest', {}),
      got: earnedSongs,
    });

    const a = document.createElement('a');

    a.href = URL.createObjectURL(
      new Blob([data], {
        type: 'application/json',
      })
    );
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 9e3);
    showMoveMessage('Saved. Open that file on your other device with Open a saved file.');
  };

  $('impb').onclick = () => $('imp').click();

  $('imp').onchange = async e => {
    const f = e.target.files[0];

    e.target.value = '';
    if (!f) return;
    let d;

    try {
      if (f.size > 2e7) throw 0;
      d = JSON.parse(await f.text());
    } catch {}

    if (asObject(d).app !== 'country-roads') {
      return showMoveMessage("That isn't a Country Roads file.");
    }

    const old = songs.length;
    const starter = q => STARTER_SONGS.some(z => z.name === q.name);
    const same = (a, b) =>
      a.name === b.name &&
      (a.text || JSON.stringify(a.events)) === (b.text || JSON.stringify(b.events));
    const all_ = (Array.isArray(d.songs) ? d.songs : []).slice(0, 2000).map(cleanSong);
    const good = all_.filter(Boolean);
    const add = good.filter(
      (q, i) => !songs.some(z => same(z, q)) && good.findIndex(z => same(z, q)) === i
    );

    // same song on both: combine the scores
    for (const q of good) {
      const z = songs.find(z => same(z, q));
      if (z && q.runs) {
        mergeRuns(z, q.runs);
      }
    }

    songs = [...songs, ...add];
    const fits = store.set('roads.songs', songs);
    const h = store.get('roads.drillBest', {});

    for (const [k, v] of Object.entries(asObject(d.best))) {
      if (Number.isInteger(v) && k.length < 40 && !(h[k] >= v)) {
        h[k] = v;
      }
    }

    store.set('roads.drillBest', h);

    for (const q of SCALES) {
      const runs = cleanRuns(asObject(d.scales)[q.id]);
      if (runs.length) {
        mergeRuns(q, runs);
      }
    }

    saveScaleRuns();
    const gd = asObject(d.got);

    earnedSongs = {
      a: cleanIdList([...earnedSongs.a, ...cleanIdList(gd.a)]),
      f: cleanIdList([...earnedSongs.f, ...cleanIdList(gd.f)]),
    };
    store.set('roads.earned', earnedSongs);
    updateRoadPicker();
    restoreBackup(d.settings);

    if (add.length && songs.slice(0, old).every(starter)) {
      onScales = false;
      openSong(old);
    }

    const bad = all_.length - good.length;

    showMoveMessage(
      `Settings loaded. ${add.length ? `Added ${add.length} ${add.length === 1 ? 'song' : 'songs'}.` : 'You already had all the songs.'}${bad ? ` ${bad} couldn't be read.` : ''}${fits ? '' : ' Your browser’s storage is full, so the new songs will be gone after you close this page.'}`
    );
  };

  const loadQrLibrary = () =>
    window.qrcode
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const q = document.createElement('script');

          q.src = 'vendor/qrcode/qrcode.js';
          q.onload = ok;
          q.onerror = no;
          document.head.append(q);
        });

  $('qrb').onclick = async () => {
    const b = $('qr');
    const show = b.hidden;

    b.hidden = true;
    $('qrb').ariaExpanded = false;
    showMoveMessage('');
    if (!show) return;

    try {
      await loadQrLibrary();
    } catch {
      return showMoveMessage("Couldn't load the QR code maker. Check your internet and try again.");
    }

    const q = qrcode(0, 'L');

    q.addData(
      location.href.split('#')[0] +
        '#set=' +
        btoa(JSON.stringify(settingsBackup()))
          .replace(/\+/g, '-')
          .replace(/\//g, '_')
          .replace(/=+$/, '')
    );
    q.make();
    const n = q.getModuleCount();
    let d = '';

    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (q.isDark(y, x)) {
          d += `M${x + 4} ${y + 4}h1v1h-1z`;
        }
      }
    }

    b.innerHTML = `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code with your settings" shape-rendering="crispEdges"><path d="${d}"/></svg><p>Scan this with your other device's camera. It brings over your theme, mode, speed and other settings, but not your songs.</p>`;
    b.hidden = false;
    $('qrb').ariaExpanded = true;
  };

  function readLinkSettings() {
    const m = /^#set=([\w-]{2,4000})$/.exec(location.hash);

    if (!m) return false;
    history.replaceState(null, '', location.pathname + location.search);

    try {
      restoreBackup(JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))));
      store.set('roads.welcomed', 1);
      showMessage('Settings loaded', 'They match your other device now.');
    } catch {
      showMessage('Ready', "Couldn't read the settings in that link.");
    }

    return true;
  }

  addEventListener('hashchange', readLinkSettings);

  // How to play: opens by itself the first time, and from its button after that
  $('how').onclick = () => {
    if (isPlaying) {
      pausePlaying();
    }

    $('hitry').textContent = 'Close';
    showModeChoice();
    $('hiriver').hidden = !songs.some(q => q.name === STARTER_SONGS[0].name);
    $('hi').showModal();
  };

  $('hitry').onclick = () => $('hi').close();

  // the same choice as Mode in Settings
  const MODE_WORDS = {
    time: 'The road keeps rolling, and you play along.',
    wait: 'The road waits at each note until you play it right.',
    drill: 'Switch between two chords for one minute.',
  };

  const showModeChoice = () => {
    $('himode').value = $('mode').value;
    $('himodet').textContent = MODE_WORDS[$('mode').value];
  };

  $('himode').onchange = () => {
    $('mode').value = $('himode').value;
    $('mode').dispatchEvent(new Event('input'));
    showModeChoice();
  };

  $('hiadd').onclick = () => {
    $('hi').close();
    if (editingIndex != null) {
      clearForm();
    }

    $('loadh').scrollIntoView({
      behavior: 'smooth',
    });
    $('text').focus({
      preventScroll: true,
    });
  };

  $('hi').onclick = e => {
    if (e.target === $('hi')) {
      const q = $('hi').getBoundingClientRect();
      if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) {
        $('hi').close();
      }
    }
  };

  // ==========================================================================
  // The song form and the song builder
  // ==========================================================================

  // a way to guess, or a number of bars
  const chordTiming = () => +$('per').value || $('per').value;

  function readSongText(text) {
    const found = findTime(text);

    if (found !== foundTime) {
      foundTime = found;
      if (found) {
        reshapePattern({ time: found });
      }
    }

    const parsed = parseText(text, {
      use: $('use').value,
      perChord: chordTiming(),
      bpm: +$('bpm').value,
      strum: writeRhythm({ ...readRhythm(formPattern), pattern: '' }),
    });

    $('usel').hidden = parsed.kind !== 'mixed';
    $('perl').hidden = !parsed.loose || $('use').value === 'tab';
    $('strumf').hidden = parsed.events.length > 0 && !parsed.events.some(e => e.d);

    if (parsed.capo != null) {
      $('capo').value = parsed.capo;
    }

    if (parsed.bpm) {
      $('bpm').value = parsed.bpm;
    }

    if (!tuningPicked) {
      setFormTuning(parsed.askedTuning || STANDARD_TUNING);
    }

    const sp = parsed.events.some(e => e.d) ? findStrumPattern(text) : '';

    if (sp !== foundPattern) {
      foundPattern = sp;
      if (sp && sp !== '?') {
        setFormPattern(sp);
      }
    }

    const sl = [...new Set(parsed.events.map(e => e.c).filter(c => simplifiedChords.has(c)))];

    $('loadmsg').textContent = text.trim()
      ? parsed.events.length
        ? `Found ${parsed.events.length} ${parsed.kind === 'chords' ? 'chords' : parsed.kind === 'tab' ? 'notes' : 'notes and chords'} over ${parsed.bars} bars.` +
          (parsed.lyrics.length ? ' The words will show too.' : '') +
          (parsed.askedTuning &&
          !isStandard(parsed.askedTuning) &&
          parsed.askedTuning.join() === formTuning.join()
            ? ' Tuning is filled in from the sheet.'
            : '') +
          (parsed.cut ? ' It’s too long to use all of it, so the rest was left out.' : '') +
          (sl.length ? ` Shown as a simpler shape: ${sl.join(', ')}.` : '') +
          (sp === '?'
            ? ' It couldn’t work out the strumming on this sheet, so set Strumming yourself.'
            : sp && sp === formPattern
              ? ' Strumming is filled in from the sheet. Check that it sounds right.'
              : '')
        : 'No tab or chords found yet.'
      : '';
  }

  $('use').onchange = $('per').onchange = () => readSongText($('text').value);

  $('text').oninput = () => readSongText($('text').value);

  // build a song by tapping
  let clearBuilder;

  (() => {
    const NAT = 'C D E F G A B'.split(' ');
    const ACC = 'C# Eb F# Ab Bb'.split(' ');
    const MIN = 'C# Eb F# G# Bb'.split(' ');
    const ks = (q, a = ACC) => [NAT.map(r => r + q), a.map(r => r + q)];

    const GRP = {
      Common: ['G C D E A F Em Am Dm Bm Cadd9 Em7 Am7 D7 G7 A7 E7 B7 Dsus4 Fmaj7'.split(' ')],
      Major: ks(''),
      Minor: ks('m', MIN),
      Seventh: ks('7'),
      'Minor 7': ks('m7', MIN),
      'Major 7': ks('maj7'),
      Sus: [NAT.map(r => r + 'sus2'), NAT.map(r => r + 'sus4')],
      Power: ks('5'),
      Slash: ['G/B D/F# C/G Am/G C/B C/E D/A A/C# G/D F/C E/G# F/A'.split(' ')],
      'Any chord': 0,
      'Single notes': 0,
    };

    const KIND = [
      ['', 'Major'],
      ['m', 'Minor'],
      ['7', '7'],
      ['m7', 'Minor 7'],
      ['maj7', 'Major 7'],
      ['5', 'Power chord (5)'],
      ['sus2', 'Sus2'],
      ['sus4', 'Sus4'],
      ['7sus4', '7sus4'],
      ['add9', 'Add9'],
      ['madd9', 'Minor add9'],
      ['6', '6'],
      ['m6', 'Minor 6'],
      ['6/9', '6/9'],
      ['9', '9'],
      ['m9', 'Minor 9'],
      ['maj9', 'Major 9'],
      ['11', '11'],
      ['m11', 'Minor 11'],
      ['13', '13'],
      ['dim', 'Diminished'],
      ['dim7', 'Diminished 7'],
      ['m7b5', 'Minor 7 flat 5'],
      ['aug', 'Augmented'],
      ['mmaj7', 'Minor major 7'],
      ['7b5', '7 flat 5'],
      ['7#5', '7 sharp 5'],
      ['7b9', '7 flat 9'],
      ['7#9', '7 sharp 9'],
    ];

    $('grps').innerHTML = Object.keys(GRP)
      .map(
        k =>
          `<button type="button" aria-expanded="false" aria-controls="${k === 'Any chord' ? 'anyc' : k === 'Single notes' ? 'notes' : 'chips'}">${k}</button>`
      )
      .join('');

    function group(k) {
      for (const b of $('grps').children) {
        b.ariaExpanded = b.textContent === k;
      }

      const g = GRP[k];

      $('chips').hidden = !g;
      $('anyc').hidden = k !== 'Any chord';
      $('notes').hidden = k !== 'Single notes';
      $('mkx').hidden = !k;
      $('same').checked = false;
      $('samet').textContent =
        k === 'Single notes'
          ? 'Play it together with the last note'
          : 'Put it in the same bar as the last chord';

      if (g) {
        $('chips').ariaLabel = k + ' chords';
        $('chips').innerHTML = g
          .map(l => l.map(c => `<button type="button">${c}</button>`).join(''))
          .join('<i class="brk"></i>');
      }

      if (k === 'Any chord') {
        anyShow();
      }

      if (k === 'Single notes') {
        board();
      }
    }

    $('grps').onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        group(b.ariaExpanded === 'true' ? '' : b.textContent);
      }
    };

    // roll: the tab being tapped in, so the next note carries on from it
    const past = [];
    let roll = null;

    function put(v) {
      const t = $('text');

      past.push([t.value, roll && JSON.stringify(roll)]);

      if (past.length > 200) {
        past.shift();
      }

      $('undo').disabled = false;
      t.value = v;
      t.scrollTop = t.scrollHeight;
      readSongText(v);
    }

    $('undo').onclick = () => {
      const x = past.pop();

      if (!x || $('text').readOnly) return;
      $('text').value = x[0];
      roll = x[1] && JSON.parse(x[1]);
      $('undo').disabled = !past.length;
      readSongText(x[0]);
    };

    clearBuilder = () => {
      past.length = 0;
      roll = null;
      $('undo').disabled = true;
    };

    function addChord(c) {
      const t = $('text');

      if (t.readOnly) return;
      const v = t.value.trimEnd();
      const end = v.slice(v.lastIndexOf('\n') + 1);
      const tab = isTab(end);
      const bar = end.endsWith('|') && !tab;

      put(
        $('same').checked && bar && /[A-G]/.test(end)
          ? v.slice(0, -1).trimEnd() + ' ' + c + ' |'
          : v + (!v ? '| ' : bar ? ' ' : tab ? '\n\n\n| ' : '\n| ') + c + ' |'
      );
      roll = null;
    }

    $('chips').onclick = e => {
      if (e.target.tagName === 'BUTTON') {
        addChord(e.target.textContent);
      }
    };

    $('aR').innerHTML = [
      'C',
      'C#',
      'Db',
      'D',
      'Eb',
      'E',
      'F',
      'F#',
      'Gb',
      'G',
      'G#',
      'Ab',
      'A',
      'Bb',
      'B',
    ]
      .map(r => `<option>${r}</option>`)
      .join('');
    $('aQ').innerHTML = KIND.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
    $('aB').innerHTML =
      '<option value="">Same as chord</option>' +
      ROOT_NAMES.map(r => `<option>${r}</option>`).join('');

    const anyName = () =>
      $('aR').value +
      $('aQ').value +
      ($('aB').value && $('aB').value !== $('aR').value ? '/' + $('aB').value : '');

    function anyShow() {
      const n = anyName();
      const f = chordShape(n);

      $('aD').innerHTML = diagram(f, fingers(f));
      $('aD').ariaLabel = n + ' chord shape';
      $('aM').textContent = simplifiedChords.has(n)
        ? `${n} with that bass note doesn’t fit under one hand, so this is the plain chord.`
        : n;
    }

    for (const k of ['aR', 'aQ', 'aB']) {
      $(k).onchange = anyShow;
    }

    $('aAdd').onclick = () => addChord(anyName());

    // the fretboard for single notes
    const tun = () => formTuning.map((m, i) => m ?? STANDARD_TUNING[i]);

    function board() {
      const t = tun();
      $('fb').innerHTML =
        `<div aria-hidden="true"><span></span>${Array.from(
          {
            length: 13,
          },
          (_, f) => `<span class="${[3, 5, 7, 9, 12].includes(f) ? 'on' : ''}">${f}</span>`
        ).join('')}</div>` +
        [5, 4, 3, 2, 1, 0]
          .filter(s => formTuning[s] != null)
          .map(
            (s, row) =>
              `<div><span aria-hidden="true">${ROOT_NAMES[t[s] % 12]}</span>${Array.from(
                {
                  length: 13,
                },
                (_, f) => {
                  const n = ROOT_NAMES[(t[s] + f) % 12];
                  return `<button type="button" data-s="${s}" data-f="${f}" tabindex="${!row && !f ? 0 : -1}" class="${n[1] ? '' : 'nat'}" aria-label="String ${6 - s}, ${f ? 'fret ' + f : 'open'}, ${n}">${n}</button>`;
                }
              ).join('')}</div>`
          )
          .join('');
    }

    let boardTuning = formTuning.join();

    onNewTuning = () => {
      if (boardTuning === formTuning.join()) return;
      boardTuning = formTuning.join();
      roll = null;
      if (!$('notes').hidden) {
        board();
      }
    };

    $('fb').onkeydown = e => {
      const b = e.target.closest('button');
      const d = {
        ArrowLeft: [0, -1],
        ArrowRight: [0, 1],
        ArrowUp: [1, 0],
        ArrowDown: [-1, 0],
      }[e.key];

      if (!b || !d) return;
      e.preventDefault();
      const n = $('fb').querySelector(
        `[data-s="${+b.dataset.s + d[0]}"][data-f="${+b.dataset.f + d[1]}"]`
      );

      if (n) {
        b.tabIndex = -1;
        n.tabIndex = 0;
        n.focus();
      }
    };

    function draw() {
      const t = tun();
      const nm = t.map((m, i) => (i === 5 && m % 12 === 4 ? 'e' : ROOT_NAMES[m % 12]));
      const w = Math.max(...nm.map(n => n.length));
      const n = Math.max(1, Math.ceil(roll.at / 16));
      const o = [];

      for (let b = 0; b < n; b += 2) {
        o.push(
          [5, 4, 3, 2, 1, 0]
            .map(s => {
              let l = nm[s].padEnd(w) + '|';
              for (let k = b; k < Math.min(n, b + 2); k++) {
                let r = '';
                for (let c = 0; c < 32;) {
                  const x = roll.n.find(y => y[0] * 2 === k * 32 + c && y[1] === s);
                  const u = x ? String(x[2]) : '-';
                  r += u;
                  c += u.length;
                }

                l += r + '|';
              }

              return l;
            })
            .join('\n')
        );
      }

      return o.join('\n\n');
    }

    function addNote(s, f) {
      const t = $('text');

      if (t.readOnly) return;
      const v = t.value.trimEnd();
      const L = +$('nL').value;
      const go = roll && v === roll.pre + roll.out;
      const old = roll;
      let r = go
        ? JSON.parse(JSON.stringify(roll))
        : {
            pre: v ? v + '\n\n\n' : '',
            n: [],
            at: 0,
          };

      if (s != null && $('same').checked && r.n.length) {
        const c = r.n.at(-1)[0];
        r.n = r.n.filter(x => !(x[0] === c && x[1] === s));
        r.n.push([c, s, f]);
      } else {
        if (s != null) {
          r.n.push([r.at, s, f]);
        }

        r.at += L;
      }

      roll = r;
      r.out = draw();
      const o = r.pre + r.out;

      roll = old;
      put(o);
      roll = r;
    }

    $('fb').onclick = e => {
      const b = e.target.closest('button');

      if (!b) return;

      for (const x of $('fb').querySelectorAll('[tabindex="0"]')) {
        x.tabIndex = -1;
      }

      b.tabIndex = 0;
      addNote(+b.dataset.s, +b.dataset.f);
    };

    $('nR').onclick = () => addNote();
    group('');
  })();

  $('save').onclick = () => {
    const num = (i, a, b, d) => Math.min(b, Math.max(a, +$(i).value || d));
    const s = {
      name: $('songtitle').value.trim() || 'Untitled song',
      bpm: num('bpm', 30, 260, 90),
      capo: num('capo', 0, 11, 0),
      strum: formPattern === '0' ? 0 : formPattern,
      tuning: formTuning,
      tuned: 1,
    };

    if (guitarProScore) {
      Object.assign(s, takeTrack(+$('track').value), { tuning: formTuning });
      s.bpm = Math.min(
        260,
        Math.max(30, Math.round(s.bpm / meterOf(readRhythm(s.strum).time).quarters))
      );
    } else if ($('text').readOnly) {
      for (const k of ['events', 'sections', 'bars']) {
        s[k] = songs[editingIndex][k];
      }
    } else {
      s.text = $('text').value;
      s.use = $('use').value;
      s.perChord = chordTiming();
      if (
        !parseText(s.text, {
          use: s.use,
        }).events.length
      ) {
        return ($('loadmsg').textContent =
          'No tab or chords found. A tab needs its six string lines together.');
      }
    }

    if (!buildSong(s).events.length) {
      return ($('loadmsg').textContent =
        'All of its notes are on strings that are turned off. Turn one back on under Tuning.');
    }

    const before = [...songs];
    let at = editingIndex;

    if (at == null) {
      at = songs.push(s) - 1;
    } else {
      const o = songs[at];
      if (o.runs && o.text === s.text && (o.use || 'all') === (s.use || 'all') && (o.perChord || 1) === (s.perChord || 1)) {
        s.runs = o.runs;
      }

      songs[at] = s;
    }

    if (!store.set('roads.songs', songs)) {
      songs = before;
      return ($('loadmsg').textContent =
        'Your browser’s storage is full, so this song wasn’t saved. Download your songs, then delete a few and try again.');
    }

    clearForm();
    showList(false);
    openSong(at);
    showBriefly('loadmsg', `Saved ${s.name}.`);
    scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  $('del').onclick = () => {
    if (!$('del').classList.contains('sure')) {
      $('del').classList.add('sure');
      $('del').textContent = 'Confirm delete';
      $('delmsg').textContent = 'Press again to delete it for good.';
      return;
    }

    const n = songs[currentSong].name;

    songs.splice(currentSong, 1);

    if (!songs.length) {
      songs = [...STARTER_SONGS];
    }

    store.set('roads.songs', songs);

    if (editingIndex != null) {
      clearForm();
    }

    openSong(Math.min(currentSong, songs.length - 1));
    showBriefly('delmsg', `Deleted ${n}.`);
  };

  // ==========================================================================
  // Reading uploaded files
  // ==========================================================================

  function takeTrack(index) {
    const staff = guitarProScore.tracks[index].staves[0];
    const ev = [];

    // one time signature all the way through, or else count in plain quarter notes
    const times = new Set(
      guitarProScore.masterBars.map(
        mb => `${mb.timeSignatureNumerator}/${mb.timeSignatureDenominator}`
      )
    );
    const time = times.size === 1 && isTime([...times][0]) ? [...times][0] : '4/4';
    const meter = meterOf(time);
    const ticks = 960 * meter.quarters;

    const m = new Map();

    for (const b of staff.bars) {
      for (const v of b.voices) {
        for (const bt of v.beats) {
          if (bt.isRest) continue;
          const n = bt.notes
            .filter(x => !x.isTieDestination && x.isStringed !== false)
            .map(x => [x.string - 1, x.fret]);

          if (!n.length) continue;
          const t = bt.absolutePlaybackStart / ticks;

          m.set(t, [...(m.get(t) || []), ...n]);
        }
      }
    }

    for (const [t, n] of [...m].sort((a, b) => a[0] - b[0])) {
      ev.push({
        t,
        n,
      });
    }

    const sections = [];

    try {
      for (const mb of guitarProScore.masterBars) {
        if (mb.section && mb.section.text) {
          sections.push({
            t: mb.start / ticks,
            name: mb.section.text,
          });
        }
      }
    } catch {}

    return {
      sections,
      events: ev,
      bars: Math.max(1, Math.ceil((ev.at(-1)?.t + 0.01 || 1) / meter.beats)),
      strum: writeRhythm({ time, spots: meter.splits[0].spots, pattern: '' }),
      tuning: [...staff.tuning].reverse(),
    };
  }

  const loadAlphaTab = () =>
    window.alphaTab
      ? Promise.resolve()
      : new Promise((ok, no) => {
          const s = document.createElement('script');

          s.src = 'vendor/alphatab/alphaTab.min.js';
          s.onload = ok;
          s.onerror = no;
          document.head.append(s);
        });

  $('upl').onclick = () => {
    $('file').value = '';
    $('file').click();
  };

  // PDFs: only ones with real text in them. A PDF gives each piece of text and where it sits, so the lines get rebuilt from that.
  const loadPdfScript = u =>
    new Promise((ok, no) => {
      const q = document.createElement('script');

      q.src = 'vendor/pdfjs/' + u;
      q.onload = ok;
      q.onerror = no;
      document.head.append(q);
    });

  const loadPdfLibrary = async () => {
    if (!window.pdfjsWorker) {
      await loadPdfScript('pdf.worker.min.js');
    }

    if (!window.pdfjsLib) {
      await loadPdfScript('pdf.min.js');
    }
  };

  // items: {s,x,y,w,h}, y grows upward
  function pageText(items, pageWidth) {
    const lines = l => {
      const o = [];

      for (const q of l.slice().sort((a, b) => b.y - a.y || a.x - b.x)) {
        const k = o.at(-1);
        if (k && Math.abs(k.y - q.y) < Math.max(k.h, q.h) * 0.4) {
          k.l.push(q);
        } else {
          o.push({
            y: q.y,
            h: q.h,
            l: [q],
          });
        }
      }

      const gaps = o
        .slice(1)
        .map((q, i) => o[i].y - q.y)
        .sort((a, b) => a - b);
      const st = gaps[gaps.length >> 1] || 0;

      return o
        .map((k, i) => {
          let t = '';
          let end = 0;
          const cw =
            k.l.reduce((a, q) => a + q.w, 0) / k.l.reduce((a, q) => a + q.s.length, 0) || 1;

          for (const q of k.l.sort((a, b) => a.x - b.x)) {
            if (t) {
              const n = Math.round((q.x - end) / cw);
              t += ' '.repeat(n > 0 ? n : q.x - end > cw * 0.25 ? 1 : 0);
            }

            t += q.s;
            end = q.x + q.w;
          }

          return (i && o[i - 1].y - k.y > st * 1.6 ? '\n' : '') + t.trimEnd();
        })
        .join('\n');
    };

    // two columns side by side? Look for an empty strip down the middle with a full column starting right after it
    for (let x = pageWidth * 0.35; x < pageWidth * 0.65; x += 4) {
      const R = items.filter(q => q.x >= x);
      const L = items.filter(q => q.x < x);
      const over = L.filter(q => q.x + q.w > x - 8).length;

      if (over > 2 || R.length < 8 || L.length < 8) continue;

      const x0 = Math.min(...R.map(q => q.x));
      const row = new Set(R.filter(q => q.x - x0 < 4).map(q => Math.round(q.y)));

      if (
        x0 - x < 8 &&
        row.size >= 8 &&
        row.size >= new Set(R.map(q => Math.round(q.y))).size * 0.6
      ) {
        return lines(L) + '\n\n' + lines(R);
      }
    }

    return lines(items);
  }

  async function pdfText(buf) {
    await loadPdfLibrary();
    const d = await pdfjsLib.getDocument({
      data: buf,
      isEvalSupported: false,
      disableFontFace: true,
    }).promise;
    const o = [];

    for (let i = 1; i <= Math.min(d.numPages, 30); i++) {
      const p = await d.getPage(i);
      const v = p.getViewport({
        scale: 1,
      });
      const c = await p.getTextContent();
      o.push(
        pageText(
          c.items
            .filter(q => q.str && q.str.trim() && Math.abs(q.transform[1]) < 0.01)
            .map(q => ({
              s: q.str,
              x: q.transform[4],
              y: q.transform[5],
              w: q.width,
              h: q.height || Math.abs(q.transform[3]),
            })),
          v.width
        )
      );
    }

    d.destroy();

    return o.join('\n\n');
  }

  const plainText = t =>
    t
      .slice(0, 3e5)
      .replace(/[‐-―−─━]/g, '-')
      .replace(/[│┃¦∣]/g, '|')
      .replace(/♯/g, '#')
      .replace(/♭/g, 'b');

  // Word (.docx) and OpenDocument (.odt) files are zip folders with the words in one XML file. The browser can unpack that by itself.
  // stops at 20 MB, so a tiny file can't unpack into something that fills up memory
  async function inflate(raw) {
    const r = new Blob([raw])
      .stream()
      .pipeThrough(new DecompressionStream('deflate-raw'))
      .getReader();
    const t = new TextDecoder();
    let o = '';
    let n = 0;

    for (;;) {
      const { done, value } = await r.read();
      if (done) return o + t.decode();

      if ((n += value.length) > 2e7) {
        r.cancel();
        throw 0;
      }

      o += t.decode(value, {
        stream: true,
      });
    }
  }

  async function readZipEntry(buf, want) {
    const view = new DataView(buf);
    const bytes = new Uint8Array(buf);
    const name = (o, n) => new TextDecoder().decode(bytes.subarray(o, o + n));
    let e = buf.byteLength - 22;

    while (e >= 0 && view.getUint32(e, true) !== 0x06054b50) {
      e--;
    }

    if (e < 0) throw 0;

    for (
      let o = view.getUint32(e + 16, true), k = view.getUint16(e + 10, true);
      k--;
      o +=
        46 +
        view.getUint16(o + 28, true) +
        view.getUint16(o + 30, true) +
        view.getUint16(o + 32, true)
    ) {
      if (name(o + 46, view.getUint16(o + 28, true)) !== want) continue;

      const h = view.getUint32(o + 42, true);
      const a = h + 30 + view.getUint16(h + 26, true) + view.getUint16(h + 28, true);
      const raw = bytes.subarray(a, a + view.getUint32(o + 20, true));

      return new DOMParser().parseFromString(
        view.getUint16(o + 10, true) ? await inflate(raw) : new TextDecoder().decode(raw),
        'text/xml'
      );
    }

    throw 0;
  }

  const padToTabStop = l => ' '.repeat(8 - ((l.length - l.lastIndexOf('\n') - 1) % 8));

  async function wordText(buf) {
    const d = await readZipEntry(buf, 'word/document.xml');
    const out = [];
    for (const p of d.getElementsByTagName('w:p')) {
      let l = '';
      for (const x of p.getElementsByTagName('*')) {
        // text boxes hold paragraphs of their own
        let q = x.parentNode;

        while (q !== p && q.nodeName !== 'w:p') {
          q = q.parentNode;
        }

        if (q !== p) continue;

        const n = x.nodeName;

        if (n === 'w:t') {
          l += x.textContent;
        } else if (n === 'w:tab' && x.parentNode.nodeName === 'w:r') {
          l += padToTabStop(l);
        } else if (n === 'w:br' || n === 'w:cr') {
          l += '\n';
        } else if (n === 'w:noBreakHyphen') {
          l += '-';
        }
      }

      out.push(l);
    }

    return out.join('\n');
  }

  async function odtText(buf) {
    const d = await readZipEntry(buf, 'content.xml');
    const out = [];

    const go = (x, l) => {
      for (const c of x.childNodes) {
        const n = c.nodeName;
        l =
          c.nodeType === 3
            ? l + c.data.replace(/\s+/g, ' ')
            : n === 'text:s'
              ? l + ' '.repeat(+c.getAttribute('text:c') || 1)
              : n === 'text:tab'
                ? l + padToTabStop(l)
                : n === 'text:line-break'
                  ? l + '\n'
                  : n === 'text:p'
                    ? l
                    : go(c, l);
      }

      return l;
    };

    for (const p of d.querySelectorAll('*')) {
      if (p.nodeName === 'text:p' || p.nodeName === 'text:h') {
        out.push(go(p, ''));
      }
    }

    return out.join('\n');
  }

  function rtfText(t) {
    let out = '';
    let skip = 0;
    const st = [];
    const re = /\\'([0-9a-f]{2})|\\([a-z]+)(-?\d+)? ?|\\([^a-z])|([{}])|[\r\n]+|([^\\{}\r\n]+)/gi;
    let m;
    let uc = 1;
    let eat = 0;

    while ((m = re.exec(t))) {
      if (m[5] === '{') {
        st.push([skip, uc]);
        continue;
      }

      if (m[5] === '}') {
        [skip, uc] = st.pop() || [0, 1];
        eat = 0;
        continue;
      }

      if (
        m[4] === '*' ||
        /^(fonttbl|colortbl|stylesheet|info|pict|header|footer)$/.test(m[2] || '')
      ) {
        skip = 1;
        continue;
      }

      if (skip) continue;

      if (m[1]) {
        if (eat) {
          eat--;
        } else {
          out += new TextDecoder('windows-1252').decode(new Uint8Array([parseInt(m[1], 16)]));
        }
      } else if (m[2]) {
        const w = m[2];
        if (w === 'par' || w === 'line') {
          out += '\n';
        } else if (w === 'tab') {
          out += padToTabStop(out);
        } else if (w === 'uc') {
          uc = +m[3];
        } else if (w === 'u') {
          out += String.fromCharCode((+m[3] + 65536) % 65536);
          eat = uc;
        } else if (w === 'endash' || w === 'emdash') {
          out += '-';
        }
      } else if (m[4]) {
        out += /[\r\n]/.test(m[4])
          ? '\n'
          : m[4] === '~'
            ? ' '
            : m[4] === '_'
              ? '-'
              : m[4] === '-'
                ? ''
                : m[4];
      } else if (m[6]) {
        const q = m[6].slice(eat);
        eat = Math.max(0, eat - m[6].length);
        out += q;
      }
    }

    return out;
  }

  function htmlText(t) {
    const d = new DOMParser().parseFromString(t, 'text/html');
    for (const x of d.querySelectorAll('script,style,noscript,template')) {
      x.remove();
    }

    const go = (x, pre) => {
      let o = '';
      for (const c of x.childNodes) {
        if (c.nodeType === 3) {
          o += pre ? c.data : c.data.replace(/\s*\n\s*/g, ' ');
        } else if (c.nodeType === 1) {
          const n = c.nodeName;
          if (n === 'BR') {
            o += '\n';
            continue;
          }

          const k = go(c, pre || n === 'PRE');
          o += /^(P|DIV|LI|H\d|PRE|TR|SECTION|ARTICLE)$/.test(n)
            ? (o && !o.endsWith('\n') ? '\n' : '') + k + (k.endsWith('\n') ? '' : '\n')
            : k;
        }
      }

      return o;
    };

    return go(d.body, false);
  }

  $('file').onchange = async e => {
    const f = e.target.files[0];

    if (!f) return;

    if (editingIndex != null) {
      editingIndex = null;
      $('loadh').textContent = 'Add a song';
      $('save').textContent = 'Save and play';
      $('clear').textContent = 'Clear';
    }

    guitarProScore = null;
    $('trackl').hidden = true;
    $('songtitle').value = f.name.replace(/\.\w+$/, '');

    const no = t => {
      $('text').readOnly = false;
      $('text').value = '';
      $('strumf').hidden = false;
      $('loadmsg').textContent = t;
    };

    if (f.size > 3e7) {
      return no('That file is too big. Songs are usually much smaller than 30 MB.');
    }

    const ext = (/\.(\w+)$/.exec(f.name) || [])[1]?.toLowerCase();
    const txt = async () => new TextDecoder().decode(await f.arrayBuffer());
    const how_ = {
      pdf: async () => pdfText(await f.arrayBuffer()),
      docx: async () => wordText(await f.arrayBuffer()),
      odt: async () => odtText(await f.arrayBuffer()),
      rtf: async () => rtfText(await txt()),
      html: async () => htmlText(await txt()),
    }[ext === 'htm' ? 'html' : f.type === 'application/pdf' ? 'pdf' : ext];

    if (how_) {
      $('loadmsg').textContent = 'Reading the file…';
      let t;

      try {
        t = plainText(await how_());
      } catch {
        return no('Couldn’t open that file. If it needs a password, save a copy without one.');
      }

      if (!t.trim()) {
        return no(
          ext === 'pdf'
            ? 'That PDF is a picture of a page, so there’s no text to read. If you can’t highlight the words, the app can’t read them.'
            : 'There’s no text in that file.'
        );
      }

      $('text').readOnly = false;
      $('text').value = t;
      readSongText(t);

      if (!parseText(t).events.length) {
        $('loadmsg').textContent =
          'That file has text, but no tab or chords the app can read. The notes may be drawn as pictures.';
      }

      return;
    }

    if (ext === 'doc' || ext === 'pages') {
      return no(
        'The app can’t open that kind of document. Save it as a .docx or PDF and upload that, or copy the text and paste it here.'
      );
    }

    if (
      /^(image|audio|video)\//.test(f.type) ||
      /^(png|jpe?g|gif|webp|heic|bmp|tiff?|zip|mp3|wav|m4a|midi?|mscz|musicxml|mxl)$/.test(
        ext || ''
      )
    ) {
      return no(
        'The app can’t read that file. It needs text you can highlight, or a Guitar Pro file.'
      );
    }

    if (!/\.gp\w?$/i.test(f.name)) {
      $('text').readOnly = false;
      $('text').value = plainText((await f.text()).replace(/\0/g, ''));
      return readSongText($('text').value);
    }

    $('loadmsg').textContent = 'Reading the file…';

    try {
      await loadAlphaTab();
      const s = alphaTab.importer.ScoreLoader.loadScoreFromBytes(
        new Uint8Array(await f.arrayBuffer()),
        new alphaTab.Settings()
      );

      guitarProScore = s;

      const ok = s.tracks
        .map((t, i) => [t, i])
        .filter(([t]) => t.staves[0].tuning.length === 6 && !t.staves[0].isPercussion);

      if (!ok.length) {
        guitarProScore = null;
        throw 0;
      }

      $('track').innerHTML = ok
        .map(
          ([t, i]) => `<option value="${i}">${escapeHtml(t.name || 'Track ' + (i + 1))}</option>`
        )
        .join('');
      $('trackl').hidden = false;
      $('track').onchange = () => {
        tuningPicked = true;
        setFormTuning([...s.tracks[+$('track').value].staves[0].tuning].reverse());
      };
      $('track').onchange();
      $('bpm').value = Math.round(s.tempo);
      $('capo').value = ok[0][0].staves[0].capo || 0;
      $('text').value = '(Loaded from a Guitar Pro file)';
      $('text').readOnly = true;
      $('strumf').hidden = true;
      $('loadmsg').textContent = 'File read. Pick the guitar part, then save.';
    } catch {
      $('loadmsg').textContent = "Couldn't read a six-string guitar part from that file.";
    }
  };

  addEventListener('keydown', e => {
    if (e.code === 'Space' && !$('hi').open && !e.target.closest('input,textarea,select,button')) {
      e.preventDefault();
      startPlaying();
    }
  });

  // ==========================================================================
  // Fitting the buttons to the screen
  // ==========================================================================

  // Settings: at the right end of the first row that has room for it, or on the left if it has a row to itself.
  function placeSet() {
    const toolbar = $('top');
    const mics = $('mics');
    const button = $('setb');
    const GAP = 18;

    const wide = e => {
      let w = -10;
      for (const c of e.children) {
        if (c.offsetWidth) {
          w += c.offsetWidth + 10;
        }
      }

      return w;
    };

    const W = toolbar.clientWidth;
    const A = wide(toolbar.firstElementChild);
    const M = wide(mics);
    const C = button.offsetWidth;

    if (!W) return;

    const together = A + GAP + M <= W;
    const up = !together && A + GAP + C <= W;
    const first = button.nextElementSibling === mics;
    const f = document.activeElement === button;

    if (up !== first) {
      toolbar.insertBefore(button, up ? mics : null);
      if (f) {
        button.focus();
      }
    }

    toolbar.style.setProperty('--tw', W + 'px');
    const own = !up && (together ? A + M + C + 2 * GAP > W : M + GAP + C > W);

    mics.classList.toggle('below', !together);
    button.classList.toggle('alone', own);
    button.classList.toggle('share', !together && !up && !own);
  }

  // Top bar: all in one row if it fits, otherwise the logo on top and the buttons stacking under it.
  const headerBar = document.querySelector('header');

  function placeTop() {
    const rw = $('rd').offsetWidth ? $('rd').offsetWidth + 10 : 0;
    const c = getComputedStyle(headerBar);
    const W = headerBar.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight);
    headerBar.classList.toggle(
      'stack',
      236 +
        16 +
        $('rowb').offsetWidth +
        10 +
        $('scene').offsetWidth +
        rw +
        16 +
        $('how').offsetWidth >
        W
    );
  }

  {
    const o = new ResizeObserver(placeTop);
    for (const e of [headerBar, $('how'), $('rowb'), $('scene')]) {
      o.observe(e);
    }
  }

  new ResizeObserver(placeSet).observe($('top').firstElementChild);
  new ResizeObserver(placeSet).observe($('top'));
  new ResizeObserver(placeSet).observe($('mics'));

  const stageObserver = new ResizeObserver(() => {
    resizeCanvas();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (scene !== 'stage' && reshuffleScene(scene)) {
        resizeCanvas();
      }
    }, 350);
  });

  stageObserver.observe(canvas);
  $('rd').onchange = e => setRoad(e.target.value);

  for (const q of songs) {
    const v = (q.runs || []).filter(r => r.p === 100 && r.v >= 70);
    if (!v.length) continue;
    const b = buildSong(q);
    for (const r of v) {
      if (r.k.startsWith(`1|${b.bars}|`)) {
        recordEarned(b, r.v);
      }
    }
  }

  for (const q of SCALES) {
    const runs = cleanRuns(asObject(store.get('roads.scaleRuns', {}))[q.id]);
    if (runs.length) {
      q.runs = runs;
    }
  }

  updateRoadPicker();
  setRoad(store.get('roads.road', 'original'));
  saveSettings();
  openSong(currentSong);
  setScene(store.get('roads.theme', 'dusk'));
  tuningOffset = +store.get('roads.guitarPitch', 0) || 0;
  resizeCanvas();
  onFrame();
  readLinkSettings();

  if (!store.get('roads.welcomed', 0)) {
    store.set('roads.welcomed', 1);
    showModeChoice();
    $('hi').showModal();
  }
}
