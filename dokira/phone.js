"use strict";
{
// Stands in for the ESP32: answers the phone app's requests (phone.html) and does them on the Dokira on stage.
const { U, V, FACE, P, act, demo, show, clearShow, say, secs, $, boot } = window.dokiraTry, frame = $("appf"), post = m => { if (frame.contentWindow) frame.contentWindow.postMessage(Object.assign({ dokira: 1 }, m), "*"); };
const STATS = [["Busy mode", "#ff7a66", "phones"], ["Chilling mode", "#5fdcc8", "shades"], ["Studying", "#ffd27a", "glasses"], ["Gaming", "#b99aff", "gamer"], ["Do not disturb", "#ff86ad", "mask"], ["Need coffee", "#e8b07c", "coffee"], ["Good vibes only", "#ffe066", "party"], ["Be right back", "#8cf4ff", ""]].map(([text, color, prop]) => ({ text, color, prop }));
const COLORS = ["#ffd84d", "#ff7a66", "#ff86ad", "#b99aff", "#8cf4ff", "#5fdcc8"];
const SAMPLE = { "https://sample-work": [["Team stand-up", 10, 0], ["Project review", 16, 0]], "https://sample-college": [["Control systems lab", 14, 0], ["Exam revision", 18, 30]], "https://sample-family": [["Call home", 19, 0], ["Dinner with family", 20, 30]] };
const NETS = [["Home Wi-Fi", -48], ["Study room", -66], ["Cafe guest", -78]], BUILT = ["heartbeat", "cyber_loading", "rain", "hello"], ROOM = 12.9 * 1048576;
const cfg = () => { if (!U.app) U.app = { cfg: { lead: 10, remindSecs: 60, clock24: false, calendars: [{ name: "Work", url: "https://sample-work", color: "#3FB8C9", on: true }], reminders: [] }, ssid: "Home Wi-Fi", tilt: true }; return U.app; };
const films = {}, mine = {}, order = []; let remAt = 0, remEnd = 0, textEnd = 0, seen = Date.now(), playT = 0, open = "", ready = false, faceUrl = "";
const p2 = n => String(n).padStart(2, "0"), hm = d => p2(d.getHours()) + ":" + p2(d.getMinutes());

// ---------- reminders, by the firmware's rules: a heads-up, then a ring at the start ----------
function occ() {
  const c = cfg().cfg, out = [], now = new Date();
  for (const q of c.calendars) if (q.on) for (const [title, h, m] of SAMPLE[q.url] || []) { const d = new Date(now); d.setDate(d.getDate() + 1); d.setHours(h, m, 0, 0); out.push({ at: +d, title, cal: q.name, color: q.color }); }
  for (const r of c.reminders) if (r.on) { if (r.at) { out.push({ at: r.at, title: r.title, cal: "My reminders", color: "#FF7AB6" }); continue; } const [h, m] = r.time.split(":").map(Number); if (r.days.length) for (let i = 0; i < 3; i++) { const d = new Date(now); d.setDate(d.getDate() + i); d.setHours(h, m, 0, 0); if (r.days.includes(d.getDay())) out.push({ at: +d, title: r.title, cal: "My reminders", color: "#FF7AB6" }); } else out.push({ at: +new Date(r.date + "T" + r.time), title: r.title, cal: "My reminders", color: "#FF7AB6" }); }
  return out.filter(e => e.at > Date.now() - 6e4 && e.at < Date.now() + 1728e5).sort((a, b) => a.at - b.at);
}
function remind(e, lead) { textEnd = 0; remEnd = secs() + cfg().cfg.remindSecs; show({ card: { title: e.title, sub: hm(new Date(e.at)) + (lead ? `, in ${lead} min` : ", starting now"), color: e.color, ring: !lead } }); say(lead ? `Heads-up: ${e.title} in ${lead} minutes.` : `${e.title} is starting. Tap Dokira to dismiss it.`); }
setInterval(() => {
  const now = Date.now(), lead = cfg().cfg.lead; for (const e of occ()) { if (lead && e.at - lead * 6e4 > seen && e.at - lead * 6e4 <= now) remind(e, lead); if (e.at > seen && e.at <= now) { clearTimeout(playT); remind(e, 0); } } seen = now;
  const c = FACE.card; if (c && c.sub && secs() > remEnd || c && !c.sub && textEnd && secs() > textEnd) clearShow(); else if (c && c.sub && Date.now() - c.t0 < 3000) V.buzz = .3;
}, 500);

// ---------- GIFs and characters ----------
async function clip(name) { if (!films[name]) films[name] = AVATARS.gif(await (await fetch("gifs/" + name + ".gif")).arrayBuffer(), 150); return films[name]; }
const used = () => 90112 + Object.values(mine).reduce((a, g) => a + g.size, 0);
const pics = [], thumbs = {};
function thumb(id) {
  if (thumbs[id] && document.fonts.status === "loaded") return thumbs[id]; const keep = ["style", "status", "card", "gif", "mode", "asleep", "kind", "on"].map(k => [k, FACE[k]]);
  Object.assign(FACE, { style: id, status: null, card: null, gif: null, mode: 0, asleep: false, kind: "", on: true }); const look = FACE.look; FACE.look = [0, 0]; for (let i = 0; i < 3; i++) FACE.draw(secs(), true, true); const o = document.createElement("canvas"); o.width = o.height = 160; o.getContext("2d").drawImage(FACE.cv, 0, 0, 160, 160); FACE.look = look; for (const [k, v] of keep) FACE[k] = v; return thumbs[id] = o.toDataURL("image/png");
}
const themes = () => ({ stats: STATS, colors: COLORS, style: FACE.style, text: FACE.status ? FACE.status.text : "", chars: [["eyes", "Eyes"], ["fluff", "Fluffy"], ...AVATARS.LIST, ...pics].map(([id, name]) => ({ id, name, img: thumb(id) })) });
function wear(style) { FACE.style = style; FACE.asleep = false; U.woke = true; clearShow(); if (FACE.mode > 3) FACE.mode = 0; act("hello"); }

// ---------- the requests ----------
const API = {
  "/api/status": () => { const c = FACE.card, a = cfg(); return { mode: FACE.mode, phase: FACE.asleep ? 6 : { angry: 0, dizzy: 1, poke: 8 }[FACE.kind] ?? 4, overlay: FACE.gif ? 2 : c ? (c.sub ? 3 : 1) : 0, gif: FACE.gif ? FACE.gif.name : "", gifBuiltin: FACE.gif ? FACE.gif.builtin : false, text: c && !c.sub ? c.title : "", rem: c && c.sub ? c.title : "", ip: "192.168.1.42", ap: false, online: true, ssid: a.ssid, direct: "Dokira", heap: 184320, fsUsed: used(), fsTotal: ROOM, time: Math.floor(Date.now() / 1000), timeOk: true, sync: "Calendars up to date", lastSync: Math.floor(remAt / 1000), tilt: a.tilt, mpu: true, style: FACE.style, status: FACE.status ? FACE.status.text : "", face: FACE.style !== "eyes" || FACE.status ? faceUrl : "" }; },
  "/api/mode": q => { clearShow(); FACE.asleep = false; const k = ["normal", "music", "love", "focus", "clock"][+q.m]; if (FACE.mode !== +q.m) act(k); },
  "/api/action": q => { if (q.a === "tilt") { cfg().tilt = V.tilt = !cfg().tilt; } else { if (FACE.gif || FACE.card && !FACE.card.sub) clearShow(); demo(q.a); } },
  "/api/text": (q, b) => { if (!b.text) return clearShow(); textEnd = b.secs ? secs() + b.secs : 0; show({ card: { title: b.text } }); say("Message on screen. Tap Dokira to clear it."); },
  "/api/gifs": () => [...BUILT.map(name => ({ name, builtin: true })), ...Object.keys(mine).map(name => ({ name, builtin: false }))],
  "/api/gif/play": async q => { const own = !+q.builtin, film = own ? mine[q.name] && mine[q.name].film : await clip(q.name); if (!film) throw new Error("could not open GIF"); show({ gif: { name: q.name, builtin: !own, film } }); say("Playing your GIF. Tap Dokira to stop it."); },
  "/api/gif/stop": () => clearShow(),
  "/api/gif/delete": q => { if (FACE.gif && FACE.gif.name === q.name && !FACE.gif.builtin) clearShow(); delete mine[q.name]; },
  "/upload": (q, b) => { const film = AVATARS.gif(b.buf, 150); mine[b.name] = { film, size: b.size }; return { ok: true, name: b.name }; },
  "/api/config": (q, b) => { if (b) { cfg().cfg = b; FACE.h24 = b.clock24; return; } return cfg().cfg; },
  "/api/upcoming": () => occ().map(e => ({ t: Math.floor(e.at / 1000), title: e.title, cal: e.cal, color: e.color, allDay: false })),
  "/api/sync": () => { remAt = Date.now(); }, "/api/remind/dismiss": () => { clearShow(); say("Reminder dismissed."); }, "/api/time": () => { remAt = Date.now(); },
  "/api/remind/test": () => { remEnd = secs() + cfg().cfg.remindSecs; show({ card: { title: "Test reminder", sub: "this is how it looks", color: "#FF7AB6" } }); },
  "/api/wifi/scan": () => new Promise(r => setTimeout(r, 900, NETS.map(([ssid, rssi]) => ({ ssid, rssi })))), "/api/wifi": q => { cfg().ssid = q.ssid; },
  "/demo/event": (q, b) => { const e = { title: b.title, at: b.t * 1000, color: b.color }, l = cfg().cfg.lead; clearTimeout(playT); if (!l) return remind(e, 0); remind(e, l); playT = setTimeout(() => { if (FACE.card && FACE.card.title === e.title) remind(e, 0); }, 3800); },
  "/demo/themes": themes,
  "/demo/theme": (q, b) => { if (b.off) { FACE.status = null; clearShow(); say("Status off."); } else if (b.style) { wear(b.style); say(b.style === "eyes" ? "Back to the original eyes." : "New character. Try shaking it."); } else { FACE.status = b.stat !== undefined ? { ...STATS[b.stat] } : { text: String(b.text).slice(0, 18), color: b.color, prop: "" }; wear(FACE.style); say(FACE.status.text + ". Everyone at your desk can see it."); } return themes(); },
  "/demo/picture": async (q, b) => { const film = b.type === "image/gif" ? AVATARS.gif(b.buf, 150) : await AVATARS.picture(new Blob([b.buf], { type: b.type })), id = "pic" + (pics.length + 1); FACE.pics[id] = film; pics.push([id, b.name]); wear(id); say("That is your character on Dokira."); return themes(); },
  "/demo/ready": () => { ready = true; if (open) post({ open }); open = ""; }
};
addEventListener("message", async e => {
  const m = e.data; if (!m || !m.dokiraCall || e.source !== frame.contentWindow) return;
  try { const f = Object.hasOwn(API, m.path) && API[m.path]; if (!f) throw new Error("unknown request"); const data = await f(m.params || {}, m.body); post({ id: m.id, data: data === undefined ? { ok: true } : data }); } catch (x) { post({ id: m.id, err: x.message || "failed" }); }
});
P.open = t => { if (ready) post({ open: t }); else open = t; };
let pushT = 0; P.ui = () => { if (U.tab !== "app") return; if (!frame.src) frame.src = frame.dataset.src; clearTimeout(pushT); pushT = setTimeout(() => { snap(); post({ push: 1 }); }, 120); };
// the live mirror: a small picture of the real screen, only while the phone is on show
const shot = document.createElement("canvas"); shot.width = shot.height = 240; function snap() { shot.getContext("2d").drawImage(FACE.cv, 0, 0, 240, 240); faceUrl = shot.toDataURL("image/jpeg", .8); }
P.start = () => { FACE.h24 = cfg().cfg.clock24; V.tilt = cfg().tilt; if (U.tab === "app") P.ui(); };
let wasKind = ""; setInterval(() => { const k = FACE.kind + FACE.asleep; if (k !== wasKind) { wasKind = k; P.ui(); } }, 300);
boot();
}
