---
type: lesson
title: "Tugas: deploy Todo ke Vercel"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: deploy Todo ke Vercel

Lanjutkan project yang sama dari pertemuan 01 sampai 15. Jangan membuat project baru.

## Yang dikerjakan

1. **Periksa project.** Jalankan `npm run lint`, `npx tsc --noEmit`, `npm run test`, dan `npm run build`. Perbaiki error sebelum deploy.

2. **Pastikan alamat API benar.** Di `lib/todo-api.ts`, pastikan alamat API memakai environment variable:

   ```ts
   export const API_URL =
     process.env.NEXT_PUBLIC_API_URL ?? "https://nextjs-track-api.vercel.app";
   ```

   Pastikan `API_URL` tidak lagi menunjuk ke `localhost:3001`.

3. **Push project ke GitHub.** Gunakan repo yang sama dari tugas sebelumnya. Push branch tugas, misalnya `tugas-16`, agar Vercel dapat membuat Preview Deployment.

4. **Buka Vercel.** Masuk dengan akun GitHub, pilih paket **Hobby** gratis, lalu pilih **Add New → Project**. Import repo project-mu. Jika project Vercel untuk repo ini sudah ada, buka project itu saja.

5. **Periksa pengaturan project.** Pastikan Framework Preset adalah **Next.js**, Root Directory menunjuk ke folder yang berisi `package.json`, dan Build Command memakai `npm run build`.

6. **Tambahkan alamat API.** Sebelum deploy, buka **Environment Variables** dan tambahkan `NEXT_PUBLIC_API_URL` dengan nilai `https://nextjs-track-api.vercel.app` untuk environment **Preview** dan **Production**.

7. **Deploy dan buka hasilnya.** Tunggu sampai status deployment **Ready**, pilih **Visit**, lalu salin alamat Preview Deployment untuk dikumpulkan.

8. **Uji aplikasi online.** Coba login, buka daftar Todo, tambahkan satu tugas, buka halaman detail, lalu keluar dan pastikan `/todo` kembali meminta login.

## Coba sendiri

- Permintaan API pada DevTools → Network menuju `https://nextjs-track-api.vercel.app`, bukan `localhost`.
- Buat satu tugas latihan, lalu pastikan tugas tampil di daftar.
- Periksa halaman pada ukuran ponsel dan komputer.
- Jika deploy gagal, buka **Deployments → Build Logs** dan catat error pertama yang perlu diperbaiki.

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–15.
- [ ] Lint, pemeriksaan TypeScript, test yang tersedia, dan production build selesai tanpa error.
- [ ] Branch `tugas-16` memiliki Preview Deployment berstatus **Ready**.
- [ ] Website berhasil dibuka dari alamat Preview Deployment.
- [ ] `NEXT_PUBLIC_API_URL` mengarah ke API latihan yang benar.
- [ ] Saya mencoba login, daftar Todo, halaman detail, dan halaman yang memerlukan login.
- [ ] Saya memeriksa Network dan memastikan tidak ada permintaan API ke `localhost`.

## Cara mengumpulkan

Buat pull request dari branch `tugas-16` ke branch utama repo. Kirim tautan pull request, alamat Preview Deployment Vercel, dan tangkapan layar halaman Todo pada ponsel dan komputer di [diskusi pengumpulan tugas 16 di GitHub](https://github.com/moronturtle/nextjs-track/discussions/16). Jika ada masalah deploy, sertakan pesan error dari Build Logs.
