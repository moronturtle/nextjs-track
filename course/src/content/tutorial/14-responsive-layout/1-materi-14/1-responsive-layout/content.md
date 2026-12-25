---
type: lesson
title: "Pertemuan 14 — Responsive Layout"
template: baca
previews: false
terminal: false
focus: /project/components/contoh-layout.tsx
---

# Pertemuan 14 — Responsive Layout

Di pertemuan 11, kita menata halaman Todo mengikuti ukuran desain. Desain itu terlihat baik pada satu ukuran layar. Sekarang, kita pastikan halaman yang sama tetap nyaman dibuka di ponsel, tablet, dan komputer.

**Responsive layout** adalah susunan halaman yang menyesuaikan ruang layar. Kita tidak membuat tiga aplikasi berbeda. Kita membuat satu halaman yang bisa berubah susunannya saat lebar layar berubah.

## Amati contoh layout

Buka `project/components/contoh-layout.tsx` di panel File. File itu berisi komponen contoh yang menampilkan judul, daftar Todo, dan ringkasan. Lebar halaman mengikuti layar, tetapi konten berhenti melebar setelah mencapai ukuran maksimum:

```tsx
export default function ContohLayout() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Daftar tugas</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tugasmu tersusun rapi di layar kecil maupun besar.
        </p>
      </header>
      <section className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <div className="rounded-lg bg-white p-4">Daftar Todo</div>
        <aside className="rounded-lg bg-white p-4">Ringkasan</aside>
      </section>
    </main>
  );
}
```

Pada layar sempit, daftar dan ringkasan tersusun satu kolom. Pada layar yang lebih lebar, keduanya berada berdampingan.

## Mulai dari layar kecil

Breakpoint adalah batas lebar layar ketika aturan responsif mulai berlaku. Class Tailwind tanpa awalan, seperti `grid-cols-1`, berlaku pada semua ukuran layar dan menjadi susunan awal.

Class seperti `md:grid-cols-...` baru berlaku saat layar mencapai breakpoint `md`. Jadi layout satu kolom tetap dipakai di ponsel; susunan dua kolom baru muncul di layar yang lebih lebar.

`w-full` membuat konten memakai lebar yang tersedia. `max-w-5xl` memberi batas agar konten tidak terlalu melebar di monitor besar. `mx-auto` menempatkan konten di tengah.

:::tip{title="Jangan paksa konten muat dengan mengecilkan semuanya"}
Di layar kecil, pindahkan atau susun ulang bagian yang perlu. Jangan mengecilkan tulisan sampai sulit dibaca.
:::

## Buktikan sendiri

- Buka project-mu pada lebar sekitar 390 px, lalu ubah lebar layar menjadi 1280 px.
- Perhatikan susunan daftar dan ringkasan: satu kolom di layar sempit, dua kolom di layar lebar.
- Pastikan halaman tidak melebar ke samping.

## Ringkasan

- ✅ Responsive layout menyesuaikan susunan halaman dengan lebar layar.
- ✅ Mulai dari satu kolom, lalu tambahkan susunan untuk layar yang lebih lebar.
- ✅ `w-full`, `max-w-*`, dan `mx-auto` membantu mengatur lebar dan posisi konten.

Berikutnya, kita lihat cara membuat aturan yang aktif hanya pada ukuran layar tertentu.
