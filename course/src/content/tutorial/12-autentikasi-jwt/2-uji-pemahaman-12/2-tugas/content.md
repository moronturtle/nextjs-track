---
type: lesson
title: "Tugas: alur login lengkap"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: alur login lengkap

Lanjutkan **project yang sama** dari tugas pertemuan 01 sampai 11. Jangan membuat project baru atau tempat penyimpanan kode baru (repo).

## Yang dibuat

Project-mu selama ini memilih pemilik tugas dari tulisan `?owner=` di alamat. Ganti cara itu dengan login: server memeriksa nama dan password, lalu memberikan token sebagai bukti bahwa kamu sudah masuk.

Beberapa istilah yang akan muncul:

- **Token** adalah teks bukti login yang diberikan server setelah login. `accessToken` dikirim saat meminta data dan berlaku 15 menit. `refreshToken` dipakai untuk meminta token akses baru dan berlaku 7 hari.
- **Cookie** adalah tempat browser menyimpan teks kecil. Di tugas ini, kode JavaScript menyimpan token di cookie.
- **Bearer** adalah cara membawa token akses. Token ditulis di header `Authorization` pada setiap permintaan ke API yang membutuhkan login.
- **Public route** adalah halaman yang boleh dibuka tanpa login. **Protected route** adalah halaman yang hanya menampilkan isinya setelah kamu login.
- **`?owner=`** adalah bagian alamat yang sebelumnya dipakai untuk memilih pemilik tugas. Hapus cara ini; server akan membaca pemilik dari token.
- **`401`** adalah kode jawaban server yang berarti token tidak ada atau tidak berlaku. **Rotasi token** berarti refresh token lama diganti dengan token baru setelah berhasil dipakai.

Yang perlu kamu buat:

- `lib/auth.ts` — kumpulan fungsi untuk daftar, login, membaca dan menyimpan token, memperbarui token, membaca profil, dan keluar. `daftar()` mengirim nama dan password ke `POST /api/auth/register`; `masuk()` mengirimnya ke `POST /api/auth/login`. Setelah berhasil, keduanya menyimpan token dan nama ke cookie lewat `document.cookie`. `segarkan()` meminta pasangan token baru. `siapaSaya()` meminta profil dari `GET /api/auth/me`. `keluar()` menghapus cookie dan meminta server menghapus refresh token.
- `lib/todo-api.ts` — `kirimRequest()` mengirim token akses di header `Authorization`. Jika server menjawab `401`, fungsi ini mencoba memperbarui token lewat `segarkan()` lalu mengulangi permintaan satu kali. Hapus `?owner=` dan parameter `owner` dari fungsi `bacaTodos`, `tambahTodo`, `ubahTodo`, dan `hapusTodo`.
- `app/daftar/page.tsx` dan `app/daftar/_components/form-daftar.tsx` — halaman dan form pendaftaran. Setelah berhasil daftar, arahkan ke `/todo`. Tampilkan pesan dari server jika nama sudah dipakai (`409`) atau data tidak valid (`400`).
- `app/login/page.tsx` dan `app/login/_components/form-login.tsx` — halaman dan form login. Setelah berhasil login, arahkan ke `/todo`. Tampilkan pesan dari server jika nama atau password salah (`401`).
- `TodoProvider` — hapus konstanta `OWNER`, lalu sesuaikan pemanggilan fungsi API agar tidak lagi mengirim nama pemilik.
- `components/gerbang-login.tsx` — komponen yang memeriksa apakah cookie token tersedia. Pasang komponen ini di `app/todo/layout.tsx` untuk membungkus halaman Todo. Dengan begitu, pemeriksaan login berjalan sebelum daftar tugas ditampilkan.
- `app/page.tsx` — beranda yang bisa dibuka tanpa login. Tampilkan status masuk lewat `StatusMasuk` dan tautan ke `/todo`, `/akun`, `/login`, dan `/daftar`.
- `app/akun/page.tsx` dan `app/akun/_components/profil-akun.tsx` — halaman profil yang juga hanya bisa dibuka setelah login. Tampilkan nama dari `GET /api/auth/me`. Berbeda dengan `/api/todos`, alamat ini menolak permintaan tanpa token akses.
- `TodoApp` — tampilkan tulisan "Masuk sebagai {nama}" dan tombol **Keluar**. Saat tombol dipilih, jalankan `keluar()` lalu arahkan kembali ke `/`.

## Coba sendiri

Untuk melihat cookie dan permintaan ke server, buka alat pengembang browser (DevTools) dengan menekan F12. Bagian **Application → Cookies** menunjukkan cookie yang tersimpan. Bagian **Network** mencatat permintaan yang dikirim ke server.

- Buka `/todo` sebelum login. Halaman menampilkan pesan bahwa kamu perlu masuk, serta tombol **Masuk** dan **Daftar**. Daftar tugas belum terlihat.
- Daftar dengan nama `budi` dan password. Setelah berhasil, halaman `/todo` terbuka. Di DevTools → Application → Cookies, cari `token_akses`, `token_refresh`, dan `nama_akun`. Coba daftar lagi dengan nama `budi`; server menjawab `409` dan pesan "nama sudah dipakai".
- Keluar, lalu coba login dengan nama `budi` dan password yang salah. Server menjawab `401` dengan pesan "nama atau password salah".
- Login dengan password yang benar, lalu tambahkan tugas. Di Network, pilih permintaan `POST /api/todos` dan cari header `Authorization: Bearer eyJ...`. Header ini membawa token akses ke server.
- Di Application → Cookies, hapus `token_akses` saja. Jangan hapus `token_refresh`. Muat ulang halaman. Daftar tugas tetap muncul. Di Network, lihat `POST /api/auth/refresh` berjalan lebih dulu untuk meminta token akses baru.
- Hapus `token_akses` dan `token_refresh`, lalu muat ulang halaman. `/todo` kembali menampilkan pesan bahwa kamu perlu masuk, dengan tombol **Masuk** dan **Daftar**. Permintaan daftar tugas tidak dikirim.
- Pilih **Keluar**. Di Network, cari `POST /api/auth/logout`. Setelah kembali ke `/`, buka `/todo` lagi; halaman meminta kamu masuk sebelum daftar tugas dapat dilihat.
- Buka `/akun` saat sudah login. Halaman menampilkan `nama: "budi"` dari `GET /api/auth/me`. Hapus cookie token lalu buka `/akun` lagi; halaman meminta kamu masuk.

## Periksa project-mu

Jalankan tiga perintah ini dari folder project-mu:

```bash
npm run lint
npx prettier --write app components contexts data lib types styles
npx tsc --noEmit
```

`lint` mencari kesalahan umum pada kode. `prettier` merapikan bentuk penulisan kode. Pemeriksaan TypeScript memastikan jenis data yang dipakai sesuai.

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–11.
- [ ] Alamat API tidak lagi memakai `?owner=` untuk menentukan pemilik tugas. Server membaca identitas dari token akses.
- [ ] Halaman daftar dan login menyimpan token di cookie. Permintaan ke API mengirim token akses melalui header `Authorization`.
- [ ] Saat token akses kedaluwarsa, aplikasi meminta token baru lewat `/api/auth/refresh` lalu mengulangi permintaan satu kali.
- [ ] `GerbangLogin` membuat `/todo` dan `/akun` meminta login. Beranda `/` tetap bisa dibuka tanpa login.
- [ ] `/akun` menampilkan nama dari `GET /api/auth/me`. Server menolak permintaan ke alamat ini jika token akses tidak dikirim atau tidak berlaku.
- [ ] Pesan kesalahan dari server untuk `400`, `401`, dan `409` tampil di halaman.
- [ ] Tombol **Keluar** menghapus cookie dan meminta server menghapus refresh token. Catatan: token akses yang sudah terbit masih bisa dipakai sampai waktu kedaluwarsanya.
- [ ] Fitur dari pertemuan sebelumnya tetap berjalan.
- [ ] Perintah lint dan pemeriksaan TypeScript selesai tanpa error.

## Cara mengumpulkan

Repo adalah tempat project-mu disimpan bersama riwayat perubahannya. Branch adalah jalur kerja di dalam repo; di sini kamu membuat branch baru agar perubahan tugas terpisah dari jalur utama.

Kirim tugas melalui pull request (permintaan mentor untuk meninjau dan menggabungkan perubahan) di repo yang sama. Mulai dari branch utama (`main` atau `master`) yang paling baru:

```bash
git checkout main && git pull
git checkout -b tugas-12
git add .
git commit -m "Tugas 12"
git push -u origin tugas-12
```

Buat pull request dari `tugas-12` ke `main` (atau `master`), lalu tulis komentar di ruang diskusi pengumpulan dengan format `[nama]_[link PR]`.

**[→ Buka thread pengumpulan tugas 12](/pengumpulan?t=tugas-12)**

Tunggu mentor menyetujui pull request. Setelah disetujui, gabungkan perubahan (*merge*) ke branch utama, lalu perbarui branch utama di komputermu:

```bash
git checkout main && git pull
```
