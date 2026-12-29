/*
  Country Roads: draws the backgrounds and the road

  Copyright (C) 2026 DuckDiveDodge
  SPDX-License-Identifier: AGPL-3.0-only
*/

// ============================================================================
// Backgrounds
// ============================================================================

// The road, its lines, the notes and the sign are the same everywhere. A scene only paints what's behind them.
// Roads you can earn. All share the same shape, lanes and hit line position; only the surface and colors change.
// top() paints the surface. q(dt) gives the size and height of a line dt beats away, k scales pixels, w is where the song is.
const seededRandom = (n, s = 0) => {
  const x = Math.sin(n * 127.1 + s * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// bits that drift up off the far end of the road, as if it's coming apart into color or stars. Nothing near the player.
function driftingBits(ctx, { cx, hy, half, H, now }, [c0, c1], color, stars) {
  const t = REDUCED_MOTION ? 7 : now / 1000;

  if (stars) {
    // a patch of night sky behind them, so they show up in daylight too
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - half, hy - H * 0.36, half * 2, H * 0.36);
    ctx.clip();
    ctx.translate(cx, hy);
    ctx.scale(1, 1.25);
    const R = H * 0.24;
    const d = ctx.createRadialGradient(0, 0, 0, 0, 0, R);

    d.addColorStop(0, 'rgba(34,18,92,.85)');
    d.addColorStop(0.45, 'rgba(30,18,88,.5)');
    d.addColorStop(1, 'rgba(40,30,110,0)');
    ctx.fillStyle = d;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, 7);
    ctx.fill();
    ctx.restore();
  }

  const b = ctx.createRadialGradient(cx, hy, 0, cx, hy, half * 0.36);

  b.addColorStop(0, c0);
  b.addColorStop(0.35, c1);
  b.addColorStop(1, 'rgba(160,200,255,0)');
  ctx.fillStyle = b;
  ctx.beginPath();
  ctx.ellipse(cx, hy, half * 0.36, half * 0.22, 0, Math.PI, 0);
  ctx.fill();

  for (let i = 0; i < 48; i++) {
    const a = t / ((stars ? 6 : 3.2) + seededRandom(i, 1) * 2.8) + seededRandom(i, 2);
    const n = Math.floor(a);
    const u = a - n;
    const s = i + n * 131;
    const side = seededRandom(s, 3) * 2 - 1;
    const x =
      cx + side * half * (0.05 + u * (stars ? 0.42 : 0.23)) + Math.sin(u * 5 + i) * half * 0.018;
    const y =
      hy +
      half * 0.03 * (1 - Math.abs(side)) -
      Math.pow(u, 0.85) * H * 0.32 * (0.4 + 0.6 * seededRandom(s, 4));
    const big = seededRandom(s, 5);
    const r = H * (0.0024 + big * 0.0042) * (1 - u * 0.4);
    const tw = stars ? 0.55 + 0.45 * Math.sin(t * 4 + i * 2.3) : 1;
    const o = Math.min(1, u * 7) * Math.pow(1 - u, 0.95) * tw;
    const c = color(side, seededRandom(s, 6));

    ctx.fillStyle = c + ` / ${o * 0.2})`;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.7, 0, 7);
    ctx.fill();
    ctx.fillStyle = c + ` / ${o})`;
    ctx.beginPath();

    if (stars && big > 0.45) {
      const R = r * 2.5;
      for (let k = 0; k < 8; k++) {
        const q = (k * Math.PI) / 4;
        const z = k % 2 ? R * 0.26 : R;
        ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(q) * z, y + Math.sin(q) * z);
      }

      ctx.closePath();
    } else {
      ctx.arc(x, y, stars ? r * 0.7 : r, 0, 7);
    }

    ctx.fill();
  }
}

// Light coming off the far end of the road: white where it leaves, then arching outward and splitting into its colors.
// The glow is worked out pixel by pixel, once per window size, so it's smooth like light. Only the glints move.
let rainbowFan = null;
const FAN_WIDTH = 0.78;
const FAN_HEIGHT = 0.33;
const fanSpread = v => 0.004 + 0.996 * Math.pow(v, 1.6);
const FAN_BANDS = 7;
const FAN_HUES = [2, 28, 52, 128, 196, 232, 284];

function rainbowLight(ctx, { cx, hy, half, H, now }) {
  const t = REDUCED_MOTION ? 7 : now / 1000;
  const w = half * FAN_WIDTH * 2;
  const h = H * FAN_HEIGHT;

  if (!rainbowFan || rainbowFan.w !== w || rainbowFan.h !== h) {
    const c = document.createElement('canvas');
    const k = Math.min(1, 1000 / w);
    const X = (c.width = Math.max(8, Math.round(w * k)));
    const Y = (c.height = Math.max(8, Math.round(h * k)));
    const z = c.getContext('2d');
    const im = z.createImageData(X, Y);

    const sm = (a, b, x) => {
      x = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return x * x * (3 - 2 * x);
    };

    const rgb = hu => {
      const f = n => {
        const q = (n + hu / 30) % 12;
        return 0.6 - 0.4 * Math.max(-1, Math.min(q - 3, 9 - q, 1));
      };

      return [f(0), f(8), f(4)];
    };

    for (let y = 0; y < Y; y++) {
      for (let x = 0; x < X; x++) {
        const dx = ((x + 0.5) / X) * 2 - 1;
        const v0 = 1 - (y + 0.5) / Y;
        const v = v0 / (1 - 0.3 * dx * dx);

        if (v >= 1) continue;
        const a = dx / fanSpread(v);

        if (Math.abs(a) >= 1.12) continue;

        // colors run together near the road and pull apart as they rise
        const pos = (a * 0.5 + 0.5) * FAN_BANDS;
        const i0 = Math.floor(pos - 0.5);
        const fr = sm(0.5 - 0.5 * (1 - v * 0.55), 0.5 + 0.5 * (1 - v * 0.55), pos - 0.5 - i0);
        const cl = n => rgb(FAN_HUES[Math.max(0, Math.min(6, n))]);
        const A = cl(i0);
        const B = cl(i0 + 1);
        const gap =
          1 -
          Math.min(1, v * 1.25) * 0.72 * Math.pow(Math.abs((((pos % 1) + 1) % 1) - 0.5) * 2, 2.2);
        const wh = Math.pow(1 - v, 5) * 0.95;
        const o = sm(1.12, 0.86, Math.abs(a)) * sm(1, 0.32, v) * gap * (0.74 + 0.26 * wh);
        const n = (y * X + x) * 4;

        for (let q = 0; q < 3; q++) {
          const m = A[q] + (B[q] - A[q]) * fr;
          im.data[n + q] = 255 * (m + (1 - m) * wh);
        }

        im.data[n + 3] = 255 * o;
      }
    }

    z.putImageData(im, 0, 0);
    rainbowFan = {
      w,
      h,
      c,
    };
  }

  ctx.save();
  ctx.imageSmoothingQuality = 'high';
  ctx.globalAlpha = 0.86 + 0.1 * Math.sin(t * 1.1);
  ctx.drawImage(rainbowFan.c, cx - w / 2, hy - h + 1, w, h);
  ctx.globalAlpha = 1;

  for (let i = 0; i < 64; i++) {
    const a = t / (3.4 + seededRandom(i, 1) * 3) + seededRandom(i, 2);
    const n = Math.floor(a);
    const u = a - n;
    const s = i + n * 131;
    const b = Math.floor(seededRandom(s, 3) * FAN_BANDS);
    const e = ((b + 0.5 + (seededRandom(s, 6) - 0.5) * 0.5) / FAN_BANDS) * 2 - 1;
    const v = 0.06 + u * 0.86;
    const x = e * fanSpread(v);
    const r = H * (0.0011 + seededRandom(s, 5) * 0.0017);
    const o = Math.min(1, u * 6) * (1 - u) * (0.6 + 0.4 * Math.sin(t * 5 + i));

    const X = cx + (x * w) / 2;
    const Y = hy - v * (1 - 0.3 * x * x) * h;
    const hu = FAN_HUES[b];

    ctx.fillStyle = `hsl(${hu} 100% 75% / ${o * 0.35})`;
    ctx.beginPath();
    ctx.arc(X, Y, r * 3, 0, 7);
    ctx.fill();
    ctx.fillStyle = `hsl(${hu} 100% 92% / ${o})`;
    ctx.beginPath();
    ctx.arc(X, Y, r, 0, 7);
    ctx.fill();
  }

  ctx.restore();
}

const REDUCED_MOTION = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ============================================================================
// Roads
// ============================================================================

const ROADS = {
  wood: {
    name: 'Wood',
    road: ['#a8713f', '#7a4a27', '#5c3519'],
    edge: '#fff3dc',
    hit: '#ffc24a',
    ring: 1,
    solid: 1,
    hue: ['#ffb59c', '#ffd08a', '#f3e6a0', '#a9dfc3', '#9fd0ef', '#d9b8f2'],
    top(ctx, { q, cx, half, w }) {
      const T = [];

      for (let t = -0.53; t < 11; t += t < 3 ? 0.2 : 0.5) {
        T.push(t);
      }

      // one solid board: the grain runs the whole length and drifts slowly side to side, never cut
      const at = (x, t, n) =>
        x +
        Math.sin((t + w) * 0.62 + x * 2.2) * 0.03 +
        Math.sin((t + w) * 1.45 + x * 3.4 + n) * 0.009;

      for (let i = 0; i < 7; i++) {
        const x = -0.86 + i * 0.27 + seededRandom(i, 1) * 0.06;
        const b = 0.035 + seededRandom(i, 2) * 0.07;

        ctx.fillStyle = i % 2 ? 'rgba(38,16,5,.2)' : 'rgba(255,196,128,.1)';
        ctx.beginPath();
        T.forEach((t, k) => {
          const p = q(t);
          ctx[k ? 'lineTo' : 'moveTo'](
            cx + at(x - b * (0.7 + 0.3 * Math.sin((t + w) * 0.9 + i)), t, 0) * half * p.s,
            p.y
          );
        });

        for (let k = T.length - 1; k >= 0; k--) {
          const t = T[k];
          const p = q(t);
          ctx.lineTo(
            cx + at(x + b * (0.7 + 0.3 * Math.sin((t + w) * 0.7 + i * 2)), t, 0) * half * p.s,
            p.y
          );
        }

        ctx.fill();
      }

      for (let i = 0; i < 34; i++) {
        const x = -0.93 + i * 0.0565 + (seededRandom(i, 4) - 0.5) * 0.03;
        const c = seededRandom(i, 5);

        ctx.strokeStyle = c < 0.7 ? `rgba(36,15,4,${0.26 + c * 0.32})` : 'rgba(255,208,150,.2)';
        ctx.lineWidth = 0.8 + seededRandom(i, 6) * 1.5;
        ctx.beginPath();
        T.forEach((t, k) => {
          const p = q(t);
          ctx[k ? 'lineTo' : 'moveTo'](cx + at(x, t, 0) * half * p.s, p.y);
        });
        ctx.stroke();
      }

      // short dark pores, like open-grained rosewood
      ctx.strokeStyle = 'rgba(28,11,3,.5)';

      for (let k = Math.floor((w - 0.5) * 5); k < (w + 6) * 5; k++) {
        for (let j = 0; j < 3; j++) {
          const t = k / 5 + seededRandom(k, j) * 0.2 - w;
          const x = (seededRandom(k, j + 4) * 2 - 1) * 0.9;
          const a = q(t);
          const b = q(t + 0.12 + seededRandom(k, j + 8) * 0.18);

          ctx.lineWidth = Math.max(0.6, 1.7 * a.s);
          ctx.beginPath();
          ctx.moveTo(cx + at(x, t, 0) * half * a.s, a.y);
          ctx.lineTo(cx + at(x, t + 0.2, 0) * half * b.s, b.y);
          ctx.stroke();
        }
      }

      // cream binding down each edge
      const f = q(15);
      const z = q(-0.53);

      for (const d of [-1, 1]) {
        for (const [e, c] of [
          [0.938, '#23100a'],
          [0.95, '#f6e7c6'],
          [1.015, '#dcc598'],
        ]) {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(cx + d * 1.04 * half * f.s, f.y);
          ctx.lineTo(cx + d * e * half * f.s, f.y);
          ctx.lineTo(cx + d * e * half * z.s, z.y);
          ctx.lineTo(cx + d * 1.04 * half * z.s, z.y);
          ctx.fill();
        }
      }
    },
  },
  red: {
    name: 'Cherry',
    road: ['#ee4756', '#cc1c30', '#a01324'],
    edge: '#ffd9d2',
    mark: '#ffffff',
    hit: '#ffe45c',
    ring: 1,
    solid: 1,
    hue: ['#14101c', '#ffffff', '#14101c', '#ffffff', '#14101c', '#ffffff'],
    top(ctx, { q, cx, half, w }) {
      const f = q(15);
      const z = q(-0.53);

      const st = (a, b, c) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(cx + a * half * f.s, f.y);
        ctx.lineTo(cx + b * half * f.s, f.y);
        ctx.lineTo(cx + b * half * z.s, z.y);
        ctx.lineTo(cx + a * half * z.s, z.y);
        ctx.fill();
      };

      // lacquer: darker toward the sides, with a long shine down it
      for (const d of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          st(d * 1.04, d * (0.94 - i * 0.13), 'rgba(40,0,8,.1)');
        }
      }

      for (let i = 0; i < 5; i++) {
        st(-0.5 + i * 0.03, -0.16 - i * 0.03, 'rgba(255,170,160,.055)');
      }

      st(0.3, 0.36, 'rgba(255,200,190,.1)');

      // metal flake
      for (let k = Math.floor((w - 0.55) * 6); k < (w + 8) * 6; k++) {
        for (let j = 0; j < 3; j++) {
          const p = q(k / 6 + seededRandom(k, j) * 0.16 - w);

          if (p.s < 0.22) continue;
          const t = 0.35 + 0.65 * Math.abs(Math.sin(w * 2 + k * 2.1 + j));
          const r = half * (0.0035 + seededRandom(k, j + 3) * 0.006) * p.s;

          ctx.fillStyle = `rgba(255,${(190 + seededRandom(k, j + 8) * 50) | 0},180,${0.7 * t})`;
          ctx.beginPath();
          ctx.ellipse(cx + (seededRandom(k, j + 5) * 2 - 1) * half * p.s, p.y, r, r * 0.7, 0, 0, 7);
          ctx.fill();
        }
      }

      // a glint that sweeps past every couple of bars
      const m = ((w % 8) + 8) % 8;
      const A = q(9 - m * 1.3);
      const C = q(9.9 - m * 1.3);

      if (9 - m * 1.3 > -0.4) {
        ctx.fillStyle = 'rgba(255,225,220,.24)';
        ctx.beginPath();
        ctx.moveTo(cx - half * 1.03 * C.s, C.y);
        ctx.lineTo(cx + half * 1.03 * C.s, C.y);
        ctx.lineTo(cx + half * 1.03 * A.s, A.y);
        ctx.lineTo(cx - half * 1.03 * A.s, A.y);
        ctx.fill();
      }

      // a white pickguard down each side, cut straight, with its thin black line and screws
      const E = 0.915;

      for (const d of [-1, 1]) {
        const side = (off, c) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(cx + d * 1.04 * half * f.s, f.y);
          ctx.lineTo(cx + d * 1.04 * half * z.s, z.y);

          for (const t of [-0.53, 15]) {
            const p = q(t);
            ctx.lineTo(cx + d * (E + off) * half * p.s, p.y);
          }

          ctx.fill();
        };

        side(-0.026, '#17060a');
        side(-0.012, '#fffaf2');
        side(0.004, '#2a1a1c');
        side(0.012, '#f3ece2');

        for (let k = Math.floor((w - 0.5) / 2); k * 2 < w + 9; k++) {
          const p = q(k * 2 + 0.6 - w);
          const e = E;

          if (p.s < 0.25 || p.s > 1.27) continue;
          const x = cx + ((d * (e + 1.05)) / 2) * half * p.s;
          const u = half * 0.018 * p.s;

          ctx.fillStyle = '#8f8a86';
          ctx.beginPath();
          ctx.ellipse(x, p.y, u, u * 0.7, 0, 0, 7);
          ctx.fill();
          ctx.strokeStyle = '#3b3735';
          ctx.lineWidth = Math.max(0.7, u * 0.28);
          ctx.beginPath();
          ctx.moveTo(x - u * 0.6, p.y);
          ctx.lineTo(x + u * 0.6, p.y);
          ctx.stroke();
        }
      }
    },
  },
  gold: {
    name: 'Gold',
    road: ['#d9a92e', '#a3741a', '#6f4a0e'],
    edge: '#fff3c4',
    mark: '#ffffff',
    hit: '#ffffff',
    ring: 1,
    solid: 1,
    hue: ['#14101c', '#ffffff', '#14101c', '#ffffff', '#14101c', '#ffffff'],
    top(ctx, { q, cx, half, w }) {
      const S = 0.5;

      const box = (a, b, l, r, c) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(cx + l * half * b.s, b.y);
        ctx.lineTo(cx + r * half * b.s, b.y);
        ctx.lineTo(cx + r * half * a.s, a.y);
        ctx.lineTo(cx + l * half * a.s, a.y);
        ctx.fill();
      };

      for (let k = Math.floor((w - 0.6) / S); k * S < w + 13; k++) {
        const a = q(k * S - w);
        const b = q((k + 0.93) * S - w);
        const t = q((k + 0.82) * S - w);
        const o = k % 2 ? 0.26 : 0;

        if (a.s < 0.16) continue;

        for (let i = -3; i < 3; i++) {
          const l = Math.max(-1.03, i * 0.52 + o + 0.008 - 0.26);
          const r = Math.min(1.03, (i + 1) * 0.52 + o - 0.26);

          if (r - l < 0.03) continue;
          const v = seededRandom(k, i + 9);

          box(a, b, l, r, `hsl(${35 + v * 6} ${82 + v * 12}% ${32 + v * 12}%)`);
          box(t, b, l, r, 'rgba(255,236,160,.42)');
        }
      }

      const m = (((w * 0.9) % 9) + 9) % 9;
      const a = q(8 - m);
      const b = q(8.7 - m);

      if (a.s < 1.28) {
        box(a, b, -1.03, 1.03, 'rgba(255,250,215,.38)');
      }

      for (let k = Math.floor((w - 0.5) * 2); k < (w + 7) * 2; k++) {
        const p = q(k / 2 + seededRandom(k, 1) * 0.4 - w);
        const x = cx + (seededRandom(k, 2) * 2 - 1) * 0.95 * half * p.s;
        const r = half * (0.02 + seededRandom(k, 3) * 0.03) * p.s;

        ctx.fillStyle = 'rgba(255,255,235,.8)';
        ctx.beginPath();

        for (let i = 0; i < 8; i++) {
          const t = (i * Math.PI) / 4;
          const u = i % 2 ? r * 0.2 : r;
          ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * u, p.y + Math.sin(t) * u * 0.75);
        }

        ctx.closePath();
        ctx.fill();
      }
    },
  },
  rainbow: {
    name: 'Rainbow',
    road: ['#f3d9ff', '#2f2a5c', '#1a1838'],
    edge: '#ffffff',
    hit: '#ffffff',
    ring: 1,
    solid: 1,
    hue: ['#14101c', '#ffffff', '#14101c', '#ffffff', '#14101c', '#ffffff'],
    far: (ctx, o) => rainbowLight(ctx, o),
    top(ctx, { q, cx, half, w }) {
      const F = 90;
      const f = q(F);
      const n = q(-0.53);
      const z = ctx.createLinearGradient(0, n.y, 0, f.y);
      const L = n.y - f.y;

      for (
        let t = -0.53;
        t < F;
        t += t < 2 ? 0.09 : t < 6 ? 0.22 : t < 15 ? 0.5 : t < 30 ? 0.9 : 2
      ) {
        const hu = ((((t + w) * 44) % 360) + 360) % 360;
        z.addColorStop(
          Math.min(1, Math.max(0, (n.y - q(t).y) / L)),
          `hsl(${hu} 82% ${46 + 5 * Math.max(0, Math.cos(((hu - 240) * Math.PI) / 180)) + Math.max(0, Math.min(1, (t - 45) / 45)) * 24}%)`
        );
      }

      ctx.fillStyle = z;
      ctx.beginPath();
      ctx.moveTo(cx - half * 1.04 * f.s, f.y);
      ctx.lineTo(cx + half * 1.04 * f.s, f.y);
      ctx.lineTo(cx + half * 1.04 * n.s, n.y);
      ctx.lineTo(cx - half * 1.04 * n.s, n.y);
      ctx.fill();

      for (let k = Math.floor((w - 0.5) * 3); k < (w + 10) * 3; k++) {
        const p = q(k / 3 - w);

        if (p.s < 0.18) continue;
        const x = cx + (seededRandom(k, 1) * 2 - 1) * 0.96 * half * p.s;
        const r = half * (0.012 + seededRandom(k, 2) * 0.03) * p.s;

        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath();

        for (let i = 0; i < 8; i++) {
          const t = (i * Math.PI) / 4;
          const u = i % 2 ? r * 0.28 : r;
          ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * u, p.y + Math.sin(t) * u * 0.7);
        }

        ctx.closePath();
        ctx.fill();
      }
    },
  },
  space: {
    name: 'Galaxy',
    road: ['#3a2f86', '#120f3c', '#04030f'],
    edge: '#8fd8ff',
    mark: '#ffffff',
    hit: '#a8f0ff',
    glow: 1,
    hue: ['#ffb59c', '#ffd08a', '#f3e6a0', '#a9dfc3', '#9fd0ef', '#d9b8f2'],
    far: (ctx, o) =>
      driftingBits(
        ctx,
        o,
        ['rgba(214,232,255,.5)', 'rgba(150,120,255,.24)'],
        (side, v) =>
          v < 0.22 ? 'hsl(44 100% 78%' : v < 0.5 ? 'hsl(262 95% 82%' : 'hsl(205 100% 90%',
        true
      ),
    top(ctx, { q, cx, half, w }) {
      const dot = (p, x, r, c) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.ellipse(cx + x * half * p.s, p.y, r * half * p.s, r * half * p.s * 0.62, 0, 0, 7);
        ctx.fill();
      };

      // drifting clouds of color
      for (let k = Math.floor((w - 1.5) / 1.5); k * 1.5 < w + 12; k++) {
        const p = q(k * 1.5 - w);

        if (p.s > 1.27) continue;
        const x = (seededRandom(k, 1) * 2 - 1) * 0.6;
        const r = 0.3 + seededRandom(k, 2) * 0.12;
        const h = [285, 205, 325, 175][((k % 4) + 4) % 4];

        ctx.save();
        ctx.translate(cx + x * half * p.s, p.y);
        ctx.scale(1, 0.55);
        const Q = r * 1.25 * half * p.s;
        const z = ctx.createRadialGradient(0, 0, 0, 0, 0, Q);

        z.addColorStop(0, `hsla(${h} 90% 64% / .5)`);
        z.addColorStop(0.4, `hsla(${h} 85% 54% / .24)`);
        z.addColorStop(1, `hsla(${h} 85% 50% / 0)`);
        ctx.fillStyle = z;
        ctx.beginPath();
        ctx.arc(0, 0, Q, 0, 7);
        ctx.fill();
        ctx.restore();
      }

      // far stars slide slower than the road, near ones keep up with it
      for (const [sp, n, a] of [
        [0.45, 9, 0.55],
        [1, 5, 0.95],
      ]) {
        const v = w * sp;
        for (let k = Math.floor((v - 0.5) * n); k < (v + 9) * n; k++) {
          const p = q(k / n - v);

          if (p.s < 0.17) continue;
          const tw = 0.62 + 0.38 * Math.sin(w * 3 + k * 1.7);
          const X = cx + (seededRandom(k, n) * 2 - 1) * 0.98 * half * p.s;
          const r = Math.min(
            half * 0.0052,
            half * (0.0035 + seededRandom(k, n + 1) ** 3 * 0.0075) * p.s * (sp === 1 ? 1.25 : 1)
          );
          const c = seededRandom(k, n + 2) < 0.3 ? '255,226,190' : '226,238,255';

          ctx.fillStyle = `rgba(${c},${a * tw * 0.2})`;
          ctx.beginPath();
          ctx.arc(X, p.y, r * 3, 0, 7);
          ctx.fill();
          ctx.fillStyle = `rgba(${c},${a * tw})`;
          ctx.beginPath();

          if (seededRandom(k, n + 4) < 0.22) {
            for (let i = 0; i < 8; i++) {
              const v = (i * Math.PI) / 4;
              const u = i % 2 ? r * 0.45 : r * 3;
              ctx[i ? 'lineTo' : 'moveTo'](X + Math.cos(v) * u, p.y + Math.sin(v) * u);
            }
          } else {
            ctx.arc(X, p.y, r, 0, 7);
          }

          ctx.fill();
        }
      }

      // a ringed planet or a moon every couple of bars
      for (let k = Math.floor((w - 1) / 7); k * 7 < w + 13; k++) {
        const p = q(k * 7 + 3.5 - w);

        if (p.s > 1.2 || p.s < 0.14) continue;
        const x = seededRandom(k, 5) < 0.5 ? -0.4 : 0.4;
        const r = 0.13;
        const H = ['#ffb27a', '#8fe3d0', '#c9a4ff', '#ffd66e'][((k % 4) + 4) % 4];
        const X = cx + x * half * p.s;
        const Q = r * half * p.s;

        const ring = (a, b) => {
          ctx.strokeStyle = 'rgba(255,240,215,.85)';
          ctx.lineWidth = Math.max(1, Q * 0.16);
          ctx.beginPath();
          ctx.ellipse(X, p.y, Q * 1.75, Q * 0.42, -0.22, a, b);
          ctx.stroke();
        };

        if (k % 2) {
          ring(Math.PI, 2 * Math.PI);
        }

        dot(p, x, r, H);
        ctx.fillStyle = 'rgba(10,6,40,.38)';
        ctx.beginPath();
        ctx.ellipse(X + Q * 0.28, p.y + Q * 0.12, Q * 0.72, Q * 0.5, 0, 0, 7);
        ctx.fill();

        if (k % 2) {
          ring(0, Math.PI);
        }
      }

      // a shooting star now and then
      const m = ((w % 11) + 11) % 11;

      if (m < 1.6) {
        const u = m / 1.6;
        const p = q(6 - u * 5);
        const x = cx + (-0.9 + u * 1.7) * half * p.s;
        const L = half * 0.34 * p.s;
        const z = ctx.createLinearGradient(x, p.y, x - L, p.y - L * 0.35);

        z.addColorStop(0, 'rgba(255,255,255,.95)');
        z.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.strokeStyle = z;
        ctx.lineWidth = Math.max(1.5, 5 * p.s);
        ctx.beginPath();
        ctx.moveTo(x, p.y);
        ctx.lineTo(x - L, p.y - L * 0.35);
        ctx.stroke();
      }
    },
  },
};

const ORIGINAL_ROAD = {
  name: 'Original',
  road: ['#757982', '#464a53', '#2f323a'],
  edge: '#ffffff',
  hit: '#ff9d5c',
  hue: ['#ffb59c', '#ffd08a', '#f3e6a0', '#a9dfc3', '#9fd0ef', '#d9b8f2'],
};

// ============================================================================
// Scenes (the themes)
// ============================================================================

const SCENES = {
  dusk: {
    name: 'Blue Ridge',
    kind: 'ridge',
    sky: ['#3a3470', '#8a6aa6', '#e6a9a8', '#f8d3a6'],
    sun: [0.33, '#fff0cf'],
    haze: ['#a99acb', '#8b80ba', '#6d67a3', '#544f8a', '#403c70'],
    hill: ['#6b6a63', '#4d5450'],
    field: ['#c79a5c', '#8a6238'],
    mead: ['#8d9468', '#66794f', '#3f5540'],
    grass: ['#a9ad72', '#7f9560', '#56704c'],
    stalk: ['#e9c37c', '#c6924c', '#8f6433'],
    tree: [
      ['#2f3f45', '#415a52', '#5f7a5c'],
      ['#2b3642', '#3d4f50', '#6d7a58'],
    ],
    bark: '#2c2433',
    church: ['#fff3e6', '#b9a9c8', '#5a4a78'],
    lamp: '#ffd98a',
    flower: ['#f6c64f', '#d8b7f0', '#fff3e6'],
    fence: '#4a3a48',
    hit: '#ff9d6e',
    halo: '#2b1c3a',
  },
  city: {
    name: 'Cyberscape',
    kind: 'city',
    bg: ['#0b0714', '#1d1030'],
    line: '#ff6fae',
    dim: '#7c3a72',
    far: '#40234f',
    lit: '#7dffd6',
    hit: '#ffe45c',
    halo: '#07040d',
  },
  stage: {
    name: 'Concert stage',
    kind: 'stage',
    hit: '#ffc23d',
    halo: '#1a0508',
  },
  beach: {
    name: 'Beach',
    kind: 'beach',
    hit: '#ff6f4e',
    halo: '#0f4a66',
  },
  town: {
    name: 'Downtown',
    kind: 'town',
    hit: '#ffc02e',
    halo: '#1c3c55',
  },
  desert: {
    name: 'Desert highway',
    kind: 'desert',
    hit: '#ffd23e',
    halo: '#17414d',
  },
  moon: {
    name: 'On the moon',
    kind: 'moon',
    hit: '#ff7d5c',
    halo: '#05060f',
  },
};

// a new crowd and new buildings each time; every other scene is fixed
let sceneSeed = (1 + Math.random() * 2147483645) | 0;
const RESHUFFLED_SCENES = ['stage', 'city', 'town'];

// W is the middle part things are placed in; L0 to R0 is how far the ground and sky run
function paintScene(id, ctx, W, H, horizon, hitLine, half, leftEdge = 0, rightEdge = W) {
  const theme = SCENES[id];
  const centerX = W / 2;
  const u = H / 600;
  const screenScale = u * Math.max(0.62, Math.min(1, W / 900));
  const base = RESHUFFLED_SCENES.includes(id) ? sceneSeed : 0;
  let seed = id === 'city' || id === 'town' ? sceneSeed : 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mix = (a, z) => a + (z - a) * rnd();

  // each stalk, person or building gets its own number, so showing more or less of a row never reshuffles the rest of it
  const pin = (row, n) => {
    seed = 1 + (((row + 1) * 7368787 + (n + 1) * 1299721 + base) % 2147483645);
    rnd();
    rnd();
  };

  const list = () => {
    const L = [];
    const add = L.push.bind(L);
    L.push = ([z, f]) =>
      add([
        z,
        () => {
          pin(900, Math.round(z * 1e5));
          f();
        },
      ]);
    return L;
  };

  const grad = (y0, y1, c) => {
    const q = ctx.createLinearGradient(0, y0, 0, y1);
    c.forEach((k, i) => q.addColorStop(i / (c.length - 1), k));
    return q;
  };

  const sAt = y => (y - horizon) / (hitLine - horizon);
  const yAt = s => horizon + (hitLine - horizon) * s;
  const edge = s => half * 1.04 * s;

  const poly = (p, fill, stroke, w = 1) => {
    ctx.beginPath();
    p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.closePath();

    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }

    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w;
      ctx.stroke();
    }
  };

  const line = (p, c, w = 1) => {
    ctx.beginPath();
    p.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.stroke();
  };

  const cloud = (x, y, k, under) => {
    for (const [c, o] of [
      [under, 5],
      ['#ffffff', 0],
    ]) {
      ctx.fillStyle = c;
      for (const [a, d, z] of [
        [-46, 4, 18],
        [-22, -6, 25],
        [6, -14, 31],
        [34, -4, 23],
        [56, 5, 15],
      ]) {
        ctx.beginPath();
        ctx.arc(
          W * x + a * k * screenScale,
          H * y + (d + o) * k * screenScale,
          z * k * screenScale * 0.8,
          0,
          7
        );
        ctx.fill();
      }
    }
  };

  if (theme.kind === 'ridge') {
    // ----- Blue Ridge: mountains, wheat on the left, meadow and church on the right -----
    ctx.fillStyle = grad(0, horizon, theme.sky);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, H);

    const sx = W * theme.sun[0];
    const sy = horizon - H * 0.15;
    const q = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.42);

    q.addColorStop(0, theme.sun[1] + 'e0');
    q.addColorStop(0.12, theme.sun[1] + '80');
    q.addColorStop(1, theme.sun[1] + '00');
    ctx.fillStyle = q;
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, horizon + 4);

    // long soft clouds
    for (let i = 0; i < 7; i++) {
      const x = leftEdge + rnd() * (rightEdge - leftEdge);
      const y = H * mix(0.05, 0.2);
      const w = mix(90, 240) * u;

      ctx.fillStyle = theme.sun[1] + '2e';

      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(
          x + k * w * 0.3 - w * 0.4,
          y + Math.sin(k * 2 + i) * 3,
          w * 0.36,
          mix(3, 8) * u,
          0,
          0,
          7
        );
        ctx.fill();
      }
    }

    // Blue Ridge: long rolling lines, with Sharp Top and Flat Top on the second one
    theme.haze.forEach((c, i) => {
      const base = horizon - H * (0.135 - 0.027 * i);
      const amp = H * (0.018 + 0.004 * i);

      const f = x => {
        const v = (x / W) * 9 + i * 2.7;
        let y =
          base -
          amp *
            (Math.sin(v * 0.8 + i) + 0.55 * Math.sin(v * 1.9 + i * 3) + 0.2 * Math.sin(v * 4.3));
        if (i === 1) {
          const a = (x / W - 0.56) / 0.055;
          const d = (x / W - 0.7) / 0.1;
          y -= H * 0.075 * Math.exp(-(Math.abs(a) ** 1.5)) + (H * 0.05) / (1 + d ** 6);
        }

        return y;
      };

      ctx.beginPath();
      ctx.moveTo(leftEdge, H);

      for (let x = leftEdge + 0; x <= rightEdge + 6; x += 6) {
        ctx.lineTo(x, f(x));
      }

      ctx.lineTo(rightEdge + 6, H);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, base - H * 0.08, 0, base + H * 0.07);

      g.addColorStop(0, c);
      g.addColorStop(1, theme.haze[Math.max(0, i - 1)]);
      ctx.fillStyle = g;
      ctx.fill();
    });

    // near hills, either side of the road
    const hillL = x =>
      horizon - H * 0.05 * Math.sin(Math.min(1, Math.max(0, 1 - x / (W * 0.52))) * 1.9);
    const hillR = x =>
      horizon - H * 0.062 * Math.sin(Math.min(1, Math.max(0, (x - W * 0.5) / (W * 0.5))) * 2.3);

    for (const [f, a, z] of [
      [hillL, leftEdge, W * 0.53],
      [hillR, W * 0.48, rightEdge + 6],
    ]) {
      ctx.beginPath();
      ctx.moveTo(a, horizon + H * 0.1);

      for (let x = a; x <= z; x += 5) {
        ctx.lineTo(x, f(x));
      }

      ctx.lineTo(z, horizon + H * 0.1);
      ctx.closePath();
      ctx.fillStyle = grad(horizon - H * 0.06, horizon + H * 0.08, theme.hill);
      ctx.fill();
    }

    // the ground starts right where the road ends
    ctx.fillStyle = grad(horizon, H, theme.field);
    ctx.fillRect(leftEdge, horizon - 1, rightEdge - leftEdge, H);

    ctx.fillStyle = grad(horizon, H, theme.mead);
    ctx.fillRect(centerX, horizon - 1, W, H);

    const tree = (x, y, h, dark = 0) => {
      const c = theme.tree[(rnd() * theme.tree.length) | 0];

      ctx.fillStyle = theme.halo + '40';
      ctx.beginPath();
      ctx.ellipse(x + h * 0.12, y, h * 0.36, h * 0.05, 0, 0, 7);
      ctx.fill();

      ctx.strokeStyle = theme.bark;
      ctx.lineCap = 'round';
      ctx.lineWidth = h * 0.055;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - h * 0.02, y - h * 0.25, x + h * 0.01, y - h * 0.5);
      ctx.stroke();
      ctx.lineWidth = h * 0.025;
      ctx.beginPath();
      ctx.moveTo(x, y - h * 0.28);
      ctx.lineTo(x - h * 0.14, y - h * 0.46);
      ctx.moveTo(x, y - h * 0.32);
      ctx.lineTo(x + h * 0.15, y - h * 0.5);
      ctx.stroke();

      const bl = [];

      for (let k = 0; k < 13; k++) {
        const a = (k / 13) * 6.28;
        const r = k % 3 ? 1 : 0.45;
        bl.push([
          x + Math.cos(a) * h * 0.24 * r + mix(-0.03, 0.03) * h,
          y - h * 0.62 + Math.sin(a) * h * 0.2 * r,
          h * mix(0.11, 0.16),
        ]);
      }

      for (const [j, ox, oy, k] of [
        [0, 0.02, 0.03, 1],
        [1, 0, 0, 0.92],
        [2, -0.045, -0.05, 0.55],
      ]) {
        ctx.fillStyle = c[j];
        for (const [px, py, r] of bl) {
          ctx.beginPath();
          ctx.arc(px + ox * h, py + oy * h, r * k, 0, 7);
          ctx.fill();
        }
      }
    };

    // A tree just left of the church stands in front of the rise it sits on, so it is drawn after it.
    // Otherwise the rise would hide its trunk.
    const churchX = W * 0.68;
    const churchScale = screenScale * 1.15;
    const besideChurch = [];

    // tree line along the foot of the hills
    for (let i = 0; i < 46; i++) {
      pin(1, i);
      const x = ((i + rnd()) / 46) * W;

      if (Math.abs(x - centerX) < W * 0.045) continue;
      let y = (x < centerX ? hillL(x) : hillR(x)) + H * mix(0.018, 0.034);
      let tx = x;

      // farm side: trees belong on the hill. Any that would stand in the wheat are drawn out of sight, so the rest stay where they were
      if (x < centerX) {
        if (horizon - hillL(x) < H * 0.02) {
          tx = -W;
        } else {
          y = Math.min(y, horizon - H * 0.001);
        }
      }

      const height = H * mix(0.035, 0.06);
      const fromChurch = (x - churchX) / churchScale;

      if (fromChurch > -64 && fromChurch < -25) {
        besideChurch.push(() => {
          pin(2, i);
          tree(tx, y, height);
        });
      } else {
        tree(tx, y, height);
      }
    }

    // the church on its hill
    {
      const x = churchX;
      const y = hillR(x) + H * 0.012;
      const k = churchScale;
      const [wh, sh, rf] = theme.church;

      const R = (x0, y0, w, h, c) => {
        ctx.fillStyle = c;
        ctx.fillRect(x + x0 * k, y + y0 * k, w * k, h * k);
      };

      poly(
        [
          [x - 60 * k, y + 14 * k],
          [x - 20 * k, y - 3 * k],
          [x + 60 * k, y - 3 * k],
          [x + 96 * k, y + 14 * k],
        ],
        theme.hill[1]
      );

      R(8, -34, 58, 36, sh);
      poly(
        [
          [x, y - 60 * k],
          [x + 61 * k, y - 58 * k],
          [x + 71 * k, y - 32 * k],
          [x + 15 * k, y - 32 * k],
        ],
        rf
      );

      for (let i = 0; i < 3; i++) {
        const wx = x + (25 + i * 15) * k;

        ctx.fillStyle = theme.lamp;
        ctx.beginPath();
        ctx.arc(wx, y - 20 * k, 3.4 * k, Math.PI, 0);
        ctx.lineTo(wx + 3.4 * k, y - 8 * k);
        ctx.lineTo(wx - 3.4 * k, y - 8 * k);
        ctx.fill();
      }

      R(-14, -34, 28, 36, wh);
      poly(
        [
          [x - 14 * k, y - 32 * k],
          [x, y - 56 * k],
          [x + 14 * k, y - 32 * k],
        ],
        wh
      );
      line(
        [
          [x - 18 * k, y - 30 * k],
          [x, y - 60 * k],
          [x + 18 * k, y - 30 * k],
        ],
        rf,
        3.4 * k
      );

      R(-7, -74, 14, 24, wh);
      R(2, -74, 5, 24, sh);
      R(-3, -69, 6, 9, rf);
      poly(
        [
          [x - 9 * k, y - 73 * k],
          [x, y - 112 * k],
          [x + 9 * k, y - 73 * k],
        ],
        rf
      );
      poly(
        [
          [x - 9 * k, y - 73 * k],
          [x, y - 112 * k],
          [x - 1 * k, y - 73 * k],
        ],
        theme.haze[1]
      );

      line(
        [
          [x, y - 122 * k],
          [x, y - 110 * k],
        ],
        wh,
        2 * k
      );
      line(
        [
          [x - 4 * k, y - 118 * k],
          [x + 4 * k, y - 118 * k],
        ],
        wh,
        2 * k
      );

      ctx.fillStyle = rf;
      ctx.beginPath();
      ctx.arc(x, y - 14 * k, 4.6 * k, Math.PI, 0);
      ctx.lineTo(x + 4.6 * k, y + 2 * k);
      ctx.lineTo(x - 4.6 * k, y + 2 * k);
      ctx.fill();
      ctx.fillStyle = theme.lamp;
      ctx.beginPath();
      ctx.arc(x, y - 28 * k, 2.8 * k, 0, 7);
      ctx.fill();

      tree(x + 92 * k, y + 8 * k, 66 * k);
      tree(x - 40 * k, y + 5 * k, 27 * k); // small, because it stands farther back than the trees to its left
      besideChurch.forEach(draw => draw());
    }

    // left of the road: loose, separate stalks of wheat. Right: meadow grass and wildflowers.
    // The fence is exactly parallel to the white line, with one small gap all the way back to the end of the field.
    const fenceX = s => centerX - edge(s) - Math.min(W * 0.02, 22);

    ctx.lineCap = 'round';

    for (let i = 0; i < 22; i++) {
      const s = 0.04 + 1.3 * (i / 21) ** 1.6;
      line(
        [
          [leftEdge, yAt(s) + H * 0.02 * s],
          [fenceX(s), yAt(s)],
        ],
        theme.field[1] + '38',
        Math.max(1, 7 * s * u)
      );
    }

    // Everything standing in the fields, as [how near, draw]. It is drawn farthest first,
    // so the grass in front of a tree covers the foot of its trunk.
    const layers = [];

    // the far end of both fields: small, close together, all the way back to where the road ends
    for (let j = 0; j < 14; j++) {
      const s = 0.003 + 0.095 * (j / 13) ** 1.5;
      layers.push([
        s,
        () => {
          const y = yAt(s);
          const h = H * (0.005 + 0.34 * s);
          const step = (3.4 + 210 * s) * u;

          for (let n = 0, x = fenceX(s) - 1; x > leftEdge; n++) {
            pin(200 + j, n);
            x -= step * mix(0.5, 1.5);
            const tall = h * mix(0.6, 1.05) * Math.min(1, 0.35 + (fenceX(s) - x) / (40 * u));
            const lean = tall * mix(-0.12, 0.2);
            const color = theme.stalk[(rnd() * 3) | 0];
            const ear = Math.max(0.7, tall * 0.058);

            line(
              [
                [x, y],
                [x + lean, y - tall],
              ],
              color,
              Math.max(0.6, 1.9 * s * u)
            );
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.ellipse(x + lean, y - tall, ear, ear * 2, 0.15, 0, 7);
            ctx.fill();
          }

          for (let n = 0, x = centerX + edge(s) * 1.06 + 1; x < rightEdge; n++) {
            pin(220 + j, n);
            x += step * 0.55 * mix(0.5, 1.5);
            const tall = h * 0.42 * mix(0.5, 1.1);

            line(
              [
                [x, y],
                [x + tall * mix(-0.35, 0.45), y - tall],
              ],
              theme.grass[(rnd() * 3) | 0],
              Math.max(0.7, 2.2 * s * u)
            );
          }
        },
      ]);
    }

    const fence = [];

    for (let j = 0; j < 30; j++) {
      const s = 0.05 + 1.25 * (j / 29) ** 1.7;
      layers.push([
        s,
        () => {
          const y = yAt(s);
          const h = H * (0.016 + 0.125 * s);

          for (let q0 = 0, t = 0; t < centerX + 20; q0++) {
            pin(10 + j, q0);
            t += (17 + 54 * s) * u * mix(0.4, 1.7);
            const x = centerX - t;
            const dd = fenceX(s) - x - 6 * s * u;

            if (dd < 0) continue;
            const hh = h * mix(0.7, 1.12) * Math.min(1, 0.5 + dd / (70 * u));
            const l = hh * mix(0.03, 0.24) * (rnd() < 0.8 ? 1 : -1);
            const yy = y + mix(-0.3, 0.3) * h * 0.3;
            const c = theme.stalk[(rnd() * 3) | 0];
            const w = Math.max(0.7, 1.9 * s * u);
            const tx = x + l;
            const ty = yy - hh;

            ctx.strokeStyle = c;
            ctx.lineWidth = w;
            ctx.beginPath();
            ctx.moveTo(x, yy);
            ctx.quadraticCurveTo(x, yy - hh * 0.55, tx, ty);
            ctx.stroke();

            if (s > 0.2) {
              ctx.lineWidth = w * 0.8;
              ctx.beginPath();
              ctx.moveTo(x + l * 0.12, yy - hh * 0.35);
              ctx.quadraticCurveTo(
                x + l * 0.12 + hh * 0.1,
                yy - hh * 0.52,
                x + l * 0.12 + hh * 0.17,
                yy - hh * 0.4
              );
              ctx.stroke();
            }

            // the ear: paired grains, then whiskers
            const n = s > 0.16 ? 5 : 2;
            const g = hh * 0.045;
            const ux = (l * 0.3) / hh;

            for (let q = 0; q < n; q++) {
              for (const d of [-1, 1]) {
                const px = tx + ux * q * g * 1.5 + d * g * 0.42;
                const py = ty - q * g * 1.35;

                ctx.fillStyle = d < 0 ? theme.stalk[0] : c;
                ctx.beginPath();
                ctx.ellipse(px, py, Math.max(0.8, g * 0.42), Math.max(1.1, g * 0.85), d * 0.4, 0, 7);
                ctx.fill();

                if (s > 0.3) {
                  line(
                    [
                      [px, py - g * 0.6],
                      [px + d * g * 1.1 + ux * g * 3, py - g * 3.4],
                    ],
                    theme.stalk[0] + 'b0',
                    Math.max(0.6, w * 0.35)
                  );
                }
              }
            }
          }

          for (let n = 0, t = 0; t < centerX + 6; n++) {
            pin(50 + j, n);
            t += Math.max(2.6, 9 * s * u + 1.5) * mix(0.6, 1.5);
            const x = centerX + t;
            const dd = t - edge(s) * 1.12;

            if (dd < 0) continue;
            const hh = h * 0.36 * mix(0.5, 1.1);

            ctx.strokeStyle = theme.grass[(rnd() * 3) | 0];
            ctx.lineWidth = Math.max(0.8, 2.2 * s * u);
            ctx.beginPath();
            ctx.moveTo(x, y + h * 0.1);
            ctx.quadraticCurveTo(x, y - hh * 0.5, x + hh * mix(-0.35, 0.45), y - hh);
            ctx.stroke();
          }

          if (j > 3) {
            for (let k = 0; k < 9; k++) {
              pin(90 + j, k);
              const x = centerX + edge(s) * 1.18 + rnd() * W * 0.55;
              const f = Math.max(1, 4.6 * s * u * mix(0.7, 1.2));
              const fy = y - h * mix(0.25, 0.5);
              const kind = (rnd() * 4) | 0;

              line(
                [
                  [x, y + h * 0.08],
                  [x, fy],
                ],
                theme.grass[2],
                Math.max(0.8, 1.6 * s * u)
              );

              if (kind === 3) {
                ctx.fillStyle = '#fffaf0d8';
                for (let a = 0; a < 9; a++) {
                  ctx.beginPath();
                  ctx.arc(
                    x + Math.cos(a * 0.7) * f * 1.1 * (a % 3 ? 1 : 0.4),
                    fy - Math.abs(Math.sin(a * 0.7)) * f * 0.5,
                    f * 0.36,
                    0,
                    7
                  );
                  ctx.fill();
                }
              } // Queen Anne's lace
              else {
                ctx.fillStyle = theme.flower[kind];
                for (let a = 0; a < 7; a++) {
                  ctx.beginPath();
                  ctx.arc(
                    x + Math.cos(a * 0.9) * f * 0.8,
                    fy + Math.sin(a * 0.9) * f * 0.62,
                    f * 0.42,
                    0,
                    7
                  );
                  ctx.fill();
                }

                ctx.fillStyle = kind === 1 ? '#8a5a9c' : theme.bark;
                ctx.beginPath();
                ctx.arc(x, fy, f * 0.42, 0, 7);
                ctx.fill();
              }
            }
          }

          // split-rail fence between the field and the road
          if (j % 4 === 1) {
            fence.push(() => {
              const f = H * 0.12;

              const rail = (p, q) => {
                for (const r of [0.45, 0.85]) {
                  line(
                    [
                      [fenceX(p), yAt(p) - f * p * r],
                      [fenceX(q), yAt(q) - f * q * r],
                    ],
                    theme.fence,
                    Math.max(Math.min(1, 0.5 + p * 12), 6 * p * u)
                  );
                }
              };

              const post = p =>
                line(
                  [
                    [fenceX(p), yAt(p) + Math.min(2, p * 50)],
                    [fenceX(p), yAt(p) - f * p],
                  ],
                  theme.fence,
                  Math.max(Math.min(1.4, 0.7 + p * 18), 10 * p * u)
                );

              // the last stretch, with posts closer and closer together until the road ends
              if (j === 1) {
                const far = [0.002, 0.008, 0.013, 0.018, 0.025, 0.035, s];
                for (let k = 1; k < far.length; k++) {
                  rail(far[k - 1], far[k]);
                  post(far[k - 1]);
                }
              }

              rail(s, 0.05 + 1.25 * ((j + 4) / 29) ** 1.7);
              post(s);
            });
          }
        },
      ]);
    }

    // trees on the meadow side only: nobody leaves trees in a wheat field
    for (const [x, s, h] of [
      [0.6, 0.045, 0.055],
      [0.76, 0.07, 0.075],
      [0.7, 0.115, 0.105],
      [0.86, 0.12, 0.11],
      [0.795, 0.18, 0.15],
      [0.93, 0.27, 0.21],
      [1, 0.46, 0.3],
    ]) {
      layers.push([
        s,
        () => {
          pin(130, (s * 1e3) | 0);
          tree(W * x, yAt(s) + 4, H * h);

          // grass growing right around the trunk, so its foot never shows
          const wide = H * h * 0.055;
          const tall = H * (0.016 + 0.125 * s) * 0.36;

          for (let k = 0; k < 15; k++) {
            const gx = W * x + wide * mix(-1.5, 1.5);
            const gy = yAt(s) + 4 + wide * mix(0.35, 0.8);
            const gh = tall * mix(0.7, 1.15) + wide * 0.4;

            ctx.strokeStyle = theme.grass[(rnd() * 3) | 0];
            ctx.lineWidth = Math.max(0.8, 2.2 * s * u);
            ctx.beginPath();
            ctx.moveTo(gx, gy);
            ctx.quadraticCurveTo(gx, gy - gh * 0.55, gx + gh * mix(-0.35, 0.45), gy - gh);
            ctx.stroke();
          }
        },
      ]);
    }

    layers.sort((p, q) => p[0] - q[0]).forEach(l => l[1]());
    fence.forEach(d => d()); // nearer to us than any of the wheat, so always in front of it
  } else if (theme.kind === 'stage') {
    // ----- Concert stage -----
    ctx.fillStyle = grad(0, H, ['#1c060c', '#5c1524', '#2a0a12', '#12050a']);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, H);

    // the far wall: balcony rails and house lights
    for (let i = 0; i < 3; i++) {
      const y = horizon - H * (0.13 - 0.05 * i);
      const d = H * 0.02;

      ctx.fillStyle = ['#3a0f1a', '#46121f', '#521624'][i];
      ctx.beginPath();
      ctx.moveTo(leftEdge, y - d * 2);
      ctx.quadraticCurveTo(centerX, y + d * 1.4, rightEdge, y - d * 2);
      ctx.lineTo(rightEdge, y + H * 0.06);
      ctx.lineTo(leftEdge, y + H * 0.06);
      ctx.fill();
      ctx.strokeStyle = '#c98a4a70';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leftEdge, y - d * 2);
      ctx.quadraticCurveTo(centerX, y + d * 1.4, rightEdge, y - d * 2);
      ctx.stroke();

      for (let k = 0; k < 92; k++) {
        const x = leftEdge + rnd() * (rightEdge - leftEdge);
        const t = (x - leftEdge) / (rightEdge - leftEdge);
        const yy =
          (1 - t) ** 2 * (y - d * 2) + 2 * t * (1 - t) * (y + d * 1.4) + t * t * (y - d * 2);

        ctx.fillStyle = rnd() < 0.12 ? '#ffe3a8' : '#1d070d';
        ctx.beginPath();
        ctx.arc(x, yy - 2, rnd() < 0.12 ? 1.4 : 2.6 * u + 1, 0, 7);
        ctx.fill();
      }
    }

    // lighting rig and beams
    const ty = H * 0.028;

    for (const y of [ty, ty + 13 * u]) {
      line(
        [
          [leftEdge, y],
          [rightEdge, y],
        ],
        '#8a4a50',
        2
      );
    }

    for (let x = centerX - Math.ceil(centerX / 16 / u) * 16 * u; x < rightEdge; x += 16 * u) {
      line(
        [
          [x, ty],
          [x + 8 * u, ty + 13 * u],
          [x + 16 * u, ty],
        ],
        '#8a4a50',
        1.2
      );
    }

    const C = ['#ffb347', '#ff5f7e', '#ffe2b0', '#ff7a3d', '#ffb347', '#ff5f7e', '#ffe2b0'];

    for (let i = -2; i < 9; i++) {
      const c = C[(i + 7) % 7];
      const x = (W * (i + 0.5)) / 7;
      const z = x + (centerX - x) * 0.35 + Math.sin(i * 2.3) * W * 0.16;
      const q = ctx.createLinearGradient(0, ty, 0, H * 0.7);

      q.addColorStop(0, c + '90');
      q.addColorStop(0.5, c + '30');
      q.addColorStop(1, c + '00');
      poly(
        [
          [x - 5 * u, ty + 22 * u],
          [x + 5 * u, ty + 22 * u],
          [z + W * 0.075, H * 0.7],
          [z - W * 0.075, H * 0.7],
        ],
        q
      );
      ctx.fillStyle = '#160609';
      ctx.fillRect(x - 9 * u, ty + 8 * u, 18 * u, 15 * u);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, ty + 23 * u, 8 * u, 3.6 * u, 0, 0, 7);
      ctx.fill();
    }

    // the crowd, back to front, lit from the stage. New faces every show
    // the floor, and the farthest heads as a soft blur of dots
    ctx.fillStyle = grad(horizon, H, ['#47131f', '#2a0a14', '#12050a']);
    ctx.fillRect(leftEdge, horizon - 1, rightEdge - leftEdge, H);

    for (let k = 0; k < 4; k++) {
      for (let x = leftEdge + k * 2; x < rightEdge; x += 7.5 * u) {
        const i = Math.round((x - centerX) / u);

        ctx.fillStyle = ['#5d1a28', '#69202e', '#732432', '#7a2736'][k];
        ctx.beginPath();
        ctx.arc(
          x + seededRandom(i, k) * 4 * u,
          horizon + H * (0.001 + k * 0.0045),
          (1.7 + k * 0.6) * u + 0.6,
          0,
          7
        );
        ctx.fill();
      }
    }

    seed = sceneSeed;

    for (let j = 0; j < 17; j++) {
      const s = 0.05 + 1.15 * (j / 16) ** 1.5;
      const y = yAt(s);
      const h = H * 0.115 * s + 4;
      const st = h * 0.95;
      const c = ['#7a2433', '#64202e', '#4c1825', '#36111b', '#230b13', '#170810'][
        Math.min(5, (j / 3) | 0)
      ];

      for (const e of [-1, 1]) {
        for (let n = 0, t = st * 0.2; t < centerX + st; n++) {
          pin(200 + j * 2 + (e > 0), n);
          t += st * mix(0.8, 1.15);
          const x = centerX + e * t;
          const d = Math.abs(x - centerX) - edge(s) * 1.1 - h * 0.55;

          if (d < 0) continue;
          const yy = y + mix(-0.12, 0.12) * h;
          const hd = h * 0.23;
          const up = rnd();

          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(x, yy - h * 0.62, hd, 0, 7);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x - h * 0.5, yy + h * 0.5);
          ctx.quadraticCurveTo(x - h * 0.48, yy - h * 0.34, x, yy - h * 0.36);
          ctx.quadraticCurveTo(x + h * 0.48, yy - h * 0.34, x + h * 0.5, yy + h * 0.5);
          ctx.fill();

          ctx.strokeStyle = '#ffb56a' + (s > 0.4 ? '90' : '50');
          ctx.lineWidth = Math.max(0.8, h * 0.028);
          ctx.beginPath();
          ctx.arc(x, yy - h * 0.62, hd, x < centerX ? -1.3 : -3.4, x < centerX ? 0.25 : -1.85);
          ctx.stroke();

          if (up < 0.34) {
            ctx.strokeStyle = c;
            ctx.lineCap = 'round';
            ctx.lineWidth = h * 0.13;

            for (const a of up < 0.16 ? [-1, 1] : [up < 0.25 ? -1 : 1]) {
              ctx.beginPath();
              ctx.moveTo(x + a * h * 0.36, yy - h * 0.12);
              ctx.quadraticCurveTo(x + a * h * 0.56, yy - h * 0.6, x + a * h * 0.36, yy - h * 1.12);
              ctx.stroke();
            }

            if (up > 0.29) {
              ctx.fillStyle = '#fff3d0';
              ctx.fillRect(x + h * 0.28, yy - h * 1.34, h * 0.15, h * 0.24);
            }
          }
        }
      }
    }
  } else if (theme.kind === 'desert') {
    // ----- Desert highway -----
    ctx.fillStyle = grad(0, horizon, ['#1f7c96', '#5fb3b5', '#f3dca6', '#f9c98a']);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, horizon + 2);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(W * 0.36, horizon - H * 0.2, H * 0.034, 0, 7);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
      const x = mix(0.25, 1) * W;
      const y = H * mix(0.06, 0.17);
      ctx.fillStyle = '#fff4dc66';

      for (let k = 0; k < 4; k++) {
        ctx.beginPath();
        ctx.ellipse(x + k * 34 * u, y - Math.sin(k * 1.1) * 7 * u, 30 * u, 8 * u, 0, 0, 7);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#c78f86';
    ctx.beginPath();
    ctx.moveTo(leftEdge, horizon + 4);

    for (let x = leftEdge + 0; x <= rightEdge + 8; x += 8) {
      ctx.lineTo(
        x,
        horizon - H * (0.045 + 0.016 * Math.sin((x / W) * 15.3) + 0.008 * Math.sin((x / W) * 52.7))
      );
    }

    ctx.lineTo(rightEdge + 8, horizon + 4);
    ctx.fill();

    // mesas: lit from the left, layers of rock, scree at the foot
    const mesa = (x, w, h, c) => {
      const y = horizon;
      const p = [
        [x - w * 0.5, y - h],
        [x - w * 0.44, y - h * 1.03],
        [x - w * 0.1, y - h],
        [x + w * 0.12, y - h * 1.05],
        [x + w * 0.5, y - h * 0.98],
        [x + w * 0.53, y - h * 0.5],
        [x + w * 0.82, y],
        [x - w * 0.82, y],
        [x - w * 0.55, y - h * 0.48],
      ];

      poly(p, c[0]);
      ctx.save();
      ctx.beginPath();
      p.forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q)));
      ctx.clip();
      ctx.fillStyle = c[1];
      ctx.beginPath();
      ctx.moveTo(x + w * 0.2, y - h * 1.1);
      ctx.lineTo(x + w * 0.14, y - h * 0.5);
      ctx.lineTo(x + w * 0.34, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y - h * 1.1);
      ctx.fill();
      ctx.fillStyle = c[2] + '70';

      for (const [z, t] of [
        [0.94, 0.05],
        [0.8, 0.035],
        [0.62, 0.06],
      ]) {
        ctx.fillRect(x - w, y - h * z, w * 2, h * t);
      }

      for (let i = 0; i < 9; i++) {
        line(
          [
            [x + (i / 8 - 0.5) * w, y - h * mix(0.85, 1)],
            [x + (i / 8 - 0.5) * w * 1.04, y - h * 0.5],
          ],
          c[1] + '90',
          1.2
        );
      }

      ctx.restore();
    };

    const mc = ['#c4603f', '#8f3d35', '#e79a68'];

    mesa(W * 0.3, W * 0.12, H * 0.1, ['#cf7a5c', '#a5564b', '#e8a67e']);
    mesa(W * 0.7, W * 0.13, H * 0.17, mc);
    mesa(W * 0.815, W * 0.035, H * 0.14, mc);
    mesa(W * 0.97, W * 0.16, H * 0.2, ['#b55235', '#7d322e', '#e08c5a']);
    mesa(W * 0.03, W * 0.15, H * 0.13, mc);

    ctx.fillStyle = grad(horizon, H, ['#e6a56c', '#d3804c', '#a9552f']);
    ctx.fillRect(leftEdge, horizon - 1, rightEdge - leftEdge, H);

    for (let i = 0; i < 60; i++) {
      const s = 0.06 + 1.2 * rnd() ** 1.4;
      const x = leftEdge + rnd() * (rightEdge - leftEdge);

      ctx.fillStyle = i % 2 ? '#f0bb8555' : '#8f452b3a';
      ctx.beginPath();
      ctx.ellipse(x, yAt(s), 90 * s * u + 10, 5 * s * u + 1, 0, 0, 7);
      ctx.fill();
    }

    // Everything standing on the sand goes in one list with its depth, then gets drawn far to near.
    // Its size comes from that depth too, so a near cactus always covers a far pole and never the other way round.
    const L = list();
    const pl = s => [centerX - edge(s) * 1.5, yAt(s)];
    const PS = [0.05, 0.075, 0.11, 0.17, 0.27, 0.45, 0.8];

    const mound = (x, y, w) => {
      ctx.fillStyle = '#c8733f';
      ctx.beginPath();
      ctx.moveTo(x - w, y + w * 0.16);
      ctx.quadraticCurveTo(x - w * 0.45, y - w * 0.2, x, y - w * 0.17);
      ctx.quadraticCurveTo(x + w * 0.5, y - w * 0.18, x + w, y + w * 0.16);
      ctx.quadraticCurveTo(x, y + w * 0.34, x - w, y + w * 0.16);
      ctx.fill();
      ctx.strokeStyle = '#efb27a';
      ctx.lineWidth = Math.max(0.8, w * 0.05);
      ctx.beginPath();
      ctx.moveTo(x - w * 0.8, y + w * 0.06);
      ctx.quadraticCurveTo(x - w * 0.4, y - w * 0.2, x + w * 0.1, y - w * 0.17);
      ctx.stroke();

      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#8f4a2c' : '#e9b485';
        ctx.beginPath();
        ctx.ellipse(x + mix(-0.8, 0.9) * w, y + mix(0.02, 0.22) * w, w * 0.07, w * 0.045, 0, 0, 7);
        ctx.fill();
      }
    };

    const shade = (x, y, len, w) => {
      ctx.fillStyle = '#6b2f2455';
      ctx.beginPath();
      ctx.moveTo(x - w, y);
      ctx.lineTo(x + len, y + len * 0.1);
      ctx.lineTo(x + len * 1.02, y + len * 0.1 + w * 0.7);
      ctx.lineTo(x + w, y + w * 0.8);
      ctx.fill();
    };

    PS.forEach((s, i) => {
      L.push([
        s,
        () => {
          const [x, y] = pl(s);
          const h = H * 0.56 * s;
          const w = h * 0.2;
          const k = Math.max(1, 9 * s * u);

          shade(x, y, h * 0.5, k * 0.5);
          ctx.lineCap = 'butt';
          line(
            [
              [x, y],
              [x, y - h],
            ],
            '#4a2a26',
            k
          );
          line(
            [
              [x - w, y - h * 0.9],
              [x + w, y - h * 0.9],
            ],
            '#4a2a26',
            k * 0.7
          );
          mound(x, y, Math.max(3, k * 2.7));
        },
      ]);
      // each stretch of wire sits just behind its nearer pole
      if (i) {
        L.push([
          s - 0.0001,
          () => {
            const [x, y] = pl(s);
            const h = H * 0.56 * s;
            const w = h * 0.2;
            const q = PS[i - 1];
            const [a, c] = pl(q);
            const g = H * 0.56 * q;

            for (const k of [-1, 1]) {
              ctx.strokeStyle = '#3a2222b0';
              ctx.lineWidth = Math.max(0.8, 2.4 * s * u);
              ctx.beginPath();
              ctx.moveTo(x + k * w, y - h * 0.92);
              ctx.quadraticCurveTo(
                (x + a) / 2,
                (y - h * 0.9 + c - g * 0.9) / 2 + h * 0.08,
                a + k * g * 0.2,
                c - g * 0.92
              );
              ctx.stroke();
            }
          },
        ]);
      }
    });

    const cactus = (x, s, k = 1) =>
      L.push([
        s,
        () => {
          const y = yAt(s);
          const h = H * 0.5 * s * k + H * 0.012;

          shade(x, y, h * 0.62, h * 0.08);
          const g = ctx.createLinearGradient(x - h * 0.09, 0, x + h * 0.09, 0);

          g.addColorStop(0, '#7fae6c');
          g.addColorStop(0.45, '#4f8455');
          g.addColorStop(1, '#274f3e');

          const arm = (d, y0, y1, r) => {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            for (const [c, w, o] of [
              [d < 0 ? '#4f8455' : '#2f5f47', 0.11, 0],
              ['#8fbd78', 0.026, -0.026],
            ]) {
              ctx.strokeStyle = c;
              ctx.lineWidth = h * w;
              ctx.beginPath();
              ctx.moveTo(x + (d < 0 ? o : 0) * h, y - h * y0);
              ctx.lineTo(x + (d * (r - 0.1) + o) * h, y - h * y0);
              ctx.quadraticCurveTo(
                x + (d * r + o) * h,
                y - h * y0,
                x + (d * r + o) * h,
                y - h * (y0 + 0.1)
              );
              ctx.lineTo(x + (d * r + o) * h, y - h * y1);
              ctx.stroke();
            }
          };

          arm(-1, 0.34, 0.66, 0.27);
          arm(1, 0.46, 0.8, 0.26);

          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x - h * 0.075, y + h * 0.02);
          ctx.lineTo(x - h * 0.09, y - h * 0.5);
          ctx.lineTo(x - h * 0.085, y - h * 0.9);
          ctx.quadraticCurveTo(x, y - h * 1.06, x + h * 0.085, y - h * 0.9);
          ctx.lineTo(x + h * 0.09, y - h * 0.5);
          ctx.lineTo(x + h * 0.075, y + h * 0.02);
          ctx.fill();

          if (h > 40) {
            for (const o of [-0.045, -0.012, 0.022, 0.052]) {
              line(
                [
                  [x + o * h * 0.85, y - h * 0.02],
                  [x + o * h, y - h * 0.5],
                  [x + o * h * 0.95, y - h * 0.93],
                ],
                o > 0 ? '#1f4335' : '#a5cc8c70',
                Math.max(0.7, h * 0.008)
              );
            }
          }

          mound(x, y + h * 0.01, h * 0.2);

          if (h > 50) {
            for (const o of [-0.17, 0.14]) {
              for (let i = 0; i < 5; i++) {
                line(
                  [
                    [x + o * h, y + h * 0.03],
                    [x + (o + (i - 2) * 0.018) * h, y - h * mix(0.03, 0.075)],
                  ],
                  i % 2 ? '#8a7a45' : '#c9b26a',
                  Math.max(1, h * 0.009)
                );
              }
            }
          }
        },
      ]);

    for (let i = 0; i < 70; i++) {
      const s = 0.07 + 1.1 * (i / 70) ** 1.6;
      const d = rnd() < 0.5 ? -1 : 1;
      const x = centerX + d * (edge(s) * 1.12 + rnd() * (W * 0.62 - edge(s) * 0.7));
      const h = (9 + 40 * s) * u * mix(0.6, 1);

      L.push([
        s,
        () => {
          const y = yAt(s);

          ctx.fillStyle = '#6b2f2440';
          ctx.beginPath();
          ctx.ellipse(x + h * 0.35, y + h * 0.05, h * 1.15, h * 0.16, 0, 0, 7);
          ctx.fill();

          for (let k = 0; k < 16; k++) {
            const a = (-Math.PI * (k + 0.5)) / 16;
            line(
              [
                [x + Math.cos(a) * h * 0.15, y + h * 0.04],
                [x + Math.cos(a) * h, y + Math.sin(a) * h * 0.75],
              ],
              ['#6f7f5a', '#8f9c70', '#566648'][k % 3],
              Math.max(1, h * 0.09)
            );
          }

          ctx.fillStyle = '#d3804c';
          ctx.beginPath();
          ctx.ellipse(x, y + h * 0.09, h * 0.5, h * 0.09, 0, 0, 7);
          ctx.fill();
        },
      ]);
    }

    for (const [x, s, k] of [
      [0.62, 0.05, 1],
      [0.77, 0.09, 1.1],
      [0.87, 0.16, 0.95],
      [0.8, 0.12, 0.8],
      [0.95, 0.4, 1.05],
      [0.33, 0.06, 1],
      [0.2, 0.13, 0.9],
      [0.045, 0.3, 1],
    ]) {
      cactus(W * x, s, k);
    }

    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  } else if (theme.kind === 'beach') {
    // ----- Beach -----
    ctx.fillStyle = grad(0, horizon, ['#1f8fd0', '#6cc3e6', '#d6f1ee']);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, horizon + 2);
    const q = ctx.createRadialGradient(W * 0.42, H * 0.06, 0, W * 0.42, H * 0.06, H * 0.3);

    q.addColorStop(0, '#fffbe0');
    q.addColorStop(0.13, '#fffbe0');
    q.addColorStop(0.16, '#fff6c470');
    q.addColorStop(1, '#fff6c400');
    ctx.fillStyle = q;
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, horizon);

    for (const [x, y, k] of [
      [0.3, 0.2, 1],
      [0.57, 0.17, 1.3],
      [0.84, 0.27, 1.5],
    ]) {
      cloud(x, y, k, '#bfe0ee');
    }

    // sea on the left, curving away to the horizon
    const shore = s =>
      W * (0.36 - 0.5 * s) + W * 0.06 * Math.exp(-s * 10) + Math.sin(s * 6) * W * 0.014;

    ctx.fillStyle = grad(horizon, H, ['#f3dfae', '#efcf90', '#d9ac68']);
    ctx.fillRect(leftEdge, horizon, rightEdge - leftEdge, H);

    const sea = (o, c) => {
      ctx.beginPath();
      ctx.moveTo(leftEdge - 5, horizon);
      ctx.lineTo(shore(0), horizon);

      for (let s = 0.005; s < 0.04; s += 0.005) {
        ctx.lineTo(shore(s) - o * s, yAt(s));
      }

      for (let s = 0.04; s < 1.4; s += 0.03) {
        ctx.lineTo(shore(s) - o * s, yAt(s));
      }

      ctx.lineTo(leftEdge - 5, H + 5);
      ctx.fillStyle = c;
      ctx.fill();
    };

    sea(-W * 0.075, '#d9b476');
    sea(-W * 0.05, '#c39a5e');
    sea(0, '#8fe3d4');

    // Water: it gets deeper in steps, then rolling waves run in toward the sand. A wave has a dark face, a bright lip and foam where it breaks.
    // o is the distance out from the sand; every line of the same o heads for the same point on the horizon.
    const out = (o, s) => [shore(s) - o * W * s, yAt(s)];
    const wob = (s, i) =>
      Math.sin(s * 19 + i * 2.1) * 0.55 +
      Math.sin(s * 47 + i * 4.3) * 0.3 +
      Math.sin(s * 101 + i) * 0.15;

    const band = (f, g2, fill, s0 = 0.02, s1 = 1.4) => {
      ctx.fillStyle = fill;
      ctx.beginPath();

      for (let s = s0; s <= s1; s += 0.01) {
        ctx.lineTo(...out(f(s), s));
      }

      for (let s = s1; s >= s0; s -= 0.01) {
        ctx.lineTo(...out(g2(s), s));
      }

      ctx.closePath();
      ctx.fill();
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(leftEdge, horizon, rightEdge - leftEdge, H);
    ctx.clip();

    for (const [o, c] of [
      [0.11, '#4fd0cb'],
      [0.25, '#2bb0c6'],
      [0.46, '#1c8fbd'],
      [0.8, '#1575a9'],
      [1.3, '#10608f'],
    ]) {
      band(
        s => o + wob(s, o * 9) * 0.018,
        () => 9,
        c,
        0.004
      );
    }

    [1.5, 1.12, 0.82, 0.58, 0.39, 0.235, 0.11].forEach((o, i) => {
      const w = 0.075 - 0.006 * i;
      const c = s => o + wob(s, i * 3) * 0.022;
      const big = s => Math.max(0, 0.45 + 0.75 * Math.sin(s * (9 + i) + i * 1.9));

      band(
        s => c(s) - w * 0.95,
        s => c(s) - w * 0.1,
        '#0b5a8026'
      ); // water drawn up in front

      band(c, s => c(s) + w * 0.62, i > 4 ? '#1390a5' : '#0f6f9c'); // the face, in shade

      band(
        s => c(s) + w * 0.2,
        s => c(s) + w * 0.5,
        i > 4 ? '#3fc3c4a0' : '#2f9dc090'
      ); // light coming through it

      band(
        s => c(s) + w * 0.6,
        s => c(s) + w * (0.74 + 0.1 * wob(s, i + 5)),
        '#d5f6f2'
      ); // the lip

      if (i > 2) {
        const k = (i - 2) / 4;
        band(
          s => c(s) + w * (0.62 - 0.75 * k * big(s) - 0.1 * Math.abs(wob(s * 2.3, i))),
          s => c(s) + w * (0.7 + 0.16 * k * big(s)),
          '#ffffff'
        );
        for (let s = 0.09; s < 1.35; s += 0.012) {
          if (big(s) > 0.35 && rnd() < 0.75) {
            const [x, y] = out(c(s) + w * (0.62 - 0.75 * k * big(s)) - mix(0, 0.022), s);
            const q = mix(1.5, 6) * s * u + 0.6;

            ctx.fillStyle = '#ffffffd0';
            ctx.beginPath();
            ctx.ellipse(x, y, q * 1.5, q * 0.7, 0, 0, 7);
            ctx.fill();
          }
        }
      }
    });

    // thin sheet of water sliding up the sand, with a lacy edge
    band(
      s => -0.012 + wob(s, 2) * 0.014,
      () => 0.075,
      '#a9ecdf90'
    );
    band(
      s => -0.02 + wob(s, 2) * 0.016,
      s => -0.003 + wob(s, 2) * 0.012,
      '#ffffff'
    );

    for (let i = 0; i < 150; i++) {
      const s = 0.06 + 1.25 * rnd() ** 1.2;
      const [x, y] = out(mix(0.005, 0.07), s);
      const q = mix(2, 8) * s * u;

      ctx.strokeStyle = '#ffffffb0';
      ctx.lineWidth = Math.max(0.7, 1.7 * s * u);
      ctx.beginPath();
      ctx.ellipse(x, y, q * 2, q * 0.7, 0, 0, mix(3, 6));
      ctx.stroke();
    }

    // sun on the far water
    for (let i = 0; i < 110; i++) {
      const y = horizon + 2 + H * 0.13 * rnd() ** 1.8;
      const x = W * (0.42 - (0.55 * (y - horizon)) / H) + (rnd() - 0.5) * W * 0.34;
      const l = mix(3, 16) * u * (0.4 + ((y - horizon) / H) * 7);
      if (x + l < shore(sAt(y)) - W * 0.02 * sAt(y)) {
        line(
          [
            [x, y],
            [x + l, y],
          ],
          i % 3 ? '#ffffff90' : '#fff3b8c0',
          Math.max(0.8, (y - horizon) * 0.025)
        );
      }
    }

    ctx.restore();

    for (const [x, y, k] of [
      [0.36, 0.13, 1],
      [0.4, 0.16, 0.7],
      [0.63, 0.1, 0.9],
    ]) {
      ctx.strokeStyle = '#f8fcff';
      ctx.lineWidth = 2.4 * k * u;
      ctx.beginPath();
      ctx.moveTo(W * x - 13 * k * u, H * y);
      ctx.quadraticCurveTo(W * x - 6 * k * u, H * y - 8 * k * u, W * x, H * y);
      ctx.quadraticCurveTo(W * x + 6 * k * u, H * y - 8 * k * u, W * x + 13 * k * u, H * y);
      ctx.stroke();
    }

    // the beach keeps going: hazy shoreline trees, then dunes, right across the end of the road
    for (const [c, h, o, x0] of [
      ['#a9c7b8', 0.05, 3, 0.33],
      ['#86a98c', 0.056, 7, 0.41],
      ['#d6bb7e', 0.046, 0, centerX / W + 0.012],
      ['#e2c78a', 0.034, 1.3, centerX / W + 0.05],
      ['#ecd59c', 0.02, 2, centerX / W + 0.004],
    ]) {
      const dune = o < 3;

      const f = x => {
        const v = (x - W * x0) / W;
        return (
          horizon +
          H * (dune ? 0.006 : 0) -
          H *
            h *
            Math.min(1, Math.max(0, v) * 5) *
            (0.72 + 0.3 * Math.sin(v * 17 + o * 2) + (dune ? 0 : 0.12 * Math.sin(v * 90 + o)))
        );
      };

      const base = horizon + H * (dune ? 0.05 : 0.001);

      ctx.beginPath();
      ctx.moveTo(W * x0, horizon + H * (dune ? 0.02 : 0.001));

      for (let x = W * x0; x < rightEdge + 8; x += 6) {
        ctx.lineTo(x, f(x));
      }

      ctx.lineTo(rightEdge + 8, base);
      ctx.lineTo(W * x0, horizon + H * (dune ? 0.02 : 0.001));

      ctx.fillStyle = dune ? grad(horizon - H * h, horizon + H * 0.05, [c, '#ecd096']) : c;
      ctx.fill();
      if (!dune) continue;

      ctx.save();
      ctx.clip();

      // the side of each dune turned from the sun, wherever the ridge falls away to the right
      for (let x = W * x0; x < rightEdge; x += 5) {
        const fall = (f(x + 14) - f(x - 14)) / 28;
        if (fall > 0.012) {
          poly(
            [
              [x - 3, f(x)],
              [x + 4, f(x + 4)],
              [x + 4 + H * 0.05, f(x) + H * 0.052],
              [x - 3 + H * 0.05, f(x) + H * 0.05],
            ],
            '#a87a42' + (fall > 0.05 ? '2e' : '1c')
          );
        }
      }

      // wind ripples that follow the shape of the dune
      ctx.lineCap = 'round';

      for (let k = 1; k < 9; k++) {
        for (let x = W * x0, n = 0; x < rightEdge; n++) {
          pin(300 + k + o * 20, n);
          const l = mix(14, 60) * u;
          const y = q =>
            f(q) * (1 - k * 0.035) +
            base * k * 0.035 +
            k * H * 0.0042 +
            Math.sin(q * 0.09 + k * 2) * 1.1 * u;

          ctx.strokeStyle = k % 2 ? '#a9803f70' : '#fff3d0a0';
          ctx.lineWidth = Math.max(0.8, 1.5 * u);
          ctx.beginPath();
          ctx.moveTo(x, y(x));

          for (let q = x + 6; q < x + l; q += 6) {
            ctx.lineTo(q, y(q));
          }

          ctx.stroke();
          x += l + mix(6, 34) * u;
        }
      }

      pin(400, o);

      for (let i = 0; i < 120; i++) {
        const x = mix(W * x0, rightEdge);
        ctx.fillStyle = i % 3 ? '#a57c4166' : '#fff6dcb0';
        ctx.fillRect(x, f(x) + mix(0.004, 0.05) * H, 1.4 * u + 0.4, 1.2 * u + 0.3);
      }

      ctx.restore();

      // sun on the crest, and beach grass along the top, off to the right
      ctx.strokeStyle = '#fff1c8c0';
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();

      for (let x = W * (x0 + 0.05); x < rightEdge + 8; x += 6) {
        ctx.lineTo(x, f(x) + 1);
      }

      ctx.stroke();

      for (
        let x = Math.max(centerX + W * 0.05, W * (x0 + 0.12)), n = 0;
        x < rightEdge;
        n++, x += mix(9, 46) * u
      ) {
        pin(420 + o * 10, n);
        const g = mix(6, 13) * u * (1 + o * 0.25);
        for (let k = 0; k < 6; k++) {
          ctx.strokeStyle = ['#7f9a55', '#a9b86c', '#5f8048'][k % 3];
          ctx.lineWidth = Math.max(0.8, 1.2 * u);
          ctx.beginPath();
          ctx.moveTo(x + (k - 2.5) * 1.3 * u, f(x) + 2);
          ctx.quadraticCurveTo(
            x + (k - 2.5) * 2 * u,
            f(x) - g * 0.6,
            x + (k - 2) * 3.4 * u,
            f(x) - g * mix(0.6, 1)
          );
          ctx.stroke();
        }
      }
    }

    // flat sand toward the back: small ripples, tracks and shells, finer the further off they are
    pin(440, 0);

    for (let i = 0; i < 330; i++) {
      const s = 0.028 + 0.42 * rnd() ** 1.7;
      const L0 = shore(s) + W * 0.07 * s + 4;
      const R0 = centerX - edge(s) * 1.1;
      const left = rnd() < 0.6 && R0 > L0 + 6;
      const x = left ? mix(L0, R0) : centerX + edge(s) * 1.12 + rnd() * W * 0.45;
      const y = yAt(s);
      const l = (10 + 70 * s) * u * mix(0.5, 1.2);

      ctx.strokeStyle = i % 3 ? '#b1864a58' : '#fff4d2a0';
      ctx.lineWidth = Math.max(0.7, 3.4 * s * u);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + l * 0.25, y - 2.4 * s * u - 1, x + l * 0.5, y);
      ctx.quadraticCurveTo(
        x + l * 0.75,
        y + 2.4 * s * u + 1,
        Math.min(x + l, left ? R0 : W + l),
        y
      );
      ctx.stroke();
    }

    for (const [t, w, o] of [
      [0.34, 0.13, 0],
      [0.7, 0.1, 2],
    ]) {
      for (let q = 0; q < 60; q++) {
        const s = 0.045 * 1.035 ** q;

        if (s > 0.26) break;
        const x =
          shore(s) +
          (centerX - edge(s) * 1.12 - shore(s)) *
            (t + w * Math.sin(q * 0.13 + o) + w * 0.5 * Math.sin(q * 0.31 + o)) +
          (q % 2 ? 1 : -1) * mix(4, 7) * s * u;

        ctx.fillStyle =
          '#9c713c' +
          Math.round(120 * Math.min(1, (0.26 - s) / 0.12))
            .toString(16)
            .padStart(2, '0');
        ctx.beginPath();
        ctx.ellipse(
          x,
          yAt(s * mix(0.985, 1.015)),
          4.2 * s * u + 0.4,
          2.2 * s * u + 0.3,
          mix(-0.4, 0.4),
          0,
          7
        );
        ctx.fill();
      }
    }

    {
      const s = 0.05;
      const z = 0.52;
      const x0 = centerX - edge(s) - W * 0.004;
      const x1 = W * 0.292;
      const y = yAt(s);
      const d = H * 0.027;
      const n = 11;
      const c = '#6b4a35';

      ctx.fillStyle = '#0f5f8040';
      ctx.fillRect(x1, y + H * 0.002, shore(s) - x1, H * 0.006);

      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        line(
          [
            [x, y + H * 0.003],
            [x, y - d],
          ],
          c,
          2 * u
        );
        line(
          [
            [x + 3 * u, y + H * 0.001],
            [x + 3 * u, y - d],
          ],
          '#4f3526',
          1.2 * u
        );

        if (i < n) {
          line(
            [
              [x, y - d * 0.15],
              [x + (x1 - x0) / n, y - d * 0.8],
            ],
            '#5a3d2b90',
            0.8 * u
          );
        }
      }

      ctx.fillStyle = '#9a6f4d';
      ctx.fillRect(x1, y - d - 2.2 * u, x0 - x1, 2.8 * u);
      ctx.fillStyle = c;
      ctx.fillRect(x1, y - d + 0.6 * u, x0 - x1, 1.3 * u);
      line(
        [
          [x1, y - d - 7 * u],
          [x0, y - d - 7 * u],
        ],
        '#f3e6cf',
        1 * u
      );

      for (let i = 0; i <= n * 2; i++) {
        const x = x0 + ((x1 - x0) * i) / n / 2;
        line(
          [
            [x, y - d - 2 * u],
            [x, y - d - 7 * u],
          ],
          '#f3e6cf',
          0.7 * u
        );
      }

      {
        const top = y - d - 2 * u;
        const sx = shore(s) + (x0 - shore(s)) * 0.42;
        const ex = sx + d * 1.75;
        const ey = y + H * 0.012;
        const N = 7;
        const w = 5.5 * u;

        ctx.fillStyle = '#8a6a4440';
        ctx.beginPath();
        ctx.ellipse(ex, ey + 1.5 * u, 9 * u, 2 * u, 0, 0, 7);
        ctx.fill();

        // the gap in the railing
        ctx.fillStyle = '#ecd8ae';
        ctx.fillRect(sx - 1 * u, y - d - 8 * u, 8 * u, 5.4 * u);

        for (const o of [0, w]) {
          line(
            [
              [sx + o, top + 1.5 * u],
              [ex + o, ey],
            ],
            o ? '#6b4a35' : '#4f3526',
            2 * u
          );
        }

        for (let i = 0; i < N; i++) {
          const t = (i + 0.5) / N;
          const X = sx + (ex - sx) * t;
          const Y = top + (ey - top) * t;

          ctx.fillStyle = '#d9ad78';
          ctx.fillRect(X - 1.4 * u, Y - 1 * u, w + 3.4 * u, 1.7 * u);
          ctx.fillStyle = '#7a553b';
          ctx.fillRect(X - 1.4 * u, Y + 0.7 * u, w + 3.4 * u, 0.9 * u);
        }

        for (const o of [0, w]) {
          line(
            [
              [sx + o, top - 6 * u],
              [ex + o, ey - 7 * u],
            ],
            '#fff6e6',
            1.2 * u
          );
          line(
            [
              [sx + o, top],
              [sx + o, top - 6 * u],
            ],
            '#fff6e6',
            1.1 * u
          );
          line(
            [
              [ex + o, ey],
              [ex + o, ey - 7 * u],
            ],
            '#fff6e6',
            1.1 * u
          );
        }
      }

      const hx = W * 0.302;
      const k = screenScale * 0.6;
      const Y = y - d - 2.2 * u;

      ctx.fillStyle = '#f5ead6';
      ctx.fillRect(hx, Y - 24 * k, 46 * k, 24 * k);
      ctx.fillStyle = '#d9c8ab';
      ctx.fillRect(hx + 30 * k, Y - 24 * k, 16 * k, 24 * k);
      poly(
        [
          [hx - 6 * k, Y - 23 * k],
          [hx + 8 * k, Y - 38 * k],
          [hx + 40 * k, Y - 38 * k],
          [hx + 52 * k, Y - 23 * k],
        ],
        '#c8493c'
      );
      ctx.fillStyle = '#2f6f86';
      ctx.fillRect(hx + 6 * k, Y - 17 * k, 8 * k, 9 * k);
      ctx.fillRect(hx + 18 * k, Y - 17 * k, 8 * k, 9 * k);
      line(
        [
          [hx + 24 * k, Y - 38 * k],
          [hx + 24 * k, Y - 54 * k],
        ],
        '#5b4636',
        1.4 * k
      );
      poly(
        [
          [hx + 24 * k, Y - 54 * k],
          [hx + 38 * k, Y - 49 * k],
          [hx + 24 * k, Y - 44 * k],
        ],
        '#ffb347'
      );
    }

    // sailboat in front of the pier, out where the water's deep enough
    {
      const x = W * 0.225;
      const y = yAt(0.055);
      const k = screenScale * 1.02;
      const // small and up by the horizon, so it reads as far out at sea
        P = q => q.map(v => [x + v[0] * k, y + v[1] * k]);

      ctx.fillStyle = '#0b4f7240';
      ctx.beginPath();
      ctx.ellipse(x + 4 * k, y + 5 * k, 30 * k, 3.4 * k, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#fff8ea3a';
      poly(
        P([
          [-13, 6],
          [16, 6],
          [9, 17],
          [-6, 15],
        ]),
        '#fff8ea38'
      );

      line(
        P([
          [-1, -5],
          [-1, -54],
        ]),
        '#5b4636',
        1.7 * k
      );
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath();
      ctx.moveTo(...P([[1, -52]])[0]);
      ctx.quadraticCurveTo(...P([[17, -28]])[0], ...P([[23, -9]])[0]);
      ctx.lineTo(...P([[1, -9]])[0]);
      ctx.fill();
      poly(
        P([
          [1, -24],
          [14.5, -24],
          [17, -20],
          [1, -20],
        ]),
        '#e4573d'
      );
      ctx.fillStyle = '#f3dfc0';
      ctx.beginPath();
      ctx.moveTo(...P([[-3, -47]])[0]);
      ctx.quadraticCurveTo(...P([[-9, -24]])[0], ...P([[-19, -9]])[0]);
      ctx.lineTo(...P([[-3, -9]])[0]);
      ctx.fill();

      line(
        P([
          [-2, -8],
          [24, -8],
        ]),
        '#5b4636',
        1.3 * k
      );
      poly(
        P([
          [-23, -6],
          [26, -6],
          [19, 3.5],
          [-15, 3.5],
        ]),
        '#fffaf0'
      );
      poly(
        P([
          [-19.5, -1],
          [22.4, -1],
          [19, 3.5],
          [-15, 3.5],
        ]),
        '#b8413a'
      );
      line(
        P([
          [-22, 4],
          [-8, 5],
          [4, 4],
          [18, 5],
          [27, 4],
        ]),
        '#ffffffc0',
        1.3 * k
      );
      poly(
        P([
          [-1, -54],
          [-1, -49],
          [-9, -51.5],
        ]),
        '#ffb347'
      );
    }

    for (let i = 0; i < 140; i++) {
      const s = 0.06 + 1.2 * rnd() ** 1.3;
      const x =
        i % 3
          ? shore(s) +
            W * 0.06 * s +
            rnd() * Math.max(1, centerX - edge(s) * 1.12 - shore(s) - W * 0.06 * s)
          : centerX + edge(s) * 1.1 + rnd() * W * 0.5;

      ctx.fillStyle = i % 2 ? '#fff0c470' : '#b98a4a50';
      ctx.beginPath();
      ctx.ellipse(x, yAt(s), 26 * s * u + 3, 3 * s * u + 0.6, 0, 0, 7);
      ctx.fill();
    }

    seed = 4242; // plants keep their spots when the window is resized

    const L = list();

    const foot = (x, y, w, c = '#e3bf7e') => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, y + w * 0.1, w, w * 0.24, 0, 0, 7);
      ctx.fill();
    };

    const cast = (x, y, w, h) => {
      ctx.fillStyle = '#8a5f3850';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.55, y + h * 0.3, w, h, 0, 0, 7);
      ctx.fill();
    };

    const palm = (x, s, k, d) =>
      L.push([
        s,
        () => {
          const y = yAt(s);
          const h = H * k * s + H * 0.03;
          const tx = x + d * h * 0.22;
          const ty = y - h;

          cast(x, y, h * 0.34, h * 0.05);
          const N = 11;
          const pt = t => [x + d * h * 0.22 * t * t + d * h * 0.02 * Math.sin(t * 3), y - h * t];

          for (let i = 0; i < N; i++) {
            const [a, c] = pt(i / N);
            const [e, f] = pt((i + 1.1) / N);
            const w = h * (0.055 - (0.028 * i) / N);

            line(
              [
                [a, c + (i ? 0 : h * 0.03)],
                [e, f],
              ],
              '#8a5f3c',
              w
            );
            line(
              [
                [a - w * 0.25, c],
                [e - w * 0.25, f],
              ],
              '#c0905a',
              w * 0.35
            );
            line(
              [
                [e - w * 0.5, f],
                [e + w * 0.5, f],
              ],
              '#5f3f28',
              Math.max(0.8, h * 0.007)
            );
          }

          for (const [a, l, c] of [
            [-2.75, 0.44, '#1f6b4a'],
            [-0.35, 0.44, '#1f6b4a'],
            [-2.25, 0.4, '#2b8456'],
            [-0.9, 0.4, '#2b8456'],
            [2.75, 0.38, '#2b8456'],
            [0.4, 0.38, '#1f6b4a'],
            [-1.6, 0.34, '#3fa266'],
            [-3.05, 0.42, '#3fa266'],
            [-0.05, 0.43, '#3fa266'],
          ]) {
            const ex = tx + Math.cos(a) * h * l;
            const ey = ty + Math.sin(a) * h * l * 0.62 + h * 0.13;
            const mx = tx + Math.cos(a) * h * l * 0.55;
            const my = ty + Math.sin(a) * h * l * 0.75 - h * 0.05;

            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.quadraticCurveTo(mx, my - h * 0.03, ex, ey);
            ctx.quadraticCurveTo(mx, my + h * 0.09, tx, ty + h * 0.02);
            ctx.fill();

            for (let t = 0.3; t < 1; t += 0.13) {
              const qx = (1 - t) ** 2 * tx + 2 * t * (1 - t) * mx + t * t * ex;
              const qy = (1 - t) ** 2 * ty + 2 * t * (1 - t) * my + t * t * ey;
              line(
                [
                  [qx, qy],
                  [qx + Math.cos(a) * h * 0.03, qy + h * 0.075],
                ],
                c,
                Math.max(1, h * 0.013)
              );
            }
          }

          ctx.fillStyle = '#6b4426';

          for (const o of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(tx + o * h * 0.022, ty + h * 0.035, h * 0.026, 0, 7);
            ctx.fill();
          }

          foot(x, y + h * 0.012, h * 0.075);
        },
      ]);

    const brolly = (x, s, c) =>
      L.push([
        s,
        () => {
          const y = yAt(s);
          const h = H * 0.27 * s + 8;

          cast(x, y, h * 0.6, h * 0.1);
          line(
            [
              [x, y + h * 0.02],
              [x + h * 0.08, y - h],
            ],
            '#fff3dc',
            Math.max(1.4, h * 0.035)
          );
          const X = x + h * 0.08;
          const Y = y - h * 0.72;
          const R = h * 0.56;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(X - R, Y);
          ctx.quadraticCurveTo(X - R * 0.85, Y - R * 0.85, X, Y - R * 0.9);
          ctx.quadraticCurveTo(X + R * 0.85, Y - R * 0.85, X + R, Y);
          ctx.quadraticCurveTo(X, Y - R * 0.22, X - R, Y);
          ctx.clip();

          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = i % 2 ? '#fff6e2' : c;
            ctx.beginPath();
            ctx.moveTo(X, Y - R * 0.95);
            ctx.lineTo(X - R + (i * R) / 3, Y + R * 0.1);
            ctx.lineTo(X - R + ((i + 1) * R) / 3, Y + R * 0.1);
            ctx.fill();
          }

          ctx.fillStyle = '#5a2f4a22';
          ctx.fillRect(X + R * 0.15, Y - R, R, R * 1.2);
          ctx.restore();
          foot(x, y, h * 0.09);
          poly(
            [
              [x + h * 0.2, y + h * 0.07],
              [x + h * 0.72, y + h * 0.07],
              [x + h * 0.66, y + h * 0.18],
              [x + h * 0.08, y + h * 0.18],
            ],
            c
          );
          line(
            [
              [x + h * 0.62, y + h * 0.07],
              [x + h * 0.56, y + h * 0.18],
            ],
            '#fff6e2',
            Math.max(1, h * 0.035)
          );
        },
      ]);

    palm(W * 0.93, 0.34, 1.25, -1);
    palm(W * 0.86, 0.17, 1.3, 1);
    palm(W * 0.985, 0.62, 0.95, -1);
    palm(W * 0.76, 0.1, 1.3, -1);
    const sand = (s, t) => shore(s) + (centerX - edge(s) * 1.12 - shore(s)) * t;
    const camp = [
      [0.075, 0.5, '#f0523d'],
      [0.1, 0.62, '#1f9aa8'],
      [0.15, 0.46, '#f4a72c'],
      [0.215, 0.6, '#f0523d'],
      [0.3, 0.45, '#1f9aa8'],
      [0.47, 0.52, '#f4a72c'],
    ];

    // nobody sets up on a strip of sand that's too thin: they fade away as it narrows
    const fit = Math.min(
      ...camp.map(([s]) => ((centerX - edge(s) * 1.12 - shore(s)) * 0.4) / (H * 0.27 * s + 8))
    );
    const here = Math.max(0, Math.min(1, (fit - 0.72) / 0.2));

    if (here) {
      for (const [s, t, c] of camp) {
        brolly(sand(s, t), s, c);
        const q = L[L.length - 1];
        const f = q[1];
        q[1] = () => {
          ctx.globalAlpha = here;
          f();
          ctx.globalAlpha = 1;
        };
      }
    }

    for (let i = 0; i < 26; i++) {
      const s = 0.06 + 0.5 * rnd();
      const x = W * mix(0.74, 1.02);
      if (x < centerX + edge(s) * 1.25) continue;
      L.push([
        s,
        () => {
          const h = (12 + 60 * s) * u;
          const y = yAt(s);
          for (let k = 0; k < 9; k++) {
            ctx.strokeStyle = ['#7f9a55', '#a9b86c', '#5f8048'][k % 3];
            ctx.lineWidth = Math.max(1, h * 0.05);
            ctx.beginPath();
            ctx.moveTo(x + (k - 4) * h * 0.04, y);
            ctx.quadraticCurveTo(
              x + (k - 4) * h * 0.08,
              y - h * 0.6,
              x + (k - 4) * h * 0.2,
              y - h * mix(0.6, 1)
            );
            ctx.stroke();
          }
        },
      ]);
    }

    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  } else if (theme.kind === 'town') {
    // ----- Downtown -----
    ctx.fillStyle = grad(0, horizon, ['#3d7fb8', '#94c1d8', '#fbe7c0']);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, horizon + 4);

    for (const [x, y, k] of [
      [0.29, 0.13, 1],
      [0.47, 0.2, 0.7],
      [0.66, 0.11, 1.25],
    ]) {
      cloud(x, y, k, '#c3dbe8');
    }

    for (const e of [-1, 1]) {
      for (let t = 0, n = 0; t < centerX + 20; n++) {
        pin(600 + e, n);
        const w = mix(24, 60) * u;
        const x = e > 0 ? centerX + t : centerX - t - w;
        const h = H * mix(0.05, 0.2) * (1 - 0.6 * Math.exp(-(((x - centerX) / (W * 0.08)) ** 2)));

        ctx.fillStyle = ['#9db7c6', '#8ba8bb', '#b3c4cb'][(rnd() * 3) | 0];
        ctx.fillRect(x, horizon - h, w, h + 4);
        ctx.fillStyle = '#ffffff30';

        for (let v = horizon - h + 6; v < horizon - 4; v += 8) {
          for (let z = x + 4; z < x + w - 5; z += 8) {
            ctx.fillRect(z, v, 4, 4);
          }
        }

        t += w * mix(0.85, 1.15);
      }
    }

    pin(700, 0);

    ctx.fillStyle = grad(horizon, H, ['#b9b3aa', '#cfc8bb', '#a59d92']);
    ctx.fillRect(leftEdge, horizon, rightEdge - leftEdge, H);

    for (const d of [-1, 1]) {
      for (let s = 0.06; s < 1.4; s *= 1.22) {
        line(
          [
            [centerX + d * edge(s) * 1.12, yAt(s)],
            [centerX + d * half * 1.62 * s, yAt(s)],
          ],
          '#8d857a',
          Math.max(0.7, 2 * s)
        );
      }

      poly(
        [
          [centerX, horizon],
          [centerX + d * half * 1.04 * 1.4, yAt(1.4)],
          [centerX + d * half * 1.12 * 1.4, yAt(1.4)],
        ],
        '#e6dfd2'
      );
    }

    const L = list();
    const WALL = [
      ['#a84a38', '#7c3328'],
      ['#d9b48a', '#b08a64'],
      ['#8f3f35', '#692c27'],
      ['#5f7f8c', '#456270'],
      ['#c97b4f', '#9b5a39'],
      ['#e5d8c0', '#bfae93'],
    ];
    const AWN = ['#c23b3b', '#2f7d6b', '#e0a030', '#34619c'];

    const block = (d, s0, s1, o, w, h, ci, shop) =>
      L.push([
        s1,
        () => {
          const P = (s, xo, z) => [centerX + d * (half * xo * s), yAt(s) - z * H * s];
          const [f, sd] = WALL[ci];
          const Q = (a, e, z0, z1) => [P(a, o, z0), P(e, o, z0), P(e, o, z1), P(a, o, z1)];
          const sm = t => 1 / (1 / s0 + (1 / s1 - 1 / s0) * t);

          // front faces you, side faces the street
          poly([P(s1, o, 0), P(s1, o + w, 0), P(s1, o + w, h), P(s1, o, h)], d < 0 ? f : sd);
          poly(Q(s0, s1, 0, h), d < 0 ? sd : f);

          const n = Math.max(2, Math.round(h * 7));
          const z0 = shop ? 0.17 : 0.03;
          const fh = (h - z0 - 0.03) / n;

          for (let i = 0; i < n; i++) {
            const a = z0 + fh * (i + 0.22);
            const e = z0 + fh * (i + 0.8);
            for (let k = 0; k < 4; k++) {
              const lit = rnd() < 0.25;

              poly(
                Q(sm((k + 0.22) / 4), sm((k + 0.78) / 4), a, e),
                lit ? '#ffe3a0' : d < 0 ? '#33475a' : '#4d6b80'
              );
              const x0 = o + (w * (k + 0.24)) / 4;
              const x1 = o + (w * (k + 0.76)) / 4;

              poly(
                [P(s1, x0, a), P(s1, x1, a), P(s1, x1, e), P(s1, x0, e)],
                lit ? '#ffe3a0' : d < 0 ? '#4d6b80' : '#33475a'
              );
            }
          }

          poly(Q(s0, s1, h - 0.018, h + 0.012), '#efe4cf');
          poly(
            [
              P(s1, o, h - 0.018),
              P(s1, o + w, h - 0.018),
              P(s1, o + w, h + 0.012),
              P(s1, o, h + 0.012),
            ],
            '#d8cbb2'
          );

          if (shop) {
            const c = AWN[(rnd() * 4) | 0];
            poly(Q(sm(0.08), sm(0.92), 0.012, 0.1), '#26333f');
            poly(Q(sm(0.42), sm(0.58), 0, 0.1), '#5a3a2a');

            for (let k = 0; k < 8; k++) {
              const a = sm(0.04 + k * 0.115);
              const e = sm(0.04 + (k + 1) * 0.115);
              poly(
                [P(a, o, 0.145), P(e, o, 0.145), P(e, o - 0.13, 0.098), P(a, o - 0.13, 0.098)],
                k % 2 ? '#fff6e4' : c
              );
            }
          }
        },
      ]);

    const Z = [0.07, 0.095, 0.13, 0.18, 0.25, 0.36, 0.52, 0.78, 1.3];

    for (let i = 0; i < Z.length - 1; i++) {
      for (const d of [-1, 1]) {
        const s0 = Z[i];
        const s1 = s0 + (Z[i + 1] - s0) * 0.93;
        block(d, s0 * 0.97, s1 * 0.98, 2.95, 1.6, mix(0.75, 1.25), (rnd() * 6) | 0, false);
        block(
          d,
          s0,
          s1,
          1.62,
          1.25,
          mix(0.34, 0.66) * (i > 5 ? 0.8 : 1),
          (i * 2 + (d > 0 ? 1 : 0) + ((rnd() * 2) | 0)) % 6,
          true
        );
      }
    }

    const st = (d, s) => {
      const x = centerX + d * half * 1.25 * s;
      const y = yAt(s);
      return [x, y, H * s];
    };

    for (const s of [0.085, 0.13, 0.2, 0.32, 0.54]) {
      for (const d of [-1, 1]) {
        L.push([
          10 + s,
          () => {
            const [x, y, k] = st(d, s);
            const h = k * 0.42;
            const w = Math.max(1, k * 0.012);

            line(
              [
                [x, y],
                [x, y - h],
              ],
              '#22333a',
              w
            );
            ctx.lineWidth = w * 0.8;
            ctx.strokeStyle = '#22333a';
            ctx.beginPath();
            ctx.moveTo(x, y - h * 0.97);
            ctx.quadraticCurveTo(x - d * h * 0.05, y - h * 1.08, x - d * h * 0.2, y - h * 1.03);
            ctx.stroke();
            ctx.fillStyle = '#ffe9b0';
            ctx.beginPath();
            ctx.ellipse(x - d * h * 0.21, y - h * 1.0, h * 0.055, h * 0.035, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = '#22333a';
            ctx.fillRect(x - w * 1.5, y - h * 0.05, w * 3, h * 0.055);
          },
        ]);
      }
    }

    for (const s of [0.105, 0.16, 0.25, 0.41]) {
      for (const d of [-1, 1]) {
        L.push([
          10 + s,
          () => {
            const [x, y, k] = st(d, s);
            const h = k * 0.3;

            ctx.fillStyle = '#3a3a3a40';
            ctx.beginPath();
            ctx.ellipse(x + h * 0.15, y, h * 0.4, h * 0.06, 0, 0, 7);
            ctx.fill();
            ctx.fillStyle = '#5b5048';
            ctx.beginPath();
            ctx.ellipse(x, y, h * 0.16, h * 0.04, 0, 0, 7);
            ctx.fill();
            line(
              [
                [x, y],
                [x, y - h * 0.55],
              ],
              '#4f3a2c',
              h * 0.05
            );

            for (const [c, o, r] of [
              ['#3f6b3a', 0.03, 1],
              ['#5f9148', 0, 0.9],
              ['#93b95f', -0.05, 0.5],
            ]) {
              ctx.fillStyle = c;
              for (let q = 0; q < 9; q++) {
                const a = q * 0.7;
                const e = q % 3 ? 0.17 : 0.05;

                ctx.beginPath();
                ctx.arc(
                  x + (Math.cos(a) * e + o) * h,
                  y - h * 0.76 + (Math.sin(a) * e + o) * h,
                  h * 0.13 * r,
                  0,
                  7
                );
                ctx.fill();
              }
            }
          },
        ]);
      }
    }

    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
  } else if (theme.kind === 'moon') {
    // ----- On the moon -----
    ctx.fillStyle = grad(0, horizon, ['#05060f', '#0d1130', '#1b2150']);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, H);

    for (let i = 0; i < 350; i++) {
      const r = i % 9 ? mix(0.4, 1.1) : mix(1.3, 2);

      ctx.fillStyle = ['#ffffff', '#cfe0ff', '#ffe6c4'][i % 3] + (i % 9 ? 'a0' : '');
      ctx.beginPath();
      ctx.arc(leftEdge + rnd() * (rightEdge - leftEdge), rnd() * horizon, r, 0, 7);
      ctx.fill();
    }

    // Earth
    const ex = W * 0.68;
    const ey = horizon - H * 0.17;
    const R = (H * 0.115 * screenScale) / u;
    const q = ctx.createRadialGradient(ex - R * 0.35, ey - R * 0.35, R * 0.1, ex, ey, R * 1.02);

    q.addColorStop(0, '#8fd6ff');
    q.addColorStop(0.45, '#2f7fd0');
    q.addColorStop(1, '#123a86');
    ctx.fillStyle = '#6fb8ff26';
    ctx.beginPath();
    ctx.arc(ex, ey, R * 1.13, 0, 7);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, R, 0, 7);
    ctx.clip();
    ctx.fillStyle = q;
    ctx.fillRect(ex - R, ey - R, R * 2, R * 2);

    const land = (p, c) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      p.forEach((v, i) => {
        const n = p[(i + 1) % p.length];
        const mx = ex + ((v[0] + n[0]) / 2) * R;
        const my = ey + ((v[1] + n[1]) / 2) * R;
        if (i) {
          ctx.quadraticCurveTo(ex + v[0] * R, ey + v[1] * R, mx, my);
        } else {
          ctx.moveTo(mx, my);
        }
      });
      ctx.closePath();
      ctx.fill();
    };

    land(
      [
        [-0.9, -0.5],
        [-0.5, -0.85],
        [0, -0.75],
        [0.05, -0.45],
        [-0.2, -0.3],
        [-0.25, -0.02],
        [-0.45, 0.02],
        [-0.6, -0.3],
      ],
      '#5fae6a'
    );
    land(
      [
        [-0.3, 0.08],
        [0.05, 0.15],
        [0.15, 0.4],
        [-0.05, 0.7],
        [-0.15, 0.95],
        [-0.25, 0.6],
        [-0.4, 0.3],
      ],
      '#6db56a'
    );
    land(
      [
        [0.55, -0.6],
        [0.95, -0.5],
        [1, 0.3],
        [0.7, 0.45],
        [0.5, 0],
        [0.6, -0.3],
      ],
      '#c9b26a'
    );

    ctx.lineCap = 'round';

    for (const [x, y, w] of [
      [-0.6, -0.12, 0.5],
      [-0.1, -0.55, 0.6],
      [0.05, 0.02, 0.55],
      [-0.7, 0.42, 0.4],
      [0.2, 0.62, 0.5],
    ]) {
      ctx.strokeStyle = '#ffffffc8';
      ctx.lineWidth = R * 0.085;
      ctx.beginPath();
      ctx.moveTo(ex + x * R, ey + y * R);
      ctx.quadraticCurveTo(
        ex + (x + w / 2) * R,
        ey + (y - 0.14) * R,
        ex + (x + w) * R,
        ey + (y + 0.03) * R
      );
      ctx.stroke();
    }

    ctx.fillStyle = '#04071cb8';
    ctx.beginPath();
    ctx.arc(ex, ey, R * 1.05, -1.05, 2.1);
    ctx.quadraticCurveTo(ex + R * 0.42, ey + R * 0.1, ex + R * 0.5, ey - R * 0.9);
    ctx.fill();
    ctx.restore();

    // hills and ground
    [
      ['#5b6088', 0.05, 0.013, 1],
      ['#777ca3', 0.03, 0.021, 4],
    ].forEach(([c, h, f, k]) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(leftEdge, horizon + 9);

      for (let x = leftEdge + 0; x <= rightEdge + 6; x += 6) {
        ctx.lineTo(
          x,
          horizon -
            H *
              h *
              (0.45 +
                0.4 * Math.sin((x / W) * 1700 * f * 0.6 + k) +
                0.2 * Math.sin((x / W) * 1700 * f * 1.7 + k))
        );
      }

      ctx.lineTo(rightEdge + 6, horizon + 9);
      ctx.fill();
    });

    ctx.fillStyle = grad(horizon, H, ['#8b90b5', '#b9bdd6', '#7d82a6']);
    ctx.fillRect(leftEdge, horizon - 1, rightEdge - leftEdge, H);

    const cr = (x, s, w) => {
      const y = yAt(s);
      const h = w * 0.3;

      ctx.fillStyle = '#e6e8f6';
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#8186ac';
      ctx.beginPath();
      ctx.ellipse(x, y + h * 0.08, w * 0.86, h * 0.8, 0, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#4c5179';
      ctx.beginPath();
      ctx.ellipse(x - w * 0.16, y - h * 0.22, w * 0.86, h * 0.8, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    };

    // spaced out once, then carried in and out by the road
    const holes = [];

    for (let i = 0; i < 54; i++) {
      for (let t = 0; t < 12; t++) {
        const s = 0.05 + 1.2 * (i / 54) ** 1.7;
        const w = (6 + 95 * s) * u * mix(0.3, 1);
        const d = rnd() < 0.5 ? -1 : 1;
        const g = w * 1.05 + rnd() * 1020;
        const x = d * (458 * s + g);
        const y = yAt(s);

        if (
          holes.every(
            q => Math.hypot((x - q[0]) / (w + q[2]), (y - q[1]) / (0.3 * (w + q[2]))) > 1.2
          )
        ) {
          holes.push([x, y, w]);
          cr(centerX + d * (edge(s) * 1.1 + g), s, w);
          break;
        }
      }
    }

    for (let i = 0; i < 120; i++) {
      const s = 0.08 + 1.2 * rnd() ** 1.3;
      const w = (1 + 7 * s) * u * mix(0.4, 1);
      const d = rnd() < 0.5 ? -1 : 1;
      const x = centerX + d * (edge(s) * 1.09 + w + rnd() * W * 0.5);
      const y = yAt(s);

      ctx.fillStyle = '#4c5179';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.6, y + w * 0.35, w * 1.2, w * 0.35, 0, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#dfe2f2';
      ctx.beginPath();
      ctx.ellipse(x, y - w * 0.2, w, w * 0.75, 0, 0, 7);
      ctx.fill();
    }

    // lander on the left
    {
      const k = screenScale * 1.05;
      const x = W * 0.3;
      const y = horizon + H * 0.045;
      const p = (q, c, o) =>
        poly(
          q.map(v => [x + v[0] * k, y + v[1] * k]),
          c,
          o,
          1.2
        );

      ctx.fillStyle = '#4c517990';
      ctx.beginPath();
      ctx.ellipse(x + 22 * k, y + 2 * k, 58 * k, 7 * k, 0, 0, 7);
      ctx.fill();

      for (const d of [-1, 1]) {
        line(
          [
            [x + d * 18 * k, y - 26 * k],
            [x + d * 40 * k, y],
          ],
          '#d9dcec',
          3 * k
        );
        line(
          [
            [x + d * 10 * k, y - 14 * k],
            [x + d * 36 * k, y - 5 * k],
          ],
          '#d9dcec',
          2 * k
        );
        line(
          [
            [x + d * 33 * k, y],
            [x + d * 47 * k, y],
          ],
          '#d9dcec',
          4 * k
        );
      }

      p(
        [
          [-26, -34],
          [26, -34],
          [26, -14],
          [-26, -14],
        ],
        '#e0a63c'
      );

      const front = () => {
        line(
          [
            [x - 3 * k, y - 20 * k],
            [x - 5 * k, y + 9 * k],
          ],
          '#f4f6ff',
          3.4 * k
        );
        line(
          [
            [x - 14 * k, y - 15 * k],
            [x - 5 * k, y + 3 * k],
            [x + 7 * k, y - 15 * k],
          ],
          '#c3c8de',
          1.8 * k
        );
        ctx.fillStyle = '#4c517980';
        ctx.beginPath();
        ctx.ellipse(x + 3 * k, y + 11 * k, 13 * k, 3 * k, 0, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#f4f6ff';
        ctx.beginPath();
        ctx.ellipse(x - 5 * k, y + 9.5 * k, 8 * k, 2.6 * k, 0, 0, 7);
        ctx.fill();
      };

      p(
        [
          [6, -34],
          [26, -34],
          [26, -14],
          [6, -14],
        ],
        '#a96f2c'
      );
      p(
        [
          [-20, -35],
          [-24, -52],
          [-12, -68],
          [12, -68],
          [24, -52],
          [20, -35],
        ],
        '#e8ebf7'
      );
      p(
        [
          [4, -35],
          [8, -68],
          [12, -68],
          [24, -52],
          [20, -35],
        ],
        '#9ea3c2'
      );
      p(
        [
          [-14, -52],
          [-4, -52],
          [-7, -60],
        ],
        '#1b2150'
      );
      line(
        [
          [x + 4 * k, y - 68 * k],
          [x + 10 * k, y - 84 * k],
        ],
        '#e8ebf7',
        1.6 * k
      );
      front();
    }
  } else {
    // ----- Cyberscape -----
    ctx.fillStyle = grad(0, H, [theme.bg[0], theme.bg[1], theme.bg[0]]);
    ctx.fillRect(leftEdge, 0, rightEdge - leftEdge, H);
    ctx.lineJoin = 'round';

    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = theme.line + (i % 5 ? '44' : 'aa');
      const r = i % 5 ? 1 : 1.6;
      ctx.fillRect(leftEdge + rnd() * (rightEdge - leftEdge), rnd() * horizon * 0.8, r, r);
    }

    {
      // skyline, then blocks lining the street
      for (const e of [-1, 1]) {
        for (let t = 0, n = 0; t < centerX + 20; n++) {
          pin(610 + e, n);
          const w = mix(22, 58) * u;
          const x = e > 0 ? centerX + t : centerX - t - w;
          const h =
            H * mix(0.05, 0.22) * (1 - 0.45 * Math.exp(-(((x - centerX) / (W * 0.09)) ** 2)));

          poly(
            [
              [x, horizon],
              [x, horizon - h],
              [x + w, horizon - h],
              [x + w, horizon],
            ],
            theme.bg[1],
            theme.far,
            1
          );

          for (let v = horizon - h + 7; v < horizon; v += 8) {
            line(
              [
                [x, v],
                [x + w, v],
              ],
              theme.far + '90',
              0.7
            );
          }

          if (rnd() < 0.3) {
            line(
              [
                [x + w / 2, horizon - h],
                [x + w / 2, horizon - h - mix(8, 26) * u],
              ],
              theme.dim,
              1.2
            );
          }

          t += w * mix(0.8, 1.3);
        }
      }

      pin(710, 0);

      const box = (d, s0, s1, o, w, h, c) => {
        const P = (s, xo, z) => [centerX + d * (half * xo * s), yAt(s) - z * H * s];
        const a = P(s0, o, 0);
        const e = P(s1, o, 0);
        const A = P(s0, o, h);
        const E = P(s1, o, h);
        const B = P(s1, o + w, 0);
        const F = P(s1, o + w, h);
        const G = P(s0, o + w, h);

        poly([A, G, F, E], theme.bg[0], c, 1.2);
        poly([a, e, E, A], theme.bg[1], c, 1.4);
        poly([e, B, F, E], theme.bg[0], c, 1.4);
        const nv = Math.max(3, Math.round(h * 11));

        for (let i = 1; i < nv; i++) {
          const z = (h * i) / nv;
          line([P(s0, o, z), P(s1, o, z)], c + '66', 0.8);
          line([P(s1, o, z), P(s1, o + w, z)], c + '66', 0.8);
        }

        for (let i = 1; i < 4; i++) {
          const s = 1 / (1 / s0 + ((1 / s1 - 1 / s0) * i) / 4);
          line([P(s, o, 0), P(s, o, h)], c + '66', 0.8);
          line([P(s1, o + (w * i) / 4, 0), P(s1, o + (w * i) / 4, h)], c + '66', 0.8);
        }

        for (let i = 0; i < nv * 2; i++) {
          if (rnd() < 0.4) {
            const p = (rnd() * 4) | 0;
            const q = (rnd() * (nv - 1)) | 0;
            const z0 = (h * (q + 0.2)) / nv;
            const z1 = (h * (q + 0.8)) / nv;
            const x0 = o + (w * (p + 0.2)) / 4;
            const x1 = o + (w * (p + 0.8)) / 4;

            poly(
              [P(s1, x0, z0), P(s1, x1, z0), P(s1, x1, z1), P(s1, x0, z1)],
              (rnd() < 0.3 ? theme.hit : theme.lit) + 'b0'
            );
          }
        }
      };

      const Z = [0.07, 0.1, 0.14, 0.2, 0.28, 0.4, 0.58, 0.84, 1.3];

      for (let i = 0; i < Z.length - 1; i++) {
        for (const d of [-1, 1]) {
          const s0 = Z[i];
          const s1 = Z[i] + (Z[i + 1] - Z[i]) * 0.72;
          box(d, s0, s1, 2.7, 1.2, mix(0.7, 1.5), theme.dim);
          box(
            d,
            s0,
            s1,
            1.42,
            0.95,
            mix(0.28, 0.8) * (i > 5 ? 0.55 : 1),
            i > 3 ? theme.line : theme.dim
          );
        }
      }
    }
  }
}
