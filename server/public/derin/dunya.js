// Dünya: deniz tabanı, kayalar, otlar, batık, bot.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { malzeme, U } from './su.js';
export const rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
const H = new Float32Array(65536).map(() => rng());
const hs = (x, y) => H[((x & 255) << 8) | (y & 255)];
const vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v; };
const fbm = (x, y) => vn(x, y) * .53 + vn(x * 2.1 + 7, y * 2.1) * .27 + vn(x * 4.3, y * 4.3 + 3) * .13 + vn(x * 9, y * 9) * .07;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const BATIK = { x: 0, z: -76, y: -24.6, L: 44, En: 4.3 };
export function taban(x, z) {
  const dal = (fbm(x * .03 + 3, z * .03) - .5) * 16;
  let y = -9.5 - ss(-16, -58, z + dal * .5) * 17.5;
  const d = Math.hypot(x, z + 38); const dogal = ss(-20, -30, z) * (1 - ss(-46, -58, z)); // kanyon
  const yan = Math.abs(x - Math.sin(z * .13) * 5); y += dogal * (ss(4.2, 9, yan) * (9 + fbm(x * .08, z * .08) * 7) * (1 - ss(16, 30, yan)) - 1.5);
  const batik = 1 - ss(12, 26, Math.hypot(x * .55, z - BATIK.z)); y = y * (1 - batik) + (-27.2 + (fbm(x * .1, z * .1) - .5)) * batik;
  y += (fbm(x * .055, z * .055) - .5) * 5.5 * (1 - batik * .8) + (fbm(x * .3, z * .3) - .5) * .9;
  return Math.min(y + ss(62, 84, d) * 14, -2.6);
}
export function normalAt(x, z) { const e = .6; return new T.Vector3(taban(x - e, z) - taban(x + e, z), 2 * e, taban(x, z - e) - taban(x, z + e)).normalize(); }
function zemin(t) {
  const B = 190, N = 170, g = new T.PlaneGeometry(B, B, N, N); g.rotateX(-Math.PI / 2); g.translate(0, 0, -38); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, taban(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  return new T.Mesh(g, malzeme({ zemin: 1, map: t.kum, nor: t.kum_n, map2: t.tas, nor2: t.tas_n, par: .03 }));
}
function parcala(geo) { // tek modeldeki kayaları ayrı ayrı geometrilere böl
  geo = geo.index ? geo : geo; const p = geo.attributes.position, ix = geo.index.array, par = Array.from({ length: p.count }, (_, i) => i), f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, anahtar = new Map();
  for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 500)).join(); if (anahtar.has(k)) par[f(i)] = f(anahtar.get(k)); else anahtar.set(k, i); }
  for (let i = 0; i < ix.length; i += 3) { par[f(ix[i])] = f(ix[i + 1]); par[f(ix[i + 1])] = f(ix[i + 2]); }
  const gr = new Map(); for (let i = 0; i < ix.length; i += 3) { const k = f(ix[i]); if (!gr.has(k)) gr.set(k, []); gr.get(k).push(ix[i], ix[i + 1], ix[i + 2]); }
  return [...gr.values()].filter(a => a.length > 90).map(a => { let g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) g.setAttribute(n, geo.attributes[n]); g.setIndex(a); g = g.toNonIndexed(); g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); const k = 2 / Math.max(s.x, s.z); g.scale(k, k, k); g.computeBoundingSphere(); return g; });
}
function kayalar(t, geo) {
  const G = new T.Group(), ps = parcala(geo), m = malzeme({ map: t.kaya, nor: t.kaya_n, renk: 0xe8e6dc, par: .12, kabart: 1.3 }), o = new T.Object3D(), liste = ps.map(() => []);
  for (let i = 0, d = 0; i < 230 && d < 4000; d++) {
    const x = (rng() - .5) * 130, z = 30 - rng() * 135, k = fbm(x * .09 + 40, z * .09); if (k < .5 || Math.hypot(x, z) < 5 || (Math.abs(x) < 7 && Math.abs(z - BATIK.z) < 24)) continue;
    const s = .35 + Math.pow(rng(), 2.6) * 3.4; if (Math.abs(x) < 6 && z < -16 && z > -60 && s > .9) continue;
    o.position.set(x, taban(x, z) + s * .12, z); o.rotation.set((rng() - .5) * .5, rng() * 6.28, (rng() - .5) * .5); o.scale.set(s, s * (.8 + rng() * .5), s); o.updateMatrix(); liste[i % ps.length].push(o.matrix.clone()); i++;
  }
  ps.forEach((g, i) => { if (!liste[i].length) return; const im = new T.InstancedMesh(g, m, liste[i].length); liste[i].forEach((a, j) => im.setMatrixAt(j, a)); im.computeBoundingSphere(); G.add(im); }); return G;
}
function otlar(t) {
  const a = new T.PlaneGeometry(.5, 1, 1, 3); a.translate(0, .48, 0); const g = mergeGeometries([a, a.clone().rotateY(1.05), a.clone().rotateY(2.1)]);
  const m = malzeme({ map: t.ot, renk: new T.Color(9.5, 9.5, 6), kesik: 1, sallan: 1, side: T.DoubleSide, par: 0 }), M = [], o = new T.Object3D();
  for (let d = 0; M.length < 2600 && d < 30000; d++) { const x = (rng() - .5) * 90, z = 28 - rng() * 62; if (fbm(x * .11, z * .11 + 90) < .55 || normalAt(x, z).y < .86) continue; const s = .55 + rng() * .75; o.position.set(x, taban(x, z) - .03, z); o.rotation.y = rng() * 6.28; o.scale.set(s * 1.2, s, s * 1.2); o.updateMatrix(); M.push(o.matrix.clone()); }
  const G = new T.Group(), k = new Map(); for (const a of M) { const q = Math.floor(a.elements[12] / 23) + ',' + Math.floor(a.elements[14] / 21); (k.get(q) || k.set(q, []).get(q)).push(a); } // bölgelere ayır: görünmeyen çizilmez
  for (const l of k.values()) { const im = new T.InstancedMesh(g, m, l.length); l.forEach((a, i) => im.setMatrixAt(i, a)); im.computeBoundingSphere(); G.add(im); } return G;
}
const kut = (w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1))); return g; };
export const boru = (a, b, r, r2 = r, n = 10) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r2, r, d.length(), n); g.applyMatrix4(new T.Matrix4().compose(A.addScaledVector(d, .5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); return g; };
const birles = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
const en = t => BATIK.En * Math.pow(Math.sin(Math.PI * Math.min(1, .5 * Math.pow(Math.min(t, 1), .75) + .0) * 1), .7) * (t > .85 ? 1 - (t - .85) * 1.6 : 1); // t: 0 pruva, 1 kıç
export const batikEn = z => en(Math.min(1, Math.max(.001, (z + BATIK.L / 2) / BATIK.L)));
function duvar(w, h, pen) { const s = new T.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(a => new T.Vector2(...a))); for (const [x, y, a, b] of pen) s.holes.push(new T.Path([[x, y], [x, y + b], [x + a, y + b], [x + a, y]].map(q => new T.Vector2(...q)))); return new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); }
function kabin(w, h, d, x, y, z, n) { // pencereli kabin
  const pw = (W, k) => Array.from({ length: k }, (_, i) => [-W / 2 + W * (i + .5) / k - .32, h * .45, .64, .7]), l = [];
  const f = duvar(w, h, pw(w, n)); f.translate(0, 0, d / 2 - .1); const b = duvar(w, h, [[-.45, .05, .9, 1.8]]); b.translate(0, 0, -d / 2); const s = duvar(d, h, pw(d, Math.max(2, Math.round(d / 1.5)))); const s1 = s.clone().rotateY(Math.PI / 2); s1.translate(w / 2 - .1, 0, 0); const s2 = s.clone().rotateY(Math.PI / 2); s2.translate(-w / 2, 0, 0);
  l.push(f, b, s1, s2, kut(w + .5, .1, d + .5, 0, h, 0)); return l.map(g => g.translate(x, y, z));
}
function batik(t) {
  const G = new T.Group(), L = BATIK.L, l = [], NS = 90, NR = 44, P = [];
  const n = (i, j) => { const a = i / NS, s = j / NR * 2 - 1, e = en(Math.max(a, .001)), as = Math.abs(s), kes = Math.pow(ss(0, .3, a), .8), x = Math.sign(s) * e * (as < .45 ? Math.pow(as / .45, 1 / (1 + kes * 1.4)) * (.55 + .25 * kes) : (.55 + .25 * kes) + (.45 - .25 * kes) * ss(.45, 1, as)); const borda = 1.2 * Math.pow(1 - a, 3); return [x, -3.6 + (as < .3 ? 0 : Math.pow((as - .3) / .7, 1.15) * (4.2 + borda)) + (1 - ss(0, .12, a)) * .0, a * L - L / 2 - (as) * (1 - ss(0, .15, a)) * 1.6]; };
  const pat = (x, y, z) => Math.hypot(z - 3, (y + .9) * 1.15) + vn(z * 1.7, y * 1.7) * 1.5 < 2.7 && x > 0 || Math.hypot(z + 11, y + 1.6) + vn(z * 2, y * 2 + 9) * 1.2 < 1.7 && x < 0;
  const uv = []; for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = n(i, j), b = n(i + 1, j), c = n(i + 1, j + 1), d = n(i, j + 1), m = [0, 1, 2].map(k => (a[k] + c[k]) / 2); if (pat(...m)) continue; P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let k = 0; k < 6; k++) uv.push(0, 0); }
  const h = new T.BufferGeometry(); h.setAttribute('position', new T.Float32BufferAttribute(P, 3)); h.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); h.computeVertexNormals(); l.push(h);
  { const k = kut(BATIK.En * 1.55, 3.6, .15, 0, -1.4, L / 2); l.push(k); }
  for (let i = 0; i < NS; i++) { const a = (i + .5) / NS, z = a * L - L / 2, e = en(a) * .985; const amb = (z > -9 && z < -3.5) || (z > 13 && z < 17), y = .45 + .9 * Math.pow(1 - a, 3); if (amb) { l.push(kut(e - 1.9, .1, L / NS + .02, -(e + 1.9) / 2, y, z), kut(e - 1.9, .1, L / NS + .02, (e + 1.9) / 2, y, z)); } else l.push(kut(e * 2, .1, L / NS + .02, 0, y, z)); }
  for (const [a, b] of [[-9, -3.5], [13, 17]]) l.push(kut(4, .6, .1, 0, .75, a), kut(4, .6, .1, 0, .75, b), kut(.1, .6, b - a, -1.95, .75, (a + b) / 2), kut(.1, .6, b - a, 1.95, .75, (a + b) / 2));
  l.push(...kabin(5.6, 2.5, 8, 0, .5, 4.5, 4), ...kabin(4.8, 2.4, 5, 0, 3.05, 3.4, 4), kut(3.4, .9, .1, 0, 5.9, 1.3));
  l.push(boru([0, 3, 8.2], [0, 6.6, 8.9], 1.05, .95, 22), boru([0, 6.3, 8.85], [0, 6.75, 8.93], 1.12, 1.12, 22));
  l.push(boru([0, 5.5, 3.6], [.2, 12, 4.4], .17, .08), boru([-1.7, 9, 4], [1.9, 9.1, 4.1], .05), boru([-1.2, 10.4, 4.2], [1.4, 10.5, 4.3], .04), boru([0, 5.5, 5.6], [.15, 9.6, 4.2], .06), kut(1.7, .28, .3, .1, 11, 4.3, 0, .5));
  l.push(boru([0, .6, -13], [0, 1.5, -13], 1.25, 1.15, 20), kut(2, 1.25, 2.4, 0, 2.1, -12.8), kut(1.6, .8, .3, 0, 2.1, -14.1, .3), boru([0, 2.2, -14], [.25, 3.1, -18.4], .15, .10, 14), boru([.24, 3.05, -18.1], [.26, 3.15, -18.6], .15, .15, 14)); // top
  l.push(boru([0, .6, 11.6], [0, 5.6, 11.4], .2, .14), boru([0, 1.4, 11.7], [1.6, 4.8, 17.6], .12, .08), boru([0, 5.5, 11.4], [1.6, 4.8, 17.6], .025)); // vinç
  l.push(boru([-1.1, .4, 19.6], [-1.1, 1.1, 19.6], .16), boru([1.1, .4, 19.6], [1.1, 1.1, 19.6], .16), kut(.9, .6, 1.2, 0, .8, -19), boru([-.9, .9, -18.6], [.9, .9, -18.6], .3, .3, 14));
  for (const y of [-1]) { l.push(boru([0, -2.4, 21], [0, -2.4, 23.2], .14)); for (let i = 0; i < 4; i++) l.push(kut(.5, 1.15, .07, Math.sin(i * 1.571) * .62, -2.4 + Math.cos(i * 1.571) * .62, 23, 0, .5, -i * 1.571)); l.push(kut(.12, 2.6, 1.3, 0, -2, 24.1)); } // pervane, dümen
  for (const s of [-1, 1]) { let o = null; for (let i = 3; i < 41; i++) { const a = i / 41, z = a * L - L / 2, x = s * (en(a) - .1), y = .5 + .9 * Math.pow(1 - a, 3), kop = vn(i * .7, s * 3 + 9) < .33; if (!kop) { l.push(boru([x, y, z], [x, y + 1, z], .028, .028, 5)); if (o) l.push(boru(o, [x, y + 1, z], .028, .028, 5), boru([o[0], o[1] - .5, o[2]], [x, y + .5, z], .02, .02, 5)); } o = kop ? null : [x, y + 1, z]; } }
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (4 + rng() * 5), z = (rng() - .5) * 40; l.push(kut(.3 + rng() * 1.8, .06 + rng() * .1, .3 + rng() * 1.5, x, -2.6 + rng() * .5, z, rng() - .5, rng() * 6, rng() - .5)); }
  const m = new T.Mesh(birles(l), malzeme({ uceksen: 1, olcek: .21, map: t.pas, nor: t.pas_n, map2: t.tas, par: .22, side: T.DoubleSide, kabart: 1.4 })); G.add(m);
  G.position.set(BATIK.x, BATIK.y, BATIK.z); G.rotation.set(.035, .28, .20); G.updateMatrixWorld(true); return G;
}
function bot(t) { // şişme bot (RIB)
  const G = new T.Group(), y = .18, c = new T.CatmullRomCurve3([[-1, y, 2.6], [-1.05, y, 1], [-1.03, y, -1], [-.72, y + .12, -2.3], [0, y + .3, -2.95], [.72, y + .12, -2.3], [1.03, y, -1], [1.05, y, 1], [1, y, 2.6]].map(a => new T.Vector3(...a)));
  const ka = malzeme({ renk: 0x23272a, par: .35 }), gr = malzeme({ renk: 0x6b7377, par: .3 }); const uc = s => new T.SphereGeometry(.27, 16, 12).translate(s, y, 2.6);
  G.add(new T.Mesh(birles([new T.TubeGeometry(c, 70, .27, 16), uc(-1), uc(1), kut(.5, 1.0, .7, 0, .75, .5), kut(.45, .75, .5, 0, .75, 2.75), kut(.18, .9, .25, 0, 0, 2.95), boru([-.8, .3, 1.7], [-.8, 1.9, 1.9], .03), boru([.8, .3, 1.7], [.8, 1.9, 1.9], .03), boru([-.8, 1.9, 1.9], [.8, 1.9, 1.9], .03), ...[0, 1, 2].map(i => kut(.1, .24, .02, Math.sin(i * 2.09) * .12, -.42 + Math.cos(i * 2.09) * .12, 3.08, 0, .5, -i * 2.09))]), ka));
  const v = []; const k = [[0, -.42, 2.6], [0, -.42, -1], [0, -.05, -2.7]], s = q => [[q * .85, .05, 2.6], [q * .85, .05, -1], [q * .1, .2, -2.8]]; for (const q of [1, -1]) { const e = s(q); for (let i = 0; i < 2; i++) { const [a, b, c2, d] = [k[i], k[i + 1], e[i + 1], e[i]]; v.push(...(q > 0 ? [a, b, c2, a, c2, d] : [a, c2, b, a, d, c2]).flat()); } } v.push(-.85, .05, 2.6, 0, -.42, 2.6, .85, .05, 2.6);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); const m = new T.Mesh(g, gr); m.material.side = T.DoubleSide; G.add(m); return G;
}
export function dunya(sahne, t, kayaGeo) {
  const w = { zemin: zemin(t), kaya: kayalar(t, kayaGeo), ot: otlar(t), batik: batik(t), bot: bot(t) }; for (const k in w) sahne.add(w[k]);
  const ip = new T.Mesh(boru([1.2, 0, -2.4], [2.2, taban(2.2, -4), -4], .012, .012, 5), malzeme({ renk: 0xd8c9a0 })); sahne.add(ip);
  w.batikTers = w.batik.matrixWorld.clone().invert(); return w;
}
const lp = new T.Vector3();
export function carpis(w, p, r = .55) { // konumu zemin, batık ve sınır dışına iter; batığa değdiyse true
  let deg = false; const m = Math.hypot(p.x, p.z + 38); if (m > 70) { p.x *= 70 / m; p.z = (p.z + 38) * 70 / m - 38; }
  lp.copy(p).applyMatrix4(w.batikTers); const kutu = (x, y0, y1, z0, z1) => { const dx = x + r - Math.abs(lp.x), a = lp.y - y0 + r, b = y1 + r - lp.y, c = lp.z - z0 + r, d = z1 + r - lp.z, k = Math.min(dx, a, b, c, d); if (k <= 0) return; deg = true; if (k === dx) lp.x += Math.sign(lp.x || 1) * dx; else if (k === b) lp.y += b; else if (k === a) lp.y -= a; else if (k === c) lp.z -= c; else lp.z += d; };
  kutu(batikEn(lp.z), -3.6, .5 + .9 * Math.pow(1 - Math.min(1, Math.max(0, (lp.z + 22) / 44)), 3), -23, 22); kutu(2.8, .5, 3, .5, 8.5); kutu(2.4, 3, 5.5, .9, 5.9); kutu(1.1, 3, 6.8, 7.6, 10); kutu(1.1, .5, 2.8, -14.2, -11.6);
  if (deg) p.copy(lp.applyMatrix4(w.batik.matrixWorld)); const y = taban(p.x, p.z) + r; if (p.y < y) p.y = y; return deg;
}
