import * as THREE from 'three'
import { rim, aim, cyl, sph, box, cone, tor, oct, lathe, rockGeo } from '../models3d'
import { crater, cracks } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, rnd, clamp, wait, tw, at, side, face, spawn, lamp, shot, track, hit, fade, slash, rings, bolt, dust, sparks, splash, rod, stretch, back, std, glow, put, shards, shockwave, live, destroy, easeOut, motes, sfx } from '../director'

const addMat = (col: number, o = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })

// ============ 1. BADAI PETIR ============
export async function tempest(c: any) {
  const { st, D, v } = c, y0 = v.position.y
  // awan badai
  const cloud: any = new THREE.Group(), dark = std(0x3a3c52, { roughness: 1, metalness: 0, flatShading: true, emissive: 0x14182c })
  for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 6.2 * Math.sqrt((i + .5) / 30); put(cloud, new THREE.IcosahedronGeometry(1.25 + (i % 4) * .35, 1), dark, Math.cos(a) * r, Math.sin(i * 1.7) * .5, Math.sin(a) * r, i, i * 2, 0, 1, .55, 1).castShadow = false }
  spawn(c, cloud, at(c, 0, 0, 12.4)); cloud.scale.setScalar(.01)
  // puting beliung: pita-pita cincin + puing
  const tw3: any = new THREE.Group(), shades = [0x9ab0c8, 0x6a8098, 0xc8dcf0].map((col, i) => std(col, { roughness: .6, metalness: .2, emissive: col, emissiveIntensity: .22, transparent: true, opacity: .6 - i * .06, side: THREE.DoubleSide, depthWrite: false }))
  const bands = Array.from({ length: 30 }, (_, i) => { const h = new THREE.Group(), q = i / 29, r = .4 + Math.pow(q, 1.6) * 2.9; tw3.add(h); h.position.y = i * .34 + .1; put(h, new THREE.TorusGeometry(r, .1 + q * .17, 4, 36, PI * (1.15 + (i % 3) * .25)), shades[i % 3], 0, 0, 0, PI / 2 + rnd(.16), rnd(.16), 0).castShadow = false; return { h, q, phase: i * 1.9, speed: 13 - q * 6 } })
  const stone = std(0x7a6a5a, { roughness: .9, flatShading: true })
  const junk = Array.from({ length: 36 }, (_, i) => { const m = put(tw3, rockGeo(.12 + (i % 4) * .07, 0, .35, i), stone); m.userData = { a: i * 2.4, h: (i % 12) * .8 + .3, r: .8 + (i % 12) * .22 }; return m })
  spawn(c, tw3, at(c, -3.5, 8.5, 0)); tw3.scale.setScalar(.01)
  const spin = live(st, t => {
    bands.forEach(b => { b.h.rotation.y = t * b.speed + b.phase; b.h.position.x = Math.sin(t * 3 + b.q * 5) * b.q * .6; b.h.position.z = Math.cos(t * 2.4 + b.q * 4) * b.q * .6 })
    junk.forEach(m => { const u = m.userData, a = u.a + t * (9 - u.h * .5); m.position.set(Math.cos(a) * u.r, u.h + Math.sin(t * 4 + u.a) * .3, Math.sin(a) * u.r); m.rotation.x += .2 })
  })
  sfx('rumble')
  shot(c, at(c, 0, 2.5, 6), [.88, .42, .02], 15, 13, .01, 48)
  await tw(c, .8, k => { cloud.scale.setScalar(Math.max(.01, back(k))); cloud.rotation.y = k * .8 })
  bolt(c, at(c, -2, -4, 12), at(c, -3, -6, 7), 0x8ac8ff, .06); c.cx.flash('#a8d0ff', .3)
  sfx('whoosh'); await tw(c, .5, k => tw3.scale.setScalar(Math.max(.01, back(k))))
  // menyapu menuju korban
  const p0 = tw3.position.clone(), p1 = at(c, 0, 0, 0)
  shot(c, at(c, 0, 0, 5), [.88, .42, .05], 12, 11.5, 1.4, 48)
  let puff = 0
  await tw(c, 1.4, k => { tw3.position.lerpVectors(p0, p1, ease(k)); tw3.position.addScaledVector(D, Math.sin(k * PI * 2) * 2); st.shake = Math.max(st.shake, .08 + k * .1); if (k * 10 > puff) { puff++; dust(c, tw3.position.clone(), 0x9a8a72, 6, 1.6, .45, 1, .8, .55) } })
  // korban terangkat berputar
  sfx('whoosh'); cracks(st, c.V, 0x6ac0ff, 7)
  shot(c, at(c, 0, 0, 4.6), [.45, 1, .1], 9, 10, 1.1)
  await tw(c, 1.35, k => { const a = k * PI * 7, r = Math.sin(k * PI) * 1.6; v.position.set(c.V.x + Math.cos(a) * r, y0 + 6 * ease(k), c.V.z + Math.sin(a) * r); v.rotation.y = a; v.rotation.z = Math.sin(a) * .6 })
  const held = at(c, 0, 0, 6.2); v.position.set(c.V.x, 6, c.V.z)
  // sambaran petir beruntun
  for (let i = 0; i < 5; i++) {
    const from = at(c, rnd(6), rnd(6), 12)
    bolt(c, from, held.clone(), i % 2 ? 0xb8a0ff : 0x70c8ff, .1 + i * .015); c.cx.flash('#b8d8ff', .22 + i * .04); st.shake = .45 + i * .14; lamp(c, held, 0x8ac8ff, 8, 1)
    rings(c, held.clone(), new V(rnd(2), rnd(2) + .3, rnd(2)), 0x9ad8ff, 1, 2.2 + i * .25, 0, .35); sparks(c, held.clone(), 0xc0e8ff, 16, 7, .5); v.rotation.x = rnd(1)
    await wait(c, .26 - i * .025)
  }
  shot(c, at(c, 0, 0, 5.6), [.85, .52, -.04], 11, 12, .3, 48); sfx('charge'); await wait(c, .32)
  for (const [f, s] of [[-3, -3], [1, 3.4], [3, -1.5]]) bolt(c, at(c, f, s, 12.5), held.clone(), 0xffffff, .24, .45)
  hit(c, '#d8f0ff', 2.4); c.cx.inv(140); sfx('boom'); sfx('thunder')
  rings(c, held, UP, 0x8ad0ff, 3, 8, .08, .7); rings(c, held, D, 0xc0a0ff, 2, 6, .1, .6); sparks(c, held, 0xd0f0ff, 100, 14, 1.1, 1)
  shards(st, held, 0x8ad0ff, 50, 10, .2, 2, undefined, new THREE.OctahedronGeometry(1, 0)); shockwave(st, c.V, 0x70c8ff, 9, .9, true); crater(st, c.V, 0x70b0ff, 2.4, 1.2)
  await wait(c, .65)
  shot(c, at(c, 0, 0, 5), [.85, .5, .1], 13, 12, .9, 48)
  await tw(c, 1, k => { bands.forEach(b => b.h.scale.setScalar(1 + k * 2.4 * (1 - b.q * .6))); shades.forEach((m, i) => m.opacity = (.6 - i * .06) * (1 - k)); junk.forEach(m => m.scale.setScalar(1 - k)); cloud.scale.setScalar(Math.max(.01, 1 - k)) })
  spin(); destroy(st, tw3); destroy(st, cloud)
}

// ============ 2. TATAPAN MEDUSA ============
function medusaModel(): any {
  const g: any = new THREE.Group()
  const skin = rim(std(0x9abc8c, { roughness: .52, metalness: .14, emissive: 0x0c1e0a }), 0x9aff70, .9), dress = std(0x17483a, { roughness: .55, metalness: .3, side: THREE.DoubleSide })
  const gold = std(0xe8b84a, { metalness: 1, roughness: .22, emissive: 0x4a3000 }), lip = std(0x8a1428, { roughness: .35, emissive: 0x2a0008 }), black = std(0x08120a, { roughness: .5 })
  const eye = glow(0xc8ff28, 4.2), scaleM = rim(std(0x3a8a3a, { roughness: .38, metalness: .45, flatShading: true, emissive: 0x0a2408 }), 0xc8ff60, 1)
  put(g, lathe([[2.4, 0], [2.05, .5], [1.5, 1.3], [1.75, 1.95], [.95, 2.4], [.55, 2.8], [0, 2.85]], 28), dress)
  for (const [y, r] of [[1.3, 1.52], [2.38, 1.0]]) put(g, tor(r, .1, 40), gold, 0, y, 0, PI / 2); put(g, oct(.34), eye, 0, 1.9, 1.72, 0, 0, 0, 1, 1.4, .5)
  put(g, cyl(.52, .68, 1.2, 16), skin, 0, 3.15)
  const head: any = new THREE.Group(); head.position.set(0, 4.55, 0); g.add(head)
  put(head, sph(1.28, 36, 26), skin, 0, 0, 0, 0, 0, 0, .93, 1.1, .95); put(head, sph(.7, 20, 14), skin, 0, -.72, .46, 0, 0, 0, .78, .62, .82)
  aim(put(head, cone(.2, .8, 8), skin, 0, -.05, 1.3), new V(0, .75, .45))
  const lids: any[] = []
  for (const s of [-1, 1]) {
    put(head, sph(.22, 14, 10), eye, s * .42, .2, 1.08, 0, 0, s * .16, 1.35, .72, .6); put(head, box(.05, .24, .05), black, s * .42, .2, 1.23)
    put(head, box(.68, .12, .22), black, s * .46, .52, 1.1, 0, s * .25, s * .34)
    const lid = put(head, new THREE.SphereGeometry(.25, 14, 8, 0, TAU, 0, PI / 2), skin, s * .42, .2, 1.07, PI / 2, 0, 0, 1.38, .8, .82); lids.push(lid)
    put(head, cone(.055, .3, 5), std(0xf6f2e0, { roughness: .3 }), s * .17, -.66, 1.14, PI)
    put(head, tor(.16, .045, 18), gold, s * 1.22, -.4, .1, 0, PI / 2); put(head, oct(.13), eye, s * 1.22, -.68, .1)
  }
  put(head, new THREE.TorusGeometry(.36, .095, 8, 20, PI), lip, 0, -.56, 1.1); put(head, new THREE.TorusGeometry(.33, .085, 8, 20, PI), lip, 0, -.56, 1.08, 0, 0, PI, 1, .7, 1)
  put(head, new THREE.TorusGeometry(1.14, .1, 8, 30, PI * .9), gold, 0, .5, .72, -.5, 0, PI * .05); put(head, oct(.24), eye, 0, 1.42, .68, 0, 0, 0, .8, 1.3, .6)
  const snakes: any[] = []
  for (let i = 0; i < 22; i++) {
    const front = i < 7, az = front ? (i / 6 - .5) * 3 : ((i - 7) / 14) * TAU * .82 + TAU * .09, el = front ? 1.05 - Math.abs(i - 3) * .05 : .25 + ((i * 5) % 7) * .1
    const d = new V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), base = new V(d.x * 1.14, d.y * 1.36, d.z * 1.17), sd = new V(-d.z, 0, d.x).normalize()
    const sn: any = new THREE.Group(); sn.position.copy(base); head.add(sn)
    const L = 1.5 + (i % 4) * .22, p1 = d.clone().multiplyScalar(L * .42).add(new V(0, .25, 0)), p2 = d.clone().multiplyScalar(L * .75).addScaledVector(sd, (i % 2 ? .45 : -.45)).add(new V(0, .3, 0)), p3 = d.clone().multiplyScalar(L).add(new V(0, .05, .45))
    const curve = new THREE.CatmullRomCurve3([new V(), p1, p2, p3])
    put(sn, new THREE.TubeGeometry(curve, 18, .115, 7, false), scaleM)
    const h = new THREE.Group(); h.position.copy(p3); sn.add(h); aim(h, new V(d.x * .5, -.1, d.z * .5 + .8)) // sumbu Y = arah moncong
    put(h, new THREE.IcosahedronGeometry(.19, 1), scaleM, 0, .15, 0, 0, 0, 0, .95, 1.55, .72)
    for (const s of [-1, 1]) { put(h, sph(.045, 6, 4), eye, s * .11, .2, .1); put(h, box(.022, .22, .012), lip, s * .035, .52, 0, 0, 0, -s * .4) }
    snakes.push(sn)
  }
  g.userData = { head, snakes, lids }; return g
}
export async function medusa(c: any) {
  const { st, D, v } = c, m = medusaModel(), home = at(c, -5.4, 0, 0), { head, snakes, lids } = m.userData
  face(m, D); m.rotation.order = 'YXZ'; m.scale.setScalar(1.12); spawn(c, m, home.clone().setY(-9))
  let fury = 1
  const writhe = live(st, t => snakes.forEach((s: any, i: number) => { s.rotation.z = Math.sin(t * 3 * fury + i) * .2; s.rotation.x = Math.cos(t * 2.6 * fury + i * .7) * .17; s.rotation.y = Math.sin(t * 2 + i * 1.3) * .12 }))
  shot(c, at(c, -4.6, 0, 4), [1, .42, .04], 10, 9, .01)
  sfx('rumble'); sfx('hiss'); dust(c, home, 0x2a4a30, 24, 3.6, 1.1, 2, 1.8, .7); cracks(st, home, 0x80ff40, 8)
  await tw(c, 1.2, k => { m.position.y = -9 * (1 - easeOut(k)); st.shake = Math.max(st.shake, .11) })
  lamp(c, at(c, -2.8, 2, 6), 0x9aff60, 5, 1); sfx('hiss')
  const ex = at(c, -4.2, 0, 5.35)
  await shot(c, ex, [1, .14, .02], 4.8, 4, .5, 38)
  await wait(c, .2)
  await tw(c, .3, k => lids.forEach((l: any) => l.rotation.x = (PI / 2) * (1 - ease(k))))
  c.cx.flash('#c8ff40', .55); sfx('charge'); st.shake = .5; fury = 2.2
  await wait(c, .38)
  // sinar tatapan
  shot(c, at(c, -2.2, 0, 2.8), [.14, 1, .14], 9.5, 6.8, .35)
  m.updateMatrixWorld(true)
  const beams = [-1, 1].map(s => { const from = head.localToWorld(new V(s * .42, .2, 1.3)), core = rod(addMat(0xf4ffc0, 1), .06), aura = rod(addMat(0x80ff30, .4), .2); core.castShadow = aura.castShadow = false; spawn(c, core); spawn(c, aura); return { from, core, aura } })
  sfx('thunder')
  await tw(c, .22, k => beams.forEach((b, i) => { const to = b.from.clone().lerp(at(c, 0, (i - .5) * .3, .8), k); stretch(b.core, b.from, to); stretch(b.aura, b.from, to) }))
  // korban membatu dari bawah ke atas
  const stone = std(0x8c8a84, { roughness: .96, metalness: .02, flatShading: true }), parts: any[] = []
  v.traverse((o: any) => { if (o.isMesh) parts.push(o) }); let done = 0
  const pring: any = new THREE.Mesh(tor(.75, .06, 40), addMat(0xb0ff50, 1)); pring.rotation.x = PI / 2; spawn(c, pring, at(c, 0, 0, .1))
  await tw(c, .95, k => { pring.position.y = .1 + 1.8 * k; const n = Math.ceil(k * parts.length); while (done < n && done < parts.length) parts[done++].material = stone; st.shake = Math.max(st.shake, .14); beams.forEach(b => { b.aura.scale.x = b.aura.scale.z = 1 + Math.sin(k * 60) * .35 }) })
  destroy(st, pring); beams.forEach(b => { destroy(st, b.core); destroy(st, b.aura) })
  sfx('clang')
  await shot(c, at(c, 0, 0, .9), [.75, .72, .34], 3.6, 2.8, .4, 38)
  const glowLine = glow(0xc8ff40, 4), fis: any = new THREE.Group(); spawn(c, fis, c.V.clone())
  for (let n = 0; n < 6; n++) { let a = n * TAU / 6, prev = new V(Math.cos(a) * .34, .15, Math.sin(a) * .34); for (let s = 0; s < 4; s++) { a += rnd(.9); const q = new V(Math.cos(a) * (.34 - s * .04), .15 + (s + 1) * .27, Math.sin(a) * (.34 - s * .04)), seg = rod(glowLine, .018); fis.add(seg); stretch(seg, prev, q); prev = q } }
  fis.children.forEach((s: any) => s.visible = false)
  await tw(c, .55, k => { fis.children.forEach((s: any, i: number) => s.visible = i / 24 <= k); v.rotation.z = Math.sin(k * 40) * .04 * k })
  // ular-ular menyambar, patung hancur
  shot(c, at(c, -2.4, 0, 2.6), [.5, .9, .14], 10, 7.5, .35)
  sfx('hiss'); fury = 4
  await tw(c, .3, k => { m.rotation.x = .42 * k * k; m.position.copy(home).addScaledVector(D, 1.5 * k * k) })
  hit(c, '#d8ff90', 2.2); sfx('boom'); sfx('clang'); destroy(st, fis)
  shards(st, at(c, 0, 0, .9), 0x8c8a84, 60, 9, .2, 2.3, stone, new THREE.BoxGeometry(1.4, 1.1, 1.2)); shards(st, at(c, 0, 0, .6), 0x8c8a84, 30, 6, .3, 2.3, stone.clone(), rockGeo(1, 0, .4, 7))
  dust(c, at(c, 0, 0, .4), 0x9a968c, 22, 3.6, .9, 1.6, 1.6); rings(c, at(c, 0, 0, .3), UP, 0xb0ff50, 3, 6, .1, .65)
  await wait(c, .7)
  await shot(c, at(c, -3.2, 0, 3.8), [1, .36, .02], 9, 8, .8)
  fury = 1.4
  await tw(c, .5, k => { m.rotation.x = .42 * (1 - ease(k)); head.rotation.z = .22 * ease(k) })
  sfx('hiss'); await wait(c, .35)
  dust(c, home, 0x2a4a30, 20, 3.2, 1.1, 2, 1.4, .7)
  await tw(c, .9, k => m.position.y = -9.5 * k * k)
  writhe(); destroy(st, m)
}

// ============ 3. KRAKEN ============
export async function kraken(c: any) {
  const { st, D, v } = c, y0 = v.position.y, s0 = v.scale.clone()
  const skin = rim(std(0x8a2a58, { roughness: .42, metalness: .3, emissive: 0x24041a }), 0x60d8ff, 1), under = std(0xf0a0a8, { roughness: .5, emissive: 0x3a1018 }), eye = glow(0xffd028, 3.8), black = std(0x0a0508, { roughness: .4 })
  // kolam dari dimensi laut
  const pool: any = new THREE.Group()
  put(pool, new THREE.CircleGeometry(7, 48), std(0x0e3a66, { roughness: .08, metalness: .6, emissive: 0x052040, transparent: true, opacity: .93 }), 0, 0, 0, -PI / 2).castShadow = false
  const ripples = [0, 1, 2, 3].map(() => put(pool, tor(1, .025, 56), addMat(0x8ad8ff, .6), 0, .03, 0, PI / 2))
  for (let i = 0; i < 26; i++) put(pool, new THREE.IcosahedronGeometry(.16 + (i % 3) * .1, 1), std(0xd8f4ff, { roughness: .3, emissive: 0x2a5a7a }), Math.cos(i * 2.4) * (6.6 + rnd(.5)), .02, Math.sin(i * 2.4) * (6.6 + rnd(.5)), 0, 0, 0, 1, .45, 1)
  spawn(c, pool, at(c, 0, 0, .06)); pool.scale.setScalar(.01)
  // kepala
  const head: any = new THREE.Group()
  put(head, sph(2.1, 32, 24), skin, 0, .6, -.5, -.35, 0, 0, 1, 1.38, 1.12); put(head, sph(1.8, 24, 18), skin, 0, -.6, .2, 0, 0, 0, 1.15, .85, 1)
  for (let i = 0; i < 24; i++) { const a = i * 2.4, h = .6 + (i % 6) * .38; put(head, sph(.14 + (i % 3) * .07, 8, 6), i % 2 ? under : skin, Math.cos(a) * 1.75 * Math.cos((h - .6) * .5), h + .2, -.6 + Math.sin(a) * 1.7 * Math.cos((h - .6) * .5)) }
  for (const s of [-1, 1]) { put(head, sph(.55, 20, 14), eye, s * 1.02, .05, 1.55, 0, s * .35, 0, 1, .82, .62); put(head, box(.13, .68, .1), black, s * 1.13, .05, 1.9, 0, s * .35, 0); put(head, box(1.25, .28, .6), skin, s * 1.02, .62, 1.6, .15, s * .35, s * .36) }
  for (const s of [-1, 1]) put(head, cone(.36, .9, 8), std(0x2a1a10, { metalness: .6, roughness: .3 }), s * .25, -.92, 1.86, PI - .3, 0, s * .2)
  face(head, D); spawn(c, head, at(c, -6.2, 0, -4.5))
  // delapan lengan gurita dari ruas-ruas
  const ico = new THREE.IcosahedronGeometry(1, 1), cup = tor(.5, .17, 10), SEG = 24
  const arms = Array.from({ length: 7 }, (_, i) => { const a = Math.atan2(D.z, D.x) + (i + .5) * TAU / 7, segs = Array.from({ length: SEG }, (_, j) => { const s = new THREE.Group(); put(s, ico, skin); if (j % 2 === 0 && j < SEG - 3) put(s, cup, under, 0, 0, .9); return spawn(c, s, c.V.clone().setY(-9)) }); return { a, segs, wraps: i % 2 === 1 } })
  let rise = 0, wrap = 0, lift = 0, t = 0
  const point = (arm: any, i: number, s: number) => {
    const a = arm.a, R = 5.2, ox = Math.cos(a), oz = Math.sin(a)
    const sway = Math.sin(s * 3.4 + t * 3 + i) * 1.3 * s, curl = Math.sin(s * 4.6 + t * 2.3 + i * 2) * s
    const wave = new V(c.V.x + ox * (R + sway) - oz * curl, -2.2 * (1 - rise) + s * 6.2 * rise - (1 - rise) * 5, c.V.z + oz * (R + sway) + ox * curl)
    if (!arm.wraps || wrap <= 0) return wave
    const e = Math.min(1, s / .42), tail = Math.max(0, s - .42), ang = a + tail * PI * 3.6, r = lerp(R, .68 - tail * .3, ease(e))
    const y = Math.sin(e * PI) * 2.2 + e * (.25 + (i % 3) * .22) + tail * 1.7 + lift * ease(e)
    return wave.lerp(new V(c.V.x + Math.cos(ang) * r, y, c.V.z + Math.sin(ang) * r), wrap)
  }
  const swim = live(st, (_t, dt) => {
    t += dt; ripples.forEach((r: any, i: number) => { const q = (t * .45 + i * .25) % 1; r.scale.set(.5 + q * 6.2, .5 + q * 6.2, 1); r.material.opacity = .6 * (1 - q) })
    arms.forEach((arm, i) => arm.segs.forEach((seg: any, j: number) => { const s = j / (SEG - 1), p = point(arm, i, s), n = point(arm, i, Math.min(1, s + .03)); seg.position.copy(p); if (n.distanceTo(p) > .001) seg.lookAt(n); const r = .6 * (1 - s * .84); seg.scale.set(r, r, r * 1.35) }))
  })
  shot(c, at(c, 0, 0, 2), [.82, .52, .6], 13, 8, .01)
  sfx('splash'); sfx('rumble')
  await tw(c, .6, k => pool.scale.setScalar(Math.max(.01, back(k))))
  arms.forEach(a => { const p = at(c, 0, 0, .2).add(new V(Math.cos(a.a) * 5.2, 0, Math.sin(a.a) * 5.2)); dust(c, p, 0xbfe8ff, 7, 1.1, .38, 1.6, .9, .8) })
  sfx('splash'); shot(c, at(c, 0, 0, 3), [.82, .55, .4], 13, 9, 1)
  await tw(c, 1, k => { rise = easeOut(k); st.shake = Math.max(st.shake, .12) })
  await tw(c, .75, k => head.position.y = lerp(-4.5, 1.6, easeOut(k)))
  await shot(c, at(c, -5.6, 0, 2.4), [1, .22, .06], 6.4, 5, .45, 42)
  sfx('roar'); st.shake = .7; lamp(c, at(c, -2.5, 0, 4), 0x60d8ff, 5, 1); rings(c, at(c, -3.8, 0, 2), D, 0x8ad8ff, 3, 4, .12, .6)
  await wait(c, .65)
  // membelit
  shot(c, at(c, 0, 0, 2), [.35, 1, .26], 12, 8, .45)
  sfx('whoosh')
  await tw(c, .85, k => { wrap = ease(k) })
  sfx('clang'); st.shake = .6
  await tw(c, .3, k => { v.scale.set(s0.x * (1 - .28 * k), s0.y * (1 + .12 * k), s0.z * (1 - .28 * k)) })
  // diangkat tinggi lalu dibanting
  shot(c, at(c, 0, 0, 3.6), [.62, .85, .12], 11, 10, .7)
  await tw(c, .8, k => { lift = 4 * ease(k); v.position.y = y0 + lift; v.rotation.y += .1 })
  sfx('roar'); await wait(c, .35)
  sfx('whoosh')
  await tw(c, .2, k => { lift = lerp(4, -.5, k * k * k); v.position.y = Math.max(y0, y0 + lift) })
  hit(c, '#bfe8ff', 2.4); sfx('splash'); sfx('boom')
  splash(c, c.V, 4.2); splash(c, at(c, 1, 1, 0), 2.4); cracks(st, c.V, 0x40c0ff, 6)
  await wait(c, .8)
  shot(c, at(c, 0, 0, 2.4), [.85, .52, .45], 13, 9, .8)
  await tw(c, 1.1, k => { wrap = 1 - ease(Math.min(1, k * 1.6)); rise = 1 - ease(clamp((k - .25) / .75)); head.position.y = lerp(1.6, -5.5, ease(k)) })
  sfx('splash')
  await tw(c, .45, k => pool.scale.setScalar(Math.max(.01, 1 - k * k)))
  swim(); destroy(st, pool); destroy(st, head); arms.forEach(a => a.segs.forEach((s: any) => destroy(st, s)))
}
