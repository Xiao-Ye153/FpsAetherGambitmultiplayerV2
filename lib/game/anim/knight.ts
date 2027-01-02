import * as THREE from 'three'
import { rim, aim, bone, cyl, sph, dome, box, cone, tor, oct, lathe, featherGeo } from '../models3d'
import { crater, spikes, cracks } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, rnd, clamp, wait, tw, at, side, face, ring, spawn, lamp, shot, track, hit, fade, slash, rings, dust, sparks, rod, stretch, back, std, glow, put, shards, shockwave, live, destroy, easeOut, motes, sfx } from '../director'

// kaki hewan dua ruas: pinggul -> lutut -> kuku/cakar
function limb(parent: any, x: number, y: number, z: number, up: number, low: number, r: number, mat: any, foot: any) {
  const hip = new THREE.Group(); hip.position.set(x, y, z); parent.add(hip)
  put(hip, cyl(r, r * .62, up, 8), mat, 0, -up / 2)
  const knee = new THREE.Group(); knee.position.set(0, -up, 0); hip.add(knee)
  put(knee, sph(r * .66, 8, 6), mat); put(knee, cyl(r * .58, r * .45, low, 8), mat, 0, -low / 2); foot(knee, -low)
  return { hip, knee }
}

// ============ 1. CENTAUR PEMANAH ============
function centaur(): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const coat = rim(std(0x8a4a22, { roughness: .6, metalness: .15 }), 0xffd0a0, .5), hair = std(0x1c0e08, { roughness: .9 }), skin = std(0xcf946c, { roughness: .7, metalness: 0 })
  const leather = std(0x2f5a34, { roughness: .8 }), gold = std(0xe6b34a, { metalness: 1, roughness: .25, emissive: 0x3a2000 }), hoof = std(0x241c18, { metalness: .4 }), tip = glow(0x8aff9a, 3)
  put(g, sph(1, 20, 14), coat, 0, 2.3, -.5, 0, 0, 0, .68, .72, 1.35); put(g, sph(.72), coat, 0, 2.42, .45); put(g, sph(.76), coat, 0, 2.44, -1.45, 0, 0, 0, .95, .95, 1)
  const legs: any[] = []
  for (const [sx, z, ph] of [[-1, .55, 0], [1, .55, PI], [-1, -1.55, PI * 1.3], [1, -1.55, PI * .3]]) legs.push({ ...limb(g, sx * .42, 2.15, z, 1.05, .98, .22, coat, (k: any, y: number) => put(k, cyl(.13, .19, .22, 10), hoof, 0, y - .03)), ph, front: z > 0 })
  for (let i = 0; i < 12; i++) put(g, cone(.18 - i * .008, .75, 5), hair, rnd(.15), 2.75 - i * .14, -2.1 - Math.sin(i * .25) * .5, -2.4 - i * .06)
  const torso: any = new THREE.Group(); torso.position.set(0, 2.75, .72); g.add(torso)
  put(torso, lathe([[0, 0], [.52, 0], [.42, .5], [.64, 1.1], [.56, 1.45], [.18, 1.62], [0, 1.64]]), skin, 0, 0, 0, 0, 0, 0, 1, 1, .7)
  put(torso, box(.2, 1.7, .09), leather, 0, .85, .42, 0, 0, .65); put(torso, tor(.5, .09), gold, 0, .12, 0, PI / 2, 0, 0, 1, .74, 1)
  for (const s of [-1, 1]) put(torso, dome(.27), leather, s * .6, 1.36, 0, 0, 0, -s * .55)
  put(torso, sph(.31, 14, 10), skin, 0, 2.02, .04); put(torso, dome(.37, .6), hair, 0, 2.08, -.02, -.4); put(torso, cone(.2, .42, 8), hair, 0, 1.72, .22, PI - .3)
  for (let i = 0; i < 9; i++) put(torso, cone(.11, .9 - Math.abs(i - 4) * .06, 5), hair, (i - 4) * .08, 1.72, -.34, -2.75, 0, (i - 4) * .09)
  put(torso, tor(.34, .04, 20), gold, 0, 2.18, 0, PI / 2 - .2)
  for (const s of [-1, 1]) put(torso, sph(.045, 6, 4), glow(0xaaffb0, 2.5), s * .11, 2.06, .33)
  // lengan busur (lurus ke depan) + busur
  bone(torso, new V(-.6, 1.34, 0), new V(-.55, 1.28, .65), .17, skin); bone(torso, new V(-.55, 1.28, .65), new V(-.22, 1.3, 1.3), .13, leather)
  const bow = new THREE.Group(); bow.position.set(-.18, 1.3, 1.34); torso.add(bow)
  put(bow, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(0, -1.75, -.42), new V(0, -1.35, .06), new V(0, -.5, .02), new V(0, 0, .14), new V(0, .5, .02), new V(0, 1.35, .06), new V(0, 1.75, -.42)]), 30, .08, 7, false), gold)
  put(bow, cyl(.12, .12, .45, 8), leather, 0, 0, .13); for (const s of [-1, 1]) put(bow, oct(.13), tip, 0, s * 1.75, -.42)
  const strA = rod(glow(0xd0ffd8, 1.5), .018), strB = rod(glow(0xd0ffd8, 1.5), .018); torso.add(strA, strB)
  const upper = rod(skin, .16), fore = rod(leather, .12), hand = new THREE.Mesh(sph(.14, 8, 6), skin); torso.add(upper, fore, hand)
  const arrow: any = new THREE.Group(); torso.add(arrow)
  put(arrow, cyl(.04, .04, 2.4, 6), gold, 0, 0, 1.2, PI / 2); put(arrow, oct(.17), tip, 0, 0, 2.5, 0, 0, 0, .7, .7, 2)
  for (let i = 0; i < 3; i++) put(arrow, box(.02, .26, .45), leather, -Math.sin(i * 2.09) * .12, Math.cos(i * 2.09) * .12, .2, 0, 0, i * 2.09)
  // draw: 0 = santai, 1 = tarikan penuh
  const pose = (d: number) => {
    const nock = new V(-.18, 1.3, .92 - d * 1.15), top = new V(-.18, 3.05, .92), bot = new V(-.18, -.45, .92)
    stretch(strA, top, nock); stretch(strB, nock, bot); arrow.position.copy(nock); hand.position.copy(nock)
    const sh = new V(.6, 1.36, 0), el = new V(1.02, 1.28, .45 - d * .95); stretch(upper, sh, el); stretch(fore, el, nock)
  }
  pose(0)
  g.userData = { legs, torso, arrow, pose }; return g
}
const trot = (ce: any, t: number, amp: number) => ce.userData.legs.forEach((l: any) => { l.hip.rotation.x = Math.sin(t + l.ph) * .65 * amp; l.knee.rotation.x = (l.front ? 1.2 : -.9) * Math.max(0, Math.cos(t + l.ph)) * amp })
const arrowProp = (col: number) => { const g: any = new THREE.Group(), w = std(0xc9a060, { metalness: .6, roughness: .35 }), t = glow(col, 2.8); put(g, cyl(.045, .045, 2.2, 6), w, 0, 0, 0, PI / 2); put(g, oct(.18), t, 0, 0, 1.15, 0, 0, 0, .7, .7, 2); for (let i = 0; i < 2; i++) put(g, box(.02, .34, .42), t, 0, 0, -.95, 0, 0, i * PI / 2); return g }
const pointAt = (o: any, dir: any) => o.quaternion.setFromUnitVectors(new V(0, 0, 1), dir.clone().normalize())

export async function archer(c: any) {
  const { st, D } = c, ce = centaur(), home = at(c, -6.6, 0, 0), start = at(c, -8, -10, 0)
  ce.scale.setScalar(1.12); face(ce, home.clone().sub(start)); spawn(c, ce, start)
  shot(c, at(c, -7, -4, 2.8), [.85, .5, .2], 10, 6, .01)
  sfx('gallop')
  shot(c, at(c, -6.6, -.5, 2.9), [.8, .6, .14], 8, 6, 1.05)
  await tw(c, 1.05, k => { ce.position.lerpVectors(start, home, easeOut(k)); trot(ce, k * 20, 1 - k * k * k) })
  dust(c, home.clone(), 0x8a7050, 12, 2, .5, .8, .9, .6)
  const y0 = ce.rotation.y, y1 = Math.atan2(D.x, D.z)
  await tw(c, .25, k => ce.rotation.y = lerp(y0, y1, ease(k)))
  sfx('roar')
  await tw(c, .65, k => { const q = Math.sin(k * PI); ce.rotation.x = -.4 * q; ce.position.y = q * .8; for (const l of ce.userData.legs) if (l.front) { l.hip.rotation.x = -1.2 * q; l.knee.rotation.x = 1.7 * q } })
  const chest = at(c, -5.6, 0, 4.4)
  await shot(c, chest, [.35, 1, .05], 6.4, 4.4, .4, 42)
  sfx('charge'); await tw(c, .75, k => ce.userData.pose(ease(k))); lamp(c, at(c, -4, .5, 4.4), 0x8aff9a, 5, 1)
  await shot(c, at(c, -4.6, 0, 4.4), [.18, 1, .06], 3, 2.2, .3, 36)
  await wait(c, .22)
  // panah pertama: memaku korban
  ce.updateMatrixWorld(true)
  const from = ce.userData.torso.localToWorld(new V(-.18, 1.3, 1)), to = at(c, 0, 0, .8), first = arrowProp(0x8aff9a)
  spawn(c, first, from); pointAt(first, to.clone().sub(from)); ce.userData.arrow.visible = false; ce.userData.pose(0); sfx('whoosh')
  shot(c, at(c, -.8, 0, 1.6), [.4, 1, .24], 7, 4.6, .2)
  await tw(c, .2, k => first.position.lerpVectors(from, to, k))
  c.cx.flash('#9affa8', .4); c.cx.stop(); sfx('slash'); st.shake = .8; sparks(c, to, 0x9affb0, 26, 7); rings(c, to, to.clone().sub(from), 0x9affb0, 2, 2.4, .1, .45)
  await wait(c, .4)
  // hujan panah
  shot(c, at(c, -5, 0, 5), [.55, .9, .22], 10, 9, .45)
  ce.userData.arrow.visible = true
  await tw(c, .45, k => { ce.userData.torso.rotation.x = -.85 * ease(k); ce.userData.pose(ease(k)) })
  ce.updateMatrixWorld(true)
  const up0 = ce.userData.torso.localToWorld(new V(-.18, 1.3, 1.5)), sky = arrowProp(0xd0ffb0); spawn(c, sky, up0); pointAt(sky, new V(0, 1, .2)); sky.scale.setScalar(1.4)
  ce.userData.arrow.visible = false; ce.userData.pose(0); sfx('whoosh')
  await tw(c, .32, k => sky.position.set(up0.x + D.x * k * 2, up0.y + 14 * k, up0.z + D.z * k * 2))
  rings(c, sky.position.clone(), UP, 0xb0ffb8, 3, 5, .07, .5); sparks(c, sky.position.clone(), 0xc0ffc0, 30, 8); destroy(st, sky)
  shot(c, at(c, 0, 0, 2.2), [.65, .8, .6], 8.5, 6.5, .4)
  const rain: any[] = []
  for (let i = 0; i < 40; i++) {
    const a = i * 2.4, r = .5 + (i % 10) * .3, land = at(c, Math.cos(a) * r, Math.sin(a) * r, .65), fromSky = land.clone().add(new V(-D.x * 4, 14, -D.z * 4)), ar = arrowProp(i % 3 ? 0x8aff9a : 0xffe27a)
    spawn(c, ar, fromSky); pointAt(ar, land.clone().sub(fromSky)); ar.visible = false; rain.push(ar)
    wait(c, i * .022).then(() => { ar.visible = true; return tw(c, .2, k => ar.position.lerpVectors(fromSky, land, k)) }).then(() => { if (i % 4 === 0) { sfx('hit'); sparks(c, land, 0xc0ffa0, 5, 4, .4) } st.shake = Math.max(st.shake, .25) })
  }
  await wait(c, 1.2)
  // panah pamungkas raksasa
  const big = arrowProp(0xd8ffb8); big.scale.setScalar(3.6); const bf = at(c, -9, 0, 12), bt = at(c, 0, 0, 1.4)
  spawn(c, big, bf); pointAt(big, bt.clone().sub(bf)); sfx('charge')
  shot(c, at(c, -2, 0, 3.6), [.25, 1, .14], 11, 8, .3)
  await wait(c, .3); sfx('whoosh')
  await tw(c, .22, k => big.position.lerpVectors(bf, bt, k * k))
  hit(c, '#b8ffb8', 1.9); sfx('boom'); destroy(st, first)
  cracks(st, c.V, 0x60ff90, 7); dust(c, at(c, 0, 0, .2), 0x7a8a50, 18, 3.4, .85, 1.5)
  shards(st, at(c, 0, 0, 1), 0xd8ffd0, 40, 8, .17, 1.8, undefined, featherGeo(1.6, .5))
  await wait(c, .5)
  await shot(c, at(c, -2.4, 0, 2.4), [.75, .7, .35], 11, 6.5, .8)
  await wait(c, .35)
  await fade(c, [big, ce, ...rain], 0x8aff9a, .65)
}

// ============ 2. KAWANAN SERIGALA ============
function wolf(fur: number): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const fm = rim(std(fur, { roughness: .85, metalness: .08, flatShading: true }), 0x9ac8ff, 1), nose = std(0x101014, { roughness: .5 }), eye = glow(0x6ae0ff, 4), fang = std(0xf6f0dc, { roughness: .3 })
  put(g, new THREE.IcosahedronGeometry(.62, 1), fm, 0, 1.25, -.1, 0, 0, 0, .78, .84, 1.5)
  put(g, new THREE.IcosahedronGeometry(.58, 0), fm, 0, 1.46, .6)
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; aim(put(g, cone(.14, .62, 4), fm, Math.cos(a) * .46, 1.48 + Math.sin(a) * .46, .66), new V(Math.cos(a) * .8, Math.sin(a) * .8, -.8)) }
  const head: any = new THREE.Group(); head.position.set(0, 1.85, 1.12); g.add(head)
  bone(g, new V(0, 1.45, .7), new V(0, 1.85, 1.1), .32, fm)
  put(head, new THREE.IcosahedronGeometry(.38, 1), fm, 0, .04, .06)
  put(head, box(.27, .2, .6), fm, 0, -.02, .52); put(head, sph(.085, 8, 6), nose, 0, .06, .84)
  const jaw = new THREE.Group(); jaw.position.set(0, -.15, .2); head.add(jaw); put(jaw, box(.22, .09, .58), fm, 0, -.04, .3)
  for (const s of [-1, 1]) { put(head, cone(.04, .18, 4), fang, s * .1, -.18, .72, PI); put(jaw, cone(.032, .13, 4), fang, s * .09, .07, .54); put(head, sph(.065, 8, 6), eye, s * .17, .14, .38, 0, 0, 0, 1.2, .7, 1); put(head, cone(.13, .48, 4), fm, s * .22, .42, -.05, -.25, 0, -s * .25) }
  const legs: any[] = []
  for (const [sx, z, ph] of [[-1, .55, 0], [1, .55, .6], [-1, -.75, PI], [1, -.75, PI + .6]]) legs.push({ ...limb(g, sx * .33, 1.18, z, .62, .52, .17, fm, (k: any, y: number) => { put(k, box(.2, .12, .34), fm, 0, y, .1); for (let n = -1; n <= 1; n++) put(k, cone(.025, .14, 4), fang, n * .07, y - .02, .3, PI / 2) }), ph, front: z > 0 })
  const tail = new THREE.Group(); tail.position.set(0, 1.45, -.95); g.add(tail)
  for (let i = 0; i < 6; i++) put(tail, cone(.2 - i * .02, .6, 5), fm, 0, i * i * .018 - i * .03, -.18 - i * .28, -1.9 + i * .13)
  g.userData = { head, jaw, legs, tail }; return g
}
const run = (w: any, t: number, amp = 1) => { w.userData.legs.forEach((l: any) => { l.hip.rotation.x = Math.sin(t + l.ph) * .85 * amp; l.knee.rotation.x = (l.front ? 1 : -1) * Math.max(0, Math.cos(t + l.ph)) * amp }); w.userData.tail.rotation.x = Math.sin(t * .6) * .18 }

export async function wolfPack(c: any) {
  const { st, D, v } = c
  // bulan purnama berkawah
  const moon: any = new THREE.Group(), pale = std(0xdfe8ff, { emissive: 0x9ab0e8, emissiveIntensity: .85, roughness: 1, metalness: 0, flatShading: true })
  put(moon, new THREE.IcosahedronGeometry(3, 3), pale); const pit = std(0x9aa8c8, { emissive: 0x5a6a98, emissiveIntensity: .7, roughness: 1 })
  for (let i = 0; i < 9; i++) { const d = new V(Math.sin(i * 2.1) * .8, Math.cos(i * 1.7) * .8, 1).normalize(); aim(put(moon, cyl(.25 + (i % 3) * .18, .25 + (i % 3) * .18, .08, 12), pit, d.x * 2.94, d.y * 2.94, d.z * 2.94), d) }
  face(moon, D); spawn(c, moon, at(c, -16, -3, 3))
  const furs = [0x6c7484, 0x484c5c, 0x8a8e9a, 0x585460, 0xd4d8e4]
  const pack = furs.map((f, i) => { const w = wolf(f); w.scale.setScalar(.01); spawn(c, w); return w })
  const alpha = pack[4]
  const place = (w: any, i: number, ang: number, r: number) => { w.position.set(c.V.x + Math.cos(ang) * r, 0, c.V.z + Math.sin(ang) * r); w.rotation.y = Math.atan2(-Math.sin(ang), Math.cos(ang)) }
  shot(c, at(c, 0, 0, 1.6), [.6, .75, .6], 11, 6, .01)
  tw(c, 1.2, k => moon.position.y = 3 + 8 * easeOut(k))
  sfx('rumble'); dust(c, c.V, 0x1a2038, 26, 5.5, 1.1, .8, 1.8, .6)
  const base = Math.atan2(-D.z, -D.x)
  shot(c, at(c, 0, 0, 1.4), [.5, .85, .5], 11, 5.6, 1.6)
  await tw(c, 1.6, k => pack.forEach((w, i) => { const s = (i === 4 ? 1.75 : 1.25) * clamp(k * 4 - i * .4); w.scale.setScalar(Math.max(.01, s)); place(w, i, base + i * TAU / 5 + easeOut(k) * PI * 1.6, 4.6); run(w, k * 26 + i) }))
  sfx('step')
  // melolong ke bulan
  pack.forEach((w, i) => { run(w, 0, 0); w.rotation.y = Math.atan2(c.V.x - w.position.x, c.V.z - w.position.z) })
  const ap = alpha.position.clone(); const ay = Math.atan2(moon.position.x - ap.x, moon.position.z - ap.z); const y0 = alpha.rotation.y
  await shot(c, ap.clone().setY(3.4), [.65, .8, -.05], 5, 4.4, .4, 40)
  await tw(c, .45, k => { alpha.rotation.y = lerp(y0, ay, ease(k)); pack.forEach(w => { w.userData.head.rotation.x = -.95 * ease(k); w.userData.jaw.rotation.x = .55 * ease(k) }) })
  sfx('howl'); alpha.updateMatrixWorld(true)
  rings(c, alpha.userData.head.localToWorld(new V(0, 0, 1)), UP, 0x9ad8ff, 4, 4.2, .14, .7); lamp(c, ap.clone().setY(4), 0x8ac8ff, 5, 1)
  await wait(c, .75)
  shot(c, at(c, 0, 0, 1.5), [.85, .5, .38], 9.5, 5.4, .35)
  pack.forEach(w => { w.userData.head.rotation.x = 0 })
  // menerkam bergantian
  for (let i = 0; i < 4; i++) {
    const w = pack[i], from = w.position.clone(), to = c.V.clone().multiplyScalar(2).sub(from).setY(0)
    face(w, to.clone().sub(from))
    tw(c, .38, k => { w.position.lerpVectors(from, to, k); w.position.y = Math.sin(k * PI) * 1.9; w.rotation.x = -Math.cos(k * PI) * .45; run(w, 2 + k * 3) }).then(() => { w.rotation.x = 0; w.rotation.y += PI; run(w, 0, 0) })
    wait(c, .17).then(() => { sfx('slash'); st.shake = Math.max(st.shake, .6); const dir = to.clone().sub(from).normalize(); for (let n = -1; n <= 1; n++) slash(c, at(c, 0, 0, 1 + n * .35), 0x9ae4ff, 1.5, PI / 2 + rnd(.6), Math.atan2(dir.x, dir.z), rnd(2), .3); shards(st, at(c, 0, 0, .8), 0x9ae4ff, 10, 5, .1, .9); v.rotation.z = rnd(.5) })
    await wait(c, .24)
  }
  await wait(c, .35); v.rotation.z = 0
  // sang alpha
  const a0 = alpha.position.clone(), a1 = at(c, -5, 0, 0); face(alpha, D)
  shot(c, at(c, -2.4, 0, 2), [.08, 1, .14], 10, 5.6, .45)
  await tw(c, .45, k => { alpha.position.lerpVectors(a0, a1, ease(k)); run(alpha, k * 12, .7) })
  run(alpha, 0, 0); await tw(c, .35, k => { alpha.position.y = -.45 * Math.sin(k * PI * .5); alpha.userData.jaw.rotation.x = .8 * k }); sfx('roar')
  const a2 = at(c, 2.6, 0, 0)
  await tw(c, .3, k => { alpha.position.lerpVectors(a1, at(c, -.9, 0, 0), k); alpha.position.y = -.45 + Math.sin(k * PI * .6) * 3; alpha.rotation.x = -.5 + k * .6; run(alpha, 2.2) })
  hit(c, '#bfe8ff', 1.9); sfx('slash'); sfx('boom')
  for (let n = -1; n <= 1; n++) slash(c, at(c, 0, n * .7, 1.6), 0xbff0ff, 2.8, 0, Math.atan2(-D.z, D.x), -PI * .22, .55)
  dust(c, at(c, 0, 0, .3), 0x5a6488, 20, 3.4, .85, 1.4); shards(st, at(c, 0, 0, 1), 0x6c7484, 34, 8, .18, 1.7); cracks(st, c.V, 0x6ac8ff, 6)
  const p0 = alpha.position.clone()
  await tw(c, .4, k => { alpha.position.lerpVectors(p0, a2, easeOut(k)); alpha.position.y = p0.y * (1 - k); alpha.rotation.x = .25 * (1 - k); run(alpha, k * 6, 1 - k) })
  const y2 = alpha.rotation.y, y3 = Math.atan2(moon.position.x - a2.x, moon.position.z - a2.z)
  await shot(c, a2.clone().setY(3), [.9, .42, -.04], 7.5, 5.5, .7)
  await tw(c, .4, k => { alpha.rotation.y = lerp(y2, y3, ease(k)); alpha.userData.head.rotation.x = -.95 * ease(k) })
  sfx('howl'); await wait(c, .65)
  await fade(c, [...pack, moon], 0x8ac8ff, .65)
}

// ============ 3. BANTENG BAJA ============
function bull(): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const iron = rim(std(0x57505a, { metalness: .9, roughness: .34, flatShading: true }), 0xff5a20, 1.1), plate = std(0x332e38, { metalness: .9, roughness: .4 }), brass = std(0xd09a34, { metalness: 1, roughness: .25, emissive: 0x3a2000 })
  const horn = std(0xefe2c4, { roughness: .28, metalness: .35, emissive: 0x2a2418 }), eye = glow(0xff4a10, 4.5)
  put(g, new THREE.IcosahedronGeometry(1.2, 1), iron, 0, 2.3, -.2, 0, 0, 0, 1, 1.02, 1.45); put(g, new THREE.IcosahedronGeometry(1.05, 1), iron, 0, 3, .6, 0, 0, 0, .98, .95, .92); put(g, new THREE.IcosahedronGeometry(.9, 1), iron, 0, 2.28, -1.6)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { put(g, box(.1, .85, .5), plate, s * (1.18 - Math.abs(i - 1) * .04), 2.35, .5 - i * .58, 0, 0, s * .12); put(g, sph(.08, 6, 4), brass, s * 1.26, 2.68, .5 - i * .58); put(g, sph(.08, 6, 4), brass, s * 1.26, 2, .5 - i * .58) }
  for (let i = 0; i < 7; i++) put(g, cone(.18, .7 - Math.abs(i - 2) * .06, 4), brass, 0, 3.9 - Math.abs(i - 1) * .22, 1.2 - i * .45, -.4)
  const head: any = new THREE.Group(); head.position.set(0, 2.5, 1.75); g.add(head)
  put(head, cyl(.6, .85, 1, 8), iron, 0, .05, -.15, PI / 2)
  put(head, box(1.15, .98, 1), iron, 0, .02, .55); put(head, box(.8, .62, .65), plate, 0, -.24, 1.22); put(head, box(1.25, .22, .5), plate, 0, .48, .75)
  put(head, tor(.28, .06, 20), brass, 0, -.52, 1.6)
  for (const s of [-1, 1]) {
    put(head, sph(.09, 8, 6), eye, s * .22, -.15, 1.56); put(head, sph(.15, 10, 8), eye, s * .45, .26, 1.03, 0, 0, 0, 1.2, .65, .7)
    const curve = new THREE.CatmullRomCurve3([new V(s * .45, .4, .4), new V(s * 1.25, .45, .5), new V(s * 1.72, .85, 1.0), new V(s * 1.55, 1.35, 1.6)])
    put(head, new THREE.TubeGeometry(curve, 20, .17, 8, false), horn)
    aim(put(head, cone(.17, .7, 8), horn, s * 1.42, 1.55, 1.86), new V(-s * .4, .5, .75))
    put(head, tor(.2, .05, 14), brass, s * .95, .43, .46, 0, PI / 2)
    put(head, cone(.16, .55, 5), plate, s * .75, .2, .05, 0, 0, -s * 1.9)
  }
  const legs: any[] = []
  for (const [sx, z, ph] of [[-1, .75, 0], [1, .75, PI], [-1, -1.55, PI * 1.4], [1, -1.55, PI * .4]]) legs.push({ ...limb(g, sx * .72, 1.85, z, .85, .8, .4, iron, (k: any, y: number) => { put(k, cyl(.28, .38, .3, 10), brass, 0, y - .04) }), ph, front: z > 0 })
  bone(g, new V(0, 2.6, -2.3), new V(0, 1.5, -2.9), .14, iron); put(g, cone(.24, .7, 6), brass, 0, 1.2, -3, PI)
  g.userData = { head, legs }; return g
}
const gait = (b: any, t: number, amp = 1) => b.userData.legs.forEach((l: any) => { l.hip.rotation.x = Math.sin(t + l.ph) * .7 * amp; l.knee.rotation.x = (l.front ? 1 : -.8) * Math.max(0, Math.cos(t + l.ph)) * amp })

export async function ironBull(c: any) {
  const { st, D, v } = c, b = bull(), home = at(c, -8.4, 0, 0), hd = b.userData.head
  face(b, D); b.scale.setScalar(.01); spawn(c, b, home)
  shot(c, at(c, -7.8, 0, 2.2), [.85, .65, .12], 7, 5, .4)
  sfx('rumble'); crater(st, home, 0xff5a10, 2.4, 1.2); dust(c, home, 0x3a2a26, 20, 2.8, 1.1, 2, 1.4)
  await tw(c, .6, k => b.scale.setScalar(Math.max(.01, back(k))))
  for (let i = 0; i < 2; i++) { // mengais tanah
    await tw(c, .3, k => { const q = Math.sin(k * PI); b.userData.legs[1].hip.rotation.x = -1.1 * q; b.userData.legs[1].knee.rotation.x = 1.4 * q; hd.rotation.x = .18 * q })
    sfx('step'); sparks(c, at(c, -7.2, .8, .15), 0xff9a40, 16, 6, .5); dust(c, at(c, -8.6, .8, .2), 0x8a7058, 8, 1.4, .45, .9, .8, .6)
  }
  await shot(c, at(c, -5.6, 0, 2.7), [1, .36, .02], 4.4, 3.4, .35, 40)
  sfx('roar'); lamp(c, at(c, -4.5, 0, 3), 0xff5a20, 6, 1)
  for (const s of [-1, 1]) dust(c, at(c, -5.3, s * .25, 2.2), 0xe8e4e0, 8, 1.1, .36, .5, .8, .7)
  await tw(c, .45, k => hd.rotation.x = .32 * Math.sin(k * PI * .5)); await wait(c, .2)
  shot(c, at(c, -3.6, 0, 2.2), [.12, 1, .13], 13, 6.8, .45)
  sfx('gallop')
  const p1 = at(c, -2.9, 0, 0); let puff = 0
  await tw(c, .7, k => { b.position.lerpVectors(home, p1, k * k); gait(b, k * 24); b.position.y = Math.abs(Math.sin(k * 24)) * .18; st.shake = Math.max(st.shake, .15 * k); if (k * 8 > puff) { puff++; dust(c, b.position.clone(), 0x8a7058, 5, 1.2, .55, .8, .7, .55) } })
  // tandukan: korban terlempar ke langit
  hit(c, '#ff8a40', 1.3, false); sfx('clang'); sfx('boom'); slash(c, at(c, -.3, 0, 1.6), 0xffa040, 2.6, 0, Math.atan2(-D.z, D.x), PI * .15, .4); sparks(c, at(c, -.4, 0, 1.4), 0xffb050, 40, 10)
  const y0 = v.position.y, p2 = at(c, -2.3, 0, 0)
  shot(c, at(c, -1, 0, 4.6), [.12, 1, .05], 10, 11, .3)
  await tw(c, .55, k => { v.position.y = y0 + 8.4 * easeOut(k); v.rotation.x += .38; hd.rotation.x = .32 - 1.15 * Math.sin(k * PI); b.position.lerpVectors(p1, p2, easeOut(k)); gait(b, 0, 0) })
  // berdiri di kaki belakang lalu menghentak
  sfx('roar')
  await tw(c, .45, k => { b.rotation.x = -.62 * ease(k); b.position.y = 1.5 * ease(k); b.userData.legs.forEach((l: any) => { if (l.front) { l.hip.rotation.x = -1 * k; l.knee.rotation.x = 1.5 * k } }); v.position.y = y0 + 8.4 - 2 * k * k; v.rotation.x += .25 })
  const top = v.position.y
  await tw(c, .22, k => { b.rotation.x = -.62 * (1 - k * k); b.position.y = 1.5 * (1 - k * k); b.userData.legs.forEach((l: any) => { if (l.front) { l.hip.rotation.x = -1 * (1 - k); l.knee.rotation.x = 1.5 * (1 - k) } }); v.position.y = lerp(top, y0, k * k) })
  hit(c, '#ff5a10', 2.3); sfx('boom'); sfx('rumble')
  crater(st, c.V, 0xff5a10, 3, 1.8)
  const rock = std(0x7a6050, { roughness: .9, flatShading: true, emissive: 0xff4a10, emissiveIntensity: .3 })
  spikes(st, [...ring(c.V, 2.4, 8), ...ring(c.V, 4, 13, .25)], rock, 2.2, .45, .012)
  cracks(st, c.V, 0xff6a20, 9); dust(c, at(c, 0, 0, .3), 0x8a6a50, 22, 4.4, 1, 1.8); shockwave(st, c.V, 0xff7a20, 7, .7)
  await wait(c, .8)
  await shot(c, at(c, -2, 0, 2.8), [.8, .68, .18], 9, 6.4, .8)
  sfx('roar'); await tw(c, .6, k => hd.rotation.x = -.45 * Math.sin(k * PI))
  await wait(c, .2); await fade(c, [b], 0xff6a20, .65)
}

// ============ 4. GRIFFIN ============
function griffinModel(): any {
  const g: any = new THREE.Group()
  const fur = rim(std(0xc8903a, { roughness: .7, metalness: .1, flatShading: true }), 0xffe0a0, .8), white = rim(std(0xf4eee2, { roughness: .6, metalness: .05, emissive: 0x33302a }), 0xfff4d0, .5)
  const brown = std(0x6a4020, { roughness: .6, metalness: .2, side: THREE.DoubleSide, emissive: 0x1a0c04 }), tan = std(0xd9a85a, { roughness: .55, side: THREE.DoubleSide, emissive: 0x2a1c08 })
  const beak = std(0xf2b020, { metalness: .6, roughness: .25, emissive: 0x4a2c00 }), claw = std(0x241a10, { metalness: .6, roughness: .3 }), eye = glow(0xffb000, 3.5)
  put(g, new THREE.IcosahedronGeometry(.8, 1), fur, 0, 0, 0, 0, 0, 0, .85, .85, 1.45); put(g, new THREE.IcosahedronGeometry(.66, 1), fur, 0, 0, -1.05)
  put(g, new THREE.IcosahedronGeometry(.74, 1), white, 0, .16, .88)
  const fg = featherGeo(1, .34)
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; aim(put(g, fg, white, Math.cos(a) * .5, .28 + Math.sin(a) * .5, 1.02, 0, 0, 0, 1, .95, 1), new V(Math.cos(a) * .6, Math.sin(a) * .6, -.9)) }
  for (let i = 0; i < 3; i++) put(g, sph(.36 - i * .03, 12, 10), white, 0, .42 + i * .24, 1.28 + i * .18)
  const head: any = new THREE.Group(); head.position.set(0, 1.12, 1.85); g.add(head)
  put(head, new THREE.IcosahedronGeometry(.46, 2), white)
  aim(put(head, cone(.2, .72, 8), beak, 0, -.02, .64), new V(0, -.18, 1)); aim(put(head, cone(.1, .34, 6), beak, 0, -.22, .94), new V(0, -1, .25))
  aim(put(head, cone(.11, .46, 6), beak, 0, -.25, .52), new V(0, -.35, 1))
  for (const s of [-1, 1]) { put(head, sph(.085, 8, 6), eye, s * .3, .12, .33); put(head, box(.26, .08, .16), white, s * .27, .24, .33, 0, 0, -s * .35); aim(put(head, fg, white, s * .24, .28, -.1, 0, 0, 0, .55, .9, 1), new V(s * .35, .8, -.6)) }
  const talons: any[] = []
  for (const s of [-1, 1]) {
    const t = new THREE.Group(); t.position.set(s * .48, -.4, .75); g.add(t); talons.push(t)
    put(t, cyl(.24, .16, .6, 8), white, 0, -.2); put(t, cyl(.13, .1, .7, 8), beak, 0, -.72, .08, -.2)
    for (let i = -1; i <= 1; i++) { bone(t, new V(0, -1.05, .15), new V(i * .24, -1.2, .52), .08, beak); aim(put(t, cone(.055, .32, 5), claw, i * .27, -1.33, .6), new V(i * .2, -.8, .5)) }
    bone(t, new V(0, -1.05, .15), new V(0, -1.22, -.2), .07, beak)
    limb(g, s * .45, -.35, -1.2, .7, .6, .24, fur, (k: any, y: number) => put(k, sph(.18, 8, 6), fur, 0, y, .1, 0, 0, 0, 1, .7, 1.4))
  }
  const tail = new THREE.CatmullRomCurve3([new V(0, 0, -1.5), new V(0, -.25, -2.3), new V(0, .15, -3.0), new V(0, .75, -3.35)])
  put(g, new THREE.TubeGeometry(tail, 18, .11, 7, false), fur); put(g, new THREE.IcosahedronGeometry(.26, 0), brown, 0, .85, -3.4, 0, 0, 0, .8, 1.5, 1)
  const wings: any[] = []
  for (const s of [-1, 1]) {
    const inner = new THREE.Group(); inner.position.set(s * .55, .42, .35); g.add(inner)
    const outer = new THREE.Group(); outer.position.set(s * 2.1, 0, .1); inner.add(outer)
    bone(inner, new V(0, 0, 0), new V(s * 2.1, 0, .1), .19, fur); bone(outer, new V(0, 0, 0), new V(s * 2, 0, -.25), .12, fur)
    const flat = (p: any, m: any, x: number, y: number, z: number, len: number, yaw: number, w: number) => { const f = put(p, fg, m, x, y, z); f.rotation.order = 'YXZ'; f.rotation.set(-PI / 2, yaw, 0); f.scale.set(w, len, 1) }
    for (let i = 0; i < 9; i++) { flat(inner, brown, s * (.1 + i * .25), -.03 - (i % 2) * .02, .02, 1.9 + i * .06, -s * i * .04, 1.35); flat(inner, tan, s * (.1 + i * .25), .05, .14, 1.05, -s * i * .04, 1.15); flat(inner, white, s * (.1 + i * .25), .12, .2, .55, -s * i * .04, 1) }
    for (let i = 0; i < 10; i++) { flat(outer, brown, s * i * .21, -.03 - (i % 2) * .02, -i * .025, 2.1 + i * .13, -s * (.2 + i * .1), 1.12); if (i < 8) flat(outer, tan, s * i * .21, .05, .08 - i * .03, 1, -s * (.18 + i * .09), 1.05) }
    wings.push({ inner, outer, s })
  }
  g.userData = { wings, talons, head }; return g
}
const flap = (g: any, t: number, amp = 1) => g.userData.wings.forEach((w: any) => { w.inner.rotation.z = w.s * (Math.sin(t) * .55 * amp + .14); w.outer.rotation.z = w.s * Math.sin(t - 1) * .5 * amp })

export async function griffin(c: any) {
  const { st, D, v } = c, g = griffinModel(); g.scale.setScalar(1.45)
  const y0 = v.position.y, start = at(c, -13, 10, 17), grab = at(c, 0, 0, 3)
  let amp = 1
  const path = (a: any, b: any, sag: number) => { const m = a.clone().lerp(b, .5); m.y -= sag; return (k: number) => a.clone().multiplyScalar((1 - k) * (1 - k)).addScaledVector(m, 2 * k * (1 - k)).addScaledVector(b, k * k) }
  spawn(c, g, start)
  const stop = live(st, t => flap(g, t * 8.5, amp))
  const shadow: any = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .0, depthWrite: false })); shadow.rotation.x = -PI / 2; spawn(c, shadow, at(c, 0, 0, .09))
  sfx('roar')
  shot(c, at(c, -3, 3, 6), [.8, .55, -.06], 9, 8, .01)
  const dive = path(start, grab, 6)
  track(c, () => g.position.clone().lerp(at(c, 0, 0, 2), .35), [.75, .65, .02], 12.5, 9.5, 1.15)
  await tw(c, 1.15, k => { const q = ease(k); g.position.copy(dive(q)); g.lookAt(dive(Math.min(1, q + .05))); if (k > .97) g.rotation.set(0, Math.atan2(D.x, D.z), 0); amp = k > .6 ? .25 : 1; shadow.scale.setScalar(.3 + 2.2 * k); shadow.material.opacity = .45 * k })
  g.rotation.set(0, Math.atan2(D.x, D.z), 0); amp = 1
  // cengkeram
  hit(c, '#fff0c0', 1.1, false); sfx('slash'); sparks(c, at(c, 0, 0, 1.4), 0xffd060, 26, 7); dust(c, at(c, 0, 0, .3), 0xa08860, 14, 2.6, .6, 1)
  shot(c, at(c, 0, 0, 3), [.25, 1, .02], 10.5, 7.5, .25)
  await wait(c, .45)
  // terbang berputar membawa korban
  const H = 13, yaw = Math.atan2(D.x, D.z), R = 3.2
  track(c, () => g.position.clone().setY(g.position.y - 1), [.7, .7, -.05], 9, 7, 1.5)
  await tw(c, 1.5, k => { const a = k * TAU, q = ease(k); g.position.set(grab.x + Math.sin(a) * R, grab.y + (H - grab.y) * q, grab.z + (1 - Math.cos(a)) * R); g.rotation.set(-.25 * Math.sin(k * PI), yaw + a * .5 * Math.sin(k * PI) , .3 * Math.sin(a)); v.position.set(g.position.x, g.position.y - 2.6, g.position.z); v.rotation.z = Math.sin(a * 2) * .4; shadow.position.set(g.position.x, .09, g.position.z); shadow.scale.setScalar(2.5 * (1 - q * .55)) })
  g.rotation.set(0, yaw, 0); g.position.set(grab.x, H, grab.z); v.position.set(c.V.x, H - 2.6, c.V.z)
  await shot(c, at(c, 0, 0, H + 1), [.8, .68, .04], 7, 4.6, .35, 40)
  sfx('roar'); g.userData.head.rotation.x = -.4; rings(c, at(c, 1.6, 0, H + 1.4), D, 0xffd870, 3, 3.5, .1, .55); await wait(c, .5)
  // dilepas
  g.userData.talons.forEach((t: any) => t.rotation.x = -.8); sfx('whoosh')
  shot(c, at(c, 0, 0, 6.6), [.35, .9, .3], 9, 14, .3)
  const from = v.position.clone(), land = c.V.clone().setY(y0)
  await tw(c, .62, k => { v.position.lerpVectors(from, land, k * k); v.rotation.x += .42; g.position.y = H + Math.sin(k * PI * .5) * 1.5; shadow.scale.setScalar(1.1 + 1.4 * k); shadow.position.set(c.V.x, .09, c.V.z) })
  hit(c, '#ffe0a0', 2.2); sfx('boom'); destroy(st, shadow)
  crater(st, c.V, 0xffb040, 2.8, 1.6); cracks(st, c.V, 0xffb040, 8); dust(c, at(c, 0, 0, .3), 0xb09468, 26, 4.6, 1.1, 2.4, 1.7)
  shards(st, at(c, 0, 0, 1), 0x8a5a2a, 40, 8, .6, 2, std(0x8a5a2a, { roughness: .6, side: THREE.DoubleSide, emissive: 0x2a1808 }), featherGeo(1.5, .45))
  await wait(c, .6)
  // menukik rendah melewati kawah
  const a0 = g.position.clone(), low = at(c, -1, 0, 4.2), out = at(c, 12, -2, 13)
  shot(c, at(c, 0, 0, 3), [.9, .62, .05], 10, 6.5, .55)
  sfx('roar')
  const p1 = path(a0, low, 4), p2 = path(low, out, -1)
  await tw(c, .65, k => { g.position.copy(p1(k)); g.lookAt(p1(Math.min(1, k + .05))); if (k > .95) g.rotation.set(0, yaw, 0) })
  await tw(c, .7, k => { g.position.copy(p2(k)); g.lookAt(p2(Math.min(1, k + .05))) })
  stop(); await fade(c, [g], 0xffc860, .4)
}
