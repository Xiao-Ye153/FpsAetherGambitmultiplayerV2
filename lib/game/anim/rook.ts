import * as THREE from 'three'
import { rim, aim, cyl, sph, box, cone, tor, oct, lathe, rockGeo } from '../models3d'
import { crater, cracks, fireball, portal, spikes } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, rnd, clamp, wait, tw, at, side, face, ring, spawn, lamp, shot, track, hit, fade, slash, rings, dust, sparks, stretch, back, std, glow, put, shards, shockwave, live, destroy, easeOut, motes, sfx } from '../director'

// ============ 1. MERIAM PERUNGGU ============
function cannonModel(): any {
  const g: any = new THREE.Group()
  const bronze = rim(std(0xb87e34, { metalness: .96, roughness: .28 }), 0xffd890, .8), gold = std(0xf0c458, { metalness: 1, roughness: .2, emissive: 0x4a3200 })
  const wood = std(0x6a3a1a, { roughness: .75, metalness: .05 }), iron = std(0x45454e, { metalness: .92, roughness: .36 })
  const barrel: any = new THREE.Group(); barrel.position.set(0, 2.05, 0); g.add(barrel)
  const prof = [[0, -2], [.4, -1.98], [.72, -1.7], [.86, -1.45], [.82, -.4], [.68, 1.4], [.62, 2.2], [.86, 2.4], [.86, 2.75], [.52, 2.8], [.45, 2.2], [0, 2.18]]
  put(barrel, lathe(prof, 28), bronze, 0, 0, 0, PI / 2)
  for (const [z, r] of [[-1.35, .9], [-.4, .85], [.7, .77], [2.38, .88], [2.74, .86]]) put(barrel, tor(r, .085, 32), gold, 0, 0, z)
  put(barrel, sph(.28, 14, 10), gold, 0, 0, -2.18); put(barrel, tor(.22, .07, 16), gold, 0, 0, -2.45, 0, PI / 2)
  put(barrel, cyl(.24, .24, 2.2, 12), iron, 0, 0, -.1, 0, 0, PI / 2)
  for (let i = 0; i < 3; i++) put(barrel, oct(.17), glow(0xff8a30, 2.5), 0, .86 - i * .06, -.9 + i * .65, 0, 0, 0, .7, .5, 1.5)
  const fuse = put(barrel, cyl(.05, .05, .75, 6), std(0x2a1a0e, { roughness: 1 }), 0, 1.15, -1.35, -.3)
  const spark = put(barrel, oct(.2), glow(0xffc040, 4.5), 0, 1.55, -1.48); spark.visible = false
  const wheels: any[] = []
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(s * 1.42, 1.5, -.1); g.add(w); wheels.push(w)
    put(w, tor(1.38, .18, 36), wood, 0, 0, 0, 0, PI / 2); put(w, tor(1.52, .07, 36), iron, 0, 0, 0, 0, PI / 2)
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; put(w, box(.14, 1.28, .14), wood, 0, Math.cos(a) * .68, Math.sin(a) * .68, a) }
    put(w, cyl(.33, .33, .46, 12), iron, 0, 0, 0, 0, 0, PI / 2); put(w, cone(.18, .38, 10), gold, s * .4, 0, 0, 0, 0, -s * PI / 2)
    put(g, box(.34, .7, 2.5), wood, s * .95, 1.55, -.35); put(g, box(.32, .5, 2.9), wood, s * .78, .82, -2.25, -.4)
    for (const z of [.5, -.6]) put(g, box(.4, .14, .16), iron, s * .95, 1.93, z)
  }
  put(g, cyl(.16, .16, 3, 10), iron, 0, 1.5, -.1, 0, 0, PI / 2); put(g, box(1.9, .3, .5), wood, 0, .45, -3.3)
  g.userData = { barrel, wheels, fuse, spark }; return g
}
export async function cannon(c: any) {
  const { st, D } = c, can = cannonModel(), { barrel, wheels, fuse, spark } = can.userData
  const home = at(c, -9, 0, 0), start = at(c, -15, 0, 0)
  face(can, D); spawn(c, can, start)
  shot(c, at(c, -8.6, 0, 2), [.5, .9, .22], 8, 5.4, .01)
  sfx('rumble')
  let puff = 0
  await tw(c, 1.1, k => { can.position.lerpVectors(start, home, easeOut(k)); wheels.forEach((w: any) => w.rotation.x = easeOut(k) * 4.2); st.shake = Math.max(st.shake, .1 * (1 - k)); if (k * 7 > puff) { puff++; dust(c, can.position.clone(), 0x9a8060, 5, 1.5, .45, .6, .8, .55) } })
  sfx('clang')
  // membidik
  await tw(c, .6, k => barrel.rotation.x = -.2 * ease(k))
  sfx('charge')
  await shot(c, at(c, -10.4, 0, 3.6), [-.15, 1, .34], 4, 2.8, .4, 40)
  spark.visible = true
  for (let i = 0; i < 6; i++) { await tw(c, .11, k => { const q = (i + k) / 6; spark.position.set(0, 1.55 - q * .7, -1.48 + q * .22); fuse.scale.y = Math.max(.05, 1 - q); spark.rotation.y += 1 }); barrel.updateMatrixWorld(true); sparks(c, barrel.localToWorld(spark.position.clone()), 0xffd060, 8, 4, .35); sfx('step') }
  spark.visible = false
  // TEMBAK
  shot(c, at(c, -5.4, 0, 2.6), [.18, 1, .16], 13.5, 7.5, .14)
  await wait(c, .14)
  const muzzle = at(c, -6.1, 0, 2.65)
  sfx('boom'); sfx('thunder'); c.cx.flash('#ffd080', .65); st.shake = 1.5
  fireball(st, muzzle, 0xffa030, 2.1, .6); sparks(c, muzzle, 0xffc050, 50, 12); dust(c, muzzle, 0xb8b0a8, 18, 2.6, .9, 1.6, 1.8, .7); rings(c, muzzle, D, 0xffd090, 2, 2.8, .07, .4); dust(c, at(c, -8, 0, .2), 0x9a8060, 14, 3, .7, .8, 1.2, .6)
  tw(c, .14, k => can.position.copy(home).addScaledVector(D, -1.6 * easeOut(k))).then(() => tw(c, .5, k => can.position.copy(home).addScaledVector(D, -1.6 + 1.2 * ease(k))))
  const ballM: any = new THREE.Group(), blk = rim(std(0x24242c, { metalness: .95, roughness: .3 }), 0xff8a30, 1.4)
  put(ballM, sph(.62, 20, 14), blk); put(ballM, tor(.63, .07, 28), glow(0xff7a20, 2.6)); spawn(c, ballM, muzzle)
  const target = at(c, 0, 0, .8); let tr = 0
  track(c, () => ballM.position.clone().lerp(target, .35), [.2, 1, .14], 9, 5.5, .6)
  await tw(c, .62, k => { ballM.position.lerpVectors(muzzle, target, k); ballM.position.y += Math.sin(k * PI) * 2.4; ballM.rotation.x += .4; if (k * 12 > tr) { tr++; dust(c, ballM.position.clone(), 0xa8a098, 3, .6, .35, .3, .6, .6) } })
  hit(c, '#ffb040', 2.4); sfx('boom'); destroy(st, ballM)
  // awan jamur
  for (let i = 0; i < 6; i++) wait(c, i * .07 + .001).then(() => dust(c, at(c, 0, 0, .5 + i * 1.05), i < 2 ? 0x8a6a4a : 0x6a5a52, 8, .9, 1, .8, 2.2, .85))
  wait(c, .45).then(() => { dust(c, at(c, 0, 0, 7), 0x7a6a62, 26, 3.4, 1.7, 1.4, 2, .9); fireball(st, at(c, 0, 0, 6.6), 0xff8a30, 2.6, 1) })
  shards(st, at(c, 0, 0, .7), 0x34343c, 60, 11, .24, 2.2, std(0x34343c, { metalness: .95, roughness: .3, flatShading: true }))
  spikes(st, ring(c.V, 1.9, 10), std(0x7a5a3a, { roughness: .95, flatShading: true }), 2.4, .5, .008, .5)
  shockwave(st, c.V, 0xffb060, 8, .7, true); crater(st, c.V, 0xff7a20, 2.6, 2)
  shot(c, at(c, 0, 0, 4), [.8, .65, .18], 12, 11, .5)
  await wait(c, 1.35)
  await shot(c, at(c, -6, 0, 2), [.85, .55, .2], 10, 6, .7)
  dust(c, at(c, -6.6, 0, 2.6), 0xc8c0b8, 8, .8, .45, 1.8, 1.2, .6); await wait(c, .4)
  await fade(c, [can], 0xffb040, .6)
}

// ============ 2. GADA BERANTAI ============
function fistModel(): any {
  const g: any = new THREE.Group()
  const steel = rim(std(0x767a88, { metalness: .95, roughness: .28 }), 0xff9a40, .8), dark = std(0x33343e, { metalness: .9, roughness: .42 }), gold = std(0xe6ac3c, { metalness: 1, roughness: .24, emissive: 0x3a2200 })
  put(g, box(1.7, 1.6, 1.35), steel)
  for (let i = 0; i < 4; i++) { put(g, box(.44, .5, .5), steel, .95, -.55 + i * .37, .25, 0, 0, 0, 1, .72, 1); put(g, box(.38, .34, .9), dark, .9, -.55 + i * .37, -.25); put(g, cone(.09, .34, 5), gold, 1.28, -.55 + i * .37, .3, 0, 0, -PI / 2) }
  put(g, box(.5, .55, 1.1), steel, -.2, .95, .35, 0, -.3, 0)
  put(g, cyl(.86, 1.02, 2.2, 10), dark, -1.9, 0, 0, 0, 0, PI / 2); for (const x of [-1.05, -2, -2.9]) put(g, tor(1.02, .12, 24), gold, x, 0, 0, 0, PI / 2)
  put(g, oct(.38), glow(0xff6a20, 3), -.15, 0, .74, 0, 0, 0, 1, 1.3, .5)
  put(g, cyl(.22, .24, 2.6, 10), std(0x4a2a14, { roughness: .8 }), .2, 0, 0); put(g, tor(.32, .09, 18), gold, .2, 1.35, 0, PI / 2); put(g, tor(.28, .09, 16), dark, .2, 1.6, 0)
  g.userData.tip = new V(.2, 1.75, 0); return g
}
function flailBall(): any {
  const g: any = new THREE.Group()
  const iron = rim(std(0x3e3c48, { metalness: .95, roughness: .3, flatShading: true }), 0xff7a20, 1.3), steel = std(0xd0d4e0, { metalness: .95, roughness: .22 }), hot = glow(0xff6a10, 3.2)
  put(g, new THREE.IcosahedronGeometry(1.25, 1), iron)
  const dirs = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = new Set<string>()
  for (let i = 0; i < dirs.count; i++) { const d = new V(dirs.getX(i), dirs.getY(i), dirs.getZ(i)).normalize(), key = d.toArray().map(n => n.toFixed(2)).join(); if (seen.has(key)) continue; seen.add(key); aim(put(g, cone(.32, 1.15, 6), steel, d.x * 1.65, d.y * 1.65, d.z * 1.65), d); const r = put(g, tor(.34, .07, 12), hot, d.x * 1.17, d.y * 1.17, d.z * 1.17); r.quaternion.setFromUnitVectors(new V(0, 0, 1), d) }
  return g
}
export async function flail(c: any) {
  const { st, D, v } = c, S = side(c), H = at(c, -4.2, 0, 7.4)
  const fist = fistModel(), ball = flailBall()
  // kepalan: sumbu X lokal ke arah serangan
  fist.rotation.y = Math.atan2(-D.z, D.x); fist.position.copy(H).add(new V(0, -1.75, 0))
  const gate = portal(st, fist.position.clone().addScaledVector(D, -3.4), 0xff7a20, 2.1, D)
  fist.scale.setScalar(.01); spawn(c, fist); const tip = H.clone(); tip.addScaledVector(D, .2)
  const linkM = std(0x8a8c98, { metalness: .95, roughness: .3 }), links = Array.from({ length: 20 }, () => { const m: any = new THREE.Mesh(tor(.24, .075, 10), linkM); m.castShadow = true; return spawn(c, m) })
  const draw = (sag: number) => links.forEach((m, i) => {
    const p = (s: number) => tip.clone().lerp(ball.position, s).add(new V(0, -Math.sin(s * PI) * sag, 0)), s = (i + .5) / 20
    m.position.copy(p(s)); m.quaternion.setFromUnitVectors(UP, p(Math.min(1, s + .03)).sub(p(Math.max(0, s - .03))).normalize()); m.rotateY(i % 2 ? PI / 2 : 0); m.scale.set(1, 1.5, 1)
  })
  spawn(c, ball, tip.clone().add(new V(0, -3.2, 0))); ball.scale.setScalar(.01); draw(.3)
  shot(c, at(c, -2.4, 0, 5.4), [.7, .75, .36], 13, 10, .01, 48)
  sfx('rumble')
  await tw(c, .55, k => { const s = Math.max(.01, back(k)); fist.scale.setScalar(s); ball.scale.setScalar(s); draw(.3) })
  // memutar di atas kepala, makin cepat
  let turn = 0
  shot(c, at(c, -3, 0, 6.6), [.72, .6, .55], 12.5, 9, 1.2, 48)
  await tw(c, 2, k => {
    const a = TAU * 3.25 * Math.pow(k, 1.6), r = lerp(.4, 4.3, Math.min(1, k * 1.7))
    ball.position.set(tip.x + Math.cos(a) * r, tip.y - 3 * (1 - Math.min(1, k * 1.5)) + Math.sin(a) * .25, tip.z + Math.sin(a) * r); ball.rotation.x = a; ball.rotation.z = a * .7
    fist.rotation.z = Math.cos(a) * .12; draw(.25 * (1 - k)); st.shake = Math.max(st.shake, .08 * k)
    if (a / TAU > turn) { turn++; sfx('whoosh'); rings(c, tip.clone(), UP, 0xffa050, 1, r, 0, .35) }
  })
  fist.rotation.z = 0
  const from = ball.position.clone(), high = H.clone().addScaledVector(D, -2.2).add(new V(0, 4, 0))
  shot(c, at(c, -2.4, 0, 5.6), [.05, 1, .08], 13, 11.5, .45, 48)
  sfx('charge')
  await tw(c, .45, k => { ball.position.lerpVectors(from, high, ease(k)); fist.rotation.z = .5 * ease(k); draw(.4 * k) })
  await wait(c, .17); sfx('whoosh')
  const land = at(c, 0, 0, 1.3)
  await tw(c, .18, k => { const e = k * k; ball.position.lerpVectors(high, land, e); ball.position.addScaledVector(D, Math.sin(e * PI) * 1.2); ball.position.y += Math.sin(e * PI) * 2.4; fist.rotation.z = .5 - .95 * e; draw(.1) })
  hit(c, '#ff9a40', 2.5); sfx('boom'); sfx('clang'); sfx('rumble')
  crater(st, c.V, 0xff6a10, 3.6, 1.9); cracks(st, c.V, 0xff7a20, 10)
  sparks(c, at(c, 0, 0, .4), 0xffb050, 90, 13, 1); dust(c, at(c, 0, 0, .3), 0x8a6850, 26, 5, 1.1, 1.8, 1.7)
  shards(st, at(c, 0, 0, 1), 0xd0d4e0, 40, 9, .2, 2, std(0xd0d4e0, { metalness: .95, roughness: .2, flatShading: true }), cone(.6, 2.4, 5))
  rings(c, at(c, 0, 0, .3), UP, 0xffb060, 3, 9, .09, .7)
  await tw(c, .18, k => { ball.position.y = land.y + Math.sin(k * PI) * .8; draw(.5) })
  await wait(c, .65)
  shot(c, at(c, -1.6, 0, 2.8), [.85, .6, .16], 11, 8, .8)
  await wait(c, .45)
  const b0 = ball.position.clone()
  sfx('clang'); await tw(c, .6, k => { ball.position.lerpVectors(b0, tip.clone().add(new V(0, -3, 0)), ease(k)); fist.rotation.z = -.45 * (1 - k); draw(.2) })
  gate.close(); await fade(c, [fist, ball, ...links], 0xff8a30, .6)
}

// ============ 3. KASTIL BANGKIT ============
function castle(): any {
  const g: any = new THREE.Group()
  const stone = rim(std(0xb4a890, { roughness: .85, metalness: .08, flatShading: true }), 0xffe0b0, .35), stone2 = std(0x8a7e6a, { roughness: .9, flatShading: true })
  const roof = std(0x2a4a9a, { roughness: .45, metalness: .4, flatShading: true, emissive: 0x0a1440 }), flagM = std(0xc8281e, { roughness: .7, side: THREE.DoubleSide, emissive: 0x4a0804 })
  const gold = std(0xf0c458, { metalness: 1, roughness: .22, emissive: 0x4a3200 }), win = glow(0xffb040, 3)
  const towers: any[] = [], walls: any[] = [], flags: any[] = [], R = 3.5
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const t: any = new THREE.Group(); t.position.set(sx * R, 0, sz * R); t.userData = { sx, sz }; g.add(t); towers.push(t)
    put(t, cyl(1.02, 1.28, 5.4, 10), stone, 0, 2.7); put(t, cyl(1.42, 1.42, .35, 10), stone2, 0, .18); put(t, cyl(1.3, 1.08, .55, 10), stone2, 0, 5.6)
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(t, box(.42, .55, .3), stone, Math.cos(a) * 1.18, 6.12, Math.sin(a) * 1.18, 0, PI / 2 - a, 0) }
    put(t, cone(1.12, 2.4, 10), roof, 0, 7.1); put(t, cyl(.05, .05, 1.3, 6), gold, 0, 8.9)
    const f = put(t, new THREE.PlaneGeometry(1.2, .65), flagM, .62, 9.2, 0); flags.push(f)
    for (const [y, a] of [[2.2, 0], [4, PI / 2], [2.9, PI], [4.4, -PI / 2]]) put(t, box(.26, .62, .12), win, Math.sin(a) * 1.12, y, Math.cos(a) * 1.12, 0, a, 0)
  }
  for (let i = 0; i < 4; i++) {
    const w: any = new THREE.Group(), a = i * PI / 2; w.rotation.y = a; w.userData = { a }; w.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.add(w); walls.push(w)
    put(w, box(5, 3.6, .75), stone, 0, 1.8); put(w, box(5.1, .3, .95), stone2, 0, 3.7); put(w, box(5.05, .45, .9), stone2, 0, .22)
    for (let n = -3; n <= 3; n++) put(w, box(.44, .55, .85), stone, n * .72, 4.12)
    for (let row = 0; row < 4; row++) for (let n = -2; n <= 2; n++) put(w, box(.8, .34, .06), stone2, n * .98 + (row % 2) * .4, .75 + row * .74, .4)
    if (i === 0) { put(w, box(1.5, 2.1, .12), std(0x4a2a12, { roughness: .8 }), 0, 1.05, .42); put(w, cyl(.75, .75, .12, 16), std(0x4a2a12, { roughness: .8 }), 0, 2.1, .42, PI / 2); put(w, tor(.86, .14, 24), gold, 0, 2.1, .46); for (let n = -2; n <= 2; n++) put(w, box(.09, 2.5, .08), gold, n * .3, 1.3, .52) }
  }
  g.userData = { towers, walls, flags }; return g
}
export async function citadel(c: any) {
  const { st, D, v } = c, k0 = castle(), { towers, walls, flags } = k0.userData
  k0.rotation.y = Math.atan2(D.x, D.z); spawn(c, k0, c.V.clone().setY(-11))
  const wave = live(st, t => flags.forEach((f: any, i: number) => { f.rotation.y = Math.sin(t * 5 + i) * .35; f.scale.x = 1 + Math.sin(t * 9 + i * 2) * .1 }))
  shot(c, at(c, 0, 0, 3), [.85, .52, .7], 12, 8, .45)
  sfx('rumble'); cracks(st, c.V, 0xffb040, 12); dust(c, c.V, 0xa89878, 30, 6.4, 1.3, 1.2, 2, .65)
  await tw(c, 1.4, k => { k0.position.y = -11 * (1 - easeOut(k)); st.shake = Math.max(st.shake, .22 * (1 - k * .6)) })
  sfx('choir'); lamp(c, at(c, 0, 0, 4), 0xffc060, 6, 1)
  // sorot ke halaman dalam: korban terkepung
  await shot(c, at(c, 0, 0, 1.6), [.34, .22, 1.5], 9, 8, .75)
  for (const t of towers) { const p = t.position.clone().setY(8); k0.updateMatrixWorld(true); const w = k0.localToWorld(p); rings(c, w, UP, 0xffd070, 1, 1.6, 0, .45) }
  sfx('charge'); await wait(c, .55)
  shot(c, at(c, 0, 0, 2.4), [1, .42, .52], 10.5, 7.5, .5)
  sfx('rumble')
  const squeeze = (q: number) => {
    const R = lerp(3.5, 1.05, q)
    towers.forEach((t: any) => { const { sx, sz } = t.userData; t.position.set(sx * R, 0, sz * R); t.rotation.set(-sz * .2 * q, 0, sx * .2 * q) })
    walls.forEach((w: any) => { const { a } = w.userData; w.position.set(Math.sin(a) * (R - .15), 0, Math.cos(a) * (R - .15)); w.scale.x = Math.max(.28, 1 - q * .72) })
  }
  await tw(c, .45, k => { squeeze(.18 * ease(k)) }); sfx('clang'); st.shake = .6
  await wait(c, .2)
  await tw(c, .3, k => { squeeze(.18 + .82 * k * k * k); v.scale.x = v.scale.z = Math.max(.35, 1 - k * .6) })
  hit(c, '#ffd890', 2.4); sfx('boom'); sfx('clang')
  const block = std(0xa89c84, { roughness: .9, flatShading: true })
  shards(st, at(c, 0, 0, 2.2), 0xa89c84, 70, 10, .34, 2.3, block, new THREE.BoxGeometry(1.5, 1, 1.1))
  sparks(c, at(c, 0, 0, 3), 0xffd070, 60, 11); dust(c, at(c, 0, 0, .4), 0xb8a888, 34, 6, 1.4, 2.4, 2, .85); shockwave(st, c.V, 0xffc060, 9, .8)
  await wait(c, .7)
  shot(c, at(c, 0, 0, 2.4), [.85, .55, .38], 13, 8.5, .8)
  sfx('rumble')
  const base = towers.map((t: any) => ({ p: t.position.clone(), r: t.rotation.clone() }))
  await tw(c, 1.1, k => {
    const e = k * k
    towers.forEach((t: any, i: number) => { const { sx, sz } = t.userData; t.rotation.set(base[i].r.x + sz * 1.25 * e, 0, base[i].r.z - sx * 1.25 * e); t.position.y = -4.4 * e * k })
    walls.forEach((w: any, i: number) => { w.position.y = -4.6 * clamp(k * 1.25 - i * .06) })
    st.shake = Math.max(st.shake, .18 * (1 - k))
  })
  dust(c, at(c, 0, 0, .3), 0xa89878, 24, 4.4, 1.3, 1.4, 1.6, .7); crater(st, c.V, 0xffb040, 2.8, 1)
  wave(); await fade(c, [k0], 0xffc060, .55)
}
