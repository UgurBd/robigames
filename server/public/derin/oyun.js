import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U, malzeme, arkaplan, yuzey, isinlar, tanecik, Puf, maske } from './su.js';
import { dunya, taban, carpis, boru, BATIK } from './dunya.js';
import * as S from './ses.js';

const $ = i => document.getElementById(i), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), kis = (x, a, b) => Math.min(b, Math.max(a, x)), rs = (a, b) => a + Math.random() * (b - a);
const ayar = Object.assign({ keskin: 0, hiz: 1, karart: 1, sol: 0 }, JSON.parse(localStorage.getItem('derin') || '{}')); const kaydet = () => localStorage.setItem('derin', JSON.stringify(ayar));
const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(innerWidth, innerHeight); r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor'); $('sahne').append(r.domElement);
const sahne = new T.Scene(), kam = new T.PerspectiveCamera(75, innerWidth / innerHeight, .04, 400), rig = new T.Group(); rig.add(kam); sahne.add(rig); kam.rotation.order = 'YXZ';
addEventListener('resize', () => { if (r.xr.isPresenting) return; kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight); });
const mas = maske(); kam.add(mas); const puf = new Puf(); sahne.add(arkaplan(), yuzey(), isinlar(), tanecik(), puf.mesh);

// ---------- yükleme ----------
const tl = new T.TextureLoader(), gl = new GLTFLoader(); let yuk = 0; const say = p => p.then(x => (yuk++, $('yuk').style.width = yuk / 17 * 100 + '%', x));
const dk = (n, srgb, tekrar = true) => say(tl.loadAsync(`varlik/${n}.webp`)).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (n.startsWith('kaya')) t.flipY = false; return t; });
const ad = ['kum', 'tas', 'kaya', 'ot', 'pas', 'kum_n', 'tas_n', 'kaya_n', 'pas_n', 'kostik', 'dalga'];
const [td, ...md] = await Promise.all([Promise.all(ad.map((n, i) => dk(n, i < 5, n !== 'ot'))), ...['kopekbaligi', 'levrek', 'mercan', 'suru', 'kayalar'].map(n => say(gl.loadAsync(`varlik/${n}.glb`)))]);
const t = Object.fromEntries(ad.map((n, i) => [n, td[i]])); U.uKostik.value = t.kostik; U.uDalga.value = t.dalga;
const agBul = g => { let m; g.traverse(o => { if (o.isMesh && !m) m = o; }); return m; }; const [gKB, gLev, gMer, gSuru, gKaya] = md;
const w = dunya(sahne, t, agBul(gKaya.scene).geometry);

// ---------- ekipman ----------
const siyah = malzeme({ renk: 0x2c3236, par: .5 }), gri = malzeme({ renk: 0x596066, par: .8 }), celik = malzeme({ renk: 0xb9c2c6, par: 1 }), turuncu = malzeme({ renk: 0xff5a10, par: .3 }), eldiven = malzeme({ renk: 0x2b3338, par: .12 }), lastikM = malzeme({ renk: 0x7a4a12, par: .2 });
const ag = (l, m) => new T.Mesh(mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g)), m), kt = (a, b, c, x, y, z, rx = 0) => new T.BoxGeometry(a, b, c, 1, 1, 1).rotateX(rx).translate(x, y, z), kp = (a, l, x, y, z, rx = 0, rz = 0) => new T.CapsuleGeometry(a, l, 6, 12).rotateX(rx).rotateZ(rz).translate(x, y, z);
function el(ay) { const g = ag([kp(.036, .05, .004 * ay, -.045, .055, -.25), ...[0, 1, 2, 3].flatMap(i => [kp(.0115, .03, .004 * ay, -.022 - i * .023, .008 + i * .005, 0, Math.PI / 2), kp(.0115, .026, .026 * ay, -.022 - i * .023, .028 + i * .005, Math.PI / 2)]), kp(.0125, .04, -.026 * ay, -.012, .032, Math.PI / 2 - .3), boru([.004 * ay, -.07, .09], [.012 * ay, -.16, .34], .036, .05, 14)], eldiven); return g; }
const tufek = new T.Group(); { // zıpkın tüfeği: karbon gövde, çift lastik, çelik şiş
  tufek.add(ag([boru([0, .018, .06], [0, .018, -.92], .0165, .0165, 16), kt(.03, .11, .04, 0, -.05, .035, -.22), kt(.036, .05, .16, 0, .005, .03), kt(.042, .046, .05, 0, .02, -.93), kt(.012, .008, .07, 0, -.045, -.012), kt(.03, .03, .1, 0, .015, .14)], siyah), el(1));
  tufek.add(ag([boru([0, -.03, -.16], [0, -.03, -.32], .019, .019, 16)], gri), ag([boru([0, -.03, -.32], [0, -.03, -.345], .024, .024, 16)], celik)); // fener
  const isik = new T.Mesh(new T.CircleGeometry(.02, 20), new T.MeshBasicMaterial({ color: 0xffffff })); isik.position.set(0, -.03, -.347); isik.rotation.y = Math.PI; tufek.add(isik); tufek.userData.isik = isik;
}
const gergin = ag([-1, 1].map(s => boru([s * .021, .02, -.93], [s * .008, .038, -.2], .006, .006, 8)), lastikM), gevsek = ag([-1, 1].map(s => boru([s * .021, .02, -.93], [s * .045, -.06, -.62], .008, .008, 8)), lastikM); tufek.add(gergin, gevsek);
const sis = ag([boru([0, 0, 0], [0, 0, -1.2], .0036, .0036, 8), boru([0, 0, -1.2], [0, 0, -1.25], .0036, .0004, 8), boru([0, .003, -1.12], [0, .017, -1.05], .0018, .0008, 5)], celik); sahne.add(sis);
const ipG = new T.BufferGeometry(); ipG.setAttribute('position', new T.BufferAttribute(new Float32Array(16 * 3), 3)); const ip = new T.Line(ipG, malzeme({ renk: 0xffffff, par: 0 })); ip.frustumCulled = false; sahne.add(ip); ipG.setAttribute('normal', new T.BufferAttribute(new Float32Array(48).fill(.57), 3)); ipG.setAttribute('uv', new T.BufferAttribute(new Float32Array(32), 2));
const scoot = new T.Group(); let pervane; { // sualtı scooter'ı (DPV)
  const G = new T.Group(); const gv = new T.LatheGeometry([[0, -.42], [.05, -.41], [.092, -.36], [.108, -.27], [.108, .02], [.085, .13], [.05, .19], [0, .2]].map(a => new T.Vector2(...a)), 28).rotateX(Math.PI / 2);
  G.add(new T.Mesh(gv, siyah), ag([new T.TorusGeometry(.145, .011, 10, 36).translate(0, 0, .17), new T.TorusGeometry(.145, .011, 10, 36).translate(0, 0, .22), kt(.012, .09, .05, 0, .1, .18), kt(.012, .09, .05, 0, -.1, .18), kt(.09, .012, .05, .1, 0, .18), kt(.09, .012, .05, -.1, 0, .18)], turuncu), ag([new T.TorusGeometry(.109, .004, 8, 36).translate(0, 0, -.2)], turuncu));
  pervane = ag([0, 1, 2].map(i => new T.BoxGeometry(.035, .11, .006).rotateY(.6).translate(0, .065, 0).rotateZ(i * 2.094)), gri); pervane.position.z = .2; G.add(pervane); G.position.set(0, -.13, -.2); scoot.add(G, el(-1));
  scoot.add(ag([kt(.03, .1, .035, 0, -.05, .03, -.2)], siyah));
}
const C = (gw, gh) => { const c = document.createElement('canvas'); c.width = gw; c.height = gh; const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; return [c.getContext('2d'), x]; };
const [gc, gT] = C(512, 300), gost = new T.Mesh(new T.PlaneGeometry(.155, .091), new T.MeshBasicMaterial({ map: gT, toneMapped: false })); gost.position.set(.0, .045, -.075); gost.rotation.x = -.75; { const k = new T.Mesh(new T.BoxGeometry(.168, .104, .014), siyah); k.position.z = -.009; gost.add(k); } scoot.add(gost);
const sagEl = new T.Group(), solEl = new T.Group(); sagEl.add(tufek); solEl.add(scoot); rig.add(sagEl, solEl);

// ---------- paneller ----------
class Panel { // VR'da da ekranda da ışınla seçilen menü
  constructor(gw, gh, en) { [this.g, this.t] = C(gw, gh); this.gw = gw; this.gh = gh; this.m = new T.Mesh(new T.PlaneGeometry(en, en * gh / gw), new T.MeshBasicMaterial({ map: this.t, transparent: true, toneMapped: false, depthTest: false, side: T.DoubleSide })); this.m.renderOrder = 60; this.m.visible = false; this.d = []; this.u = -1; sahne.add(this.m); }
  koy(p, yon) { this.m.position.copy(p); this.m.rotation.set(0, Math.atan2(yon.x, yon.z) + Math.PI, 0); this.m.visible = true; }
  ciz(f) { this.f = f; this.d = []; this.g.clearRect(0, 0, this.gw, this.gh); f(this.g, this); this.t.needsUpdate = true; }
  dugme(x, y, a, b, yazi, alt, is, renk = '#0fb5c9') { const i = this.d.length, s = this.u === i, g = this.g; this.d.push({ x, y, a, b, is }); g.fillStyle = s ? renk : 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(x, y, a, b, 16); g.fill(); g.strokeStyle = renk; g.lineWidth = 3; g.stroke(); g.textAlign = 'left'; g.fillStyle = s ? '#00171c' : '#eafcff'; g.font = '700 38px sans-serif'; g.fillText(yazi, x + 28, y + (alt ? 52 : b / 2 + 13)); if (alt) { g.font = '26px sans-serif'; g.fillStyle = s ? '#00303a' : '#9cc7d0'; g.fillText(alt, x + 28, y + 92); } }
  isin(ray) { if (!this.m.visible) return null; const h = ray.intersectObject(this.m)[0]; let u = -1; if (h) { const x = h.uv.x * this.gw, y = (1 - h.uv.y) * this.gh; u = this.d.findIndex(d => x > d.x && x < d.x + d.a && y > d.y && y < d.y + d.b); } if (u !== this.u) { this.u = u; if (u >= 0) S.bip(1.4); this.ciz(this.f); } return h; }
  sec() { if (this.m.visible && this.u >= 0) { const f = this.d[this.u].is; this.u = -1; S.kilit(); f(); return true; } }
}
const arka = (g, p, bas) => { g.fillStyle = 'rgba(2,20,28,.86)'; g.beginPath(); g.roundRect(4, 4, p.gw - 8, p.gh - 8, 28); g.fill(); g.strokeStyle = 'rgba(90,220,235,.5)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#eafcff'; g.textAlign = 'left'; g.font = '800 62px sans-serif'; g.fillText(bas, 44, 88); };
const menu = new Panel(1000, 860, 1.5), bilgi = new Panel(1000, 250, 1.1); bilgi.m.material.opacity = 0; let bilgiSure = 0;
const isinM = new T.Line(new T.BufferGeometry().setFromPoints([V(), V(0, 0, -3)]), new T.LineBasicMaterial({ color: 0x7ff2ff, transparent: true, opacity: .7 })); sagEl.add(isinM);
function mesaj(a, b = '', s = 5, renk = '#7ff2ff') { bilgi.ciz(g => { g.fillStyle = 'rgba(2,20,28,.72)'; g.beginPath(); g.roundRect(4, 4, 992, 242, 28); g.fill(); g.textAlign = 'center'; g.fillStyle = renk; g.font = '800 60px sans-serif'; g.fillText(a, 500, 100, 940); g.fillStyle = '#e4f6f9'; g.font = '40px sans-serif'; g.fillText(b, 500, 178, 940); }); const y = yon(); y.y = 0; y.normalize(); bilgi.koy(P.clone().addScaledVector(y, 2.1).add(V(0, .42, 0)), y); bilgiSure = s; }

// ---------- durum ----------
let hal = 'menu', mod = 'gorev', sure = 0, zaman = 1, hedefZaman = 1, can = 100, hava = 1, kg = 0, adet = 0, enBuyuk = 0, isirik = 0, atilan = 0, vuran = 0, patl = 0, geri = 0, kirmizi = 0, kor = 0, flas = 0, enDerin = 0, hizim = 0, scootHiz = 0, fener = true;
const P = V(0, -3.4, 4), yonV = V(), hareket = V(); const yon = () => kam.getWorldDirection(yonV).clone();
const cihaz = { sag: null, sol: null }; const titre = (k, g, ms) => { try { (cihaz[k]?.gamepad?.hapticActuators?.[0] || cihaz[k]?.gamepad?.vibrationActuator)?.pulse?.(kis(g, 0, 1), ms); } catch { } }; const titreHep = (g, ms) => { titre('sag', g, ms); titre('sol', g, ms); };
const batN = (x, y, z) => V(x, y, z).applyMatrix4(w.batik.matrixWorld);
const noktalar = [[2.0, 1.9, -13.2, 'Baş top'], [-3.0, 1.9, 4.5, 'Kaptan köşkü'], [1.2, 1.1, 19.2, 'Kıç güverte']].map(([x, y, z, isim]) => {
  const g = new T.Group(); g.position.copy(batN(x, y, z)); const b = ag([kt(.26, .09, .18, 0, 0, 0), kt(.2, .02, .12, 0, .055, 0)], siyah), l = new T.Mesh(new T.SphereGeometry(.018, 12, 8), new T.MeshBasicMaterial({ color: 0xff2a10 })); l.position.set(.08, .075, 0); b.visible = false; b.add(l);
  const h = new T.Mesh(new T.TorusGeometry(.32, .012, 8, 40), new T.MeshBasicMaterial({ color: 0x5dffb0, transparent: true, opacity: .8 })); g.add(b, h); g.visible = false; sahne.add(g); return { g, b, h, l, isim, k: 0, tamam: false, p: g.position };
});
const strob = new T.Mesh(new T.SphereGeometry(.09, 12, 8), new T.MeshBasicMaterial({ color: 0xbfffe0 })); strob.position.set(0, -.75, 0); sahne.add(strob);
const isaret = new T.Mesh(new T.ConeGeometry(.011, .045, 4).rotateX(Math.PI / 2).rotateX(Math.PI), new T.MeshBasicMaterial({ color: 0x5dffb0, toneMapped: false })); isaret.position.set(0, .125, -.08); scoot.add(isaret);
const top = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: 0, depthWrite: false })); top.visible = false; sahne.add(top);

// ---------- balıklar ----------
const mh = m => malzeme({ map: m.map, nor: m.normalMap, par: .5, kabart: 1.1, side: T.DoubleSide });
const tur = [{ ad: 'Levrek', m: agBul(gLev.scene), yari: .33, boy: [.55, 1.15], kg: 7.2, dy: -.14 }, { ad: 'Sinarit', m: agBul(gMer.scene), yari: 20, boy: [.38, .72], kg: 11, dy: -1 }]; tur.forEach(u => u.mat = mh(u.m.material));
const balik = Array.from({ length: 22 }, (_, i) => {
  const u = tur[i % 3 ? 0 : 1], m = u.mat.clone(); for (const k in U) m.uniforms[k] = U[k]; for (const k of ['uMap', 'uNor']) m.uniforms[k].value = u.mat.uniforms[k].value; m.defines.YUZME = ''; m.uniforms.uYuz.value.set(.16, u.yari, 0, 0);
  const g = new T.Group(), a = new T.Mesh(u.m.geometry, m); a.position.y = u.dy; g.add(a); a.frustumCulled = false; sahne.add(g); return { g, u, m, v: V(0, 0, 1), h: V(), ev: V(), faz: Math.random() * 9, d: 'yuz', kac: 0, hiz: .3 };
});
function balikKoy(b, uzak) { let x, z, n = 0; do { x = rs(-34, 34); z = mod === 'gorev' ? rs(-66, 10) : rs(-34, 24); } while (++n < 40 && (Math.hypot(x - P.x, z - P.z) < (uzak ? 14 : 5) || Math.abs(x) < 6 && z < -50)); const s = Math.pow(Math.random(), 1.5); b.boy = b.u.boy[0] + (b.u.boy[1] - b.u.boy[0]) * s; b.kg = b.u.kg * Math.pow(b.boy, 3) * rs(.92, 1.08) + .1; b.g.scale.setScalar(b.boy / (2 * b.u.yari)); b.ev.set(x, taban(x, z) + rs(.5, 3.2), z); b.g.position.copy(b.ev); b.h.copy(b.ev); b.d = 'yuz'; b.kac = 0; b.g.visible = true; }
const mSuru = malzeme({ map: agBul(gMer.scene).material.map, par: .7, yuzme: [.2, 20, 0, 0] });
const suru = [[70, -8, -12, 4], [70, 9, -34, 5], [90, -3, -72, 7]].map(([n, x, z, R], q) => { const m = mSuru.clone(); for (const k in U) m.uniforms[k] = U[k]; m.uniforms.uMap.value = mSuru.uniforms.uMap.value; const im = new T.InstancedMesh(agBul(gSuru.scene).geometry, m, n); im.frustumCulled = false; sahne.add(im); return { im, m, x, z, R, kork: 0, f: Array.from({ length: n }, () => ({ a: Math.random() * 6.28, r: rs(.5, 1), y: rs(-1, 1), s: rs(.8, 1.25), b: rs(.16, .26) })) }; });

function balikGuncelle(dt) {
  for (const b of balik) {
    if (!b.g.visible || b.d === 'sis') { b.faz += dt * 26; b.m.uniforms.uYuz.value.w = b.faz; continue; }
    const p = b.g.position, d = p.distanceTo(P), ses = 1.3 + hizim * 1.7 + (scootHiz > .3 ? 4.5 : 0); let hz = .35;
    if (d < ses && b.kac <= 0) { b.kac = rs(1.6, 3); b.h.copy(p).sub(P).setY(rs(-.4, .8)).normalize().multiplyScalar(14).add(p); }
    if (b.kac > 0) { b.kac -= dt; hz = 3.8; } else if (p.distanceTo(b.h) < .6 || Math.random() < dt * .08) b.h.set(b.ev.x + rs(-5, 5), 0, b.ev.z + rs(-5, 5)).setY(taban(b.h.x, b.h.z) + rs(.5, 3));
    b.hiz += (hz - b.hiz) * Math.min(1, dt * 3); yonV.copy(b.h).sub(p).normalize(); b.v.lerp(yonV, Math.min(1, dt * (b.kac > 0 ? 6 : 1.2))).normalize(); p.addScaledVector(b.v, b.hiz * dt);
    const y = taban(p.x, p.z) + .35; if (p.y < y) p.y = y; if (p.y > -1) p.y = -1; b.g.lookAt(yonV.copy(p).add(b.v)); b.faz += dt * (3 + b.hiz * 5.5); const q = b.m.uniforms.uYuz.value; q.x = .10 + b.hiz * .035; q.w = b.faz;
  }
  const o = new T.Object3D();
  for (const s of suru) {
    const y = taban(s.x, s.z) + 4.2; const d = Math.hypot(P.x - s.x, P.z - s.z); s.kork += ((d < s.R + 2 && hizim > .5 ? 1 : 0) - s.kork) * dt * 1.5; s.m.uniforms.uYuz.value.w += dt * (8 + s.kork * 14);
    s.f.forEach((f, i) => { f.a += dt * f.s * (.16 + s.kork * .5); const R = s.R * f.r * (1 + s.kork * .7), x = s.x + Math.cos(f.a) * R, z = s.z + Math.sin(f.a) * R * .8; o.position.set(x, Math.min(-1, y + f.y * 1.5 * (1 + s.kork) + Math.sin(f.a * 3 + i) * .3), z); o.rotation.set(0, Math.atan2(-Math.sin(f.a), Math.cos(f.a) * .8), 0); o.scale.setScalar(f.b / 40); o.updateMatrix(); s.im.setMatrixAt(i, o.matrix); }); s.im.instanceMatrix.needsUpdate = true;
  }
}

// ---------- köpekbalığı ----------
const mKB = (() => { const m = agBul(gKB.scene).material; return malzeme({ map: m.map, nor: m.normalMap, par: .45, kabart: 1.2, side: T.DoubleSide }); })();
class Kopekbaligi {
  constructor() { const s = clone(gKB.scene); s.traverse(o => { if (o.isMesh) { o.material = mKB; o.frustumCulled = false; } }); this.ic = new T.Group(); this.ic.add(s); s.position.set(s.position.x, s.position.y - 2.1, s.position.z); this.ic.scale.setScalar(.285); this.g = new T.Group(); this.g.add(this.ic); sahne.add(this.g); this.mx = new T.AnimationMixer(s); this.yuz = this.mx.clipAction(gKB.animations.find(a => a.name === 'swimming')); this.isr = this.mx.clipAction(gKB.animations.find(a => a.name === 'bite')); this.isr.setLoop(T.LoopOnce); this.yuz.play(); this.v = V(0, 0, 1); this.kapat(); }
  kapat() { this.d = 'yok'; this.g.visible = false; }
  gel(bekle = 6, koru = false) { const a = Math.random() * 6.28; this.g.position.set(P.x + Math.cos(a) * 30, Math.max(P.y, taban(P.x + Math.cos(a) * 30, P.z + Math.sin(a) * 30) + 2), P.z + Math.sin(a) * 30); this.d = 'gez'; this.s = bekle; this.a = a; this.yon = Math.random() < .5 ? 1 : -1; this.hz = 2; if (!koru) this.vur = 0; this.g.visible = true; }
  kac(s, kan) { this.d = 'kac'; this.s = s; this.h = this.g.position.clone().sub(P).setY(0).normalize().multiplyScalar(40).add(this.g.position); this.kan = kan; this.hz = 9; }
  guncelle(dt) {
    if (this.d === 'yok') return; const p = this.g.position, d = p.distanceTo(P), hd = V(); let hz = 2, don = 1.1; this.s -= dt; const bak = yon(), ar = p.clone().sub(P).normalize(), on = bak.dot(ar);
    if (this.d === 'gez' || this.d === 'daire') { // uzakta gölge gibi dolanır, sonra daraltır
      const R = this.d === 'gez' ? 17 : 7.5; this.a = Math.atan2(p.z - P.z, p.x - P.x) + this.yon * .55; hd.set(P.x + Math.cos(this.a) * R, P.y + (this.d === 'gez' ? 1.5 : .2), P.z + Math.sin(this.a) * R); hz = this.d === 'gez' ? (d > 26 ? 5 : 2.4) : 3; if (d > 45) this.gel(this.s, true);
      if (this.s <= 0) { if (this.d === 'gez') { this.d = 'daire'; this.s = rs(4, 7); } else if (on > .45 || this.s < -5) { this.d = 'hamle'; this.s = 4.5; this.ag = false; S.hamle(yanda(p)); titreHep(.5, 200); } }
    } else if (this.d === 'hamle') { hd.copy(P).add(V(0, -.15, 0)); hz = 8.2; don = d > 3.5 ? 2.6 : .5; hedefZaman = Math.min(hedefZaman, d < 6.5 ? .38 : 1);
      if (d < 4 && !this.ag) { this.ag = true; this.isr.reset().play(); }
      if (d < 1.75) { can -= mod === 'gorev' ? 34 : 28; isirik++; kirmizi = 1; S.isir(); titreHep(1, 500); puf.bulut(P.clone().addScaledVector(ar, .9), 7, .6, .35, true); puf.kabarcik(P, 40, .8, .06); this.kac(rs(12, 17)); if (can > 0) mesaj('ISIRILDIN', `Dayanıklılık %${Math.max(0, can)} · Tekrar gelecek, burnuna vur ya da zıpkınla`, 3.5, '#ff7a5c'); }
      else if (this.s < 0) this.kac(6);
      else for (const k of ['sag', 'sol']) if (d < 3.1 && elHiz[k] > 1.7 && on > .2) { this.kac(rs(11, 16)); S.isabet(); titre(k, 1, 300); puf.kabarcik(p, 50, .9, .07); mesaj('BURNUNA VURDUN', 'Geri çekiliyor', 2.5, '#5dffb0'); break; }
    } else { hd.copy(this.h); hz = Math.max(4, this.hz); this.hz -= dt * .8; don = 3.2; if (this.kan && Math.random() < dt * 9) puf.bulut(p, 1, .3, .3, true, 5); if (this.s <= 0) { if (this.vur >= 2 && p.distanceTo(P) > 28) this.kapat(); else if (this.vur >= 2) this.s = 1; else { this.d = 'gez'; this.s = rs(4, 9); this.yon *= -1; } } }
    hd.sub(p).normalize(); const ac = this.v.angleTo(hd), eski = Math.atan2(this.v.x, this.v.z); if (ac > .001) this.v.lerp(hd, Math.min(1, don * dt / ac)).normalize(); p.addScaledVector(this.v, hz * dt);
    if (this.d !== 'hamle') { const y = taban(p.x, p.z) + 1.3; if (p.y < y) p.y += (y - p.y) * Math.min(1, dt * 4); if (p.y > -1.6) p.y = -1.6; }
    let y2 = Math.atan2(this.v.x, this.v.z) - eski; y2 = Math.atan2(Math.sin(y2), Math.cos(y2)); this.yat = (this.yat || 0) + (kis(-y2 / Math.max(dt, .001) * .35, -.6, .6) - (this.yat || 0)) * Math.min(1, dt * 3); this.g.lookAt(p.clone().add(this.v)); this.ic.rotation.z = this.yat; this.yuz.timeScale = .55 + hz * .2; this.mx.update(dt);
  }
  parca(a, b) { const p = this.g.position; for (const k of [1.9, .9, -.2, -1.2]) { const c = p.clone().addScaledVector(this.v, k); if (parcaMesafe(a, b, c) < (k > 1.5 ? .5 : .62)) return true; } return false; }
}
const kb = [new Kopekbaligi(), new Kopekbaligi()];
const yanda = p => { const s = p.clone().sub(P).normalize(), q = V(1, 0, 0).applyQuaternion(kam.getWorldQuaternion(new T.Quaternion())); return s.dot(q); };
const _a = V(), _b = V(); function parcaMesafe(a, b, c) { _a.copy(b).sub(a); const k = kis(_b.copy(c).sub(a).dot(_a) / Math.max(_a.lengthSq(), 1e-6), 0, 1); return _b.copy(a).addScaledVector(_a, k).distanceTo(c); }

// ---------- zıpkın ----------
const zip = { d: 'yuklu', p: V(), v: V(), yol: 0, balik: null, otoS: 0 }; const mQ = new T.Quaternion(), agiz = V(), arkaU = V(), elHiz = { sag: 0, sol: 0 }, elEski = { sag: V(), sol: V() };
function ates() {
  if (zip.d !== 'yuklu') { if (zip.d === 'bos' && zip.otoS <= 0) mesaj('ZIPKIN BOŞ', xr() ? 'Sol elle namluyu kavra, kabzaya çek — ya da A' : 'R ile kur', 1.6); S.lastik(); return; }
  zip.d = 'ucus'; zip.yol = 0; atilan++; tufek.getWorldQuaternion(mQ); zip.v.set(0, 0, -1).applyQuaternion(mQ).multiplyScalar(27); zip.p.copy(agiz); zip.bekle = 0; S.atis(); titre('sag', 1, 130); puf.kabarcik(agiz, 14, .08, .014);
}
const kur = () => { zip.d = 'yuklu'; zip.otoS = 0; S.kilit(); titre('sag', .8, 90); };
function zipkin(dt) {
  tufek.updateWorldMatrix(true, false); agiz.set(0, .042, -.12).applyMatrix4(tufek.matrixWorld); tufek.getWorldQuaternion(mQ); gergin.visible = zip.d === 'yuklu'; gevsek.visible = !gergin.visible;
  if (zip.otoS > 0) { zip.otoS -= dt; if (Math.floor(zip.otoS * 4) !== Math.floor((zip.otoS + dt) * 4)) { S.lastik(); titre('sag', .3, 40); } if (zip.otoS <= 0) kur(); }
  if (zip.d === 'yuklu' || zip.d === 'bos') { sis.position.copy(agiz); sis.quaternion.copy(mQ); ip.visible = false; return; }
  ip.visible = true; const nam = V(0, .02, -.95).applyMatrix4(tufek.matrixWorld);
  if (zip.d === 'ucus') {
    const uc0 = zip.p.clone().addScaledVector(zip.v.clone().normalize(), 1.2); zip.v.multiplyScalar(Math.exp(-dt * 1.5)); zip.v.y -= dt * 1.6; zip.p.addScaledVector(zip.v, dt); zip.yol += zip.v.length() * dt; const n = zip.v.clone().normalize(), uc = zip.p.clone().addScaledVector(n, 1.2); sis.position.copy(zip.p); sis.quaternion.setFromUnitVectors(V(0, 0, -1), n); if (Math.random() < .6) puf.kabarcik(uc, 1, .03, .01);
    for (const k of kb) if (k.g.visible && k.d !== 'kac' && k.parca(uc0, uc)) { vuran++; k.vur++; S.isabet(); titre('sag', 1, 260); puf.bulut(uc, 9, .5, .35, true); k.kac(k.vur >= 2 ? 9 : rs(13, 19), true); mesaj(k.vur >= 2 ? 'KÖPEKBALIĞI PES ETTİ' : 'TAM İSABET', k.vur >= 2 ? 'Bu bir daha gelmez' : 'Kaçıyor ama geri gelebilir. Tüfeği kur!', 2.6, '#5dffb0'); zip.d = 'don'; return; }
    for (const b of balik) if (b.g.visible && b.d === 'yuz' && parcaMesafe(uc0, uc, b.g.position) < b.boy * .30 + .05) { vuran++; b.d = 'sis'; zip.balik = b; S.isabet(); titre('sag', .9, 200); puf.bulut(uc, 4, .2, .16, true, 5); zip.d = 'don'; zip.bekle = .35; for (const c of balik) if (c !== b && c.g.position.distanceTo(uc) < 7) { c.kac = 2.5; c.h.copy(c.g.position).sub(uc).setY(.3).normalize().multiplyScalar(14).add(c.g.position); } return; }
    if (uc.y < taban(uc.x, uc.z) || zip.yol > 9.5 || uc.y > .3) { if (uc.y < taban(uc.x, uc.z)) { S.kaya(); puf.bulut(uc, 5, .2, .2, false, 4); } zip.d = 'don'; zip.bekle = .25; }
  } else { // ip geri sarılır
    if ((zip.bekle -= dt) < 0) { const y = nam.clone().sub(zip.p), m = y.length(), hz = zip.balik ? 3.4 / (1 + zip.balik.kg * .12) : 9; if (m < .55) { if (zip.balik) yakala(zip.balik); zip.balik = null; zip.d = 'bos'; return; } zip.p.addScaledVector(y.divideScalar(m), Math.min(m, hz * dt)); }
    if (zip.balik) { const b = zip.balik, q = performance.now() / 1000; b.g.position.copy(zip.p).add(V(Math.sin(q * 11) * .12, Math.sin(q * 7) * .08, Math.cos(q * 9) * .12)); b.g.lookAt(nam); b.g.rotateY(Math.sin(q * 13) * .6); b.g.rotateZ(Math.sin(q * 8) * .5); titre('sag', .25 + Math.abs(Math.sin(q * 6)) * .4, 30); if (Math.random() < dt * 5) puf.bulut(b.g.position, 1, .1, .12, true, 4); sis.position.copy(b.g.position); const n = b.g.position.clone().sub(nam).normalize(); sis.position.addScaledVector(n, -.9); sis.quaternion.setFromUnitVectors(V(0, 0, -1), n); }
    else { const n = zip.p.clone().sub(nam).normalize(); sis.position.copy(zip.p).addScaledVector(n, -.1); sis.quaternion.setFromUnitVectors(V(0, 0, -1), n); }
  }
  const a = ipG.attributes.position, s = sis.position, m = nam.distanceTo(s), q = zip.d === 'ucus' ? .1 : .03; for (let i = 0; i < 16; i++) { const k = i / 15, d = Math.sin(k * Math.PI) * m * q; a.setXYZ(i, nam.x + (s.x - nam.x) * k + Math.sin(k * 14) * d * .25, nam.y + (s.y - nam.y) * k - d, nam.z + (s.z - nam.z) * k + Math.cos(k * 11) * d * .25); } a.needsUpdate = true;
}
function yakala(b) { adet++; kg += b.kg; const rek = b.kg > enBuyuk; enBuyuk = Math.max(enBuyuk, b.kg); S.tamam(); mesaj(`${b.u.ad} · ${b.kg.toFixed(1)} kg`, `Toplam ${adet} balık, ${kg.toFixed(1)} kg${rek && adet > 1 ? ' · Dalışın en büyüğü' : ''}`, 3, '#5dffb0'); b.g.visible = false; setTimeout(() => balikKoy(b, true), 6000); if (mod === 'av' && adet === 3) { kb[0].gel(8); setTimeout(() => hal === 'oyun' && mesaj('KAN KOKUSU YAYILDI', 'Bir köpekbalığı yaklaşıyor. Gözünü ayırma.', 4, '#ffb35c'), 3200); } }

// ---------- akış ----------
function isinla(x, y, z, ac = 0) { rig.rotation.y = 0; rig.position.set(0, 0, 0); rig.updateMatrixWorld(true); const b = kam.getWorldDirection(V()); rig.rotation.y = xr() ? ac - Math.atan2(-b.x, -b.z) : 0; if (!xr()) { kam.rotation.set(0, ac, 0); kam.position.set(0, 0, 0); } rig.updateMatrixWorld(true); const k = kam.getWorldPosition(V()); rig.position.add(V(x, y, z).sub(k)); P.set(x, y, z); rig.updateMatrixWorld(true); }
const xr = () => r.xr.isPresenting;
function menuAc() {
  hal = 'menu'; hedefZaman = zaman = 1; patl = 0; U.uPat.value = 0; w.batik.visible = true; kb.forEach(k => k.kapat()); noktalar.forEach(n => n.g.visible = false); isinla(1.5, -4.2, 6, 0); kirmizi = kor = flas = 0; can = 100; S.gerilim(0);
  menu.ciz((g, p) => {
    arka(g, p, 'DERİN'); g.font = '28px sans-serif'; g.fillStyle = '#9cc7d0'; g.fillText('Tetik ile seç', 330, 84);
    p.dugme(44, 125, 912, 122, 'Görev: Kara Akıntı', 'Batığa sız, 3 patlayıcı yerleştir, köpekbalıklarını atlat, kaç', () => baslat('gorev'), '#ff8a4c');
    p.dugme(44, 265, 912, 122, 'Zıpkın avı', 'Tek nefes, sessiz yaklaş. Kan köpekbalığını çeker', () => baslat('av'));
    p.dugme(44, 405, 912, 122, 'Sakin dalış', 'Tehdit yok, süre yok. Sadece dinlen', () => baslat('sakin'), '#5dffb0');
    p.dugme(44, 560, 445, 84, `Scooter: ${['yavaş', 'normal', 'hızlı'][ayar.hiz]}`, '', () => { ayar.hiz = (ayar.hiz + 1) % 3; kaydet(); menu.ciz(menu.f); }); p.dugme(511, 560, 445, 84, `Bulantı kalkanı: ${ayar.karart ? 'açık' : 'kapalı'}`, '', () => { ayar.karart = 1 - ayar.karart; kaydet(); menu.ciz(menu.f); });
    const rk = JSON.parse(localStorage.getItem('derin_rekor') || '{}'); g.textAlign = 'left'; g.fillStyle = '#9cc7d0'; g.font = '28px sans-serif'; g.fillText('Sol tetik: scooter    Sol çubuk: palet    Sağ çubuk: dön', 48, 704); g.fillText('Sağ tetik: zıpkın    A: tüfeği kur    B: fener    Sağ yan tuş: yerleştir', 48, 746); g.fillStyle = '#ffcf8a'; g.fillText(`Rekor  Görev: ${rk.gorev ?? '–'} puan    Av: ${rk.av ?? '–'} kg`, 48, 806);
  }); menu.koy(V(1.5, -4.15, 4.2), V(0, 0, -1));
}
function baslat(m) {
  mod = m; hal = 'oyun'; sure = 0; can = 100; hava = 1; kg = adet = enBuyuk = isirik = atilan = vuran = enDerin = 0; patl = 0; geri = 0; menu.m.visible = false; zip.d = 'yuklu'; zip.balik = null; zip.otoS = 0; kb.forEach(k => k.kapat()); isinla(0, m === 'av' ? -1.2 : -3.2, 1, 0);
  balik.forEach(b => balikKoy(b)); noktalar.forEach(n => { n.tamam = false; n.k = 0; n.g.visible = m === 'gorev'; n.b.visible = false; n.h.visible = true; });
  if (m === 'gorev') mesaj('KARA AKINTI', 'Batık 75 m ileride. Sol tetikle scooter, oku takip et.', 7, '#ff8a4c'); else if (m === 'av') mesaj('TEK NEFES', 'Balığa yavaş yaklaş, scooter ürkütür. Nefes için yüzeye çık.', 7); else mesaj('SAKİN DALIŞ', 'Acele yok. Çıkmak için sol X tuşu ya da M.', 6, '#5dffb0');
}
function bitir(ok, bas, neden) {
  if (hal !== 'oyun') return; hal = 'son'; hedefZaman = 1; kb.forEach(k => k.d === 'hamle' && k.kac(20)); const isb = atilan ? Math.round(vuran / atilan * 100) : 0, puan = mod === 'gorev' ? Math.max(0, Math.round((ok ? 1000 : 0) + noktalar.filter(n => n.tamam).length * 200 + (ok ? Math.max(0, 420 - sure) * 3 : 0) + can * 5 + vuran * 60 - isirik * 100)) : 0; const rk = JSON.parse(localStorage.getItem('derin_rekor') || '{}'); let rek = false;
  if (mod === 'gorev' && ok && puan > (rk.gorev || 0)) { rk.gorev = puan; rek = true; } if (mod === 'av' && ok && kg > (rk.av || 0)) { rk.av = +kg.toFixed(1); rek = true; } localStorage.setItem('derin_rekor', JSON.stringify(rk)); ok ? S.tamam() : S.kalp(1);
  const sat = [['Süre', `${Math.floor(sure / 60)}:${String(Math.floor(sure % 60)).padStart(2, '0')}`], ['En derin', enDerin.toFixed(1) + ' m'], ['İsabet', `${vuran} / ${atilan}  (%${isb})`], mod === 'gorev' ? ['Isırık', isirik] : ['Av', `${adet} balık, ${kg.toFixed(1)} kg`], mod === 'gorev' ? ['Puan', puan + (rek ? '  yeni rekor' : '')] : ['En büyük', enBuyuk.toFixed(1) + ' kg' + (rek ? '  yeni rekor' : '')]];
  setTimeout(() => { if (hal !== 'son') return; bilgiSure = 0; menu.ciz((g, p) => { arka(g, p, bas); g.font = '32px sans-serif'; g.fillStyle = ok ? '#5dffb0' : '#ff9a7c'; g.fillText(neden, 46, 148, 900); sat.forEach(([a, b], i) => { g.font = '34px sans-serif'; g.fillStyle = '#9cc7d0'; g.textAlign = 'left'; g.fillText(a, 60, 240 + i * 74); g.fillStyle = '#eafcff'; g.font = '700 42px sans-serif'; g.fillText(b, 340, 240 + i * 74); }); p.dugme(44, 670, 445, 110, 'Tekrar dal', '', () => baslat(mod), '#ff8a4c'); p.dugme(511, 670, 445, 110, 'Ana menü', '', menuAc); }); const y = yon(); y.y = 0; y.normalize(); menu.koy(P.clone().addScaledVector(y, 1.9), y); }, ok && mod === 'gorev' ? 5200 : 1400);
}
function patlat() { patl = 3; top.position.copy(w.batik.position); U.uPatPos.value.copy(w.batik.position).add(V(0, 3, 0)); top.visible = true; top.userData.t = 0; S.patla(); titreHep(1, 1200); const d = P.distanceTo(w.batik.position); flas = d < 45 ? 1 : .35; for (let i = 0; i < 9; i++) puf.bulut(batN(0, rs(0, 4), rs(-18, 18)), 9, 7, 2.4, false, 16); for (let i = 0; i < 5; i++) puf.kabarcik(batN(0, 3, rs(-15, 15)), 28, 5, .35); noktalar.forEach(n => n.g.visible = false); if (d < 38) { can = 0; bitir(false, 'PATLAMADA KALDIN', 'Şok dalgası yetişti. Son patlayıcıdan sonra hiç durma.'); } }

// ---------- girdiler ----------
const tus = {}, gir = { tetik: 0, eylem: 0, git: V(), scoot: 0 }, once = {}; let yanDon = 0, cek = null, enson = 0, suruk = false;
const kilitli = () => document.pointerLockElement === r.domElement;
addEventListener('keydown', e => { if (e.repeat || xr() || !basladi) return; tus[e.code] = 1; if (e.code === 'KeyR') kurBas(); if (e.code === 'KeyF') fener = !fener; if (e.code === 'KeyM' && hal === 'oyun') cik(); if (e.code === 'KeyV') elHiz.sag = 3; }); addEventListener('keyup', e => tus[e.code] = 0);
r.domElement.addEventListener('mousedown', () => { if (xr() || !basladi) return; if (!kilitli()) r.domElement.requestPointerLock?.()?.catch?.(() => { }); if (menu.sec()) return; if (hal === 'oyun') ates(); });
addEventListener('mousemove', e => { if (xr() || !kilitli()) return; kam.rotation.y -= e.movementX * .0022; kam.rotation.x = kis(kam.rotation.x - e.movementY * .0022, -1.5, 1.5); });
const kurBas = () => { if (hal === 'oyun' && zip.d === 'bos' && zip.otoS <= 0) zip.otoS = 2; }; const cik = () => { if (mod === 'sakin' || adet === 0 && !noktalar.some(n => n.tamam)) menuAc(); else bitir(mod === 'av', 'DALIŞ BİTTİ', 'Dalışı sen sonlandırdın.'); };
const kont = [0, 1].map(i => { const c = r.xr.getController(i); rig.add(c); c.addEventListener('connected', e => { c.userData.k = e.data; const k = e.data.handedness === 'left' ? 'sol' : 'sag'; cihaz[k] = e.data; c.userData.el = k; }); c.addEventListener('disconnected', () => { if (cihaz[c.userData.el] === c.userData.k) cihaz[c.userData.el] = null; c.userData.el = null; }); return c; });
const bas = (k, i) => { const b = cihaz[k]?.gamepad?.buttons[i]; return b ? b.value || +b.pressed : 0; }, kenar = (ad, v) => { const o = once[ad]; once[ad] = v; return v && !o; }, eks = k => { const a = cihaz[k]?.gamepad?.axes || []; return [a[2] ?? 0, a[3] ?? 0]; };
function girdi(dt) {
  gir.git.set(0, 0, 0); gir.scoot = 0; const maxS = [1.7, 2.6, 3.6][ayar.hiz];
  if (xr()) {
    for (const c of kont) { const g = c.userData.el === 'sol' ? solEl : c.userData.el === 'sag' ? sagEl : null; if (g) { g.position.copy(c.position); g.quaternion.copy(c.quaternion); } }
    if (kenar('t', bas('sag', 0) > .55)) { if (!menu.sec() && hal === 'oyun') ates(); } if (kenar('a', bas('sag', 4) > .5)) kurBas(); if (kenar('b', bas('sag', 5) > .5)) { fener = !fener; S.bip(); } if (kenar('x', bas('sol', 4) > .5) && hal === 'oyun') cik(); gir.eylem = bas('sag', 1) > .5;
    const [x, y] = eks('sol'); if (Math.hypot(x, y) > .15) { const q = kam.getWorldQuaternion(new T.Quaternion()); gir.git.set(x, 0, y).applyQuaternion(q).multiplyScalar(1); }
    const [dx, dy] = eks('sag'); if (Math.abs(dx) > .6 && !yanDon) { yanDon = 1; const a = -Math.sign(dx) * Math.PI / 6; rig.position.sub(P).applyAxisAngle(V(0, 1, 0), a).add(P); rig.rotation.y += a; } else if (Math.abs(dx) < .3) yanDon = 0; if (Math.abs(dy) > .5 && Math.abs(dx) < .4) gir.git.y -= dy;
    gir.scoot = bas('sol', 0); gir.syon = V(0, 0, -1).applyQuaternion(solEl.getWorldQuaternion(new T.Quaternion()));
    // lastiği elle germe
    if (zip.d === 'bos' && zip.otoS <= 0) { const l = tufek.worldToLocal(solEl.getWorldPosition(V())); const tut = bas('sol', 1) > .5; if (tut && cek === null && Math.hypot(l.x, l.y) < .24 && l.z < -.38 && l.z > -1.2) { cek = l.z; S.lastik(); } else if (!tut) cek = null; if (cek !== null) { titre('sol', kis((l.z - cek) * 2, .1, 1), 25); if (l.z - cek > .3 || l.z > -.24) { cek = null; kur(); titre('sol', 1, 120); } } } else cek = null; pervane.parent.visible = cek === null;
  } else {
    const q = kam.quaternion, x = (tus.KeyD || 0) - (tus.KeyA || 0), z = (tus.KeyS || 0) - (tus.KeyW || 0), y = (tus.Space || 0) - (tus.KeyC || 0); gir.git.set(x, 0, z).applyQuaternion(q).add(V(0, y, 0)); gir.scoot = tus.ShiftLeft ? 1 : 0; gir.syon = yon(); gir.eylem = !!tus.KeyE;
    kam.updateMatrixWorld(); const a = performance.now() / 1000; sagEl.position.set(.17, -.17 + Math.sin(a * .9) * .004, -.30).applyQuaternion(q); sagEl.quaternion.copy(q); sagEl.rotateY(.022); sagEl.rotateX(.022); solEl.position.set(-.25, -.19 + Math.sin(a * .8) * .005, -.42).applyQuaternion(q); solEl.quaternion.copy(q); 
  }
  gir.git.clampLength(0, 1); scootHiz += (gir.scoot * maxS - scootHiz) * Math.min(1, dt * 9); if (hal === 'menu') scootHiz = 0;
  for (const [k, g] of [['sag', sagEl], ['sol', solEl]]) { const h = g.position.distanceTo(elEski[k]) / Math.max(dt, .004); elHiz[k] = xr() ? elHiz[k] * .6 + h * .4 : elHiz[k] * Math.exp(-dt * 5); elEski[k].copy(g.position); }
}
// ---------- gösterge ----------
let gs = 0; function gosterge(dt) {
  if ((gs -= dt) > 0) return; gs = .2; const g = gc, der = Math.max(0, -P.y); g.fillStyle = '#020b0e'; g.fillRect(0, 0, 512, 300); g.textAlign = 'left'; g.fillStyle = '#6fa7b1'; g.font = '26px sans-serif'; g.fillText('DERİNLİK', 24, 40); g.fillText(mod === 'av' ? 'NEFES' : 'HAVA', 270, 40); g.fillStyle = '#d9fbff'; g.font = '800 82px sans-serif'; g.fillText(der.toFixed(1), 20, 118); g.fillStyle = hava < .25 ? '#ff5a3c' : '#5dffb0'; g.fillText('%' + Math.ceil(hava * 100), 264, 118); g.fillRect(270, 134, 216 * hava, 12);
  g.fillStyle = can < 40 ? '#ff5a3c' : '#6fa7b1'; g.fillRect(24, 134, 216 * can / 100, 12); g.fillStyle = zip.d === 'yuklu' ? '#5dffb0' : '#ffb35c'; g.font = '700 28px sans-serif'; g.fillText(zip.d === 'yuklu' ? 'ZIPKIN HAZIR' : zip.d === 'bos' ? (zip.otoS > 0 ? 'KURULUYOR' : 'ZIPKINI KUR (A)') : 'İPTE', 24, 188);
  g.textAlign = 'right'; const h = hedef(); g.fillStyle = '#d9fbff'; if (h) g.fillText(`${h.a}  ${Math.round(P.distanceTo(h.p))} m`, 490, 188, 260); g.textAlign = 'left'; g.font = '800 62px sans-serif'; if (patl === 2) { g.fillStyle = geri < 15 ? '#ff5a3c' : '#ffb35c'; g.fillText('KAÇ  ' + geri.toFixed(0) + ' sn', 24, 266); } else { g.fillStyle = '#ffcf8a'; g.font = '700 40px sans-serif'; g.fillText(mod === 'gorev' ? `Patlayıcı ${noktalar.filter(n => n.tamam).length} / 3` : `${adet} balık · ${kg.toFixed(1)} kg`, 24, 258); } gT.needsUpdate = true;
}
function hedef() { if (hal !== 'oyun') return null; if (mod === 'gorev' && patl < 2) { const n = noktalar.filter(n => !n.tamam).sort((a, b) => a.p.distanceToSquared(P) - b.p.distanceToSquared(P))[0]; return n && { p: n.p, a: n.isim }; } return { p: strob.position, a: 'Bot' }; }

// ---------- döngü ----------
let nf = 0, nAl = true, kf = 0, bf = 0, basladi = false; const ray = new T.Raycaster(), saat = new T.Clock(); ray.near = 0; ray.far = 20;
function adim(dtG) {
  U.uT.value += dtG * zaman; kam.getWorldPosition(P); hedefZaman = 1; girdi(dtG); const dt0 = dtG;
  // hareket: ani ivme yok, kamera asla sallanmaz veya yatmaz
  if (hal !== 'menu') { hareket.lerp(gir.git.multiplyScalar(1.05).addScaledVector(gir.syon || V(), scootHiz), Math.min(1, dt0 * 6)); const y = P.clone().addScaledVector(hareket, dt0); carpis(w, y); const ust = mod === 'av' ? .22 : -.45; if (y.y > ust) y.y = ust; rig.position.add(y.clone().sub(P)); hizim = y.distanceTo(P) / dt0; P.copy(y); rig.updateMatrixWorld(true); } else hizim = 0;
  if (hal === 'oyun') oyun(dt0);
  kb.forEach(k => k.guncelle(dt0 * zaman)); zaman += (hedefZaman - zaman) * Math.min(1, dt0 * 9); balikGuncelle(dt0 * zaman); zipkin(dt0 * (zaman < .95 ? Math.max(zaman, .6) : 1)); puf.guncelle(dt0 * zaman);
  pervane.rotation.z += dt0 * scootHiz * 18; S.scooter(scootHiz / 3.6); if (scootHiz > .5) { if (Math.random() < dt0 * 10) puf.kabarcik(pervane.getWorldPosition(V()), 1, .1, .012); titre('sol', .06 + scootHiz * .03, 30); }
  U.uFener.value = fener && P.y < 0 ? 1.25 : 0; tufek.userData.isik.visible = fener; U.uFPos.value.set(0, -.03, -.35).applyMatrix4(tufek.matrixWorld); U.uFYon.value.set(0, 0, -1).applyQuaternion(mQ);
  const uz = kb.reduce((m, k) => k.g.visible && k.d !== 'kac' ? Math.min(m, k.g.position.distanceTo(P)) : m, 99), ger = Math.max(kis((26 - uz) / 20, 0, 1), patl === 2 ? .8 : 0); S.gerilim(ger); const nab = Math.max(ger, mod === 'av' && hal === 'oyun' ? kis((.35 - hava) * 3, 0, 1) : 0); if ((kf -= dt0) < 0 && nab > .15) { kf = 1.05 - nab * .5; S.kalp(nab); }
  if (hal !== 'son' && mod !== 'av' && (nf -= dt0) < 0) { S.nefes(nAl); nAl = !nAl; nf = nAl ? 1.6 : 2.3; if (ger > .5) nf *= .6; }
  strob.visible = Math.sin(U.uT.value * 5) > .2; const h = hedef(); isaret.visible = !!h; if (h) isaret.lookAt(h.p), isaret.rotateY(0); w.bot.position.y = Math.sin(U.uT.value * .8) * .06; w.bot.rotation.z = Math.sin(U.uT.value * .7) * .02;
  if (top.visible) { const a = top.userData.t += dt0; top.scale.setScalar(3 + 24 * (1 - Math.exp(-a * 2.6))); top.material.opacity = Math.max(0, .7 - a * .9); U.uPat.value = Math.max(0, 1.4 * Math.exp(-a * 1.15) - .02); if (a > .25) w.batik.visible = true; if (a > 5) { top.visible = false; U.uPat.value = 0; } }
  // ekran katmanı
  kirmizi *= Math.exp(-dt0 * 1.6); flas *= Math.exp(-dt0 * 1.3); const m = mas.userData.u, dar = ayar.karart ? kis((scootHiz - .8) / 2, 0, .8) : 0; m.uDar.value += (Math.max(dar, nab * .25 * (mod === 'av' ? 1.6 : 0)) - m.uDar.value) * Math.min(1, dt0 * 5); const c = m.uCol.value; if (flas > .02) c.set(1, .9, .75, flas * .95); else if (kor > .01) c.set(0, 0, 0, kor); else c.set(.35, 0, 0, kirmizi * .6);
  // menü ışını
  const acik = menu.m.visible; isinM.visible = acik && xr(); if (acik) { if (xr()) { ray.ray.origin.setFromMatrixPosition(sagEl.matrixWorld); ray.ray.direction.set(0, 0, -1).transformDirection(sagEl.matrixWorld); } else ray.setFromCamera(kilitli() ? { x: 0, y: 0 } : fare, kam); const hh = menu.isin(ray); isinM.scale.z = hh ? hh.distance / 3 : 1; }
  $('nisan').style.display = !xr() && basladi ? 'block' : 'none';
  if (bilgiSure > 0) { bilgiSure -= dt0; const y = yon(); y.y *= .4; y.normalize(); bilgi.m.position.lerp(P.clone().addScaledVector(y, 2.1).add(V(0, .45, 0)), Math.min(1, dt0 * 2.2)); bilgi.m.rotation.y = Math.atan2(P.x - bilgi.m.position.x, P.z - bilgi.m.position.z); } bilgi.m.material.opacity += ((bilgiSure > 0 ? 1 : 0) - bilgi.m.material.opacity) * Math.min(1, dt0 * 6); bilgi.m.visible = bilgi.m.material.opacity > .02; gosterge(dt0);
}
const fare = { x: 0, y: 0 }; addEventListener('mousemove', e => { fare.x = e.clientX / innerWidth * 2 - 1; fare.y = 1 - e.clientY / innerHeight * 2; });
function oyun(dt) {
  sure += dt; enDerin = Math.max(enDerin, -P.y); can = Math.min(100, can + dt * .12);
  if (mod === 'av') { if (P.y > -.25) { if (hava < .9 && Math.random() < dt * 2) S.yuzeyS(); hava = Math.min(1, hava + dt / 7); } else hava -= dt / 115 * (.8 + Math.min(hizim, 1.2) * .35 + (kb[0].g.visible ? .2 : 0)); kor = kis((.10 - hava) * 9, 0, .92); if (hava <= 0) { kor = 1; bitir(false, 'BAYILDIN', 'Nefesin yetmedi. %30 kala çıkışa başla.'); setTimeout(() => kor = 0, 1300); } }
  else if (mod === 'gorev') hava = Math.max(0, hava - dt / 720 * (1 - P.y * .008));
  if (can <= 0) return bitir(false, 'GÖREV BAŞARISIZ', 'Köpekbalığına yenik düştün. Hamlede burnuna vur ya da zıpkınla.'); if (hava <= 0 && mod === 'gorev') return bitir(false, 'HAVA BİTTİ', 'Bir dahaki sefere daha hızlı ol.');
  if (mod !== 'gorev') return;
  if (patl === 0 && P.distanceTo(w.batik.position) < 27) { patl = 1; S.sonar(0); mesaj('BATIK GÖRÜNDÜ', xr() ? 'Yeşil halkalara yaklaş, sağ yan tuşu basılı tut' : 'Yeşil halkalara yaklaş, E tuşunu basılı tut', 5); }
  for (const n of noktalar) { if (n.tamam) { n.l.visible = Math.sin(U.uT.value * 9) > 0; continue; } n.h.lookAt(P); n.h.scale.setScalar(1 + Math.sin(U.uT.value * 3) * .08); const y = n.p.distanceTo(P) < 1.9; if (y && gir.eylem) { const e = n.k; n.k += dt / 2.6; n.h.material.color.setHex(0xffb35c); n.h.scale.setScalar(1 - n.k * .7); if (Math.floor(e * 6) !== Math.floor(n.k * 6)) { S.bip(.8 + n.k * .6); titre('sag', .4 + n.k * .4, 60); } if (n.k >= 1) { n.tamam = true; n.b.visible = true; n.h.visible = false; S.tamam(); const s = noktalar.filter(n => n.tamam).length; if (s === 1) { kb[0].gel(5); mesaj('PATLAYICI 1 / 3', 'Bir gölge geçti. Yalnız değilsin.', 4, '#ffb35c'); } else if (s === 2) { kb[1].gel(4); if (kb[0].d === 'yok') kb[0].gel(14); mesaj('PATLAYICI 2 / 3', 'İkinci köpekbalığı geliyor', 4, '#ffb35c'); } else { patl = 2; geri = [54, 40, 32][ayar.hiz]; mesaj('ZAMANLAYICI ÇALIŞTI', `${geri} saniye. Bota dön, tam gaz!`, 4, '#ff5a3c'); } } } else { n.k = Math.max(0, n.k - dt); n.h.material.color.setHex(0x5dffb0); } }
  if (patl === 2) { const e = geri; geri -= dt; if (Math.floor(e) !== Math.floor(geri) || geri < 10 && Math.floor(e * 2) !== Math.floor(geri * 2)) S.bip(geri < 10 ? 1.5 : 1); if (P.distanceTo(strob.position) < 5.5) { const f = V().copy(w.batik.position); geri = 0; patlat(); if (hal === 'oyun') { mesaj('KARA AKINTI TAMAM', 'Arkana bak', 4, '#5dffb0'); bitir(true, 'GÖREV TAMAM', 'Batık imha edildi, bota ulaştın.'); } } else if (geri <= 0) { patlat(); if (hal === 'oyun') { can = Math.max(5, can - 45); bitir(false, 'SÜRE DOLDU', 'Patlamadan kurtuldun ama bota yetişemedin.'); } } }
}
// ---------- başlat ----------
balik.forEach(b => balikKoy(b)); $('yukleme').style.display = 'none'; $('dugmeler').style.display = 'flex'; menuAc();
const vr = $('vr'); if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(o => { vr.disabled = !o; vr.textContent = o ? 'Dalışa başla (VR)' : 'VR gözlük bulunamadı'; }); else { vr.disabled = true; vr.textContent = 'Quest tarayıcısında aç'; }
$('keskin').checked = !!ayar.keskin; $('keskin').onchange = e => { ayar.keskin = +e.target.checked; kaydet(); };
vr.onclick = async () => { S.basla(); try { r.xr.setFramebufferScaleFactor(ayar.keskin ? 1.25 : 1); const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); await r.xr.setSession(s); r.xr.setFoveation(1); try { if (s.supportedFrameRates?.includes?.(72)) await s.updateTargetFrameRate(72); } catch { } basladi = true; $('giris').style.display = 'none'; let n = 0; const bek = () => (++n > 8 ? menuAc() : s.requestAnimationFrame(bek)); s.requestAnimationFrame(bek); s.addEventListener('end', () => { basladi = false; $('giris').style.display = 'flex'; tufek.visible = true; menuAc(); }); s.addEventListener('visibilitychange', () => saat.getDelta()); } catch (e) { vr.textContent = 'VR açılamadı: ' + e.message; } };
$('ekran').onclick = () => { S.basla(); basladi = true; $('giris').style.display = 'none'; };
r.setAnimationLoop(() => { const d = Math.min(saat.getDelta(), .05); if (!window.__dur) adim(d || .001); r.render(sahne, kam); });
if (new URLSearchParams(location.search).has('test')) window.__o = { P, kam, rig, isinla, baslat, menuAc, kb, balik, noktalar, w, zip, ates, adim, r, sahne, menu, tus, bilgi, patlat, taban, V, S, bitir, get hal() { return hal; }, get can() { return can; }, get patl() { return patl; }, get hava() { return hava; }, set hava(v) { hava = v; }, get kg() { return kg; }, set patl(v) { patl = v; }, get geri() { return geri; } };
window.__hazir = 1;
