"use strict";
// Dokira's face. 240 x 240 like the real GC9A01, drawn at double size so it stays sharp in 3D.
// FACE.mode / FACE.react() / FACE.look are driven by app.js.
const FACE = (() => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 480;
  const c = cv.getContext("2d"), TAU = Math.PI * 2;
  const MODES = ["Normal", "Music", "Love", "Motivation", "Clock"], BEAT = 60 / 112;
  const F = { cv, MODES, mode: 0, style: "fluff", on: true, asleep: false, look: [0, 0], react, kind: "", until: 0, t0: 0, card: null, gif: null, status: null, pics: {} };
  let lx = 0, ly = 0, open = 1, blinkAt = 2, glance = [0, 0], glanceAt = 3, now = 0;
  function react(kind, secs) { if (F.kind !== kind) F.t0 = now; F.kind = kind; F.until = now + secs; if (kind !== "sleep") F.asleep = false; }
  const ell = (x, y, rx, ry, col, rot) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); c.fill(); };
  const line = (pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const arc = (x, y, r, a, b, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
  const text = (s, x, y, px, col, w, al) => { c.font = (w || 400) + " " + px + "px Jost,sans-serif"; c.textAlign = al || "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };
  function heart(x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.5, y - s * .2, x - s * .7, y - s * 1.1, x, y - s * .35); c.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.5, y - s * .2, x, y + s * .9); c.fill(); }
  function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const star = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
  function spiral(x, y, r, a, col, w) { const p = []; for (let i = 0; i <= 40; i++) { const k = i / 40; p.push([x + Math.cos(a + k * 13) * r * k, y + Math.sin(a + k * 13) * r * k]); } line(p, col, w); }
  function ticks(n, r0, len, col) { for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, l = len(i); c.strokeStyle = col(i); c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(120 + Math.cos(a) * r0, 120 + Math.sin(a) * r0); c.lineTo(120 + Math.cos(a) * (r0 - l), 120 + Math.sin(a) * (r0 - l)); c.stroke(); } }

  // the fluffy character. Fur is painted once, then posed each frame
  let fur = null;
  function makeFur() {
    fur = {}; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blob = (name, w, h, rx, ry, n, len) => {
      const k = document.createElement("canvas"); k.width = w * 2; k.height = h * 2; const g = k.getContext("2d"); g.scale(2, 2); g.translate(w / 2, h / 2); g.lineCap = "round";
      const gr = g.createRadialGradient(-rx * .25, -ry * .4, 2, 0, 0, Math.max(rx, ry) * 1.15); gr.addColorStop(0, "#fff8f4"); gr.addColorStop(.6, "#f9e0d7"); gr.addColorStop(1, "#e2b2a5");
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
      for (let i = 0; i < n; i++) {
        const q = 1 - Math.pow(i / n, 1.5), a = rnd() * TAU, r = Math.sqrt(q) * (0.94 + rnd() * .06), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r;
        const lit = Math.max(0, Math.min(1, .62 - .38 * (y / ry) - .22 * (x / rx) - .25 * r + rnd() * .3)), L = len * (.6 + rnd() * .7);
        g.strokeStyle = `rgb(${222 + 33 * lit | 0},${172 + 76 * lit | 0},${158 + 84 * lit | 0})`; g.lineWidth = .7 + rnd() * .8;
        const dx = Math.cos(a) * r, dy = Math.sin(a) * r + .45, m = Math.hypot(dx, dy) || 1; g.beginPath(); g.moveTo(x, y);
        g.quadraticCurveTo(x + dx / m * L * .5 + rnd() * 2 - 1, y + dy / m * L * .4, x + dx / m * L, y + dy / m * L); g.stroke();
      }
      fur[name] = [k, w, h];
    };
    blob("body", 150, 140, 55, 50, 5200, 11); blob("arm", 52, 70, 12, 21, 900, 8); blob("foot", 50, 34, 15, 8, 500, 5); blob("tuft", 44, 48, 6, 12, 260, 11);
  }
  const put = (n, x, y, r, sx, sy) => { const [k, w, h] = fur[n]; c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(sx || 1, sy || 1); c.drawImage(k, -w / 2, -h / 2, w, h); c.restore(); };
  function fluff(t, st) {
    if (!fur) makeFur();
    const br = Math.sin(t * 2.1) * .012, bob = st.bob, y0 = 143 + bob, sq = 1 + br + st.squash, X = 120 + st.dx;
    c.save(); if (st.k !== 1) { c.translate(120, 205 + (st.lift || 0)); c.scale(st.k, st.k); c.translate(-120, -205); }
    ell(X, 199, 50, 6, "rgba(255,205,190,.13)");
    put("foot", X - 20, 192); put("foot", X + 20, 192, 0, -1);
    const wave = st.arms * Math.sin(t * 9) * .5;
    put("arm", X - 53, y0 + 12, .55 + st.up + wave); put("arm", X + 53, y0 + 12, -.55 - st.up + wave, -1);
    put("tuft", X + 4, y0 - 53 * sq, .35 + Math.sin(t * 2.4) * .06); put("tuft", X - 5, y0 - 51 * sq, -.3);
    put("body", X, y0, st.rot, 1 - br - st.squash * .7, sq);
    const ex = X + st.lx * 5, ey = y0 - 10 + st.ly * 4;
    for (const s of [-1, 1]) {
      const x = ex + s * 21, y = ey;
      if (st.face === "dizzy") { ell(x, y, 12, 12, "#fff6f2"); spiral(x, y, 10, t * 7 * s, "#3a211c", 2.4); }
      else if (st.face === "heart") heart(x, y, 11 + Math.sin(t * TAU / .85) * 1.4, "#ff4d78");
      else if (st.open < .2) arc(x, y - 3, 9, .25, Math.PI - .25, "#3a211c", 3);
      else {
        c.save(); c.translate(x, y); c.scale(1, st.open); ell(0, 0, 11.5, 12.5, "#2b1713"); ell(0, 3, 8.5, 8, "#6d3a2c"); ell(st.lx * 2, st.ly * 2, 6.5, 7.5, "#120908"); ell(-3.5, -4.5, 3.9, 4.2, "#fff"); ell(4, 4, 1.9, 1.9, "#ffffffcc"); c.restore();
        if (st.face === "angry") line([[x - s * 12, y - 10], [x + s * 10, y - 18]].map(p => [p[0], p[1] + 0]), "#6d2a22", 4);
      }
      ell(ex + s * 35, ey + 15, 9, 5.5, st.face === "angry" ? "rgba(255,70,50,.55)" : "rgba(255,120,120,.42)");
    }
    ell(ex, ey + 10, 3.6, 2.6, "#3a211c");
    if (st.face === "angry") arc(ex, ey + 25, 6, Math.PI + .4, TAU - .4, "#6d2a22", 3);
    else if (st.face === "dizzy") line([[ex - 8, ey + 20], [ex - 4, ey + 17], [ex, ey + 20], [ex + 4, ey + 17], [ex + 8, ey + 20]], "#6d2a22", 2.6);
    else if (st.open < .2) ell(ex, ey + 19, 3, 2.4 + Math.sin(t * 1.6), "#6d2a22");
    else { c.fillStyle = "#8c2f2a"; c.beginPath(); c.moveTo(ex - 8, ey + 15); c.quadraticCurveTo(ex, ey + 18, ex + 8, ey + 15); c.quadraticCurveTo(ex + 6, ey + 27 + st.mouth, ex, ey + 27 + st.mouth); c.quadraticCurveTo(ex - 6, ey + 27 + st.mouth, ex - 8, ey + 15); c.fill(); ell(ex, ey + 24 + st.mouth * .6, 4, 2.4, "#ff8f8f"); }
    c.restore();
  }
  // the eyes running on the breadboard firmware today: 84 px cyan eyes, blue pupils
  function eyes(t, st) {
    const cy = F.card ? 64 : 107 + st.bob * .7 + (st.clock ? (F.status && F.mode < 4 ? -8 : -30) : 0), H = (F.card ? 46 : st.clock ? (F.status && F.mode < 4 ? 84 : 40) : 92) * (1 + st.squash);
    for (const s of [-1, 1]) {
      const x = 120 + st.dx + s * 46 + st.lx * 9, y = cy + st.ly * 8, h = Math.max(5, H * st.open);
      if (st.face === "heart") { heart(x, y, 34 + Math.sin(t * TAU / .85) * 4, "#ff5c8a"); continue; }
      c.save(); rr(x - 42, y - h / 2, 84, h, 36); c.fillStyle = st.face === "angry" ? "#ffd9e2" : "#a5feff"; c.fill(); c.clip();
      if (st.open > .3) {
        ell(x - 2, y - h * .24, 28, h * .15, "rgba(255,255,255,.5)");
        if (st.face === "dizzy") spiral(x, y, 26, t * 7 * s, "#3f85f7", 5);
        else { const px = x + 2 + st.lx * 12, py = y + 5 + st.ly * 10; ell(px, py, 13, Math.min(16, h * .4), "#3f85f7"); ell(px + 4, py - 5, 3.4, 3.4, "#fff"); }
      }
      if (st.face === "angry") { c.fillStyle = "#000"; c.beginPath(); c.moveTo(x - 50, y - 60); c.lineTo(x + 50, y - 60); c.lineTo(x + (s < 0 ? 50 : 50), y - (s < 0 ? 14 : 44)); c.lineTo(x - 50, y - (s < 0 ? 44 : 14)); c.fill(); }
      c.restore();
    }
    if (st.clock) { if (F.status && F.status.prop && !F.card && F.mode < 4 && !F.asleep) AVATARS.prop(c, F.status.prop, t, /^(phones|gamer)$/.test(F.status.prop) ? [120, cy, 78, 34, cy - 48] : [120, F.status.prop === "shades" ? cy - 24 : cy, 46, F.status.prop === "shades" ? 40 : 34, cy - 42]); return; }
    const mx = 120 + st.dx + st.lx * 5, my = 166 + st.bob * .4, g = "#cfd6dc";
    if (st.face === "angry") line([[mx - 17, my + 2], [mx + 17, my - 1]], "#ff8d92", 5);
    else if (st.face === "dizzy") line([[mx - 16, my], [mx - 8, my - 6], [mx, my], [mx + 8, my - 6], [mx + 16, my]], g, 4);
    else if (F.mode === 1) arc(mx, my, 6 + st.mouth * .5, 0, TAU, "#a5feff", 3.5);
    else if (F.mode === 2 || st.happy) line([[mx - 15, my - 4], [mx, my + 3], [mx + 15, my - 4]], F.mode === 2 ? "#ffb1c8" : g, 4);
    else if (F.mode === 3) line([[mx - 16, my], [mx + 14, my], [mx + 17, my - 3]], g, 4);
    else arc(mx, my + 20, 26, -Math.PI / 2 - .7, -Math.PI / 2 + .7, "#7b838a", 4);
  }
  // messages and reminders, laid out like drawMessage() and drawOverlay() in the firmware
  const SERIF = '"Playfair Display",Didot,serif';
  function wrap(s, font, max, n) { c.font = font; const out = [""]; for (const w of s.split(/\s+/)) { const k = (out[out.length - 1] + " " + w).trim(); if (c.measureText(k).width > max && out[out.length - 1]) out.push(w); else out[out.length - 1] = k; } let l = out.slice(0, n); if (out.length > n) l[n - 1] += "\u2026"; return [l.map(q => { while (c.measureText(q).width > max + 10 && q.length > 2) q = q.replace(/\u2026$/, "").slice(0, -1) + "\u2026"; return q; }), out.length]; }
  function block(l, font, cy, gap, col) { c.font = font; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; const y0 = cy - (l.length - 1) * gap / 2; l.forEach((q, i) => c.fillText(q, 120, y0 + i * gap)); return y0 + (l.length - 1) * gap + gap / 2; }
  function card(t) {
    const q = F.card, L = "500 32px " + SERIF, M = "500 23px " + SERIF;
    if (!q.sub) { c.globalAlpha = Math.min(1, Math.max(0, (Date.now() - q.t0) / 450)); let [l, n] = wrap(q.title, L, 178, 2), end; c.font = L; if (c.measureText(q.title).width <= 206) end = block([q.title], L, 150, 34, "#eaf7f9"); else if (n <= 2) end = block(l, L, 156, 34, "#eaf7f9"); else end = block(wrap(q.title, M, 182, 3)[0], M, 160, 26, "#eaf7f9"); if (end + 8 < 214) line([[108, end + 6], [132, end + 6]], "#3cc8dc", 2); c.globalAlpha = 1; return; }
    const e = (Date.now() - q.t0) / 1000, col = q.color || "#ff7ab6", w = 1 + (.5 + .5 * Math.sin(e * 4)) * 5, o = Math.sin(e * 11) * (e < 3 ? 1 : .3) * 4; arc(120, 120, 119 - w / 2, 0, TAU, col, w);
    ell(120 + o, 107, 3, 3, col); c.fillStyle = col; rr(111 + o, 108, 18, 15, 7); c.fill(); c.fillRect(108 + o, 119, 24, 4); ell(120 - o, 126, 3, 3, col);
    block(wrap(q.title, M, 176, 2)[0], M, 160, 25, "#fff"); text(q.sub, 120, 202, 16, "#96aab4", 500);
  }
  function status() { const q = F.status; arc(120, 120, 116, 0, TAU, q.color, 5); if (!q.text) return; let px = 20; do { c.font = "600 " + px + "px Jost,sans-serif"; } while (c.measureText(q.text).width > 148 && --px > 11); const w = c.measureText(q.text).width + 24; c.fillStyle = q.color; rr(120 - w / 2, 183, w, 30, 15); c.fill(); text(q.text, 120, 199, px, "#14100f", 600); }
  const isPic = () => F.pics[F.style];
  function hero(t, st) { // a drawn character, or the visitor's own picture
    const p = isPic(); if (p) { const f = p.at(t), k = st.k < 1 ? st.k * .8 : 1 + (st.mouth || 0) * .006, R = 120 * k, x = 120 + st.dx, y = (st.k < 1 ? 80 : 120) + st.bob; c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); c.translate(x, y); c.rotate(st.face === "dizzy" ? t * 3 : st.rot); c.drawImage(f, -R, -R, R * 2, R * 2); c.restore(); if (st.open < .2) { ell(x, y, R, R, "rgba(0,0,0,.5)"); } return; }
    if (st.k === 1) st = Object.assign({}, st, { k: 1.27, lift: 6 }); c.save(); if (st.k !== 1) { c.translate(120, 205 + (st.lift || 0)); c.scale(st.k, st.k); c.translate(-120, -205); } c.translate(120 + st.dx, 199); c.rotate(st.rot); c.scale(1 - st.squash * .7, 1 + st.squash + Math.sin(t * 2.1) * .012); AVATARS.draw(c, F.style, t, st, 0, -56 + st.bob); c.restore();
  }
  F.draw = (t, still, wide) => {
    const dt = Math.min(.1, Math.max(0, t - now)); now = t; c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = "#000"; c.fillRect(0, 0, 240, 240);
    if (!F.on) return; if (F.gif) { c.drawImage(F.gif.film.at(t), 0, 0, 240, 240); return; }
    const M = F.card ? 5 : F.mode; // 5 = small face with words, for messages and reminders
    if (F.kind && t > F.until) F.kind = "";
    const d = new Date(), kind = F.kind, face = kind === "angry" || kind === "dizzy" ? kind : "", sleepy = F.asleep;
    if (t > glanceAt) { glance = Math.random() < .5 ? [0, 0] : [Math.random() * 1.4 - .7, Math.random() * .8 - .4]; glanceAt = t + 1.5 + Math.random() * 3; }
    const k = still ? 1 : 1 - Math.exp(-dt * 8), gx = Math.max(-1, Math.min(1, F.look[0] + (sleepy ? 0 : glance[0]))), gy = Math.max(-1, Math.min(1, F.look[1] + (sleepy ? 0 : glance[1])));
    lx += (gx - lx) * k; ly += (gy - ly) * k;
    let want = sleepy ? .06 : kind === "poke" && t - F.t0 < .25 ? .35 : 1;
    if (!sleepy && t > blinkAt) { want = 0; if (t > blinkAt + .13) blinkAt = t + 1.6 + Math.random() * 3.6; }
    if (wide) want = 1; open += (want - open) * (still ? 1 : 1 - Math.exp(-dt * 26));
    const beat = (t / BEAT) % 1, hop = M === 1 && !sleepy ? Math.abs(Math.sin(beat * Math.PI)) : 0, poke = kind === "poke" ? Math.max(0, 1 - (t - F.t0) / .8) : 0, love = M === 2 && !sleepy;
    const st = { lx, ly, open, face: face || (love && t % 9 > 5 ? "heart" : ""), bob: -hop * 9 - poke * 14 * Math.abs(Math.sin(t * 9)), squash: (hop ? (hop - .5) * .07 : 0) + poke * .08 * Math.sin(t * 18), dx: face === "angry" ? Math.sin(t * 60) * 2.5 : face === "dizzy" ? Math.sin(t * 5) * 7 : M === 1 ? Math.sin(t / BEAT * Math.PI) * 5 : 0,
      rot: M === 1 ? Math.sin(t / BEAT * Math.PI) * .06 : 0, arms: poke || (M === 1 ? .5 : 0), up: poke ? .9 : 0, mouth: poke * 5 + hop * 4, happy: poke > 0, clock: (M >= 4 || !!F.status) && F.style === "eyes", lift: F.card ? -108 : F.status && M < 4 ? -27 : 0, prop: M < 4 && !F.asleep ? F.status && F.status.prop : "", k: F.card ? .42 : F.status && M < 4 ? .78 : M >= 4 ? .62 : M === 3 ? .82 : 1 };
    if (face === "angry") { const g = c.createRadialGradient(120, 120, 60, 120, 120, 122); g.addColorStop(0, "rgba(190,20,20,0)"); g.addColorStop(1, "rgba(210,30,25,.75)"); c.fillStyle = g; c.fillRect(0, 0, 240, 240); }
    if (love) { const g = c.createRadialGradient(120, 130, 20, 120, 120, 122); g.addColorStop(0, "rgba(255,80,130,.05)"); g.addColorStop(1, `rgba(255,70,130,${.28 + .12 * Math.sin(t * TAU / .85)})`); c.fillStyle = g; c.fillRect(0, 0, 240, 240); }
    if (M === 1) ticks(28, 112, i => 7 + 11 * Math.abs(Math.sin(t * 5 + i * 1.7) * Math.sin(t * 2.3 + i * .6)) * (.5 + hop), i => `hsl(${195 + 90 * Math.abs(i / 14 - 1)},95%,68%)`);
    if (M === 3) ticks(60, 114, () => 9, i => i / 60 < ((t / 60) % 25) / 25 ? "#a5feff" : "#26435a");
    if (M === 4) ticks(60, 114, i => i % 5 ? 8 : 12, i => i === d.getSeconds() ? "#fff" : i < d.getSeconds() ? "#56d8f2" : "#1f4a5c");
    const hm = (F.h24 ? d.getHours() : d.getHours() % 12 || 12) + ":" + String(d.getMinutes()).padStart(2, "0");
    if (F.style !== "eyes") {
      if (M === 4) { text(hm, 120, 66, 46, "#fff", 400); text(d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), 120, 96, 15, "#d9c6c0"); }
      else if (F.style === "fluff" && !F.status && (M === 0 || M === 2)) { // status bar
        text(hm, 84, 45, 17, "#fff", 500); c.strokeStyle = "#fff"; for (const r of [3, 6.5, 10]) arc(136, 51, r, -Math.PI * .75, -Math.PI * .25, "#fff", 2);
        line([[149, 42], [156, 49], [152.5, 52], [152.5, 39], [156, 42], [149, 49]], "#fff", 1.4); rr(163, 40, 17, 10, 2); c.lineWidth = 1.4; c.strokeStyle = "#fff"; c.stroke(); c.fillStyle = "#fff"; c.fillRect(165, 42, 11, 6); c.fillRect(181, 43, 1.6, 4);
      }
      if (F.style === "fluff") fluff(t, st); else hero(t, st);
    } else { eyes(t, st); if (M === 4) { text(hm, 112, 140, 56, "#a5feff", 300); F.h24 || text(d.getHours() < 12 ? "am" : "pm", 188, 152, 15, "#a5feff"); text(d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }), 120, 181, 16, "#a5feff"); } }
    if (F.card) card(t); else if (F.status && M < 4) status();
    if (M === 3) { const left = Math.ceil(25 - (t / 60) % 25); text(left + " min", 120, F.style !== "eyes" ? 52 : 200, 21, "#eaf6ff", 500); }
    if (M === 1) for (let i = 0; i < 4; i++) { const p = (t * .32 + i / 4) % 1, x = 38 + i * 54 + Math.sin(t * 2 + i) * 6, y = 188 - p * 140; c.globalAlpha = Math.sin(p * Math.PI); text("\u266a", x, y, 22, i % 2 ? "#d7a2ff" : "#7fdcff"); c.globalAlpha = 1; }
    if (love) for (let i = 0; i < 6; i++) { const p = (t * .22 + i / 6) % 1; c.globalAlpha = Math.sin(p * Math.PI); heart(32 + i * 35 + Math.sin(t * 1.6 + i * 2) * 7, 215 - p * 175, 6 + i % 3 * 2, "#ff7ba6"); c.globalAlpha = 1; }
    if (face === "dizzy") for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5; star(120 + Math.cos(a) * 84, 50 + Math.sin(a) * 16, 8, "#ffd84d"); }
    if (face === "angry") for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (t * 1.5 + i / 3) % 1; ell(120 + s * (62 + p * 34), 52 - p * 22, 5 + p * 9, 5 + p * 9, `rgba(230,220,220,${.5 * (1 - p)})`); }
    if (sleepy) for (let i = 0; i < 3; i++) { const p = (t * .3 + i / 3) % 1; c.globalAlpha = Math.sin(p * Math.PI); text("z", 158 + p * 34 + i * 3, 84 - p * 46, 14 + p * 16, "#b9d9ff", 600); c.globalAlpha = 1; }
  };
  return F;
})();
