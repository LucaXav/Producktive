// Procedural duck sounds via Web Audio (no audio files). The angry alert is a
// few LOUD descending quacks layered over a low growl, so it really nags you.
let ctx = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function brownNoise(c, seconds) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.02 * w) / 1.02;
    d[i] = last * 3.2;
  }
  return buf;
}

// one nasal, buzzy, descending quack
function quack(at, gain = 0.9) {
  const c = ac();
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(520, at);
  osc.frequency.exponentialRampToValueAtTime(300, at + 0.16);
  const band = c.createBiquadFilter(); // nasal honk formant
  band.type = "bandpass";
  band.frequency.value = 1100;
  band.Q.value = 6;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
  osc.connect(band).connect(g).connect(c.destination);
  osc.start(at);
  osc.stop(at + 0.24);
}

function growl(at) {
  const c = ac();
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(85, at);
  osc.frequency.exponentialRampToValueAtTime(52, at + 0.6);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 480;
  lp.Q.value = 5;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.5, at + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
  const noise = c.createBufferSource();
  noise.buffer = brownNoise(c, 0.6);
  noise.connect(lp).connect(g).connect(c.destination);
  osc.connect(lp);
  osc.start(at);
  osc.stop(at + 0.6);
  noise.start(at);
  noise.stop(at + 0.6);
}

// the angry alert: loud triple quack + a growl underneath
export function angrySound() {
  const c = ac();
  const t = c.currentTime;
  growl(t);
  quack(t + 0.0, 1.0);
  quack(t + 0.26, 1.0);
  quack(t + 0.52, 0.95);
}
