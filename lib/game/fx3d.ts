import * as THREE from 'three'
import { std, glow, rockGeo, put } from './models3d'
import { tex, decal } from './vfx'
// Efek 3D: bola api, gelombang kejut, serpihan, kawah, duri, gerbang pemanggil.
// "st" = panggung apa saja yang punya { scene, tw, upd }.
const V = THREE.Vector3, PI = Math.PI, TAU = PI * 2, Add = THREE.AdditiveBlending
const rnd = (k = 1) => (Math.random() - .5) * k
export const easeOut = (k: number) => 1 - Math.pow(1 - k, 3)

export function live(st: any, fn: (t: number, dt: number) => void) {
  let t = 0; const u = (dt: number) => { t += dt; fn(t, dt) }; st.upd.push(u)
  return () => { const i = st.upd.indexOf(u); if (i >= 0) st.upd.splice(i, 1) }
}
export function destroy(st: any, o: any) {
  st.scene.remove(o); o.traverse((x: any) => { if (!x.isSprite) x.geometry?.dispose?.(); const m = x.material; if (m) (Array.isArray(m) ? m : [m]).forEach((v: any) => v.dispose?.()) })
}

// ---------- bola api 3D (noise di shader, larut saat memudar) ----------
const FB_GEO = new THREE.IcosahedronGeometry(1, 4)
const FB_VS = `uniform float t; varying float n; varying vec3 vN; varying vec3 vV;
float h(vec3 p){ return sin(p.x*3.1+t*6.)*sin(p.y*3.7-t*5.)*sin(p.z*2.9+t*7.); }
void main(){ n = h(normal*1.5)*.6 + h(normal*3.4+1.7)*.4; vec3 p = position*(1.+n*.42); vec4 mv = modelViewMatrix*vec4(p,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`
const FB_FS = `uniform float k; uniform vec3 c; varying float n; varying vec3 vN; varying vec3 vV;
void main(){ if (n + 1.0 < k*1.6) discard; float heat = clamp(.92 + n*1.1 - k*1.45, 0., 1.);
vec3 col = mix(vec3(.14,.05,.04), c, smoothstep(.04,.42,heat)); col = mix(col, vec3(1.,.94,.76)*2.2, smoothstep(.6,.98,heat));
float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(col*1.15, (1. - smoothstep(.6,1.,k)) * (.3 + .65*f)); }`
export function fireShell(col: number, r: number, k = .08, additive = true): any {
  const u = { t: { value: 0 }, k: { value: k }, c: { value: new THREE.Color(col) } }
  const m: any = new THREE.Mesh(FB_GEO, new THREE.ShaderMaterial({ uniforms: u, vertexShader: FB_VS, fragmentShader: FB_FS, transparent: true, depthWrite: false, ...(additive ? { blending: Add } : {}) }))
  m.scale.setScalar(r); m.userData.u = u; return m
}
export function fireball(st: any, p: any, col: number, r: number, d = 1) {
  const m = fireShell(col, .01, 0, false), u = m.userData.u; m.position.copy(p); st.scene.add(m)
  return st.tw(d, (k: number) => { u.t.value = k * d; u.k.value = k; m.scale.setScalar(Math.max(.01, r * (.22 + .78 * easeOut(k)))) }).then(() => { st.scene.remove(m); m.material.dispose() })
}

// ---------- gelombang kejut: cincin torus + kubah tekanan ----------
const RING_GEO = new THREE.TorusGeometry(1, .06, 8, 64), DOME_GEO = new THREE.SphereGeometry(1, 36, 12, 0, TAU, 0, PI / 2)
const DOME_VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }'
const DOME_FS = 'uniform float o; uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = 1. - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(c*(1.+f), pow(f, 2.4)*o); }'
export function shockwave(st: any, p: any, col: number, r: number, d = .8, withDome = false) {
  const mat: any = new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: Add, depthWrite: false })
  const a: any = new THREE.Mesh(RING_GEO, mat); a.rotation.x = PI / 2; a.position.set(p.x, .25, p.z); a.scale.setScalar(.2); st.scene.add(a)
  let dome: any = null
  if (withDome) { dome = new THREE.Mesh(DOME_GEO, new THREE.ShaderMaterial({ uniforms: { o: { value: 1 }, c: { value: new THREE.Color(col) } }, vertexShader: DOME_VS, fragmentShader: DOME_FS, transparent: true, blending: Add, depthWrite: false, side: THREE.DoubleSide })); dome.position.set(p.x, 0, p.z); dome.scale.setScalar(.2); st.scene.add(dome) }
  return st.tw(d, (k: number) => {
    const e = easeOut(k); a.scale.set(.2 + r * e, .2 + r * e, 1 + (1 - k) * 3); mat.opacity = 1 - k
    if (dome) { dome.scale.setScalar(.2 + r * .6 * e); dome.material.uniforms.o.value = (1 - k) * .85 }
  }).then(() => { st.scene.remove(a); mat.dispose(); if (dome) { st.scene.remove(dome); dome.material.dispose() } })
}

// ---------- serpihan 3D dengan gravitasi & pantulan (1 draw call) ----------
export function shards(st: any, p: any, col: number, n = 30, spd = 7, size = .2, life = 1.8, mat?: any, shape?: any) {
  const m = mat || std(col, { metalness: .5, roughness: .3, emissive: col, emissiveIntensity: .55, flatShading: true })
  const geo = shape || new THREE.TetrahedronGeometry(1, 0), im: any = new THREE.InstancedMesh(geo, m, n); im.frustumCulled = false; im.castShadow = true
  const o = new THREE.Object3D(), ps = Array.from({ length: n }, () => {
    const a = Math.random() * TAU, h = spd * (.2 + Math.random() * .65)
    return { p: p.clone(), v: new V(Math.cos(a) * h, spd * (.35 + Math.random() * .9), Math.sin(a) * h), r: new V(rnd(14), rnd(14), rnd(14)), s: size * (.45 + Math.random()) }
  })
  let t = 0
  const step = (dt: number) => {
    t += dt; const fade = t > life * .6 ? Math.max(0, 1 - (t - life * .6) / (life * .4)) : 1
    ps.forEach((q, i) => {
      q.v.y -= 16 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < .06) { q.p.y = .06; q.v.y *= -.38; q.v.x *= .72; q.v.z *= .72; q.r.multiplyScalar(.8) }
      o.position.copy(q.p); o.rotation.set(q.r.x * t, q.r.y * t, q.r.z * t); o.scale.setScalar(Math.max(.001, q.s * fade)); o.updateMatrix(); im.setMatrixAt(i, o.matrix)
    })
    im.instanceMatrix.needsUpdate = true
    if (t >= life) { st.scene.remove(im); geo.dispose(); m.dispose(); im.dispose?.(); const j = st.upd.indexOf(step); if (j >= 0) st.upd.splice(j, 1) }
  }
  st.scene.add(im); st.upd.push(step); step(0)
}

// ---------- kawah: lempeng batu mencuat dari tanah ----------
export function crater(st: any, p: any, col: number, r = 2.2, hold = 1.6) {
  const mat = std(0x6a5648, { metalness: .05, roughness: .95, flatShading: true, emissive: col, emissiveIntensity: .2 }), g: any = new THREE.Group(), n = 15
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rnd(.25), rr = r * (.85 + Math.random() * .3)
    const m = put(g, rockGeo(1, 0, .28, i), mat, p.x + Math.cos(a) * rr, -1.4, p.z + Math.sin(a) * rr, 0, 0, 0, .22 + Math.random() * .16, .55 + Math.random() * .6, .28)
    m.quaternion.setFromAxisAngle(new V(-Math.sin(a), 0, Math.cos(a)), -(.45 + Math.random() * .4)); m.userData.h = .12 + Math.random() * .25
  }
  st.scene.add(g)
  st.tw(.2, (k: number) => g.children.forEach((m: any) => m.position.y = -1.4 + (1.4 + m.userData.h) * easeOut(k)))
    .then(() => st.tw(hold, () => { })).then(() => st.tw(.55, (k: number) => g.children.forEach((m: any) => m.position.y = m.userData.h - 1.6 * k * k))).then(() => destroy(st, g))
}

// ---------- duri / kristal mencuat berurutan ----------
export function spikes(st: any, pts: any[], mat: any, h = 1.6, r = .24, gap = .04, hold = 1.1) {
  const g: any = new THREE.Group(); st.scene.add(g)
  pts.forEach((p, i) => {
    const hh = h * (.65 + Math.random() * .7), m = put(g, new THREE.ConeGeometry(r * (.8 + Math.random() * .5), hh, 5), mat, p.x, -hh, p.z, rnd(.4), Math.random() * 3, rnd(.4))
    m.userData = { hh, d: i * gap }
  })
  const total = pts.length * gap + .16
  st.tw(total, (k: number) => g.children.forEach((m: any) => { const q = Math.max(0, Math.min(1, (k * total - m.userData.d) / .16)); m.position.y = -m.userData.hh * .6 + m.userData.hh * 1.05 * easeOut(q) }))
    .then(() => st.tw(hold, () => { })).then(() => st.tw(.45, (k: number) => g.children.forEach((m: any) => m.position.y = m.userData.hh * .45 - (m.userData.hh + .4) * k * k))).then(() => destroy(st, g))
}

// ---------- gerbang pemanggil ----------
export function portal(st: any, p: any, col: number, r: number, normal: any) {
  const g: any = new THREE.Group(), a = new THREE.Group(), b = new THREE.Group()
  const metal = std(0xd9a441, { metalness: 1, roughness: .25, emissive: col, emissiveIntensity: .35, flatShading: true }), gl = glow(col, 2.8)
  put(a, new THREE.TorusGeometry(r, r * .085, 8, 48), metal)
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; put(a, new THREE.ConeGeometry(r * .075, r * .32, 4), i % 3 ? metal : gl, Math.cos(t) * r * 1.18, Math.sin(t) * r * 1.18, 0, 0, 0, t - PI / 2) }
  put(b, new THREE.TorusGeometry(r * .78, r * .028, 6, 48), gl)
  for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; put(b, new THREE.OctahedronGeometry(r * .09), gl, Math.cos(t) * r * .78, Math.sin(t) * r * .78, 0) }
  const disc: any = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: tex('k_twirl_02'), color: col, transparent: true, blending: Add, depthWrite: false, side: THREE.DoubleSide }))
  g.add(disc, a, b); g.position.copy(p); g.quaternion.setFromUnitVectors(new V(0, 0, 1), normal.clone().normalize()); g.scale.setScalar(.01); st.scene.add(g)
  st.tw(.4, (k: number) => g.scale.setScalar(Math.max(.01, 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2))))
  const stop = live(st, (_t, dt) => { a.rotation.z += dt * 1.1; b.rotation.z -= dt * 2.3; disc.rotation.z += dt * 4 })
  let closed = false
  return { g, close: (d = .4) => { if (closed) return; closed = true; st.tw(d, (k: number) => g.scale.setScalar(Math.max(.01, 1 - k))).then(() => { stop(); destroy(st, g) }) } }
}

// ---------- butiran cahaya naik berputar ----------
export function motes(st: any, c: any, col: number, n = 60, radius = 1.6, rise = 2.4, life = 1.4, size = .22) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3)
  const ps = Array.from({ length: n }, () => ({ a: Math.random() * TAU, r: radius * Math.sqrt(Math.random()), y: Math.random() * radius * .6, v: rise * (.4 + Math.random()) }))
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const m = new THREE.PointsMaterial({ color: col, size, map: tex('k_circle_05'), transparent: true, blending: Add, depthWrite: false }), o = new THREE.Points(geo, m)
  o.frustumCulled = false; st.scene.add(o)
  let t = 0
  const step = (dt: number) => {
    t += dt; ps.forEach((q, i) => { q.a += dt * 1.5; q.y += q.v * dt; pos[i * 3] = c.x + Math.cos(q.a) * q.r; pos[i * 3 + 1] = c.y + q.y; pos[i * 3 + 2] = c.z + Math.sin(q.a) * q.r })
    geo.attributes.position.needsUpdate = true; m.opacity = t > life * .6 ? Math.max(0, 1 - (t - life * .6) / (life * .4)) : 1
    if (t >= life) { st.scene.remove(o); geo.dispose(); m.dispose(); const j = st.upd.indexOf(step); if (j >= 0) st.upd.splice(j, 1) }
  }
  st.upd.push(step); step(0)
}

// model memudar sambil berubah jadi butiran cahaya, lalu dibuang
export function dissolve(st: any, o: any, col: number, d = .8) {
  const base = new Map<any, number>()
  o.traverse((x: any) => { if (x.material) base.set(x.material, x.material.opacity); if (x.isMesh) x.castShadow = false })
  const box = new THREE.Box3().setFromObject(o), c = box.getCenter(new V()), s = box.getSize(new V())
  motes(st, new V(c.x, Math.max(0, box.min.y), c.z), col, 110, Math.min(4, Math.max(s.x, s.z) * .35), Math.min(6, s.y * .7), d + .5, .24)
  base.forEach((_v, m) => { m.transparent = true })
  const y = o.position.y
  return st.tw(d, (k: number) => { base.forEach((v, m) => m.opacity = v * (1 - k)); o.position.y = y + k * .6 }).then(() => destroy(st, o))
}

// retakan tanah menyala
let CRACK: any = null
const crackMap = () => {
  if (CRACK) return CRACK
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!; x.strokeStyle = '#fff'; x.lineCap = 'round'
  for (let i = 0; i < 12; i++) { let px = 128, py = 128, a = i / 12 * 6.283; for (let j = 0; j < 6; j++) { x.lineWidth = Math.max(1, 7 - j * 1.1); x.beginPath(); x.moveTo(px, py); a += rnd(.9); px += Math.cos(a) * 19; py += Math.sin(a) * 19; x.lineTo(px, py); x.stroke() } }
  return (CRACK = new THREE.CanvasTexture(c))
}
export function cracks(st: any, p: any, col: number, r: number, d = 2.6) {
  const m: any = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: crackMap(), color: col, transparent: true, blending: Add, depthWrite: false }))
  m.rotation.set(-PI / 2, 0, Math.random() * TAU); m.position.set(p.x, .1, p.z); m.scale.setScalar(r); st.scene.add(m)
  decal(st, 'k_scorch_01', p, col, r * .3, r * .7, d)
  st.tw(d, (k: number) => m.material.opacity = 1 - k * k * k).then(() => { st.scene.remove(m); m.geometry.dispose(); m.material.dispose() })
}
