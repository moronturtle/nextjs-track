---
type: lesson
title: "Swagger UI dan Try it out"
template: baca
previews: false
terminal: false
editor: false
---

# Swagger UI — melihat panduan dan mencoba API

**Swagger** adalah nama kumpulan alat untuk bekerja dengan dokumentasi API. Salah satu alatnya, **Swagger UI**, membaca dokumen OpenAPI dan menampilkannya sebagai halaman web yang bisa kamu jelajahi dan gunakan untuk mencoba API.

Swagger UI bukan tempat menjalankan file OpenAPI. Halaman Swagger UI membaca file atau alamat dokumen OpenAPI. File OpenAPI sendiri adalah panduan, bukan program.

Di API latihan, dokumen OpenAPI tersedia sebagai JSON di `/api/openapi.json`. Swagger UI sudah disiapkan untuk membacanya di alamat ini:

```text
https://nextjs-track-api.vercel.app/docs
```

Kamu tidak perlu mengunduh atau menjalankan file apa pun untuk mengikuti langkah di halaman ini.

## Peran frontend dan backend

Developer backend biasanya menulis atau membuat dokumen OpenAPI karena mereka membuat API dan menentukan aturan server. Developer frontend memakai dokumen itu untuk mengetahui alamat yang tersedia, data yang perlu dikirim, dan bentuk jawaban yang akan diterima.

Sebagai developer frontend, kamu tidak wajib menulis seluruh dokumen OpenAPI. Yang penting, kamu bisa membacanya untuk membuat kode yang meminta data dengan benar. Dalam beberapa tim, frontend juga membantu memperbarui dokumen saat ada perubahan API.

## Mengenali daftar endpoint

Setiap bagian menampilkan method dan alamat API. Contohnya, `GET /api/todos` meminta daftar tugas dan `POST /api/todos` menambahkan tugas baru.

Klik `GET /api/todos`, lalu klik **Try it out**. Kamu akan melihat kolom untuk parameter seperti `owner`, `q`, `status`, `page`, dan `limit`. Di bagian **Responses**, kamu juga bisa melihat kemungkinan jawaban server.

## Try it out: coba permintaan

Tombol **Try it out** membuka kolom untuk mengisi data. Setelah kamu menekan **Execute**, Swagger UI mengirim permintaan sungguhan ke API latihan dan menampilkan jawaban server.

1. Jika belum punya akun latihan, buka `POST /api/auth/register`. Klik **Try it out**, lalu isi `{"nama":"budi","password":"rahasia123"}`.
2. Tekan **Execute**. Jika nama `budi` belum dipakai, server membuat akun dan menjawab `201`. Jawabannya berisi token akses dan refresh token.
3. Jika nama `budi` sudah terdaftar, buka `POST /api/auth/login` dan masukkan nama serta password yang sama. Jika cocok, server menjawab `200` dan memberikan token.

Dengan cara ini, kamu bisa melihat bagaimana API menjawab tanpa menulis kode `fetch`. Coba memakai akun latihanmu sendiri jika akun `budi` sudah digunakan.

## Authorize: gunakan token untuk mencoba alamat yang perlu login

Beberapa alamat hanya menjawab jika permintaan membawa token. Tombol **Authorize** meminta Swagger UI menyertakan token itu:

1. Salin nilai `accessToken` dari jawaban register atau login.
2. Klik **Authorize**, tempel token saja (tanpa menulis `Bearer`), lalu klik **Authorize** pada kotak yang terbuka.
3. Coba `GET /api/todos`. Swagger UI menambahkan header `Authorization: Bearer <token>`. Server memeriksa token untuk mengetahui akun pemilik daftar tugas.

## Mencari informasi di dokumentasi

Dokumentasi di `/docs` membantu kamu mencari jawaban seperti:

- Bagaimana mengubah sebagian isi Todo? Gunakan `PATCH /api/todos/{id}`.
- Nilai apa yang boleh dikirim untuk `status`? `semua`, `belum`, atau `selesai`.
- Apa yang dikirim saat menambahkan Todo? Body JSON berisi `teks`.
- Apa jawaban server jika Todo tidak ditemukan? Status `404`.

Biasakan membaca dokumentasi sebelum menebak alamat atau data yang harus dikirim.

## Buktikan sendiri

- Coba login dengan `{"nama":"budi","password":"salah123"}`. Jika password tidak cocok, server menjawab `401` dan memberi pesan bahwa nama atau password salah.
- Gunakan token hasil register atau login, lalu coba `GET /api/todos`. Daftar tugas milik akun tersebut akan muncul.
- Sebelum mencoba `POST` atau `DELETE`, periksa data dan ID yang kamu isi. Tombol **Execute** mengirim permintaan ke API latihan yang sedang berjalan; `POST` bisa menambah data dan `DELETE` bisa menghapus data.

## Ringkasan

- ✅ Swagger UI membaca dokumen OpenAPI dan menampilkan panduan API dalam halaman web.
- ✅ **Try it out** mengirim permintaan sungguhan dari browser ke API.
- ✅ **Authorize** membuat Swagger UI menyertakan token pada permintaan yang dicoba.
- ✅ Periksa data sebelum menekan **Execute**, karena permintaan dapat menambah atau menghapus data latihan.

Dokumentasi API sudah kamu gunakan di tugas-tugas sebelumnya. Pertemuan ini menambah cara membaca panduan OpenAPI dan mencoba API lewat Swagger UI, jadi tidak ada tugas baru khusus pertemuan 13. Setelah Quiz, lanjutkan ke pertemuan 14.
