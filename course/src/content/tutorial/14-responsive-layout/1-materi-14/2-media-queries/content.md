---
type: lesson
title: "Media Queries"
template: baca
previews: false
terminal: false
focus: /project/app/globals.css
---

# Media Queries

Di lesson sebelumnya, `md:grid-cols-...` mengubah susunan kolom ketika layar cukup lebar. Di belakang class Tailwind itu ada aturan CSS yang disebut **media query**.

Media query adalah aturan CSS dengan kondisi. Browser menerapkan gaya di dalamnya hanya jika kondisi layar terpenuhi.

## Aturan CSS berdasarkan lebar layar

Buka `project/app/globals.css` di panel File. File ini memuat gaya CSS yang berlaku di seluruh aplikasi:

```css
@import "tailwindcss";

.ringkasan-todo {
  display: none;
}

@media (min-width: 48rem) {
  .ringkasan-todo {
    display: block;
  }
}
```

`display: none` menyembunyikan ringkasan pada layar kecil. Kondisi `min-width: 48rem` berarti aturan berikutnya berlaku saat lebar layar minimal 48 rem, sekitar 768 px. Pada layar selebar itu atau lebih, ringkasan ditampilkan.

## Cara singkat dengan Tailwind

Tailwind menyediakan awalan breakpoint supaya kita tidak perlu menulis media query sendiri untuk aturan umum:

```tsx
<aside className="hidden md:block">Ringkasan</aside>
```

`hidden` berlaku mulai dari layar kecil. `md:block` menggantinya menjadi `display: block` saat breakpoint `md` aktif.

Nilai breakpoint bawaan Tailwind yang kita pakai:

| Awalan | Mulai aktif pada |
| --- | ---: |
| `sm:` | 640 px |
| `md:` | 768 px |
| `lg:` | 1024 px |

Angka itu adalah batas awal, bukan ukuran khusus perangkat. Kalau lebar layar melewati batasnya, class berawalan itu mulai berlaku.

## Mobile-first: susunan dasar lebih dulu

Tailwind memakai pendekatan **mobile-first**. Artinya, class tanpa awalan adalah gaya dasar untuk layar kecil. Awalan seperti `md:` menambahkan atau mengganti gaya pada layar yang lebih lebar.

```tsx
<div className="grid grid-cols-1 md:grid-cols-2">
  ...
</div>
```

Satu kolom menjadi aturan dasar. Mulai 768 px, susunannya berubah menjadi dua kolom.

## Buktikan sendiri

- Buka `project/app/globals.css` di panel File dan temukan kondisi `min-width`.
- Di project-mu, ubah lebar browser ke bawah 768 px lalu ke 768 px atau lebih.
- Pastikan ringkasan tersembunyi di bawah batas dan terlihat setelah batas tercapai.

## Ringkasan

- ✅ Media query menjalankan gaya hanya saat kondisi tertentu terpenuhi.
- ✅ `min-width` menetapkan lebar minimum agar aturan mulai berlaku.
- ✅ Class Tailwind tanpa awalan berlaku sebagai gaya dasar; `md:` dan `lg:` menambah aturan untuk layar lebih lebar.

Berikutnya, kita pakai aturan ini pada form dan baris Todo supaya tidak berdesakan di ponsel.
