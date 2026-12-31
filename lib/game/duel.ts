import * as THREE from 'three'
import { toon } from './pieces'
import { makePiece } from './skins'
import { BGS } from './backgrounds'
import { tex, sprite, flip, decal } from './vfx'
import { sfx, music } from './sfx'
import { OPT } from './opts'
import { KIT, SPELLS, DIFF, Sk } from './kits'
import { std, glow, put, rockGeo } from './models3d'
import { fireball, shockwave, shards, spikes, motes, destroy } from './fx3d'
const V = THREE.Vector3, PI = Math.PI, Z = new THREE.Vector3(0, 0, 1), rnd = (a: number) => (Math.random() - .5) * a, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
export const inp = { mx: 0, mz: 0, fire: false, cast: -1, lx: 0, ly: 0, jump: false, run: false }
export const ctl = { paused: false, quit: false }
export type Hud = { hp: number; ehp: number; hpv: number; ehpv: number; msg: string; big: string; hit: boolean; hurt: boolean; cd: number[]; dir?: number; paused?: boolean }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
// model senjata: dipakai di tangan pemain dan di badan lawan
function weapon(t: string, col: number) {
  const g = new THREE.Group(), add = (gm: any, c: number, y = 0, z = 0) => { const m = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: c })); m.position.set(0, y, z); g.add(m); return m }
  const rod = (h: number, c: number, y = 0, r = .03) => add(new THREE.CylinderGeometry(r, r, h, 10), c, y)
  if (t === 'p') { add(new THREE.BoxGeometry(.07, .7, .02), 0xdfe8f2, .48); add(new THREE.ConeGeometry(.05, .14, 4), 0xdfe8f2, .9); add(new THREE.BoxGeometry(.26, .05, .07), 0xd9a63a, .11); rod(.2, 0x5a3420) }
  if (t === 'n') { rod(1.2, 0x7a4a22, .3); add(new THREE.ConeGeometry(.08, .34, 6), 0xdfe8f2, 1.07); add(new THREE.TorusGeometry(.07, .02, 6, 16), col, .86).rotation.x = Math.PI / 2 }
  if (t === 'b') { rod(1, 0x3a2050, .2); add(new THREE.SphereGeometry(.1, 16, 12), col, .82); add(new THREE.TorusGeometry(.17, .016, 8, 32), 0xffd860, .82).rotation.y = .5 }
  if (t === 'r') { add(new THREE.CylinderGeometry(.13, .17, .7, 16), 0x4a4a55, .25); add(new THREE.TorusGeometry(.14, .035, 8, 24), col, .6).rotation.x = Math.PI / 2 }
  if (t === 'q') { add(new THREE.TorusGeometry(.42, .025, 8, 40, Math.PI), col, .3).rotation.z = -Math.PI / 2; rod(.84, 0xffffff, .3, .005); add(new THREE.OctahedronGeometry(.07), col, .3) }
  if (t === 'k') { rod(1, 0xd9a63a, .2, .04); add(new THREE.OctahedronGeometry(.13), col, .86); add(new THREE.TorusGeometry(.14, .03, 8, 24), 0xffd860, .72).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) add(new THREE.ConeGeometry(.03, .14, 5), 0xffd860, .98).position.set(Math.cos(i * 1.57) * .11, .98, Math.sin(i * 1.57) * .11) }
  return g
}
// proyektil 3D (menghadap +Z) sesuai jenis bidak
function projectile(t: string, col: number) {
  const g: any = new THREE.Group(), gl = glow(col, 2.6)
  if (t === 'r') { put(g, rockGeo(.27, 0, .22, 4), std(0x4a4048, { metalness: .6, roughness: .45, emissive: col, emissiveIntensity: .9, flatShading: true })); put(g, new THREE.TorusGeometry(.36, .04, 6, 20), gl) }
  else if (t === 'b') { put(g, new THREE.IcosahedronGeometry(.19, 1), gl); put(g, new THREE.TorusGeometry(.33, .025, 6, 24), gl, 0, 0, 0, 1.1); put(g, new THREE.TorusGeometry(.33, .025, 6, 24), gl, 0, 0, 0, -.7, .9) }
  else if (t === 'q' || t === 'n') { const L = t === 'q' ? 1 : 1.5; put(g, new THREE.CylinderGeometry(.04, .04, L, 6), std(0xe8dcc0, { emissive: col, emissiveIntensity: .4 }), 0, 0, 0, PI / 2); put(g, new THREE.ConeGeometry(.13, .42, 6), gl, 0, 0, L / 2 + .15, PI / 2); for (let i = 0; i < 3; i++) { const a = i * 2.094; put(g, new THREE.BoxGeometry(.015, .2, .3), gl, -Math.sin(a) * .1, Math.cos(a) * .1, -L / 2, 0, 0, a) } }
  else if (t === 'k') { put(g, new THREE.OctahedronGeometry(.23), gl); put(g, new THREE.OctahedronGeometry(.38), new THREE.MeshBasicMaterial({ color: col, wireframe: true })) }
  else put(g, new THREE.TorusGeometry(.6, .08, 6, 24, PI * .9), gl, 0, 0, -.5, PI / 2, 0, PI * .05) // gelombang tebasan pion
  return g
}
// net (opsional, multiplayer): { id, host, white, ses, foeSpell }
export async function runDuel(R: THREE.WebGLRenderer, pt: string, et: string, ui: (h: Hud) => void, sk = 0, bg = 0, rig: any = null, diff = 1, spell = 0, net: any = null): Promise<boolean> {
  const cv = R.domElement, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(75, 1, .1, 120), D = DIFF[diff], BD: any = BGS[bg]
  const white: boolean = !net || net.white, shadows = !!rig?.c?.shadow
  sc.background = new THREE.Color(BD.sky); sc.fog = new THREE.Fog(BD.sky, 26, 70)
  sc.add(new THREE.HemisphereLight(BD.hemi[0], BD.hemi[1], BD.hemi[2] * 1.2)); const sun = new THREE.DirectionalLight(BD.sun[0], BD.sun[1] * .8); sun.position.set(6, 14, 8); sc.add(sun)
  if (shadows) { sun.castShadow = true; sun.shadow.mapSize.set(rig.c.sm, rig.c.sm); Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006 }
  const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d')!; x.fillStyle = '#e5cfa6'; x.fillRect(0, 0, 2, 2); x.fillStyle = '#3a3a3d'; x.fillRect(0, 0, 1, 1); x.fillRect(1, 1, 1, 1)
  const tx = new THREE.CanvasTexture(c); tx.magFilter = THREE.NearestFilter; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(8, 8)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(32, 32), new THREE.MeshToonMaterial({ map: tx })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = shadows; sc.add(fl)
  for (const [px, pz, ry] of [[0, -16, 0], [0, 16, Math.PI], [-16, 0, Math.PI / 2], [16, 0, -Math.PI / 2]]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(32, 14), toon(BD.table)); w.position.set(px, 7, pz); w.rotation.y = ry; sc.add(w)
    const trim = new THREE.Mesh(new THREE.BoxGeometry(32, .25, .25), new THREE.MeshBasicMaterial({ color: BD.acc })); trim.position.set(px, 4, pz); trim.rotation.y = ry; sc.add(trim) }
  const cover: any[] = []; for (const [px, pz, t] of [[-6, 3, 'r'], [6, -3, 'r'], [-7, -5, 'n'], [7, 5, 'n'], [4.5, 1, 'b']] as any) { const m = makePiece(sk, t, px < 0); m.scale.setScalar(2.4); m.position.set(px, 0, pz); sc.add(m); cover.push({ x: px, z: pz, r: 1 }) }
  const T: any[] = [], st: any = { scene: sc, upd: [] as ((dt: number) => void)[], tw: (d: number, f: (k: number) => void) => new Promise<void>(r => T.push({ t: 0, d, f, r })) }
  const mk = (t: string, z: number) => ({ t, k: KIT[t], p: new V(0, 0, z), y: 0, hp: KIT[t].hp, max: KIT[t].hp, cd: .5, skc: [2, 3, 8, 4], sh: 0, rg: 0 })
  const me: any = mk(pt, white ? 11 : -11), en: any = mk(et, white ? -11 : 11)
  const body = makePiece(sk, et, net ? !net.white : false); body.scale.setScalar(2.2); body.position.copy(en.p); sc.add(body)
  const top = new THREE.Box3().setFromObject(body).max.y
  const ew = weapon(et, en.k.col); ew.scale.setScalar(.75); ew.position.set(.45, .45, .1); ew.rotation.x = .45; body.add(ew)
  const bar = (w: number, h: number, col: number, o: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, depthTest: false, transparent: true })); m.renderOrder = o; return m }
  const hb = new THREE.Group(), hbFg = bar(1.6, .12, 0xff5a4a, 999); hb.add(bar(1.7, .2, 0x111111, 998), hbFg); sc.add(hb)
  const arm = new THREE.Group(); arm.add(weapon(pt, me.k.col)); cam.add(arm); sc.add(cam)
  const place = () => { cam.aspect = cv.clientWidth / cv.clientHeight; cam.fov = (cam.aspect < 1 ? 88 : 75) + OPT.fov; cam.updateProjectionMatrix(); arm.position.set(.9 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * .55, -.48, -.9) }; place()
  const bullets: any[] = []; let live = false, tm = 0, sw = 0, esw = 0, hm = 0, hu = 0, yaw = white ? 0 : PI, pitch = 0; const keys: any = {}
  const eye = (a: any) => new V(a.p.x, 1.5 + (a.y || 0), a.p.z), chest = (a: any) => new V(a.p.x, 1.2 + (a.y || 0), a.p.z)
  let vy = 0, kick = 0, stepT = 0, bob = 0, dir2 = 0, itemT = 7, itemN = 0; const items: any[] = []
  // angka damage yang melayang
  const num = (v: number, p: any, col: string) => { const cc = document.createElement('canvas'); cc.width = 128; cc.height = 64; const g = cc.getContext('2d')!; g.font = '800 44px Nunito, sans-serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#2a140c'; g.strokeText('' + v, 64, 48); g.fillStyle = col; g.fillText('' + v, 64, 48)
    const t = new THREE.CanvasTexture(cc), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); s.position.copy(p).add(new V(rnd(.8), .6, rnd(.8))); s.scale.set(1.5, .75, 1); sc.add(s); const y = s.position.y
    st.tw(.8, (k: number) => { s.position.y = y + k * 1.2; s.material.opacity = 1 - k * k }).then(() => { sc.remove(s); t.dispose(); s.material.dispose() }) }
  const push = (a: any) => { a.p.x = clamp(a.p.x, -14.5, 14.5); a.p.z = clamp(a.p.z, -14.5, 14.5); for (const k of cover) { const dx = a.p.x - k.x, dz = a.p.z - k.z, d = Math.hypot(dx, dz), m = k.r + .5; if (d < m && d > 0) { a.p.x = k.x + dx / d * m; a.p.z = k.z + dz / d * m } } }
  const clear = (a: any, b: any) => cover.every(k => { const vx = b.p.x - a.p.x, vz = b.p.z - a.p.z, t = clamp(((k.x - a.p.x) * vx + (k.z - a.p.z) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(a.p.x + vx * t - k.x, a.p.z + vz * t - k.z) > k.r })
  const ringPts = (p: any, r: number, n: number) => Array.from({ length: n }, (_, i) => new V(p.x + Math.cos(i / n * 6.283) * r, 0, p.z + Math.sin(i / n * 6.283) * r))
  const flinch = () => { hu = .5; sfx('hurt'); if (OPT.vib) navigator.vibrate?.(60) }
  // Online: tiap komputer hanya menghitung serangannya sendiri, lalu damage dikirim ke lawan.
  const hurt = (a: any, o: any, d: number) => { if (!live || (net && a === me)) return
    const dealt = Math.round(d * (net ? 1 : o === en ? D.dmg : 1.1) * (o.rg > 0 ? 1.5 : 1) * (a.sh > 0 ? .3 : 1))
    if (net) net.ses.send({ t: 'dh', id: net.id, v: dealt }); else a.hp = Math.max(0, a.hp - dealt)
    if (o === me) { hm = .18; sfx('hit'); num(dealt, chest(a), '#ffe27a'); sprite(st, 'hit', chest(a), o.k.col, .6, 2.6, .25); flip(st, 'sparkfb', chest(a), o.k.col, 3, .45); shards(st, chest(a), o.k.col, 7, 4.5, .09, .8) } else flinch() }
  const boom = (p: any, col: number, r: number) => { sfx('boom'); const q = p.clone().setY(0)
    fireball(st, q.clone().setY(1), col, r * .58, .85); shockwave(st, q, col, r * 1.3, .7, r >= 5); shards(st, q.clone().setY(.4), col, Math.min(40, 8 + (r * 5 | 0)), 6.5, .16, 1.4)
    decal(st, 'ring', q, col, 1, r * 2.6, .8); decal(st, 'k_magic_02', q, col, 1, r * 2, 1.3, 3); decal(st, 'k_scorch_01', q, col, r, r * 1.3, 2); sprite(st, 'k_flare_01', q.clone().setY(1.2), col, 1, r * 2, .4); for (let i = 0; i < 4; i++) sprite(st, 'k_smoke_07', q.clone().add(new V(rnd(r), .4, rnd(r))), col, .8, 3, 1.2, rnd(6), 2) }
  const shot = (a: any, o: any, dir: any, dmg: number, sp: number, big = 1) => {
    const d = dir.clone().normalize(), m = projectile(a.t, a.k.col), p = eye(a).add(d.clone().multiplyScalar(.9))
    m.position.copy(p); m.quaternion.setFromUnitVectors(Z, d); m.scale.setScalar(.7 + big * .38)
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('k_light_01'), color: a.k.col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5 })); halo.scale.setScalar(1.15); m.add(halo)
    sc.add(m); bullets.push({ p, d, s: sp, dmg, big, a, o, m, life: 1.6, tr: 0 }) }
  const fan = (v: any, ang: number) => v.clone().applyAxisAngle(new V(0, 1, 0), ang)
  const basic = (a: any, o: any, dir: any, remote = false) => {
    if (!remote) { if (a.cd > 0 || !live) return; a.cd = a.k.cd * (a === en ? D.cdm : 1); if (net) net.ses.send({ t: 'da', id: net.id, k: 0, x: dir.x, y: dir.y, z: dir.z }) }
    if (a === me) { sw = .3; kick = a.k.sp ? (pt === 'r' ? .09 : .025) : .012 } else esw = .3
    const front = eye(a).add(dir.clone().multiplyScalar(2.2))
    if (!a.k.sp) { sfx('slash'); front.y = 1.2; sprite(st, a.t === 'n' ? 'k_slash_03' : 'slash', front, a.k.col, 1.6, 3.6, .22, rnd(6)); sprite(st, 'k_slash_01', front, 0xffffff, 1, 2.6, .18, rnd(6)); const to = o.p.clone().sub(a.p); if ((o.y || 0) < 1.2 && to.length() < a.k.rng && to.normalize().dot(dir.clone().setY(0).normalize()) > .45) hurt(o, a, a.k.d) }
    else { sfx(a.t === 'r' ? 'boom' : 'whoosh'); sprite(st, 'k_muzzle_01', front, a.k.col, .3, 1.3, .18, rnd(6)); shot(a, o, dir, a.k.d, a.k.sp) } }
  const cast = (a: any, o: any, i: number, dir: any, remote = false, tq?: number[]) => {
    const s: Sk = i < 3 ? a.k.sk[i] : SPELLS[net && a === en ? net.foeSpell : spell]
    if (!remote) { if (!live || a.skc[i] > 0) return; a.skc[i] = s.cd; if (net) net.ses.send({ t: 'da', id: net.id, k: 1, i, x: dir.x, y: dir.y, z: dir.z, q: [o.p.x, o.p.z] }) }
    const col = a.k.col, f = dir.clone().setY(0).normalize(), here = a.p.clone()
    decal(st, 'seal', here, col, .5, 3.5, .8, 4); if (a === me) sw = .3; else esw = .3
    if (s.t === 'dash' || s.t === 'blink' || s.t === 'leap') { sfx('whoosh'); flip(st, 'swirlfb', chest(a), col, 3, .5); shards(st, chest(a), col, 12, 4, .1, .8)
      if (!remote) { a.p.addScaledVector(f, s.t === 'dash' ? 6 : 9); push(a) }
      st.tw(remote ? .15 : 0, () => { }).then(() => { flip(st, 'swirlfb', chest(a), col, 3.5, .6); if (s.t === 'leap') boom(a.p, col, 3); if (s.d && a.p.distanceTo(o.p) < 4) hurt(o, a, s.d) }) }
    if (s.t === 'wave') { sfx('slash'); shot(a, o, dir, s.d, 26, 3.5) }
    if (s.t === 'bolt') { sfx('charge'); shot(a, o, dir, s.d, 34, 2.8) }
    if (s.t === 'volley') { sfx('whoosh'); for (let k = -2; k <= 2; k++) shot(a, o, fan(dir, k * .11), s.d, 45, 1.3) }
    if (s.t === 'nova') { sfx('charge'); flip(st, 'swirlfb', chest(a), col, 7, .7); st.tw(.55, () => { }).then(() => { boom(a.p, col, 6); spikes(st, ringPts(a.p, 3.6, 14), std(col, { emissive: col, emissiveIntensity: .8, metalness: .5, roughness: .2, flatShading: true }), 2.2, .34, .008, .55); if (a.p.distanceTo(o.p) < 7) hurt(o, a, s.d) }) }
    if (s.t === 'meteor') { sfx('charge'); const q = tq ? new V(tq[0], 0, tq[1]) : o.p.clone(); decal(st, 'k_magic_05', q, col, 1, 7, 1.1, 5)
      const rock: any = new THREE.Group(), crystal = a.t === 'q'; put(rock, crystal ? new THREE.OctahedronGeometry(1.1) : rockGeo(1, 1, .22, 2), std(crystal ? col : 0x5a4038, { emissive: col, emissiveIntensity: crystal ? 1.2 : .75, roughness: .55, flatShading: true }))
      const from = q.clone().add(new V(5, 16, -3)); rock.position.copy(from); sc.add(rock)
      st.tw(1, (k: number) => { rock.position.lerpVectors(from, q, k * k); rock.rotation.x += .18; rock.rotation.z += .12; if (Math.random() < .5) sprite(st, 'k_fire_01', rock.position.clone(), col, 2, .4, .35, rnd(6)) }).then(() => { destroy(st, rock); sfx('thunder'); sprite(st, 'bolt', q.clone().setY(4), col, 8, 9, .35); boom(q, col, 5); if (q.distanceTo(o.p) < 3.8) hurt(o, a, s.d) }) }
    if (s.t === 'shield') { sfx('charge'); a.sh = 4; decal(st, 'circle', here, 0x7ad8ff, 1, 4.5, 1.5, 6); sprite(st, 'ring', chest(a), 0x7ad8ff, 1, 5, .7)
      const shell: any = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), new THREE.MeshBasicMaterial({ color: 0x7ad8ff, wireframe: true, transparent: true, depthWrite: false })); shell.position.copy(chest(a)); sc.add(shell)
      st.tw(4, (k: number) => { shell.position.copy(chest(a)); shell.rotation.y += .03; shell.material.opacity = (a === me ? .18 : .6) * Math.min(1, (1 - k) * 4) }).then(() => destroy(st, shell)) }
    if (s.t === 'heal') { sfx('charge'); a.hp = Math.min(a.max, a.hp + s.d); motes(st, a.p.clone(), 0x6aff8a, 50, 1.1, 2.6, 1.3, .2) }
    if (s.t === 'rage') { a.rg = 6; sfx('boom'); flip(st, 'swirlfb', chest(a), 0xff4a2a, 6, 1.2); shards(st, chest(a), 0xff4a2a, 22, 5.5, .13, 1.1) } }
  // ---------- item arena: pulih (hijau) & amarah (merah) ----------
  const addItem = (n: number, heal: boolean, px: number, pz: number) => { const col = heal ? 0x5aff7a : 0xff5a3a, m: any = new THREE.Group(); put(m, new THREE.OctahedronGeometry(.4), glow(col, 1.5)); put(m, new THREE.TorusGeometry(.7, .05, 8, 32), glow(col, 1.1), 0, 0, 0, PI / 2); m.position.set(px, 1, pz); sc.add(m); items.push({ n, m, heal, col }); decal(st, 'seal', m.position, col, .5, 3, 1.2, 3) }
  const takeItem = (n: number, who: any) => { const i = items.findIndex(t => t.n === n); if (i < 0) return; const it = items[i]
    if (who === me || !net) { if (it.heal) { who.hp = Math.min(who.max, who.hp + 250); if (who === me) num(250, it.m.position, '#7aff9a') } else who.rg = 8 }
    sfx('pickup'); flip(st, 'swirlfb', chest(who), it.col, 3.5, .7); destroy(st, it.m); items.splice(i, 1) }
  const kd = (e: KeyboardEvent) => { keys[e.code] = true; if (e.code === 'Space') { inp.jump = true; e.preventDefault() } if (e.code === 'KeyP') ctl.paused = !ctl.paused; const i = ['KeyQ', 'KeyE', 'KeyR', 'KeyF'].indexOf(e.code); if (i >= 0) inp.cast = i }, ku = (e: KeyboardEvent) => { keys[e.code] = false }
  const mm = (e: MouseEvent) => { if (document.pointerLockElement === cv) { yaw -= e.movementX * .0025 * OPT.sens; pitch = clamp(pitch - e.movementY * .0025 * OPT.sens, -1.2, 1.2) } }
  const md = () => { if (document.pointerLockElement !== cv && !('ontouchstart' in window)) cv.requestPointerLock?.(); inp.fire = true }, mu = () => { inp.fire = false }
  let lt: any = null; const ts = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (t.clientX > innerWidth / 2) lt = { id: t.identifier, x: t.clientX, y: t.clientY } }
  const tmv = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) if (lt && t.identifier === lt.id) { inp.lx += t.clientX - lt.x; inp.ly += t.clientY - lt.y; lt.x = t.clientX; lt.y = t.clientY } }
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('mousemove', mm); addEventListener('mouseup', mu); addEventListener('resize', place); cv.addEventListener('mousedown', md); cv.addEventListener('touchstart', ts); cv.addEventListener('touchmove', tmv)
  inp.cast = -1; inp.lx = inp.ly = 0; inp.jump = false; inp.run = false; ctl.paused = ctl.quit = false; place()
  const plc = () => { if (!document.pointerLockElement && live && !('ontouchstart' in window)) ctl.paused = true }; document.addEventListener('pointerlockchange', plc)
  let last = performance.now(), res!: (v: boolean) => void; const done = new Promise<boolean>(r => res = r)
  let msg = '', big = '', stop = false, hudT = 0, sendT = 0, waiting = !!net, ended = false
  const hud = () => ui({ hp: me.hp / me.max, ehp: en.hp / en.max, hpv: Math.ceil(me.hp), ehpv: Math.ceil(en.hp), msg, big, hit: hm > 0, hurt: hu > 0, cd: me.skc.map((v: number) => Math.ceil(Math.max(0, v))), dir: dir2, paused: ctl.paused })
  const end = (win: boolean, label?: string) => { if (ended) return; ended = true; live = false; big = label || (win ? 'Menang!' : 'Kalah')
    boom(win ? en.p : me.p.clone().add(new V(-Math.sin(yaw) * 3, 0, -Math.cos(yaw) * 3)), win ? me.k.col : en.k.col, 5); if (win) body.visible = false; res(win) }
  // ---------- sinkronisasi online ----------
  const foe = { x: en.p.x, y: 0, z: en.p.z, yaw: white ? PI : 0 }, offs: (() => void)[] = []
  if (net) {
    const s = net.ses, ok = (m: any) => m.id === net.id
    offs.push(
      s.on('ds', (m: any) => { if (!ok(m)) return; foe.x = m.x; foe.y = m.y; foe.z = m.z; foe.yaw = m.yaw; en.hp = m.hp; en.sh = m.sh; en.rg = m.rg; if (!net.host && typeof m.tm === 'number') tm = m.tm }),
      s.on('da', (m: any) => { if (!ok(m) || ended) return; const d = new V(m.x, m.y, m.z); if (m.k === 0) basic(en, me, d, true); else cast(en, me, m.i, d, true, m.q) }),
      s.on('dh', (m: any) => { if (!ok(m) || !live) return; me.hp = Math.max(0, me.hp - m.v); flinch() }),
      s.on('di', (m: any) => { if (ok(m)) addItem(m.n, m.heal, m.x, m.z) }),
      s.on('dk', (m: any) => { if (ok(m)) takeItem(m.n, m.by === 'guest' ? me : en) }),
      s.on('de', (m: any) => { if (ok(m) && !net.host) end(m.win === 'guest') }),
      s.onLost(() => end(true, 'Lawan keluar'))
    )
  }
  const frame = (now: number) => { const dt = Math.min((now - last) / 1000, .05); last = now
    if (ctl.quit) { ctl.quit = false; ctl.paused = false; me.hp = 0 }
    const frozen = ctl.paused
    if (frozen) { inp.fire = false; inp.cast = -1 }
    if (frozen && !net) { if ((hudT -= dt) <= 0) { hudT = .1; hud() } rig ? rig.render(sc, cam) : R.render(sc, cam); return }
    if (live && (!net || net.host)) tm += dt
    for (const t of T.slice()) { t.t += dt; const k = t.d > 0 ? Math.min(t.t / t.d, 1) : 1; t.f(k); if (k >= 1) { T.splice(T.indexOf(t), 1); t.r() } }
    for (const u of st.upd.slice()) u(dt)
    for (const a of [me, en]) { a.cd -= dt; a.sh -= dt; a.rg -= dt; if (live) a.skc = a.skc.map((v: number) => v - dt) }
    yaw -= inp.lx * .007 * OPT.sens; pitch = clamp(pitch - inp.ly * .007 * OPT.sens, -1.2, 1.2); inp.lx = inp.ly = 0
    const fw = new V(-Math.sin(yaw), 0, -Math.cos(yaw)), rt = new V(-fw.z, 0, fw.x), aim = new V(fw.x * Math.cos(pitch), Math.sin(pitch), fw.z * Math.cos(pitch))
    const te = chest(en).sub(eye(me)).normalize(), ht = aim.clone().setY(0).normalize().dot(te.clone().setY(0).normalize()), sAim = ht > .97 ? aim.clone().lerp(te, .7).normalize() : aim
    if (live) {
      if (!frozen) {
        const mx = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + inp.mx, mz = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0) + inp.mz
        const running = keys.ShiftLeft || inp.run, spd = running ? 11 : 7
        me.p.addScaledVector(fw, -mz * spd * dt).addScaledVector(rt, mx * spd * dt)
        if (inp.jump && !me.y) { vy = 8; sfx('jump') } inp.jump = false
        if ((mx || mz) && !me.y) { bob += dt * (running ? 15 : 10); if ((stepT -= dt) <= 0) { sfx('step'); stepT = running ? .24 : .38 } }
        if (inp.fire) basic(me, en, sAim); if (inp.cast >= 0) cast(me, en, inp.cast, sAim)
      }
      vy -= 22 * dt; me.y = Math.max(0, (me.y || 0) + vy * dt); if (!me.y) vy = 0
      if (!net || net.host) { // item: hanya host yang memunculkan & menentukan siapa yang mengambil
        if ((itemT -= dt) <= 0 && items.length < 2) { itemT = 11; const n = ++itemN, heal = Math.random() < .65, px = rnd(5), pz = rnd(16); addItem(n, heal, px, pz); net?.ses.send({ t: 'di', id: net.id, n, heal, x: px, z: pz }) }
        for (let i = items.length - 1; i >= 0; i--) { const it = items[i], who = [me, en].find(a => Math.hypot(a.p.x - it.m.position.x, a.p.z - it.m.position.z) < 1.3); if (who) { net?.ses.send({ t: 'dk', id: net.id, n: it.n, by: who === me ? 'host' : 'guest' }); takeItem(it.n, who) } }
      }
      if (!net) { // lawan dikendalikan AI
        const to = me.p.clone().sub(en.p), dist = to.length(), ef = to.setY(0).normalize(), er = new V(-ef.z, 0, ef.x), want = en.k.sp ? 9 : 2.8, see = clear(en, me)
        en.p.addScaledVector(ef, (dist > want ? 1 : -.4) * D.spd * dt).addScaledVector(er, (see ? Math.sin(tm * 1.2) * .5 : 1) * D.spd * dt)
        const dir = chest(me).sub(eye(en)).normalize().add(new V(rnd(D.acc), rnd(D.acc * .5), rnd(D.acc))).normalize()
        if (see && (en.k.sp || dist < en.k.rng)) basic(en, me, dir)
        if (see && Math.random() < D.use * dt) { const i = Math.random() * 3 | 0, t = en.k.sk[i].t; if ((t !== 'nova' || dist < 6) && (t !== 'heal' || en.hp < en.max * .7)) cast(en, me, i, dir) }
      }
    }
    for (const it of items) { it.m.rotation.y += dt * 2; it.m.position.y = 1 + Math.sin(now * .003) * .2 }
    inp.cast = -1
    if (net) { const k = 1 - Math.pow(1e-7, dt); en.p.x += (foe.x - en.p.x) * k; en.p.z += (foe.z - en.p.z) * k; en.y += (foe.y - en.y) * k }
    push(me); push(en); body.position.set(en.p.x, en.y || 0, en.p.z); body.rotation.y = net ? foe.yaw + PI : Math.atan2(me.p.x - en.p.x, me.p.z - en.p.z)
    esw -= dt; ew.rotation.x = .45 + (esw > 0 ? Math.sin((1 - esw / .3) * PI) * 1.3 : 0)
    kick *= Math.pow(.002, dt); cam.position.set(me.p.x, 1.6 + (me.y || 0) + Math.sin(bob) * .045, me.p.z); cam.rotation.set(pitch + kick, yaw, 0, 'YXZ')
    { const to = en.p.clone().sub(me.p); dir2 = Math.atan2(to.dot(rt), to.dot(fw)) }
    sw -= dt; hm -= dt; hu -= dt; const k = sw > 0 ? Math.sin((1 - sw / .3) * Math.PI) : 0
    if (!me.k.sp) arm.rotation.set(-.55 - k * .9, 0, -.25 + k * 1.5); else { arm.rotation.set(pt === 'q' ? 0 : -1.25 + k * .35, pt === 'q' ? .5 : 0, .12); arm.position.z = -.9 + k * .18 }
    hb.position.set(en.p.x, top + .35 + (en.y || 0), en.p.z); hb.quaternion.copy(cam.quaternion); const hr = Math.max(.001, en.hp / en.max); hbFg.scale.x = hr; hbFg.position.x = -.8 * (1 - hr)
    for (let i = bullets.length - 1; i >= 0; i--) { const b = bullets[i]; let dead = (b.life -= dt) <= 0; const n = Math.ceil(b.s * dt / .5)
      for (let s = 0; s < n && !dead; s++) { b.p.addScaledVector(b.d, b.s * dt / n); if (Math.abs(b.p.x) > 16 || Math.abs(b.p.z) > 16 || b.p.y < 0 || b.p.y > 12) dead = true
        for (const k2 of cover) if (b.p.y < 2.8 && Math.hypot(b.p.x - k2.x, b.p.z - k2.z) < k2.r) dead = true
        if (!dead && Math.hypot(b.p.x - b.o.p.x, b.p.z - b.o.p.z) < .9 + b.big * .2 && b.p.y > (b.o.y || 0) - .2 && b.p.y < (b.o.y || 0) + 2.6) { hurt(b.o, b.a, b.dmg); dead = true } }
      b.m.position.copy(b.p); b.m.rotateZ(dt * 9); if ((b.tr -= dt) <= 0) { b.tr = .06; sprite(st, 'k_light_01', b.p.clone(), b.a.k.col, b.big * .8, .1, .25) }
      if (dead) { if (b.big > 2 || b.a.t === 'r') boom(b.p, b.a.k.col, 2.5); destroy(st, b.m); bullets.splice(i, 1) } }
    if (live && (!net || net.host) && (me.hp <= 0 || en.hp <= 0 || tm > 180)) { const win = me.hp > 0 && me.hp / me.max >= en.hp / en.max; net?.ses.send({ t: 'de', id: net.id, win: win ? 'host' : 'guest' }); end(win) }
    if (net && (sendT -= dt) <= 0) { sendT = .05; const r = (v: number) => Math.round(v * 100) / 100
      net.ses.send({ t: 'ds', id: net.id, x: r(me.p.x), y: r(me.y || 0), z: r(me.p.z), yaw: r(yaw), hp: Math.round(me.hp), sh: r(me.sh), rg: r(me.rg), ...(net.host ? { tm: r(tm) } : {}) }) }
    msg = waiting ? 'Menunggu lawan…' : 'Waktu ' + Math.max(0, Math.ceil(180 - tm)); if ((hudT -= dt) <= 0) { hudT = .08; hud() }
    if (!document.hidden) rig ? rig.render(sc, cam) : R.render(sc, cam) }
  const loop = (now: number) => { if (stop) return; requestAnimationFrame(loop); frame(now) }
  requestAnimationFrame(loop)
  // online: kalau tab di latar belakang, rAF berhenti; tetap proses & kirim status supaya lawan tidak macet
  const dog: any = net ? setInterval(() => { if (!stop && performance.now() - last > 250) frame(performance.now()) }, 100) : null
  music(true)
  if (net) { // mulai hitung mundur bersamaan
    await new Promise<void>(r => {
      let went = false; const go = () => { if (!went) { went = true; clearTimeout(to); r() } }; const to = setTimeout(go, 20000)
      if (net.host) offs.push(net.ses.on('dr', (m: any) => { if (m.id === net.id) { net.ses.send({ t: 'dg', id: net.id }); go() } }))
      else { offs.push(net.ses.on('dg', (m: any) => { if (m.id === net.id) go() })); net.ses.send({ t: 'dr', id: net.id }) }
      offs.push(net.ses.onLost(go))
    })
    waiting = false
  }
  for (const n of ['3', '2', '1', 'GO']) { if (ended) break; big = n; await wait(n === 'GO' ? 450 : 700) }
  if (!ended) { big = ''; live = true }
  const win = await done; music(false); await wait(1500); stop = true; clearInterval(dog); offs.forEach(f => f()); document.removeEventListener('pointerlockchange', plc)
  removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); removeEventListener('resize', place); cv.removeEventListener('mousedown', md); cv.removeEventListener('touchstart', ts); cv.removeEventListener('touchmove', tmv)
  if (document.pointerLockElement === cv) document.exitPointerLock(); inp.fire = false; tx.dispose(); return win
}
