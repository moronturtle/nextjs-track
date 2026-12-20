---
type: lesson
title: "Tugas: alur login lengkap"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: alur login lengkap

Lanjutkan **project yang sama** dari tugas pertemuan 01 sampai 11. Jangan membuat project atau repo baru.

## Yang dibuat

Ganti pemisahan data `?owner=` dengan alur login JWT sungguhan. Tiga konsep yang akan terpasang di project-mu:

- **Sepasang token di cookie** — `accessToken` (15 menit) + `refreshToken` (7 hari, dicatat server). Access kedaluwarsa → `kirimRequest` menukarnya otomatis lewat `/api/auth/refresh` (rotasi) lalu mengulangi request.
- **Public vs protected route** — `/`, `/login`, `/daftar` bebas dibuka; `/todo/*` dipagari `GerbangLogin` yang dipasang sekali di `app/todo/layout.tsx`.
- **Logout dua arah** — `keluar()` menghapus cookie di browser **dan** menghapus refresh token lewat `POST /api/auth/logout` supaya sesi mati juga di server.

- `lib/auth.ts` — `daftar(nama, password)` memanggil `POST /api/auth/register`, `masuk(nama, password)` memanggil `POST /api/auth/login`; keduanya menyimpan `accessToken` + `refreshToken` + `nama` sebagai **cookie** lewat `document.cookie`; `bacaTokenAkses()`/`bacaTokenRefresh()`/`bacaNama()` membacanya; `segarkan()` menukar refresh token lewat `POST /api/auth/refresh`; `siapaSaya()` memanggil `GET /api/auth/me` dengan Bearer (`401` → `segarkan()` → ulangi sekali); `keluar()` menghapus cookie **dan** menghapus refresh token lewat `POST /api/auth/logout`.
- `lib/todo-api.ts` — `kirimRequest` menambahkan `Authorization: Bearer <accessToken>` bila token ada; saat `401` memanggil `segarkan()` lalu mengulangi request sekali; **hapus semua `?owner=`** dan argumen `owner` dari `bacaTodos`, `tambahTodo`, `ubahTodo`, `hapusTodo`.
- `app/daftar/page.tsx` + `app/daftar/_components/form-daftar.tsx` — form register → `daftar()` → `window.location.assign("/todo")`; error `400`/`409` ditampilkan apa adanya.
- `app/login/page.tsx` + `app/login/_components/form-login.tsx` — form login → `masuk()` → `window.location.assign("/todo")`; error `401` ditampilkan apa adanya.
- `TodoProvider` — hapus konstanta `OWNER`; sesuaikan pemanggilan fungsi API.
- `components/gerbang-login.tsx` — gerbang yang memeriksa cookie token; dipasang membungkus `TodoProvider` di `app/todo/layout.tsx` supaya request pertama sudah membawa token.
- `app/page.tsx` — beranda publik dengan `StatusMasuk` + tautan ke `/todo`, `/akun`, `/login`, `/daftar`.
- `app/akun/page.tsx` + `app/akun/_components/profil-akun.tsx` — halaman terproteksi kedua; isinya jawaban `GET /api/auth/me` — endpoint yang benar-benar menolak request tanpa Bearer (tidak ada cadangan `?owner=` seperti `/api/todos`).
- `TodoApp` — menampilkan "Masuk sebagai {nama}" + tombol **Keluar** yang `await keluar()` lalu kembali ke `/`.

## Buktikan sendiri

- `/todo` tanpa login → ajakan masuk tampil.
- Daftar `budi` + password → langsung masuk; cookie `token_akses`, `token_refresh`, `nama_akun` terlihat di DevTools → Application → Cookies. Daftar `budi` lagi → `409` "nama sudah dipakai".
- Login `budi` dengan password salah → `401` "nama atau password salah".
- Login benar → tambah tugas → request POST membawa `Authorization` di tab Network.
- Hapus cookie `token_akses` saja → refresh → daftar tetap termuat dan ada panggilan ke `/api/auth/refresh` di Network (pasangan token berotasi).
- Hapus kedua cookie token → `401` → "Sesi berakhir. Silakan login kembali."
- Keluar → request `POST /api/auth/logout` terkirim → kembali ke `/` → `/todo` terpagari lagi.
- Buka `/akun` → nama dari `/api/auth/me` tampil; tanpa login → kena gerbang.

## Periksa project

```bash
npm run lint
npx prettier --write app components contexts data lib types styles
npx tsc --noEmit
```

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–11.
- [ ] `?owner=` sudah tidak dipakai — identitas datang dari access token.
- [ ] Register (`/daftar`) dan login (`/login`) menyimpan sepasang token di cookie; semua request membawa `Authorization`.
- [ ] Access token kedaluwarsa dipulihkan otomatis lewat `/api/auth/refresh` (request diulang sekali).
- [ ] `GerbangLogin` melindungi `/todo` dan `/akun`; beranda `/` tetap publik.
- [ ] `/akun` menampilkan nama dari `GET /api/auth/me` — endpoint yang menolak tanpa Bearer.
- [ ] Error `400`/`401`/`409` dari server ditampilkan apa adanya.
- [ ] Tombol Keluar menghapus cookie dan menghapus refresh token di server.
- [ ] Semua fitur dari pertemuan sebelumnya tetap berjalan.
- [ ] Lint dan pemeriksaan TypeScript selesai tanpa error.

## Cara mengumpulkan

Kirim tugas melalui pull request di repo yang sama. Mulai dari branch utama terbaru:

```bash
git checkout main && git pull
git checkout -b tugas-12
git add .
git commit -m "Tugas 12"
git push -u origin tugas-12
```

Buat pull request dari `tugas-12` ke `main` (atau `master`), lalu tulis komentar di thread pengumpulan dengan format `[nama]_[link PR]`.

**[→ Buka thread pengumpulan tugas 12](/pengumpulan?t=tugas-12)**

Tunggu mentor menyetujui pull request. Setelah disetujui, merge pull request dan perbarui branch utama di komputermu:

```bash
git checkout main && git pull
```
