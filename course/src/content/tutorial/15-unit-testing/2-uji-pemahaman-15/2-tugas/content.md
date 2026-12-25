---
type: lesson
title: "Tugas: menguji TodoForm"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: menguji TodoForm

Lanjutkan project yang sama dari pertemuan 01 sampai 14. Jangan membuat project baru.

## Yang dikerjakan

Tambahkan Vitest dan React Testing Library mengikuti pengaturan dari materi. Buat test untuk `TodoForm` yang memastikan:

- Teks kurang dari tiga karakter tidak dikirim ke fungsi `saatTambah`.
- Teks yang cukup panjang dikirim setelah spasi awal dan akhirnya dibuang.
- Input dikosongkan setelah penyimpanan berhasil.
- Pesan error tampil jika fungsi `saatTambah` gagal.

Gunakan fungsi tiruan pada test. Test tidak boleh mengirim atau menghapus tugas di API sungguhan.

## Coba sendiri

Jalankan `npm run test`. Ubah sementara batas minimal karakter lalu jalankan test lagi. Pastikan test yang memeriksa batas karakter mendeteksi perubahan tersebut. Kembalikan batas ke tiga karakter setelah mencoba.

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–14.
- [ ] Vitest dan React Testing Library terpasang di project.
- [ ] Test memeriksa validasi, teks yang dikirim, input yang dikosongkan, dan pesan saat gagal.
- [ ] Semua test lulus saat batas minimal karakter kembali ke tiga.
- [ ] Test memakai fungsi tiruan dan tidak mengubah data API.

## Cara mengumpulkan

Kirim tautan pull request project-mu di [diskusi pengumpulan tugas 15 di GitHub](https://github.com/moronturtle/nextjs-track/discussions/15). Sertakan hasil `npm run test`.
