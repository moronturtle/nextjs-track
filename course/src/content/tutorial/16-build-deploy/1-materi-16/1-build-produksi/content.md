---
type: lesson
title: "Pertemuan 16 — Build untuk produksi"
template: baca
previews: false
terminal: false
focus: /project/package.json
---

# Pertemuan 16 — Build untuk produksi

Project Todo-mu sudah memiliki halaman, data dari API, tampilan responsif, dan test. Sebelum membagikan aplikasi, periksa dulu apakah Next.js bisa menyiapkan versi yang akan dipakai pengunjung.

Di panel File, cuplikan `package.json` menunjukkan bagian `scripts` — daftar perintah yang tersedia di project. Kita memakai perintah `build` dan `start` dari bagian tersebut.

## Mode development dan mode produksi

Selama membuat aplikasi, kita menjalankan `npm run dev`. Mode development membantu kita mengubah kode dan melihat hasilnya dengan cepat. Mode itu bukan cara untuk menyajikan aplikasi kepada pengunjung.

Untuk memeriksa aplikasi sebelum dirilis, jalankan **production build**:

```bash
npm run build
```

Build produksi memeriksa dan menyiapkan halaman serta kode untuk dijalankan di server. Kalau prosesnya gagal, baca baris error pertama di terminal. Baris itu biasanya menunjukkan file atau perintah yang perlu diperbaiki.

Setelah build berhasil, jalankan versi produksi di komputermu:

```bash
npm run start
```

`npm run start` memakai hasil `npm run build`. Jadi, jalankan build terlebih dahulu. Buka alamat lokal yang tertulis di terminal dan periksa halaman seperti pengunjung.

## Hal yang perlu diperiksa sebelum deploy

Sebelum mengirim project ke layanan hosting:

1. Jalankan `npm run lint` untuk mencari kesalahan umum pada kode.
2. Jalankan `npx tsc --noEmit` untuk memeriksa kecocokan jenis data TypeScript.
3. Jalankan `npm run test` untuk memeriksa test yang dibuat pada pertemuan 15.
4. Jalankan `npm run build`.
5. Periksa halaman utama, login, daftar tugas, dan halaman detail pada mode produksi lokal.

Build yang berhasil berarti project bisa disiapkan. Itu belum membuktikan semua tombol atau permintaan API berjalan benar, jadi tetap coba alur utama aplikasi.

## Buktikan sendiri

- Jalankan `npm run build` dan pastikan terminal selesai tanpa error.
- Jalankan `npm run start`, lalu buka alamat lokal yang muncul di terminal.
- Coba buka halaman Todo dan halaman detail.
- Jika project tidak bisa dibuka, hentikan server dengan `Ctrl+C`, perbaiki error, lalu jalankan build kembali.

## Ringkasan

- ✅ `npm run dev` dipakai saat membuat aplikasi.
- ✅ `npm run build` menyiapkan versi produksi dan membantu menemukan masalah sebelum deploy.
- ✅ `npm run start` menjalankan hasil build produksi di komputer.
- ✅ Build lulus tetap perlu disusul pemeriksaan halaman dan API.

Berikutnya, kita kirim aplikasi ke Vercel dan memeriksa keadaannya setelah online.
