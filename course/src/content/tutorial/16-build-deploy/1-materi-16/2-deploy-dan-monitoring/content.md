---
type: lesson
title: "Deploy dan memeriksa aplikasi"
template: baca
previews: false
terminal: false
focus: /project/lib/todo-api.ts
---

# Deploy dan memeriksa aplikasi

**Deploy** berarti menaruh aplikasi di server supaya orang lain bisa membukanya lewat internet. Di pertemuan ini, kita memakai Vercel untuk aplikasi Next.js.

## Siapkan alamat API

Project Todo meminta data dari API yang terpisah. Saat deploy, alamat API tidak boleh lagi menunjuk ke `localhost:3001` di komputermu — alamat `localhost` milik setiap komputer sendiri.

Buka `project/lib/todo-api.ts` di panel File. Simpan alamat API dalam satu nilai yang dipakai oleh semua fungsi Todo:

```ts
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://nextjs-track-api.vercel.app";
```

`NEXT_PUBLIC_API_URL` adalah environment variable: nilai pengaturan yang disimpan di luar kode. Awalan `NEXT_PUBLIC_` membuat nilainya tersedia di kode browser. Alamat API bukan rahasia, jadi boleh menggunakan awalan itu. Jangan menaruh password, `JWT_SECRET`, atau token rahasia dalam variabel `NEXT_PUBLIC_`.

Di komputermu, kamu dapat mengatur alamat ini di `.env.local`:

```text
NEXT_PUBLIC_API_URL=https://nextjs-track-api.vercel.app
```

File `.env.local` hanya untuk pengaturan lokal. Jangan unggah file ini ke GitHub jika berisi nilai rahasia.

## Vercel Hobby cukup untuk latihan

Vercel menyediakan paket **Hobby** gratis untuk project pribadi dan latihan. Paket gratis ini memiliki batas pemakaian. Jika pemakaian melewati batas, sebagian layanan bisa dijeda sampai kuota tersedia lagi. Baca [rincian paket Hobby](https://vercel.com/docs/plans/hobby) sebelum deploy; batas paket dapat berubah.

Untuk tugas ini kita memakai alamat gratis bawaan yang berakhiran `.vercel.app`. Tidak perlu membeli domain sendiri.

## Langkah demi langkah: deploy dari GitHub

### 1. Siapkan project di GitHub

Push project yang sudah lolos pemeriksaan ke repo GitHub. Pastikan `package.json` ada di folder utama project, atau ingat nama folder project jika letaknya di dalam repo.

Pastikan juga `API_URL` tidak menunjuk ke `http://localhost:3001`. Alamat `localhost` hanya menuju komputer yang sedang membuka aplikasi.

### 2. Buat akun Vercel gratis

Buka [vercel.com/signup](https://vercel.com/signup), lalu daftar atau masuk dengan akun GitHub yang memiliki akses ke repo project-mu. Jika Vercel meminta pilihan paket, pilih **Hobby**.

### 3. Buat project dari repo

1. Di Dashboard Vercel, pilih **Add New → Project** atau **New Project**.
2. Cari repo project Todo-mu, lalu pilih **Import**.
3. Jika repo tidak terlihat, periksa akun GitHub yang dipilih dan izinkan Vercel mengakses repo tersebut.
4. Pada **Configure Project**, pastikan **Framework Preset** terdeteksi sebagai **Next.js**.
5. Periksa **Root Directory**. Pilih folder yang berisi `package.json`. Jika `package.json` berada di folder utama repo, biarkan pilihan bawaan.
6. Biarkan **Build Command** memakai `npm run build`. Tidak perlu mengisi **Output Directory** sendiri untuk project Next.js.

### 4. Atur alamat API sebelum build

Pada bagian **Environment Variables**, tambahkan:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://nextjs-track-api.vercel.app` |

Pilih environment **Production** dan **Preview** jika Vercel menampilkan pilihan tersebut. Lalu pilih **Save**.

Nilai dengan awalan `NEXT_PUBLIC_` dimasukkan ke kode frontend saat proses build, jadi atur nilainya sebelum menekan **Deploy**. Alamat API boleh terlihat oleh pengunjung; jangan masukkan password, `JWT_SECRET`, atau token rahasia di sini.

API latihan sudah mengizinkan alamat website yang berakhiran `.vercel.app`. Jadi, untuk tugas ini kamu tidak perlu mengubah pengaturan CORS API.

### 5. Jalankan deploy pertama

Pilih **Deploy**, lalu tunggu sampai status deployment menjadi **Ready**. Saat build berlangsung, Vercel menampilkan prosesnya. Jika statusnya **Error**, buka **Build Logs** dan perbaiki error pertama yang dilaporkan.

Setelah status **Ready**, pilih **Visit** untuk membuka aplikasi. Salin alamat website yang muncul; alamat itulah yang akan dikumpulkan.

### 6. Pahami alamat Preview dan Production

Setiap push ke GitHub bisa membuat deployment baru. Push dari branch tugas seperti `tugas-16` menghasilkan **Preview Deployment** — alamat sementara untuk memeriksa perubahan. Push atau merge ke branch utama seperti `main` menghasilkan **Production Deployment** — alamat utama project.

Untuk mengumpulkan tugas sebelum pull request digabung, kirim alamat Preview Deployment dari commit yang sama dengan pull request-mu. Setelah pull request digabung ke `main`, Vercel akan membuat Production Deployment.

## Periksa aplikasi setelah online

Buka alamat Vercel yang diberikan, lalu coba:

- Beranda dan halaman login.
- Login, buka daftar tugas, lalu tambahkan satu tugas latihan.
- Buka halaman detail Todo.
- Buka halaman yang perlu login setelah keluar.
- Ulangi pemeriksaan pada ukuran ponsel.

Vercel menyimpan hasil dan catatan proses build pada halaman project → **Deployments** → pilih deploy → **Build Logs**. Jika aplikasi punya fungsi server, catatan saat fungsi itu berjalan dapat dilihat di **Runtime Logs**.

Untuk permintaan dari browser ke API, buka DevTools → **Network**. Di sana kamu bisa melihat alamat yang dipanggil, kode jawaban seperti `200` atau `401`, dan pesan kegagalan CORS. CORS adalah aturan server yang menentukan website mana yang boleh membaca jawaban API.

Catatan di Vercel untuk project frontend tidak selalu menunjukkan penyebab di API terpisah. Jika permintaan API gagal, periksa juga Network di browser dan catatan pada tempat API tersebut di-host.

## Masalah yang sering muncul

| Yang terlihat | Yang perlu diperiksa |
| --- | --- |
| Build gagal | Buka **Build Logs** dan perbaiki error pertama yang dilaporkan. |
| Halaman tidak ditemukan | Periksa alamat route, misalnya `/todo` atau `/todo/5`. |
| Permintaan API gagal | Periksa `NEXT_PUBLIC_API_URL` dan kode jawaban di Network. |
| Pesan CORS | Pastikan pemilik API mengizinkan alamat website frontend-mu. |
| Variabel baru tidak terbaca | Pastikan namanya benar, lalu jalankan deploy baru. |

## Buktikan sendiri

- Deploy project-mu ke Vercel.
- Buka alamat hasil deploy di tab baru dan coba login serta melihat Todo.
- Di DevTools → Network, pastikan permintaan Todo menuju alamat API, bukan `localhost`.
- Jika gagal, cari penyebabnya di Build Logs atau Network sebelum mengubah kode.

## Ringkasan

- ✅ Vercel membuat build dan menyediakan alamat online untuk aplikasi.
- ✅ `NEXT_PUBLIC_API_URL` berisi alamat API yang boleh diketahui browser, bukan password.
- ✅ Build Logs membantu mencari masalah saat proses deploy.
- ✅ DevTools Network membantu memeriksa permintaan API setelah aplikasi online.
- ✅ Setelah mengubah environment variable, deploy ulang agar nilainya digunakan.

Selanjutnya, kerjakan Quiz dan tugas penutup: deploy project-mu, periksa alur utamanya, lalu kirim tautan hasil deploy.
