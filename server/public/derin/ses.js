// Tüm sesler tarayıcıda üretilir; ses dosyası yoktur.
let A, ana, gur, motor, motorG, ugul, ugulG;
export function basla() {
  if (A) { A.resume(); return; } A = new (window.AudioContext || window.webkitAudioContext)(); ana = A.createDynamicsCompressor(); const m = A.createGain(); m.gain.value = .9; ana.connect(m).connect(A.destination);
  gur = A.createBuffer(1, A.sampleRate * 4, A.sampleRate); const d = gur.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .1; d[i] = b * 1.6 + (Math.random() * 2 - 1) * .12; }
  const s = A.createBufferSource(); s.buffer = gur; s.loop = true; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 240; const g = A.createGain(); g.gain.value = .32; s.connect(f).connect(g).connect(ana); s.start();
  motorG = A.createGain(); motorG.gain.value = 0; const mf = A.createBiquadFilter(); mf.type = 'lowpass'; mf.frequency.value = 900; motor = [0, 1, 2].map(i => { const o = A.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = 80; const q = A.createGain(); q.gain.value = [.10, .22, .1][i]; o.connect(q).connect(mf); o.start(); return o; }); mf.connect(motorG).connect(ana);
  ugulG = A.createGain(); ugulG.gain.value = 0; ugul = [41, 43.6, 61.5].map(h => { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(ugulG); o.start(); return o; }); const uf = A.createBiquadFilter(); uf.type = 'lowpass'; uf.frequency.value = 190; ugulG.connect(uf).connect(ana);
}
const t = () => A.currentTime;
function gurultu(sure, f1, f2, sid, tip = 'lowpass', q = 1, g = 0, yon) { if (!A) return; const s = A.createBufferSource(); s.buffer = gur; s.loop = true; const f = A.createBiquadFilter(); f.type = tip; f.Q.value = q; const z = t() + g; f.frequency.setValueAtTime(f1, z); f.frequency.exponentialRampToValueAtTime(f2, z + sure); const v = A.createGain(); v.gain.setValueAtTime(.0001, z); v.gain.linearRampToValueAtTime(sid, z + sure * .08); v.gain.exponentialRampToValueAtTime(.0001, z + sure); s.connect(f).connect(v); cikis(v, yon); s.start(z, Math.random() * 3); s.stop(z + sure); }
function ton(f1, f2, sure, sid, tip = 'sine', g = 0, yon) { if (!A) return; const o = A.createOscillator(); o.type = tip; const z = t() + g; o.frequency.setValueAtTime(f1, z); o.frequency.exponentialRampToValueAtTime(f2, z + sure); const v = A.createGain(); v.gain.setValueAtTime(.0001, z); v.gain.linearRampToValueAtTime(sid, z + .01); v.gain.exponentialRampToValueAtTime(.0001, z + sure); o.connect(v); cikis(v, yon); o.start(z); o.stop(z + sure); }
function cikis(v, yon) { if (yon === undefined) return v.connect(ana); const p = A.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, yon)); v.connect(p).connect(ana); }
export const scooter = h => { if (!A) return; motorG.gain.setTargetAtTime(h > .02 ? .1 + h * .28 : 0, t(), .08); motor.forEach((o, i) => o.frequency.setTargetAtTime([62, 124, 251][i] * (.6 + h * 1.2), t(), .12)); };
export const gerilim = k => { if (A) { ugulG.gain.setTargetAtTime(k * .16, t(), .7); } };
export const nefes = al => { gurultu(al ? 1.5 : 1.9, al ? 700 : 420, al ? 1500 : 220, al ? .13 : .1, 'bandpass', 1.4); };
export const kalp = s => { ton(62, 38, .16, .55 * s); ton(54, 34, .18, .4 * s, 'sine', .22); };
export const atis = () => { gurultu(.09, 5000, 700, .8, 'bandpass', .8); ton(230, 50, .16, .7, 'triangle'); gurultu(.6, 1500, 160, .28); };
export const isabet = () => { ton(150, 45, .13, .9, 'square'); gurultu(.14, 1300, 200, .7); };
export const kaya = () => { ton(2100, 1200, .12, .22, 'triangle'); gurultu(.06, 5000, 2000, .3, 'highpass'); };
export const lastik = () => { gurultu(.25, 400, 1900, .22, 'bandpass', 5); };
export const kilit = () => { ton(900, 500, .05, .4, 'square'); ton(1500, 900, .05, .3, 'square', .06); };
export const bip = (y = 1) => ton(1250 * y, 1250 * y, .09, .16);
export const sonar = yon => { ton(1450, 1400, 1.1, .13, 'sine', 0, yon); };
export const tamam = () => [660, 880, 1320].forEach((f, i) => ton(f, f, .22, .16, 'sine', i * .11));
export const hamle = yon => { gurultu(1.5, 90, 900, 1.1, 'lowpass', 2, 0, yon); ton(48, 120, 1.2, .8, 'sawtooth', 0, yon); };
export const isir = () => { gurultu(.3, 2200, 150, 1.5); ton(90, 30, .4, 1, 'square'); };
export const patla = () => { ton(75, 18, 3.2, 1.6); gurultu(4.5, 1400, 40, 2.2); gurultu(7, 200, 40, 1.1, 'lowpass', 1, .3); };
export const yuzeyS = () => gurultu(.9, 2600, 500, .5, 'bandpass', .5);
