'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { init, gen, ap, legal, inChk, kSq, status } from '../lib/engine/chess'
import { NAME } from '../lib/game/pieces'
import { SKINS, applySkin, makePiece } from '../lib/game/skins'
import { loadWood, WOOD } from '../lib/game/wood'
import { Stage } from '../lib/game/stage'
import { Fx } from '../lib/game/fx'
import { BGS } from '../lib/game/backgrounds'
import { au } from '../lib/game/audio'
import { Rig, PRESETS, loadCfg, pixelRatio } from '../lib/game/gfx'
import { FINISH } from '../lib/game/finishers'
import { TITAN_NAMES } from '../lib/game/titans'
import { setEnv } from '../lib/game/models3d'
import { runVS } from '../lib/game/vs'
import { runDuel, inp, ctl, Hud } from '../lib/game/duel'
import Settings from './Settings'
import { loadOpt, saveOpt } from '../lib/game/opts'
import { KIT, SPELLS, DIFF } from '../lib/game/kits'
import { pick as botPick } from '../lib/engine/bot'
import Lobby from './Lobby'
import Multiplayer from './Multiplayer'
import type { Mode } from './ModePick'
import type { Session } from '../lib/net/session'
const VAL: any = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }
const wp = (i: number) => new THREE.Vector3((i & 7) - 3.5, 0, (i >> 3) - 3.5)
const isW = (p: string) => p === p.toUpperCase()

export default function Game() {
  const cv = useRef<HTMLCanvasElement>(null), api = useRef<any>({}), lp = useRef<any>(null)
  const [phase, setPhase] = useState<'menu' | 'board' | 'vs' | 'duel' | 'end'>('menu')
  const [hud, setHud] = useState<Hud>({ hp: 1, ehp: 1, hpv: 0, ehpv: 0, msg: '', big: '', hit: false, hurt: false, cd: [0, 0, 0, 0] })
  const [vs, setVs] = useState(['p', 'p']), [info, setInfo] = useState('Giliran putih'), [won, setWon] = useState(true), [pt, setPt] = useState('p'), [et, setEt] = useState('p')
  const [diff, setDiff] = useState(1), [spell, setSpell] = useState(0), [killing, setKilling] = useState(false), [run, setRun] = useState(false)
  const [setOpen, setSetOpen] = useState(false), [opt, setOpt] = useState<any>(loadOpt), [gp, setGp] = useState(false), [skin, setSkin] = useState(0), [bg, setBgS] = useState(0)
  const [cine, setCine] = useState<{ n: string; sub: string; low?: boolean } | null>(null), [gfx, setGfxS] = useState<any>(loadCfg)
  // multiplayer & galeri
  const [mpOpen, setMpOpen] = useState(false), [match, setMatch] = useState<any>(null), [note, setNote] = useState(''), [again, setAgain] = useState({ me: false, them: false })
  const [ping, setPing] = useState(0), [join, setJoin] = useState(''), [gallery, setGallery] = useState(false), [preview, setPreview] = useState(false)
  // mode lawan bot (di multiplayer, mode ditentukan room)
  const [mode, setModeS] = useState<Mode>(() => { try { return localStorage.getItem('ga_mode') === 'normal' ? 'normal' : 'duel' } catch { return 'duel' } })
  const [drawn, setDrawn] = useState('')
  const setMode = (v: Mode) => { setModeS(v); api.current.mode = v; try { localStorage.setItem('ga_mode', v) } catch {} }
  const full = () => { const d: any = document, e: any = d.documentElement; if (d.fullscreenElement) d.exitFullscreen(); else (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e) }
  const setG = (c: any) => { setGfxS(c); try { localStorage.setItem('ga_gfx2', JSON.stringify(c)) } catch {} api.current.setGfx(c) }
  const pick = (i: number) => { setSkin(i); api.current.setSkin(i) }, pickBg = (i: number) => { setBgS(i); api.current.setBg(i) }
  const chooseSpell = (i: number) => { setSpell(i); api.current.spell = i }

  useEffect(() => {
    const R = new THREE.WebGLRenderer({ canvas: cv.current!, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, .4, 400); sc.background = new THREE.Color(0x6a2c14); sc.fog = new THREE.Fog(0x6a2c14, 16, 40)
    const hemi = new THREE.HemisphereLight(0xfff0dd, 0x7a3a1c, .85); sc.add(hemi); const sun = new THREE.DirectionalLight(0xffe2b8, 1); sun.position.set(-4, 12, 6); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sc.add(sun)
    const rimLight = new THREE.DirectionalLight(0x9fb8ff, .35); rimLight.position.set(6, 7, -9); sc.add(rimLight) // cahaya belakang: bentuk lebih menonjol
    const floor = new THREE.Mesh(new THREE.CircleGeometry(180, 48), new THREE.MeshStandardMaterial({ roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -4.2; floor.receiveShadow = true; sc.add(floor)
    const mT = new THREE.MeshStandardMaterial({ roughness: .6 }), top = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, .3, 40), mT); top.position.y = -.75; top.receiveShadow = true; sc.add(top)
    for (const [x, z] of [[4.6, 4.6], [-4.6, 4.6], [4.6, -4.6], [-4.6, -4.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.28, .3, 3.45, 10), mT); l.position.set(x, -2.5, z); sc.add(l) }
    const board = new THREE.Group(); sc.add(board); const mL = new THREE.MeshStandardMaterial({ roughness: .5 }), mD = new THREE.MeshStandardMaterial({ roughness: .5 }), mF = new THREE.MeshStandardMaterial({ roughness: .4, metalness: .5 })
    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, .4, 9.6), mF); frame.position.y = -.22; frame.receiveShadow = true; board.add(frame)
    for (let i = 0; i < 64; i++) { const q = new THREE.Mesh(new THREE.BoxGeometry(1, .1, 1), ((i >> 3) + (i & 7)) % 2 ? mD : mL); q.position.copy(wp(i)).setY(-.03); q.receiveShadow = true; board.add(q) }
    const pcs = new THREE.Group(), marks = new THREE.Group(); sc.add(pcs, marks)
    let sk = 0, S: any = init(), sel = -1, busy = false, moves: any[] = []
    const A = api.current, st = new Stage(sc, hemi, sun, floor, mT), fx = new Fx(st), rig = new Rig(R), orb = { az: 0, el: .95, d: 13 }, tgt = new THREE.Vector3(0, 0, .5), cin: any = { on: false, id: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 42 }, cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)); st.PG = pcs
    setEnv(rig.env); A.mode = mode
    const normal = () => (A.match ? A.match.mode : A.mode) === 'normal'
    const movesFor = (w: boolean): any[] => normal() ? legal(S) : gen(S.b, S.c, w)
    const posKey = () => S.b.join(',') + S.t + JSON.stringify(S.c) + (S.ep ?? '')
    const camPos = () => new THREE.Vector3(Math.sin(orb.az) * Math.cos(orb.el), Math.sin(orb.el), Math.cos(orb.az) * Math.cos(orb.el)).multiplyScalar(orb.d).add(tgt), ease = (k: number) => k * k * (3 - 2 * k)
    // ---------- kamera sinematik ----------
    // di layar tegak kamera mundur sedikit supaya titan tidak terpotong
    const fit = (p: any, l: any) => cam.aspect < 1 ? l.clone().add(p.clone().sub(l).multiplyScalar(Math.min(1.55, Math.pow(1 / cam.aspect, .55)))) : p.clone()
    const takeCam = () => { if (!cin.on) { cin.pos.copy(camPos()); cin.look.copy(tgt); cin.on = true } return ++cin.id }
    const glide = (p: any, l: any, d: number) => { const id = takeCam(), p0 = cin.pos.clone(), l0 = cin.look.clone(); return st.tw(d, (k: number) => { if (id !== cin.id) return; k = ease(k); cin.pos.lerpVectors(p0, p, k); cin.look.lerpVectors(l0, l, k) }) }
    const cx = {
      cam: (p: any, l: any, d: number) => glide(fit(p, l), l.clone(), d),
      go: (p: any, l: any, d: number) => glide(p.clone(), l.clone(), d), aspect: () => cam.aspect, // posisi sudah dihitung pas oleh sutradara
      back: () => glide(camPos(), tgt.clone(), .6),
      follow: (f: () => any[], d: number, exact?: boolean) => { const id = takeCam(); return st.tw(d, () => { if (id !== cin.id) return; const [p, l] = f(); cin.pos.lerp(exact ? p : fit(p, l), exact ? .11 : .07); cin.look.lerp(l, exact ? .18 : .12) }) },
      fov: (f: number) => { cin.fov = f }, slow: (k: number, ms: number) => { A.ts = k; setTimeout(() => { A.ts = 1 }, ms) },
      flash: (col: string, o = .8) => { const e = document.getElementById('flash'); if (!e) return; e.style.transition = 'none'; e.style.background = col; e.style.opacity = String(o); requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transition = 'opacity .6s'; e.style.opacity = '0' })) },
      reset: () => { cin.on = false; cin.id++; cin.fov = 42; A.ts = 1 },
      stop: () => { A.ts = .01; setTimeout(() => { A.ts = .25; setTimeout(() => { A.ts = 1 }, 650) }, 110) },
      inv: (ms = 85) => { const e = cv.current; if (!e) return; e.style.filter = 'invert(1) contrast(1.5)'; setTimeout(() => { e.style.filter = '' }, ms) },
      lines: () => { const e = document.getElementById('lines'); if (!e) return; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on') },
      orbit: (P: any, r: number, h: number, a0: number, a1: number, d: number) => { const id = takeCam(), p0 = cin.pos.clone(), l = new THREE.Vector3(P.x, .8, P.z), l0 = cin.look.clone(); return st.tw(d, (k: number) => { if (id !== cin.id) return; const a = a0 + (a1 - a0) * ease(k), m = Math.min(1, k * 3); cin.pos.lerpVectors(p0, fit(new THREE.Vector3(P.x + Math.sin(a) * r, h, P.z + Math.cos(a) * r), l), ease(m)); cin.look.lerpVectors(l0, l, ease(m)) }) }
    }
    const resize = () => { R.setPixelRatio(pixelRatio(A.gfx, innerWidth, innerHeight)); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); const tall = cam.aspect < .8; // layar tegak: mundur secukupnya supaya kolom a & h tetap terlihat dan bisa diketuk
      orb.d = tall ? Math.min(30, Math.max(17, 4.05 / (Math.tan(21 * Math.PI / 180) * cam.aspect) + 1.6)) : cam.aspect < 1.3 ? 11.5 : 9.4; if (tall) orb.el = 1.1; rig.resize(innerWidth, innerHeight) }
    resize(); addEventListener('resize', resize)
    // ---------- papan ----------
    const sync = (m?: any) => { pcs.children.slice().forEach(c => pcs.remove(c)); S.b.forEach((p: string, i: number) => { if (!p) return; const g = makePiece(sk, p.toLowerCase(), isW(p)); g.scale.setScalar(SKINS[sk].std ? 1.12 : 1.22); if (isW(p)) g.rotation.y = Math.PI; const to = wp(i); g.position.copy(m && m.t === i ? wp(m.f) : to); g.userData.to = to; g.userData.sq = i; pcs.add(g) }) }
    const mark = () => { marks.children.slice().forEach(c => marks.remove(c)); pcs.children.forEach((g: any) => { g.userData.to.y = g.userData.sq === sel ? .38 : 0 }); if (sel < 0) return; const add = (i: number, col: number, r: number) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * .6, r, 28), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.copy(wp(i)).setY(.07); marks.add(m) }
      add(sel, 0x4aa8ff, .46); for (const m of moves) add(m.t, m.x ? 0xff4a3a : 0xffffff, m.x ? .44 : .22) }
    const over = (): string => S.b.includes('k') ? (S.b.includes('K') ? '' : 'b') : 'w'
    const turnText = () => { const M = A.match, skak = normal() && inChk(S) ? 'Skak! ' : ''; if (!M) return skak + (S.t === 'w' ? 'Giliran putih' : 'Bot berpikir…'); return skak + ((S.t === 'w') === M.white ? `Giliranmu (${M.white ? 'Putih' : 'Hitam'})` : `Giliran ${M.foe}…`) }
    const finish = (w: string, why = '') => { A.ended = true; setDrawn(why); setWon(w === (A.match && !A.match.white ? 'b' : 'w')); setPhase('end') }
    const settle = async (m: any, winnerAttacker: boolean | null, skip = false) => {
      const quietMove = !m.x && S.b[m.f].toLowerCase() !== 'p'
      if (winnerAttacker === false) { const b = S.b.slice(); b[m.f] = ''; S = { ...S, b, t: S.t === 'w' ? 'b' : 'w' }; sync() } else { S = ap(S, m); sync(skip ? undefined : m) }
      if (!normal()) S.ep = null // en passant hanya di mode Biasa
      sel = -1; moves = []; mark()
      if (!normal()) { const o = over(); if (o) return finish(o); return setInfo(turnText()) }
      A.quiet = quietMove ? (A.quiet || 0) + 1 : 0
      const key = posKey(), seen = A.seen[key] = (A.seen[key] || 0) + 1, res = status(S)
      if (res === 'mate') return checkmate()
      if (res === 'stale') return finish('draw', 'Pat: tidak ada langkah sah, tapi raja tidak diskak.')
      if (res === 'material') return finish('draw', 'Bidak yang tersisa tidak cukup untuk skakmat.')
      if (seen >= 3) return finish('draw', 'Posisi yang sama terulang tiga kali.')
      if (A.quiet >= 100) return finish('draw', '50 langkah tanpa makan bidak atau gerak pion.')
      setInfo(turnText())
    }
    // skakmat: bidak yang menyekak mengeksekusi raja lawan dengan animasi kill
    const checkmate = async () => {
      const ep = A.epoch, winner = S.t === 'w' ? 'b' : 'w', k = kSq(S.b, S.t === 'w'), hit = gen(S.b, {}, winner === 'w').find((x: any) => x.t === k)
      busy = true; setInfo('Skakmat!'); await new Promise(r => setTimeout(r, 700)); if (ep !== A.epoch) return
      if (hit) await kill(hit, true)
      if (ep !== A.epoch) return
      finish(winner)
    }
    // ---------- animasi kill ----------
    const cinematic = async (f: any, v: any, ty: string, Aw: THREE.Vector3, Vw: THREE.Vector3, vWhite: boolean, k: any) => {
      const vp = { g: v, w: vWhite }, ep = A.epoch; f.userData.busy = v.userData.busy = true; setInfo(k.n); setCine({ n: k.n, sub: 'FINISHING MOVE' }); setKilling(true)
      const title = (n: string) => setCine({ n, sub: 'PEMANGGILAN', low: true })
      try { await k.f({ g: f, A: Aw, V: Vw, D: Vw.clone().sub(Aw).normalize(), hit: (big?: boolean) => { if (v.parent) fx.impact(Vw, vp, big) }, cx, v, st, ty, title }) } catch (e) { console.error(e) }
      setCine(null); setKilling(false); A.skip = false; if (ep !== A.epoch) return cx.reset(); if (cin.on) await cx.back(); cx.reset(); if (v.parent) fx.impact(Vw, vp)
    }
    const kill = async (m: any, att: boolean) => {
      const fs = att ? m.f : m.t, vs = att ? (m.ep ?? m.t) : m.f, f: any = pcs.children.find((c: any) => c.userData.sq === fs), v: any = pcs.children.find((c: any) => c.userData.sq === vs); if (!f || !v) return
      const ty = S.b[fs].toLowerCase(), list = FINISH[ty]
      // bergiliran supaya kelima animasi tiap bidak kelihatan; di multiplayer kedua layar memakai urutan yang sama
      const n = A.kc[ty] = (A.kc[ty] ?? (A.match ? A.game : Math.random() * 5 | 0)) + 1, idx = n % list.length
      await cinematic(f, v, ty, wp(fs), wp(vs), isW(S.b[vs]), list[idx])
    }
    const play = async (m: any) => {
      busy = true; const ep = A.epoch, M = A.match, mover = S.t === 'w', iAmWhite: boolean = M ? M.white : true, myTurn = mover === iAmWhite
      A.ply = (A.ply || 0) + 1; A.duelId = (A.match ? A.game : 0) * 1000 + A.ply
      if (M && myTurn) A.ses?.send({ t: 'move', f: m.f, to: m.t })
      if (m.x && normal()) { // mode Biasa: langsung animasi kill
        await kill(m, true); if (ep !== A.epoch) return; await settle(m, true)
      } else if (m.x) { // mode Duel: tangkapan → duel FPS
        const a = S.b[m.f].toLowerCase(), d = S.b[m.t].toLowerCase(), wT = mover ? a : d, bT = mover ? d : a, mine = iAmWhite ? wT : bT, theirs = iAmWhite ? bT : wT
        setVs([wT, bT]); setPt(mine); setEt(theirs); setRun(false); A.dueling = true; setPhase('vs'); await runVS(R, rig, sk, wT, bT, 2100); if (ep !== A.epoch) return A.loop?.(); setPhase('duel')
        const net = M && A.ses ? { id: A.duelId, host: A.ses.host, white: iAmWhite, ses: A.ses, foeSpell: M.foeSpell } : null
        const win = await runDuel(R, mine, theirs, setHud, sk, A.bg || 0, rig, A.diff ?? 1, A.spell || 0, net); A.loop?.(); if (ep !== A.epoch) return; setPhase('board')
        const attWins = win === myTurn
        await kill(m, attWins); if (ep !== A.epoch) return; await settle(m, attWins)
      } else await settle(m, null)
      if (ep !== A.epoch) return
      busy = false
      if (M) return pump()
      if (S.t === 'b' && !over() && !A.ended) setTimeout(async () => { if (ep !== A.epoch) return
        if (normal()) { const best = botPick(S, DIFF[A.diff ?? 1].lv); if (best) await play(best); return }
        const ms = gen(S.b, S.c, false); if (!ms.length) return finish('w')
        const sc2 = (x: any) => (x.x ? (VAL[S.b[x.t].toLowerCase()] || 0) * 10 : 0) + Math.random() * 6 + (x.f >> 3 < x.t >> 3 ? 1 : 0), king = ms.find((x: any) => x.x && S.b[x.t] === 'K'), lv = DIFF[A.diff ?? 1].lv, m2 = king || (lv && botPick(S, lv)) || ms.sort((a: any, b: any) => sc2(b) - sc2(a))[0]; await play(m2) }, 700)
    }
    // langkah lawan (multiplayer): diproses hanya kalau layar kita sudah selesai menganimasikan
    const pump = () => {
      const M = A.match; if (!M || busy || over() || !A.inbox?.length || (S.t === 'w') === M.white) return
      const msg = A.inbox.shift(), m = movesFor(S.t === 'w').find((x: any) => x.f === msg.f && x.t === msg.to)
      if (m) void play(m); else console.warn('Langkah lawan tidak valid', msg)
    }
    const click = (e: PointerEvent) => { const mw: boolean = A.match ? A.match.white : true; if (busy || A.lost || (S.t === 'w') !== mw || over()) return
      const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), cam); const p = new THREE.Vector3(); if (!r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return
      const f = Math.round(p.x + 3.5), rk = Math.round(p.z + 3.5); if (f < 0 || f > 7 || rk < 0 || rk > 7) { sel = -1; moves = []; return mark() } const i = rk * 8 + f
      const m = moves.find(x => x.t === i); if (sel >= 0 && m) { sel = -1; const mm = m; moves = []; mark(); return void play(mm) }
      if (S.b[i] && isW(S.b[i]) === mw) { sel = i; moves = movesFor(mw).filter((x: any) => x.f === i); mark() } else { sel = -1; moves = []; mark() } }
    const ptr = new Map<number, any>(); let drag = false, pd = 0
    const down = (e: PointerEvent) => { if (A.dueling) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = false; pd = 0 }
    const move = (e: PointerEvent) => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y, d = (a: any[]) => Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y)
      if (ptr.size === 2) { const d0 = d(Array.from(ptr.values())); p.x = e.clientX; p.y = e.clientY; orb.d = cl(orb.d * d0 / d(Array.from(ptr.values())), 5, 30); drag = true; return }
      pd += Math.abs(dx) + Math.abs(dy); if (pd > 10) { drag = true; orb.az -= dx * .006; orb.el = cl(orb.el + dy * .005, .3, 1.4) } p.x = e.clientX; p.y = e.clientY }
    const up = (e: PointerEvent) => { if (ptr.has(e.pointerId) && !drag && ptr.size === 1) click(e); ptr.delete(e.pointerId) }, wheel = (e: WheelEvent) => { orb.d = cl(orb.d + e.deltaY * .01, 5, 30) }
    const cvEl = cv.current!; cvEl.addEventListener('pointerdown', down); cvEl.addEventListener('wheel', wheel, { passive: true }); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    A.newGame = () => { A.epoch = (A.epoch || 0) + 1; S = init(); sel = -1; moves = []; busy = false; A.ply = 0; A.inbox = []; A.ended = false; A.kc = {}; A.quiet = 0; A.seen = { [posKey()]: 1 }; setDrawn(''); cx.reset(); sync(); mark(); setInfo(turnText()) }
    // ---------- multiplayer ----------
    A.startMatch = (ses: Session, raw: any) => {
      A.offs?.forEach((f: any) => f()); A.ses = ses
      const h = ses.host, white: boolean = h ? raw.hostWhite : !raw.hostWhite, foe: string = h ? raw.names.guest : raw.names.host
      const M = A.match = { raw, mode: raw.mode, white, foe, me: h ? raw.names.host : raw.names.guest, foeSpell: h ? raw.spells.guest : raw.spells.host, spell: h ? raw.spells.host : raw.spells.guest }
      A.game = raw.gid; A.lost = A.meAgain = A.themAgain = false; chooseSpell(M.spell); setAgain({ me: false, them: false }); setNote('')
      orb.az = white ? 0 : Math.PI; A.bg = raw.bg; setBgS(raw.bg); st.setBg(raw.bg); rig.tune(sc)
      A.newGame(); setMatch(M); setMpOpen(false); setPhase('board')
      A.offs = [
        ses.on('move', (msg: any) => { A.inbox.push(msg); pump() }),
        ses.on('rematch', () => { A.themAgain = true; setAgain(r => ({ ...r, them: true })); restart() }),
        ses.on('start', (msg: any) => A.startMatch(ses, msg.match)),
        ses.onLost(() => { A.lost = true; setNote(`${foe} keluar atau koneksinya terputus.`) })
      ]
    }
    const restart = () => { if (!A.meAgain || !A.themAgain || !A.ses?.host) return; const raw = { ...A.match.raw, gid: A.match.raw.gid + 1, hostWhite: !A.match.raw.hostWhite }; A.ses.send({ t: 'start', match: raw }); A.startMatch(A.ses, raw) }
    A.rematch = () => { if (!A.ses || A.lost) return; A.meAgain = true; setAgain(r => ({ ...r, me: true })); A.ses.send({ t: 'rematch' }); restart() }
    A.leave = () => { A.offs?.forEach((f: any) => f()); A.offs = []; A.ses?.close(); A.ses = null; A.match = null; A.lost = false; setMatch(null); setNote(''); orb.az = 0; A.newGame(); setPhase('menu') }
    // ---------- galeri animasi ----------
    A.preview = async (ty: string, i: number) => {
      if (busy || A.match) return
      const keep = S, ep = (A.epoch = (A.epoch || 0) + 1); busy = true; setGallery(false); setPreview(true); setPhase('board')
      const b = Array(64).fill(''); b[42] = ty.toUpperCase(); b[28] = ty === 'p' ? 'n' : 'p'
      S = { ...init(), b }; sel = -1; sync(); mark()
      const f: any = pcs.children.find((c: any) => c.userData.sq === 42), v: any = pcs.children.find((c: any) => c.userData.sq === 28)
      await cinematic(f, v, ty, wp(42), wp(28), false, FINISH[ty][i])
      if (ep !== A.epoch) return
      S = keep; busy = false; sync(); mark(); setPreview(false); setInfo(turnText()); setPhase('menu'); setGallery(true)
    }
    A.setSkin = async (i: number) => { const s = SKINS[i]; if (s.wood) { try { await loadWood() } catch { return } } sk = (s as any).std ? i : s.st; fx.cols = { w: s.w, b: s.b, ac: s.ac }; applySkin(s); mL.color.set(s.l || 0xe5cfa6); mD.color.set(s.d || 0x3a3a3d); mF.color.set(s.ac).multiplyScalar(.45)
      rig.tune(sc); board.visible = !s.wood; if (WOOD.board) { if (s.wood) sc.add(WOOD.board); else sc.remove(WOOD.board) } sync(); mark() }
    A.setGfx = (c: any) => { rig.apply(c); A.gfx = c; R.shadowMap.enabled = !!c.shadow; sun.shadow.mapSize.set(c.sm, c.sm); sun.shadow.bias = -.0004; if (sun.shadow.map) { (sun.shadow.map as any).dispose(); sun.shadow.map = null as any }
      sc.traverse((o: any) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: any) => { m.needsUpdate = true }) }); rig.tune(sc); resize() }
    A.setGfx(loadCfg())
    A.setBg = (i: number) => { A.bg = i; st.setBg(i); rig.tune(sc) }; A.setBg(0); A.setSkin(0)
    // Catatan: grafik TIDAK lagi diturunkan otomatis saat FPS turun — pilihan pemain selalu dipakai.
    let raf = 0, t0 = performance.now(); const tick = (n: number) => { raf = requestAnimationFrame(tick); const dt = Math.min((n - t0) / 1000, .05) * (A.ts ?? 1) * (A.skip ? 7 : 1); t0 = n
      if (A.dueling) return
      if (A.menu) orb.az += dt * .12; st.frame(dt); for (const g of pcs.children) if (!g.userData.busy) g.position.lerp(g.userData.to, 1 - Math.pow(.0005, dt))
      cam.position.copy(cin.on ? cin.pos : camPos()); if (st.shake > .003) { cam.position.x += (Math.random() - .5) * st.shake; cam.position.y += (Math.random() - .5) * st.shake; st.shake *= Math.pow(.01, dt) } cam.lookAt(cin.on ? cin.look : tgt)
      if (Math.abs(cam.fov - cin.fov) > .05) { cam.fov += (cin.fov - cam.fov) * Math.min(1, dt * 8); cam.updateProjectionMatrix() }
      rig.render(sc, cam) }
    A.loop = () => { A.dueling = false; resize() }; raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); A.offs?.forEach((f: any) => f()); A.ses?.close(); R.dispose() }
  }, [])
  useEffect(() => { api.current.dueling = phase === 'duel'; api.current.menu = phase === 'menu' }, [phase])
  useEffect(() => { const code = new URLSearchParams(location.search).get('room'); if (code) { setJoin(code); setMpOpen(true) } }, [])
  useEffect(() => { if (!match) return; const i = setInterval(() => setPing(api.current.ses?.ping || 0), 1500); return () => clearInterval(i) }, [match])
  const hold = (k: 'fire' | 'dash' | 'abil') => { const rel = () => { if (k === 'fire') { inp.fire = false; lp.current = null } }; return { onPointerDown: (e: any) => { e.preventDefault(); inp.fire = true; if (k === 'fire') lp.current = { x: e.clientX, y: e.clientY } }, onPointerMove: (e: any) => { if (k !== 'fire' || !lp.current) return; inp.lx += e.clientX - lp.current.x; inp.ly += e.clientY - lp.current.y; lp.current = { x: e.clientX, y: e.clientY } }, onPointerUp: rel, onPointerLeave: rel, onPointerCancel: rel, onContextMenu: (e: any) => e.preventDefault() } }

  return (<>
    <canvas ref={cv} />
    {phase === 'board' && !preview && <><div className="top serif" style={{ top: 'calc(66px + env(safe-area-inset-top,0px))' }}>{info}{match && <small className="vsline">{match.mode === 'normal' ? 'Biasa' : 'Duel'}: {match.me} ({match.white ? 'Putih' : 'Hitam'}) vs {match.foe}{ping ? ` · ${ping} ms` : ''}</small>}</div><div style={{ position: 'fixed', right: 12, top: 'calc(10px + env(safe-area-inset-top,0px))', display: 'flex', gap: 8 }}><button onClick={full}>⛶</button><button onClick={() => setGp(true)}>Grafik</button><button onClick={() => pickBg((bg + 1) % BGS.length)}>Latar</button><button onClick={() => pick((skin + 1) % SKINS.length)}>Model</button>{match && <button onClick={() => { if (confirm('Keluar dari pertandingan?')) api.current.leave() }}>Keluar</button>}{!match && !killing && <button onClick={() => { if (confirm('Kembali ke lobby? Permainan ini diulang dari awal.')) { api.current.newGame(); setPhase('menu') } }}>Lobby</button>}</div></>}
    {phase === 'menu' && !gp && !mpOpen && !gallery && <Lobby diff={diff} setDiff={(i: number) => { setDiff(i); api.current.diff = i }} spell={spell} setSpell={chooseSpell} skinName={SKINS[skin].n} nextSkin={() => pick((skin + 1) % SKINS.length)} bgName={BGS[bg].n} nextBg={() => pickBg((bg + 1) % BGS.length)} openGfx={() => setGp(true)} openSet={() => setSetOpen(true)} full={full} openMp={() => { au(); setMpOpen(true) }} openGallery={() => { au(); setGallery(true) }} mode={mode} setMode={setMode} start={() => { au(); api.current.mode = mode; api.current.newGame(); setPhase('board') }} />}
    {phase === 'menu' && mpOpen && <Multiplayer initialCode={join} initialMode={mode} spell={spell} setSpell={chooseSpell} bg={bg} onBg={pickBg} openGfx={() => setGp(true)} openSet={() => setSetOpen(true)} onStart={(s: Session, m: any) => { au(); api.current.startMatch(s, m) }} onBack={() => { setMpOpen(false); setJoin(''); history.replaceState(null, '', location.pathname) }} />}
    {phase === 'menu' && gallery && <div className="ov gal"><h1 className="serif">Galeri Kill</h1><p>30 animasi kill: 5 untuk tiap bidak.</p><div className="galgrid">{Object.keys(TITAN_NAMES).map(t => <div key={t}><b className="serif">{NAME[t]}</b>{TITAN_NAMES[t].map((n, j) => <button key={n} onClick={() => api.current.preview(t, j)}>{n}</button>)}</div>)}</div><button onClick={() => setGallery(false)}>Tutup</button></div>}
    {killing && <button className="skip" onClick={() => { api.current.skip = true }}>Lewati ⏭</button>}
    {phase === 'vs' && <div className="vs serif"><div className="a">{NAME[vs[0]]}</div><div className="b">{NAME[vs[1]]}</div><div className="vsm serif">Vs</div></div>}
    {phase === 'duel' && <>
      <div className="hud"><div className="hb"><b>{match ? match.me : 'KAMU'} · {NAME[pt]}</b><div className="bar"><i style={{ width: hud.hp * 100 + '%' }} /></div><span>{hud.hpv} / {KIT[pt].hp}</span></div><div className="hb e"><b>{match ? match.foe : 'LAWAN'} · {NAME[et]}</b><div className="bar e"><i style={{ width: hud.ehp * 100 + '%' }} /></div><span>{hud.ehpv} / {KIT[et].hp}</span></div></div>
      <div className="top serif" style={{ top: 'calc(74px + env(safe-area-inset-top,0px))' }}>{hud.msg}</div><div className={'cross' + (hud.hit ? ' hit' : '')} />{hud.hurt && <div className="hurt" />}{hud.big && <div className="big serif">{hud.big}</div>}
      <div className="skills"><button className="atk" {...hold('fire')}>Serang</button>{[...KIT[pt].sk, SPELLS[spell]].map((k: any, i: number) => <button key={i} className={'s' + i} title={k.n} onPointerDown={e => { e.preventDefault(); inp.cast = i }}>{k.i}<small>{'QERF'[i]}</small>{hud.cd[i] > 0 && <b>{hud.cd[i]}</b>}</button>)}</div>
      <button className="pz" onClick={() => { ctl.paused = true }}>⏸</button>
      <button className="jmp" onPointerDown={e => { e.preventDefault(); inp.jump = true }}>⤒<small>Lompat</small></button>
      <button className={'run' + (run ? ' on' : '')} onPointerDown={e => { e.preventDefault(); inp.run = !inp.run; setRun(inp.run) }}>🏃<small>Lari</small></button>
      {hud.hurt && <div className="dir" style={{ transform: `rotate(${hud.dir}rad)` }} />}
      {hud.paused && !setOpen && <div className="ov" style={{ zIndex: 25 }}><h1 className="serif" style={{ fontSize: 44 }}>{match ? 'Menu' : 'Jeda'}</h1>{match && <p>Duel online tetap berjalan.</p>}<button onClick={() => { ctl.paused = false }}>Lanjut</button><button onClick={() => setSetOpen(true)}>Pengaturan</button><button onClick={() => { ctl.quit = true; ctl.paused = false }}>Menyerah</button></div>}
      <Stick /></>}
    {setOpen && <Settings o={opt} set={(o: any) => { setOpt(o); saveOpt(o) }} close={() => setSetOpen(false)} />}
    {gp && <GfxPanel c={gfx} set={setG} close={() => setGp(false)} />}
    <div className={'lb t' + (cine ? ' on' : '')} /><div className={'lb b' + (cine ? ' on' : '')} />{cine && cine.n && <div key={cine.n + cine.sub} className={'cut' + (cine.low ? ' low' : '')}><i /><b className="serif">{cine.n}</b><u>{cine.sub}</u></div>}<div id="lines" className="lines" /><div id="flash" className="flash" />
    {match && note && phase !== 'duel' && phase !== 'vs' && !killing && <div className="ov" style={{ zIndex: 22 }}><h1 className="serif" style={{ fontSize: 40 }}>Lawan keluar</h1><p>{note}</p><button onClick={() => { api.current.leave(); setMpOpen(true) }}>Kembali ke multiplayer</button><button onClick={() => api.current.leave()}>Ke lobby utama</button></div>}
    {phase === 'end' && !note && <div className="ov"><h1 className="serif">{drawn ? 'Remis' : won ? 'Skakmat' : 'Rajamu jatuh'}</h1><p>{drawn ? drawn : match ? (won ? `Raja ${match.foe} tumbang.` : `${match.foe} menjatuhkan rajamu.`) : won ? 'Raja hitam tumbang.' : 'Bot menjatuhkan rajamu.'}</p>
      {match ? <><button disabled={again.me} onClick={() => api.current.rematch()}>{again.me ? 'Menunggu lawan…' : again.them ? 'Lawan ngajak lagi: terima' : 'Main lagi (tukar warna)'}</button><button onClick={() => api.current.leave()}>Keluar room</button></>
        : <><button onClick={() => { api.current.newGame(); setPhase('board') }}>Main lagi</button><button onClick={() => { api.current.newGame(); setPhase('menu') }}>Ke lobby</button></>}</div>}
  </>)
}
// joystick kiri untuk layar sentuh
function Stick() {
  const o = useRef<any>(null)
  return <div className="stick" style={{ position: 'fixed', left: 0, bottom: 0, width: '45%', height: '55%', touchAction: 'none' }}
    onTouchStart={e => { const t = e.changedTouches[0]; o.current = { x: t.clientX, y: t.clientY } }}
    onTouchMove={e => { if (!o.current) return; const t = e.changedTouches[0], k = (v: number) => Math.max(-1, Math.min(1, v / 50)); inp.mx = k(t.clientX - o.current.x); inp.mz = k(t.clientY - o.current.y) }}
    onTouchEnd={() => { inp.mx = inp.mz = 0 }} onTouchCancel={() => { inp.mx = inp.mz = 0 }} />
}

function GfxPanel({ c, set, close }: any) {
  const T = [['shadow', 'Bayangan'], ['bloom', 'Bloom / cahaya'], ['env', 'Refleksi'], ['vig', 'Vinyet & warna']]
  const [fps, setFps] = useState(0)
  useEffect(() => { let n = 0, t0 = performance.now(), id = 0; const f = (t: number) => { n++; if (t - t0 > 500) { setFps(Math.round(n * 1000 / (t - t0))); n = 0; t0 = t } id = requestAnimationFrame(f) }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id) }, [])
  return <div className="ov" style={{ zIndex: 40 }}><h1 className="serif" style={{ fontSize: 44 }}>Grafik</h1>
    <div className="sk">{PRESETS.map(p => <button key={p.n} className={c.n === p.n ? 'on' : ''} onClick={() => set({ ...p })}>{p.n}</button>)}</div>
    <div className="sk">{T.map(([k, l]) => <button key={k} className={c[k] ? 'on' : ''} onClick={() => set({ ...c, n: 'Kustom', [k]: !c[k] })}>{l}</button>)}</div>
    <div className="sk">{[.75, 1, 1.5, 2].map(r => <button key={r} className={c.pr === r ? 'on' : ''} onClick={() => set({ ...c, n: 'Kustom', pr: r })}>Resolusi ×{r}</button>)}</div>
    <p style={{ fontSize: 13 }}>FPS sekarang: <b>{fps || '…'}</b>. Setelan ini tidak akan diturunkan otomatis. Kalau patah-patah, turunkan ke Tinggi atau Sedang.</p><p style={{ fontSize: 13 }}>Drag layar untuk memutar kamera, scroll / cubit untuk zoom.</p><button onClick={close}>Tutup</button></div>
}
