# AGENTS.md — Pitutor Engineering Guidelines

Panduan permanen untuk pengembangan dan pemeliharaan repository **Pitutor** (platform peer-to-peer learning untuk mahasiswa).

## 1. Project Snapshot
- **Framework:** Next.js `16.2.6` (App Router), React `19.2.4`, TypeScript `5`
- **Styling & UI:** Tailwind CSS `4`, shadcn/ui-style primitives (`src/components/ui/`), Lucide Icons, Framer Motion
- **Database:** PostgreSQL + Prisma ORM `7.8.0` (`@prisma/adapter-pg`, `pg`)
- **Auth:** Auth.js / `next-auth` v5 beta (JWT session, Credentials provider)
- **State & Async:** XState `5.31.1` (`@xstate/react`), TanStack React Query `5.100.10`, Server Actions
- **Validation:** Zod `4.4.3`
- **Upload Storage:** Supabase Storage (`@supabase/supabase-js`) untuk production, fallback `public/uploads` di local development
- **Local Runtime:** Docker Compose (`pitutor-app` + `pitutor-db`, Next.js 16 dev mode dengan Turbopack bawaan dan `NODE_OPTIONS=--max-old-space-size=3072`)

## 2. Hard Architectural Constraints
1. **Autentikasi wajib Auth.js / NextAuth.** Jangan mengganti ke Clerk.
2. **Video course wajib menggunakan embed URL**, bukan upload file video. Provider yang didukung enum `VideoProvider`: `YOUTUBE`, `VIMEO`, `GOOGLE_DRIVE`, `CUSTOM_EMBED`.
3. **Role-Based Access ketat:**
   - `LEARNER` hanya akses `/dashboard/learner`
   - `TUTOR` hanya akses `/dashboard/tutor` (tutor baru yang belum `verified` diarahkan ke `/dashboard/tutor/pending`)
   - `ADMIN` hanya akses `/dashboard/admin`
   - Belum login diarahkan ke `/sign-in`; belum memilih role diarahkan ke `/onboarding`.
4. **XState wajib digunakan secara nyata di komponen** untuk tiga alur utama:
   - `src/lib/machines/course-learning.machine.ts`
   - `src/lib/machines/mentoring-booking.machine.ts`
   - `src/lib/machines/quiz.machine.ts`
5. **Validasi input wajib menggunakan Zod** di server action dan API route.
6. **Hindari data hardcode** bila data dapat diambil dari Prisma.
7. **Jangan menghapus struktur existing** (file, route, atau dokumentasi lama di `docs/`) tanpa alasan yang jelas dan persetujuan user.
8. **Setiap mutasi data wajib memverifikasi ownership/role**, bukan sekadar mengecek role.

## 3. Single Source of Truth
- **Aturan UI, warna, tipografi, layout, dan performa visual:** wajib mengacu ke [DESIGN.md](./DESIGN.md).
- **Status progres & antrean kerja:** wajib mengacu ke [docs/PROGRESS.md](./docs/PROGRESS.md).
- **Detail checklist per track:**
  - Keamanan, bug, performa, notifikasi, lint: [docs/01-security-bugfixes.md](./docs/01-security-bugfixes.md)
  - Refactor UI per fase: [docs/02-ui-refactor.md](./docs/02-ui-refactor.md)
  - Backlog fitur baru (deferred): [docs/03-feature-backlog.md](./docs/03-feature-backlog.md)
- Dokumentasi arsitektur lama tetap dipertahankan di `docs/` (`STATECHARTS.md`, `ASYNC_REACTIVE.md`, `DATABASE_SCHEMA.md`, `DEPLOYMENT.md`, dll.).

## 4. Agent Execution & Progress Rules (Wajib)
1. **Patuhi mode sesi:** Jika user meminta mode planning, audit, atau dokumentasi, **dilarang mengubah kode di `src/` atau `prisma/`**.
2. **Kerjakan per batch kecil** sesuai ID checklist (`SEC-01`, `BUG-01`, `UI-A1`, dll.). Jangan mencampur bugfix keamanan, refactor UI, dan fitur baru dalam satu perubahan kecuali diminta eksplisit.
3. **Update progres setiap kali task selesai:**
   - Ubah checkbox di file `docs/0X-*.md` terkait: `[ ]` -> `[/]` -> `[x]` (atau `[!]` jika terblokir).
   - Perbarui ringkasan angka dan tabel Change Log di `docs/PROGRESS.md`.
4. **Verifikasi wajib sebelum melaporkan selesai** pada setiap perubahan kode:
   - Jalankan `npx tsc --noEmit` (di host atau via `docker compose exec -T app npx tsc --noEmit`).
   - Jalankan `npm run lint` (via `docker compose exec -T app npm run lint`).
   - Catat hasil verifikasi dan tes manual singkat di `docs/PROGRESS.md`.
