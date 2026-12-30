"use strict";
// Characters, props and pictures for Dokira's screen. All drawn here, so they are original and stay sharp.
// Coordinates are the real screen's 240 x 240. x, y = middle of the character, feet near y + 56.
const AVATARS = (() => {
  const TAU = Math.PI * 2, LIST = [["mochi", "Mochi"], ["capy", "Capy"], ["boo", "Boo"], ["quack", "Quack"], ["ribbit", "Ribbit"], ["boba", "Boba"], ["bolt", "Bolt"], ["rawr", "Rawr"]];
  let c, t, st;
  const ell = (x, y, a, b, f, r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r || 0, 0, TAU); c.fill(); };
  const path = (f, d, x, y, s) => { c.save(); c.translate(x, y); if (s) c.scale(s, 1); c.fillStyle = f; c.fill(new Path2D(d)); c.restore(); };
  const line = (d, x, y, col, w, s) => { c.save(); c.translate(x, y); if (s) c.scale(s, 1); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(d)); c.restore(); };
  const box = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); };
  // one pair of eyes for everybody, so every mood works on every character
  function eyes(x, y, g, r, ink, ball) {
    for (const s of [-1, 1]) {
      const a = x + s * g + st.lx * 3, b = y + st.ly * 2.5;
      if (st.face === "dizzy") { if (!ball) ell(a, b, r * 1.25, r * 1.25, "#fff"); let d = ""; for (let i = 0; i <= 30; i++) { const k = i / 30, q = t * 7 * s + k * 12; d += (i ? "L" : "M") + (Math.cos(q) * r * k).toFixed(1) + " " + (Math.sin(q) * r * k).toFixed(1); } if (ball) ell(a, b, r * 1.5, r * 1.5, ball); line(d, a, b, "#2b2024", 1.9); }
      else if (st.face === "heart") path("#ff4d78", "M0 10C-13 1-12-9-6-9-3-9-1-7 0-5 1-7 3-9 6-9 12-9 13 1 0 10z", a, b, 1);
      else if (st.open < .2) line(`M${-r} 0Q0 ${r * .9} ${r} 0`, a, b, ink, 2.8);
      else { c.save(); c.translate(a, b); c.scale(1, st.open); if (ball) ell(0, 0, r * 1.5, r * 1.5, ball); ell(st.lx * 1.5, st.ly * 1.5, r, r * 1.1, ink); ell(-r * .32 + st.lx, -r * .38, r * .34, r * .36, "#fff"); c.restore(); }
      if (st.face === "angry") line(`M${-s * (r + 3)} ${-r - 2}L${s * (r - 3)} ${-r * 1 + 2 - 0}`.replace("M", "M"), a, b - 4, "#5a1713", 3.4);
    }
  }
  const blush = (x, y, g) => { for (const s of [-1, 1]) ell(x + s * g, y, 7, 4.2, st.face === "angry" ? "rgba(230,40,30,.6)" : "rgba(255,95,120,.45)"); };
  const smile = (x, y, col, w) => { const m = st.mouth, k = w || 6; if (st.face === "angry") line(`M${-k} 3Q0 ${-4} ${k} 3`, x, y, col, 2.6); else if (st.face === "dizzy") line("M-8 0L-4-3 0 0 4-3 8 0", x, y, col, 2.4); else if (m > 1) ell(x, y + 2, k * .7, 2 + m * .8, col); else line(`M${-k} 0Q0 ${k * .9} ${k} 0`, x, y, col, 2.6); };
  const feet = (x, y, g, f) => { for (const s of [-1, 1]) ell(x + s * g, y, 12, 7, f); };
  const wave = () => st.arms * Math.sin(t * 9) * .5;

  const DRAW = {
    mochi(x, y) { // ginger cat
      line(`M0 0Q${26 + Math.sin(t * 2.2) * 6}-6 ${20 + Math.sin(t * 2.2) * 9}-40`, x + 34, y + 44, "#e08b45", 11);
      ell(x, y + 34, 36, 24, "#f2a65e"); ell(x, y + 38, 21, 17, "#ffe9cf"); feet(x, y + 54, 16, "#ffe9cf");
      for (const s of [-1, 1]) { path("#f2a65e", "M0 0L6-30 32-10z", x - s * 46, y - 26, s); path("#ff9d9a", "M6-4L10-22 24-9z", x - s * 46, y - 26, s); }
      ell(x, y - 8, 51, 41, "#f2a65e"); ell(x, y + 10, 25, 17, "#ffe9cf");
      for (const i of [-1, 0, 1]) line("M0 0V11", x + i * 10, y - 46 + Math.abs(i) * 2, "#cf7631", 4.4);
      for (const s of [-1, 1]) for (const k of [0, 1]) line(`M0 0L17 ${k * 6 - 3}`, x + s * 32, y + 8 + k * 6, "#fff3e4", 1.6, s);
      eyes(x, y - 8, 21, 8, "#2b2024"); blush(x, y + 7, 35); path("#d9546a", "M-4 0H4L0 5z", x, y + 3, 1); smile(x, y + 11, "#7a3b22", 5); return [x, y - 8, 21, 8, y - 48];
    },
    capy(x, y) { // capybara with an orange on its head
      ell(x, y + 32, 44, 27, "#a8764a"); feet(x, y + 55, 19, "#7d5433"); for (const s of [-1, 1]) { ell(x + s * 38, y - 34, 10, 10, "#8a5e3b"); ell(x + s * 38, y - 33, 5, 5, "#5d3d26"); }
      box(x - 48, y - 42, 96, 68, 30, "#b98554"); box(x - 27, y - 8, 54, 36, 17, "#9a6b42"); for (const s of [-1, 1]) ell(x + s * 8, y + 1, 3.4, 4.6, "#4b2f1d", s * .3);
      const keep = st.open; if (!st.face && st.open > .55) st.open = .55; eyes(x, y - 16, 31, 8, "#241610"); st.open = keep; smile(x, y + 14, "#4b2f1d", 7);
      if (!st.prop || st.prop === "shades" || st.prop === "glasses") { ell(x + Math.sin(t * 1.6) * 1.5, y - 53, 14, 13, "#ff9a2e"); ell(x - 4, y - 58, 4, 3, "#ffc470"); path("#4fae5d", "M0 0C5-10 14-9 17-6 13 1 6 3 0 0z", x + 1, y - 64, 1); } return [x, y - 16, 31, 8, y - 42];
    },
    boo(x, y) { // little ghost
      const w = Math.sin(t * 3) * 4, d = `M-42 8C-44-34-24-56 0-56S44-34 42 8L44 44C36 ${54 + w} 28 ${54 + w} 22 44 14 ${54 - w} 6 ${54 - w} 0 44-8 ${54 + w}-14 ${54 + w}-22 44-30 ${54 - w}-38 ${54 - w}-44 44z`; y += Math.sin(t * 1.7) * 3;
      path("#f3f4ff", d, x, y, 1); path("#cfd3f5", "M42 8L44 44C40 50 34 52 30 50 36 30 34-10 22-46 36-36 43-14 42 8z", x, y, 1); for (const s of [-1, 1]) ell(x + s * 45, y + 6 - wave() * 18 * s, 10, 7, "#f3f4ff", s * -.5);
      eyes(x, y - 12, 16, 8, "#2a2a4a"); blush(x, y + 3, 28); smile(x, y + 8, "#2a2a4a", 6); return [x, y - 12, 16, 8, y - 54];
    },
    quack(x, y) { // duck
      feet(x, y + 54, 17, "#ff8f2b"); ell(x, y + 26, 45, 30, "#ffd94a"); ell(x, y + 34, 27, 19, "#fff0a8"); for (const s of [-1, 1]) ell(x + s * 42, y + 24, 11, 19, "#f2bd2c", s * (-.35 - st.up * .9) + wave() * s);
      line("M0 0Q-4-12 4-16M2 0Q6-10 14-11", x - 2, y - 50, "#ffd94a", 5); ell(x, y - 14, 41, 37, "#ffd94a"); eyes(x, y - 20, 19, 7.5, "#2b2024"); blush(x, y - 5, 30);
      const o = st.face ? 2 : 1 + st.mouth * .8; ell(x, y - 1 + o, 15, 6 + o * .5, "#d9651a"); ell(x, y - 4, 18, 7, "#ff9a35"); if (st.face === "angry") line("M-9 0H9", x, y - 3, "#a8430c", 2); return [x, y - 20, 19, 7.5, y - 50];
    },
    ribbit(x, y) { // frog
      ell(x, y + 32, 42, 25, "#57b365"); ell(x, y + 38, 25, 17, "#d8f2b8"); for (const s of [-1, 1]) { ell(x + s * 36, y + 48, 17, 11, "#4a9f58", s * .3); ell(x + s * 26, y - 36, 18, 18, "#62c271"); } ell(x, y - 6, 54, 34, "#62c271"); ell(x, y + 10, 34, 13, "#7fd38b");
      eyes(x, y - 37, 26, 7.5, "#1c2b20", "#fff"); blush(x, y, 41); smile(x, y + 4, "#1f5c31", 17); return [x, y - 37, 26, 9, y - 54];
    },
    boba(x, y) { // bubble tea
      line("M0 0L10-46", x + 8, y - 34, "#ff7fa5", 9); path("#fff6ea", "M-40-40H40L30 50Q29 57 22 57H-22Q-29 57-30 50z", x, y, 1); path("#dba36f", "M-37-22H37L29 48Q28 54 21 54H-21Q-28 54-29 48z", x, y, 1); path("#efc79c", "M-37-22H37L35-4Q0 6-35-4z", x, y, 1);
      for (let i = 0; i < 11; i++) { const k = i % 6, r = i > 5; ell(x - 21 + k * 8.6 + (r ? 4 : 0), y + (r ? 38 : 47) - Math.abs(Math.sin(t * 2 + i)) * (st.bob ? 4 : 1), 4.4, 4.4, "#3b2018"); } box(x - 45, y - 47, 90, 10, 5, "#ff9dbb");
      eyes(x, y + 2, 16, 7, "#3b2018"); blush(x, y + 13, 26); smile(x, y + 14, "#3b2018", 5); return [x, y + 2, 16, 7, y - 46];
    },
    bolt(x, y) { // robot
      line("M0 0V-14", x, y - 46, "#8fa5b8", 4); ell(x, y - 63, 6, 6, Math.sin(t * 4) > 0 ? "#ffd84d" : "#c98f1c"); box(x - 27, y + 18, 54, 36, 11, "#8fa5b8"); box(x - 14, y + 27, 28, 15, 5, "#34495c"); ell(x + Math.sin(t * 3) * 7, y + 34.5, 3.5, 3.5, "#7dffb0"); feet(x, y + 55, 15, "#5b7186");
      for (const s of [-1, 1]) { c.save(); c.translate(x + s * 30, y + 25); c.rotate(-s * (.3 + st.up + wave())); box(-6, 0, 12, 25, 6, "#5b7186"); c.restore(); box(x + s * 47 - 5, y - 22, 10, 24, 4, "#5b7186"); } box(x - 46, y - 46, 92, 66, 20, "#c3d2de"); box(x - 37, y - 37, 74, 47, 14, "#14222e");
      eyes(x, y - 17, 17, 7.5, "#6ff2ff"); smile(x, y - 1, "#6ff2ff", 6); return [x, y - 17, 17, 7.5, y - 46];
    },
    rawr(x, y) { // little dinosaur
      path("#ef7a5c", "M0 0C22 4 34-4 40-20 44 6 28 28-4 24z", x + 26, y + 26, 1); for (let i = 0; i < 4; i++) path("#ffd166", "M-9 4L0-13 9 4z", x + 24 + i * 9 - (i > 1 ? 2 : 0), y - 42 + i * 17, 1); ell(x, y + 28, 36, 28, "#ff927a"); ell(x - 2, y + 33, 21, 21, "#ffe0c2"); feet(x, y + 54, 17, "#ef7a5c");
      box(x - 45, y - 50, 90, 62, 28, "#ff927a"); ell(x, y - 2, 32, 14, "#ffab95"); for (const s of [-1, 1]) { ell(x + s * 7, y - 9, 2.2, 2.8, "#b04a35"); ell(x + s * 27, y + 21, 6, 10, "#ef7a5c", s * (.7 + st.up) + wave()); }
      eyes(x, y - 24, 23, 8, "#2b2024"); blush(x, y - 7, 37); smile(x, y + 1, "#8c2f22", 8); for (const s of [-1, 1]) if (st.mouth <= 1 && !st.face) path("#fff", "M-2.5 0H2.5L0 5z", x + s * 6, y + 2.5, 1); return [x, y - 24, 23, 8, y - 50];
    }
  };
  // things a status puts on
  const PROP = {
    shades(x, y, g, r) { const w = g + r + 7; box(x - w, y - 9, w * 2, 5, 2, "#0b0b0e"); for (const s of [-1, 1]) { box(x + s * g - r - 6.5, y - 10.5, r * 2 + 13, r * 1.7 + 10, 7.5, "#59616e"); box(x + s * g - r - 5, y - 9, r * 2 + 10, r * 1.7 + 7, 6, "#15161b"); line("M-4 6L3-2", x + s * g, y - 1, "#7d8796", 2.4); } },
    glasses(x, y, g, r) { for (const s of [-1, 1]) { c.strokeStyle = "#f7f3ea"; c.lineWidth = 3; c.beginPath(); c.arc(x + s * g, y, r + 5.5, 0, TAU); c.stroke(); } line(`M${-(g - r - 5.5)} 0Q0-5 ${g - r - 5.5} 0`, x, y, "#f7f3ea", 3); },
    phones(x, y, g, r, top) { const w = Math.max(43, g + 20); c.strokeStyle = "#ff5c5c"; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y + 2, w, y + 2 - top + 7, 0, Math.PI, TAU); c.stroke(); for (const s of [-1, 1]) box(x + s * w - 7, y - 8, 14, 26, 6, "#d93b3b"); },
    gamer(x, y, g, r, top) { PROP.phones(x, y, g, r, top); const w = Math.max(43, g + 20); line(`M0 0Q4 22 ${w - 20} 22`, x - w, y + 14, "#d93b3b", 3.4); ell(x - 18, y + 36, 5, 4, "#2b2024"); },
    mask(x, y, g, r) { const w = g + r + 9; box(x - w, y - r - 4, w * 2, r * 2 + 8, 11, "#6a5acd"); for (const s of [-1, 1]) line("M-7 0Q0 6 7 0", x + s * g, y, "#fff", 2.6); },
    party(x, y, g, r, top) { path("#ff5fa2", "M-18 6L0-32 18 6Q0 12-18 6z", x, top, 1); line("M-12-6L10-1M-6-18L6-14", x, top, "#ffe066", 3.4); ell(x, top - 33, 6, 6, "#ffe066"); },
    coffee(x, y) { const a = x + 34, b = y + 38; box(a - 11, b - 11, 24, 23, 5, "#fff"); c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(a + 14, b, 6, -1.4, 1.4); c.stroke(); box(a - 8, b - 8, 18, 4, 2, "#6b3f24"); for (const i of [0, 1]) line(`M0 0Q${4 * Math.sin(t * 3 + i)}-6 0-12`, a - 3 + i * 8, b - 15, "#d8d8d8", 2); }
  };
  function draw(ctx, name, time, state, x, y) { c = ctx; t = time; st = Object.assign({}, state); const a = DRAW[name](x, y); prop(ctx, st.prop, time, a); }
  function prop(ctx, p, time, a) { c = ctx; t = time; if (PROP[p]) PROP[p](...a); }

  // ---------- GIF reader: works in every browser, gives plain frames ----------
  function gif(buf, max) {
    const b = new Uint8Array(buf); if (String.fromCharCode(b[0], b[1], b[2]) !== "GIF") throw new Error("not a GIF");
    const W = b[6] | b[7] << 8, H = b[8] | b[9] << 8; let p = 13, gct = null, gce = {}; const pal = n => { const q = b.subarray(p, p + n * 3); p += n * 3; return q; }; if (b[10] & 128) gct = pal(2 << (b[10] & 7));
    if (!W || !H || W * H > 4e6) throw new Error("too large"); const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }), frames = [];
    const skip = () => { while (b[p]) p += b[p] + 1; p++; };
    while (p < b.length && b[p] !== 0x3B && frames.length < max) {
      const k = b[p++]; if (k === 0x21) { const l = b[p++]; if (l === 0xF9) { gce = { trans: b[p + 1] & 1 ? b[p + 4] : -1, disp: b[p + 1] >> 2 & 7, delay: (b[p + 2] | b[p + 3] << 8) / 100 }; } skip(); continue; } if (k !== 0x2C) break;
      const x = b[p] | b[p + 1] << 8, y = b[p + 2] | b[p + 3] << 8, w = b[p + 4] | b[p + 5] << 8, h = b[p + 6] | b[p + 7] << 8, f = b[p + 8]; p += 9; const ct = f & 128 ? pal(2 << (f & 7)) : gct, min = b[p++]; if (!ct || w * h > 4e6) throw new Error("damaged");
      const data = []; while (b[p]) { data.push(b.subarray(p + 1, p + 1 + b[p])); p += b[p] + 1; } p++; const px = lzw(data, min, w * h), was = gce.disp === 3 ? g.getImageData(0, 0, W, H) : null, im = g.getImageData(x, y, w, h), d = im.data;
      const rows = []; if (f & 64) for (const [s, e] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let r = s; r < h; r += e) rows.push(r);
      for (let r = 0; r < h; r++) { const o = (f & 64 ? rows[r] : r) * w; for (let i = 0; i < w; i++) { const v = px[r * w + i]; if (v === gce.trans) continue; const q = (o + i) * 4; d[q] = ct[v * 3]; d[q + 1] = ct[v * 3 + 1]; d[q + 2] = ct[v * 3 + 2]; d[q + 3] = 255; } } g.putImageData(im, x, y);
      frames.push({ im: fit(cv, W, H), wait: gce.delay > .015 ? gce.delay : .1 }); if (gce.disp === 2) g.clearRect(x, y, w, h); else if (was) g.putImageData(was, 0, 0); gce = {};
    }
    if (!frames.length) throw new Error("empty"); return film(frames);
  }
  function lzw(chunks, min, n) {
    const out = new Uint8Array(n), pre = new Int16Array(4097), suf = new Uint8Array(4097), stack = new Uint8Array(4098), clear = 1 << min, end = clear + 1; let size = min + 1, next = end + 1, old = -1, first = 0, bits = 0, acc = 0, o = 0; for (let i = 0; i < clear; i++) suf[i] = i;
    for (const ch of chunks) for (let i = 0; i < ch.length; i++) { acc |= ch[i] << bits; bits += 8;
      while (bits >= size) { let code = acc & (1 << size) - 1; acc >>= size; bits -= size; if (code === clear) { size = min + 1; next = end + 1; old = -1; continue; } if (code === end) return out; if (old < 0) { if (code >= clear) return out; first = suf[code]; if (o < n) out[o++] = first; old = code; continue; }
        const inn = code; let s = 0; if (code > next) return out; if (code === next) { stack[s++] = first; code = old; } while (code > end) { stack[s++] = suf[code]; code = pre[code]; } first = suf[code]; stack[s++] = first; while (s && o < n) out[o++] = stack[--s]; if (next < 4096) { pre[next] = old; suf[next++] = first; if (next === 1 << size && size < 12) size++; } old = inn; if (o >= n) return out; } }
    return out;
  }
  function fit(src, w, h) { const o = document.createElement("canvas"); o.width = o.height = 240; const k = 240 / Math.min(w, h); o.getContext("2d").drawImage(src, (240 - w * k) / 2, (240 - h * k) / 2, w * k, h * k); return o; } // fills the round screen
  const film = f => ({ frames: f, total: f.reduce((a, q) => a + q.wait, 0), at(t) { let k = t % this.total; for (const q of f) { if (k < q.wait) return q.im; k -= q.wait; } return f[0].im; } });
  async function picture(blob) { const u = URL.createObjectURL(blob); try { const i = new Image(); i.src = u; await i.decode(); return film([{ im: fit(i, i.naturalWidth, i.naturalHeight), wait: 1 }]); } finally { URL.revokeObjectURL(u); } }
  return { LIST, draw, prop, gif, picture };
})();
