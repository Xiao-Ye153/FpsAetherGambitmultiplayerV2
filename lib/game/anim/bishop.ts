import * as THREE from 'three'
import { rim, aim, cyl, sph, box, cone, tor, oct, lathe, rockGeo } from '../models3d'
import { crater, cracks } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, rnd, clamp, wait, tw, at, side, face, spawn, lamp, shot, hit, fade, rings, dust, sparks, rod, stretch, chain, back, std, glow, put, shards, shockwave, live, destroy, easeOut, motes, sfx } from '../director'

const addMat = (col: number, o = 1, extra: any = {}) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, ...extra })

// ============ 1. TANGAN DEWA ============
function godHand(): any {
  const g: any = new THREE.Group()
  const marble = rim(std(0xf3e4c6, { roughness: .34, metalness: .35, emissive: 0x2e220c }), 0xffd86a, 1.1), gold = std(0xe8b34a, { metalness: 1, roughness: .22, emissive: 0x4a3000 }), gem = glow(0xffe890, 3)
  put(g, box(2, .62, 1.8), marble); put(g, sph(.52, 14, 10), marble, .55, -.08, -.45, 0, 0, 0, 1.1, .65, 1.3)
  put(g, tor(.52, .055, 28), gold, 0, .35, -.05, PI / 2); put(g, oct(.27), gem, 0, .37, -.05, 0, 0, 0, 1, .5, 1)
  const joints: any[] = []
  ;[[-.75, .85], [-.25, 1.05], [.25, 1.12], [.75, .95]].forEach(([x, L]) => {
    put(g, sph(.28, 10, 8), marble, x, .06, .9)
    const j1 = new THREE.Group(); j1.position.set(x, 0, .9); g.add(j1); put(j1, cyl(.22, .24, L, 10), marble, 0, 0, L / 2, PI / 2); put(j1, sph(.23, 10, 8), marble, 0, 0, L)
    const j2 = new THREE.Group(); j2.position.set(0, 0, L); j1.add(j2); put(j2, cyl(.19, .22, L * .76, 10), marble, 0, 0, L * .38, PI / 2); put(j2, sph(.2, 10, 8), marble, 0, 0, L * .76); put(j2, tor(.23, .045, 14), gold, 0, 0, .12)
    const j3 = new THREE.Group(); j3.position.set(0, 0, L * .76); j2.add(j3); put(j3, cyl(.14, .19, L * .6, 10), marble, 0, 0, L * .3, PI / 2); put(j3, sph(.14, 10, 8), marble, 0, 0, L * .6); put(j3, box(.17, .06, .28), gold, 0, .14, L * .46)
    joints.push([j1, j2, j3])
  })
  const t1 = new THREE.Group(); t1.position.set(.95, -.1, -.15); g.add(t1); put(t1, cyl(.25, .31, .9, 10), marble, 0, 0, .45, PI / 2); put(t1, sph(.25, 10, 8), marble, 0, 0, .9)
  const t2 = new THREE.Group(); t2.position.set(0, 0, .9); t1.add(t2); put(t2, cyl(.16, .24, .75, 10), marble, 0, 0, .37, PI / 2); put(t2, sph(.16, 10, 8), marble, 0, 0, .75); put(t2, box(.18, .06, .3), gold, 0, .16, .55)
  put(g, cyl(.78, .98, 1.5, 16), marble, 0, 0, -1.55, PI / 2)
  for (const z of [-1.05, -2]) put(g, tor(.93, .15, 28), gold, 0, 0, z)
  for (let i = 0; i < 8; i++) put(g, oct(.15), gem, Math.cos(i / 8 * TAU) * 1.08, Math.sin(i / 8 * TAU) * 1.08, -1.05)
  const puff = std(0xfff2d8, { roughness: 1, metalness: 0, flatShading: true, emissive: 0x57462a })
  for (let i = 0; i < 10; i++) put(g, new THREE.IcosahedronGeometry(.5 + (i % 3) * .18, 1), puff, Math.sin(i * 2.3) * .9, Math.cos(i * 1.9) * .6, -2.6 - (i % 4) * .38)
  g.userData.curl = (k: number) => {
    for (const [a, b, d] of joints) { a.rotation.x = k * 1.05; b.rotation.x = k * 1.15; d.rotation.x = k * .9 }
    t1.rotation.set(k * .75, .8 - k * .75, 0); t2.rotation.set(k * .3, -.35 - k * .45, 0)
  }
  g.userData.curl(.12); return g
}
// jari menghadap atas, telapak menghadap "dir"
const palmTo = (dir: any) => new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), dir.clone().normalize()).multiply(new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), UP))
function cloudBank(c: any, p: any, col: number, glowCol: number, n = 22, w = 5) {
  const g: any = new THREE.Group(), m = std(col, { roughness: 1, metalness: 0, flatShading: true, emissive: glowCol, transparent: true, opacity: .96 })
  for (let i = 0; i < n; i++) { const a = i * 2.4, r = w * Math.sqrt((i + .5) / n); put(g, new THREE.IcosahedronGeometry(1.1 + (i % 4) * .28, 1), m, Math.cos(a) * r, Math.sin(i * 1.3) * .35, Math.sin(a) * r, i, i * 2, 0, 1, .55, 1).castShadow = false }
  g.scale.setScalar(.01); spawn(c, g, p); tw(c, .6, k => g.scale.setScalar(Math.max(.01, back(k)))); return g
}
export async function godHands(c: any) {
  const { st, D, v } = c, y0 = v.position.y, S = side(c)
  const clouds = cloudBank(c, at(c, -1.2, 0, 14), 0xfff0cc, 0x7a6030)
  const A = godHand(); A.scale.setScalar(1.3); face(A, D); spawn(c, A, at(c, -1.35, 0, 15))
  shot(c, at(c, 0, 0, 6), [.8, .6, -.08], 9, 11, .01)
  sfx('choir'); lamp(c, at(c, 1, 2, 7), 0xffd86a, 6, 1)
  shot(c, at(c, -.6, 0, 2.6), [.72, .7, .16], 8, 6.5, 1.3)
  await tw(c, 1.2, k => A.position.copy(at(c, -1.35, 0, lerp(15, 2.45, easeOut(k)))))
  await shot(c, at(c, -.6, 0, 1.6), [.25, 1, .16], 8.6, 5.6, .3, 42)
  sfx('rumble'); await tw(c, .38, k => A.userData.curl(lerp(.12, 1, ease(k))))
  sfx('clang'); st.shake = .5; sparks(c, at(c, 0, 0, 1.4), 0xffe090, 20, 5, .5); await wait(c, .2)
  await tw(c, .8, k => { A.position.y = 2.45 + 3.6 * ease(k); v.position.y = y0 + 3.6 * ease(k) })
  // dua telapak saling menghimpit
  const B = godHand(); B.scale.setScalar(.01); spawn(c, B, at(c, 0, 5.6, 3.5)); B.quaternion.copy(palmTo(S.clone().negate())); B.userData.curl(.05)
  const q0 = A.quaternion.clone(), q1 = palmTo(S), p0 = A.position.clone(), left = at(c, 0, -5.4, 3.5), right = at(c, 0, 5.4, 3.5)
  shot(c, at(c, 0, 0, 4.4), [1, .1, .06], 14, 7.5, .65)
  sfx('charge')
  await tw(c, .6, k => { const e = ease(k); A.position.lerpVectors(p0, left, e); A.quaternion.copy(q0).slerp(q1, e); A.userData.curl(lerp(1, .05, e)); B.scale.setScalar(Math.max(.01, 1.3 * back(k))); v.rotation.y += .14 })
  await tw(c, .35, k => { A.position.copy(left).addScaledVector(S, -.7 * ease(k)); B.position.copy(right).addScaledVector(S, .7 * ease(k)) })
  await wait(c, .18)
  const a0 = A.position.clone(), b0 = B.position.clone(), a1 = at(c, 0, -.48, 3.5), b1 = at(c, 0, .48, 3.5)
  await tw(c, .16, k => { A.position.lerpVectors(a0, a1, k * k * k); B.position.lerpVectors(b0, b1, k * k * k) })
  hit(c, '#ffe9a0', 2.3); sfx('boom'); sfx('bell')
  const mid = at(c, 0, 0, 4.4)
  rings(c, mid, D, 0xffd86a, 4, 8.5, .09, .8); sparks(c, mid, 0xffe080, 80, 12, 1); dust(c, mid, 0xffe6a0, 20, 4.2, .8, 1.5, 1.4, .6)
  shards(st, mid, 0xffd86a, 50, 8, .16, 1.9)
  await wait(c, .65)
  shot(c, at(c, 0, 0, 3.4), [.78, .65, .22], 12, 9, .75)
  motes(st, at(c, 0, 0, .3), 0xffe080, 140, 2.6, 2.4, 2, .2)
  await tw(c, .65, k => { const e = ease(k); A.position.copy(a1).addScaledVector(S, -3 * e); B.position.copy(b1).addScaledVector(S, 3 * e); A.userData.curl(.05 + .3 * e); B.userData.curl(.05 + .3 * e) })
  await wait(c, .35)
  await fade(c, [A, B, clouds], 0xffd86a, .7)
}

// ============ 2. LONCENG SUCI ============
function bellModel(): any {
  const g: any = new THREE.Group()
  const bronze = rim(std(0xb5823a, { metalness: .96, roughness: .27, side: THREE.DoubleSide }), 0xffe0a0, .9), dark = std(0x6a461c, { metalness: .9, roughness: .45 }), gold = std(0xf0c458, { metalness: 1, roughness: .2, emissive: 0x4a3200 })
  put(g, lathe([[2.1, 0], [2.02, .2], [1.66, .5], [1.42, 1.2], [1.27, 2.2], [1.15, 2.8], [.8, 3.2], [0, 3.35]], 36), bronze)
  put(g, tor(2.08, .13, 48), gold, 0, .12, 0, PI / 2); for (const [y, r] of [[.62, 1.62], [1.05, 1.49], [2.55, 1.21]]) put(g, tor(r, .065, 48), dark, 0, y, 0, PI / 2)
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = Math.cos(a) * 1.35, z = Math.sin(a) * 1.35; put(g, box(.13, .8, .1), gold, x, 1.75, z, 0, PI / 2 - a, 0); put(g, box(.44, .13, .11), gold, x, 1.92, z, 0, PI / 2 - a, 0) }
  for (let i = 0; i < 3; i++) put(g, tor(.4, .13, 20), dark, 0, 3.62, 0, 0, i * PI / 3, 0)
  const clapper = new THREE.Group(); clapper.position.y = 3; g.add(clapper); put(clapper, cyl(.09, .09, 2.8, 8), dark, 0, -1.4); put(clapper, sph(.46, 14, 10), dark, 0, -2.9)
  g.userData = { clapper }; return g
}
export async function holyBell(c: any) {
  const { st, D, v } = c
  const stone = std(0xd8ceb8, { roughness: .8, metalness: .1, flatShading: true }), wood = std(0x6a3a18, { roughness: .7 }), gold = std(0xf0c458, { metalness: 1, roughness: .22, emissive: 0x4a3200 })
  const frame: any = new THREE.Group()
  for (const s of [-1, 1]) {
    put(frame, box(1, 10, 1), stone, s * 3.6, 5); put(frame, box(1.5, .7, 1.5), stone, s * 3.6, .35); put(frame, box(1.35, .45, 1.35), gold, s * 3.6, 9.7)
    put(frame, cone(.8, 1.8, 4), wood, s * 3.6, 11.3, 0, 0, PI / 4, 0); put(frame, oct(.3), glow(0xffe8a0, 3), s * 3.6, 12.5)
  }
  put(frame, box(8.4, .65, .75), wood, 0, 9.9); put(frame, box(8, .18, .9), gold, 0, 10.3)
  const pivot = new THREE.Group(); pivot.position.y = 9.7; frame.add(pivot)
  const bell = bellModel(); bell.position.y = -5.4; pivot.add(bell)
  const links = chain(new V(0, 0, 0), new V(0, -1.55, 0), std(0x7a7a84, { metalness: .9, roughness: .35 }), .17); pivot.add(links)
  face(frame, D); spawn(c, frame, c.V.clone().setY(-13))
  shot(c, at(c, 0, 0, 5.6), [1, .36, .02], 10, 12.5, .01, 46)
  sfx('rumble'); dust(c, c.V, 0xb8a888, 24, 5, 1, 1, 1.6, .6)
  await tw(c, .9, k => { frame.position.y = -13 * (1 - easeOut(k)); st.shake = Math.max(st.shake, .14) })
  let tolled = 0
  await tw(c, 1.5, k => { const w = Math.sin(k * PI * 3); pivot.rotation.z = w * .24 * (1 - k * .5); bell.userData.clapper.rotation.z = -w * .45; if (k * 3 > tolled + .45) { tolled++; sfx('bell'); rings(c, at(c, 0, 0, 5.4), D, 0xffe8a0, 1, 4.6, 0, .6) } })
  pivot.rotation.z = 0; bell.userData.clapper.rotation.z = 0
  await shot(c, at(c, 0, 0, 8.4), [1, .45, -.12], 3.6, 2.8, .35, 40)
  await wait(c, .15); sfx('clang'); sparks(c, at(c, 0, 0, 8.4), 0xffd070, 34, 8, .7); destroy(st, links)
  // lonceng jatuh menutup korban
  pivot.remove(bell); st.scene.add(bell); face(bell, D); bell.position.copy(c.V).setY(4.3)
  shot(c, at(c, 0, 0, 2.2), [.9, .52, .24], 8, 6, .32)
  await tw(c, .34, k => bell.position.y = 4.3 * (1 - k * k))
  hit(c, '#ffe8a0', 1.7, false); sfx('bell'); sfx('boom'); v.visible = false
  dust(c, at(c, 0, 0, .2), 0xc8b890, 26, 4.6, .9, 1, 1.4); cracks(st, c.V, 0xffd860, 8)
  await wait(c, .45)
  const glowLine = glow(0xfff2b0, 4)
  for (let i = 0; i < 3; i++) { // dentang tiga kali: retakan cahaya makin banyak
    sfx('bell'); st.shake = .7 + i * .35; c.cx.flash('#ffe8a0', .18 + i * .1)
    rings(c, at(c, 0, 0, .3), UP, 0xffd860, 2, 5.5 + i * 2.2, .12, .75); rings(c, at(c, 0, 0, 2), D, 0xfff0c0, 1, 4 + i * 1.6, 0, .6)
    shot(c, at(c, 0, 0, 2.2), [.9, .52, .24], 8.5 + i * 1.6, 6.2 + i * 1.1, .5)
    for (let n = 0; n < 3; n++) { let a = i * 2.1 + n * 2.09 + 1.6, y = .25, prev = new V(Math.cos(a) * 2.05, y, Math.sin(a) * 2.05)
      for (let s = 0; s < 4; s++) { a += rnd(.5); y += .45 + Math.random() * .25; const r = y < .6 ? 1.9 : y < 1.2 ? 1.55 : y < 2.2 ? 1.37 : 1.26, q = new V(Math.cos(a) * r, y, Math.sin(a) * r), seg = rod(glowLine, .05); bell.add(seg); stretch(seg, prev, q); prev = q } }
    await tw(c, .55, k => { const w = Math.sin(k * 34) * (1 - k); bell.rotation.z = w * .09; bell.scale.set(1 + w * .06, 1 - w * .04, 1 + w * .06) })
  }
  await wait(c, .15)
  hit(c, '#ffffff', 2.3); sfx('boom'); sfx('clang'); destroy(st, bell)
  const metal = std(0xc8963a, { metalness: .95, roughness: .3, flatShading: true, emissive: 0x5a3000 })
  shards(st, at(c, 0, 0, 1.4), 0xc8963a, 70, 11, .42, 2.2, metal); shockwave(st, c.V, 0xffd860, 9, .9, true); rings(c, at(c, 0, 0, 2), D, 0xffffff, 3, 7, .08, .6)
  shot(c, at(c, 0, 0, 3.4), [.85, .55, .16], 12, 9, .5)
  await wait(c, 1)
  await fade(c, [frame], 0xffd860, .7)
}

// ============ 3. GRIMOIRE TERLARANG ============
function bookModel(): any {
  const g: any = new THREE.Group(), W = 3.5, L = 4.8
  const leather = rim(std(0x47186e, { roughness: .58, metalness: .35 }), 0xb070ff, .9), paper = std(0xf2e4bc, { roughness: .88, metalness: 0, emissive: 0x3a3018 })
  const gold = std(0xe8b34a, { metalness: 1, roughness: .24, emissive: 0x4a3000 }), ink = std(0x2a1444, { emissive: 0x7a24d0, emissiveIntensity: 1 }), rune = glow(0xb860ff, 3.2)
  const halves = [-1, 1].map(s => {
    const h = new THREE.Group(); g.add(h)
    put(h, box(W, .24, L), leather, s * W / 2, -.14, 0); put(h, box(W - .35, .28, L - .45), paper, s * (W - .25) / 2, .1, 0)
    for (const z of [-1, 1]) { put(h, box(.55, .3, .55), gold, s * (W - .24), -.14, z * (L / 2 - .24)); put(h, oct(.17), rune, s * (W - .24), .08, z * (L / 2 - .24)) }
    for (let i = 0; i < 10; i++) if (i < 3 || i > 6) put(h, box(2.3 - (i % 3) * .35, .03, .11), ink, s * 1.7, .25, -1.85 + i * .41)
    put(h, tor(.78, .055, 40), rune, s * 1.7, .26, 0, PI / 2); put(h, tor(.46, .045, 3), rune, s * 1.7, .26, 0, PI / 2); put(h, oct(.22), rune, s * 1.7, .3, 0, 0, 0, 0, 1, .3, 1)
    return h
  })
  put(g, cyl(.3, .3, L + .1, 12), leather, 0, -.12, 0, PI / 2); for (const z of [-1.8, 0, 1.8]) put(g, tor(.34, .07, 20), gold, 0, -.12, z)
  g.userData = { halves, close: (th: number) => { halves[0].rotation.z = -th; halves[1].rotation.z = th } }; return g
}
function pageModel(paper: any, ink: any): any {
  const g: any = new THREE.Group(); put(g, new THREE.PlaneGeometry(1.4, 2), paper).castShadow = false
  for (let i = 0; i < 6; i++) put(g, box(1 - (i % 3) * .2, .07, .02), ink, 0, .7 - i * .27, .015).castShadow = false
  return g
}
export async function grimoire(c: any) {
  const { st, D, v } = c, yaw = Math.atan2(D.x, D.z), y0 = v.position.y
  const paper = std(0xf6e9c4, { roughness: .9, metalness: 0, side: THREE.DoubleSide, emissive: 0x4a3e1c }), ink = std(0x2a1444, { emissive: 0x8a2ce0, emissiveIntensity: 1.1 })
  const book = bookModel(); book.rotation.y = yaw; book.scale.setScalar(.01); spawn(c, book, c.V.clone().setY(.2))
  shot(c, at(c, 0, 0, 1.2), [.7, .6, .82], 9, 6.5, .45)
  sfx('rumble'); rings(c, at(c, 0, 0, .15), UP, 0xb060ff, 3, 6, .1, .5, true); motes(st, c.V.clone(), 0xb060ff, 90, 3, 2.4, 2.4)
  await tw(c, .7, k => { book.scale.setScalar(Math.max(.01, back(k))); book.rotation.y = yaw + (1 - easeOut(k)) * PI * 2 })
  // halaman membalik sendiri
  const flips: any[] = []
  await Promise.all(Array.from({ length: 8 }, (_, i) => {
    const pv = new THREE.Group(); pv.position.set(0, .3 + i * .006, 0); book.add(pv); flips.push(pv)
    const pg = pageModel(paper, ink); pg.position.x = 1.55; pg.rotation.x = -PI / 2; pg.scale.set(2.1, 2.1, 1); pv.add(pg); pv.visible = false
    return wait(c, i * .09 + .001).then(() => { pv.visible = true; sfx('step'); return tw(c, .34, k => pv.rotation.z = PI * ease(k)) }).then(() => { pv.visible = false })
  }))
  // pusaran halaman
  const pages = Array.from({ length: 46 }, (_, i) => { const p = pageModel(paper, ink); p.scale.setScalar(.01); p.userData = { a: i * 2.4, h: (i % 12) * .46, r: 2.2 + (i % 4) * .3 }; return spawn(c, p, c.V.clone().setY(.4)) })
  let t = 0, grow = 0, burst = 0
  const spin = live(st, (_t, dt) => { t += dt * (1 + t * .8); pages.forEach((p, i) => { const u = p.userData, a = u.a + t * 2.4, r = u.r + burst * (4 + (i % 5)); p.position.set(c.V.x + Math.cos(a) * r, .4 + u.h * grow + Math.sin(t * 3 + i) * .18 + burst * (i % 7) * .6, c.V.z + Math.sin(a) * r); p.rotation.set(Math.sin(t * 2 + i) * .4, -a + PI / 2, Math.cos(t * 2.4 + i) * .3) }) })
  shot(c, at(c, 0, 0, 2.6), [.85, .45, .45], 9.5, 7.5, .8)
  sfx('charge'); lamp(c, at(c, 0, 0, 3), 0xb060ff, 7, 1)
  const halo = [0, 1, 2].map(i => spawn(c, new THREE.Mesh(tor(1.5 - i * .25, .05, 48), addMat(0xc080ff, .9)), c.V.clone().setY(.2)))
  await tw(c, 1.6, k => { grow = easeOut(Math.min(1, k * 1.5)); pages.forEach(p => p.scale.setScalar(Math.max(.01, .62 * Math.min(1, k * 3)))); v.position.y = y0 + 1.5 * ease(k); v.rotation.y += .1 + k * .2; halo.forEach((h, i) => { h.rotation.set(PI / 2 + Math.sin(k * 9 + i) * .25, 0, 0); h.position.y = .3 + ((k * 2 + i / 3) % 1) * 5 }) })
  // buku menutup keras
  shot(c, at(c, 0, 0, 2), [1, .05, .16], 10.5, 6.8, .45)
  await tw(c, .3, k => { v.position.y = y0 + 1.5 - .9 * k; book.userData.close(-.06 * Math.sin(k * PI)) })
  sfx('whoosh'); halo.forEach(h => destroy(st, h))
  await tw(c, .18, k => book.userData.close(PI / 2 * k * k * k))
  hit(c, '#9a40ff', 2.3); sfx('boom'); sfx('clang'); burst = 0
  dust(c, at(c, 0, 0, 2.4), 0x2a0c48, 28, 4.6, 1.1, 2.6, 1.6, .92); shards(st, at(c, 0, 0, 2.6), 0x3a1060, 80, 10, .17, 2, std(0x2a0a4a, { roughness: .25, metalness: .5, emissive: 0x6a18c0, emissiveIntensity: .8 }), new THREE.IcosahedronGeometry(1, 0))
  rings(c, at(c, 0, 0, 2), D, 0xc080ff, 3, 7, .1, .65)
  tw(c, 1.2, k => { burst = easeOut(k) })
  await wait(c, .85)
  shot(c, at(c, 0, 0, 2.6), [.75, .6, .4], 11, 8, .8)
  await tw(c, .8, k => { book.position.y = .2 + 2.6 * ease(k); book.rotation.y = yaw + PI * 2 * ease(k) })
  spin(); await fade(c, [book, ...pages], 0xb060ff, .6)
}

// ============ 4. LUBANG HITAM ============
function holeModel(): any {
  const g: any = new THREE.Group()
  g.add(new THREE.Mesh(sph(1.2, 40, 28), new THREE.MeshBasicMaterial({ color: 0x000000 })))
  g.add(new THREE.Mesh(sph(1.36, 40, 28), addMat(0x7a28ff, .42, { side: THREE.BackSide })))
  const photon = new THREE.Mesh(tor(1.27, .045, 72), addMat(0xffe8ff, 1)); g.add(photon)
  const disc: any = new THREE.Group(); disc.rotation.set(-.22, 0, .16); g.add(disc)
  for (const [a, b, col, o] of [[1.55, 2.05, 0xffb050, .85], [2.12, 2.6, 0xff5ac0, .55], [2.7, 3.5, 0x6a40ff, .4]]) { const r = new THREE.Mesh(new THREE.RingGeometry(a, b, 72), addMat(col, o)); r.rotation.x = PI / 2; disc.add(r) }
  const bits: any[] = [], mats = [addMat(0xffd890, .95), addMat(0xd090ff, .9)], geo = box(.34, .05, .06)
  for (let i = 0; i < 150; i++) { const m = new THREE.Mesh(geo, mats[i % 2]); disc.add(m); bits.push({ m, a: Math.random() * TAU, r: 1.5 + Math.random() * 2.2, y: rnd(.16) }) }
  g.userData.spin = (t: number) => { for (const q of bits) { const a = q.a + t * (7 / q.r); q.m.position.set(Math.cos(a) * q.r, q.y, Math.sin(a) * q.r); q.m.rotation.y = -a + PI / 2 } disc.rotation.y = t * .5; photon.rotation.set(Math.sin(t) * .25, Math.cos(t * .8) * .3, 0) }
  g.userData.spin(0); return g
}
export async function blackHole(c: any) {
  const { st, D, v } = c, P = at(c, 0, 0, 6.6), hole = holeModel(), y0 = v.position.y, s0 = v.scale.clone()
  hole.scale.setScalar(.01); hole.rotation.y = Math.atan2(D.x, D.z); spawn(c, hole, P)
  const spin = live(st, t => { hole.userData.spin(t); lamp(c, P, 0x9a50ff, 5, 1) })
  shot(c, at(c, 0, 0, 3.8), [.86, .5, .05], 9.5, 9.5, .01)
  sfx('rumble'); c.cx.flash('#1a0030', .5); rings(c, P, D, 0xb070ff, 6, 6.5, .1, .55, true)
  await wait(c, .65)
  await tw(c, .75, k => hole.scale.setScalar(Math.max(.01, back(k))))
  sfx('charge'); crater(st, c.V, 0xb060ff, 2.8, 2.4); cracks(st, c.V, 0xa050ff, 8)
  const rock = std(0x6a5870, { roughness: .9, flatShading: true, emissive: 0x4a1a8a, emissiveIntensity: .5 })
  const rocks = Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = 2.6 + (i % 6) * .7, m: any = new THREE.Mesh(rockGeo(.16 + (i % 4) * .09, 0, .35, i), rock); m.userData = { a, r, d: (i % 10) * .09 }; m.castShadow = true; return spawn(c, m, c.V.clone().add(new V(Math.cos(a) * r, -.3, Math.sin(a) * r))) })
  shot(c, at(c, 0, 0, 4.4), [.34, 1, .04], 10, 9, 1.8)
  await tw(c, 2, k => {
    st.shake = Math.max(st.shake, .06 + k * .16)
    for (const m of rocks) { const u = m.userData, t = clamp((k * 2 - u.d) / 1.1), e = t * t, a = u.a + t * 7; m.position.set(lerp(c.V.x + Math.cos(a) * u.r, P.x, e), lerp(-.3, P.y, e * e) + t * (1 - t) * 4, lerp(c.V.z + Math.sin(a) * u.r, P.z, e)); m.rotation.x += .2; m.scale.setScalar(t > .93 ? .01 : 1 - t * .5) }
    const q = clamp((k - .25) / .75), e = q * q, a = q * 14, r = Math.sin(q * PI) * 1.2
    v.position.set(c.V.x + Math.cos(a) * r, lerp(y0, P.y - 2, e), c.V.z + Math.sin(a) * r); v.rotation.y = a; v.rotation.z = Math.sin(a) * .5 * q
    v.scale.set(s0.x * (1 - .68 * e), s0.y * (1 + 1.9 * e), s0.z * (1 - .68 * e))
  })
  // runtuh menjadi titik, hening, lalu meledak
  await shot(c, P, [.8, .6, .08], 5, 4, .25, 40)
  await tw(c, .24, k => { hole.scale.setScalar(Math.max(.02, 1 - k * k)); v.position.lerp(P, k); v.scale.multiplyScalar(1 - k * .3) })
  v.visible = false; await wait(c, .32)
  hit(c, '#f0d8ff', 2.4); c.cx.inv(150); sfx('boom'); sfx('thunder'); spin(); destroy(st, hole); rocks.forEach(m => destroy(st, m))
  shot(c, at(c, 0, 0, 4.2), [.8, .58, .22], 15, 11, .3, 50)
  rings(c, P, UP, 0xc080ff, 3, 11, .09, .85); rings(c, P, D, 0xffffff, 3, 8, .11, .65); sparks(c, P, 0xe0b0ff, 100, 13, 1.2, 1)
  shards(st, P, 0x6a5870, 60, 10, .36, 2.3, rock); shards(st, P, 0xc080ff, 40, 12, .15, 1.8); shockwave(st, c.V, 0x9a50ff, 10, 1, true); dust(c, at(c, 0, 0, .3), 0x3a2050, 20, 5, 1, 1, 1.6, .8)
  await wait(c, 1.35)
}
