---
type: lesson
title: "Tugas: mengikuti desain Figma"
template: baca
previews: false
terminal: false
editor: false
---

# Tugas: mengikuti desain Figma

Lanjutkan **project yang sama** dari tugas pertemuan 01 sampai 10. Jangan membuat project atau repo baru.

## Yang dibuat

Buka tautan file `Todo — handoff` yang dibagikan mentor, lalu terapkan desainnya ke aplikasi Todo sungguhan — halaman yang selama ini membaca dan mengubah data lewat server:

- Buka halaman `Layar` di Figma dan baca spesifikasinya: frame 640 px dengan padding 24 px, gap 16 px, latar `#F1F5F9`, radius 12 px; kartu putih dengan padding 12 px dan radius 8 px; form dengan gap 12 px.
- Terapkan ke komponen aplikasi — `todo-app.tsx`, `todo-form.tsx`, `todo-list.tsx`, dan `todo-item.tsx` — sampai tampilan web mengikuti frame `Layar`. Gaya lama (`todo.module.css` atau style inline) diganti dengan class Tailwind.
- Komponen varian `Tombol` dan `Lencana` dari materi dipakai di dalamnya — tombol `Tambah` memakai varian `utama`, tombol `Hapus` varian `bahaya`, dan status tugas memakai lencana `selesai`/`belum`.

Kamu boleh memilih salah satu cara menulis nilai dari dua yang ada di materi:

- **Padanan token** seperti folder `components/` — `gap-4`, `rounded-xl`, `bg-slate-100`.
- **Nilai literal** seperti folder `components-literal/` — `gap-[16px]`, `rounded-[12px]`, `bg-[#F1F5F9]`.

Pilih satu dan pakai konsisten — jangan setengah token, setengah literal dalam satu komponen. Nilai yang tidak punya padanan (misalnya `max-w-[640px]`, `h-[480px]`, `leading-[17px]`) tetap boleh ditulis dengan kurung siku di kedua pilihan.

Yang tidak berubah: `contexts/todo-context.tsx` dan `lib/todo-api.ts` — alur data (GET, POST, PATCH, DELETE) tetap seperti pertemuan sebelumnya.

## Buktikan sendiri

- Buka halaman Todo di browser dan frame `Layar` di Figma berdampingan → susunan, jarak, warna, dan ukuran teks cocok.
- Ubah warna utama di satu tempat (varian `utama` di `tombol.tsx`) → semua tombol utama berubah sekaligus. Kalau kamu memilih versi literal, perhatikan bahwa nilainya tersebar di banyak tempat — itulah alasan token lebih mudah dirawat.
- Tambah tugas lewat form → tampil di daftar (POST berjalan). Centang tugas → teks dicoret dan lencananya berubah (PATCH berjalan). Hapus tugas → hilang dari daftar (DELETE berjalan).

## Periksa project

```bash
npm run lint
npx prettier --write app components contexts data lib types styles
npx tsc --noEmit
```

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–10.
- [ ] Tampilan halaman Todo mengikuti frame `Layar` di Figma — padding, gap, warna, dan radius cocok.
- [ ] Satu cara menulis nilai dipakai konsisten: padanan token **atau** nilai literal.
- [ ] Komponen varian `Tombol` dan `Lencana` dipakai di aplikasi.
- [ ] Semua fitur dari pertemuan sebelumnya tetap berjalan — tambah, centang, edit, hapus, dan halaman detail.
- [ ] Lint dan pemeriksaan TypeScript selesai tanpa error.
- [ ] Tangkapan layar halaman Todo terlampir di deskripsi pull request — bonus kalau disandingkan dengan frame `Layar` di Figma.

## Cara mengumpulkan

Kirim tugas melalui pull request di repo yang sama. Mulai dari branch utama terbaru:

```bash
git checkout main && git pull
git checkout -b tugas-11
git add .
git commit -m "Tugas 11"
git push -u origin tugas-11
```

Buat pull request dari `tugas-11` ke `main` (atau `master`). Di deskripsi pull request, lampirkan **tangkapan layar (screenshot)** halaman Todo — kalau bisa disandingkan dengan frame `Layar` di Figma supaya mentor mudah membandingkan. Caranya seret file gambar ke kolom deskripsi PR di GitHub, dan gambar itu langsung tampil di PR. File screenshot tidak perlu dimasukkan ke repo — mentor akan melihatnya saat membuka link PR-mu.

Terakhir, tulis komentar di thread pengumpulan dengan format `[nama]_[link PR]`.

**[→ Buka thread pengumpulan tugas 11](/pengumpulan?t=tugas-11)**

Tunggu mentor menyetujui pull request. Setelah disetujui, merge pull request dan perbarui branch utama di komputermu:

```bash
git checkout main && git pull
```
