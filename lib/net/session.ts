// Koneksi P2P dua pemain lewat PeerJS. Host membuat room (kode 5 karakter), tamu masuk pakai kode.
// Server PeerJS cloud hanya dipakai untuk "berkenalan"; data game langsung antar browser (WebRTC).
export type Msg = { t: string;[k: string]: any }
const PREFIX = 'gambit-arena-v1-', ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const makeCode = () => Array.from({ length: 5 }, () => ABC[Math.random() * ABC.length | 0]).join('')
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5)

// STUN gratis bawaan. TURN opsional (perlu untuk sebagian jaringan seluler/kantor): isi NEXT_PUBLIC_TURN_* di .env
const options = () => {
  const iceServers: any[] = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }]
  const url = process.env.NEXT_PUBLIC_TURN_URL
  if (url) iceServers.push({ urls: url.split(',').map(u => u.trim()), username: process.env.NEXT_PUBLIC_TURN_USER, credential: process.env.NEXT_PUBLIC_TURN_PASS })
  return { config: { iceServers, sdpSemantics: 'unified-plan' } }
}

export const netError = (e: any) => {
  const t = e?.type || e?.message
  if (t === 'peer-unavailable') return 'Room tidak ditemukan. Cek lagi kodenya.'
  if (t === 'timeout') return 'Tidak bisa tersambung. Jaringan salah satu pemain mungkin memblokir koneksi langsung (coba Wi‑Fi lain, atau pasang TURN).'
  if (t === 'browser-incompatible') return 'Browser ini tidak mendukung WebRTC.'
  return 'Gagal menghubungi server room. Periksa internet lalu coba lagi.'
}

export class Session {
  peer: any = null; conn: any = null; host = false; code = ''; ping = 0; dead = false
  private subs: Record<string, ((m: Msg) => void)[]> = {}
  private box: Msg[] = []
  private lostFns: (() => void)[] = []
  private hb: any = null
  private seen = 0

  private async lib(): Promise<any> { const m: any = await import('peerjs'); return m.default || m.Peer }

  private open(Peer: any, id?: string): Promise<any> {
    return new Promise((res, rej) => {
      const p = id ? new Peer(id, options()) : new Peer(options())
      const t = setTimeout(() => { p.destroy(); rej(new Error('timeout')) }, 12000)
      p.on('open', () => { clearTimeout(t); res(p) })
      p.on('error', (e: any) => { clearTimeout(t); rej(e) })
    })
  }

  async create(): Promise<string> {
    const Peer = await this.lib(); this.host = true
    for (let i = 0; ; i++) {
      const code = makeCode()
      try { this.peer = await this.open(Peer, PREFIX + code); this.code = code; break }
      catch (e: any) { if (e?.type !== 'unavailable-id' || i >= 3) throw e }
    }
    this.peer.on('connection', (c: any) => {
      if (this.conn && this.conn.open && !this.dead) { c.on('open', () => { c.send({ t: 'full' }); setTimeout(() => c.close(), 700) }); return }
      this.attach(c)
    })
    this.peer.on('disconnected', () => { if (this.peer && !this.peer.destroyed) try { this.peer.reconnect() } catch { } })
    return this.code
  }

  async join(code: string): Promise<void> {
    const Peer = await this.lib(); this.host = false; this.code = code
    this.peer = await this.open(Peer)
    const c = this.peer.connect(PREFIX + code, { reliable: true, serialization: 'json' })
    this.attach(c)
    await new Promise<void>((res, rej) => {
      const t = setTimeout(() => rej(new Error('timeout')), 15000)
      c.on('open', () => { clearTimeout(t); res() })
      this.peer.on('error', (e: any) => { clearTimeout(t); rej(e) })
    })
  }

  // pasang pendengar pada koneksi (dipakai host & tamu)
  private attach(c: any) {
    this.conn = c; this.dead = false; this.box = []; this.seen = Date.now()
    c.on('open', () => { this.seen = Date.now() })
    c.on('data', (m: Msg) => this.recv(m))
    c.on('close', () => { if (this.conn === c) this.lose() })
    c.on('error', () => { if (this.conn === c) this.lose() })
    clearInterval(this.hb)
    this.hb = setInterval(() => {
      if (this.conn?.open) { this.send({ t: 'ping', at: Date.now() }); if (Date.now() - this.seen > 15000) this.lose() }
    }, 2000)
  }

  private recv(m: Msg) {
    this.seen = Date.now()
    if (!m || typeof m.t !== 'string') return
    if (m.t === 'ping') return this.send({ t: 'pong', at: m.at })
    if (m.t === 'pong') { this.ping = Math.max(0, Date.now() - m.at); return }
    if (m.t === 'bye') return this.lose()
    const s = this.subs[m.t]
    if (s?.length) s.slice().forEach(f => f(m))
    else if (m.t !== 'ds') { this.box.push(m); if (this.box.length > 120) this.box.shift() } // simpan sampai ada yang mendengarkan
  }

  send(m: Msg) { if (this.conn?.open) try { this.conn.send(m) } catch { } }

  on(type: string, f: (m: any) => void) {
    (this.subs[type] = this.subs[type] || []).push(f)
    const queued = this.box.filter(m => m.t === type); this.box = this.box.filter(m => m.t !== type); queued.forEach(f)
    return () => { this.subs[type] = (this.subs[type] || []).filter(x => x !== f) }
  }

  onLost(f: () => void) {
    this.lostFns.push(f); if (this.dead) f()
    return () => { this.lostFns = this.lostFns.filter(x => x !== f) }
  }

  private lose() {
    if (this.dead) return
    this.dead = true; clearInterval(this.hb)
    const c = this.conn; this.conn = null; try { c?.close() } catch { }
    this.lostFns.slice().forEach(f => f())
  }

  close() {
    clearInterval(this.hb); this.lostFns = []; this.subs = {}
    this.send({ t: 'bye' })
    const p = this.peer; this.peer = null; this.conn = null; this.dead = true
    setTimeout(() => { try { p?.destroy() } catch { } }, 250)
  }
}
