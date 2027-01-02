import * as THREE from 'three'
import { rim, aim, bone, cyl, sph, dome, box, cone, tor, oct, lathe } from '../models3d'
import { crater, portal } from '../fx3d'
import { V, PI, TAU, UP, ease, lerp, wait, tw, at, face, ring, spawn, lamp, shot, hit, fade, slash, rings, bolt, dust, sparks, fissure, chain, back, std, glow, put, shards, shockwave, destroy, easeOut, motes, sfx } from '../director'

// ============ 1. FALANKS SPARTAN ============
function hoplite(): any {
  const g: any = new THREE.Group()
  const bronze = rim(std(0xb9772f, { metalness: .95, roughness: .3 }), 0xffd98a, .7), gold = std(0xf0c050, { metalness: 1, roughness: .22 })
  const red = std(0xb3261e, { roughness: .75, metalness: .05, emissive: 0x4a0804, side: THREE.DoubleSide }), skin = std(0xc98d66, { metalness: 0, roughness: .75 })
  const leather = std(0x4a2a16, { roughness: .85, metalness: .1 }), steel = std(0xdfe6f2, { metalness: .95, roughness: .2 })
  const legs: any[] = []
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * .32, 2.3, 0); g.add(leg); legs.push(leg)
    put(leg, cyl(.24, .2, 1.1), skin, 0, -.55); put(leg, cyl(.25, .18, 1.05), bronze, 0, -1.6); put(leg, sph(.22, 10, 8), gold, 0, -1.08, .1); put(leg, box(.36, .22, .62), leather, 0, -2.2, .12)
  }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; put(g, box(.24, .78, .08), i % 2 ? leather : red, Math.cos(a) * .57, 2.28, Math.sin(a) * .47, 0, PI / 2 - a, 0) }
  put(g, tor(.57, .08), gold, 0, 2.68, 0, PI / 2, 0, 0, 1, .82, 1)
  put(g, lathe([[0, 0], [.52, 0], [.6, .35], [.82, .95], [.7, 1.35], [.3, 1.5], [0, 1.52]]), bronze, 0, 2.65, 0, 0, 0, 0, 1, 1, .7)
  for (const s of [-1, 1]) put(g, dome(.32), bronze, s * .74, 3.85, 0, 0, 0, -s * .5)
  put(g, new THREE.PlaneGeometry(1.3, 2.7), red, 0, 2.65, -.6, .13)
  put(g, sph(.32, 14, 10), skin, 0, 4.42, 0); put(g, dome(.41, .62), bronze, 0, 4.48, 0); put(g, box(.08, .44, .1), bronze, 0, 4.36, .39)
  for (const s of [-1, 1]) { put(g, box(.12, .46, .44), bronze, s * .33, 4.22, .14, 0, s * .3, 0); put(g, sph(.045, 6, 4), glow(0xffd070, 2.5), s * .12, 4.47, .32) }
  for (let i = 0; i < 15; i++) { const a = -1.15 + i * .2, d = new V(0, Math.cos(a), -Math.sin(a)); aim(put(g, cone(.11, .55 + Math.sin(i / 14 * PI) * .3, 4), red, 0, 4.52 + Math.cos(a) * .46, -Math.sin(a) * .48, 0, 0, 0, .4, 1, 1.35), d) }
  const arm: any = new THREE.Group(); arm.position.set(.84, 3.75, 0); g.add(arm)
  bone(arm, new V(0, 0, 0), new V(.18, -.55, -.2), .18, skin); bone(arm, new V(.18, -.55, -.2), new V(0, -.08, .55), .15, bronze); put(arm, sph(.16, 8, 6), skin, 0, -.08, .6)
  const spear: any = new THREE.Group(); spear.position.set(0, -.08, .6); arm.add(spear)
  put(spear, cyl(.065, .065, 6, 8), leather, 0, 0, 1.2, PI / 2); put(spear, oct(.22), steel, 0, 0, 4.5, 0, 0, 0, .7, .3, 2.3); put(spear, cone(.1, .45, 6), bronze, 0, 0, -2, -PI / 2)
  const shield = new THREE.Group(); shield.position.set(-.72, 3.05, .68); g.add(shield)
  put(shield, dome(1.3, .28), bronze, 0, 0, -1.05, PI / 2); put(shield, tor(1.0, .085, 28), gold, 0, 0, -.22)
  for (const s of [-1, 1]) put(shield, box(.17, 1.02, .1), red, s * .21, -.06, .27, 0, 0, s * .39)
  g.userData = { legs, arm, spear, shield }; return g
}
export async function phalanx(c: any) {
  const { st, D } = c
  const men = [-2, -1, 0, 1, 2].map(i => {
    const h = hoplite(), home = at(c, -5.6 + Math.abs(i) * .25, i * 1.9, 0), to = c.V.clone().sub(home), dist = to.length(); to.normalize()
    face(h, to); h.userData.home = home; h.userData.strike = home.clone().addScaledVector(to, dist - 4.3); h.userData.spear.rotation.x = -1.35
    return spawn(c, h, home.clone().addScaledVector(D, -7))
  })
  sfx('rumble'); shot(c, at(c, -7, 0, 2.6), [.6, .85, .16], 11, 6, .01, 46)
  for (let i = 0; i < 6; i++) wait(c, i * .24).then(() => { sfx('step'); st.shake = Math.max(st.shake, .16); dust(c, men[i % 5].position.clone(), 0x9a8060, 6, 1.1, .35, .6, .7, .5) })
  shot(c, at(c, -4.6, 0, 2.6), [.6, .85, .16], 10.5, 6, 1.5, 46)
  await tw(c, 1.5, k => men.forEach((h, i) => { const w = Math.sin(k * PI * 7 + i * .5) * (1 - k * k * k); h.position.copy(h.userData.home).addScaledVector(D, -7 * (1 - k)); h.position.y = Math.abs(w) * .14; h.userData.legs[0].rotation.x = w * .5; h.userData.legs[1].rotation.x = -w * .5 }))
  await shot(c, at(c, -3.8, 0, 2.6), [1, .22, .1], 10, 5.4, .45, 42)
  sfx('charge'); lamp(c, at(c, -2, 2, 5), 0xffd080, 6, 1)
  await tw(c, .55, k => men.forEach(h => { h.userData.spear.rotation.x = lerp(-1.35, .08, ease(k)); h.userData.legs[0].rotation.x = -.35 * k; h.userData.legs[1].rotation.x = .35 * k }))
  await shot(c, at(c, -2.2, 0, 2), [.15, 1, .16], 7, 4.2, .35, 40)
  await wait(c, .25); sfx('whoosh')
  await tw(c, .15, k => men.forEach(h => { h.position.copy(h.userData.home).lerp(h.userData.strike, k * k); h.userData.spear.rotation.x = lerp(.08, .62, k); h.userData.arm.position.z = k * .35 }))
  hit(c, '#ffd98a', 1.3); sfx('clang'); sfx('slash')
  sparks(c, at(c, 0, 0, 1.2), 0xffd98a, 60, 11); dust(c, at(c, 0, 0, .3), 0x9a8060, 18, 3.2, .8, 1.6); shards(st, at(c, 0, 0, 1), 0x7a4a22, 30, 7, .17, 1.7)
  await wait(c, .55)
  await shot(c, at(c, -2.6, 0, 2.4), [.5, .85, .5], 10, 6, .55)
  sfx('clang'); await tw(c, .18, k => men.forEach(h => h.userData.shield.position.z = .68 + Math.sin(k * PI) * .8)); shockwave(st, at(c, -.6, 0, 0), 0xffb060, 5.5, .6)
  await wait(c, .25)
  shot(c, at(c, -3.6, 0, 3.4), [1, .34, .06], 10, 7, .45, 44)
  await tw(c, .45, k => men.forEach(h => { h.userData.spear.rotation.x = lerp(.62, -1.45, ease(k)); h.userData.arm.position.z = .35 * (1 - k); h.userData.arm.position.y = 3.75 + .45 * k }))
  sfx('roar'); st.shake = .5; await wait(c, .55)
  await fade(c, men, 0xffb060, .6)
}

// ============ 2. ALGOJO KAPAK ============
function executioner(): any {
  const g: any = new THREE.Group()
  const robe = std(0x35232f, { roughness: .9, metalness: .05, side: THREE.DoubleSide }), hoodM = std(0x571520, { roughness: .85, side: THREE.DoubleSide, emissive: 0x220306 })
  const skin = rim(std(0x9a6a55, { roughness: .62, metalness: .08 }), 0xff3a20, .8), iron = std(0x84868f, { metalness: .95, roughness: .3 })
  const dark = std(0x140e14, { roughness: 1, metalness: 0 }), leather = std(0x3a2012, { roughness: .85 }), red = glow(0xff2a10, 3.8)
  put(g, lathe([[1.55, 0], [1.3, .35], [.98, 1.5], [.92, 2.5], [.78, 2.95], [0, 3]], 18), robe)
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; put(g, cone(.24, .8, 4), robe, Math.cos(a) * 1.46, .18, Math.sin(a) * 1.46, PI) }
  put(g, tor(.9, .15), leather, 0, 2.75, 0, PI / 2, 0, 0, 1, .78, 1); put(g, oct(.26), iron, 0, 2.75, .78, 0, 0, 0, 1.3, 1, .6)
  put(g, lathe([[0, 0], [.82, 0], [1.05, .7], [1.32, 1.45], [.95, 1.95], [0, 2.1]]), skin, 0, 2.8, 0, 0, 0, 0, 1, 1, .68)
  for (const s of [-1, 1]) { put(g, sph(.54, 14, 10), skin, s * .46, 4.08, .5, 0, 0, 0, 1, .8, .55); put(g, box(.22, 2.4, .14), leather, 0, 3.75, .9, -.04, 0, s * .6) }
  put(g, tor(.24, .07, 16), iron, 0, 3.75, 1)
  put(g, sph(.45, 14, 10), dark, 0, 5.3, .1); put(g, dome(.68, .68), hoodM, 0, 5.38, -.04, -.42); put(g, cone(.52, 1.1, 12), hoodM, 0, 5.72, -.55, -1.15)
  put(g, lathe([[1.15, 0], [.78, .45], [.52, .85], [.5, 1.05]], 16), hoodM, 0, 4.35, -.12, 0, 0, 0, 1, 1, .78)
  for (const s of [-1, 1]) put(g, sph(.075, 8, 6), red, s * .17, 5.32, .52)
  const arms: any[] = []
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * 1.32, 4.55, 0); a.rotation.z = -s * .5; g.add(a); arms.push(a)
    put(a, sph(.48), skin); put(a, cyl(.42, .31, 1.3), skin, 0, -.68); put(a, cyl(.35, .27, 1.1), leather, 0, -1.8)
    put(a, tor(.35, .055, 18), iron, 0, -1.38, 0, PI / 2); put(a, tor(.3, .055, 18), iron, 0, -2.22, 0, PI / 2); put(a, box(.46, .46, .5), skin, 0, -2.52)
  }
  const swing = new THREE.Group(); swing.position.set(0, 4.55, 0); g.add(swing)
  const axe = new THREE.Group(); axe.position.set(0, -2.3, .2); axe.rotation.x = PI - .4; swing.add(axe)
  put(axe, cyl(.13, .16, 5.6, 8), leather, 0, 1.7); for (let i = 0; i < 4; i++) put(axe, tor(.18, .05, 14), iron, 0, -.5 + i * 1.1, 0, PI / 2)
  const sh = new THREE.Shape(); sh.moveTo(0, -.35); sh.bezierCurveTo(.6, -.4, 1.2, -1.15, 1.8, -1.45); sh.bezierCurveTo(2.35, -.55, 2.35, .55, 1.8, 1.45); sh.bezierCurveTo(1.2, 1.15, .6, .4, 0, .35); sh.closePath()
  const blade = new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 1, curveSegments: 10 })
  for (const s of [0, PI]) { put(axe, blade, iron, 0, 3.85, s ? .04 : -.04, 0, s, 0); for (let i = -1; i <= 1; i++) put(axe, box(.34, .08, .22), red, (s ? -1 : 1) * 1.15, 3.85 + i * .42, 0, 0, 0, (s ? -1 : 1) * i * .4) }
  put(axe, cone(.2, 1, 8), iron, 0, 4.95); put(axe, oct(.28), red, 0, 3.85, 0)
  for (let i = 0; i < 10; i++) put(g, tor(.13, .037, 10), iron, 1.02 - i * .02, 2.68 - i * .2, .5, 0, i % 2 ? PI / 2 : 0, 0)
  g.userData = { arms, swing }; return g
}
export async function execution(c: any) {
  const { st, D } = c, ex = executioner(), home = at(c, -4.5, 0, 0)
  face(ex, D); spawn(c, ex, home.clone().setY(-9))
  const pose = (th: number) => { for (const a of ex.userData.arms) a.rotation.x = th; ex.userData.swing.rotation.x = th }
  pose(-.3)
  shot(c, at(c, 0, 0, 1), [.8, .6, .55], 6.5, 4, .4)
  const iron = std(0x666874, { metalness: .95, roughness: .35, emissive: 0x4a0a04, emissiveIntensity: .8 })
  const chains = ring(c.V, 2.9, 4, PI / 4).map(p => spawn(c, chain(p.setY(.05), at(c, 0, 0, .75), iron, .15)))
  chains.forEach(ch => ch.children.forEach((m: any) => m.visible = false)); sfx('slash')
  await tw(c, .45, k => chains.forEach(ch => ch.children.forEach((m: any, i: number) => m.visible = i / ch.children.length <= k)))
  sfx('clang'); st.shake = .45; sparks(c, at(c, 0, 0, .8), 0xff7a40, 18, 5); await wait(c, .25)
  sfx('rumble'); dust(c, home, 0x24101c, 26, 2.8, 1.3, 3, 2.2, .85)
  shot(c, at(c, -3.8, 0, 3), [1, .4, .02], 7.5, 7.5, .6)
  await tw(c, 1.15, k => { ex.position.y = -9 * (1 - easeOut(k)); st.shake = Math.max(st.shake, .1) })
  lamp(c, at(c, -2.2, 1.6, 5), 0xff3a20, 7, 1)
  await shot(c, at(c, -4.4, 0, 4.7), [1, .16, -.1], 5.2, 4.6, .45, 40)
  sfx('roar'); st.shake = .4; await wait(c, .45)
  shot(c, at(c, -2.6, 0, 4.6), [.2, 1, .12], 11.5, 10, .65)
  await tw(c, .85, k => pose(lerp(-.3, -3.45, ease(k))))
  bolt(c, at(c, -6, 2, 15), at(c, -6, 0, 9.5), 0xff5a30, .11); c.cx.flash('#ff3a20', .25); await wait(c, .35); sfx('whoosh')
  await tw(c, .15, k => pose(lerp(-3.45, -.65, k * k)))
  hit(c, '#ff2a10', 1.8); sfx('boom'); sfx('clang')
  fissure(c, c.V, D, 0xff3a10, 8.5)
  slash(c, at(c, -.4, 0, 2.2), 0xff3a20, 3.4, 0, Math.atan2(-D.z, D.x), -PI * .22, .45)
  shards(st, at(c, 0, 0, .8), 0x666874, 44, 9, .2, 1.8); chains.forEach(ch => destroy(st, ch)); dust(c, c.V, 0x4a241c, 20, 3.6, .9, 1.8)
  await wait(c, .75)
  await shot(c, at(c, -2.2, 0, 2.8), [.75, .7, .38], 10.5, 7, .9)
  await wait(c, .4)
  dust(c, home, 0x24101c, 24, 2.6, 1.3, 3, 1.5)
  await tw(c, .85, k => ex.position.y = -9 * k * k)
  destroy(st, ex)
}

// ============ 3. TEMPAAN PALU RAKSASA ============
function anvilModel(): any {
  const g: any = new THREE.Group()
  const iron = rim(std(0x3d3c48, { metalness: .95, roughness: .33, emissive: 0x2a0c02 }), 0xff8a30, 1)
  const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(1.5, 0); s.lineTo(1.2, .45); s.lineTo(.65, .6); s.lineTo(.55, 1.25); s.lineTo(1.5, 1.55); s.lineTo(1.65, 2.05); s.lineTo(-1.5, 2.05); s.lineTo(-2.8, 1.85); s.lineTo(-1.5, 1.52); s.lineTo(-.55, 1.25); s.lineTo(-.65, .6); s.lineTo(-1.2, .45); s.closePath()
  put(g, new THREE.ExtrudeGeometry(s, { depth: 1.4, bevelEnabled: true, bevelThickness: .08, bevelSize: .07, bevelSegments: 1 }), iron, 0, 0, -.7)
  put(g, box(2.8, .07, 1.15), glow(0xff6a10, 2.2), 0, 2.14)
  for (const z of [-.82, .82]) { put(g, tor(.3, .06, 20), glow(0xffa040, 2), 0, .95, z); put(g, oct(.16), glow(0xffa040, 2.4), 0, .95, z) }
  return g
}
function hammerHead(): any {
  const g: any = new THREE.Group()
  const iron = rim(std(0x52525e, { metalness: .95, roughness: .3 }), 0xff9a40, .9), brass = std(0xc79232, { metalness: 1, roughness: .25, emissive: 0x3a2000 }), rune = glow(0xff7a20, 3), leather = std(0x4a2a14, { roughness: .85 })
  put(g, box(2, 1.75, 1.7), iron)
  for (const y of [-1, 1]) { put(g, box(2.25, .3, 1.95), iron, 0, y * .98); put(g, box(2.32, .1, 2.02), brass, 0, y * .74) }
  for (const s of [-1, 1]) { put(g, tor(.46, .07, 24), rune, s * 1.03, 0, 0, 0, PI / 2); put(g, oct(.26), rune, s * 1.05, 0, 0, 0, 0, 0, .35, 1.4, 1) }
  put(g, cyl(.24, .27, 4.4, 10), leather, 0, 0, -2.9, PI / 2); for (let i = 0; i < 5; i++) put(g, tor(.28, .05, 16), brass, 0, 0, -1.2 - i * .75)
  put(g, oct(.4), brass, 0, 0, -5.15)
  for (const z of [-3.5, -4.55]) { // dua sarung tangan raksasa
    put(g, box(.95, .9, .82), iron, 0, 0, z); for (let i = 0; i < 4; i++) { put(g, box(.24, .24, .19), iron, .52, -.3 + i * .2, z - .3 + i * .2); put(g, box(.22, .5, .19), brass, -.5, .06, z - .3 + i * .2) }
    put(g, box(.34, .98, .9), brass, -.62, 0, z); put(g, cyl(.4, .66, 2.4, 10), iron, -1.95, 0, z, 0, 0, -PI / 2); put(g, sph(.72, 12, 10), iron, -3.2, 0, z)
  }
  return g
}
export async function forge(c: any) {
  const { st, D, v } = c, an = anvilModel()
  an.rotation.y = Math.atan2(-D.z, D.x); spawn(c, an, c.V.clone().setY(-3))
  shot(c, at(c, 0, 0, 2), [.7, .75, .3], 7, 5, .45)
  sfx('rumble'); crater(st, c.V, 0xff6a10, 2.5, 3.4)
  const y0 = v.position.y
  await tw(c, .7, k => { an.position.y = -3 + 3 * back(k); v.position.y = y0 + Math.max(0, an.position.y + 2.18) })
  sfx('clang'); motes(st, c.V.clone(), 0xff8a20, 70, 2, 2.6, 2.4); lamp(c, at(c, 0, 2, 3), 0xff7a20, 7)
  const gate = portal(st, at(c, -8.6, 0, 5.9), 0xff7a20, 2, D)
  const pivot: any = new THREE.Group(); pivot.rotation.order = 'YXZ'; face(pivot, D); spawn(c, pivot, at(c, -3.1, 0, 5.9))
  const head = hammerHead(); head.position.z = 4.2; pivot.add(head); pivot.scale.setScalar(.01)
  await tw(c, .45, k => pivot.scale.setScalar(Math.max(.01, back(k))))
  shot(c, at(c, -1.4, 0, 3.6), [.08, 1, .14], 10.5, 8, .5)
  let angle = 0
  for (let i = 0; i < 3; i++) {
    const from = angle, up = -1.05 - i * .18
    await tw(c, i === 2 ? .7 : .38, k => pivot.rotation.x = lerp(from, up, ease(k)))
    if (i === 2) { sfx('charge'); await shot(c, at(c, -.8, 0, 3.4), [.4, 1, .06], 10, 7, .4, 48); await wait(c, .18) }
    sfx('whoosh'); await tw(c, .12, k => pivot.rotation.x = lerp(up, .72, k * k)); angle = .72
    sfx('clang'); c.st.shake = .7 + i * .55; c.cx.flash('#ff9a30', .25 + i * .15)
    sparks(c, at(c, 0, 0, 2.5), 0xffb040, 34 + i * 30, 8 + i * 3, .9); rings(c, at(c, 0, 0, 2.2), UP, 0xffa030, 1, 3.2 + i * 1.6, 0, .5)
    if (i < 2) { v.scale.y *= .7; c.cx.stop(); await wait(c, .14) }
  }
  hit(c, '#ffb040', 2.2); sfx('boom')
  shards(st, at(c, 0, 0, 2.4), 0xff7a10, 90, 10.5, .16, 2, glow(0xff6a10, 2.6), new THREE.IcosahedronGeometry(1, 0)); dust(c, at(c, 0, 0, .4), 0x6a4430, 18, 3.6, .9, 1.6)
  await wait(c, .55)
  shot(c, at(c, -1.2, 0, 2.6), [.75, .65, .4], 10, 6.5, .8)
  await tw(c, .6, k => pivot.rotation.x = lerp(.72, -.25, ease(k)))
  await wait(c, .35)
  gate.close(); await fade(c, [pivot, an], 0xff8a30, .65)
}
