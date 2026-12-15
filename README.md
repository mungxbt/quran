# Al-Quran Digital — `mungxbt`

Mushaf Al-Quran Digital interaktif dengan estetika *Apple-inspired* dan komponen **Liquid Glass** (WebGL/Three.js), dirancang agar nyaman dibaca di desktop maupun perangkat mobile.

🌐 **Live**: [quran.mungxbt.site](https://quran.mungxbt.site)

---

## Fitur Utama

### Mushaf & Navigasi
- **114 Surah · 30 Juz · 6.236 Ayat** dengan font mushaf resmi **LPMQ IsepMisbah** (Kemenag RI).
- **Tajwid Warna Interaktif**: ketuk huruf bertajwid untuk melihat penjelasan hukum bacaannya, plus panduan 15 warna tajwid.
- **Terjemahan Bahasa Indonesia & Transliterasi Latin** yang bisa dinyalakan/dimatikan kapan saja.
- **Navigasi Cepat**: tab *Surah*, *Juz*, *58 Tema Tematik*, *Simpan (Bookmark)*, serta **Smart Jump** langsung ke ayat tertentu (contoh: `baqarah 255` atau `2 255`) lengkap dengan animasi sorotan ayat tujuan.

### Audio Murottal & Word Sync
- **5 Pilihan Qari** (Mishary Rashid Alafasy, Yasser Al-Dosari, Nasser Al-Qatami, Abu Bakr Ash-Shaatree, dan Ibi Idris mode *Full Surah*).
- **Word Sync**: sorotan bacaan per kata secara presisi berbasis timestamp milidetik (untuk Mishary Rashid Alafasy & Abu Bakr Ash-Shaatree) yang tetap kompatibel dengan pewarnaan tajwid.
- **Comfort-Zone Auto-Scroll**: ayat yang sedang dibaca otomatis diposisikan nyaman di tengah layar tanpa tertutup toolbar atas maupun floating player bawah.
- Kontrol **Repeat 1 Ayat**, **Repeat 1 Surah**, **Auto-Next**, serta floating player Liquid Glass berbingkai *mini-spectrum* prismatik.

### Dzikir Pagi, Petang & Tasbih Digital
- **Tasbih Digital Interaktif**: tombol bundar taktil dengan ring **33 manik**, target `33× / 99× / 100× / ∞`, shortcut tombol `Space`, efek suara klik lembut (Web Audio API), getar haptic, serta pengaturan *morphing* (`GlassPopover` + iOS `Switch`).
- **Keutamaan & Dalil Shahih**: kartu carousel yang bisa di-swipe berisi 33 keutamaan dzikir beserta sumber rujukannya.
- **Dzikir Pagi & Petang**: ketuk kartu untuk menghitung bacaan harian dengan progress bar sesi dan *Reset Semua* (`GlassSlideToConfirm`).

### Bagikan Ayat (HD Card Generator)
- Generator kartu ayat beresolusi tinggi (`9:16` Story, `4:5` Feed, `1:1` Square) dengan **4 tema editorial** (*Obsidian*, *Porcelain*, *Mushaf*, *Emerald*).
- Penyesuaian ukuran font Arab RTL otomatis (*auto-fit*) agar harakat tetap rapi dan tidak terpotong, lengkap dengan **Unduh PNG**, **Salin Gambar**, dan **Web Share API**.

### Activity, Statistik & Sinkronisasi Cloud
- **Multi-Surah Lanjut Baca**: menyimpan posisi terakhir per surah dan otomatis merapikan surah yang telah selesai dilanjutkan ke surah berikutnya.
- **Dashboard Statistik**: ring progres mushaf keseluruhan, streak harian, heatmap aktivitas 26 pekan, grafik batang 14 hari, 12 pencapaian, progres per surah + pencarian, serta generator **Kartu Pencapaian HD**.
- **Sinkronisasi Lintas Perangkat** (Google OAuth) & **Reset ke Default** dengan konfirmasi geser (`GlassSlideToConfirm`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI & Visual**: Liquid Glass WebGL (`Three.js`, `@ui-sdk/core`, `@ui-sdk/react`), Lucide Icons
- **Sumber Data & Audio**: AlQuran.cloud API, Quran.com API v4 (*Word Sync*), eQuran.id API, EveryAyah, Archive.org
- **Deploy**: Vercel

---

## Menjalankan Secara Lokal

```bash
# 1. Install dependencies
npm install

# 2. Jalankan development server
npm run dev

# 3. Type-check & production build
npm run build

# 4. Jalankan linter
npm run lint
```

---

## Struktur Proyek

```text
public/
  font/LPMQ IsepMisbah.ttf     # Font mushaf resmi LPMQ Kemenag
  *.jpeg, manifest.json, sw.js # Avatar qari & aset PWA
src/
  App.tsx                      # Shell aplikasi, navbar, sidebar, pembaca surah & audio engine
  components/
    AudioPlayerBar.tsx         # Floating player bar & pemilih Qari
    AyatCard.tsx               # Kartu ayat ter-memoize dengan Word Sync & tajwid
    DzikirView.tsx             # Halaman Dzikir Pagi/Petang & Tasbih Digital
    ProfileView.tsx            # Halaman Activity & Statistik Tilawah
    ShareAyatModal.tsx         # Modal & canvas generator Bagikan Ayat HD
    liquid-glass/              # Komponen UI Liquid Glass (WebGL)
  data/
    quranData.ts               # Metadata 114 surah, 30 juz, hukum tajwid, pencapaian
    temaDb.ts                  # Database 58 tema tematik Al-Quran
    dzikirData.ts              # Bacaan Dzikir Pagi/Petang, preset Tasbih & dalil shahih
  lib/
    wordSync.ts                # Fetcher & cache timestamp per kata (Quran.com v4)
    tajweed.ts                 # Parser markup tajwid ke elemen interaktif
    supabase.ts                # Auth Google OAuth & sinkronisasi progres cloud
```
