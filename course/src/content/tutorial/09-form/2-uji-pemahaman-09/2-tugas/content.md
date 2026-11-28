---
type: lesson
title: "Tugas: Todo dengan React Hook Form dan Zod"
template: baca
previews: false
terminal: false
editor: false
---

# Tantangan: tambah dan edit Todo dari API

Lanjutkan **project yang sama** dari tugas pertemuan 01 sampai 08. Jangan membuat project atau repo baru.

Tugas ini mewajibkan **React Hook Form + Zod** untuk form tambah dan form edit. Kamu akan menghubungkan validasi, data dari API, dan pengiriman perubahan ke server.

## Target API

Semua request memakai `https://nextjs-track-api.vercel.app`. Nilai `owner` harus nama unikmu tanpa spasi, misalnya `owner=andi` atau `owner=andi-01`. Jangan pakai `owner=nami`; `nami` hanya contoh materi, bukan nama yang seharusnya dipakai setiap siswa.

Polanya:

- GET daftar: `https://nextjs-track-api.vercel.app/api/todos?owner={namamu}`
- POST Todo baru: `https://nextjs-track-api.vercel.app/api/todos?owner={namamu}`
- PUT Todo yang diedit: `https://nextjs-track-api.vercel.app/api/todos/{id}?owner={namamu}`

`{namamu}` adalah placeholder. Ganti dengan nama unikmu sendiri, lalu pakai nilai yang sama untuk GET, POST, dan PUT supaya daftar yang dibaca adalah daftar yang kamu ubah.

## Langkah 1: tulis schema Todo

Buat `lib/schema-todo.ts` — file aturan untuk kolom Todo:

```ts
import { z } from "zod";

export const schemaTodo = z.object({
  teks: z.string().trim().min(3, "Todo minimal 3 karakter"),
});

export type DataTodo = z.infer<typeof schemaTodo>;
```

Gunakan schema ini untuk form tambah dan edit. Jangan membuat aturan berbeda untuk kedua form.

## Langkah 2: ubah form tambah

Lengkapi `app/todo/_components/todo-form.tsx` — form yang membuat Todo baru:

- Gunakan `useForm<DataTodo>()` dengan `resolver: zodResolver(schemaTodo)`.
- `zodResolver` adalah penghubung yang membuat React Hook Form memeriksa input memakai aturan di Zod.
- Hubungkan input dengan `register("teks")`; jangan menyimpan teks input dengan `useState`.
- Gunakan `handleSubmit` untuk menjalankan fungsi tambah hanya setelah teks lolos pemeriksaan Zod.
- Tampilkan `errors.teks.message` di dekat input dan tandai input dengan `aria-invalid`.
- Hubungkan input ke pesan error memakai `aria-describedby`, lalu beri `id` yang sama pada elemen pesan.
- Saat request berjalan, nonaktifkan tombol dan tampilkan "Menyimpan...".
- Kosongkan form dengan `reset()` hanya setelah POST berhasil. Jika POST gagal, gunakan `setError("root.server", ...)` untuk menampilkan pesan server dan pertahankan teks agar pengguna bisa mencoba lagi.

Pola konfigurasi form tambah:

```tsx
const { register, handleSubmit, reset, formState } = useForm<DataTodo>({
  resolver: zodResolver(schemaTodo),
  defaultValues: { teks: "" },
});
```

Body POST berisi:

```json
{ "teks": "Belajar React Hook Form" }
```

## Langkah 3: isi form edit dari GET

Daftar Todo sudah dimuat oleh `TodoProvider` dari GET API. Pastikan data sampai ke form edit melalui komponen yang tepat:

1. `TodoProvider` menyimpan daftar dari jawaban GET.
2. Ubah `app/todo/_components/todo-app.tsx` — komponen induk daftar — agar `useTodos()` mengambil `todos` dan `editTodo` dari Context.
3. Buat atau ubah `app/todo/_components/todo-list-rhf.tsx` — daftar Todo yang memakai form RHF — agar menerima dan meneruskan data.
4. Dari `TodoApp`, kirim keduanya ke list: `<TodoListRhf todos={todos} saatEdit={editTodo} />`.
5. Di `TodoListRhf`, jalankan `todos.map(...)` dan kirim setiap Todo ke `TodoItemRhf` lewat prop `todo`.

Buat atau lengkapi `app/todo/_components/todo-item-rhf.tsx` — komponen yang menerima satu `todo` dan menyediakan form edit:

- Gunakan React Hook Form dengan `resolver: zodResolver(schemaTodo)`.
- Saat tombol **Edit** ditekan, panggil `reset({ teks: todo.teks })`. Kolom harus menampilkan teks Todo yang dipilih dari API.
- Validasi teks edit dengan schema yang sama. Jika teks kosong atau kurang dari 3 karakter, tampilkan pesan dan jangan kirim PUT.
- Jika valid, kirim perubahan melalui fungsi `editTodo` dari Context. Jika request gagal, gunakan `setError("root.server", ...)`, tampilkan pesannya, dan biarkan form edit tetap terbuka.
- Tombol **Batal** mengembalikan kolom ke `todo.teks` dan menutup form edit.

Nilai awal form edit juga harus mengikuti Todo yang dipilih. Saat membuka form edit, jalankan:

```tsx
reset({ teks: todo.teks });
```

## Langkah 4: kirim PUT dan perbarui daftar

Periksa fungsi edit di `lib/todo-api.ts` dan `TodoProvider`. PUT harus menyertakan `id` Todo dan owner yang sama:

```text
https://nextjs-track-api.vercel.app/api/todos/{id}?owner={namamu}
```

Body PUT wajib mengirim `teks` dan `selesai`. Walaupun yang diubah hanya teks, pertahankan status Todo yang lama:

```ts
{
  teks: data.teks,
  selesai: todo.selesai,
}
```

Setelah API berhasil, ganti Todo lama di state dengan Todo dari jawaban PUT. Jangan memperbarui tampilan sebelum server menyatakan request berhasil.

## Buktikan sendiri

- Saat halaman dibuka, daftar muncul dari GET dengan `owner` milikmu.
- Kirim form tambah dalam keadaan kosong dan dengan teks `ab`. Pesan Zod harus muncul dan tab Network di DevTools (panel browser yang mencatat request ke API) tidak boleh menunjukkan request POST.
- Tambahkan Todo yang valid. Pastikan request POST memakai `owner` milikmu; refresh halaman dan pastikan Todo tetap ada.
- Tekan Edit pada Todo. Kolom harus terisi dengan teks yang diambil dari API.
- Coba simpan teks edit yang kosong dan `ab`. Pesan Zod harus muncul dan tidak ada request PUT.
- Simpan teks edit yang valid. Di tab Network, periksa URL PUT, method, serta body yang memuat `teks` dan `selesai`. Refresh halaman dan pastikan perubahan tetap ada.
- Setelah daftar selesai dimuat, pilih mode Offline di tab Network lalu coba mengirim form. Pesan gagal harus tampil dan isi form tidak hilang. Kembalikan Network ke Online setelah selesai.

## Periksa project

```bash
npm run lint
npx prettier --check app components contexts data lib types styles
npx tsc --noEmit
```

## Kriteria selesai

- [ ] Saya melanjutkan project yang sama dari pertemuan 01–08.
- [ ] Form tambah dan form edit memakai React Hook Form serta resolver Zod dengan `schemaTodo` yang sama.
- [ ] GET, POST, dan PUT memakai `owner` nama unikmu yang sama.
- [ ] `TodoApp` mengirim `todos` dari Context ke `TodoListRhf`, lalu list meneruskan setiap Todo ke form item.
- [ ] Form edit terisi lewat `reset({ teks: todo.teks })` setelah pengguna memilih Todo.
- [ ] PUT mengirim `teks` dan `selesai`, lalu daftar diperbarui dari jawaban API.
- [ ] Validasi mencegah POST/PUT untuk teks kosong atau kurang dari 3 karakter.
- [ ] Error server tampil dan isi form tidak hilang saat request gagal.
- [ ] Halaman dan fitur dari pertemuan sebelumnya tetap berjalan.
- [ ] Lint dan pemeriksaan TypeScript selesai tanpa error.

## Cara mengumpulkan

Kirim tugas melalui pull request di repo yang sama. Mulai dari branch utama terbaru:

```bash
git checkout main && git pull
git checkout -b tugas-09
git add .
git commit -m "Tugas 09"
git push -u origin tugas-09
```

Buat pull request dari `tugas-09` ke `main` (atau `master`), lalu tulis komentar di thread pengumpulan dengan format `[nama]_[link PR]`.

**[→ Buka thread pengumpulan tugas 09](/pengumpulan?t=tugas-09)**

Tunggu mentor menyetujui pull request. Setelah disetujui, merge pull request dan perbarui branch utama di komputermu:

```bash
git checkout main && git pull
```
