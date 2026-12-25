---
type: lesson
title: "Todo di layar kecil"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-item.tsx
---

# Todo di layar kecil

Di halaman Todo, masalah yang sering muncul di ponsel adalah form terlalu lebar dan tombol Hapus terdorong keluar layar. Kita bisa mengubah susunannya saat ruang layar sempit.

Buka `project/app/todo/_components/todo-item.tsx` di panel File. Baris tugas menumpuk di layar kecil, lalu kembali sejajar di layar lebih lebar:

```tsx
<li className="flex w-full flex-col gap-3 rounded-lg bg-white p-3 sm:flex-row sm:items-center">
  <input type="checkbox" />
  <span className="min-w-0 flex-1 break-words">Mengerjakan tugas Next.js</span>
  <span className="self-start sm:self-auto">Belum</span>
  <button type="button">Hapus</button>
</li>
```

`flex-col` adalah susunan dasar: setiap bagian berada di baris baru. `sm:flex-row` mengubahnya menjadi satu baris mulai lebar 640 px. `min-w-0` dan `break-words` memberi ruang bagi teks untuk menyusut dan pindah baris, bukan mendorong halaman melebar.

## Form yang bisa berpindah susunan

Pakai pola yang sama pada form tambah tugas:

```tsx
<form className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
  <input className="min-w-0 flex-1" placeholder="Tugas baru..." />
  <button type="submit">Tambah</button>
</form>
```

Di ponsel, kolom input dan tombol bertumpuk sehingga tombol tetap mudah ditekan. Mulai 640 px, input dan tombol sejajar.

## Daftar kartu dan tabel

Untuk daftar kartu, satu kolom biasanya pas di ponsel. Tambah kolom saat ada ruang:

```tsx
<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
  ...
</ul>
```

Tabel punya banyak kolom, jadi mungkin perlu digeser ke samping. Bungkus tabel dengan `overflow-x-auto` agar hanya tabel yang bisa digeser, bukan seluruh halaman:

```tsx
<div className="w-full overflow-x-auto">
  <table className="min-w-[640px]">...</table>
</div>
```

## Periksa di ukuran nyata

Di DevTools browser, buka **Device Toolbar** untuk memilih ukuran ponsel atau masukkan lebar sendiri. Periksa sekurangnya lebar 360 px, 768 px, dan 1280 px. DevTools adalah alat pengembang browser; Device Toolbar menampilkan halaman dengan ukuran layar yang dipilih.

Periksa apakah tulisan terbaca, tombol bisa ditekan, dan halaman tidak memiliki gulir mendatar yang tidak disengaja.

## Ringkasan

- ✅ Form dan baris Todo dapat menumpuk di layar kecil lalu sejajar di layar lebar.
- ✅ `break-words` membantu teks panjang pindah baris.
- ✅ Bungkus tabel lebar dengan `overflow-x-auto` agar tabel bisa digeser tanpa membuat seluruh halaman melebar.

Berikutnya, kerjakan Quiz lalu rapikan tampilan Todo di project-mu untuk ponsel dan komputer.
