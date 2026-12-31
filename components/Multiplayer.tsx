'use client'
import { useEffect, useRef, useState } from 'react'
import { Session, cleanCode, netError } from '../lib/net/session'
import { SPELLS } from '../lib/game/kits'
import { BGS } from '../lib/game/backgrounds'
import { au } from '../lib/game/audio'
import ModePick, { Mode } from './ModePick'

type Seat = { name: string; spell: number; ready: boolean }
type Room = { mode: Mode; hostWhite: boolean; bg: number; host: Seat; guest: Seat | null }

// Lobby khusus multiplayer: buat / gabung room pakai kode, pilih spell, siap, lalu mulai.
export default function Multiplayer({ initialCode, initialMode, spell, setSpell, bg, onBg, openGfx, openSet, onStart, onBack }: any) {
  const [name, setName] = useState<string>(() => { try { return localStorage.getItem('ga_name') || '' } catch { return '' } })
  const [code, setCode] = useState<string>(cleanCode(initialCode || ''))
  const [busy, setBusy] = useState(''), [err, setErr] = useState(''), [room, setRoom] = useState<Room | null>(null)
  const [ping, setPing] = useState(0), [copied, setCopied] = useState('')
  const ses = useRef<Session | null>(null), rm = useRef<Room | null>(null), offs = useRef<(() => void)[]>([]), handed = useRef(false)

  const nick = () => {
    const n = (name.trim() || 'Pemain ' + (100 + (Math.random() * 900 | 0))).slice(0, 14)
    try { localStorage.setItem('ga_name', n) } catch { }
    setName(n); return n
  }
  const show = (r: Room | null) => { rm.current = r; setRoom(r) }
  const push = (r: Room) => { show(r); ses.current?.send({ t: 'room', room: r }) } // host: sumber kebenaran room
  const cleanup = () => { offs.current.forEach(f => f()); offs.current = [] }
  const reset = (msg = '') => { cleanup(); ses.current?.close(); ses.current = null; show(null); setBusy(''); setErr(msg) }
  const start = (match: any) => { if (handed.current) return; handed.current = true; cleanup(); onStart(ses.current, match) }

  useEffect(() => () => { cleanup(); if (!handed.current) ses.current?.close() }, [])
  useEffect(() => { const i = setInterval(() => setPing(ses.current?.ping || 0), 1000); return () => clearInterval(i) }, [])

  const create = async () => {
    au(); setErr(''); setBusy('Membuat room…')
    const s = new Session(); ses.current = s
    try { await s.create() } catch (e) { return reset(netError(e)) }
    if (ses.current !== s) return s.close()
    show({ mode: initialMode || 'duel', hostWhite: true, bg, host: { name: nick(), spell, ready: true }, guest: null }); setBusy('')
    offs.current = [
      s.on('hello', m => push({ ...rm.current!, guest: { name: String(m.name || 'Tamu').slice(0, 14), spell: m.spell | 0, ready: false } })),
      s.on('pref', m => { const r = rm.current!; if (r.guest) push({ ...r, guest: { ...r.guest, spell: m.spell ?? r.guest.spell, ready: m.ready ?? r.guest.ready } }) }),
      s.onLost(() => { if (rm.current?.guest) show({ ...rm.current, guest: null }) })
    ]
  }

  const join = async () => {
    au()
    const c = cleanCode(code)
    if (c.length !== 5) return setErr('Kode room terdiri dari 5 karakter.')
    setErr(''); setBusy('Menyambungkan ke room ' + c + '…')
    const s = new Session(); ses.current = s
    try { await s.join(c) } catch (e) { return reset(netError(e)) }
    if (ses.current !== s) return s.close()
    offs.current = [
      s.on('room', m => { setBusy(''); if (rm.current?.bg !== m.room.bg) onBg(m.room.bg); show(m.room) }),
      s.on('full', () => reset('Room sudah penuh.')),
      s.on('start', m => start(m.match)),
      s.onLost(() => reset('Host menutup room atau koneksi terputus.'))
    ]
    s.send({ t: 'hello', name: nick(), spell })
  }

  const host = !!ses.current?.host
  // ubah pilihan sendiri (spell / siap)
  const mine = (patch: Partial<Seat>) => {
    const r = rm.current!
    if (host) return push({ ...r, host: { ...r.host, ...patch } })
    show({ ...r, guest: { ...r.guest!, ...patch } }); ses.current!.send({ t: 'pref', ...patch })
  }
  const hostStart = () => {
    const r = rm.current!
    if (!r.guest?.ready) return
    const match = { gid: 1 + (Math.random() * 1e6 | 0), mode: r.mode, hostWhite: r.hostWhite, bg: r.bg, names: { host: r.host.name, guest: r.guest.name }, spells: { host: r.host.spell, guest: r.guest.spell } }
    ses.current!.send({ t: 'start', match }); start(match)
  }
  const link = () => `${location.origin}${location.pathname}?room=${ses.current?.code}`
  const copy = async (text: string, what: string) => { try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(''), 1600) } catch { setCopied('gagal') } }
  const share = async () => {
    if (!(navigator as any).share) return copy(link(), 'link')
    try { await (navigator as any).share({ title: 'Gambit Arena', text: `Ayo duel catur FPS! Kode room: ${ses.current?.code}`, url: link() }) } catch { }
  }

  const header = (back: () => void, label: string) => <header>
    <button onClick={back}>← {label}</button>
    <div><button onClick={openGfx}>Grafik</button><button onClick={openSet}>Suara</button></div>
  </header>

  if (!room) return <div className="mp">
    {header(() => { reset(); onBack() }, 'Lobby utama')}
    <h1 className="serif">Main Bareng</h1>
    <p className="lead">Catur online 1 lawan 1. Main biasa, atau rebutan petak lewat duel FPS.</p>
    <label className="field">Nama kamu<input value={name} maxLength={14} placeholder="mis. Raka" onChange={e => setName(e.target.value)} /></label>
    <div className="mpcols">
      <section className="light">
        <h2 className="serif">Buat room</h2>
        <p>Kamu dapat kode 5 karakter. Kirim ke temanmu.</p>
        <button className="go serif" disabled={!!busy} onClick={create}>Buat Room</button>
      </section>
      <section className="dark">
        <h2 className="serif">Gabung room</h2>
        <input className="codein" aria-label="Kode room" value={code} placeholder="KODE" maxLength={5} autoCapitalize="characters" autoComplete="off" spellCheck={false}
          onChange={e => setCode(cleanCode(e.target.value))} onKeyDown={e => { if (e.key === 'Enter') join() }} />
        <button className="go serif" disabled={!!busy || code.length !== 5} onClick={join}>Gabung</button>
      </section>
    </div>
    {busy && <p className="status">{busy}</p>}
    {err && <p className="err" role="alert">{err}</p>}
  </div>

  const roomCode = ses.current?.code || ''
  const seat = (p: Seat | null, white: boolean, isMe: boolean, label: string) => <div className={'seat ' + (white ? 'w' : 'b')}>
    <span className="side">{white ? '♔ Putih' : '♚ Hitam'}</span>
    {p ? <>
      <b className="serif">{p.name}{isMe && <small> (kamu)</small>}</b>
      <span>{SPELLS[p.spell]?.i} {SPELLS[p.spell]?.n}</span>
      <em className={p.ready ? 'ok' : ''}>{label}</em>
    </> : <><b className="serif wait">Menunggu lawan…</b><span>Bagikan kodenya</span></>}
  </div>
  const hostSeat = seat(room.host, room.hostWhite, host, 'Host')
  const guestSeat = seat(room.guest, !room.hostWhite, !host, room.guest?.ready ? 'Siap' : 'Belum siap')
  const me = host ? room.host : room.guest

  return <div className="mp">
    {header(() => reset(), 'Keluar room')}
    <div className="codebox">
      <span>Kode room{ping ? ` · ${ping} ms` : ''}</span>
      <div className="tiles">{roomCode.split('').map((ch, i) => <b key={i} className={i % 2 ? 'd' : 'l'}>{ch}</b>)}</div>
      <div className="row"><button onClick={() => copy(roomCode, 'kode')}>{copied === 'kode' ? 'Tersalin ✓' : 'Salin kode'}</button><button onClick={share}>{copied === 'link' ? 'Link tersalin ✓' : 'Bagikan link'}</button></div>
    </div>
    <div className="seats">{room.hostWhite ? <>{hostSeat}<i className="serif">vs</i>{guestSeat}</> : <>{guestSeat}<i className="serif">vs</i>{hostSeat}</>}</div>
    <div className="opts">
      <h2 className="serif">Mode</h2>
      <ModePick value={room.mode} disabled={!host} onChange={v => { const r = rm.current!; if (v !== r.mode) push({ ...r, mode: v, guest: r.guest && { ...r.guest, ready: false } }) }} />
      {!host && <p className="hint">Mode dipilih host.</p>}
      {room.mode === 'duel' && <>
        <h2 className="serif">Battle spell kamu</h2>
        <div className="row">{SPELLS.map((s, i) => <button key={s.n} className={me?.spell === i ? 'on' : ''} onClick={() => { setSpell(i); mine({ spell: i }) }}><i>{s.i}</i>{s.n}</button>)}</div>
      </>}
      {host
        ? <div className="row">
          <button onClick={() => { const b = (rm.current!.bg + 1) % BGS.length; onBg(b); push({ ...rm.current!, bg: b }) }}>Arena: {BGS[room.bg]?.n}</button>
          <button onClick={() => push({ ...rm.current!, hostWhite: !rm.current!.hostWhite })}>⇄ Tukar warna</button>
        </div>
        : <p className="hint">Arena dipilih host: {BGS[room.bg]?.n}</p>}
      {host
        ? <button className="go serif" disabled={!room.guest?.ready} onClick={hostStart}>{!room.guest ? 'Menunggu lawan' : room.guest.ready ? 'Mulai pertandingan' : 'Lawan belum siap'}</button>
        : <button className={'go serif' + (me?.ready ? ' ready' : '')} onClick={() => mine({ ready: !me?.ready })}>{me?.ready ? 'Siap ✓ (tunggu host)' : 'Saya siap'}</button>}
    </div>
    {err && <p className="err">{err}</p>}
  </div>
}
