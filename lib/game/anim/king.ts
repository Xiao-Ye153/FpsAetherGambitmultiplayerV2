import * as THREE from 'three'
import { rim, aim, bone, cyl, sph, dome, box, cone, tor, oct, lathe } from '../models3d'
import { cracks } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, rnd, clamp, wait, tw, at, side, face, spawn, lamp, shot, track, hit, fade, slash, rings, dust, sparks, stretch, rod, back, std, glow, put, shards, shockwave, live, destroy, easeOut, motes, sfx } from '../director'

const addMat = (col: number, o = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })

// ============ 1. SINGA EMAS ============
function lionModel(): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const fur = rim(std(0xdca448, { roughness: .66, metalness: .18, flatShading: true, emissive: 0x2a1800 }), 0xffe0a0, .8), pale = std(0xf4d898, { roughness: .7, flatShading: true, emissive: 0x2a1c06 })
  const maneA = rim(std(0xb86418, { roughness: .6, metalness: .2, flatShading: true, emissive: 0x3a1600 }), 0xffc050, .9), maneB = std(0x843c0c, { roughness: .65, metalness: .2, flatShading: true, emissive: 0x240c00 })
  const dark = std(0x241008, { roughness: .6 }), eye = glow(0xffc020, 4.4), fang = std(0xfaf4e2, { roughness: .25 }), tongue = std(0xb0303a, { roughness: .5 })
  put(g, new THREE.IcosahedronGeometry(1, 1), fur, 0, 2.22, -.45, 0, 0, 0, .86, .92, 1.55); put(g, new THREE.IcosahedronGeometry(1.06, 1), fur, 0, 2.42, .7); put(g, new THREE.IcosahedronGeometry(.88, 1), fur, 0, 2.16, -1.75)
  const head: any = new THREE.Group(); head.position.set(0, 3.35, 1.9); g.add(head)
  put(head, new THREE.IcosahedronGeometry(.76, 1), fur, 0, 0, 0); put(head, box(.86, .2, .34), fur, 0, .32, .55)
  put(head, box(.34, .46, .62), fur, 0, .04, .74)
  for (const s of [-1, 1]) {
    put(head, sph(.33, 12, 10), pale, s * .22, -.22, .8, 0, 0, 0, 1, .82, 1); put(head, sph(.11, 10, 8), eye, s * .3, .17, .66, 0, 0, s * .25, 1.25, .65, .8)
    put(head, cone(.075, .4, 5), fang, s * .23, -.5, .98, PI); put(head, sph(.24, 10, 8), fur, s * .56, .66, .05, 0, 0, 0, 1, 1.1, .55); put(head, sph(.13, 8, 6), dark, s * .56, .66, .18, 0, 0, 0, 1, 1.1, .3)
  }
  put(head, cone(.17, .24, 4), dark, 0, -.04, 1.12, PI)
  const jaw = new THREE.Group(); jaw.position.set(0, -.4, .3); head.add(jaw)
  put(jaw, box(.56, .18, .74), pale, 0, -.08, .34); put(jaw, box(.3, .05, .6), tongue, 0, .03, .36); for (const s of [-1, 1]) put(jaw, cone(.06, .28, 5), fang, s * .2, .12, .64)
  for (const [r, z, n, len, off] of [[.74, .16, 20, .95, 0], [.92, -.18, 22, 1.35, .15], [.86, -.52, 20, 1.6, 0], [.66, -.82, 14, 1.5, .2]]) for (let i = 0; i < n; i++) {
    const a = i / n * TAU + off; aim(put(head, cone(.23, len, 4), i % 2 ? maneA : maneB, Math.cos(a) * r, Math.sin(a) * r * 1.08 - .06, z), new V(Math.cos(a) * .85, Math.sin(a) * .85 - .12, -.72))
  }
  const legs: any[] = []
  for (const [sx, z, ph] of [[-1, .95, 0], [1, .95, PI], [-1, -1.75, PI * 1.5], [1, -1.75, PI * .5]]) {
    const hip = new THREE.Group(); hip.position.set(sx * .62, 1.95, z); g.add(hip); put(hip, sph(.44, 10, 8), fur, 0, 0, 0, 0, 0, 0, .85, 1.35, 1); put(hip, cyl(.34, .23, .95, 8), fur, 0, -.5)
    const knee = new THREE.Group(); knee.position.set(0, -.95, 0); hip.add(knee); put(knee, sph(.23, 8, 6), fur); put(knee, cyl(.22, .2, .8, 8), fur, 0, -.4)
    put(knee, new THREE.IcosahedronGeometry(.34, 1), pale, 0, -.82, .14, 0, 0, 0, 1, .62, 1.32); for (let n = -1; n <= 1; n++) put(knee, cone(.055, .24, 5), fang, n * .17, -.9, .56, PI / 2 + .25)
    legs.push({ hip, knee, ph, front: z > 0 })
  }
  const tail = new THREE.Group(); tail.position.set(0, 2.4, -2.45); g.add(tail)
  put(tail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(), new V(0, -.5, -.8), new V(0, -.35, -1.6), new V(0, .45, -2)]), 18, .13, 7, false), fur)
  for (let i = 0; i < 6; i++) aim(put(tail, cone(.18, .7, 4), maneA, 0, .55, -2.05), new V(Math.sin(i) * .4, .9, -.4 + Math.cos(i) * .35))
  g.userData = { head, jaw, legs, tail }; return g
}
const pace = (l: any, t: number, amp = 1) => { l.userData.legs.forEach((q: any) => { q.hip.rotation.x = Math.sin(t + q.ph) * .45 * amp; q.knee.rotation.x = (q.front ? 1 : -.8) * Math.max(0, Math.cos(t + q.ph)) * .8 * amp }); l.userData.tail.rotation.y = Math.sin(t * .5) * .3 }

export async function goldenLion(c: any) {
  const { st, D, v } = c, l = lionModel(), S = side(c), home = at(c, -6, 0, 0), start = at(c, -7.5, -10, 0), jaw = l.userData.jaw, hd = l.userData.head
  l.scale.setScalar(1.2); face(l, home.clone().sub(start)); spawn(c, l, start)
  shot(c, at(c, -7.5, -5, 2.8), [.9, .45, .14], 10, 6.5, .01)
  shot(c, at(c, -6, -1, 2.8), [.86, .5, .1], 8.5, 6, 1.6)
  let step = 0
  await tw(c, 1.6, k => { l.position.lerpVectors(start, home, k); pace(l, k * 11, Math.min(1, (1 - k) * 5)); l.position.y = Math.abs(Math.sin(k * 11)) * .1; if (k * 5 > step) { step++; sfx('step'); st.shake = Math.max(st.shake, .18); dust(c, l.position.clone(), 0xc8a060, 5, 1.4, .4, .5, .8, .5) } })
  const y0 = l.rotation.y, y1 = Math.atan2(D.x, D.z)
  await tw(c, .35, k => { l.rotation.y = lerp(y0, y1, ease(k)); pace(l, k * 6, Math.sin(k * PI) * .6) })
  pace(l, 0, 0)
  const faceP = at(c, -3.6, 0, 4)
  await shot(c, faceP, [1, .34, .01], 4, 3.5, .45, 40)
  lamp(c, at(c, -2, 1.5, 5), 0xffc040, 6, 1)
  await tw(c, .3, k => { hd.rotation.x = -.3 * ease(k); jaw.rotation.x = .2 * k })
  sfx('roar'); sfx('rumble')
  await tw(c, .16, k => { hd.rotation.x = -.3 + .38 * k; jaw.rotation.x = .2 + .75 * k })
  c.cx.flash('#ffd060', .35); st.shake = 1.2; cracks(st, c.V, 0xffb030, 10)
  rings(c, at(c, -2.9, 0, 3.6), D, 0xffd060, 7, 4.8, .09, .65)
  wait(c, .1).then(() => { dust(c, at(c, -2, 0, .3), 0xc8a060, 18, 3.6, .7, .8, 1.2, .6); shot(c, at(c, -3, 0, 3), [.75, .68, .06], 9, 6, .5) })
  const vx = v.position.clone()
  await tw(c, .8, k => { v.position.copy(vx).addScaledVector(D, .45 * easeOut(Math.min(1, k * 2))); v.rotation.z = Math.sin(k * 55) * .12 * (1 - k); hd.rotation.z = Math.sin(k * 40) * .04 * (1 - k) })
  v.position.copy(vx); v.rotation.z = 0; hd.rotation.z = 0
  await tw(c, .15, k => jaw.rotation.x = .95 * (1 - k))
  // merunduk lalu menerkam
  await shot(c, at(c, -3, 0, 2.6), [.06, 1, .13], 11.5, 6.8, .45)
  await tw(c, .4, k => { const e = ease(k); l.position.y = -.55 * e; l.rotation.x = .1 * e; l.userData.legs.forEach((q: any) => { q.hip.rotation.x = (q.front ? -.5 : .5) * e; q.knee.rotation.x = (q.front ? .9 : -.9) * e }) })
  await wait(c, .15); sfx('roar'); dust(c, home.clone(), 0xc8a060, 14, 2.4, .6, 1, 1)
  const strike = at(c, -2.5, 0, 0), land = at(c, 3.4, 0, 0)
  shot(c, at(c, -2, 0, 2.6), [.12, 1, .14], 12.5, 7.4, .3)
  await tw(c, .34, k => { l.position.lerpVectors(home, strike, k); l.position.y = -.55 * (1 - k) + Math.sin(k * PI * .62) * 3.2; l.rotation.x = -.5 + k * .55; jaw.rotation.x = .8 * k; l.userData.legs.forEach((q: any) => { q.hip.rotation.x = q.front ? -1.5 * Math.min(1, k * 2) + Math.max(0, k - .7) * 3 : .9 * k; q.knee.rotation.x = 0 }) })
  hit(c, '#ffe090', 2.3); sfx('slash'); sfx('boom')
  for (let n = -1; n <= 1; n++) slash(c, at(c, 0, n * .75, 1.9 - n * .2), 0xffd040, 3.1, 0, Math.atan2(-D.z, D.x), -PI * .24, .65)
  sparks(c, at(c, 0, 0, 1.4), 0xffd060, 70, 11, 1); dust(c, at(c, 0, 0, .3), 0xc8a060, 22, 4, .95, 1.6); shards(st, at(c, 0, 0, 1), 0xffc030, 40, 9, .18, 1.9, undefined, new THREE.OctahedronGeometry(1, 0))
  const p0 = l.position.clone()
  shot(c, at(c, .8, 0, 2.4), [.34, 1, .16], 11.5, 7, .45)
  await tw(c, .42, k => { l.position.lerpVectors(p0, land, easeOut(k)); l.position.y = p0.y * (1 - k * k) + Math.sin(k * PI) * .8; l.rotation.x = .05 + Math.sin(k * PI) * .3; jaw.rotation.x = .8 * (1 - k); pace(l, 1.4, 1 - k) })
  pace(l, 0, 0); l.rotation.x = 0; dust(c, land.clone(), 0xc8a060, 12, 2.2, .6, .8, .9)
  // berbalik dan mengaum ke langit
  shot(c, at(c, 3.4, 0, 3), [-.8, .6, .02], 8, 6, .7)
  const y2 = l.rotation.y
  await tw(c, .55, k => { l.rotation.y = y2 + PI * ease(k); pace(l, k * 9, Math.sin(k * PI) * .7) })
  pace(l, 0, 0)
  await tw(c, .35, k => { hd.rotation.x = -.75 * ease(k); jaw.rotation.x = .85 * ease(k) })
  sfx('roar'); l.updateMatrixWorld(true); rings(c, hd.localToWorld(new V(0, 0, 1.2)), UP, 0xffd060, 5, 5.5, .12, .8); st.shake = .7
  await wait(c, .8)
  await fade(c, [l], 0xffc030, .65)
}

// ============ 2. PENGHAKIMAN ANUBIS ============
function anubisModel(): any {
  const g: any = new THREE.Group()
  const obs = rim(std(0x2a2834, { metalness: .72, roughness: .28 }), 0xffc860, 1.2), gold = std(0xeab440, { metalness: 1, roughness: .22, emissive: 0x4a3000 }), lapis = std(0x1e50b0, { metalness: .55, roughness: .3, emissive: 0x061a4a })
  const linen = std(0xf2e8d2, { roughness: .85, side: THREE.DoubleSide, emissive: 0x2a2618 }), eye = glow(0xffd040, 4.5)
  for (const s of [-1, 1]) { put(g, cyl(.36, .24, 2.3, 10), obs, s * .52, 1.4); put(g, tor(.28, .08, 16), gold, s * .52, .52, 0, PI / 2); put(g, box(.5, .3, .95), obs, s * .52, .18, .2); put(g, tor(.34, .07, 16), gold, s * .52, 1.7, 0, PI / 2) }
  put(g, lathe([[1.18, 0], [.96, .65], [.74, 1.3], [.68, 1.48]], 22), linen, 0, 2.1, 0, 0, 0, 0, 1, 1, .72)
  for (let i = -4; i <= 4; i++) put(g, box(.07, 1.35, .05), gold, i * .21, 2.76, .74 - Math.abs(i) * .055, -.24, i * .1, 0)
  put(g, box(.55, 1.6, .1), lapis, 0, 2.6, .93, -.23); put(g, box(.6, .14, .12), gold, 0, 1.86, 1.12, -.23); put(g, tor(.72, .14, 36), gold, 0, 3.58, 0, PI / 2, 0, 0, 1, .75, 1)
  put(g, lathe([[0, 0], [.64, 0], [.72, .4], [1.1, 1.3], [.94, 1.75], [.32, 1.96], [0, 2.02]], 24), obs, 0, 3.55, 0, 0, 0, 0, 1, 1, .66)
  ;[[.48, gold], [.66, lapis], [.84, gold], [1.02, lapis], [1.17, gold]].forEach(([r, m]: any, i) => put(g, tor(r, .09, 40), m, 0, 5.52 - i * .09, 0, PI / 2, 0, 0, 1, .72, 1))
  put(g, cyl(.27, .34, .65, 12), obs, 0, 5.8)
  const head: any = new THREE.Group(); head.position.set(0, 6.4, .05); g.add(head)
  put(head, sph(.5, 20, 14), obs, 0, 0, 0, 0, 0, 0, .92, 1, 1.08); aim(put(head, cone(.34, 1.35, 10), obs, 0, -.18, .92), new V(0, -.12, 1)); put(head, sph(.11, 10, 8), gold, 0, -.24, 1.56)
  aim(put(head, cone(.17, .9, 8), obs, 0, -.4, .74), new V(0, -.18, 1))
  for (const s of [-1, 1]) {
    put(head, sph(.085, 10, 8), eye, s * .27, .1, .42, 0, s * .5, -s * .2, 1.7, .7, .8); put(head, box(.3, .035, .04), gold, s * .34, .17, .42, 0, s * .5, s * .15)
    put(head, cone(.23, 1.35, 4), obs, s * .3, .92, -.1, -.08, 0, -s * .14); put(head, cone(.12, .95, 4), gold, s * .31, .86, .03, -.06, 0, -s * .14)
    for (let i = 0; i < 7; i++) put(head, box(.34 + i * .025, .17, .24), i % 2 ? gold : lapis, s * (.5 + i * .018), .12 - i * .17, .06)
  }
  for (let i = 0; i < 7; i++) put(head, box(1 + i * .03, .17, .14), i % 2 ? lapis : gold, 0, .25 - i * .17, -.48)
  put(head, tor(.5, .06, 24), gold, 0, .26, -.02, PI / 2 + .16)
  const staff: any = new THREE.Group(); staff.position.set(1.72, 0, 1); g.add(staff)
  put(staff, cyl(.085, .085, 6.4, 8), gold, 0, 3.5); for (const s of [-1, 1]) aim(put(staff, cone(.09, .6, 6), gold, s * .18, .1, 0), new V(s * .45, -1, 0))
  put(staff, sph(.22, 10, 8), lapis, 0, 6.8); aim(put(staff, cone(.14, .85, 6), gold, 0, 6.88, .42), new V(0, -.1, 1)); for (const s of [-1, 1]) put(staff, cone(.07, .5, 4), lapis, s * .11, 7.15, -.04)
  put(staff, oct(.24), eye, 0, 7.55)
  for (const s of [-1, 1]) { bone(g, new V(s * 1.05, 5.12, 0), new V(s * 1.5, 4.1, .1), .24, obs); bone(g, new V(s * 1.5, 4.1, .1), new V(s * 1.7, s > 0 ? 4.25 : 3.1, s > 0 ? .95 : .5), .18, obs); put(g, sph(.27, 10, 8), gold, s * 1.08, 5.14); put(g, tor(.22, .07, 14), gold, s * 1.34, 4.46, .06, PI / 2, -s * .4, 0); put(g, sph(.2, 8, 6), obs, s * 1.72, s > 0 ? 4.25 : 3.05, s > 0 ? .98 : .52) }
  put(g, tor(.24, .07, 16), gold, -1.72, 2.62, .52); put(g, box(.13, .62, .1), gold, -1.72, 2.05, .52); put(g, box(.46, .12, .1), gold, -1.72, 2.34, .52)
  g.userData = { head, staff }; return g
}
function coffinHalf(lid: boolean): any {
  const g: any = new THREE.Group(), gold = rim(std(0xe6ac3a, { metalness: 1, roughness: .26, emissive: 0x3a2400 }), 0xfff0b0, .6), lapis = std(0x1e50b0, { metalness: .5, roughness: .3, emissive: 0x08205a }), black = std(0x141018, { roughness: .5 })
  const s = new THREE.Shape(); const pts = [[-.6, 0], [-.88, 1.3], [-1.12, 2.15], [-.72, 2.55], [-.78, 3.2], [0, 3.62], [.78, 3.2], [.72, 2.55], [1.12, 2.15], [.88, 1.3], [.6, 0]]; s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); s.closePath()
  put(g, new THREE.ExtrudeGeometry(s, { depth: .42, bevelEnabled: true, bevelThickness: .16, bevelSize: .12, bevelSegments: 1 }), gold, 0, 0, -.21)
  if (lid) {
    for (let i = 0; i < 7; i++) put(g, box(1.15 + (i > 3 ? (i - 3) * .24 : 0), .13, .06), i % 2 ? gold : lapis, 0, .3 + i * .26, .41)
    put(g, sph(.34, 16, 12), gold, 0, 2.9, .38, 0, 0, 0, 1, 1.15, .62); for (const sd of [-1, 1]) { put(g, box(.17, .045, .05), black, sd * .13, 2.98, .6); for (let i = 0; i < 5; i++) put(g, box(.24, .1, .07), i % 2 ? gold : lapis, sd * .52, 3.14 - i * .17, .42) }
    put(g, box(1.5, .11, .09), lapis, 0, 2.28, .44, 0, 0, .35); put(g, box(1.5, .11, .09), lapis, 0, 2.28, .46, 0, 0, -.35)
  }
  return g
}
export async function anubis(c: any) {
  const { st, D, v } = c
  const sandstone = std(0xd8a860, { roughness: .92, metalness: .05, flatShading: true, emissive: 0x2a1804 }), cap = std(0xf4c850, { metalness: 1, roughness: .2, emissive: 0x6a4400 })
  const pyramids = [[-18, -10.5, 8], [-23, 1, 11], [-17, 11, 7]].map(([f, s, h]) => { const p: any = new THREE.Group(); put(p, new THREE.ConeGeometry(h * .72, h, 4), sandstone, 0, h / 2, 0, 0, PI / 4, 0); put(p, new THREE.ConeGeometry(h * .11, h * .16, 4), cap, 0, h * .93, 0, 0, PI / 4, 0); return spawn(c, p, at(c, f, s, -h - 2)) })
  shot(c, at(c, -11, 0, 4.5), [1, .3, .04], 19, 11, .01, 48)
  sfx('rumble')
  await tw(c, .9, k => { pyramids.forEach((p: any, i: number) => p.position.y = lerp(-13, 0, easeOut(clamp(k * 1.3 - i * .12)))); st.shake = Math.max(st.shake, .14) })
  const m = anubisModel(), home = at(c, -6, 0, 0); face(m, D); spawn(c, m, home.clone().setY(-9))
  dust(c, home, 0xd8b070, 30, 3.8, 1.2, 2.6, 2, .8); shot(c, at(c, -6, 0, 4), [.94, .44, .02], 9, 9, .9)
  await tw(c, 1, k => m.position.y = -9 * (1 - easeOut(k)))
  const { head, staff } = m.userData
  await shot(c, at(c, -5.6, 0, 6.6), [.9, .5, -.04], 3.6, 2.8, .45, 38)
  sfx('charge'); head.rotation.x = .16; c.cx.flash('#ffd060', .3); await wait(c, .5)
  // hentakkan tongkat
  shot(c, at(c, -4.4, 0, 3.6), [.6, .82, .06], 9.5, 8.5, .4)
  await tw(c, .45, k => { staff.position.y = 1.3 * ease(k); head.rotation.x = .16 * (1 - k) })
  await tw(c, .12, k => staff.position.y = 1.3 * (1 - k * k))
  m.updateMatrixWorld(true); const foot = staff.localToWorld(new V(0, .1, 0))
  sfx('clang'); sfx('boom'); st.shake = .9; shockwave(st, foot, 0xffc040, 9, .8); rings(c, foot, UP, 0xffd060, 3, 5, .09, .6); dust(c, foot, 0xd8b070, 16, 3, .7, 1, 1.2)
  // peti mati emas mengurung korban
  const back1 = coffinHalf(false), lid = coffinHalf(true)
  face(back1, D); face(lid, D); spawn(c, back1, at(c, -.62, 0, -4.2)); spawn(c, lid, at(c, 4.2, 0, .1))
  lid.visible = false
  shot(c, at(c, 0, 0, 2), [1, .55, .16], 7, 5.6, .5)
  sfx('rumble')
  await tw(c, .65, k => back1.position.y = -4.2 * (1 - easeOut(k)))
  lid.visible = true; const l0 = at(c, 4.2, 0, .1), l1 = at(c, .52, 0, 0)
  await tw(c, .5, k => { lid.position.lerpVectors(l0, l1, k * .82 * k); lid.position.y = Math.sin(k * PI) * 1.5 })
  await wait(c, .18)
  const l2 = lid.position.clone()
  await tw(c, .11, k => lid.position.lerpVectors(l2, l1, k))
  sfx('clang'); sfx('boom'); st.shake = 1.1; c.cx.stop(); sparks(c, at(c, .2, 0, 2), 0xffd060, 40, 8); dust(c, at(c, 0, 0, .2), 0xd8b070, 16, 2.6, .6, .8, 1)
  v.visible = false
  const runes = Array.from({ length: 12 }, (_, i) => { const r = put(lid, i % 3 === 0 ? tor(.09, .028, 10) : i % 3 === 1 ? box(.06, .2, .04) : oct(.09), glow(0x60e8ff, 4), (i % 2 ? .2 : -.2), 2.05 - Math.floor(i / 2) * .3, .52); r.visible = false; return r })
  for (const r of runes) { r.visible = true; sfx('step'); await wait(c, .055) }
  // bola penghakiman dari tongkat
  await shot(c, at(c, -2.6, 0, 4), [.3, 1, .14], 11, 8.5, .45)
  m.updateMatrixWorld(true); const orb0 = staff.localToWorld(new V(0, 7.55, 0)), orb: any = new THREE.Group(); put(orb, sph(.4, 20, 14), glow(0xffe080, 4)); put(orb, tor(.62, .045, 32), glow(0x60e8ff, 3)); put(orb, tor(.62, .045, 32), glow(0x60e8ff, 3), 0, 0, 0, PI / 2)
  spawn(c, orb, orb0); orb.scale.setScalar(.01); sfx('charge')
  await tw(c, .5, k => { orb.scale.setScalar(Math.max(.01, 1.5 * back(k))); orb.rotation.set(k * 5, k * 7, 0); lamp(c, orb.position, 0xffd060, 8 * k, 1) })
  const tgt = at(c, 0, 0, 2); await tw(c, .22, k => orb.position.lerpVectors(orb0, tgt, k * k))
  destroy(st, orb)
  // peti buyar menjadi pasir
  hit(c, '#ffe0a0', 2.2); sfx('boom'); sfx('thunder'); destroy(st, back1); destroy(st, lid)
  const sandM = std(0xe8bc70, { roughness: 1, metalness: .05, flatShading: true, emissive: 0x4a3008 })
  shards(st, at(c, 0, 0, 2.6), 0xe8bc70, 150, 7, .16, 2.4, sandM, new THREE.IcosahedronGeometry(1, 0)); shards(st, at(c, 0, 0, 1.4), 0xe6ac3a, 30, 10, .34, 2.2, std(0xe6ac3a, { metalness: 1, roughness: .25, flatShading: true }))
  dust(c, at(c, 0, 0, .6), 0xe0b878, 30, 4.6, 1.2, 2, 2, .85); rings(c, at(c, 0, 0, 2), D, 0x60e8ff, 3, 6, .1, .65)
  await wait(c, .9)
  await shot(c, at(c, -5, 0, 4), [.9, .48, .06], 12, 9, .8)
  await tw(c, .45, k => { head.rotation.x = .45 * ease(k); m.rotation.x = .08 * ease(k) })
  await wait(c, .25)
  dust(c, home, 0xd8b070, 26, 3.6, 1.2, 2.4, 1.6, .8)
  await tw(c, 1, k => { m.position.y = -9.5 * k * k; pyramids.forEach((p: any) => p.position.y = -13 * k * k) })
  destroy(st, m); pyramids.forEach((p: any) => destroy(st, p))
}

// ============ 3. JAM PASIR WAKTU ============
function hourglassModel(): any {
  const g: any = new THREE.Group()
  const gold = rim(std(0xe8b03c, { metalness: 1, roughness: .22, emissive: 0x4a3000 }), 0xfff0b0, .6), lapis = std(0x2a4aa8, { metalness: .6, roughness: .3, emissive: 0x081c50 })
  const glass = std(0xbfeaff, { roughness: .04, metalness: .35, transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false, emissive: 0x2a5a7a }), sand = std(0xf0c468, { roughness: 1, metalness: .05, flatShading: true, emissive: 0x5a3a08 })
  put(g, lathe([[.16, -2.65], [1.42, -2.35], [1.7, -1.6], [1.1, -.65], [.16, 0], [1.1, .65], [1.7, 1.6], [1.42, 2.35], [.16, 2.65]], 32), glass).castShadow = false
  for (const s of [-1, 1]) { put(g, cyl(2.15, 2.15, .38, 32), gold, 0, s * 2.92); put(g, cyl(1.75, 1.75, .18, 32), lapis, 0, s * 3.18); put(g, tor(2.15, .13, 44), gold, 0, s * 2.74, 0, PI / 2); put(g, oct(.36), glow(0x70e8ff, 3), 0, s * 3.55) }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, x = Math.cos(a) * 1.92, z = Math.sin(a) * 1.92; put(g, cyl(.13, .13, 5.5, 10), gold, x, 0, z); for (const y of [-2.2, 0, 2.2]) put(g, sph(.24, 10, 8), gold, x, y, z) }
  put(g, tor(.22, .08, 20), gold, 0, 0, 0, PI / 2)
  const top = put(g, cone(1.28, 1.5, 24), sand, 0, -1.5, 0, PI), bot = put(g, cone(1.35, 1.1, 24), sand, 0, -2.15)
  g.userData = { top, bot, sand }; return g
}
function gear(r: number, teeth: number, mat: any, hub: any): any {
  const s = new THREE.Shape(), n = teeth * 4
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = (i % 4 === 1 || i % 4 === 2) ? r : r * .8; if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) }
  s.closePath()
  const g: any = new THREE.Group(); put(g, new THREE.ExtrudeGeometry(s, { depth: .26, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 1 }), mat, 0, 0, -.13)
  put(g, tor(r * .52, r * .08, 28), hub, 0, 0, .19); put(g, cyl(r * .17, r * .17, .55, 12), hub, 0, 0, 0, PI / 2); for (let i = 0; i < 5; i++) put(g, box(r * .1, r * 1.02, .1), hub, 0, 0, .2, 0, 0, i * PI / 5)
  return g
}
export async function chronos(c: any) {
  const { st, D, v } = c, s0 = v.scale.clone()
  const gold = std(0xe8b03c, { metalness: 1, roughness: .24, emissive: 0x4a3000 }), brass = std(0xa87428, { metalness: 1, roughness: .34, flatShading: true }), cyan = glow(0x60e0ff, 3.4)
  // muka jam raksasa di lantai
  const clock: any = new THREE.Group()
  put(clock, tor(4.6, .16, 72), gold, 0, 0, 0, PI / 2); put(clock, tor(3.9, .06, 72), cyan, 0, 0, 0, PI / 2); put(clock, tor(1.5, .05, 48), gold, 0, 0, 0, PI / 2)
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; put(clock, box(big ? .2 : .07, .09, big ? .62 : .24), big ? cyan : gold, Math.sin(a) * 4.25, 0, Math.cos(a) * 4.25, 0, a, 0) }
  const hands = [[3.5, .17], [2.3, .28]].map(([len, w], i) => { const h = new THREE.Group(); clock.add(h); put(h, box(w, .1, len), i ? gold : cyan, 0, .08 + i * .06, len / 2 - .3); put(h, cone(w * 1.5, .6, 4), i ? gold : cyan, 0, .08 + i * .06, len, PI / 2); return h })
  spawn(c, clock, at(c, 0, 0, .14)); clock.scale.setScalar(.01)
  let speed = 2, gearSpeed = 1.4
  const gears: any[] = []
  const tick = live(st, (_t, dt) => { hands[0].rotation.y += speed * dt; hands[1].rotation.y += speed * dt / 7; gears.forEach((g, i) => g.rotation.z += dt * gearSpeed * (i % 2 ? -1 : 1) * (1 + i * .15)) })
  shot(c, at(c, 0, 0, 1.4), [.6, .52, 1.2], 11, 9, .01)
  sfx('charge')
  await tw(c, .65, k => clock.scale.setScalar(Math.max(.01, back(k))))
  let ticks = 0
  await tw(c, .9, k => { speed = 2 + k * k * 22; if (k * 7 > ticks) { ticks++; sfx('step') } })
  // waktu berhenti
  speed = 0; sfx('clang'); sfx('bell'); c.cx.flash('#a0e8ff', .7); c.cx.inv(110); st.shake = .5
  const frozen = std(0x88b8d8, { roughness: .2, metalness: .6, emissive: 0x143a58 }); v.traverse((o: any) => { if (o.isMesh) o.material = frozen })
  rings(c, at(c, 0, 0, 1), UP, 0x80e8ff, 4, 7, .07, .7); rings(c, at(c, 0, 0, 2), D, 0x80e8ff, 3, 5, .1, .6, true)
  await wait(c, .45)
  for (const [f, s, y, r, n] of [[-2.6, -4.2, 3.4, 1.7, 12], [-3.2, 4, 5.6, 2.2, 16], [-4.4, -2.4, 8.4, 1.4, 10], [-1.4, 3.6, 1.9, 1.1, 9], [-5.4, 1, 10, 1.9, 13]]) { const g = gear(r, n, brass, gold); g.rotation.y = Math.atan2(D.x, D.z); g.scale.setScalar(.01); spawn(c, g, at(c, f, s, y)); gears.push(g); tw(c, .5, k => g.scale.setScalar(Math.max(.01, back(k)))) }
  // jam pasir turun dan berbalik
  const hg = hourglassModel(), { top, bot } = hg.userData
  spawn(c, hg, at(c, 0, 0, 16)); hg.rotation.z = PI
  shot(c, at(c, 0, 0, 4.4), [.88, .46, .14], 11, 11.5, .7)
  sfx('choir')
  await tw(c, .8, k => { hg.position.y = lerp(16, 7.2, easeOut(k)); hg.rotation.y = k * 2 })
  await tw(c, .55, k => hg.rotation.z = PI * (1 - ease(k)))
  sfx('clang'); st.shake = .45
  // pasir mengubur korban
  const sandM = std(0xf0c468, { roughness: 1, metalness: .05, flatShading: true, emissive: 0x5a3a08 }), grainG = new THREE.IcosahedronGeometry(1, 0)
  const mound: any = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.4, 28), sandM); mound.castShadow = true; spawn(c, mound, at(c, 0, 0, 0)); mound.scale.set(.01, .01, .01)
  const stream: any = rod(sandM, .11); spawn(c, stream); stretch(stream, at(c, 0, 0, 4.5), at(c, 0, 0, .3))
  const grains = Array.from({ length: 110 }, (_, i) => { const m: any = new THREE.Mesh(grainG, sandM); m.userData = { p: i / 110, a: i * 2.4, r: .08 + (i % 7) * .06 }; m.scale.setScalar(.06 + (i % 3) * .03); return spawn(c, m, at(c, 0, 0, 4.4)) })
  let flow = 0
  const pour = live(st, (_t, dt) => { flow += dt * 1.8; grains.forEach(m => { const u = m.userData, q = (u.p + flow) % 1; m.position.set(c.V.x + Math.cos(u.a) * u.r * (1 + q * 4 * q), lerp(4.5, .2, q * q), c.V.z + Math.sin(u.a) * u.r * (1 + q * 4 * q)) }) })
  sfx('rumble')
  shot(c, at(c, 0, 0, 4.2), [.82, .55, .22], 9, 11, 1.6)
  await tw(c, 1.9, k => { const e = ease(k); mound.scale.set(.3 + .7 * e, Math.max(.01, e), .3 + .7 * e); mound.position.y = 1.2 * e; top.scale.setScalar(Math.max(.05, 1 - e)); top.position.y = -1.5 + e * 1.1; bot.scale.setScalar(.15 + .85 * e); st.shake = Math.max(st.shake, .08) })
  pour(); grains.forEach(m => destroy(st, m)); destroy(st, stream); v.visible = false
  // waktu dipercepat: semua lapuk jadi debu
  await shot(c, at(c, 0, 0, 2), [.72, .68, .32], 7, 5.4, .35)
  speed = -34; gearSpeed = 12; sfx('charge')
  await wait(c, .55)
  await tw(c, .25, k => { mound.scale.y = 1 - .35 * k; mound.position.y = 1.2 - .42 * k; mound.rotation.y = k * 3 })
  hit(c, '#ffe8b0', 2.2); v.scale.copy(s0); sfx('boom'); sfx('clang'); destroy(st, mound)
  shards(st, at(c, 0, 0, 1.4), 0xf0c468, 160, 8, .14, 2.3, sandM.clone(), new THREE.IcosahedronGeometry(1, 0)); dust(c, at(c, 0, 0, .5), 0xe8c480, 30, 4.8, 1.2, 2.2, 2, .85)
  const hp = hg.position.clone(); destroy(st, hg)
  shards(st, hp, 0xbfeaff, 60, 9, .42, 2.2, std(0xbfeaff, { roughness: .05, metalness: .5, transparent: true, opacity: .55, emissive: 0x2a5a7a, flatShading: true })); shards(st, hp, 0xe8b03c, 30, 8, .3, 2.2, std(0xe8b03c, { metalness: 1, roughness: .25, flatShading: true }))
  rings(c, at(c, 0, 0, .4), UP, 0xffd070, 3, 8, .09, .7)
  shot(c, at(c, 0, 0, 3.6), [.85, .52, .2], 13, 10, .6)
  const gp = gears.map(g => g.position.clone())
  await tw(c, 1, k => gears.forEach((g, i) => { const d = gp[i].clone().sub(c.V).setY(0).normalize(); g.position.copy(gp[i]).addScaledVector(d, 9 * k * k); g.position.y = gp[i].y + Math.sin(k * PI) * 2 - 3 * k * k; g.scale.setScalar(Math.max(.01, 1 - k)) }))
  gears.forEach(g => destroy(st, g)); tick(); await fade(c, [clock], 0x60e0ff, .5)
}

// ============ 4. MAHKOTA AGUNG ============
function crownModel(): any {
  const g: any = new THREE.Group()
  const gold = rim(std(0xf2bc3c, { metalness: 1, roughness: .2, emissive: 0x4a2c00 }), 0xfff0b0, .7), velvet = std(0x8a0c20, { roughness: .9, metalness: .05, side: THREE.DoubleSide, emissive: 0x2a0208 })
  const gems = [0xff2848, 0x30a0ff, 0x30e888].map(col => std(col, { metalness: .6, roughness: .06, emissive: col, emissiveIntensity: .9, flatShading: true })), pearl = std(0xfff8ee, { roughness: .15, metalness: .4, emissive: 0x5a5448 })
  put(g, new THREE.CylinderGeometry(2.4, 2.3, 1.15, 48, 1, true), std(0xf2bc3c, { metalness: 1, roughness: .22, emissive: 0x4a2c00, side: THREE.DoubleSide }))
  for (const [y, r, t] of [[-.6, 2.32, .2], [.6, 2.42, .16], [.3, 2.4, .05], [-.28, 2.36, .05]]) put(g, tor(r, t, 60), gold, 0, y, 0, PI / 2)
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = Math.cos(a), z = Math.sin(a); put(g, oct(.36), gems[i % 3], x * 2.42, 0, z * 2.42, 0, PI / 2 - a, 0, i % 2 ? .6 : 1, i % 2 ? .6 : 1, .45); put(g, tor(i % 2 ? .24 : .37, .05, 20), gold, x * 2.42, 0, z * 2.42, 0, PI / 2 - a, 0) }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.cos(a) * 2.38, z = Math.sin(a) * 2.38, h = i % 2 ? .85 : 1.75; put(g, cone(i % 2 ? .22 : .38, h, 4), gold, x, .6 + h / 2, z, 0, -a, 0); put(g, sph(i % 2 ? .13 : .2, 10, 8), pearl, x, .66 + h, z); if (!(i % 2)) put(g, oct(.2), gems[(i / 2) % 3], x * 1.03, 1.05, z * 1.03) }
  for (let i = 0; i < 4; i++) put(g, new THREE.TorusGeometry(2.3, .14, 8, 40, PI), gold, 0, .6, 0, 0, i * PI / 4, 0, 1, .9, 1)
  put(g, dome(2.18, .5), velvet, 0, .5, 0, 0, 0, 0, 1, .82, 1)
  put(g, sph(.52, 18, 14), gold, 0, 2.86); put(g, tor(.53, .07, 30), gems[0], 0, 2.86, 0, PI / 2); put(g, box(.2, 1.1, .2), gold, 0, 3.85); put(g, box(.72, .2, .2), gold, 0, 3.98); put(g, oct(.22), gems[1], 0, 4.55)
  g.userData = { gems }; return g
}
export async function coronation(c: any) {
  const { st, D, v, g: king } = c, y0 = v.position.y
  const gold = std(0xf0c048, { metalness: 1, roughness: .24, emissive: 0x4a3200 }), red = std(0xa01028, { roughness: .8, side: THREE.DoubleSide, emissive: 0x3a040c }), dark = std(0x5a0818, { roughness: .8, side: THREE.DoubleSide })
  // karpet merah & panji kerajaan
  const carpet: any = new THREE.Group()
  put(carpet, box(2.2, .05, 1), red, 0, 0, .5); for (const s of [-1, 1]) put(carpet, box(.16, .07, 1), gold, s * 1.03, 0, .5)
  face(carpet, D); spawn(c, carpet, at(c, -7.5, 0, .1)); carpet.scale.z = .01
  const banners: any[] = []
  for (const f of [-7, -4, -1]) for (const s of [-1, 1]) {
    const b: any = new THREE.Group()
    put(b, cyl(.09, .11, 5.6, 8), gold, 0, 2.8); put(b, sph(.24, 10, 8), gold, 0, 5.75); put(b, box(1.5, .09, .09), gold, 0, 5.2)
    put(b, new THREE.PlaneGeometry(1.3, 2.9), red, 0, 3.7, .02); put(b, cone(.65, .8, 3), dark, 0, 1.86, .02, PI, 0, 0, 1, 1, .06); put(b, oct(.34), gold, 0, 4, .08, 0, 0, 0, 1, 1.4, .2); put(b, tor(.48, .05, 6), gold, 0, 4, .08)
    face(b, D); spawn(c, b, at(c, f, s * 2.9, -7)); banners.push(b)
  }
  shot(c, at(c, -3.4, 0, 2.4), [.9, .55, .42], 11.5, 7.5, .01)
  sfx('choir')
  await tw(c, .9, k => { carpet.scale.z = Math.max(.01, 9 * easeOut(k)); banners.forEach((b: any, i: number) => b.position.y = lerp(-7, 0, back(clamp(k * 1.5 - (i >> 1) * .2)))) })
  sfx('bell')
  // mahkota turun dari langit
  const crown = crownModel(), { gems } = crown.userData
  spawn(c, crown, at(c, 0, 0, 20))
  shot(c, at(c, 0, 0, 6), [.9, .45, -.02], 8.5, 10, .8)
  sfx('choir'); lamp(c, at(c, 2, 2, 7), 0xffd060, 7, 1)
  await tw(c, 1.2, k => { crown.position.y = lerp(20, 6.6, easeOut(k)); crown.rotation.y = easeOut(k) * PI * 3; banners.forEach((b: any, i: number) => b.rotation.z = Math.sin(k * 8 + i) * .02) })
  motes(st, at(c, 0, 0, 3), 0xffe080, 120, 3.2, 2, 2, .2); rings(c, at(c, 0, 0, 6.6), UP, 0xffe080, 3, 5.5, .1, .7)
  // permata lepas lalu menghujam korban
  const jewels = Array.from({ length: 8 }, (_, i) => { const m: any = new THREE.Mesh(new THREE.OctahedronGeometry(.4, 0), gems[i % 3]); m.castShadow = true; return spawn(c, m, crown.position.clone()) })
  shot(c, at(c, 0, 0, 4), [.62, .82, .12], 10, 9, .5)
  await tw(c, .8, k => { crown.rotation.y += .03; jewels.forEach((m, i) => { const a = i / 8 * TAU + k * 4, r = lerp(2.4, 4, easeOut(k)); m.position.set(c.V.x + Math.cos(a) * r, lerp(6.6, 4.4, k) + Math.sin(i * 2 + k * 6) * .4, c.V.z + Math.sin(a) * r); m.rotation.y += .2; m.scale.setScalar(1 + .5 * Math.sin(k * PI)) }) })
  for (let i = 0; i < jewels.length; i++) {
    const m = jewels[i], from = m.position.clone(), to = at(c, rnd(.4), rnd(.4), .5 + (i % 3) * .3), col = [0xff4060, 0x40b0ff, 0x40f098][i % 3]
    m.quaternion.setFromUnitVectors(UP, to.clone().sub(from).normalize()); m.scale.set(.8, 2, .8)
    tw(c, .16, k => m.position.lerpVectors(from, to, k * k)).then(() => { sfx('clang'); st.shake = Math.max(st.shake, .5); sparks(c, to, col, 14, 7, .5); rings(c, to, to.clone().sub(from), col, 1, 1.7, 0, .35); v.rotation.z = rnd(.4); m.visible = false })
    await wait(c, .1)
  }
  await wait(c, .35); v.rotation.z = 0
  // mahkota jatuh mengurung lalu meremukkan
  await shot(c, at(c, 0, 0, 2.6), [.85, .52, .48], 8.5, 7, .4)
  sfx('whoosh'); const cy = crown.position.y
  await tw(c, .34, k => crown.position.y = lerp(cy, .68, k * k))
  sfx('boom'); sfx('clang'); st.shake = 1.2; dust(c, at(c, 0, 0, .2), 0xc8a860, 18, 4, .7, .9, 1.1, .65); sparks(c, at(c, 0, 0, .3), 0xffd060, 40, 9); cracks(st, c.V, 0xffc040, 8)
  await wait(c, .55)
  sfx('charge'); await tw(c, .6, k => { const q = Math.sin(k * 46) * .035 * k; crown.rotation.y += .04 + k * .2; crown.scale.set(1 + q, 1 - q, 1 + q) })
  await tw(c, .17, k => { const e = k * k; crown.scale.set(1 - .74 * e, 1 + .5 * e, 1 - .74 * e); v.position.y = y0 })
  hit(c, '#ffe8a0', 2.4); sfx('boom'); sfx('bell')
  const coin = new THREE.CylinderGeometry(1, 1, .22, 14)
  shards(st, at(c, 0, 0, 2), 0xffc030, 160, 10.5, .24, 2.6, std(0xffc434, { metalness: 1, roughness: .18, emissive: 0x5a3a00 }), coin); sparks(c, at(c, 0, 0, 2), 0xffe070, 80, 13, 1.1, 1)
  shockwave(st, c.V, 0xffd050, 10, .9, true); rings(c, at(c, 0, 0, 2), D, 0xfff0b0, 3, 7, .09, .65)
  await wait(c, .35)
  shot(c, at(c, -2, 0, 4), [.9, .52, .06], 12, 10.5, .7)
  sfx('choir')
  await tw(c, .9, k => { const e = back(k); crown.scale.set(lerp(.26, 1, e), lerp(1.5, 1, e), lerp(.26, 1, e)); crown.position.y = lerp(.68, 7.2, easeOut(k)); crown.rotation.y += .05; king.position.y = Math.sin(k * PI) * .3 })
  rings(c, at(c, 0, 0, 7.2), UP, 0xffe080, 4, 7, .1, .8); await wait(c, .6)
  jewels.forEach(m => destroy(st, m)); await fade(c, [crown, carpet, ...banners], 0xffd060, .7)
}
