# Country Roads

A tab highway guitar game. Free, no account, runs in the browser. Notes roll down a road, you play them on a real guitar, and the app listens through the mic and scores you.

**For players:** [What it hears](#what-it-can-and-cant-hear) · [Modes](#modes) · [The road](#the-road-and-the-sign) · [Adding a song](#adding-a-song) · [Strumming](#strumming) · [Tuner](#tuner) · [When something goes wrong](#when-something-goes-wrong)

**For developers:** [Outside code](#outside-code) · [How the code is laid out](#how-the-code-is-laid-out) · [Song data](#how-a-song-is-stored) · [Reading tabs](#how-tabs-and-chords-are-read) · [Listening](#how-listening-works) · [Scoring](#how-scoring-works) · [Drawing](#how-the-drawing-works) · [Saved data](#saved-data) · [Security](#security-and-privacy) · [Known limits](#known-limits)

## What it can and can't hear

It listens for:

- The right chord or note
- Your timing
- Fret buzz on chords (you can turn this off)
- A missing note in a chord

It can't tell:

- Which way you strummed. The arrows only show you which way to go
- Which fingers you used
- Whether you really did a hammer-on, slide, bend or vibrato
- Whether you played a muted strum. Those are shown, never scored

A few more things to know:

- Very close chords count as the same: D and D/A, Bm and Bm7, E and E7.
- Strings can be about 30 cents out for chords and 25 for single notes before it starts marking you wrong. Those numbers come from computer-made guitar sounds.
- On very fast repeated strums of the same chord (under 0.3 s apart), hearing a strum is enough.
- The sound stays in the browser.

## Modes

**Hero** keeps rolling. It's the mode you start in. Drumsticks count you in for one bar, even with the metronome off. You have about a quarter second either side of the line, less when strums are close together. Repeated strums show as plain bars.

**Learning** waits at every strum, repeats included, until you play it right. Every strum shows its fret numbers. Strum too soon and it says "Too early" and keeps waiting. First try scores 100 for the note, second try 60, after that 30.

**Chord drill** counts how many clean switches you make between two chords in one minute.

In all of them you can change the speed, loop, and turn on a metronome. Learning and Hero can also play just one part of a song.

## The road and the sign

- Each lane is a string, low E on the left. The number is the fret, and 0 is open.
- The orange line is where you play.
- The green sign shows the chord, how to hold it, and what's next. One long bubble means one finger flat across those strings (a barre).
- Marks on a note: `h7` hammer on to 7, `p5` pull off to 5, `t12` tap, a slanted line for a slide, a curved arrow for a bend ("full" is two frets, "½" is one), a wave for vibrato, `(5)` for a ghost note.
- "Show chord changes" adds a row showing which fingers stay and which move.

## Songs and scales

It comes with four old folk songs, with their words: Red River Valley, Amazing Grace, Scarborough Fair and In the Pines.

The **Songs / Swap** button changes the list to scales: E minor and A minor pentatonic in all five positions, and C and G major in open position. They go up and back down, one note a beat, in Hero or Learning. Scales keep their own scores and stay out of your song list.

## Adding a song

Paste it, build it from buttons, or upload it. It reads `.txt`, `.tab`, Word, OpenDocument, RTF, HTML, PDFs with real text, and Guitar Pro. It can't read a scan or a photo.

Read from a pasted or uploaded sheet, if it's written there:

- **Chords and tabs**, with section names like `[Chorus]`
- **Words**, written under the chords (or above or below a tab), or mixed in like `[G]Hello [C]world`. They ride above the notes, then wait under the orange line while you sing them
- **Tuning**: "Tuning: Drop D", "Tune down a half step", "Eb Ab Db Gb Bb Eb", or the letters beside a tab
- **Capo**: "Capo 4", "No capo"
- **Tempo**: "98 BPM", "Tempo: 98", "♩ = 98"
- **Time**: "6/8", "Time: 3/4"
- **Strumming**: "D - D U D U", "down, down-up"
- **Tab marks**: `h p t / \ s b ^ r ~ v w ( )`, plus any legend on the sheet that changes them. "What the symbols mean", under the song box, explains each one

If it isn't on the sheet, you set it. A sheet without bar lines doesn't say how long each chord lasts, so the app guesses from the spacing and the tempo. **Chord timing** makes the guess slower or faster, or gives every chord the same length. Hammer-ons and other marks in Guitar Pro files are not shown yet.

Saved songs keep their text and are read again each time they open. Text you haven't saved is lost on a reload.

## Strumming

- **Time**: 4/4, 3/4, 2/4, 6/8, 9/8, 12/8, 5/4, 7/8, or your own.
- **Pattern**: once per chord, a few common ones, or "My own". `D` down, `U` up, `B` bass note, `X` muted, `-` skip.
- **Smallest strum**: how finely each beat is split. **Pattern length**: 1 to 4 bars.
- One song has one time and one pattern all the way through.
- In 6/8 the tempo counts two beats per bar, not six.

## Tuning

Pick a tuning when you add or edit a song, then change any string to make your own. **Off** means the song doesn't use that string. What you pick wins over the sheet, and the letters on the road, the scoring and the tuner all follow it.

## Tuner

- Follows the song's tuning. In Drop D it says "Low E string, tune to D".
- Always tunes the open strings. Take the capo off, even if the song uses one.
- "In tune" means within 5 cents.
- **Match my guitar** listens to all six strings and adjusts the app to you, so you don't have to retune. Here, put the song's capo on. Afterwards the button becomes **Use standard pitch**.
- **Mic delay** has a test: stay quiet for four clicks, then strum along with the next eight. It's usually around 60 ms on a computer and 225 ms on a phone, so it starts there.

## Themes

Blue Ridge, cyberscape, beach, downtown, concert stage, desert and moon.

## Where things are kept

Everything is saved in the browser you're using. It stays after you close the browser, but clearing "cookies and site data" erases it. "Download songs and settings" makes a file you can open on another device. The QR code carries settings only.

## When something goes wrong

| What happens | What to try |
|---|---|
| "The mic is blocked" | Allow the mic for the page and in the browser, then press the button again. Use a desktop browser such as Chrome |
| Everything reads behind or ahead | Run the **Mic delay** test in Settings. Bluetooth headphones add a lot of delay |
| A song feels too fast or too slow | Check the tempo. Then, if the sheet has no bar lines, edit the song and change **Chord timing** |
| Right chords marked wrong | Check the tuner, then the song's capo. Turn down any speakers near the mic |
| Clean chords marked as buzzing | Set **Buzz check** to Relaxed or Off |
| A sheet loads with the wrong tempo, time or strumming | Set them in the song form. What you set is used, not the sheet |
| "Your browser's storage is full" | Download your songs, then delete a few |
| A chord shows a simpler shape | The app doesn't have that exact chord, so it uses the closest one and says so |

---

# For developers

Plain HTML, CSS and JavaScript in `public/`, with no framework, no build step and no server code.

## Outside code

These are kept in `public/vendor/`, exactly as released, and load only when needed. Their own licenses apply to them.

| Library | Used for | License |
|---|---|---|
| alphaTab 1.3.1 | Guitar Pro files | MPL-2.0 |
| pdf.js 3.11.174 | PDFs | Apache-2.0 |
| qrcode-generator 1.4.4 | The settings QR code | MIT |

The Overpass font (OFL) comes from Google Fonts. If it can't load, the app uses a system font.

## How the code is laid out

There are three scripts, loaded in this order. The first two know nothing about the page.

| Part | What's in it | Good places to start |
|---|---|---|
| `css/style.css` | All CSS. Each theme sets its own color variables on `[data-scene]` | `:root` |
| `index.html` | Top bar, road, buttons, settings, song form, How to play | `<header>` |
| `changelog.html` | What's new in each version. For a new version, add it here and change the number in the footer of `index.html` | |
| `js/engine.js` | Reading music and listening. No page code, so it can be tested on its own in Node | `parseText`, `StrumTake` |
| `js/scenes.js` | The backdrops | `SCENES`, `paintScene` |
| `js/app.js` | Everything you can click, plus the game itself | `openSong`, `onFrame` |

`js/app.js` is split by titled comment blocks, in this order: saved songs and settings, current state, opening and editing songs, choosing a part, chord drill, playing and pausing, kept scores, chord diagrams, the row of chord changes, strum pattern, grading, tuner, mic delay test, main loop, drawing, controls, moving to another device, song form and builder, uploaded files, fitting the buttons to the screen.

`$('id')` is short for `document.getElementById('id')`.

### What happens when you play

1. `openSong` picks a song, and `buildSong` turns its text into events with `parseText`.
2. `startPlaying` starts the clock.
3. `onFrame` runs on every screen refresh. It moves the song along, calls `hearFrame`, then `drawFrame`.
4. `hearFrame` spots a new strum and studies it with a `StrumTake`.
5. `gradeEvent` scores it and moves to the next one.
6. `finish` adds up the results, and `savePass` keeps the score.

## How a song is stored

A saved song:

```js
{
  name: 'Red River Valley (simplified)',
  text: '| G | D | ...',     // the sheet, read again each time the song opens
  use: 'all',               // 'all', 'chords' or 'tab'
  perChord: 'auto',         // chords without bar lines: 'auto', 'slower', 'faster', or bars for each one. 1 if it's missing
  bpm: 90,
  capo: 0,
  tuning: [40, 45, 50, 55, 59, 64],   // MIDI notes, low E first. null is a string that isn't used
  tuned: 1,                 // the tuning came from the form, so it wins over the letters beside a tab
  strum: 'D-DU-UDU',        // see "Rhythm" below
  runs: [ ... ]             // past scores
}
```

Guitar Pro songs have no text, so they keep `events`, `sections` and `bars` instead.

### Events

`parseText` returns a list of events, one for each note or strum:

| Field | Meaning |
|---|---|
| `t` | When it happens, in beats from the start |
| `n` | The notes, as `[string, fret]` pairs. String 0 is the low E |
| `c` | Chord name, if it's a chord |
| `d` | `D` down, `U` up, `B` bass note |
| `b` | The chord a bass note belongs to |
| `full` | The whole chord shape, when only the bass note is played |
| `marks` | Hammer-ons and so on, as `[string, [[kind, fret], ...]]` |

It also returns `bars`, `sections`, `mutes` (muted strums), `lyrics` (each with a time `t` and words `x`), `tuning`, `capo`, `bpm` and `time`, when it finds them.

### Rhythm

Time and strumming are one short piece of text: `time:spots:pattern`.

| Text | Meaning |
|---|---|
| `0` | 4/4, once per chord |
| `D-DU-UDU` | 4/4, eight spots in a bar |
| `3/4:6:0` | 3/4, once per chord |
| `6/8:6:D-DUDU` | 6/8, six spots in a bar |
| `4/4:16:D-DUD-DU-UDUDUDU` | 4/4 in 16th notes |

A pattern longer than one bar's worth of spots runs over several bars. `readRhythm` and `writeRhythm` convert it, and anything broken turns into plain 4/4. `meterOf` works out the beats: 6/8, 9/8 and 12/8 are counted in threes, so 6/8 has two beats.

## How tabs and chords are read

`parseText` goes line by line:

- **Tab lines** (`isTab`): six in a row make a block. Bar lines have to match on at least four strings. Where a number sits across the bar decides when it plays. A block with no bar lines is split by its width.
- **Chord lines** (`chordTokens`): the whole line has to be chords, bar lines or repeats, so words aren't mistaken for chords. `| G | C |` gives one bar each, and `| Em D |` splits the bar. `%` repeats the bar before, and `x2` repeats the line.
- **Words** (`isLyric`): a line right under some chords goes with them, split where each chord was written (`lyricsUnderChords`). Under a tab, they're matched to its bars. A repeated line shows its words only the first time.
- **Chords with no bar lines** (`spacedLine`, `placeLine`): each line of words gets a set length, about 3.3 seconds rounded to 1, 2 or 4 bars, and its chords share it. A chord on the last word counts as the start of the next line. A line of only chords uses the length this song's chords usually have.
- **Section names**: `[Verse]`, `Chorus:` and similar.
- **A chord name right above a tab** is treated as a label.
- **A whole web page pasted in**: only the part from the first `[Section]` on is used. Capo, tempo, time and strumming are still read from all of it.

Other pieces:

- `findTuning` reads a tuning written on the sheet.
- `findTime` and `findStrumPattern` look for time and strumming. If only the strums are written ("D DU UDU"), downs go on the beat and ups go between.
- `readLegend` reads a key such as "h = hammer-on". `readMarks` reads what follows a fret number.
- `chordShape` turns a name into frets. It checks a list of open chords, then movable shapes, then slash chords, and last a simpler chord.
- `fingers` picks which finger goes where.

### Uploaded files

Word and OpenDocument files are unzipped in the browser with `DecompressionStream`. PDFs give loose pieces of text with positions, so `pageText` puts the lines back together. Files over 30 MB are refused.

## How listening works

The mic feeds two analysers: a short window (2,048 samples) for spotting strums, and a long one (8,192 samples) for working out notes. Echo cancelling, noise removal and auto volume are all turned off, because they damage guitar sound.

1. **Something was struck.** `OnsetDetector` compares the sound now with a moment ago. A jump in new energy is a strum, even over strings still ringing. Two strums have to be at least 0.14 seconds apart.
2. **What is ringing.** `hearSound` finds the peaks in the sound and folds them into the 12 notes.
3. **Does it match.** `judgeChord` compares that with the chord you should be playing, and with every rival chord. The right one has to win, and no note can be missing.
4. **Is it a guitar.** `StrumTake` watches for a moment. A guitar holds its pitch and rings several strings at once. A voice wanders. Talking is ignored, not marked wrong.
5. **Open strings.** If the sound fits the open strings better than the chord, it says so.

Single notes work a little differently: `findString` looks only at the sound that's new, so the last note can keep ringing.

After a hammer-on, slide or bend, either the first note or the one it leads to counts.

`buzzLevel` listens for rattle between the clean overtones. The tuner uses its own pitch finder, `detectPitch` (the YIN method), and shows the middle of 14 readings.

**Match my guitar** stores how far off your guitar is in `tuningOffset`, and every pitch is shifted by that.

## How scoring works

Each note or strum gets up to 100 points: half for the notes and half for the timing. The first 0.07 seconds early or late is free in both modes.

| | Notes | Timing |
|---|---|---|
| Learning | 100 on the first try, 60 on the second, then 30 | Loses 50 points for each beat you're off |
| Hero | 100 if right, 0 if missed | Loses about 29 points for each 0.1 seconds you're off |

- The first strum in Learning has no timing, so it's scored on notes alone.
- In Learning, a strum more than 0.12 seconds early is ignored, or less than that when strums are close together.
- In Hero, a strum counts for the nearest note within 0.28 seconds, or less when notes are close together.
- The final score is the average of all of them.

Scores are kept with the song and compared only with passes that used the same bars, mode and strumming. Speed counts toward the record, so the same score at a faster speed beats a slower one.

## How the drawing works

Everything is drawn on one canvas.

- **Backdrop**: `paintScene` paints it once, and it's kept as a picture. It's only painted again when the theme or window size changes.
- **Road, notes and flashes**: `drawFrame` draws these every frame. `project` turns a time in beats into a place and size on the road.
- **Words**: `drawLyrics` draws these over the notes.
- **Quick patterns** stretch the road, so the notes don't pile up.
- **Random details** such as trees and wheat use a fixed seed, so they don't jump around when the window changes.
- If the device asks for reduced motion, extra moving effects hold still.

To add a theme, add an entry to `SCENES` with its colors and a `kind`, then draw that `kind` in `paintScene`. Give it color variables in the CSS too.

## Saved data

Everything is in the browser's `localStorage`. The main keys:

| Key | Holds |
|---|---|
| `roads.songs` | Songs and their scores |
| `roads.song` | Which song is open |
| `roads.scale`, `roads.onScales` | Which scale is open, and whether the list shows scales |
| `roads.scaleRuns` | Scores for the scales |
| `roads.starters` | Which set of starter songs this browser has been given |
| `roads.settings` | Mode, speed, loop, metronome, buzz check, mic delay |
| `roads.theme` | Theme |
| `roads.shapes` | Which version of a chord you chose |
| `roads.guitarPitch` | How far your guitar is from standard pitch |
| `roads.mic` | Which mic you picked |
| `roads.drill` | The two chords in the drill |

## Security and privacy

- Mic sound is never recorded or sent anywhere. It's studied in memory and dropped.
- There are no accounts, cookies, ads or tracking.
- Text from songs, files and backups is escaped (`escapeHtml`) or set as plain text before it's shown, and never run.
- `cleanSong` and `restoreBackup` check every field in a backup file or settings link, and drop anything that doesn't fit.
- Unzipping stops at 20 MB, so a tiny file can't unpack into a huge one.
- A sheet stops at 3,000 bars or about 20,000 notes, so a trick sheet can't freeze the page.
- Damaged saved data is ignored instead of stopping the app.
- The PDF reader has its code-running feature turned off, because that version has a known hole there (CVE-2024-4367).
- `public/_headers` sets a strict security policy: only this site's own script files run, inline scripts and inline styles are blocked, and the microphone is the only device it can ask for.
- The font comes from Google Fonts, so Google can see that a visitor loaded it. Nothing else comes from outside.

## Known limits

- Tested mostly with computer-made and recorded guitar sounds. Real rooms, guitars and mics vary.
- One time and one strum pattern for each song.
- Six-string guitar only. No bass yet.
- On a sheet without bar lines, chord timing is a guess. It's best on sheets with words, and it needs the right tempo. Add `|` to any line it gets wrong.
- Very fast strumming, around five a second, gets missed sometimes in Hero.
- Guitar Pro files that change time partway through are counted in plain quarter notes.

## License

Copyright (C) 2026 DuckDiveDodge

The code is under the GNU Affero General Public License, version 3 (AGPL-3.0-only). The full text is in `LICENSE.txt`. In short: you can use it, change it and share it. If you share a changed version, or let people use one online, you have to give them its code under the same license.

The libraries in `public/vendor/` keep their own licenses, listed under [Outside code](#outside-code).

The Country Roads name and logo are not part of that: all rights reserved. If you share your own version, give it its own name and logo.

The starter songs are all in the public domain. The chords and simple tabs were arranged for this app.

| Song | Where the words come from |
|---|---|
| Red River Valley | Folk song. Printed in *The Weekly Wisconsin* in 1887 |
| Amazing Grace | John Newton, *Olney Hymns*, 1779. The tune is New Britain, joined to it in *The Southern Harmony*, 1835 |
| Scarborough Fair | English ballad. Frank Kidson printed a version in *Traditional Tunes*, 1891. The tune most people know was written down in 1947, so only chords are included |
| In the Pines | American folk song. Cecil Sharp collected a verse in 1917 |
