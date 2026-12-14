# AGENTS.md — Al-Quran Digital (`mungxbt`)

Panduan konteks proyek untuk AI coding agent agar bisa langsung melanjutkan pekerjaan dengan konsisten dari perangkat mana pun setelah `git pull`.

## 1. Ringkasan Proyek & Tech Stack
- **Aplikasi**: Al-Quran Digital (`quran.mungxbt.site`) — mushaf interaktif dengan estetika *Apple-inspired* + **Liquid Glass** (WebGL/Three.js).
- **Stack**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons, Three.js, `@ui-sdk/core`, `@ui-sdk/react`.
- **Deploy**: Vercel (`vercel.json` SPA rewrite ke `/index.html`).
- **Backend / Auth**: Supabase REST & Google OAuth via `fetch` langsung di `src/lib/supabase.ts`.

## 2. Perintah Utama
```bash
npm run dev      # Jalankan dev server Vite
npm run build    # Type-check (tsc -b) + production build (wajib lolos sebelum commit)
npm run lint     # Jalankan oxlint
```

## 3. Peta File Penting
- `src/App.tsx` — Shell utama, navbar global (aksara Sunda `ᮙᮥᮀ`, tombol *Lanjut Baca*, toggle tema, dropdown profil `GlassMenu`, panduan), sidebar navigasi (Surah / Juz / Tema / Simpan + *smart jump* seperti `baqarah 255`), pembaca surah (Terjemah, Latin, Tajwid + popup aturan tajwid), audio engine & *comfort-zone auto-scroll*.
- `src/components/AudioPlayerBar.tsx` — Floating player bar dengan rim *mini-spectrum* prismatik (`.player-spectrum-ring`), 5 Qari, mode ulangi (`off`/`ayat`/`surah`), dan badge **`Word Sync`** untuk qari yang mendukung timestamp kata.
- `src/components/ShareAyatModal.tsx` — Modal Bagikan Ayat 2 kolom (*Liquid Glass*) dengan generator PNG HD (`9:16`, `4:5`, `1:1`), 4 tema (*Obsidian*, *Porcelain*, *Mushaf*, *Emerald*), RTL auto-fit font `LPMQ IsepMisbah`, unduh, salin gambar, & Web Share API.
- `src/components/ProfileView.tsx` — Halaman *Activity & Statistik* (*Liquid Glass*): ring progres mushaf keseluruhan (`6.236` ayat), 4 KPI card, heatmap 26 pekan (anchor pekan berjalan), grafik 14 hari, 12 pencapaian, progres per surah + pencarian, kartu share HD (`1440×840`), dan kartu **Reset ke Default** (`GlassSlideToConfirm`).
- `src/components/liquid-glass/` — Library komponen Liquid Glass vendored (`GlassCard`, `GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassMenu`, `GlassButtonGroup`, `GlassSlideToConfirm`, dll.).
- `src/lib/wordSync.ts` — Fetcher & cache kata + timestamp milidetik per kata dari Quran.com API v4.
- `src/lib/tajweed.ts` — Parser kode tajwid (`alquran.cloud` `[code[text]` & Quran.com v4 `<rule class=...>`) ke `<span>` berwarna interaktif.
- `src/lib/supabase.ts` — Google OAuth, load/save progres, statistik profil (perbandingan tanggal lokal `YYYY-MM-DD`), dan `resetAllUserProgress()`.
- `src/data/quranData.ts` & `src/data/temaDb.ts` — Metadata 114 surah, 30 juz, 15 hukum tajwid, 12 pencapaian, dan 58 tema tematik.
- `public/font/LPMQ IsepMisbah.ttf` — Font mushaf resmi LPMQ Kemenag (di-preload di `index.html` & didefinisikan di `src/index.css`).

## 4. Aturan Desain, Copywriting & Jebakan Teknis (Penting!)
1. **Warna & Mode**:
   - Light mode: canvas `#f5f5f7`, kartu ayat `#ffffff`, aksen `#0071E3`.
   - Dark mode: canvas `#000000`, kartu ayat `#161617`, aksen `#2997FF`.
2. **Jebakan `GlassCard` di Light Mode**:
   - `GlassLayer` (WebGL) mengambil sampel luminansi piksel di belakang kartu. Jika `GlassCard` berada di atas overlay modal gelap (`bg-black/55`), kartu akan otomatis berubah jadi dark glass meski sedang Light Mode.
   - **Solusi wajib untuk modal**: pakai backdrop lembut di light mode (`bg-black/25 dark:bg-black/60`) dan kunci `GlassCard` dengan `optics={dark ? undefined : { tintColor: "#ffffff", borderColor: "#000000", borderAlpha: 0.08, borderWidth: 1 }}` + `bg-white/95 dark:bg-transparent`.
   - Jangan memberi tint warna ke `GlassCard` di `AudioPlayerBar` (shader `saturation: 1.5` membuat abu-abu tampak kebiruan); biarkan kaca putih bersih dan gunakan `.player-spectrum-ring` untuk pemisah visual.
3. **Jangan pakai `GlassBadge` untuk label statis**:
   - `GlassBadge` di repo ini adalah komponen *marquee / running text* biru berlebar tetap. Gunakan `<span>` pill biasa untuk badge status statis.
4. **Copywriting UI**:
   - Bahasa UI utama adalah **Bahasa Indonesia**.
   - **Jangan menyebut nama "Supabase" atau "RLS"** di teks yang terlihat user — gunakan istilah **"cloud"**.
   - Untuk fitur highlight bacaan per kata, gunakan label **`Word Sync`** (jangan gunakan kata "Karaoke").
5. **Audio & Word Sync**:
   - Qari dengan **Word Sync** (Quran.com v4 `chapter_recitations?segments=true`): **Mishary Rashid Alafasy** (`recitationId: 7`) dan **Abu Bakr Ash-Shaatree** (`recitationId: 4`).
   - Qari lain (**Yasser Al-Dosari**, **Nasser Al-Qatami** via EveryAyah, **Ibi Idris** via `archive.org` full surah) berjalan dengan fallback per-ayat / full-surah tanpa word sync.
   - Pastikan auto-scroll ayat aktif selalu memakai `scrollAyatIntoComfortZone()` (dengan `pb-48` saat player aktif) agar ayat tidak ketutup `AudioPlayerBar`.
6. **Canvas Typography**:
   - Selalu tunggu `document.fonts.ready` sebelum menggambar ke `<canvas>`, set `ctx.direction = "rtl"` untuk teks Arab `LPMQ IsepMisbah` dengan line-height `~2.1×`, dan sertakan `"Noto Sans Sundanese"` untuk watermark `ᮙᮥᮀ`.

## 5. Aturan Git & Workflow
- Repo ini belum memakai `.gitignore` untuk `dist/` & cache `node_modules/` — **jangan pernah `git add -A`**. Stage hanya file source (`src/`, `public/`, `index.html`, `AGENTS.md`, dll.).
- Selalu jalankan `npm run build` dan pastikan lolos tanpa error TypeScript/Vite sebelum commit & push.
