---
type: lesson
title: "Tugas: pencarian, filter, dan pagination"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: pencarian, filter, dan pagination

Lanjutkan **project yang sama** dari pertemuan 01 sampai 09. Jangan memulai project baru. Pakai `owner` dengan nama unikmu seperti pertemuan sebelumnya — jangan `nami` atau `demo`, karena nama yang sama berarti laci yang sama.

## Fitur yang perlu dibuat

Perbarui halaman Todo yang sudah kamu buat. Gunakan server untuk menjalankan pencarian, filter, dan pagination:

- `bacaTodos` di `lib/todo-api.ts` menerima `q`, `status`, `page`, dan `limit`, lalu menyusunnya dengan `URLSearchParams` seperti di materi.
- `TodoProvider` menyimpan `q`, `status`, `page`, serta `total` dan `totalHalaman` dari respons server. Saat parameter berubah, fungsi `muat` meminta data dengan nilai terbaru. Terapkan debounce 300 ms pada pencarian.
- Kotak pencarian memperbarui `q`, tombol filter memperbarui `status`, dan komponen `TodoPagination` memperbarui `page`.
- Mengganti pencarian atau filter mengembalikan `page` ke 1.
- Setelah Todo berhasil ditambah, dicentang, atau dihapus, panggil `muat()` untuk meminta daftar terbaru.
- Jika pencarian tidak menemukan tugas, tampilkan pesan "Tidak ada tugas yang cocok."

## Coba di project-mu

- Ketik kata di kotak pencarian. Setelah kamu berhenti mengetik, URL permintaan memuat `q=...`. Periksa tab Network untuk memastikan aplikasi tidak mengirim satu permintaan untuk setiap huruf.
- Pilih "Belum selesai". URL permintaan memuat `status=false`.
- Tambahkan tugas sampai daftarmu lebih dari 10 item. Dengan `limit=5`, daftar dibagi menjadi tiga halaman atau lebih. Tombol "Berikutnya" aktif sampai halaman terakhir, lalu menjadi nonaktif.
- Saat berada di halaman 3, ganti filter. Daftar kembali ke halaman 1.
- Cari kata yang tidak ada. Pesan "Tidak ada tugas yang cocok" tampil dan nilai `total` menjadi 0.

## Periksa project

```bash
npm run lint
npx prettier --write app components contexts data lib types styles
npx tsc --noEmit
```

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–09.
- [ ] `bacaTodos` mendukung `q`, `status`, `page`, `limit` lewat `URLSearchParams`.
- [ ] Pencarian memakai debounce — permintaan tidak dikirim untuk setiap huruf.
- [ ] Pagination berjalan dengan `totalHalaman` dari server.
- [ ] Mengganti pencarian/filter mengembalikan `page` ke 1.
- [ ] Pesan daftar kosong tampil saat pencarian tidak menemukan tugas.
- [ ] Halaman dan fitur dari pertemuan sebelumnya tetap berjalan.
- [ ] Lint dan pemeriksaan TypeScript selesai tanpa error.

## Cara mengumpulkan

Kirim tugas lewat pull request di repository yang sama. Mulai dari branch utama terbaru:

```bash
git checkout main && git pull
git checkout -b tugas-10
git add .
git commit -m "Tugas 10"
git push -u origin tugas-10
```

Buat pull request dari `tugas-10` ke `main` (atau `master`), lalu kirim komentar pada halaman pengumpulan dengan format `[nama]_[link PR]`.

**[→ Buka thread pengumpulan tugas 10](/pengumpulan?t=tugas-10)**

Tunggu mentor menyetujui pull request. Setelah disetujui, gabungkan pull request dan perbarui branch utama di komputermu:

```bash
git checkout main && git pull
```
