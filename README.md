# Gambit Arena: Catur FPS 3D
Catur biasa, tapi setiap tangkapan diselesaikan lewat duel tembak orang pertama.
Next.js 14 + three.js r128. Jalankan: `npm install && npm run dev`. Deploy: push ke GitHub, import di Vercel.

## Multiplayer (online 1 lawan 1)
1. Pemain A: **Multiplayer → Buat Room**, lalu kirim kode 5 karakter (atau tombol **Bagikan link**).
2. Pemain B: **Multiplayer → Gabung** dan ketik kodenya (atau buka link `?room=KODE`).
3. A memilih mode (Biasa / Duel), B tekan **Saya siap**, A tekan **Mulai pertandingan**.

Langkah catur, duel FPS, item, dan hasil duel tersinkron. Host (pembuat room) menjadi penentu hasil duel.
Uji di satu komputer: buka dua jendela berdampingan (jangan diminimalkan).

Koneksi memakai [PeerJS](https://peerjs.com) (WebRTC): server publiknya hanya untuk mempertemukan dua browser, tanpa server sendiri.
Sebagian jaringan (sering terjadi di data seluler / Wi‑Fi kantor) memblokir koneksi langsung. Untuk itu pasang TURN server
(layanan TURN atau coturn sendiri), lalu isi di `.env.local` / Environment Variables Vercel dan build ulang:
```
NEXT_PUBLIC_TURN_URL=turn:host:80,turns:host:443
NEXT_PUBLIC_TURN_USER=...
NEXT_PUBLIC_TURN_PASS=...
```
Catatan: nilai `NEXT_PUBLIC_*` terlihat di browser; pakai kredensial yang dibatasi.

## Mode permainan (lawan bot & multiplayer)
- **Biasa:** catur standar tanpa duel. Tiap makan bidak langsung diputar animasi kill. Ada skak, skakmat, pat, en passant,
  remis materi tidak cukup, pengulangan tiga kali, dan 50 langkah. Promosi pion otomatis jadi ratu.
- **Duel:** tiap makan bidak diadu lewat duel FPS. Raja harus benar-benar dimakan (tidak ada aturan skakmat / en passant).

## Animasi kill
Tiap tangkapan: pembuka, 2 jurus, lalu **pemanggilan titan 3D** (`lib/game/titans.ts`). Lihat semuanya di **Galeri animasi kill** di lobby.

| Bidak | Titan |
|---|---|
| Pion | Ksatria Raksasa, Pedang Surgawi |
| Kuda | Kavaleri Api, Naga Zamrud |
| Menteri | Seraphim, Naga Arkana |
| Benteng | Golem Benteng, Meteor Benteng |
| Ratu | Phoenix Abadi, Teratai Kristal |
| Raja | Naga Emas, Raja Raksasa |

## Struktur
```
lib/engine/chess.ts    aturan catur
lib/game/models3d.ts   model 3D prosedural (ksatria, naga, golem, phoenix, dll.)
lib/game/titans.ts     adegan pemanggilan titan
lib/game/fx3d.ts       efek 3D (bola api, gelombang kejut, serpihan, kawah, gerbang)
lib/game/finishers.ts  60 animasi kill
lib/game/duel.ts       arena FPS, skill, AI, sinkronisasi online
lib/game/gfx.ts        preset grafik, bloom, MSAA
lib/net/session.ts     room & koneksi P2P
components/Game.tsx    papan 3D, giliran, bot, alur duel
components/Multiplayer.tsx  lobby multiplayer
```
Grafik yang dipilih pemain tidak diturunkan otomatis lagi.

Tekstur efek di `public/vfx/`: VFX Essentials Free (r1nzl3rrr), Pixel Dreamer Studio, dan Kenney (CC0).
Boleh dipakai di game, tapi tekstur VFX Essentials / Pixel Dreamer tidak boleh disebar ulang sebagai paket tekstur.
