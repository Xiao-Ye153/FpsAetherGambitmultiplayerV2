import * as THREE from 'three'
import { std, glow, put, greatSword, bladeGeo, knight, knightPose, capeWave, warhorse, gallop, dragon, dragonAnim, dragonPose, seraph, seraphAnim, golem, meteor, phoenix, phoenixAnim, lotus, lotusOpen } from './models3d'
import { fireball, fireShell, shockwave, shards, crater, spikes, portal, motes, dissolve, destroy, cracks, live, easeOut } from './fx3d'
import { tex, sprite, decal } from './vfx'
import { sfx } from './sfx'
import { hit, slash, rings, dust, sparks, fissure } from './director'
import { phalanx, execution, forge } from './anim/pawn'
import { archer, wolfPack, ironBull, griffin } from './anim/knight'
import { godHands, holyBell, grimoire, blackHole } from './anim/bishop'
import { cannon, flail, citadel } from './anim/rook'
import { tempest, medusa, kraken } from './anim/queen'
import { goldenLion, anubis, chronos, coronation } from './anim/king'
// Adegan pemanggilan titan 3D (puncak animasi kill).
// c = { st, cx, g: penyerang, V: posisi korban, D: arah serang, v: bidak korban, hit(), title() }
const V = THREE.Vector3, PI = Math.PI, TAU = PI * 2, UP = new THREE.Vector3(0, 1, 0)
const ease = (k: number) => k * k * (3 - 2 * k), lerp = (a: number, b: number, k: number) => a + (b - a) * k, rnd = (k = 1) => (Math.random() - .5) * k
const wait = (c: any, s: number) => c.st.tw(s, () => { })
const side = (c: any) => new V(-c.D.z, 0, c.D.x)
// titik relatif korban: f = searah serangan, s = ke samping, y = tinggi
const rel = (c: any, f: number, s: number, y: number) => c.V.clone().addScaledVector(c.D, f).addScaledVector(side(c), s).setY(y)
const cam = (c: any, pos: any, look: any, d = .5, fov = 46) => { c.cx.fov(fov); return c.cx.cam(pos, look, d) }
const face = (o: any, dir: any) => { o.rotation.y = Math.atan2(dir.x, dir.z) }
const ring = (p: any, r: number, n: number, off = 0) => Array.from({ length: n }, (_, i) => new V(p.x + Math.cos(i / n * TAU + off) * r, 0, p.z + Math.sin(i / n * TAU + off) * r))
const light = (c: any, p: any, col: number, power: number, i = 0) => { const l = c.st.tl[i]; l.position.copy(p); l.color.set(col); l.intensity = power }
const lava = () => { const t = tex('crack'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t }

// ledakan puncak: bola api berlapis, kubah kejut, serpihan batu, kawah
export function boom3d(c: any, col: number, r = 4.5) {
  const { st, V: P, cx } = c
  cx.stop(); cx.inv(80); cx.lines(); cx.flash('#ffffff', .75); sfx('boom'); sfx('thunder'); st.shake = Math.max(st.shake, 1.5)
  c.hit(true)
  fireball(st, P.clone().setY(.9), col, r * .72, 1.2)
  wait(c, .12).then(() => fireball(st, P.clone().add(new V(rnd(1), 1.7, rnd(1))), 0xff8a2a, r * .48, .95))
  shockwave(st, P, col, r * 1.7, .95, true)
  wait(c, .2).then(() => { shockwave(st, P, 0xffffff, r * 1.2, .65); st.shake = Math.max(st.shake, .9) })
  shards(st, P.clone().setY(.5), col, 44, 8.5, .19, 1.9)
  shards(st, P.clone().setY(.3), 0x9a8878, 28, 6.5, .28, 2.1)
  crater(st, P, col, r * .46, 1.7)
  cracks(st, P, col, r * 1.9)
  sprite(st, 'k_flare_01', P.clone().setY(1.4), 0xffffff, 1, r * 2.4, .4)
  for (let i = 0; i < 6; i++) sprite(st, 'k_smoke_07', P.clone().add(new V(rnd(r), .4, rnd(r))), col, .8, 3.2, 1.3, rnd(6), 2)
  light(c, P.clone().setY(2.2), col, 7)
}

// ---------- PION & RAJA: ksatria / raja raksasa menebas ----------
async function knightSeq(c: any, col: number) {
  const { st, V: P, D } = c, s = 1.05
  const home = P.clone().addScaledVector(D, -5 * s), kn = knight(col)
  kn.scale.setScalar(s); kn.position.copy(home).setY(-11); face(kn, D); knightPose(kn, -.35); st.scene.add(kn)
  const stop = live(st, t => capeWave(kn, t))
  sfx('rumble')
  const gate = portal(st, home.clone().setY(.12), col, 2.8 * s, UP)
  cam(c, rel(c, 2, 12.5, 1.7), rel(c, -3.4, 0, 3.4), .5, 50)
  await wait(c, .25)
  shards(st, home, col, 28, 7, .26)
  await st.tw(1, (k: number) => { kn.position.y = -11 * (1 - easeOut(k)); st.shake = Math.max(st.shake, .13) })
  sfx('choir'); light(c, home.clone().setY(5).addScaledVector(D, 2), col, 6, 1); motes(st, home, col, 80, 2.8, 4, 1.4)
  await cam(c, rel(c, .2, 9.6, 1.2), rel(c, -4.4, 0, 4.6), .45, 50)
  await wait(c, .4)
  cam(c, rel(c, 2.4, 12, 3.6), rel(c, -2.6, 0, 4.8), .8, 52)
  sfx('charge')
  await st.tw(.85, (k: number) => { knightPose(kn, lerp(-.35, -3.5, ease(k))); kn.position.copy(home).addScaledVector(D, -.35 * k) })
  await wait(c, .25)
  sfx('whoosh')
  await st.tw(.16, (k: number) => { knightPose(kn, lerp(-3.5, -.6, k * k)); kn.position.copy(home).addScaledVector(D, -.35 + .35 * k) })
  hit(c, '#dff2ff', 1.7); sfx('boom'); sfx('clang')
  fissure(c, P, D, col, 10); slash(c, P.clone().addScaledVector(D, -.4).setY(2.4), col, 4, 0, Math.atan2(-D.z, D.x), -PI * .22, .55); sparks(c, P.clone().setY(.4), col, 50, 11); dust(c, P.clone().setY(.3), 0x8a7a6a, 18, 3.6, .9, 1.6)
  cam(c, rel(c, 3.6, 10, 2.8), rel(c, -2.4, 0, 3.2), .9, 50)
  await wait(c, 1.1)
  gate.close()
  await dissolve(st, kn, col, .8)
  stop()
}

// ---------- PION: pedang surgawi ----------
async function swordSeq(c: any, col: number) {
  const { st, V: P } = c
  const gate = portal(st, P.clone().setY(13.5), col, 3.4, new V(0, -1, 0))
  cam(c, rel(c, 5.5, 8, 1.1), rel(c, 0, 0, 7), .55, 54)
  sfx('choir')
  const big = greatSword(8, col); big.rotation.x = PI; big.scale.set(1.9, 1, 1.9); big.position.set(P.x, 23, P.z); st.scene.add(big)
  const toCam = rel(c, 7, 9.5, 0).sub(P), yawCam = Math.atan2(toCam.x, toCam.z)
  light(c, P.clone().setY(8), col, 5, 1)
  await st.tw(.9, (k: number) => { big.position.y = 23 - 6 * ease(k); big.rotation.y = yawCam - (1 - ease(k)) * PI * 2 })
  const minis: any[] = []
  for (const [i, t] of ring(P, 3.1, 8).entries()) {
    const m = greatSword(2.7, col); m.rotation.x = PI; m.rotation.y = -i / 8 * TAU + PI / 2; m.position.set(t.x, 15, t.z); st.scene.add(m); minis.push(m)
    st.tw(.3, (k: number) => m.position.y = 15 - 12.55 * k * k).then(() => { sfx('slash'); shards(st, t, col, 8, 4, .14, 1); shockwave(st, t, col, 1.4, .4); st.shake = Math.max(st.shake, .4) })
    await wait(c, .09)
  }
  await wait(c, .35)
  await cam(c, rel(c, 7, 9.5, 2.8), rel(c, 0, 0, 4.4), .4, 52)
  sfx('charge')
  await st.tw(.4, (k: number) => { big.position.y = 17 + Math.sin(k * PI) * 1.3; big.rotation.y = yawCam + k * PI * 2 })
  await st.tw(.2, (k: number) => big.position.y = 17 - 9.7 * k * k)
  hit(c, '#fff2c0', 1.8); sfx('boom'); sfx('bell')
  for (let i = 0; i < 4; i++) wait(c, i * .09 + .001).then(() => rings(c, P.clone().setY(.4 + i * 1.7), UP, col, 1, 7 - i, 0, .65))
  shards(st, P.clone().setY(.5), col, 40, 9, .2, 1.9); shockwave(st, P, col, 9, .9, true); cracks(st, P, col, 10)
  spikes(st, ring(P, 3.9, 14, .2), std(col, { emissive: col, emissiveIntensity: .8, metalness: .6, roughness: .2, flatShading: true }), 2.2, .32, .02)
  cam(c, rel(c, 9.5, 7.5, 5), rel(c, 0, 0, 3.2), 1, 48)
  await wait(c, 1.2)
  gate.close(); minis.forEach(m => dissolve(st, m, col, .6))
  await dissolve(st, big, col, .8)
}

// ---------- KUDA: kavaleri api ----------
async function riderSeq(c: any, col: number) {
  const { st, V: P, D } = c, S = side(c), s = 1.15
  const h = warhorse(col); face(h, D)
  const off = S.clone().multiplyScalar(.62 * s) // supaya ujung tombak tepat ke korban
  const at = (d: number) => P.clone().add(off).addScaledVector(D, d).setY(0)
  h.position.copy(at(-14)); h.scale.setScalar(.3)
  const gate = portal(st, at(-14.6).setY(3), col, 3.3, D)
  cam(c, rel(c, -3, 10.5, 2.4), rel(c, -10, 0, 2.8), .45, 50)
  await wait(c, .45)
  st.scene.add(h); sfx('gallop'); sfx('roar')
  let puff = 0
  const stop = live(st, (t, dt) => {
    gallop(h, t)
    if ((puff += dt) > .04) { puff = 0; const b = h.position.clone().addScaledVector(D, -1.8); sprite(st, 'k_flame_05', b.clone().add(new V(rnd(.9), .5 + rnd(.6), rnd(.9))), col, 1, 2.4, .5, rnd(.5), 1.2); sprite(st, 'k_smoke_07', b.setY(.2), 0x8a6a5a, .7, 2.2, .7, rnd(6), .4) }
    light(c, h.position.clone().setY(4), col, 4, 1)
  })
  cam(c, rel(c, 1.8, 9.5, 1.6), rel(c, -4.2, 0, 2.8), 1.15, 48)
  await st.tw(1.15, (k: number) => { h.position.copy(at(lerp(-14, -7.4, ease(k)))); h.scale.setScalar(s * Math.min(1, .26 + k * 2)); st.shake = Math.max(st.shake, .07) })
  sfx('charge')
  const lance = h.userData.lance
  await st.tw(.3, (k: number) => { h.position.copy(at(lerp(-7.4, -4.4, k * k))); h.position.y = Math.sin(k * PI) * .7; lance.rotation.x = .62 * k })
  hit(c, '#ffd0a0', 1.6); sfx('boom'); sfx('clang')
  spikes(st, [1, 2, 3, 4, 5].flatMap(f => [-1, 0, 1].map(k => P.clone().addScaledVector(D, f * 1.1).addScaledVector(side(c), k * f * .55))), std(0x5a3a2a, { emissive: col, emissiveIntensity: .6, roughness: .8, flatShading: true }), 1.9, .34, .016)
  sparks(c, P.clone().setY(1.4), col, 60, 12); dust(c, P.clone().addScaledVector(D, 1.5).setY(.3), 0x9a7a5a, 18, 3.4, .9, 1.4)
  gate.close()
  cam(c, rel(c, 9, 13, 1.6), rel(c, .5, 0, 3.6), .5, 54)
  await st.tw(.85, (k: number) => { h.position.copy(at(lerp(-4.4, 6.6, k))); h.position.y = Math.sin(k * PI) * 3.6; h.rotation.x = -Math.cos(k * PI) * .36; lance.rotation.x = .62 * (1 - Math.min(1, k * 2)) })
  h.rotation.x = 0; sfx('boom'); st.shake = 1; crater(st, at(6.6), col, 1.5, .8); shockwave(st, at(6.6), col, 3.5, .6)
  await wait(c, .4)
  stop()
  await dissolve(st, h, col, .7)
}

// ---------- NAGA (kuda, menteri, raja) ----------
async function dragonSeq(c: any, col: number, belly: number, fire: number) {
  const { st, V: P, D } = c
  const d = dragon(col, belly), hover = rel(c, -7.2, .6, 4.6), big = 1.4
  d.userData.head.scale.setScalar(big); d.userData.segs.forEach((o: any) => o.scale.setScalar(big))
  const curve: any = new THREE.CatmullRomCurve3([rel(c, -17, -3, 15), rel(c, -10, 8, 9), rel(c, 1, 9.5, 5.5), rel(c, 8, 1, 6.5), rel(c, 1, -8.5, 5), rel(c, -8, -7, 5.6), rel(c, -11, 0, 5.6), hover, rel(c, -2, .3, 3.8), rel(c, 3.5, 0, 5.5), rel(c, 9, -3, 11), rel(c, 12, -7, 22)])
  curve.arcLengthDivisions = 500
  const L = curve.getLength()
  let uh = .5, best = 1e9
  for (let u = 0; u <= 1; u += .003) { const q = curve.getPointAt(u).distanceTo(hover); if (q < best) { best = q; uh = u } }
  let u = 0, jaw = 0, aimAt: any = null
  const head = d.userData.head
  dragonPose(d, curve, 0, L, .56 * big); st.scene.add(d)
  const stop = live(st, t => { dragonAnim(d, t); dragonPose(d, curve, u, L, .56 * big); if (aimAt) head.lookAt(aimAt); d.userData.jaw.rotation.x = jaw + Math.sin(t * 3) * .04; light(c, head.position, fire, 4, 1) })
  const gate = portal(st, curve.getPointAt(0), col, 3.2, curve.getTangentAt(0))
  sfx('roar')
  cam(c, rel(c, 8, 19, 4.5), rel(c, -3, 0, 6), .6, 54)
  await wait(c, .3)
  const follow = (pos: () => any, dur: number) => c.cx.follow(() => [pos(), head.position.clone().lerp(P, .3).setY(Math.max(2, head.position.y * .8))], dur)
  follow(() => rel(c, 5, 18, 5.5), 2.5)
  await st.tw(2.5, (k: number) => u = uh * (1 - Math.pow(1 - k, 1.5)))
  gate.close()
  aimAt = P.clone().setY(.8)
  sfx('roar'); sfx('charge')
  cam(c, rel(c, -1.8, 13.5, 2.8), rel(c, -3.8, 0, 3.4), .45, 52)
  await st.tw(.55, (k: number) => jaw = .75 * ease(k))
  // semburan napas
  c.cx.flash('#' + new THREE.Color(fire).getHexString(), .4)
  for (let i = 0; i < 9; i++) {
    head.updateMatrixWorld(true)
    const from = head.localToWorld(new V(0, -.25, 2)), to = P.clone().add(new V(rnd(1.6), .5, rnd(1.6))), ball = fireShell(fire, .5, .05)
    ball.position.copy(from); st.scene.add(ball); if (i % 3 === 0) sfx('whoosh')
    st.tw(.24, (k: number) => { ball.position.lerpVectors(from, to, k); ball.scale.setScalar(.35 + k * 1.1); ball.userData.u.t.value = k + i }).then(() => { st.scene.remove(ball); ball.material.dispose(); if (i % 2 === 0) { fireball(st, to, fire, 1.7, .7); shards(st, to, fire, 8, 4, .12, 1) } st.shake = Math.max(st.shake, .4) })
    await wait(c, .09)
  }
  await wait(c, .18)
  hit(c, '#ffd070', 1.7); sfx('boom'); sfx('thunder')
  for (let i = 0; i < 6; i++) wait(c, i * .08 + .001).then(() => fireball(st, P.clone().setY(.8 + i * 1.25), fire, 2.9 - i * .3, 1.05))
  cracks(st, P, fire, 10); shards(st, P.clone().setY(.5), fire, 40, 8, .18, 2)
  aimAt = null
  await st.tw(.3, (k: number) => jaw = .75 * (1 - k))
  cam(c, rel(c, -11, 8, 1.8), rel(c, 4, -1, 8), .7, 54)
  sfx('roar')
  await st.tw(1.6, (k: number) => u = uh + (1.22 - uh) * ease(k))
  await dissolve(st, d, col, .5)
  stop()
}

// ---------- MENTERI: seraphim ----------
async function seraphSeq(c: any, col: number) {
  const { st, V: P, D } = c, s = 1.3
  const a = seraph(col), home = P.clone().addScaledVector(D, -5.6)
  a.scale.setScalar(s); face(a, D); a.position.copy(home).setY(17); st.scene.add(a)
  let fold = 1
  const stop = live(st, t => seraphAnim(a, t, fold))
  const gate = portal(st, home.clone().setY(15), col, 3.6, new V(0, -1, 0))
  cam(c, rel(c, 2, 7, 1.1), rel(c, -5.5, 0, 6.5), .5, 52)
  sfx('choir'); motes(st, home.clone().setY(1), col, 90, 2.6, 3.5, 2.2); light(c, home.clone().setY(6).addScaledVector(D, 2.5), col, 5, 1)
  await st.tw(1.2, (k: number) => a.position.y = lerp(17, .8, easeOut(k)))
  cam(c, rel(c, 4.5, 4, 2.4), rel(c, -5.6, 0, 5.2), .7, 56)
  await st.tw(.45, (k: number) => fold = 1 - easeOut(k))
  c.cx.flash('#fff4d0', .5); sfx('thunder'); shockwave(st, home, col, 4.5, .7, true)
  shards(st, home.clone().setY(5), col, 30, 6, .14, 1.4)
  await wait(c, .6)
  // tombak cahaya
  const sp: any = new THREE.Group(), gold = std(0xf0bc4a, { metalness: 1, roughness: .2, emissive: 0x6a4200, emissiveIntensity: 1 }), gl = glow(col, 3.2)
  put(sp, new THREE.CylinderGeometry(.08, .08, 4.4, 8), gold); put(sp, bladeGeo(1.8, .55, .18), gl, 0, 2.1); put(sp, new THREE.CylinderGeometry(.06, .06, 1.1, 8), gold, 0, 2.1, 0, 0, 0, PI / 2); put(sp, new THREE.OctahedronGeometry(.26), gl, 0, -2.3)
  for (let i = 0; i < 3; i++) put(sp, new THREE.TorusGeometry(.24 - i * .04, .035, 6, 20), gl, 0, 1.6 - i * .35, 0, PI / 2)
  a.updateMatrixWorld(true)
  sp.position.copy(a.localToWorld(new V(1.58, 4.85, .12)))
  sp.quaternion.setFromUnitVectors(UP, P.clone().setY(.8).sub(sp.position).normalize()); sp.scale.setScalar(.01); st.scene.add(sp)
  await cam(c, rel(c, -.5, 13, 4.4), rel(c, -2.8, 0, 4), .5, 52)
  sfx('charge')
  await st.tw(.6, (k: number) => { sp.scale.setScalar(Math.max(.01, 1.35 * easeOut(k))); a.userData.armR.rotation.z = 2.5 + .3 * k })
  await wait(c, .15)
  sfx('whoosh')
  const from = sp.position.clone(), to = P.clone().setY(1.6)
  await st.tw(.22, (k: number) => { sp.position.lerpVectors(from, to, k * k); a.userData.armR.rotation.z = 2.8 - 2.2 * k })
  hit(c, '#f4e8ff', 1.5); sfx('bell'); sfx('choir')
  for (const [n, col2] of [[UP, col], [D, 0xfff0b0], [side(c), 0xffffff]] as any[]) rings(c, P.clone().setY(2), n, col2, 2, 5.5, .16, .9)
  motes(st, P.clone(), 0xfff0c0, 120, 2.6, 4.5, 1.8); sparks(c, P.clone().setY(1.6), 0xfff4d0, 40, 9)
  spikes(st, ring(P, 3, 10), std(0xffffff, { emissive: col, emissiveIntensity: .7, metalness: .5, roughness: .15, flatShading: true }), 2.4, .26, .025)
  cam(c, rel(c, 5, 10.5, 3.6), rel(c, -2.4, 0, 4), .8, 50)
  await wait(c, 1)
  dissolve(st, sp, col, .5)
  await st.tw(.55, (k: number) => a.position.y = .8 + 4 * k * k)
  gate.close()
  await dissolve(st, a, col, .7)
  stop()
}

// ---------- BENTENG: golem ----------
async function golemSeq(c: any, col: number) {
  const { st, V: P, D } = c
  const gm = golem(col, lava()), home = P.clone().addScaledVector(D, -3.1)
  gm.position.copy(home); face(gm, D); st.scene.add(gm)
  const { arms, core } = gm.userData
  // batu-batu berserakan lalu menyusun diri
  const parts = gm.userData.parts.map((o: any) => {
    const base = o.parent === gm ? new V() : o.parent.position, to = o.position.clone(), q = o.quaternion.clone()
    const a = Math.random() * TAU, r = 3 + Math.random() * 4, from = new V(Math.cos(a) * r, .3, Math.sin(a) * r * .6).sub(base)
    o.position.copy(from); o.rotation.set(rnd(6), rnd(6), rnd(6))
    return { o, to, q, from, q0: o.quaternion.clone(), d: Math.max(0, Math.min(1, (to.y + base.y) / 8)) * .55 + Math.random() * .1 }
  })
  core.visible = false
  cam(c, rel(c, 4.6, 9.5, 2), rel(c, -3, 0, 3), .45, 50)
  sfx('rumble'); cracks(st, home, col, 8)
  await st.tw(1.45, (k: number) => { st.shake = Math.max(st.shake, .11); for (const p of parts) { const t = Math.max(0, Math.min(1, (k * 1.45 - p.d) / .7)), e = ease(t); p.o.position.lerpVectors(p.from, p.to, e); p.o.position.y += Math.sin(t * PI) * 2; p.o.quaternion.copy(p.q0).slerp(p.q, e) } })
  core.visible = true; sfx('roar'); sfx('rumble'); c.cx.flash('#ff9a40', .4); st.shake = .9; shockwave(st, home, col, 5.5, .7, true)
  motes(st, home.clone().setY(1), col, 80, 2.6, 3, 1.3); light(c, home.clone().setY(4.5).addScaledVector(D, 2.5), col, 6, 1)
  await cam(c, rel(c, 2.6, 9.2, 1.2), rel(c, -3.1, 0, 4.2), .4, 52)
  await st.tw(.65, (k: number) => { const q = Math.sin(k * PI); gm.rotation.x = -.14 * q; arms.forEach((a: any, i: number) => a.rotation.z = (i ? 1 : -1) * .55 * q) })
  cam(c, rel(c, 2.2, 12, 3.4), rel(c, -1.8, 0, 3.4), .6, 52)
  sfx('charge')
  await st.tw(.65, (k: number) => { arms.forEach((a: any) => a.rotation.x = -2.9 * ease(k)); gm.rotation.x = -.18 * ease(k) })
  await wait(c, .18)
  sfx('whoosh')
  await st.tw(.17, (k: number) => { arms.forEach((a: any) => a.rotation.x = lerp(-2.9, -.65, k * k)); gm.rotation.x = lerp(-.18, .45, k * k) })
  hit(c, '#ffb060', 2.2); sfx('boom'); sfx('rumble')
  crater(st, P, col, 3, 1.8); cracks(st, P, col, 11); dust(c, P.clone().setY(.3), 0x8a7a6a, 28, 5, 1.2, 2, 1.8); shards(st, P.clone().setY(.4), 0x8a8078, 40, 9, .34, 2.1)
  spikes(st, [...ring(P, 3.4, 12), ...ring(P, 4.8, 16, .3)], std(0x8a7a6a, { roughness: .9, metalness: .05, emissive: col, emissiveIntensity: .25, flatShading: true }), 2.1, .42, .015)
  cam(c, rel(c, 6, 9.5, 2.6), rel(c, -2, 0, 3), .8, 50)
  await wait(c, 1.15)
  shards(st, home.clone().setY(4), 0x8a8078, 40, 6, .45, 1.8)
  await dissolve(st, gm, col, .75)
}

// ---------- BENTENG: meteor ----------
async function meteorSeq(c: any, col: number) {
  const { st, V: P } = c
  const m: any = meteor(col, lava()), shell = fireShell(col, 2.8); m.add(shell)
  const from = rel(c, -14, -11, 22), mid = rel(c, -8, -6.5, 15), hit = P.clone().setY(1.4)
  m.position.copy(from); m.scale.setScalar(.2); st.scene.add(m)
  const gate = portal(st, from, col, 4.2, hit.clone().sub(from))
  cam(c, rel(c, 7, 7.5, .9), rel(c, -6, -4.5, 12), .6, 56)
  let puff = 0
  const stop = live(st, (t, dt) => {
    shell.userData.u.t.value = t * 1.3; m.rotation.y += dt * .7; m.children[0].rotation.x += dt * .9
    if ((puff += dt) > .03) { puff = 0; const k = m.scale.x; sprite(st, 'k_fire_01', m.position.clone().add(new V(rnd(3), rnd(3), rnd(3)).multiplyScalar(k)), col, 3 * k, .4, .55, rnd(6)); if (Math.random() < .4) sprite(st, 'k_smoke_07', m.position.clone(), 0x6a5048, 2 * k, 5.5 * k, 1, rnd(6), 1) }
    light(c, m.position, col, 6, 1)
  })
  sfx('rumble')
  await st.tw(1.1, (k: number) => { m.position.lerpVectors(from, mid, ease(k)); m.scale.setScalar(.2 + 1.35 * easeOut(k)); st.shake = Math.max(st.shake, .08) })
  cam(c, rel(c, 10, 12, 3.4), rel(c, -2, -1.5, 5), .55, 52)
  await wait(c, .3)
  sfx('whoosh'); sfx('charge')
  await st.tw(.55, (k: number) => { m.position.lerpVectors(mid, hit, k * k); st.shake = Math.max(st.shake, .25 * k) })
  stop(); m.remove(shell); shell.material.dispose(); destroy(st, m); gate.close()
  boom3d(c, col, 7)
  wait(c, .22).then(() => { fireball(st, P.clone().setY(2.6), 0xffb040, 5.2, 1.5); shockwave(st, P, col, 14, 1.2); crater(st, P, col, 5, 1.5) })
  decal(st, 'k_circle_05', P, 0xff5a10, 3, 9, 2.6)
  cam(c, rel(c, 11.5, 11.5, 7), rel(c, 0, 0, 2.5), 1.3, 48)
  await wait(c, 1.7)
}

// ---------- MENTERI RATU: phoenix ----------
async function phoenixSeq(c: any, col: number) {
  const { st, V: P, D, g } = c, s = 1.4
  const ph = phoenix(col), A = g.position.clone().setY(0)
  const curve = new THREE.CatmullRomCurve3([A.clone().setY(.6), A.clone().addScaledVector(D, -1.5).setY(3.6), rel(c, -7, 6.5, 7), rel(c, 1, 8.5, 9), rel(c, 6, 0, 10), rel(c, 1, -7.5, 9), rel(c, -8, -3, 9.5), rel(c, -5, 0, 5.8), P.clone().setY(1.3)])
  const fly = (u: number) => { ph.position.copy(curve.getPointAt(u)); if (u < .99) ph.lookAt(curve.getPointAt(Math.min(1, u + .012))) }
  let sweep = 0, puff = 0
  fly(0); ph.scale.setScalar(.01); st.scene.add(ph)
  const stop = live(st, (t, dt) => {
    phoenixAnim(ph, t, sweep)
    if (ph.visible && (puff += dt) > .035) { puff = 0; sprite(st, 'k_flame_05', ph.position.clone().add(new V(rnd(1), rnd(.8), rnd(1))), Math.random() < .5 ? col : 0xffc040, 1.3, .3, .55, rnd(6)); sprite(st, 'k_light_01', ph.position.clone(), col, 2.2, .4, .4) }
    light(c, ph.position, 0xff8a2a, 5, 1)
  })
  sfx('choir'); sfx('whoosh'); fireball(st, A.clone().setY(1), col, 2.6, .9); shockwave(st, A, col, 4, .6); motes(st, A, 0xffc040, 80, 1.6, 4, 1.2)
  cam(c, rel(c, -3, 11, 2), A.clone().setY(3), .4, 52)
  await st.tw(.7, (k: number) => { fly(k * .14); ph.scale.setScalar(Math.max(.01, s * easeOut(k))) })
  c.cx.follow(() => [rel(c, 3, 16, 5), ph.position.clone().lerp(P, .2)], 1.9)
  await st.tw(1.9, (k: number) => fly(.14 + .6 * k))
  cam(c, rel(c, 5, 12, 3), rel(c, -2.6, 0, 4.6), .5, 52)
  sfx('charge'); sfx('roar')
  await st.tw(.75, (k: number) => { fly(.74 + .26 * k * k); sweep = Math.min(1, k * 2) })
  hit(c, '#ffb050', 1.8); sfx('boom'); sfx('whoosh')
  ring(P, 3.2, 10).forEach((q, i) => wait(c, i * .03 + .001).then(() => fireball(st, q.setY(.9), i % 2 ? 0xff7a1a : col, 1.7, .95)))
  fireball(st, P.clone().setY(1.4), 0xffc040, 2.4, .9); rings(c, P.clone().setY(.3), UP, 0xffa030, 3, 7, .1, .7); motes(st, P.clone(), 0xffb040, 120, 3.4, 5, 1.8); cracks(st, P, 0xff7a1a, 8)
  ph.visible = false
  await wait(c, .5)
  // lahir kembali dari api
  ph.visible = true; sweep = 0; ph.position.copy(P).setY(1.5); ph.lookAt(P.clone().addScaledVector(D, 1.6).setY(12)); ph.scale.setScalar(s * .5)
  cam(c, rel(c, 13, 12, 1.8), P.clone().setY(6.8), .4, 54)
  sfx('choir'); motes(st, P, 0xffc040, 140, 2.4, 6, 1.8); shockwave(st, P, col, 6, .9, true)
  await st.tw(1.3, (k: number) => { ph.position.set(P.x, 1.5 + 9 * ease(k), P.z); ph.scale.setScalar(s * (.5 + .8 * easeOut(k))) })
  stop()
  await dissolve(st, ph, col, .6)
}

// ---------- RATU: teratai kristal ----------
async function lotusSeq(c: any, col: number) {
  const { st, V: P, v } = c
  const l = lotus(col); l.position.copy(P); l.scale.setScalar(.01); lotusOpen(l, 0); st.scene.add(l)
  cam(c, rel(c, 5, 6.5, 2.8), P.clone().setY(1.4), .45, 48)
  sfx('choir'); const gate = portal(st, P.clone().setY(.1), col, 3.3, UP)
  light(c, P.clone().setY(3), col, 5, 1)
  await st.tw(.6, (k: number) => { l.scale.setScalar(Math.max(.01, 1.25 * easeOut(k))); l.rotation.y = k * 1.2 })
  for (let i = 0; i < 3; i++) { sfx('slash'); st.tw(.55, (k: number) => lotusOpen(l, 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2), i)); shockwave(st, P, col, 2.6 + i * 1.2, .55); await wait(c, .24) }
  motes(st, P, 0xffffff, 110, 3.4, 2.6, 2, .18)
  const y = v.position.y
  cam(c, rel(c, 3, 4.5, 9), P.clone().setY(1), 1.1, 48)
  await st.tw(1.15, (k: number) => { v.position.y = y + 2.2 * ease(k); v.rotation.y += .12; l.rotation.y = 1.2 + k * 1.5 })
  const ice = std(col, { emissive: col, emissiveIntensity: .7, metalness: .6, roughness: .12, flatShading: true })
  spikes(st, ring(P, 4.3, 16), ice, 2.8, .32, .02, 1.4)
  await cam(c, rel(c, 1, 10, 3.4), P.clone().setY(2.2), .5, 48)
  sfx('charge'); await wait(c, .2)
  await st.tw(.2, (k: number) => lotusOpen(l, 1 - 2 * k * k))
  sfx('thunder'); st.shake = .9; shockwave(st, P, 0xffffff, 3, .4, true)
  await st.tw(.45, (k: number) => { l.scale.setScalar(1.25 * (1 - .07 * Math.sin(k * PI * 3))); light(c, P.clone().setY(2.5), col, 3 + 8 * k, 1) })
  const crystal = std(col, { emissive: col, emissiveIntensity: .7, metalness: .6, roughness: .1, flatShading: true })
  destroy(st, l)
  hit(c, '#e8ffff', 1.5); sfx('clang'); sfx('bell'); rings(c, P.clone().setY(2.4), side(c), 0xffffff, 3, 6, .09, .6); rings(c, P.clone().setY(.3), UP, col, 3, 8, .1, .7)
  shards(st, P.clone().setY(2.4), col, 100, 10, .3, 2.2, crystal)
  cam(c, rel(c, 6, 10, 4), P.clone().setY(2), .9, 50)
  gate.close()
  await wait(c, 1.3)
}

// 5 animasi per jenis bidak (30 total); tiap animasi punya model, kamera, dan efek hantaman sendiri
export const TITANS: Record<string, ((c: any) => Promise<any>)[]> = {
  p: [c => knightSeq(c, 0x9fd8ff), c => swordSeq(c, 0xffd860), phalanx, execution, forge],
  n: [c => riderSeq(c, 0xff7a2a), archer, wolfPack, ironBull, griffin],
  b: [c => seraphSeq(c, 0xd0a0ff), godHands, holyBell, grimoire, blackHole],
  r: [c => golemSeq(c, 0xff8a2a), c => meteorSeq(c, 0xff5a20), cannon, flail, citadel],
  q: [c => phoenixSeq(c, 0xff6ad5), c => lotusSeq(c, 0x9fe8ff), tempest, medusa, kraken],
  k: [c => dragonSeq(c, 0xb8720c, 0xffedaa, 0xffa828), goldenLion, anubis, chronos, coronation]
}
export const TITAN_NAMES: Record<string, string[]> = {
  p: ['Ksatria Raksasa', 'Pedang Surgawi', 'Falanks Spartan', 'Algojo Kapak', 'Palu Penempa'],
  n: ['Kavaleri Api', 'Centaur Pemanah', 'Kawanan Serigala', 'Banteng Baja', 'Griffin'],
  b: ['Seraphim', 'Tangan Dewa', 'Lonceng Suci', 'Grimoire Terlarang', 'Lubang Hitam'],
  r: ['Golem Benteng', 'Meteor', 'Meriam Perunggu', 'Gada Berantai', 'Kastil Bangkit'],
  q: ['Phoenix Abadi', 'Teratai Kristal', 'Badai Petir', 'Tatapan Medusa', 'Kraken'],
  k: ['Naga Emas', 'Singa Emas', 'Penghakiman Anubis', 'Jam Pasir Waktu', 'Mahkota Agung']
}
