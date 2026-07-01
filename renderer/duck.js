// The duck's brain. All activity clips are preloaded and stacked; switching just
// toggles which one is visible + playing (no src swap, so no black/white flash).
// He only speaks when he's angry. Click to switch activity, drag to move him.
import { SCOLD, RELIEF, POKE, pick } from "./lines.js";
import { angrySound } from "./sound.js";

const stage = document.getElementById("stage");
const bubble = document.getElementById("bubble");
const vids = {};
document.querySelectorAll("#duck video").forEach((v) => (vids[v.dataset.clip] = v));

const ROTATION = ["chill", "fish", "work", "sleep", "cycle", "waddle", "coffee", "stretch"];
let cfg = { soundOn: true, cleanMode: false, idleSeconds: 300, corner: "br" };
let current = "chill";
let angry = false;
let lastMove = Date.now();
let activeSeconds = 0;
let scoldAt = 0;
let actTimer = null;
let dragging = false, moved = false, offX = 0, offY = 0, downX = 0, downY = 0;

window.pet.onConfig((c) => { cfg = { ...cfg, ...c }; placeCorner(cfg.corner); });
window.pet.onCelebrate(() => {
  angry = false;
  clearTimeout(actTimer);
  play("chill");
  actTimer = setTimeout(rotate, 4000);
});

function placeCorner(corner) {
  const v = corner || "br";
  stage.style.top = v[0] === "t" ? "12px" : "auto";
  stage.style.bottom = v[0] === "b" ? "12px" : "auto";
  stage.style.left = v[1] === "l" ? "20px" : "auto";
  stage.style.right = v[1] === "r" ? "20px" : "auto";
}

// show + play one clip, pause the rest (all are preloaded)
function play(name) {
  const next = vids[name];
  if (!next || current === name) return;
  Object.values(vids).forEach((v) => { if (v !== next) { v.classList.remove("on"); v.pause(); } });
  next.classList.add("on");
  next.play().catch(() => {});
  current = name;
}

let bubbleTimer;
function say(text, ms = 2800) {
  bubble.textContent = text;
  bubble.classList.add("show");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove("show"), ms);
}

function roar() {
  if (cfg.soundOn) try { angrySound(); } catch {}
}

function rotate() {
  clearTimeout(actTimer);
  if (!angry) play(pick(ROTATION));
  actTimer = setTimeout(rotate, 60000 + Math.random() * 70000);
}

function cycleActivity() {
  clearTimeout(actTimer);
  let next;
  do { next = pick(ROTATION); } while (next === current);
  play(next);
  actTimer = setTimeout(rotate, 60000 + Math.random() * 70000);
}

function goAngry() {
  angry = true;
  clearTimeout(actTimer);
  play("angry");
  say(pick(cfg.cleanMode ? SCOLD.clean : SCOLD.spicy));
  roar();
  scoldAt = 0;
}

function calmDown() {
  angry = false;
  play("chill"); // back to chilling, no text
  actTimer = setTimeout(rotate, 4000);
}

// drag to move + click to switch activity (no text bubble on click)
stage.addEventListener("mousedown", (e) => {
  dragging = true; moved = false;
  const r = stage.getBoundingClientRect();
  offX = e.clientX - r.left; offY = e.clientY - r.top;
  downX = e.clientX; downY = e.clientY;
  window.pet.setIgnore(false);
});
document.addEventListener("mousemove", (e) => {
  lastMove = Date.now();
  if (dragging) {
    if (Math.abs(e.clientX - downX) > 4 || Math.abs(e.clientY - downY) > 4) moved = true;
    stage.style.left = e.clientX - offX + "px";
    stage.style.top = e.clientY - offY + "px";
    stage.style.right = "auto"; stage.style.bottom = "auto";
    return;
  }
  const r = stage.getBoundingClientRect();
  const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  window.pet.setIgnore(!over);
});
window.addEventListener("mouseup", () => {
  if (!dragging) return;
  dragging = false;
  if (!moved && !angry) cycleActivity(); // a tap just switches activity, silently
});

// one-second heartbeat: idle -> angry, return -> calm, track active time
setInterval(() => {
  const idle = (Date.now() - lastMove) / 1000;
  if (idle < 3) {
    activeSeconds += 1;
    if (activeSeconds % 10 === 0) window.pet.report(activeSeconds);
  }
  if (!angry && idle >= cfg.idleSeconds) goAngry();
  else if (angry && idle < 1.5) calmDown();
  else if (angry) {
    scoldAt += 1;
    if (scoldAt % 6 === 0) { say(pick(cfg.cleanMode ? SCOLD.clean : SCOLD.spicy)); roar(); }
  }
}, 1000);

placeCorner(cfg.corner);
vids.chill.play().catch(() => {});
actTimer = setTimeout(rotate, 60000 + Math.random() * 40000);
window.pet.ready();
