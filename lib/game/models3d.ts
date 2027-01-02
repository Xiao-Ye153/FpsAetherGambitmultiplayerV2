import * as THREE from 'three'
// Model 3D prosedural untuk "titan" di animasi kill: semua bentuk punya volume + material berpencahayaan
// (bukan sprite / tiang cahaya datar). Ukuran dalam satuan papan (1 petak = 1). Semua model menghadap +Z.
const V = THREE.Vector3, PI = Math.PI, TAU = Math.PI * 2
let ENV: any = null
export const setEnv = (t: any) => { ENV = t }

export const std = (color: number, o: any = {}): any => new THREE.MeshStandardMaterial({ color, roughness: .4, metalness: .4, ...(ENV ? { envMap: ENV } : {}), ...o })
export const glow = (color: number, power = 2.2): any => std(0x0c0a10, { emissive: color, emissiveIntensity: power, roughness: .55, metalness: 0 })
// cahaya tepi (fresnel) supaya siluet dan volume bentuknya terbaca
export const rim = (m: any, color: number, k = 1): any => {
  const c = new THREE.Color(color)
  m.onBeforeCompile = (s: any) => { s.uniforms.rimC = { value: c }; s.uniforms.rimK = { value: k }; s.fragmentShader = 'uniform vec3 rimC;\nuniform float rimK;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += rimC * rimK * pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.6);') }
  return m
}
export const put = (p: any, geo: any, mat: any, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx): any => {
  const m: any = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); m.castShadow = true; p.add(m); return m
}
export const aim = (o: any, dir: any) => { o.quaternion.setFromUnitVectors(new V(0, 1, 0), dir.clone().normalize()); return o }
export const bone = (p: any, a: any, b: any, r: number, mat: any) => { const d = b.clone().sub(a), m = put(p, new THREE.CylinderGeometry(r * .6, r, d.length(), 7), mat); m.position.copy(a).addScaledVector(d, .5); return aim(m, d) }
export const cyl = (a: number, b: number, h: number, n = 12) => new THREE.CylinderGeometry(a, b, h, n)
export const sph = (r: number, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h)
export const dome = (r: number, part = .5) => new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, PI * part)
export const box = (a: number, b: number, c: number) => new THREE.BoxGeometry(a, b, c)
export const cone = (r: number, h: number, n = 8) => new THREE.ConeGeometry(r, h, n)
export const tor = (r: number, t: number, n = 32) => new THREE.TorusGeometry(r, t, 8, n)
export const oct = (r: number) => new THREE.OctahedronGeometry(r)
export const lathe = (pts: number[][], n = 20) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n)

export function rockGeo(r = 1, detail = 1, rough = .25, seed = 0): any {
  const g: any = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const h = Math.sin(Math.round(x * 40) * 12.9898 + Math.round(y * 40) * 78.233 + Math.round(z * 40) * 37.719 + seed * 7.13) * 43758.5453
    const k = 1 + (h - Math.floor(h) - .5) * rough * 2; p.setXYZ(i, x * k, y * k, z * k)
  }
  g.computeVertexNormals(); return g
}
export function bladeGeo(len: number, w: number, t: number): any {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w * .36, len * .8); s.lineTo(0, len); s.lineTo(w * .36, len * .8); s.lineTo(w / 2, 0); s.closePath()
  const g: any = new THREE.ExtrudeGeometry(s, { depth: t * .2, bevelEnabled: true, bevelThickness: t * .5, bevelSize: w * .12, bevelSegments: 1 }); g.translate(0, 0, -t * .1); return g
}
export function featherGeo(len = 1, w = .3): any {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w * .95, len * .25, w * .55, len * .72); s.quadraticCurveTo(w * .3, len * .98, 0, len)
  s.quadraticCurveTo(-w * .25, len * .9, -w * .4, len * .62); s.quadraticCurveTo(-w * .55, len * .22, 0, 0)
  return new THREE.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false, curveSegments: 5 })
}
export function petalGeo(len: number, w: number): any {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, len * .12, w * 1.05, len * .68, 0, len); s.bezierCurveTo(-w * 1.05, len * .68, -w, len * .12, 0, 0)
  return new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .07, bevelSize: .04, bevelSegments: 1, curveSegments: 7 })
}

// ---------- pedang agung: ujung ke +Y, pelindung di titik asal ----------
export function greatSword(L: number, col: number): any {
  const g = new THREE.Group()
  const steel = rim(std(0xc9d4ea, { metalness: .95, roughness: .18, emissive: col, emissiveIntensity: .2 }), col, 1.4)
  const gold = std(0xe2a93b, { metalness: 1, roughness: .24, emissive: 0x4a2a00, emissiveIntensity: .7 }), gl = glow(col, 2.8), grip = std(0x2a1208, { metalness: .2, roughness: .75 })
  put(g, bladeGeo(L, L * .13, L * .036), steel)
  put(g, box(L * .016, L * .7, L * .052), gl, 0, L * .4)
  for (let i = 0; i < 5; i++) put(g, oct(L * .022), gl, 0, L * (.14 + i * .13), 0, 0, 0, 0, 1, 1.6, 1.4)
  put(g, box(L * .32, L * .045, L * .085), gold, 0, -L * .018)
  for (const s of [-1, 1]) {
    put(g, cone(L * .045, L * .18, 4), gold, s * L * .2, L * .025, 0, 0, 0, -s * 1.15)
    put(g, sph(L * .03, 10, 8), gl, s * L * .16, -L * .02, L * .045)
  }
  put(g, oct(L * .065), gl, 0, -L * .015, L * .035, 0, 0, 0, 1, 1, .8)
  put(g, cyl(L * .022, L * .026, L * .2, 10), grip, 0, -L * .14)
  for (let i = 0; i < 4; i++) put(g, tor(L * .027, L * .006, 14), gold, 0, -L * (.07 + i * .048), 0, PI / 2)
  put(g, oct(L * .048), gold, 0, -L * .265)
  return g
}

// ---------- ksatria raksasa (tinggi ±7), versi raja pakai mahkota ----------
export function knight(col: number, crown = false): any {
  const g: any = new THREE.Group()
  const plate = rim(std(crown ? 0xd29a35 : 0x97a3bd, { metalness: .9, roughness: .28 }), col, .9)
  const dark = std(0x2b3040, { metalness: .7, roughness: .5 }), gold = std(0xe8b045, { metalness: 1, roughness: .22, emissive: 0x3a2000, emissiveIntensity: .6 })
  const cloth = std(col, { metalness: .05, roughness: .85, emissive: col, emissiveIntensity: .16, side: THREE.DoubleSide }), gl = glow(col, 3)
  for (const s of [-1, 1]) {
    put(g, cyl(.42, .31, 1.6), dark, s * .62, 2.4)
    put(g, sph(.34), gold, s * .66, 1.6, .1)
    put(g, cone(.13, .46, 6), gold, s * .66, 1.86, .36, .55)
    put(g, cyl(.36, .29, 1.45), plate, s * .68, .86)
    put(g, box(.64, .36, 1), plate, s * .68, .18, .16)
    put(g, box(.68, .1, .62), gold, s * .68, .4, .32)
  }
  put(g, cyl(.84, 1, .75, 16), dark, 0, 3.2, 0, 0, 0, 0, 1, 1, .72)
  put(g, tor(.88, .1), gold, 0, 3.56, 0, PI / 2, 0, 0, 1, .72, 1)
  for (let i = -2; i <= 2; i++) if (i) put(g, box(.38, 1.05, .12), plate, i * .38, 2.85, .7 - Math.abs(i) * .1, -.14, i * .22, 0)
  put(g, new THREE.PlaneGeometry(.62, 1.9), cloth, 0, 2.45, .84, -.08)
  put(g, lathe([[0, 0], [.72, 0], [.9, .45], [1.24, 1.2], [1.18, 1.66], [.62, 2.02], [0, 2.1]]), plate, 0, 3.55, 0, 0, 0, 0, 1, 1, .7)
  put(g, tor(1.06, .075), gold, 0, 4.42, 0, PI / 2, 0, 0, 1.12, .74, 1)
  put(g, oct(.32), gl, 0, 4.92, .82, 0, 0, 0, 1, 1.35, .55)
  put(g, tor(.4, .055, 6), gold, 0, 4.92, .84, 0, 0, 0, 1, 1.35, 1)
  for (const s of [-1, 1]) { // pelindung bahu bertanduk
    const pa = new THREE.Group(); pa.position.set(s * 1.42, 5.22, 0); pa.rotation.z = -s * .32; g.add(pa)
    put(pa, dome(.76, .55), plate, 0, 0, 0, 0, 0, 0, 1.18, .92, 1)
    put(pa, tor(.75, .085), gold, 0, -.1, 0, PI / 2, 0, 0, 1.18, 1, 1)
    put(pa, dome(.62), plate, s * .22, -.34, 0, 0, 0, 0, 1.05, .7, .95)
    for (let i = 0; i < 3; i++) put(pa, cone(.14, .66, 6), gold, s * (.02 + i * .22), .82 - i * .16, -.32 + i * .32, 0, 0, -s * (.12 + i * .26))
  }
  put(g, cyl(.36, .44, .42), dark, 0, 5.62)
  const head = new THREE.Group(); head.position.set(0, 6.25, 0); g.add(head)
  put(head, lathe([[0, -.48], [.48, -.48], [.58, -.12], [.57, .22], [.45, .52], [.22, .68], [0, .73]]), plate)
  put(head, box(.74, .1, .12), gl, 0, .05, .54)
  put(head, box(.09, .62, .12), gold, 0, -.12, .57)
  put(head, box(.82, .07, .1), gold, 0, .17, .54)
  put(head, tor(.57, .06), gold, 0, -.44, 0, PI / 2)
  if (crown) {
    put(head, new THREE.CylinderGeometry(.55, .5, .32, 16, 1, true), std(0xffc94a, { metalness: 1, roughness: .2, emissive: 0x6a3c00, emissiveIntensity: .8, side: THREE.DoubleSide }), 0, .56)
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(head, cone(.11, i % 2 ? .4 : .66, 4), gold, Math.cos(a) * .53, i % 2 ? .9 : 1.02, Math.sin(a) * .53); put(head, oct(.085), gl, Math.cos(a) * .57, .57, Math.sin(a) * .57) }
  } else {
    const plume = std(col, { emissive: col, emissiveIntensity: .8, roughness: .7, metalness: 0 })
    for (let i = 0; i < 11; i++) { const a = -.45 + i * .24; aim(put(head, cone(.17, .5 + Math.sin(i / 10 * PI) * .34, 4), plume, 0, .72 * Math.cos(a) + .1, -.66 * Math.sin(a) + .05, 0, 0, 0, .45, 1, 1.3), new V(0, Math.cos(a), -Math.sin(a))) }
  }
  const arms: any[] = []
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * 1.45, 4.95, 0); a.rotation.z = -s * .55; g.add(a); arms.push(a)
    put(a, cyl(.31, .27, 1.25), dark, s * .04, -.62)
    put(a, sph(.32), gold, s * .06, -1.25)
    put(a, cone(.13, .46, 6), gold, s * .34, -1.25, -.1, 0, 0, -s * PI / 2)
    put(a, cyl(.4, .26, 1.15), plate, s * .07, -1.82)
    put(a, tor(.39, .055, 20), gold, s * .07, -1.34, 0, PI / 2)
    put(a, box(.48, .48, .52), plate, s * .08, -2.5)
  }
  const swing = new THREE.Group(); swing.position.set(0, 4.95, 0); g.add(swing)
  const sw = greatSword(5.2, col); sw.position.set(0, -2.85, .3); sw.rotation.x = PI - .45; swing.add(sw)
  const cg: any = new THREE.PlaneGeometry(3, 5, 8, 12), cape = put(g, cg, cloth, 0, 2.95, -1.02, .1)
  cape.userData.base = Float32Array.from(cg.attributes.position.array)
  g.userData = { arms, swing, cape, head }; return g
}
export const knightPose = (k: any, th: number) => { for (const a of k.userData.arms) a.rotation.x = th; k.userData.swing.rotation.x = th }
export function capeWave(k: any, t: number) {
  const c = k.userData.cape, p = c.geometry.attributes.position, b = c.userData.base
  for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1], d = (2.5 - y) / 5; p.setXYZ(i, x * (1 + d * .38), y, -d * d * 1.3 + Math.sin(y * 2.1 + t * 6 + x * 1.7) * .24 * d) }
  p.needsUpdate = true; c.geometry.computeVertexNormals()
}

// ---------- kuda perang berapi + penunggang bertombak ----------
export function warhorse(col: number): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const coat = rim(std(0x2a2536, { metalness: .45, roughness: .45 }), col, 1.6), armor = rim(std(0x9aa3b8, { metalness: .9, roughness: .3 }), col, .7)
  const gold = std(0xe8b045, { metalness: 1, roughness: .25, emissive: 0x3a2000, emissiveIntensity: .6 }), fire = glow(col, 2.4)
  const cloth = std(col, { metalness: .1, roughness: .8, emissive: col, emissiveIntensity: .25, side: THREE.DoubleSide })
  put(g, sph(1, 24, 16), coat, 0, 2.6, 0, 0, 0, 0, .8, .84, 1.45)
  put(g, sph(.8), coat, 0, 2.75, .9, 0, 0, 0, .95, 1.02, .95)
  put(g, sph(.84), coat, 0, 2.72, -.95, 0, 0, 0, .94, .98, .95)
  for (const s of [-1, 1]) {
    put(g, new THREE.PlaneGeometry(2.3, 1.25), cloth, s * .86, 2.25, -.1, 0, s * PI / 2, 0)
    put(g, box(.06, .1, 2.34), gold, s * .88, 1.64, -.1); put(g, box(.06, .1, 2.34), gold, s * .87, 2.86, -.1)
    put(g, oct(.2), fire, s * .9, 2.3, -.1, 0, 0, 0, .4, 1.4, 1)
  }
  put(g, dome(.84), armor, 0, 2.78, 1.06, PI / 2 - .2, 0, 0, 1, .7, 1)
  put(g, box(.95, .22, 1.05), gold, 0, 3.43, -.1)
  const neck = new THREE.Group(); neck.position.set(0, 3, 1.25); g.add(neck)
  put(neck, cyl(.34, .56, 1.75, 10), coat, 0, .66, .38, .55)
  for (let i = 0; i < 5; i++) put(neck, box(.56 - i * .05, .12, .36), armor, 0, .14 + i * .3, .68 + i * .19, .55 + PI / 2 - .2)
  const head = new THREE.Group(); head.position.set(0, 1.46, .9); head.rotation.x = .5; neck.add(head)
  put(head, box(.6, .62, .68), coat)
  put(head, cyl(.2, .31, .9, 10), coat, 0, -.14, .68, PI / 2 + .12)
  put(head, box(.34, .1, 1.05), armor, 0, .2, .5, .2)
  put(head, cone(.1, .9, 6), gold, 0, .62, .38, .45)
  for (const s of [-1, 1]) { put(head, cone(.12, .44, 6), coat, s * .22, .48, -.16, -.25, 0, -s * .2); put(head, sph(.085, 10, 8), fire, s * .31, .1, .26); put(head, sph(.05, 8, 6), fire, s * .09, -.2, 1.13) }
  const mane: any[] = []
  for (let i = 0; i < 9; i++) mane.push(put(neck, cone(.17, .85, 5), fire, 0, .2 + i * .19, -.02 + i * .11, -.95 + i * .05, 0, 0, .55, 1, 1))
  const tail = new THREE.Group(); tail.position.set(0, 3.05, -1.62); g.add(tail)
  for (let i = 0; i < 8; i++) put(tail, cone(.28 - i * .022, .8, 6), fire, Math.sin(i) * .08, -i * .17, -i * .3, -2 - i * .08)
  const legs: any[] = []
  for (const [sx, sz, ph] of [[-1, 1, 0], [1, 1, .45], [-1, -1, PI], [1, -1, PI + .45]]) {
    const hip = new THREE.Group(); hip.position.set(sx * .5, 2.32, sz * 1); g.add(hip)
    put(hip, sph(.34, 12, 8), coat, 0, -.05, 0, 0, 0, 0, .9, 1.3, 1)
    put(hip, cyl(.27, .15, 1.15, 8), coat, 0, -.56)
    const knee = new THREE.Group(); knee.position.set(0, -1.12, 0); hip.add(knee)
    put(knee, sph(.18, 10, 8), armor); put(knee, cyl(.16, .11, .98, 8), coat, 0, -.5); put(knee, cyl(.14, .14, .34, 8), armor, 0, -.62)
    put(knee, cyl(.15, .23, .26, 10), gold, 0, -1.07)
    put(knee, cone(.2, .42, 6), fire, 0, -1.02, -.24, -2.2)
    legs.push({ hip, knee, ph, front: sz > 0 })
  }
  const rider = new THREE.Group(); rider.position.set(0, 3.45, -.15); g.add(rider)
  put(rider, lathe([[0, 0], [.42, 0], [.5, .35], [.66, .85], [.58, 1.15], [.2, 1.3], [0, 1.32]]), armor, 0, 0, 0, .12, 0, 0, 1, 1, .75)
  put(rider, oct(.16), fire, 0, .85, .5, 0, 0, 0, 1, 1.4, .6)
  for (const s of [-1, 1]) {
    put(rider, dome(.36, .55), gold, s * .62, 1.05, .08, 0, 0, -s * .4)
    put(rider, cone(.09, .42, 5), gold, s * .8, 1.36, .08, 0, 0, -s * .6)
    bone(rider, new V(s * .34, .12, 0), new V(s * .9, -.2, .5), .2, armor); bone(rider, new V(s * .9, -.2, .5), new V(s * .94, -1, .24), .15, armor)
    bone(rider, new V(s * .62, .98, .1), new V(s * .66, .55, .55), .15, armor); bone(rider, new V(s * .66, .55, .55), new V(s * .6, .62, .95), .12, armor)
  }
  put(rider, lathe([[0, -.28], [.3, -.28], [.37, -.05], [.36, .16], [.25, .34], [0, .43]]), armor, 0, 1.66, .16)
  put(rider, box(.46, .07, .08), fire, 0, 1.68, .5)
  for (let i = 0; i < 6; i++) put(rider, cone(.13, .5, 4), cloth, 0, 2.12 - i * i * .018, .1 - i * .2, -.8 - i * .2, 0, 0, .5, 1, 1.2)
  put(rider, new THREE.PlaneGeometry(1.2, 1.6), cloth, 0, .7, -.72, -.9)
  const lance = new THREE.Group(); lance.position.set(.62, .62, .1); rider.add(lance)
  put(lance, cyl(.07, .12, 4.4, 8), gold, 0, 0, 1.4, PI / 2)
  put(lance, cone(.22, 1.2, 8), fire, 0, 0, 4.2, PI / 2)
  put(lance, cone(.36, .6, 12), armor, 0, 0, .1, PI / 2)
  put(lance, new THREE.PlaneGeometry(1.2, .55), cloth, 0, .36, 2.9, 0, PI / 2, 0)
  g.userData = { legs, neck, tail, mane, lance }; return g
}
export function gallop(h: any, t: number) {
  const u = h.userData, w = t * 12
  for (const l of u.legs) { l.hip.rotation.x = Math.sin(w + l.ph) * .7; l.knee.rotation.x = (l.front ? 1.3 : -.95) * Math.max(0, Math.cos(w + l.ph)) }
  u.neck.rotation.x = Math.sin(w) * .12; u.tail.rotation.x = Math.sin(t * 9) * .2; u.mane.forEach((m: any, i: number) => { m.scale.y = 1 + Math.sin(t * 19 + i) * .35 })
}

// ---------- naga: kepala + badan bersisik yang mengikuti jalur ----------
export function dragon(col: number, belly: number, eye = 0xfff2a0, n = 28): any {
  const g: any = new THREE.Group()
  const skin = rim(std(col, { metalness: .55, roughness: .34, emissive: col, emissiveIntensity: .14, flatShading: true }), belly, 1.3)
  const under = std(belly, { metalness: .35, roughness: .45, emissive: belly, emissiveIntensity: .14, flatShading: true })
  const horn = std(0xf4e7c4, { metalness: .35, roughness: .35, emissive: 0x3a3020, emissiveIntensity: .4 }), gl = glow(eye, 3.4), dark = std(0x1a0806, { roughness: .8 })
  const scaleG = new THREE.DodecahedronGeometry(1, 0), spikeG = cone(.3, 1.1, 4), bellyG = cyl(1, 1, 1, 8)
  const segs: any[] = []
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group(), r = .68 * (1 - (i / n) * .78)
    put(s, scaleG, skin, 0, 0, 0, 0, 0, i * .35, r, r * .92, r * 1.22)
    put(s, bellyG, under, 0, -r * .55, 0, PI / 2, 0, 0, r * .62, r * 1.5, r * .45)
    put(s, spikeG, horn, 0, r * 1.05, -r * .25, -.65, 0, 0, r * (i % 2 ? .7 : 1.15))
    g.add(s); segs.push(s)
  }
  put(segs[n - 1], featherGeo(1.4, .45), under, 0, 0, 0, -PI / 2)
  for (const at of [6, 15]) for (const s of [-1, 1]) { // empat kaki bercakar
    const leg = new THREE.Group(); leg.position.set(s * .42, -.2, 0); leg.rotation.z = s * .55; segs[at].add(leg)
    put(leg, cyl(.2, .13, .85, 6), skin, 0, -.4); put(leg, cyl(.13, .09, .65, 6), skin, 0, -.98, .15, -.55)
    for (let c = -1; c <= 1; c++) put(leg, cone(.065, .36, 4), horn, c * .12, -1.3, .42, PI * .68)
  }
  const head: any = new THREE.Group(); g.add(head)
  put(head, new THREE.DodecahedronGeometry(.84, 0), skin, 0, .06, 0, 0, 0, 0, 1, .86, 1.08)
  put(head, box(.82, .36, 1.2), skin, 0, .04, .98)
  put(head, new THREE.DodecahedronGeometry(.36, 0), skin, 0, .1, 1.6, 0, 0, 0, 1.25, .75, 1)
  put(head, cone(.14, .5, 4), horn, 0, .5, 1.5, -.35)
  for (const s of [-1, 1]) {
    put(head, sph(.09, 8, 6), dark, s * .2, .28, 1.86)
    put(head, sph(.16, 12, 10), gl, s * .48, .3, .62, 0, 0, 0, .8, .85, 1.25)
    put(head, box(.3, .14, .66), skin, s * .42, .53, .56, .1, s * .32, s * .35)
    for (let i = 0; i < 5; i++) put(head, cone(.06, i ? .24 : .42, 4), horn, s * .36, -.28, 1.55 - i * .24, PI)
    let p = new V(s * .36, .5, -.25); const d = new V(s * .36, .62, -.7).normalize()
    for (let i = 0; i < 4; i++) { const len = .62 - i * .07, m = put(head, cone(.19 - i * .04, len * 1.3, 6), horn); m.position.copy(p).addScaledVector(d, len / 2); aim(m, d); p = p.clone().addScaledVector(d, len * .86); d.y -= .24; d.z -= .06; d.normalize() }
    put(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V(s * .34, -.02, 1.62), new V(s * 1.05, -.28, 1.4), new V(s * 1.6, .18, .55), new V(s * 1.85, -.3, -.55)]), 20, .04, 5, false), gl)
  }
  for (let i = 0; i < 11; i++) { const a = -PI * .15 + (i / 10) * PI * 1.3; put(head, cone(.17, 1.2, 4), i % 2 ? under : horn, Math.cos(a) * .72, Math.sin(a) * .64, -.66, -1.25, 0, a - PI / 2) }
  const jaw = new THREE.Group(); jaw.position.set(0, -.24, .15); head.add(jaw)
  put(jaw, box(.66, .18, 1.55), skin, 0, -.1, .8)
  put(jaw, box(.48, .06, 1.35), glow(0xff6a1a, 1.8), 0, .02, .78)
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) put(jaw, cone(.05, i ? .2 : .36, 4), horn, s * .28, .1, 1.45 - i * .26)
  put(jaw, cone(.17, .75, 4), horn, 0, -.34, 1, PI * .86)
  const memb = std(belly, { metalness: .2, roughness: .6, emissive: col, emissiveIntensity: .45, side: THREE.DoubleSide, transparent: true, opacity: .93, flatShading: true })
  const wings: any[] = []
  for (const s of [-1, 1]) {
    const w: any = new THREE.Group(); w.position.set(s * .45, .3, 0); w.userData.s = s; segs[4].add(w)
    const P = [[0, 0, .1], [1.8, .8, .4], [3.3, .6, .6], [5.9, .2, -.3], [4.9, -.05, -1.95], [3.25, -.15, -2.7], [1.5, -.1, -2.2], [0, 0, -1.4]].map(([x, y, z]) => new V(s * x, y, z))
    const mid = (a: number, b: number) => P[a].clone().lerp(P[b], .5).lerp(P[2], .24)
    const vs = [...P, mid(3, 4), mid(4, 5), mid(5, 6)]
    const tri = [2, 3, 8, 2, 8, 4, 2, 4, 9, 2, 9, 5, 2, 5, 10, 2, 10, 6, 1, 2, 6, 1, 6, 7, 0, 1, 7]
    const geo: any = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(tri.flatMap(i => [vs[i].x, vs[i].y, vs[i].z])), 3)); geo.computeVertexNormals()
    put(w, geo, memb)
    for (const [a, b, r] of [[0, 1, .2], [1, 2, .16], [2, 3, .1], [2, 4, .09], [2, 5, .08], [2, 6, .06]]) bone(w, P[a], P[b], r, skin)
    put(w, cone(.1, .55, 5), horn, s * 3.35, .85, .75, .7)
    wings.push(w)
  }
  g.userData = { segs, head, jaw, wings }; return g
}
export function dragonAnim(d: any, t: number) { for (const w of d.userData.wings) w.rotation.z = w.userData.s * (Math.sin(t * 5.2) * .55 + .18) }
// kepala di posisi u (0..1) pada jalur, ruas badan mengekor di belakangnya
export function dragonPose(d: any, curve: any, u: number, len: number, spacing = .56) {
  const du = spacing / len, end = curve.getPointAt(1), tan = curve.getTangentAt(1)
  const at = (s: number) => s <= 1 ? curve.getPointAt(Math.max(0, s)) : end.clone().addScaledVector(tan, (s - 1) * len)
  const place = (o: any, s: number) => { o.visible = s >= 0; if (s < 0) return; o.position.copy(at(s)); o.lookAt(at(s + .008)) }
  place(d.userData.head, u)
  // jarak antar ruas mengecil sesuai ukuran ruas, supaya ekor tidak putus-putus
  const n = d.userData.segs.length; let off = du * 1.5
  d.userData.segs.forEach((o: any, i: number) => { place(o, u - off); off += du * (1 - (i / n) * .7) })
}

// ---------- malaikat bersayap enam ----------
export function seraph(col: number): any {
  const g: any = new THREE.Group()
  const robe = rim(std(0xf1ecff, { metalness: .25, roughness: .45, emissive: col, emissiveIntensity: .14, side: THREE.DoubleSide }), col, 1.2)
  const gold = std(0xf0bc4a, { metalness: 1, roughness: .22, emissive: 0x4a2c00, emissiveIntensity: .8 }), gl = glow(col, 2.8)
  const skin = std(0xffdcc0, { metalness: 0, roughness: .7, emissive: 0x6a4030, emissiveIntensity: .35 })
  const fm = rim(std(0xffffff, { metalness: .1, roughness: .55, emissive: col, emissiveIntensity: .2, side: THREE.DoubleSide }), col, .8)
  put(g, lathe([[1.3, 0], [1.08, .35], [.68, 1.5], [.5, 2.35], [.42, 2.75], [0, 2.82]], 24), robe)
  for (const [y, r] of [[.06, 1.27], [1.5, .7], [2.72, .46]]) put(g, tor(r, .065), gold, 0, y, 0, PI / 2)
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; put(g, box(.09, 2.4, .06), gold, Math.cos(a) * .8, 1.3, Math.sin(a) * .8, -Math.sin(a) * .3, 0, Math.cos(a) * .3) }
  put(g, lathe([[0, 0], [.44, 0], [.64, .55], [.6, .95], [.22, 1.2], [0, 1.22]]), gold, 0, 2.75, 0, 0, 0, 0, 1, 1, .72)
  put(g, oct(.2), gl, 0, 3.55, .48, 0, 0, 0, 1, 1.7, .6)
  for (const s of [-1, 1]) { put(g, dome(.38, .55), robe, s * .66, 3.72, 0, 0, 0, -s * .5, 1.15, .85, 1); put(g, tor(.37, .045, 20), gold, s * .7, 3.66, 0, PI / 2, -s * .5, 0, 1.15, 1, 1) }
  put(g, sph(.34), skin, 0, 4.32, .04)
  put(g, dome(.42, .62), gold, 0, 4.38, -.04, -.5)
  put(g, lathe([[.42, -.75], [.36, -.2], [.3, .1], [0, .18]], 14), gold, 0, 4.25, -.2, .2, 0, 0, 1, 1, .6)
  for (const s of [-1, 1]) put(g, sph(.055, 8, 6), gl, s * .12, 4.35, .36)
  const halo = new THREE.Group(); halo.position.set(0, 5.08, -.12); g.add(halo)
  put(halo, tor(.62, .075, 48), gl, 0, 0, 0, PI / 2); put(halo, tor(.94, .035, 48), gold, 0, 0, 0, PI / 2)
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = new V(Math.cos(a), 0, Math.sin(a)); aim(put(halo, cone(.07, i % 2 ? .3 : .6, 4), gl, d.x * 1.18, 0, d.z * 1.18), d) }
  const limb = (s: number) => { const a = new THREE.Group(); a.position.set(s * .66, 3.62, 0); g.add(a)
    put(a, cyl(.17, .13, .8, 8), robe, 0, -.4); put(a, cyl(.14, .2, .72, 8), gold, 0, -1.1); put(a, sph(.14, 10, 8), skin, 0, -1.54); return a }
  const armR = limb(1), armL = limb(-1); armR.rotation.z = 2.5; armL.rotation.z = -.75
  const fg = featherGeo(1, .3), wings: any[] = []
  for (let pair = 0; pair < 3; pair++) for (const s of [-1, 1]) {
    const w: any = new THREE.Group(); w.position.set(s * .3, 3.75 - pair * .35, -.45 - pair * .04); g.add(w); w.userData = { s, pair }
    const span = [3.9, 3.3, 2.3][pair], lift = [2.6, .7, -1.1][pair], pts: any[] = []
    for (let row = 0; row < 2; row++) {
      const n = row ? 9 : 13
      for (let i = 0; i < n; i++) {
        const a = i / (n - 1), x = s * a * span * (row ? .86 : 1), y = lift * (Math.sin(a * PI * .7) * .55 + a * .45)
        const L = (row ? .62 : 1) * (1.05 + a * 1.25) * (pair === 0 ? 1.12 : .94)
        put(w, fg, row ? robe : fm, x, y, row * .05 + i * .004, 0, 0, PI + s * (a * 1.35 + .04), .8 + a * .35, L, 1)
        if (!row) pts.push(new V(x, y + .03, .03))
      }
    }
    put(w, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .075, 6, false), gold)
    wings.push(w)
  }
  g.userData = { wings, halo, armR, armL }; return g
}
export function seraphAnim(a: any, t: number, fold: number) {
  for (const w of a.userData.wings) { const { s, pair } = w.userData; w.rotation.y = s * fold * 1.4; w.rotation.z = s * (Math.sin(t * 2.6 + pair * .7) * .12 * (1 - fold) - fold * (.5 - pair * .3)) }
  a.userData.halo.rotation.y = t * .9
}

// ---------- golem benteng ----------
export function golem(col: number, cracks: any): any {
  const g: any = new THREE.Group(); g.rotation.order = 'YXZ'
  const mk = (c: number) => rim(std(c, { metalness: .08, roughness: .9, flatShading: true, emissive: col, emissiveIntensity: cracks ? 1.6 : .05, emissiveMap: cracks || null }), col, .7)
  const stone = mk(0x8a8078), stone2 = mk(0x625a55), gl = glow(col, 3.2), parts: any[] = []
  const P = (p: any, geo: any, mat: any, x: number, y: number, z: number, sx = 1, sy = sx, sz = sx) => { const m = put(p, geo, mat, x, y, z, 0, 0, 0, sx, sy, sz); parts.push(m); return m }
  P(g, rockGeo(1.7, 1, .14, 1), stone, 0, 4.1, 0, 1.18, 1, .85)
  P(g, rockGeo(1.05, 1, .2, 2), stone2, 0, 2.45, 0, 1.15, .8, .95)
  const core = put(g, new THREE.IcosahedronGeometry(.46, 1), gl, 0, 4.25, 1.45)
  P(g, tor(.66, .15, 9), stone2, 0, 4.25, 1.42)
  const head = new THREE.Group(); head.position.set(0, 6.05, .25); g.add(head); parts.push(head)
  put(head, cyl(.78, .92, 1.05, 8), stone); put(head, cyl(.98, .98, .22, 8), stone2, 0, .62)
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; put(head, box(.32, .38, .24), stone, Math.cos(a) * .82, .9, Math.sin(a) * .82, 0, PI / 2 - a, 0) }
  put(head, box(.96, .15, .2), gl, 0, .04, .82); put(head, box(.14, .5, .2), stone2, 0, .02, .88)
  put(head, rockGeo(.56, 0, .2, 3), stone2, 0, -.62, .48, 0, 0, 0, 1.15, .75, 1)
  for (const s of [-1, 1]) {
    P(g, rockGeo(1.02, 1, .2, 4 + s), stone, s * 2.05, 5.05, 0)
    const tw = new THREE.Group(); tw.position.set(s * 2.25, 6.15, -.15); tw.rotation.z = -s * .2; g.add(tw); parts.push(tw)
    put(tw, cyl(.46, .56, 1.05, 8), stone2); put(tw, cyl(.62, .62, .2, 8), stone, 0, .58)
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; put(tw, box(.24, .28, .18), stone, Math.cos(a) * .5, .8, Math.sin(a) * .5, 0, PI / 2 - a, 0) }
    put(tw, box(.14, .34, .06), gl, 0, .08, .52)
  }
  const arms: any[] = []
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * 2.15, 4.85, 0); g.add(a); arms.push(a)
    P(a, rockGeo(.64, 0, .22, 6), stone2, s * .25, -.9, 0)
    P(a, rockGeo(.82, 1, .2, 7), stone, s * .42, -2.05, .05)
    P(a, tor(.66, .11, 10), gl, s * .45, -2.72, .06).rotation.x = PI / 2
    P(a, rockGeo(1.08, 1, .13, 8), stone, s * .5, -3.45, .1, 1, .9, 1.1)
    for (let k = -1; k <= 1; k++) P(a, rockGeo(.32, 0, .18, 9 + k), stone2, s * .5 + k * .46, -3.72, .98)
  }
  for (const s of [-1, 1]) {
    P(g, rockGeo(.76, 0, .18, 11), stone2, s * .85, 1.55, 0)
    P(g, rockGeo(.92, 1, .16, 12), stone, s * .98, .68, .05, 1, .95, 1)
    P(g, rockGeo(.6, 0, .2, 13), stone2, s * 1.02, .22, .62, 1.1, .6, 1.2)
  }
  for (let i = 0; i < 7; i++) { const x = (i - 3) * .42; aim(P(g, cone(.24, 1.5 - Math.abs(i - 3) * .2, 5), gl, x, 5.2 - Math.abs(i - 3) * .18, -1.35), new V(x * .35, .7, -.7)) }
  g.userData = { parts, arms, head, core }; return g
}

export function meteor(col: number, cracks: any): any {
  const g = new THREE.Group()
  const m = rim(std(0x4a342c, { roughness: .9, metalness: .1, flatShading: true, emissive: col, emissiveIntensity: cracks ? 2.6 : .25, emissiveMap: cracks || null }), 0xffd080, 2)
  put(g, rockGeo(2.1, 2, .16, 5), m)
  for (let i = 0; i < 9; i++) { const a = i * 2.4; put(g, rockGeo(.22 + (i % 3) * .14, 0, .3, i), m, Math.cos(a) * 3.1, Math.sin(i * 1.7) * 1.8, Math.sin(a) * 3.1) }
  return g
}

// ---------- phoenix ----------
export function phoenix(col: number, col2 = 0xffe06a): any {
  const g: any = new THREE.Group()
  const body = rim(std(0xff6a1a, { metalness: .3, roughness: .42, emissive: 0xc83000, emissiveIntensity: .9 }), col2, 1.5)
  const gold = std(col2, { metalness: .6, roughness: .3, emissive: col2, emissiveIntensity: 1.1, side: THREE.DoubleSide })
  const deep = std(col, { metalness: .2, roughness: .5, emissive: col, emissiveIntensity: .8, side: THREE.DoubleSide })
  const flame = std(0xff9a2a, { metalness: .2, roughness: .5, emissive: 0xff5a08, emissiveIntensity: 1.1, side: THREE.DoubleSide })
  put(g, lathe([[0, -1.15], [.34, -.9], [.6, -.25], [.58, .25], [.34, .78], [0, 1]], 16), body, 0, 0, 0, PI / 2)
  for (let i = 0; i < 4; i++) put(g, sph(.33 - i * .038, 12, 10), body, 0, .2 + i * .21, .82 + i * .19)
  const head = new THREE.Group(); head.position.set(0, 1.08, 1.64); g.add(head)
  put(head, sph(.31, 14, 10), body, 0, 0, 0, 0, 0, 0, .95, .9, 1.1)
  put(head, cone(.14, .62, 6), gold, 0, -.04, .52, PI / 2 + .2)
  for (const s of [-1, 1]) put(head, sph(.065, 8, 6), glow(0xffffff, 3), s * .23, .08, .22)
  const fg = featherGeo(1, .3)
  for (let i = 0; i < 5; i++) put(head, fg, i % 2 ? gold : flame, 0, .16, -.08, -.75 - i * .24, 0, (i - 2) * .16, .7, 1.45 - Math.abs(i - 2) * .12, 1)
  const flat = (p: any, mat: any, x: number, y: number, z: number, len: number, yaw: number, w = 1) => { const f = put(p, fg, mat, x, y, z); f.rotation.order = 'YXZ'; f.rotation.set(-PI / 2, yaw, 0); f.scale.set(w, len, 1); return f }
  const wings: any[] = []
  for (const s of [-1, 1]) {
    const inner = new THREE.Group(); inner.position.set(s * .4, .18, .25); g.add(inner)
    const outer = new THREE.Group(); outer.position.set(s * 2.05, 0, .12); inner.add(outer)
    bone(inner, new V(0, 0, 0), new V(s * 2.05, 0, .12), .17, body); bone(outer, new V(0, 0, 0), new V(s * 1.9, 0, -.2), .11, body)
    for (let i = 0; i < 8; i++) { flat(inner, i % 2 ? flame : deep, s * (.15 + i * .27), -.02 - (i % 2) * .02, .02, 1.6 + i * .09, -s * i * .05, 1.25); flat(inner, gold, s * (.15 + i * .27), .05, .12, .8, -s * i * .05, 1.1) }
    for (let i = 0; i < 10; i++) { flat(outer, i < 5 ? flame : deep, s * i * .2, -.02 - (i % 2) * .02, -i * .02, 1.8 + i * .15, -s * (.22 + i * .11), 1.05); if (i < 7) flat(outer, gold, s * i * .2, .05, .08 - i * .025, .75, -s * (.2 + i * .1)) }
    wings.push({ inner, outer, s })
  }
  const tail: any[] = []
  for (let k = -2; k <= 2; k++) for (let i = 0; i < 7; i++) { const f = flat(g, i < 2 ? gold : i < 5 ? flame : deep, 0, 0, 0, 1.05 + i * .04, 0, .85 - i * .04); f.userData = { k, i }; tail.push(f) }
  g.userData = { wings, tail, head }; phoenixAnim(g, 0); return g
}
export function phoenixAnim(p: any, t: number, sweep = 0) {
  for (const w of p.userData.wings) {
    w.inner.rotation.z = w.s * (Math.sin(t * 6.5) * .5 * (1 - sweep) + .16); w.outer.rotation.z = w.s * Math.sin(t * 6.5 - 1) * .45 * (1 - sweep)
    w.inner.rotation.y = w.s * sweep * .75; w.outer.rotation.y = w.s * sweep * .55
  }
  for (const f of p.userData.tail) { const { k, i } = f.userData; f.position.set(k * (.16 + i * .12), Math.sin(t * 5 - i * .7 + k) * .07 * i - i * .05, -.85 - i * .56); f.rotation.y = -k * (.09 + i * .02) + Math.sin(t * 4 - i * .6 + k * 2) * .14 }
}

// ---------- teratai kristal ----------
export function lotus(col: number): any {
  const g: any = new THREE.Group(), tip = glow(col, 2.6), rings: any[] = [], spikes: any[] = []
  const crystal = (o: number, e: number) => rim(std(col, { metalness: .6, roughness: .1, emissive: col, emissiveIntensity: e, transparent: true, opacity: o, side: THREE.DoubleSide, flatShading: true }), 0xffffff, 1.2)
  ;([[7, .55, 2.1, .62, .42, .42], [10, .95, 2.6, .66, .86, .28], [13, 1.35, 3, .68, 1.3, .18]] as number[][]).forEach(([n, r, len, w, open, e], k) => {
    const geo = petalGeo(len, w), mat = crystal(.94 - k * .08, e), hinges: any[] = []
    for (let i = 0; i < n; i++) {
      const yaw = new THREE.Group(); yaw.rotation.y = i / n * TAU + k * .23; g.add(yaw)
      const h = new THREE.Group(); h.position.set(0, .08 + k * .02, r); yaw.add(h)
      put(h, geo, mat); put(h, box(.05, len * .75, .2), tip, 0, len * .42, .02); put(h, oct(.11), tip, 0, len + .05, .03)
      hinges.push(h)
    }
    rings.push({ hinges, open })
  })
  const ice = crystal(.9, .6)
  for (let i = 0; i < 9; i++) { const a = i / 8 * TAU, r = i ? .78 : 0, h = i ? 1 + (i % 3) * .4 : 1.6; const m = put(g, cone(.2, h, 6), ice, Math.cos(a) * r, h / 2, Math.sin(a) * r); if (i) aim(m, new V(Math.cos(a) * .35, 1, Math.sin(a) * .35)); spikes.push(m) }
  g.userData = { rings, spikes }; return g
}
// k = 0 kuncup, 1 mekar penuh; negatif = menutup rapat
export function lotusOpen(l: any, k: number, ring = -1) { l.userData.rings.forEach((r: any, i: number) => { if (ring >= 0 && i !== ring) return; const th = k >= 0 ? -.22 + (r.open + .22) * k : -.22 + k * .3; for (const h of r.hinges) h.rotation.x = th }) }
