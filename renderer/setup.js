// Home / pond window: set the grace time, watch your pond grow, start a session,
// and show the win screen. The reward grows lily pads on the pond.
const $ = (id) => document.getElementById(id);

// preset water positions for lily pads (percent of the hero box)
const SPOTS = [
  [30, 72], [46, 80], [62, 70], [22, 84], [54, 62], [70, 82],
  [38, 64], [78, 70], [16, 70], [66, 58], [48, 88], [34, 82], [74, 88],
];

function renderPads(n) {
  $("count").textContent = `🪷 ${n}`;
  const pads = $("pads");
  pads.innerHTML = "";
  for (let i = 0; i < Math.min(n, SPOTS.length); i++) {
    const s = document.createElement("span");
    s.textContent = i % 4 === 0 ? "🪷" : "🍃";
    s.style.left = SPOTS[i][0] + "%";
    s.style.top = SPOTS[i][1] + "%";
    s.style.animationDelay = (i % 5) * 0.4 + "s";
    pads.appendChild(s);
  }
}

async function init() {
  const s = await window.home.getState();
  $("mins").value = Math.round(s.idleSeconds / 60);
  $("minsVal").textContent = `${$("mins").value} min`;
  $("sound").checked = s.soundOn;
  $("swear").checked = !s.cleanMode;
  renderPads(s.garden || 0);

  $("mins").addEventListener("input", () => ($("minsVal").textContent = `${$("mins").value} min`));
  $("start").addEventListener("click", () => {
    $("win").classList.add("hidden");
    window.home.start({
      idleSeconds: Math.max(60, Number($("mins").value) * 60),
      soundOn: $("sound").checked,
      cleanMode: !$("swear").checked,
    });
  });
}

window.home.onCelebrate((data) => {
  renderPads(data.garden);
  const win = $("win");
  win.classList.remove("hidden");
  win.innerHTML = `<h2>Nice work 🎉</h2><p>You focused ${data.minutes} min. Your pond grew ${data.plants} lily pad${data.plants === 1 ? "" : "s"}.</p>`;
});

init();
