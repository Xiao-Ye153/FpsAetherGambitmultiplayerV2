import * as THREE from 'three'
import { std, glow, put, rockGeo, cyl, box, tor } from './models3d'
import { shards, shockwave, live, destroy, easeOut, dissolve, motes } from './fx3d'
import { sfx } from './sfx'
// "Sutradara": pembantu kamera presisi + efek hantaman 3D yang berbeda-beda untuk animasi kill.
export const V = THREE.Vector3, PI = Math.PI, TAU = PI * 2, UP = new THREE.Vector3(0, 1, 0)
export const ease = (k: number) => k * k * (3 - 2 * k), lerp = (a: number, b: number, k: number) => a + (b - a) * k, rnd = (k = 1) => (Math.random() - .5) * k
export const clamp = (k: number) => Math.max(0, Math.min(1, k)), back = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2)
export const wait = (c: any, s: number) => c.st.tw(s, () => { })
export const tw = (c: any, d: number, f: (k: number) => void) => c.st.tw(d, f)
export const side = (c: any) => new V(-c.D.z, 0, c.D.x)
// titik relatif korban: f = searah serangan (negatif = belakang penyerang), s = samping, y = tinggi
export const at = (c: any, f: number, s: number, y: number) => c.V.clone().addScaledVector(c.D, f).addScaledVector(side(c), s).setY(y)
export const face = (o: any, dir: any) => { o.rotation.y = Math.atan2(dir.x, dir.z) }
export const ring = (p: any, r: number, n: number, off = 0) => Array.from({ length: n }, (_, i) => new V(p.x + Math.cos(i / n * TAU + off) * r, 0, p.z + Math.sin(i / n * TAU + off) * r))
export const spawn = (c: any, o: any, p?: any) => { if (p) o.position.copy(p); c.st.scene.add(o); return o }
export const lamp = (c: any, p: any, col: number, power: number, i = 0) => { const l = c.st.tl[i]; l.position.copy(p); l.color.set(col); l.intensity = power }

// posisi kamera supaya kotak selebar w & setinggi h di sekitar "look" pas di layar (tegak maupun lebar)
export function view(c: any, look: any, from: number[], w: number, h: number, fov = 44) {
  const a = c.cx.aspect?.() || 1.6, vt = Math.tan(fov * PI / 360)
  let [f, s, u] = from; if (a < 1) { s *= .75; u += .1 }
  const dir = c.D.clone().multiplyScalar(f).addScaledVector(side(c), s).add(new V(0, u, 0)).normalize()
  if (a > 1) h *= 1.24 // layar melebar: tinggi jadi batasnya, beri ruang kepala
  const dist = Math.min(52, Math.max(h / 2 / vt, w / 2 / (vt * a)) * 1.04 + w * .12)
  const p = look.clone().addScaledVector(dir, dist); p.y = Math.max(.5, p.y); return p
}
export function shot(c: any, look: any, from: number[], w: number, h: number, d = .5, fov = 44) { c.cx.fov(fov); return c.cx.go(view(c, look, from, w, h, fov), look, d) }
export function track(c: any, target: () => any, from: number[], w: number, h: number, d: number) { return c.cx.follow(() => { const l = target(); return [view(c, l, from, w, h), l] }, d, true) }

// hentakan saat kena: hit-stop, kilat, guncangan, korban pecah
export function hit(c: any, color = '#ffffff', shake = 1.3, kill = true) {
  c.cx.stop(); c.cx.inv(70); c.cx.lines(); c.cx.flash(color, .6); c.st.shake = Math.max(c.st.shake, shake); if (kill) c.hit(true)
}
export async function fade(c: any, list: any[], col: number, d = .7) { await Promise.all(list.map(o => dissolve(c.st, o, col, d))) }

// ---------- efek hantaman ----------
const addMat = (col: number, o = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
// bulan sabit 3D (tebasan / cakaran)
export function slash(c: any, p: any, col: number, r: number, rx = 0, ry = 0, rz = 0, d = .4) {
  const m: any = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 4, 40, PI * .95), addMat(col)); m.position.copy(p); m.rotation.set(rx, ry, rz); m.scale.set(r * .5, r * .5, r * .12); c.st.scene.add(m)
  return tw(c, d, k => { const s = r * (.5 + .7 * easeOut(k)); m.scale.set(s, s, r * .1 * (1 - k)); m.material.opacity = 1 - k * k; m.rotation.z = rz + k * .9 }).then(() => destroy(c.st, m))
}
// cincin gelombang pada bidang tertentu (normal), bisa mengembang atau menyusut (inward)
export function rings(c: any, p: any, normal: any, col: number, n: number, r: number, gap = .1, d = .6, inward = false) {
  for (let i = 0; i < n; i++) {
    const m: any = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 56), addMat(col, 0)); m.position.copy(p); m.quaternion.setFromUnitVectors(new V(0, 0, 1), normal.clone().normalize()); m.scale.setScalar(.01); c.st.scene.add(m)
    wait(c, i * gap + .001).then(() => tw(c, d, k => { const e = inward ? 1 - ease(k) : easeOut(k); m.scale.setScalar(Math.max(.01, r * e)); m.material.opacity = inward ? k : 1 - k })).then(() => destroy(c.st, m))
  }
}
// petir 3D bercabang
export function bolt(c: any, from: any, to: any, col: number, thick = .09, d = .28) {
  const g: any = new THREE.Group(), mat = addMat(col), core = addMat(0xffffff)
  const path = (a: any, b: any, n: number, jit: number, w: number, m: any, forks: boolean) => {
    let prev = a.clone(); for (let i = 1; i <= n; i++) {
      const q = a.clone().lerp(b, i / n); if (i < n) q.add(new V(rnd(jit), rnd(jit), rnd(jit)))
      const dir = q.clone().sub(prev), s: any = new THREE.Mesh(cyl(w, w, dir.length(), 5), m); s.position.copy(prev).addScaledVector(dir, .5); s.quaternion.setFromUnitVectors(UP, dir.normalize()); g.add(s); prev = q
      if (forks && i % 3 === 1 && i < n) path(q, q.clone().add(new V(rnd(2.4), -Math.random() * 1.6, rnd(2.4))), 3, .5, w * .45, mat, false) // cabang tidak bercabang lagi
    }
  }
  path(from, to, 10, 1, thick, mat, true); path(from, to, 10, .35, thick * .45, core, false); c.st.scene.add(g); sfx('thunder')
  return tw(c, d, k => { g.visible = (k * 14 | 0) % 3 !== 1; mat.opacity = core.opacity = 1 - k * k }).then(() => destroy(c.st, g))
}
// awan debu / asap bervolume (bola berfaset, bukan gambar datar)
export function dust(c: any, p: any, col: number, n = 14, r = 2, size = .7, rise = 1.4, d = 1.4, opacity = .75) {
  opacity *= .6; size *= .75
  const geo = new THREE.IcosahedronGeometry(1, 1), mat = std(col, { roughness: 1, metalness: 0, flatShading: true, transparent: true, opacity, depthWrite: false }), g: any = new THREE.Group()
  for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.6), m = put(g, geo, mat, p.x, p.y + rnd(.3), p.z, rnd(6), rnd(6), 0, .05); m.castShadow = false; m.userData = { x: Math.cos(a) * r * (.4 + Math.random() * .7), y: rise * (.2 + Math.random()), z: Math.sin(a) * r * (.4 + Math.random() * .7), s: size * (.6 + Math.random() * .8) } }
  c.st.scene.add(g)
  return tw(c, d, k => { const e = easeOut(k); g.children.forEach((m: any) => { const u = m.userData; m.position.set(p.x + u.x * e, p.y + u.y * e, p.z + u.z * e); m.scale.setScalar(u.s * (.3 + e)); m.rotation.y += .01 }); mat.opacity = opacity * (1 - k * k) }).then(() => destroy(c.st, g))
}
// percikan memanjang searah kecepatannya (logam beradu)
export function sparks(c: any, p: any, col: number, n = 30, spd = 10, life = .8, up = .8) {
  const g: any = new THREE.Group(), mat = addMat(col), geo = box(.04, .04, 1)
  const ps = Array.from({ length: n }, () => { const a = Math.random() * TAU, h = spd * (.3 + Math.random()), m: any = new THREE.Mesh(geo, mat); m.position.copy(p); g.add(m); return { m, v: new V(Math.cos(a) * h, spd * up * Math.random() + 1, Math.sin(a) * h) } })
  c.st.scene.add(g); let t = 0
  const stop = live(c.st, (_t, dt) => { t += dt; mat.opacity = Math.max(0, 1 - t / life); for (const q of ps) { q.v.y -= 20 * dt; q.m.position.addScaledVector(q.v, dt); if (q.m.position.y < .05) { q.m.position.y = .05; q.v.y *= -.4 } q.m.scale.z = Math.min(1.1, q.v.length() * .07); q.m.quaternion.setFromUnitVectors(new V(0, 0, 1), q.v.clone().normalize()) } if (t > life) { stop(); destroy(c.st, g) } })
}
// cipratan air
export function splash(c: any, p: any, r = 3) {
  const water = std(0x66c8ff, { roughness: .08, metalness: .4, emissive: 0x0a4a7a, transparent: true, opacity: .85 })
  shards(c.st, p.clone().setY(.3), 0x66c8ff, 90, 9, .17, 1.6, water, new THREE.IcosahedronGeometry(1, 0))
  rings(c, p.clone().setY(.2), UP, 0xbfeaff, 4, r * 2, .12, .9)
  for (const q of ring(p, r * .55, 9)) { const m: any = new THREE.Mesh(new THREE.ConeGeometry(.34, 2.6, 7), water.clone()); m.position.copy(q); c.st.scene.add(m); tw(c, .8, k => { const h = Math.sin(k * PI); m.scale.set(1 - k * .5, Math.max(.01, h * 1.4), 1 - k * .5); m.position.y = h * 1.7 }).then(() => destroy(c.st, m)) }
}
// lempeng tanah terbelah memanjang mengikuti arah tebasan
export function fissure(c: any, p: any, dir: any, col: number, len = 6) {
  const s = new V(-dir.z, 0, dir.x), mat = std(0x5a4638, { roughness: .95, flatShading: true, emissive: col, emissiveIntensity: .18 }), hot = addMat(col, .95), g: any = new THREE.Group()
  for (let i = 0; i < 12; i++) for (const k of [-1, 1]) { const q = p.clone().addScaledVector(dir, (i / 11 - .42) * len).addScaledVector(s, k * (.28 + Math.random() * .2)), m = put(g, rockGeo(1, 0, .3, i + k), mat, q.x, -1, q.z, 0, Math.random() * 3, -k * (.4 + Math.random() * .4), .34, .3 + Math.random() * .7, .36); m.userData.h = .1 + Math.random() * .25 }
  const line: any = new THREE.Mesh(box(.22, .06, len), hot); line.position.copy(p).addScaledVector(dir, len * .08).setY(.09); face(line, dir); g.add(line)
  c.st.scene.add(g)
  tw(c, .18, k => g.children.forEach((m: any) => { if (m.userData.h !== undefined) m.position.y = -1 + (1 + m.userData.h) * easeOut(k) }))
    .then(() => wait(c, 1.5)).then(() => tw(c, .6, k => { hot.opacity = .95 * (1 - k); g.children.forEach((m: any) => { if (m.userData.h !== undefined) m.position.y = m.userData.h - 1.2 * k * k }) })).then(() => destroy(c.st, g))
}
export { glow, std, put, shards, shockwave, live, destroy, easeOut, motes, sfx }

// silinder satuan yang direntangkan dari a ke b (tali, rantai lurus, lengan bergerak)
export const rod = (mat: any, r = .05) => { const m: any = new THREE.Mesh(cyl(r, r, 1, 6), mat); m.castShadow = true; return m }
export function stretch(m: any, a: any, b: any) { const d = b.clone().sub(a), l = d.length() || .001; m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m }
// rantai bermata torus dari a ke b
export function chain(a: any, b: any, mat: any, r = .16) {
  const g: any = new THREE.Group(), d = b.clone().sub(a), n = Math.max(2, Math.ceil(d.length() / (r * 2))), dir = d.clone().normalize(), geo = tor(r, r * .3, 10)
  for (let i = 0; i < n; i++) { const m: any = new THREE.Mesh(geo, mat); m.position.copy(a).addScaledVector(d, (i + .5) / n); m.quaternion.setFromUnitVectors(UP, dir); m.rotateY(i % 2 ? PI / 2 : 0); m.scale.set(1, 1.5, 1); m.castShadow = true; g.add(m) }
  return g
}
