---
type: lesson
title: "Tailwind di aplikasi Todo"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-app.tsx
---

# Langkah terakhir: tampilkan ulang Todo dengan Tailwind

Selama ini komponen Todo memakai `styles/todo.module.css` — CSS module yang kamu tulis sendiri di pertemuan 06. Sekarang kita ganti dengan class Tailwind dan komponen varian yang baru saja dibuat.

Panel file sebelah menunjukkan **satu project utuh**, supaya kamu bisa menelusuri alurnya dari atas ke bawah:

- `components/` — semua komponen hasil terjemahan Figma dari materi 1 dan 2. `tombol.tsx` dan `lencana.tsx` adalah komponen variannya; `kartu-tugas.tsx`, `input-tugas.tsx`, `form-tambah-tugas.tsx`, `daftar-tugas.tsx`, dan `todo-desain.tsx` adalah potongan layar yang kita buat saat membaca desain.
- `types/todo.ts` — bentuk data `Todo`.
- `app/todo/` — halaman Todo sungguhan: `page.tsx`, `layout.tsx`, dan komponen aplikasi di `_components/`.

`contexts/todo-context.tsx` dan `lib/todo-api.ts` tetap sama seperti pertemuan 08 — tidak ada satu baris pun yang berubah, jadi tidak perlu dibuka ulang di sini.

## Alurnya tetap sama, hanya bajunya yang ganti

Alur data tidak berubah sama sekali. Buka `app/todo/_components/todo-app.tsx` dan ikuti pemanggilannya:

- `layout.tsx` membungkus halaman dengan `TodoProvider`, jadi `useTodos()` bisa dipakai di mana saja di bawahnya.
- `todo-app.tsx` memanggil `useTodos()` untuk mendapat `todos` — daftar yang diisi `bacaTodos` (GET) saat halaman dibuka.
- `saatTambah={tambahTodo}` diteruskan ke `TodoForm` — POST saat form dikirim.
- `saatDicentang` dan `saatDihapus` diteruskan ke `TodoList` lalu ke `TodoItem` — PATCH saat checkbox berubah, DELETE saat tombol Hapus ditekan.

```tsx
<TodoForm saatTambah={tambahTodo} />
<TodoList
  todos={todos}
  saatDicentang={(id) => void jalankanAksi(() => toggleSelesai(id))}
  saatDihapus={(id) => void jalankanAksi(() => deleteTodo(id))}
/>
```

Yang berubah hanya tampilannya: `div className={styles.card}` menjadi `section` dengan class dari frame Figma — `max-w-[640px]`, `gap-4`, `rounded-xl`, `bg-slate-100`, `p-6`. Teks kecil di bawah daftar (`{belumSelesai} tugas belum selesai`) mengikuti baris info di desain.

## Item tugas dengan Tailwind

Buka `project/app/todo/_components/todo-item.tsx` — gaya yang dulu di `todo.module.css` sekarang ditulis langsung sebagai class:

```tsx
<li className="flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
  <input
    type="checkbox"
    checked={todo.selesai}
    onChange={() => saatDicentang(todo.id)}
    className="h-4 w-4 accent-indigo-600"
  />
  <Link
    href={`/todo/${todo.id}`}
    className={`min-w-0 flex-1 text-sm ${
      todo.selesai ? "text-slate-400 line-through" : "text-slate-900"
    }`}
  >
    {todo.teks}
  </Link>
  <Lencana varian={todo.selesai ? "selesai" : "belum"} teks={todo.selesai ? "Selesai" : "Belum"} />
  <Tombol varian="bahaya" onClick={() => saatDihapus(todo.id)}>
    Hapus
  </Tombol>
</li>
```

Tiga keputusan desain yang tadinya tersebar di file CSS kini terbaca di sini:

- **Keadaan selesai** — teks `line-through` dan warna `slate-400` dipilih lewat ternary di `className`. Tidak perlu class CSS terpisah.
- **`accent-indigo-600`** — mewarnai checkbox sesuai warna utama aplikasi.
- **Lencana + Tombol** — komponen varian dari materi 2 langsung dipakai.

Bandingkan dengan `components/kartu-tugas.tsx` — kartu di file desain. Susunan dan class-nya sama persis; bedanya `todo-item.tsx` mengikat data asli: `todo.teks` dari server, `onChange` ke `toggleSelesai`, dan `onClick` ke `deleteTodo`.

## Daftar dan form pun ikut

`todo-list.tsx` memetakan `todos` ke `TodoItem` di dalam `<ul className="flex w-full flex-col gap-3">` — jarak antar kartu 12 px, sama seperti `gap-3` pada `DaftarTugas` di desain.

Di `todo-form.tsx`, input dan tombol submit memakai pola yang sama:

```tsx
<form className="flex w-full items-center gap-3">
  <input
    className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading-[19px] placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
    placeholder="Tugas baru..."
  />
  <Tombol type="submit" disabled={sedangMengirim}>
    {sedangMengirim ? "Menyimpan..." : "Tambah"}
  </Tombol>
</form>
```

`focus:border-indigo-500` adalah contoh **state variant** — class yang hanya berlaku saat kondisi tertentu (`hover:`, `focus:`, `disabled:`). Di CSS module dulu, ini harus ditulis sebagai selector `:focus` terpisah.

Di file Figma, jarak antara input dan tombol adalah 12 px. Class `gap-3` memberi jarak yang sama. Input memakai `flex-1`, jadi lebarnya mengisi sisa ruang setelah tombol dan gap dihitung.

## Module CSS atau Tailwind?

Dua-duanya sah, dan bisa dicampur:

| Cocok untuk | Pilihan |
| --- | --- |
| Cepat, konsisten dengan token Tailwind | Class langsung di JSX |
| Gaya rumit (animasi, pseudo-element) | CSS module tetap masuk akal |
| Tim dengan token desain yang sama | Tailwind |

Karena aplikasi Todo-mu sekarang sepenuhnya Tailwind, `styles/todo.module.css` bisa dihapus — tapi tidak wajib; menyimpannya tidak merusak apa pun.

:::warning{title="Peringatan kecil"}
Class Tailwind harus tertulis **lengkap** di kode — `"bg-" + warna` tidak akan digenerate. Pola ternary seperti `kondisi ? "a" : "b"` aman karena kedua class tertulis utuh.
:::

## Buktikan sendiri

Ubah `accent-indigo-600` dan warna `GAYA.utama` di `tombol.tsx` menjadi warna lain — misalnya `emerald`. Seluruh aplikasi berpindah warna utama dengan mengubah dua tempat. Itulah hasil dari token yang konsisten.

## Ringkasan

- ✅ Keadaan (selesai/belum) diatur lewat ternary di `className` — tanpa class CSS terpisah.
- ✅ State variant (`hover:`, `focus:`, `disabled:`) menggantikan selector pseudo.
- ✅ Komponen varian + token warna = satu tempat mengubah, seluruh aplikasi ikut.
- ✅ Alur data tidak berubah: `useTodos()` tetap memanggil GET/POST/PATCH/DELETE yang sama — yang diganti hanya class tampilannya.
- ✅ Tailwind dan CSS module bisa hidup berdampingan; pilih per kebutuhan.

Selanjutnya quiz, lalu tugas — merapikan tampilan project-mu dengan sistem kecilmu sendiri.
