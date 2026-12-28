# DESIGN.md — Pitutor Design System ("Warm Academic Workspace" & Marketplace Learning)

Arah visual Pitutor memadukan **Course Marketplace Learning** (seperti Coursera, Dicoding, dan Udemy untuk halaman publik & katalog) dengan **Warm Academic Workspace** (seperti Notion dan Cal.com untuk dashboard belajar, jadwal mentoring, dan panel admin), selaras dengan identitas warna teal / biru-hijau Pitutor.

**Dial Design:** `ENERGY 2 / RHYTHM 2 / MOTION 1`
- **ENERGY 2 (Informatif & Padat Konten):** halaman publik langsung menonjolkan katalog course, pencarian mata kuliah, tutor terverifikasi, dan bank soal tanpa ruang kosong melompong.
- **RHYTHM 2 (Berirama antar-band):** band permukaan bergantian bersih (Light: `#FFFFFF` dengan `#F4F7F6` / `#F0FDFA` halus; Dark: `#111315` dengan `#161A1E`) dengan variasi struktur section.
- **MOTION 1 (Fungsional & singkat):** transisi 150ms sampai 250ms hanya untuk respon interaksi dan perubahan state.

---

## 1. Anti-AI-Slop & Performance Rules (Strict)
1. **Dilarang memakai gradien biru-ke-ungu** pada teks, CTA, avatar fallback, item navigasi aktif, maupun kartu.
2. **Dilarang memakai background blur orb** (`blur-[80px]`, `blur-[100px]`, `blur-[120px]`) di halaman mana pun.
3. **Dilarang memakai colored glow shadow** (`shadow-blue-600/20`, `drop-shadow` berwarna, dll.).
4. **Dilarang memakai `backdrop-blur` berlapis** pada banyak kartu sekaligus. Gunakan surface solid; blur hanya boleh sebagai aksen tipis maksimal 1 elemen jika benar-benar diperlukan.
5. **Dilarang memakai radius ekstrem** (`rounded-[2.5rem]`, `rounded-[32px]`, atau pill shape untuk kartu/input).
6. **Dilarang memakai emoji dekoratif** di elemen UI (label rating, heading, button, badge). Gunakan Lucide Icons dengan `strokeWidth={1.75}`.
7. **Dilarang memakai micro-uppercase tracking berlebihan** (`text-[10px] font-black uppercase tracking-[0.2em]`). Gunakan ukuran teks terbaca dan `tracking-normal` atau `tracking-wide` seperlunya.
8. **Dilarang memasang link dummy `href="#"` atau kontrol placebo** (search bar tanpa aksi, tombol yang tidak melakukan apa-apa).
9. **Animasi Framer Motion wajib ringan:** durasi `150ms-250ms`, easing `easeOut`, hanya properti *compositor-friendly* (`transform`, `opacity`), dan menghormati `prefers-reduced-motion: reduce`.
10. **Hindari `transition-all` global** di `globals.css`. Definisikan transisi hanya pada properti yang dibutuhkan elemen interaktif.

---

## 2. Color Tokens (WCAG AA Compliant)

Minimal rasio kontras teks normal `4.5:1` dan teks besar `3:1`.

### Light Mode (Default)
| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--canvas` | `#FAF9F6` | Latar belakang utama halaman & workspace |
| `--surface` | `#FFFFFF` | Permukaan kartu, panel, popover, sidebar |
| `--surface-subtle` | `#F3F2EE` | Input background, hover row, header tabel |
| `--border` | `#E4E4DF` | Garis pemisah & border `1px solid` |
| `--text-primary` | `#18181B` | Heading, isi utama, angka metrik |
| `--text-secondary` | `#52525B` | Deskripsi, metadata, label sekunder |
| `--accent` | `#0F766E` | Academic Teal: CTA utama, state aktif, focus ring |
| `--accent-hover` | `#115E59` | State hover CTA utama |
| `--accent-subtle` | `#F0FDFA` | Latar tint lembut untuk item aktif / highlight ringan |

### Dark Mode
| Token | Hex | Penggunaan |
|-------|-----|------------|
| `--canvas` | `#111315` | Latar belakang utama |
| `--surface` | `#181B1F` | Permukaan kartu, panel, sidebar |
| `--surface-subtle` | `#202429` | Input background, hover row |
| `--border` | `#272B30` | Border `1px solid` |
| `--text-primary` | `#F4F4F5` | Heading dan isi utama |
| `--text-secondary` | `#A1A1AA` | Deskripsi dan label sekunder |
| `--accent` | `#2DD4BF` | Academic Teal terang untuk kontras di latar gelap |
| `--accent-hover` | `#5EEAD4` | State hover di dark mode |
| `--accent-subtle` | `#112A27` | Latar tint lembut item aktif |

### Semantic Tokens
Gunakan teks gelap di latar terang (atau teks terang di latar gelap) agar selalu lolos WCAG AA:
- **Success / Verified / Published:** Emerald (`#047857` text / `#ECFDF5` bg light; `#34D399` text / `#0B2A20` bg dark)
- **Warning / Waiting Review / Pending:** Amber (`#B45309` text / `#FFFBEB` bg light; `#FBBF24` text / `#2C210C` bg dark)
- **Danger / Rejected / Cancelled:** Red (`#B91C1C` text / `#FEF2F2` bg light; `#F87171` text / `#2D1414` bg dark)

---

## 3. Typography
- **Heading & UI:** `Plus Jakarta Sans` (weight 400, 500, 600, 700) untuk keterbacaan tegas dan bersih di hero, kartu katalog, maupun dashboard. Tidak menggunakan aksen serif miring di hero.
- **Angka, Metadata, Durasi Video, Progres & Jadwal:** gunakan `Plus Jakarta Sans` (`font-sans tabular-nums`) agar tetap mudah dibaca dan sejajar rapi tanpa kesan "font ngoding".
- **Monospace (`JetBrains Mono`):** dibatasi hanya untuk elemen teknis khusus seperti timer hitung mundur kuis aktif atau potongan kode.
- **Iconography:** Lucide Icons dengan `strokeWidth={1.75}` dan ukuran konsisten (`16px` inline, `18px-20px` navigasi).

---

## 4. Layout, Elevation & Radius
- **Public Navbar (Coursera/Dicoding-style):** Logo, link `Eksplorasi Course`, search bar fungsional (navigasi ke `/courses?q=...`), link `Mentor`, `ThemeToggle`, `Masuk`, dan `Daftar Gratis`.
- **Landing Page Hero (Course-First Banner):** Tinggi proporsional (`~500px-560px` di desktop, bukan `min-h-[100svh]` melompong) dengan latar band lembut (`#F4F7F6`/`#F0FDFA` di Light, `#161A1E` di Dark) dan border `1px`:
  - Kolom kiri: headline tegas langsung ke manfaat belajar kuliah, subjudul 1-2 baris, 2 CTA utama, dan clickable chips **Topik Populer** ke `/courses?q=...`.
  - Kolom kanan: visual produk learning nyata (Featured Course Card 16:9 + kartu mini Mentor 1-on-1 dengan jadwal).
- **Landing Page Structure (Catalog-First):** Hero Banner -> Katalog Course Pilihan dengan tab filter kategori/level interaktif -> Grid Mentor Mahasiswa Terverifikasi -> Highlight Bank Soal/Kuis + Dual CTA Banner ("Jadi Tutor") -> Footer bersih tanpa `href="#"`.
- **Alternating Surface Bands:** Light Mode bergantian `#FFFFFF` dan `#F4F7F6` / `#F0FDFA`; Dark Mode bergantian `#111315` dan `#161A1E`.
- **Elevation:** Utamakan struktur datar dengan `1px solid var(--border)` dan perbedaan warna antar-band. Shadow (`shadow-sm` atau `shadow-md`) hanya dipakai untuk elemen mengambang seperti popover, dropdown, atau modal.
- **Border Radius konsisten:**
  - `rounded-lg` (`8px`): tombol, input, badge, item navigasi.
  - `rounded-xl` (`12px`): kartu, panel, popover, modal, thumbnail.
  - Hindari mencampur radius berlebihan dalam satu layar.
- **Role Dashboard Focus:**
  - **Learner:** fokus pada lanjut belajar (`Continue Learning`), jadwal mentoring terdekat, dan progres kuis.
  - **Tutor:** fokus pada manajemen jadwal ala Cal.com, daftar booking menunggu aksi, dan status course.
  - **Admin:** fokus pada kepadatan tabel yang mudah dipindai (`course review`, `tutor verification`, `users`) dengan slide-over/modal detail.

---

## 5. Controls, Theme Switch & Accessibility
- **Theme Switch:** Pill-shaped physical toggle switch dengan ikon sun/moon (bukan tombol kotak generik). Kedua mode (light dan dark) wajib berfungsi penuh dengan kontras terverifikasi.
- **Keyboard Navigation:**
  - Semua elemen interaktif dapat dijangkau dengan `Tab` dan memiliki `focus-visible` ring yang jelas (`ring-2 ring-[var(--accent)]`).
  - Semua dropdown, popover, mobile drawer, dan modal wajib dapat ditutup dengan tombol `Escape`.
- **Accessible Labels:** Semua icon-only button wajib memiliki `aria-label` (ikon di dalamnya memakai `aria-hidden="true"`).
- **Touch Target:** Elemen interaktif mobile minimal tinggi/lebar `44px`.
- **Empty, Loading, dan Error States:** Setiap tampilan data wajib menjelaskan penyebab kondisi tersebut dan satu langkah aksi selanjutnya (bukan sekadar "No data").
- **Cursor:** Elemen interaktif aktif memakai `cursor: pointer`, elemen disabled memakai `cursor: not-allowed`.
