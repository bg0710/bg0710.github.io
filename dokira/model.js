"use strict";
// Every size in mm.
// Device axes: x right, y up (12 o'clock), z from the back cover (0) to the front (H).
const CELLS = { a500: { mah: 500, l: 36, w: 29, h: 4.75 } };
// reach = furthest point from the screen centre, which is what the round case has to clear
const DISPS = { bare: { l: 35.6, w: 38.1, h: 1.5, up: 17.8, half: 8, disc: 17.8, frame: 0, glue: .3 } };
const MODS = { mini: { l: 15.4, w: 20.5, h: 2.4 } };
const ACTIVE = 32.4, MINR = { v1: 26, pcb: 0, proto: 0 };
const COLORS = { Black: 0x1c1d20, White: 0xf1efec, Blush: 0xf0b3a6, Sky: 0x8fcbe6, Grape: 0x6a5a9c };
const S = { build: "pcb", color: "Black", cell: "a500", disp: "bare", mod: "mini", loop: false, clip: false, stand: true, wall: 2, clr: .3 };
const LEAN = 14 * Math.PI / 180, POSTS = [55, 125, -55, -125].map(d => d * Math.PI / 180), BTN = 5, BGAP = 5, f1 = n => (Math.round(n * 10) / 10).toFixed(1);

// one function turns the chosen parts into every number the page shows
function layout() {
  const v1 = S.build === "v1", cell = CELLS[S.cell], d = DISPS[S.disp], m = MODS[S.mod], t = S.wall, c = S.clr;
  const need = [["the display's bottom tab", Math.hypot(d.w - d.up, d.half)]];
  if (cell.mah) need.push(["the battery's corners", Math.hypot(cell.l, cell.w) / 2]);
  if (v1) { // Super Mini stacked above the TP4056 board, which has to touch the edge at 6 o'clock
    let r = 23; while (Math.hypot(11.5, -Math.sqrt(r * r - 9.5 * 9.5) + 25 + .3 + 18) > r) r += .05; need.push(["the boards side by side", r]);
  } else need.push(["the PCB plus screw posts", 20 + 2.9]);
  need.sort((a, b) => b[1] - a[1]);
  let Rin = need[0][1] + c, Rout = Rin + t, driver = need[0][0]; const over = Rout - MINR[S.build];
  if (over < 0) { Rout = MINR[S.build]; Rin = Rout - t; driver = "the sheet's 52 mm"; }
  const st = [], add = (k, h) => { const z = st.length ? st[st.length - 1].z1 : 0; st.push({ k, z0: z, z1: z + h, h }); };
  add("back cover", t); if (cell.mah) add("battery", cell.h); if (!v1 && cell.mah) add("foam", .5);
  if (v1) add("boards", 4); else { add("chips", Math.max(m.h, 3.2)); add("PCB", 1); }
  if (d.glue) add("tape", d.glue); if (d.frame) add("frame", d.frame); add("display", d.h); add("front cover", t);
  const Z = {}; for (const q of st) Z[q.k] = q; const H = st[st.length - 1].z1, zp = H - t;
  const brd = v1 ? Z.boards : Z.chips, usbZ = Math.min(brd.z0 + (v1 ? 2 : 1.6) + .4, zp - 2), rw = v1 ? 17.5 : (ACTIVE + 1) / 2;
  const half = (w, r) => Math.asin(w / 2 / r), cuts = [{ a0: -Math.PI / 2 - half(10, Rout), a1: -Math.PI / 2 + half(10, Rout), z0: Math.max(t, usbZ - 2.4), z1: Math.min(zp - .4, usbZ + 2.4), k: "usb" }];
  const bz = Math.min(Math.max((t + 2 + zp) / 2 + .6, t + 2.2 + BTN / 2), zp - BTN / 2 - .3), step = (BTN + BGAP) / Rout, btns = ["Power", "Mode", "Action"].map((n, i) => ({ n, a: (1 - i) * step + .06, z: bz }));
  for (const b of btns) cuts.push({ a0: b.a - half(BTN + .5, Rout), a1: b.a + half(BTN + .5, Rout), z0: bz - BTN / 2 - .25, z1: bz + BTN / 2 + .25, k: "btn" });
  const led = v1 ? { a: -2 * step + .16, z: bz } : null; if (led) cuts.push({ a0: led.a - half(1.6, Rout), a1: led.a + half(1.6, Rout), z0: bz - .8, z1: bz + .8, k: "led" });
  const pr = Rin - 1.35, tpY = -Math.sqrt((Rin - c) ** 2 - 9.5 * 9.5);
  const modTop = Math.sqrt(400 - m.l * m.l / 4) - .05;
  return { v1, cell, d, m, t, c, Rin, Rout, H, zp, Z, st, rw, cuts, btns, led, bz, usbZ, pr, tpY, modTop, driver, f: Math.min(3.5, t + 1.5) };
}

// ---------- printable solids ----------
// A ring-shaped grid: radii x angles x heights. Faces are only made where solid meets empty, so every piece is watertight.
function ringSolid({ R, zs, solid, cuts = [], core, holes = [] }) {
  const angs = [], N = 144, edges = []; for (const q of cuts) edges.push(q.a0, q.a1);
  for (let i = 0; i < N; i++) { const a = -Math.PI + i / N * Math.PI * 2; if (!edges.some(e => Math.abs(e - a) < .014)) angs.push(a); }
  angs.push(...edges); angs.sort((a, b) => a - b); const K = angs.length;
  for (const q of cuts) for (const z of [q.z0, q.z1]) if (z > zs[0] && z < zs[zs.length - 1]) zs.push(z);
  zs = zs.sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 1e-4);
  const I = R.length - 1, J = zs.length - 1, r = (i, j) => R[i](zs[j]);
  const mid = angs.map((a, k) => k + 1 < K ? (a + angs[k + 1]) / 2 : a + .001);
  const hit = (i, k, j) => { const zm = (zs[j] + zs[j + 1]) / 2; return cuts.some(q => (!q.rings || q.rings.includes(i)) && mid[k] > q.a0 && mid[k] < q.a1 && zm > q.z0 && zm < q.z1); };
  const full = [], at = (i, k, j) => i >= 0 && i < I && j >= 0 && j < J && full[(j * I + i) * K + (k + K) % K];
  for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) for (let k = 0; k < K; k++) full.push(solid(i, (zs[j] + zs[j + 1]) / 2) && !hit(i, k, j));
  const pos = [], nor = [], P = (i, k, j) => { const a = angs[k % K], q = r(i, j); return [Math.cos(a) * q, Math.sin(a) * q, zs[j]]; };
  const tri = (a, b, c, na, nb, nc) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n);
    if (l < 1e-9) return; if (n[0] * na[0] + n[1] * na[1] + n[2] * na[2] < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    pos.push(...a, ...b, ...c); nor.push(...na, ...nb, ...nc);
  };
  const quad = (a, b, c, d, na, nb, nc, nd) => { tri(a, b, c, na, nb || na, nc || na); tri(a, c, d, na, nc || na, nd || na); };
  const side = (i, k, j, s) => { const dr = r(i, j + 1) - r(i, j), dz = zs[j + 1] - zs[j], l = Math.hypot(dr, dz) || 1, n = q => { const a = angs[q % K]; return [s * dz / l * Math.cos(a), s * dz / l * Math.sin(a), -s * dr / l]; }; quad(P(i, k, j), P(i, k + 1, j), P(i, k + 1, j + 1), P(i, k, j + 1), n(k), n(k + 1), n(k + 1), n(k)); };
  const inCore = j => core && zs[j] >= core[0] - 1e-6 && zs[j + 1] <= core[1] + 1e-6;
  for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) for (let k = 0; k < K; k++) {
    if (!at(i, k, j)) continue;
    if (!at(i + 1, k, j)) side(i + 1, k, j, 1);
    if (!at(i - 1, k, j) && !(i === 0 && inCore(j))) side(i, k, j, -1);
    if (!at(i, k, j + 1)) quad(P(i, k, j + 1), P(i, k + 1, j + 1), P(i + 1, k + 1, j + 1), P(i + 1, k, j + 1), [0, 0, 1]);
    if (!at(i, k, j - 1)) quad(P(i, k, j), P(i, k + 1, j), P(i + 1, k + 1, j), P(i + 1, k, j), [0, 0, -1]);
    for (const [q, e, s] of [[k - 1, k, -1], [k + 1, k + 1, 1]]) if (!at(i, q, j)) { const a = angs[e % K]; quad(P(i, e, j), P(i + 1, e, j), P(i + 1, e, j + 1), P(i, e, j + 1), [-Math.sin(a) * s, Math.cos(a) * s, 0]); }
  }
  if (core) { // solid disc that closes the middle, with round holes through it
    const V = p => new THREE.Vector2(p[0], p[1]), ring = angs.map((a, k) => P(0, k, 0)), hs = holes.map(h => Array.from({ length: 24 }, (_, i) => [h[0] + Math.cos(-i / 24 * Math.PI * 2) * h[2], h[1] + Math.sin(-i / 24 * Math.PI * 2) * h[2]]));
    const all = ring.concat(...hs), F = THREE.ShapeUtils.triangulateShape(ring.map(V), hs.map(h => h.map(V)));
    for (const [z, n] of [[core[0], -1], [core[1], 1]]) for (const f of F) tri(...f.map(i => [all[i][0], all[i][1], z]), [0, 0, n], [0, 0, n], [0, 0, n]);
    hs.forEach((h, q) => h.forEach((a, i) => { const b = h[(i + 1) % 24], n = p => [(holes[q][0] - p[0]) / holes[q][2], (holes[q][1] - p[1]) / holes[q][2], 0]; quad([a[0], a[1], core[0]], [b[0], b[1], core[0]], [b[0], b[1], core[1]], [a[0], a[1], core[1]], n(a), n(b), n(b), n(a)); }));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return g;
}
const round = (z0, z1, n) => Array.from({ length: n + 1 }, (_, i) => z0 + (z1 - z0) * Math.sin(i / n * Math.PI / 2));
function frontGeo(G) {
  const { t, H, zp, Rin, Rout, rw, f } = G, prof = z => z > H - f ? Rout - f + Math.sqrt(Math.max(0, f * f - (z - H + f) ** 2)) : Rout;
  const cl = r => z => Math.min(r, prof(z)), chamfer = z => rw + (z > zp ? (z - zp) / t : 0);
  return ringSolid({ R: [chamfer, cl(Rin), cl(Rin + t / 2), prof], zs: [t, t + 2, zp, ...round(H - f, H, 9)], cuts: G.cuts.map(q => Object.assign({ rings: [1, 2] }, q)), solid: (i, z) => z > zp || i === 2 || (i === 1 && z > t + 2) });
}
function backGeo(G) {
  const { t, Rin, Rout, pr } = G, f = t * .9, prof = z => z < f ? Rout - f + Math.sqrt(Math.max(0, f * f - (f - z) ** 2)) : Rout, n = 1.9 / Rin;
  const cuts = POSTS.map(a => ({ a0: a - n, a1: a + n, z0: t, z1: t + 1.8 })).concat(G.cuts.filter(q => q.z0 < t + 1.8).map(q => ({ a0: q.a0, a1: q.a1, z0: t, z1: t + 1.8 })));
  return ringSolid({ R: [() => Rin, z => Math.min(Rin + t / 2 - .15, prof(z)), prof], zs: [...round(f, 0, 7), t, t + 1.8], cuts, solid: (i, z) => z < t || i === 0, core: [0, t], holes: POSTS.map(a => [Math.cos(a) * pr, Math.sin(a) * pr, 1.1]) });
}
function frameGeo(G) {
  const z = G.Z.frame, n = 2.1 / G.pr, y = [G.Rin - 3.3, G.Rin - .3];
  return ringSolid({ R: [() => 15.5, () => y[0], () => y[1]], zs: [z.z0, z.z1], cuts: POSTS.map(a => ({ a0: a - n, a1: a + n, z0: z.z0 - 1, z1: z.z1 + 1, rings: [1] })), solid: () => true });
}
function outward(g) { // flips a mesh whose faces point inward
  const q = g.index ? g.toNonIndexed() : g; if (volume(q) < 0) { const p = q.attributes.position.array; for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]]; q.computeVertexNormals(); } return q;
}
function volume(g) { const p = g.attributes.position.array; let v = 0; for (let i = 0; i < p.length; i += 9) v += p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) - p[i + 1] * (p[i + 3] * p[i + 8] - p[i + 5] * p[i + 6]) + p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]); return v / 6; }
function postGeo(G, a) {
  const top = G.zp + G.t / 2, b = G.t, d = Math.min(6, top - b - .6), V = (x, y) => new THREE.Vector2(x, y);
  const g = new THREE.LatheGeometry([V(0, top), V(1.5, top), V(1.5, b), V(.9, b), V(.9, b + d), V(0, b + d)], 24); g.rotateX(Math.PI / 2); g.translate(Math.cos(a) * G.pr, Math.sin(a) * G.pr, 0); return outward(g);
}
function loopGeo(G) {
  const cy = G.Rout + 4.4, r = 5.4, w = 4, s = new THREE.Shape(), y0 = G.Rout - G.t * .7, k = 6.6; // neck widens into the case
  s.moveTo(-k, y0 - .3); s.lineTo(k, y0 - .3); s.quadraticCurveTo(r, y0 + 1.6, r, cy); s.absarc(0, cy, r, 0, Math.PI, false); s.quadraticCurveTo(-r, y0 + 1.6, -k, y0 - .3);
  const h = new THREE.Path(); h.absarc(0, cy, 2.5, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 1.4, bevelEnabled: true, bevelThickness: .7, bevelSize: .7, bevelOffset: -.7, bevelSegments: 3, curveSegments: 20 }); g.translate(0, 0, G.H / 2 - w / 2 + .7); return g;
}
function capGeo(G, b) {
  const h = BTN / 2, q = 1.4, pts = [];
  for (let k = 0; k < 4; k++) for (let i = 0; i <= 6; i++) { const a = (k - 1 + i / 6) * Math.PI / 2, sx = k === 0 || k === 1 ? 1 : -1, sy = k === 1 || k === 2 ? 1 : -1; pts.push(new THREE.Vector2(sx * (h - q) + Math.cos(a) * q, sy * (h - q) + Math.sin(a) * q)); }
  const s = new THREE.Shape(pts);
  const L = G.t + 1.7, g = new THREE.ExtrudeGeometry(s, { depth: L - .5, bevelEnabled: true, bevelThickness: .5, bevelSize: .4, bevelOffset: -.4, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, G.Rin - .7 + .5); g.rotateY(Math.PI / 2); g.rotateZ(b.a); g.translate(0, 0, b.z);
  const lip = new THREE.BoxGeometry(1, 6.4, 6.4); lip.translate(G.Rin - 1, 0, 0); lip.rotateZ(b.a); lip.translate(0, 0, b.z); return [g, lip]; // the lip keeps it from falling out
}
function clipGeo(G) { // spring clip for a hoodie edge. A separate piece that glues to the back
  const s = new THREE.Shape(), y1 = 15, y0 = -13; s.moveTo(y1, 0); s.lineTo(y1, -5.2); s.quadraticCurveTo(y1, -6.2, y1 - 1, -6.2); s.lineTo(y0 + 3, -4.4); s.lineTo(y0, -5.4); s.lineTo(y0, -3.6); s.lineTo(y0 + 3, -2.2); s.lineTo(y1 - 7, -4); s.lineTo(y1 - 7, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: false }); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -6, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); return outward(g);
}
function standGeo(G) { // cradle: its top follows the case, its underside is flat when the case leans back
  const R = G.Rout + .2, n = 40, a0 = 38 * Math.PI / 180, z0 = -9, z1 = G.H * .8, tan = Math.tan(LEAN), yb = z => -R - 3 - (z - z0) * tan, pos = [];
  const p = (i, z, top) => { const a = -Math.PI / 2 - a0 + 2 * a0 * i / n, x = Math.cos(a) * R; return [x, top ? Math.sin(a) * R : yb(z), z]; }, q = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d);
  for (let i = 0; i < n; i++) { const j = i + 1; q(p(i, z1, 1), p(j, z1, 1), p(j, z0, 1), p(i, z0, 1)); q(p(i, z0, 0), p(j, z0, 0), p(j, z1, 0), p(i, z1, 0)); q(p(i, z1, 0), p(j, z1, 0), p(j, z1, 1), p(i, z1, 1)); q(p(j, z0, 0), p(i, z0, 0), p(i, z0, 1), p(j, z0, 1)); }
  q(p(0, z0, 0), p(0, z1, 0), p(0, z1, 1), p(0, z0, 1)); q(p(n, z1, 0), p(n, z0, 0), p(n, z0, 1), p(n, z1, 1));
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); G.low = -(yb(0) * Math.cos(LEAN) - G.H / 2 * Math.sin(LEAN)); return outward(g);
}

// ---------- the scene pieces ----------
let G = null, groups = [], geos = {}, rows = [], hot = [];
const dev = new THREE.Group(), tex = new THREE.CanvasTexture(FACE.cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
const mat = (color, rough, metal, more) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color).convertSRGBToLinear(), roughness: rough === undefined ? .6 : rough, metalness: metal || 0 }, more));
function mesh(g, geo, m, x, y, z) { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
const box = (g, l, w, h, x, y, z, m) => mesh(g, new THREE.BoxGeometry(l, w, h), m, x, y, z + h / 2);
function rbox(g, l, w, h, r, x, y, z, m) { const s = new THREE.Shape(), a = l / 2, b = w / 2; s.moveTo(-a + r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); const e = Math.min(r * .5, h * .3); return mesh(g, new THREE.ExtrudeGeometry(s, { depth: h - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 3, curveSegments: 6 }), m, x, y, z + e); }
const cyl = (g, r, h, x, y, z, m, n) => { const o = mesh(g, new THREE.CylinderGeometry(r, r, h, n || 48), m, x, y, z + h / 2); o.rotation.x = Math.PI / 2; return o; };
const gold = () => mat(0xd9ab4c, .35, .8), steel = () => mat(0xc9ccd1, .3, .85), chipM = () => mat(0x17181b, .45);
function usb(g, x, y, z, a) { const o = rbox(g, 8.9, 7.3, 3.2, 1.5, 0, 0, 0, steel()); const h = new THREE.Group(); g.remove(o); o.rotation.x = 0; const s = new THREE.Shape(); s.absarc(2.9, 0, 1.6, -Math.PI / 2, Math.PI / 2); s.absarc(-2.9, 0, 1.6, Math.PI / 2, Math.PI * 1.5); const k = new THREE.Path(); k.absarc(2.9, 0, 1.25, -Math.PI / 2, Math.PI / 2); k.absarc(-2.9, 0, 1.25, Math.PI / 2, Math.PI * 1.5); s.holes.push(k);
  const b = mesh(h, new THREE.ExtrudeGeometry(s, { depth: 7.3, bevelEnabled: false, curveSegments: 10 }), steel()); b.rotation.x = Math.PI / 2; box(h, 5.6, 6, .7, 0, -4, -.35, chipM()); h.position.set(x, y, z + 1.6); h.rotation.z = a || 0; g.add(h); }
function group(key, label, order, at) { const g = new THREE.Group(); g.userData = { key, label, order, at: new THREE.Vector3(...at) }; dev.add(g); groups.push(g); return g; }
function screen(g, d, z) { // z = front of the panel
  mesh(g, new THREE.CylinderGeometry(d.disc, d.disc, .5, 72), mat(0x08090b, .18, .1), 0, 0, z - .25).rotation.x = Math.PI / 2;
  const s = new THREE.Mesh(new THREE.CircleGeometry(ACTIVE / 2, 72), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); s.position.z = z + .03; s.userData.hit = "screen"; g.add(s); hot.push(s);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(d.disc, 72), mat(0xffffff, .06, 0, { transparent: true, opacity: .07 })); gl.position.z = z + .1; gl.raycast = () => {}; g.add(gl);
}
function display(g, d, z) { // z = back of the display
  const bot = d.up - d.w, blue = d === DISPS.blue, pcb = d === DISPS.bare ? mat(0x9aa0a8, .4, .5) : mat(blue ? 0x123c86 : 0x15233f, .5);
  const base = Math.max(.5, d.h - .6); cyl(g, d.disc, base, 0, 0, z, pcb, 72);
  box(g, d.half * 2, d.w - 2 * d.up + 6, base * .9, 0, (bot - d.up + 6) / 2, z, d === DISPS.bare ? mat(0xb9772f, .6) : pcb);
  if (blue) for (let i = 0; i < 7; i++) { cyl(g, .85, base * .9 + .12, (i - 3) * 2.54, bot + 2.2, z - .06, gold(), 14); }
  if (blue) for (const s of [-1, 1]) cyl(g, 1.7, base * .9 + .1, s * 9, bot + 5.2, z - .05, steel(), 24);
  screen(g, d, z + d.h);
}
function pcbRect(g, l, w, x, y, z, col, h) { return rbox(g, l, w, h || 1, .8, x, y, z, mat(col, .5)); }
function pads(g, n, x, y, z, dx, dy, m) { for (let i = 0; i < n; i++) cyl(g, .6, .12, x + (i - (n - 1) / 2) * dx, y + (i - (n - 1) / 2) * dy, z, m || gold(), 12); }

function build() {
  for (const g of groups) { dev.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  groups = []; geos = {}; rows = []; hot = [];
  G = layout(); const { v1, cell, d, m, t, Rin, Rout, H, Z, pr } = G, plastic = () => mat(COLORS[S.color], .58), R = Rout; let n = 0;
  if (S.stand) { const g = group("stand", "Desk stand", n++, [R * .6, -R, H * .4]); geos.stand = standGeo(G); mesh(g, geos.stand, plastic()); g.userData.with = "back"; }
  if (S.clip) { const g = group("clip", "Hoodie clip", n++, [6, 10, -3]); geos.clip = clipGeo(G); mesh(g, geos.clip, plastic()); }
  let g = group("screws", "4 screws, M2 x 5", n++, [Math.cos(POSTS[0]) * pr, -Math.sin(POSTS[0]) * pr, 0]);
  for (const a of POSTS) { const x = Math.cos(a) * pr, y = Math.sin(a) * pr; cyl(g, .95, 5, x, y, .2, steel(), 16); cyl(g, 1.9, .9, x, y, -.5, steel(), 24); }
  g = group("back", "Back cover", n++, [R, 0, t / 2]); geos.back = backGeo(G); mesh(g, geos.back, plastic());
  if (cell.mah) {
    const q = Z.battery; g = group("battery", cell.mah + " mAh battery", n++, [cell.l / 2, 0, q.z0 + q.h / 2]);
    rbox(g, cell.l - 3, cell.w, cell.h, 1.6, -1.5, 0, q.z0, mat(0xc4c7cc, .32, .75)); box(g, 3.2, cell.w - .6, cell.h * .8, cell.l / 2 - 1.6, 0, q.z0 + cell.h * .1, mat(0xd8942b, .5));
    for (const s of [-1, 1]) wire(g, [[cell.l / 2 - 1, s * 1.5 + 3, q.z0 + cell.h * .7], [cell.l / 2 - 2, s * 1.5 + 6, q.z1 + .5], [cell.l / 2 - 7, s + 8, q.z1 + 1.2]], s > 0 ? 0xd22f2f : 0x202020, .5);
  }
  {
    const z = Z.PCB.z0, zc = Z.chips.z1, up = h => zc - h; g = group("pcb", "Custom PCB, Ø40", n++, [20, 0, z + .5]);
    cyl(g, 20, 1, 0, 0, z, mat(0x10573f, .5), 96); const my = G.modTop - m.w / 2;
    rbox(g, m.l, m.w, .8, .4, 0, my, up(.8), mat(0x15161a, .5)); rbox(g, m.l - 1.4, m.w - 7, m.h - .8, .5, 0, my - 2.8, up(m.h), steel());
    for (let i = 0; i < 5; i++) box(g, m.l - 4 - (i % 2) * 2, .5, .1, 0, G.modTop - 1.2 - i * 1, up(.9), gold());
    usb(g, 0, -19.6 + 7.3, up(3.2)); rbox(g, 3, 2.5, .83, .2, 13.6, -4, up(.83), chipM()); rbox(g, 3.5, 3.5, .9, .2, -12.5, -8, up(.9), chipM()); box(g, 2.9, 1.6, 1.1, -13.8, -2.5, up(1.1), chipM()); box(g, 1.6, 2.9, .9, -11, 3, up(.9), chipM());
    for (let i = 0; i < 12; i++) { const a = -2.6 + i * .19; box(g, 1, .5, .5, Math.cos(a) * 17.2, Math.sin(a) * 17.2, up(.5), mat(i % 3 ? 0xc9b48a : 0x2c2c2e, .5)); }
  }
  g = group("buttons", v1 ? "Power, Mode, Action" : "Power, Mode, third button", n++, [Rout * .9, 14, G.bz]);
  for (const b of G.btns) { const [ge, lip] = capGeo(G, b), k = mesh(g, ge, mat(S.color === "Black" ? 0x34363b : 0xffffff, .5)); mesh(k, lip, mat(0x34363b, .5)); (geos.caps = geos.caps || []).push([ge, lip]); k.userData.hit = b.n; k.userData.dir = [Math.cos(b.a), Math.sin(b.a)]; hot.push(k); const q = box(g, 1.5, 4, 4, Math.cos(b.a) * (Rin - 2.4), Math.sin(b.a) * (Rin - 2.4), b.z - 2, chipM()); q.rotation.z = b.a; }
  if (G.led) { const o = mesh(g, new THREE.SphereGeometry(.75, 16, 12), new THREE.MeshBasicMaterial({ color: 0x2c9bff }), Math.cos(G.led.a) * (Rout - .3), Math.sin(G.led.a) * (Rout - .3), G.led.z); o.castShadow = false; }
  if (Z.frame) { g = group("frame", "Display mount", n++, [Rin - 1, 0, Z.frame.z0 + 1]); geos.frame = frameGeo(G); mesh(g, geos.frame, plastic()); }
  g = group("display", "Round display, 240 x 240", n++, [d.disc, 0, Z.display.z0 + 1]); display(g, d, Z.display.z0);
  g = group("front", "Front cover", n++, [Rout, 0, H - 2]); geos.front = frontGeo(G); mesh(g, geos.front, plastic());
  geos.posts = POSTS.map(a => postGeo(G, a)); for (const p of geos.posts) mesh(g, p, plastic());
  if (S.loop) { geos.loop = loopGeo(G); mesh(g, geos.loop, plastic()); }
}
function wire(g, pts, col, r) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const o = mesh(g, new THREE.TubeGeometry(c, 40, r, 8), mat(col, .5)); return o; }
