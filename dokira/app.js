"use strict";
{
// Where the answers go. mode "copy": the visitor copies them. "open": the form opens already filled in, and the visitor submits it there.
// "post": answers go straight to the form (only works on a site that allows it, not on claude.ai).
// form: the form's address up to and including /d/e/.../ ; ids: its entry numbers, in question order.
const ASK = { mode: "post", form: "https://docs.google.com/forms/d/e/1FAIpQLScPztcXvprHiQSKPmf6ev6uNMD3lgrHtI-ZkKsF5rGfMt0o6Q/", ids: { name: "2019786030", use: "1700286336", change: "1014796064", next: "1232001365", show: "1953176491" } };
// The form only takes an option spelled exactly as it is there, and only one use. Change these if the form changes.
const SPELL = { "Focus timer": "Focus timer," };
if (/claude/.test(location.hostname) || window.claude) ASK.mode = "open"; // claude.ai blocks sending to other sites

const $ = id => document.getElementById(id), still = matchMedia("(prefers-reduced-motion: reduce)").matches, host = $("gl");
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), secs = () => performance.now() / 1000;
const STAGE = { Black: "#f4b9ab", White: "#ff9166", Blush: "#b9c8ff", Sky: "#ffd75e", Grape: "#f9bfd8" };
const MOVES = [["poke", "Poke"], ["angry", "Shake"], ["dizzy", "Spin"], ["sleep", "Sleep"], ["music", "Music"], ["love", "Love"], ["focus", "Focus"], ["clock", "Clock"]];
const MODE = { music: 1, love: 2, focus: 3, clock: 4 };
const SAY = { poke: "That tickled.", angry: "Too much shaking. Now it is angry.", dizzy: "Whoa. Give it a second.", sleep: "Fast asleep. Tap it to wake it.", music: "Music mode. It bounces to the beat.", love: "Love mode. Wait for the heart eyes.", focus: "Focus mode. A 25 minute timer runs round the rim.", clock: "Clock mode. That is your real time." };
const NUDGE = [["poke", "Go on, poke it."], ["angry", "Grab it and shake it side to side."], ["dizzy", "Now flick it into a fast spin."], ["music", "Try its Mode button, on the right edge."], ["sleep", "Leave it alone and it dozes off."]];
const PARTS = {
  front: ["Front cover", "3D printed, with a sloped edge that leads your eye to the screen."],
  display: ["Round screen", "240 x 240 pixels and 1.28 inches across. Every blink is drawn by code, not played from a video."],
  buttons: ["Buttons", "Power, Mode and one spare. Mode steps through the five moods."],
  pcb: ["Custom circuit board", "A 40 mm circle designed to replace the whole breadboard: the ESP32-S3 chip with Wi-Fi, a motion sensor that feels shakes and spins, and USB-C."],
  battery: ["Battery", "A flat 500 mAh cell, so it can leave the desk."],
  back: ["Back cover", "3D printed. The board and battery stack up inside it."],
  screws: ["Four screws", "They close the case from behind, so it can be opened and repaired."],
  clip: ["Clip", "Holds on to a bag strap or a hoodie."], stand: ["Desk stand", "Leans it back a little so it looks up at you."]
};
const ORDER = ["front", "display", "buttons", "pcb", "battery", "back", "screws", "clip", "stand"];
const WAYS = [["stand", "Stand"], ["loop", "Keychain"], ["clip", "Clip"]], USES = ["Desk company", "Focus timer", "Clock", "Reminders", "Keychain", "Gift", "Hoodie clip", "Other"];
const U = { tab: "play", found: [], name: "", uses: [], who: "", other: "", change: "", next: "", okay: "", q: 0, part: "pcb", woke: false, app: null };
const TABS = ["play", "app", "make", "inside"], P = {}; // P is filled by phone.js

// ---------- renderer ----------
let ren = null; try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { /* the flat face below still works */ }
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 5, 3000), rig = new THREE.Group(), pose = new THREE.Group(); rig.add(pose); pose.add(dev); scene.add(rig);
const small = Math.min(innerWidth, innerHeight) < 600;
if (ren) {
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); ren.outputEncoding = THREE.sRGBEncoding; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; host.appendChild(ren.domElement);
  const room = new THREE.Scene(), lamp = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k * .55, k * .55, k * .55), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  room.add(new THREE.Mesh(new THREE.BoxGeometry(60, 60, 60), new THREE.MeshBasicMaterial({ color: 0x2e2927, side: 1 }))); lamp(0, 24, 6, 26, 14, 9); lamp(-24, 6, 12, 8, 26, 6); lamp(25, 4, -4, 8, 24, 5); lamp(8, 8, 28, 10, 6, 3);
  const pm = new THREE.PMREMGenerator(ren); scene.environment = pm.fromScene(room, .03).texture;
} else { FACE.cv.className = "face"; FACE.cv.onclick = () => act(FACE.asleep ? "wake" : "poke"); host.appendChild(FACE.cv); }
const sun = new THREE.DirectionalLight(0xfff3ea, 1.5), map = small ? 1024 : 2048; sun.castShadow = true; sun.shadow.mapSize.set(map, map); sun.shadow.radius = 7; sun.shadow.bias = -.0006; sun.shadow.normalBias = .15; scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0xd9a99c, .35));
const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: .22 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const V = { yaw: -.35, vy: 0, el: .16, elT: .16, E: 0, ET: 0, dist: 0, slide: 0, slideT: 0, buzz: 0, hop: -9, idle: 0, app: 0, on: true };
let drag = null, held = null, shakes = [], spinT = 0, lastMove = 0, faceT = 0, faces = [];

function frame(ms) {
  requestAnimationFrame(frame); const now = ms / 1000, dt = Math.min(.05, now - (frame.l || now)); frame.l = now; if (!V.on) return;
  if (!drag) { V.yaw += V.vy * dt; V.vy *= Math.exp(-dt * 1.1); if (Math.abs(V.vy) < .02) V.vy = 0; } else if (ms - drag.t > 80) V.vy *= .5;
  // same idea as the firmware: a sustained fast turn is a spin, quick reversals are a shake
  spinT = Math.abs(V.vy) * 57.3 > 230 ? spinT + dt : 0; if (spinT > .5) { spinT = -2; act("dizzy"); }
  if (U.woke && !FACE.asleep && FACE.mode === 0 && !FACE.card && !FACE.gif && now - lastMove > 45) act("sleep");
  const home = Math.atan2(Math.sin(V.yaw), Math.cos(V.yaw));
  FACE.look = V.tilt === false ? [0, 0] : [clamp(V.vy * .25 - home * .7, -1, 1), clamp((V.el - .16) * -.8, -1, 1)];
  if (now - faceT > (still ? .4 : .03)) { faceT = now; FACE.draw(now, still); tex.needsUpdate = true; if (P.paint) P.paint(now); }
  if (!ren) return;
  const k = still ? 1 : 1 - Math.exp(-dt * 6), H = G.H, gap = 7.5;
  V.E += (V.ET - V.E) * k; V.el += (V.elT - V.el) * k;
  if (!drag && !V.vy && !still) { const want = V.ET > .1 ? -.5 : -.12 + Math.sin(now * .5) * .3, d = Math.atan2(Math.sin(want - V.yaw), Math.cos(want - V.yaw)); V.yaw += d * dt * 1.3; }
  const f = clamp(V.E * 2.2, 0, 1), flat = f * f * (3 - 2 * f), ord = Math.max(...groups.map(g => g.userData.order)), span = H + (ord * gap + H * .75) * V.E;
  for (const g of groups) {
    g.position.z = (g.userData.order * gap + (g.userData.key === "front" ? H * .75 : 0)) * V.E;
    const on = U.tab === "inside" && g.userData.key === U.part ? .5 + .3 * Math.sin(now * 3) : 0; if (on || g.userData.lit) { g.traverse(q => { if (q.material && q.material.emissive) q.material.emissive.setRGB(on * .42, on * .16, on * .1); }); g.userData.lit = on > 0; }
  }
  dev.position.z = -span / 2; pose.rotation.x = -Math.PI / 2 * flat - (S.stand ? LEAN * (1 - flat) : 0);
  // it slides with the hand, then springs back
  const vs = ((V.slideT - V.slide) * 160 - (V.vs || 0) * 15) * dt; V.vs = (V.vs || 0) + vs; V.slide += V.vs * dt; if (!drag) V.slideT = 0;
  if (FACE.kind === "angry") V.buzz = .35; V.buzz *= Math.exp(-dt * 8);
  const hop = clamp((now - V.hop) / .5, 0, 1), jump = still ? 0 : Math.sin(hop * Math.PI) * 9 * (1 - flat), beat = !still && FACE.mode === 1 && !FACE.asleep ? Math.abs(Math.sin(now * Math.PI * 112 / 60)) * 1.6 * (1 - flat) : 0;
  rig.rotation.y = V.yaw; rig.position.set(still ? 0 : V.slide + Math.sin(now * 95) * V.buzz, jump + beat, 0); rig.rotation.z = still ? 0 : clamp(-V.slide * .012, -.25, .25);
  const R = Math.max(G.Rout, 26), lift = S.stand ? G.low : R + 1.5, cy = lift * (1 - flat) + (span / 2 + 6) * flat; pose.position.y = cy;
  const slim = camera.aspect < 1, pan = V.E * (slim ? 17 : 8), halfH = (R + (S.loop ? 9 : 5)) * (1 - flat) + (span / 2 * Math.cos(V.el) + R * Math.sin(V.el) + 4) * flat, halfW = R + 5 + V.E * 14, tan = Math.tan(camera.fov * Math.PI / 360);
  const beside = U.tab === "app" && innerWidth > 900 ? 1 : 0; V.app += (beside - V.app) * k;
  const want = Math.max(halfH * (slim ? 1.5 : 1.42) / tan, halfW * 1.14 / tan / camera.aspect); V.dist = V.dist ? V.dist + (want - V.dist) * k : want;
  const ty = cy + halfH * (slim ? .16 : .1); const px = pan + V.app * V.dist * tan * camera.aspect * .3; camera.position.set(px, ty + Math.sin(V.el) * V.dist, Math.cos(V.el) * V.dist); camera.lookAt(px, ty, 0);
  const s = R * 1.8 + span * .5; sun.position.set(-s * .7, cy + s * 1.7, s * .9); sun.target.position.set(0, cy, 0); if (sun.userData.s !== Math.round(s)) { sun.userData.s = Math.round(s); Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: s * 5 }); sun.shadow.camera.updateProjectionMatrix(); }
  ren.render(scene, camera); place();
}
const v3 = new THREE.Vector3();
function place() {
  const w = host.clientWidth, h = host.clientHeight, a = U.tab === "inside" ? clamp((V.E - .55) / .35, 0, 1) : 0, list = [];
  for (const g of groups) { const e = g.userData.el; if (!e) continue; if (a < .02) { e.style.opacity = 0; continue; } v3.copy(g.userData.at); v3.x = Math.abs(v3.x); g.localToWorld(v3); v3.project(camera); list.push([e, (v3.x * .5 + .5) * w + 12, (-v3.y * .5 + .5) * h - 12]); }
  if (!list.length) return; list.sort((p, q) => p[2] - q[2]); const step = w < 640 ? 26 : 30; for (let i = 1; i < list.length; i++) list[i][2] = Math.max(list[i][2], list[i - 1][2] + step);
  const over = Math.max(0, list[list.length - 1][2] - (h - 34)), x = Math.min(Math.max(...list.map(q => q[1])), w - Math.max(...list.map(q => q[0].offsetWidth)) - 10);
  for (const [e, , y] of list) { e.style.opacity = a; e.style.transform = `translate(${x}px,${y - over}px)`; }
}
function rebuild() {
  build(); $("labs").textContent = "";
  for (const g of groups) { const e = el("div", "lab", PARTS[g.userData.key][0]); $("labs").appendChild(e); g.userData.el = e; }
  if (!groups.some(g => g.userData.key === U.part)) U.part = "pcb"; ui();
}

// ---------- hands ----------
const ray = new THREE.Raycaster();
function pick(e) { const b = host.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera); const h = ray.intersectObject(dev, true)[0]; return h ? h.object : null; }
const press = (o, on) => { const d = o && o.userData.dir; if (d) { o.position.x = on ? -d[0] * .8 : 0; o.position.y = on ? -d[1] * .8 : 0; } };
if (ren) {
  const c = ren.domElement;
  c.addEventListener("pointerdown", e => { if (drag) return; try { c.setPointerCapture(e.pointerId); } catch (_) {} held = pick(e); press(held, true); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, far: 0, t: performance.now(), dir: 0 }; V.vy = 0; });
  c.addEventListener("pointermove", ev => { const all = drag && ev.getCoalescedEvents ? ev.getCoalescedEvents() : []; for (const e of all.length ? all : [ev]) move(e); }); // every sample counts, so slow phones still feel a shake
  const move = e => {
    if (!drag) { if (e.pointerType === "mouse") c.style.cursor = (o => o && o.userData.hit ? "pointer" : "")(pick(e)); return; } if (e.pointerId !== drag.id) return;
    const n = e.timeStamp || performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, d = Math.max(4, n - drag.t) / 1000; drag.far += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.t = n;
    if (drag.far > 8) press(held, false);
    V.yaw += dx * .0095; if (e.pointerType === "mouse") V.elT = clamp(V.elT + dy * .006, -.1, 1.2); V.vy = V.vy * .6 + dx * .0095 / d * .4; V.slideT = V.ET > .1 ? 0 : clamp((e.clientX - drag.x0) * .09, -16, 16);
    const sp = dx / d, dir = Math.abs(sp) > 320 ? Math.sign(sp) : 0; if (dir && drag.dir && dir !== drag.dir) { drag.x0 = e.clientX; shakes = shakes.filter(q => n - q < 900); shakes.push(n); if (shakes.length >= 3) { shakes = []; act("angry"); } } if (dir) drag.dir = dir;
    if (drag.far > 12) { lastMove = secs(); if (FACE.asleep) act("wake"); }
  };
  const up = e => { const d = drag, o = held; if (!d || e.pointerId !== d.id) return; press(o, false); drag = held = null; if (performance.now() - d.t > 90) V.vy = 0; if (d.far > 8) V.elT = U.tab === "inside" ? V.elT : clamp(V.elT, 0, .5);
    if (d.far > 8 || !o || e.type === "pointercancel") return; let g = o; while (g && !g.userData.key) g = g.parent;
    if (U.tab === "inside" && V.E > .3) { if (g) part(g.userData.key); return; }
    const hit = o.userData.hit; if (FACE.asleep) act("wake"); else if (hit === "Mode") act(["", "music", "love", "focus", "clock"][(FACE.mode + 1) % 5] || "normal"); else if (hit === "Power") act("sleep"); else act("poke"); };
  c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
}
function act(k) {
  lastMove = secs(); const first = !U.woke; U.woke = true;
  if (FACE.card || FACE.gif) { const c = FACE.card; clearShow(); if (k === "poke" || k === "wake") { say(c && c.sub ? "Reminder dismissed." : "Back to its face."); return moves(); } } // on the device, a tap clears what is showing
  if (k === "wake") { FACE.asleep = false; FACE.react("poke", .9); V.hop = secs(); say(first ? "It is awake. " + NUDGE[0][1] : "Awake again."); }
  else if (k === "sleep") { FACE.kind = ""; FACE.mode = 0; FACE.asleep = true; }
  else if (k === "hello") { FACE.react("poke", .9); V.hop = secs(); return moves(); }
  else if (k === "normal") { FACE.mode = 0; say("Back to normal."); }
  else if (MODE[k]) { FACE.asleep = false; FACE.kind = ""; FACE.mode = FACE.mode === MODE[k] ? 0 : MODE[k]; if (!FACE.mode) say("Back to normal."); }
  else { FACE.asleep = false; if (k === "poke") V.hop = secs(); FACE.react(k, k === "poke" ? .9 : k === "angry" ? 2.4 : 3); }
  if (SAY[k] && (!MODE[k] || FACE.mode)) {
    if (!U.found.includes(k)) U.found.push(k);
    const next = NUDGE.find(n => !U.found.includes(n[0])); say(SAY[k], k === "sleep" ? "" : U.found.length === MOVES.length ? "You have seen it all. Now make it yours." : next ? next[1] : "");
  }
  moves();
}
function clearShow() { FACE.card = null; FACE.gif = null; if (P.ui) P.ui(); }
// puts words or a GIF on the round screen
function show(o) { lastMove = secs(); U.woke = true; FACE.asleep = false; FACE.kind = ""; FACE.card = o.card || null; FACE.gif = o.gif || null; if (FACE.card) FACE.card.t0 = Date.now(); if (o.card) V.hop = secs(); if (P.ui) P.ui(); }
// a button press should look like the real thing, so shake and spin move the model too
function demo(k) { if (!still && k === "dizzy") V.vy = 13; if (!still && k === "angry") { let n = 0; const t = setInterval(() => { V.slideT = n % 2 ? 12 : -12; if (++n > 7) clearInterval(t); }, 90); } act(k); }
let sayT; function say(m, then) { clearTimeout(sayT); $("coach").textContent = m; if (then) sayT = setTimeout(() => { if (U.tab === "play") $("coach").textContent = then; }, 2800); }

// ---------- controls ----------
function pills(box, list, on, fn, cls) {
  if (box.children.length !== list.length) { box.textContent = ""; for (const [k, t] of list) { const b = el("button", cls || "pill", cls ? undefined : t); b.type = "button"; if (cls) { b.style.background = "#" + COLORS[k].toString(16).padStart(6, "0"); b.setAttribute("aria-label", t); b.title = t; } b.onclick = () => fn(k); box.appendChild(b); } }
  list.forEach(([k], i) => box.children[i].setAttribute("aria-pressed", !!on(k)));
}
function moves() {
  const n = U.found.length; $("count").textContent = n === MOVES.length ? "All 8 moods found." : n ? `${n} of 8 moods found. Use your hands, or these buttons.` : "It has 8 moods to find. Use your hands, or these buttons.";
  pills($("moves"), MOVES, k => MODE[k] ? FACE.mode === MODE[k] : k === "sleep" && FACE.asleep, demo);
  MOVES.forEach(([k], i) => { const b = $("moves").children[i]; b.classList.toggle("found", U.found.includes(k)); if (!MODE[k] && k !== "sleep") b.removeAttribute("aria-pressed"); });
  if (P.ui) P.ui();
}
function part(k) { U.part = k; if (V.ET < .3) pull(1); ui(); }
function pull(v) { V.ET = v; $("pull").value = Math.round(v * 100); }
function step(d) { const have = ORDER.filter(k => groups.some(g => g.userData.key === k)), i = have.indexOf(U.part); part(have[(i + d + have.length) % have.length]); }
function ui() {
  document.documentElement.style.setProperty("--stage", STAGE[S.color]); $("title").textContent = U.name || "dokira"; $("title").style.fontSize = U.name.length > 6 ? `calc(clamp(28px,4.4vw,52px) * ${(6 / U.name.length).toFixed(2)})` : ""; if ($("name").value.trim() !== U.name) $("name").value = U.name;
  document.querySelector(".app").classList.toggle("on-app", U.tab === "app"); $("phone").hidden = U.tab !== "app";
  for (const t of TABS) { $("t-" + t).setAttribute("aria-selected", U.tab === t); $("t-" + t).tabIndex = U.tab === t ? 0 : -1; $("p-" + t).hidden = U.tab !== t; }
  moves();
  pills($("colours"), Object.keys(COLORS).map(k => [k, k]), k => S.color === k, k => { S.color = k; V.hop = secs(); rebuild(); }, "sw");
  pills($("faces"), [["eyes", "Eyes"], ["fluff", "Fluffy"], ["more", "More"]], k => k === "more" ? !["eyes", "fluff"].includes(FACE.style) : FACE.style === k, k => { if (k === "more") { tab("app"); return P.open("theme"); } FACE.style = k; FACE.asleep = false; U.woke = true; lastMove = secs(); FACE.react("poke", .9); say(k === "fluff" ? "A fluffy idea for later. Like it?" : "These eyes run on the prototype today."); ui(); });
  pills($("ways"), WAYS, k => S[k], k => { for (const [q] of WAYS) S[q] = q === k; rebuild(); });
  quiz();
  const p = PARTS[U.part]; $("pn").textContent = p[0]; $("pt").textContent = p[1]; for (const g of groups) if (g.userData.el) g.userData.el.classList.toggle("on", g.userData.key === U.part);
}
function tab(t) {
  U.tab = t; pull(t === "inside" ? 1 : 0); V.elT = t === "inside" ? .34 : .16; V.vy = 0; lastMove = secs();
  if ((t === "make" || t === "app") && FACE.asleep) act("wake");
  say(t === "make" ? "Pick a colour and a face, then give it a name." : t === "app" ? "Tap anything on the phone and watch Dokira." : t === "inside" ? "Tap any part to see what it does." : FACE.asleep ? "It is asleep. Tap it to wake it up." : (NUDGE.find(n => !U.found.includes(n[0])) || ["", "You have seen it all."])[1]); ui();
}
for (const t of TABS) { $("t-" + t).onclick = () => tab(t); $("t-" + t).onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = TABS[(TABS.indexOf(t) + d + 4) % 4]; tab(n); $("t-" + n).focus(); } }; }
$("pull").oninput = e => { V.ET = e.target.value / 100; }; $("prev").onclick = () => step(-1); $("next").onclick = () => step(1);
$("name").oninput = e => { U.name = e.target.value.trim(); ui(); };

// ---------- the questions, worded like the form ----------
const QS = ["What is your name, if you want to share it?", "What would you use Dokira for?", "What would you change or add?", "Which character or theme do you want next?", "Can I show your answer on the Dokira page?"], MUST = [0, 1, 0, 0, 1], END = QS.length;
const DO = { copy: "Copy my answers", open: "Send my answers", post: "Send my answers" };
let sending = false, sentOK = false;
const answers = () => ({ name: U.who.trim(), use: U.uses, change: U.change.trim(), next: U.next.trim(), show: U.okay });
const missing = q => q === 1 ? !U.uses.length ? "Pick one to go on." : U.uses.includes("Other") && !U.other.trim() ? "Tell me what else, or pick another one." : "" : q === 4 && !U.okay ? "Pick Yes or No to finish." : "";
const plain = () => { const a = answers(); return ["My answers about Dokira", a.name && "Name: " + a.name, "I would use it for: " + a.use.map(u => u === "Other" ? U.other.trim() : u).join(", "), a.change && "I would change or add: " + a.change, a.next && "Next character or theme: " + a.next, a.show && "You can show this on the page: " + a.show].filter(Boolean).join("\n"); };
function fields(extra) { const p = new URLSearchParams(extra), a = answers(); for (const k in ASK.ids) for (const v of [].concat(a[k])) if (v === "Other" && k === "use") { p.append("entry." + ASK.ids[k], "__other_option__"); p.append(`entry.${ASK.ids[k]}.other_option_response`, U.other.trim()); } else if (v) p.append("entry." + ASK.ids[k], k === "use" && SPELL[v] || v); return p; }
function quiz() {
  const q = U.q, last = q === END; [...document.querySelectorAll(".q")].forEach((e, i) => { e.hidden = i !== q; });
  $("qn").textContent = last ? "" : `Question ${q + 1} of ${END}${MUST[q] ? "" : ", optional"}`; $("qt").textContent = !last ? QS[q] : sentOK ? "Thank you. That really helps." : "Here is what you said";
  pills($("uses"), USES.map(u => [u, u]), k => U.uses.includes(k), k => { U.uses = U.uses.includes(k) ? [] : [k]; $("sent").textContent = ""; quiz(); if (k === "Other" && U.uses.includes(k)) $("other").focus(); });
  const oth = $("other"); oth.hidden = !U.uses.includes("Other"); if (oth.value !== U.other) oth.value = U.other; if ($("who").value !== U.who) $("who").value = U.who;
  pills($("okay"), [["Yes", "Yes"], ["No", "No"]], k => U.okay === k, k => { U.okay = U.okay === k ? "" : k; quiz(); });
  if ($("change").value !== U.change) $("change").value = U.change; if ($("next3").value !== U.next) $("next3").value = U.next;
  $("thanks").textContent = !last ? "" : sentOK ? "Now go and give it one more poke." : plain().split("\n").slice(1).join("\n") + (ASK.mode === "copy" ? "\n\nThis page does not save your answers. Copy them, then paste them in a reply or message where you found this link." : ASK.mode === "open" ? "\n\nYour answers open in a new tab, already filled in. Press Submit there to send them." : "");
  $("qback").hidden = !q || sentOK; $("send").hidden = last && sentOK; $("send").disabled = sending; $("send").textContent = last ? sending ? "Sending" : DO[ASK.mode] : q === END - 1 ? "Finish" : "Next";
}
function go(d) { U.q = clamp(U.q + d, 0, END); $("sent").textContent = ""; quiz(); $("qt").focus({ preventScroll: true }); }
function copy(done) { const t = plain(), ok = () => { $("sent").textContent = done; }, old = () => { const b = el("textarea"); b.value = t; b.style.cssText = "position:fixed;top:0;opacity:0"; document.body.appendChild(b); b.select(); let y = false; try { y = document.execCommand("copy"); } catch (e) {} b.remove(); if (y) ok(); else $("sent").textContent = "Copying is blocked here. Press and hold your answers above to copy them."; }; try { navigator.clipboard.writeText(t).then(ok, old); } catch (e) { old(); } }
$("who").oninput = e => { U.who = e.target.value; }; $("other").oninput = e => { U.other = e.target.value; };
$("qback").onclick = () => go(-1); $("change").oninput = e => { U.change = e.target.value; }; $("next3").oninput = e => { U.next = e.target.value; };
$("quiz").onsubmit = async e => {
  e.preventDefault(); if (sending || sentOK) return; if (U.q < END) { const m = missing(U.q); if (m) { $("sent").textContent = m; return; } return go(1); }
  if (ASK.mode === "copy") return copy("Copied. Now paste it where you found this link.");
  if (ASK.mode === "open") { window.open(ASK.form + "viewform?" + fields({ usp: "pp_url" }), "_blank", "noopener"); $("sent").textContent = "Press Submit in the new tab to finish."; return; }
  sending = true; $("sent").textContent = ""; quiz();
  try { await fetch(ASK.form + "formResponse", { method: "POST", mode: "no-cors", body: fields() }); sentOK = true; if (!FACE.asleep) act("poke"); } catch (x) { $("sent").textContent = "That did not go through. Check your connection and try again."; }
  sending = false; quiz(); $("qt").focus({ preventScroll: true });
};

// ---------- start ----------
function size() { const w = host.clientWidth, h = host.clientHeight; if (ren && w && h) { ren.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); V.dist = 0; } }
const stageWatch = new ResizeObserver(size); stageWatch.observe($("stage"));
const seen = new IntersectionObserver(q => { V.on = q[q.length - 1].isIntersecting; }); seen.observe($("stage")); // rest the phone while reading below
function start(d) {
  FACE.style = "eyes"; FACE.asleep = true;
  if (d && d.u && (!d.u.app || d.u.app.cfg)) { Object.assign(U, d.u); Object.assign(S, d.s); FACE.style = d.f; FACE.status = d.t || null; FACE.asleep = !U.woke; }
  rebuild(); size(); tab(U.tab); if (P.start) P.start(); document.fonts && document.fonts.ready.then(ui); requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ u: U, s: S, f: FACE.pics[FACE.style] ? "eyes" : FACE.style, t: FACE.status }));
window.dokiraTry = { U, V, FACE, P, act, demo, show, clearShow, say, secs, $, boot: () => { if (hot && hot.ready) hot.ready(start); else start(hot && hot.data); } };
}
