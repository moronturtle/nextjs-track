---
type: lesson
title: "Uncontrolled input"
template: baca
previews: false
terminal: false
focus: /project/app/tamu/form-tamu-ref.tsx
---

# Uncontrolled: input menyimpan isinya sendiri

Di lesson sebelumnya, React menyimpan isi input. Di cara ini, browser menyimpan isi input di elemen halaman. Cara ini disebut *uncontrolled input*.

Elemen halaman yang disusun browser dari HTML disebut **DOM** (*Document Object Model*). Contohnya, browser membuat elemen DOM untuk `<form>` dan setiap `<input>`. Pada uncontrolled input, teks terbaru ada di elemen input tersebut. React tidak menyalin setiap perubahan teks ke state; React membaca nilainya saat diperlukan, misalnya saat form dikirim.

Buka `project/app/tamu/form-tamu.tsx` — form buku tamu yang tidak memakai `useState` untuk menyimpan isi input:

```tsx
"use client";

import type { FormEvent } from "react";

export default function FormTamu() {
  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nama = data.get("nama");
    const pesan = data.get("pesan");
    alert(`Halo ${nama}, pesanmu: ${pesan}`);
  }

  return (
    <form onSubmit={kirim}>
      <input name="nama" defaultValue="" placeholder="Nama" />
      <textarea name="pesan" defaultValue="" placeholder="Pesan" />
      <button type="submit">Kirim</button>
    </form>
  );
}
```

## Cara kerjanya

- `defaultValue` mengisi teks awal di input. Setelah itu, browser memperbarui nilai di elemen DOM saat kamu mengetik.
- Saat form dikirim (*submit*), `new FormData(event.currentTarget)` membaca isi kolom-kolom form. `FormData` adalah alat bawaan browser untuk mengambil isi form. Kode memilih isinya dengan `data.get("nama")` dan `data.get("pesan")`.

React tidak menyimpan teks setiap kali kamu mengetik. Karena itu, mengetik tidak membuat komponen dirender ulang. Saat form dikirim, `FormData` membaca nilai dari elemen input di DOM.

:::warning{title="Jangan lupa name"}
`FormData` mencari kolom lewat nilai `name`. Jika input nama tidak memiliki `name="nama"`, `data.get("nama")` tidak menemukan nilainya dan mengembalikan `null` — artinya tidak ada nilai yang ditemukan.
:::

## Buktikan di console

Tambahkan `console.log("FormTamu ditampilkan")` di dalam fungsi `FormTamu`, sebelum fungsi `kirim`. Tambahkan juga `console.log("Nama saat dikirim:", nama)` setelah baris `const nama = data.get("nama")`.

Buka console browser. Ketik beberapa huruf di kolom nama. Tidak ada pesan baru saat kamu mengetik. Saat halaman pertama kali dibuka, mungkin ada satu atau lebih pesan `FormTamu ditampilkan`.

Sekarang tekan **Kirim**. Console menampilkan isi nama, misalnya:

```text
Nama saat dikirim: budi santoso
```

Browser memperbarui nilai di elemen input dalam DOM selama kamu mengetik. Kode baru mengambil nilai itu saat tombol **Kirim** ditekan. Inilah perbedaan utamanya dengan controlled input.

## Kapan memilih yang mana?

| Kebutuhan | Pilihan |
| --- | --- |
| Isi input perlu dipakai langsung — misalnya untuk menyaring daftar saat kamu mengetik | Controlled |
| Kode perlu mengubah isi input — misalnya mengosongkannya setelah berhasil dikirim | Controlled |
| Form biasa punya beberapa kolom yang hanya dibaca saat dikirim | Uncontrolled dengan `FormData` |
| Kode perlu membaca satu input atau memindahkan fokus ke sana | Uncontrolled dengan `useRef` |
| Form punya banyak kolom dan aturan, serta perlu pengelolaan pesan yang teratur | React Hook Form; Zod bisa dipakai untuk aturan |

Untuk project kita, controlled cocok untuk fitur pencarian karena daftar perlu berubah saat kamu mengetik. Form kontak sederhana bisa memakai `FormData`, sedangkan `useRef` cocok saat kode perlu mengakses satu kolom tertentu.

## Baca satu input dengan useRef

`FormData` praktis untuk mengambil beberapa kolom sekaligus. Kalau hanya perlu membaca satu input, kamu juga bisa menghubungkan input itu langsung ke kode dengan `useRef`.

Buka `project/app/tamu/form-tamu-ref.tsx`:

```tsx
"use client";

import { useRef, type FormEvent } from "react";

export default function FormTamuRef() {
  const namaRef = useRef<HTMLInputElement>(null);

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log("Nama:", namaRef.current?.value);
  }

  return (
    <form onSubmit={kirim}>
      <label htmlFor="nama-ref">Nama</label>
      <input id="nama-ref" ref={namaRef} defaultValue="" />
      <button type="submit">Kirim</button>
    </form>
  );
}
```

Cara membacanya:

- `useRef<HTMLInputElement>(null)` membuat tempat untuk menyimpan rujukan ke elemen input. Nilai awalnya `null` karena input belum terhubung saat komponen pertama kali disiapkan.
- `ref={namaRef}` menghubungkan rujukan itu ke elemen input di DOM. Setelah terhubung, `namaRef.current` menunjuk ke elemen input tersebut.
- `namaRef.current?.value` membaca teks yang sedang ada di input. Tanda `?.` berarti kode hanya membaca `value` jika input sudah terhubung.
- `defaultValue` membuat input tetap uncontrolled: browser menyimpan teksnya, bukan state React.
- `onSubmit` menangani pengiriman form, baik saat tombol ditekan maupun saat pengguna menekan Enter. Untuk form, ini biasanya lebih tepat daripada menangani klik tombol saja.

Saat form dikirim, console menampilkan teks yang ada di kolom nama. Mengetik tidak memperbarui state dan tidak membuat komponen dirender ulang.

:::tip{title="Kapan gunakan useRef?"}
`useRef` berguna saat kode perlu mengakses satu elemen secara langsung, misalnya membaca satu input atau memindahkan fokus dengan `namaRef.current?.focus()`. Di Next.js, komponen yang memakai `useRef` dan menangani form harus menjadi Client Component, jadi tambahkan `"use client"` di awal file.

Untuk form dengan beberapa kolom biasa, `FormData` biasanya lebih ringkas daripada membuat satu ref untuk setiap input. Gunakan controlled input jika tampilan perlu mengikuti isi input saat pengguna mengetik. Jangan memakai `useRef` untuk nilai yang harus langsung memperbarui tampilan: perubahan `ref.current` tidak membuat React merender ulang. Untuk form besar dengan banyak aturan, React Hook Form bisa mengelola kolom dan pesannya; lesson 5 membahasnya.
:::

## Ringkasan

- ✅ Uncontrolled input: browser menyimpan isi input, lalu kode membacanya saat form dikirim.
- ✅ `defaultValue` mengisi teks awal. `FormData` mengambil isi kolom berdasarkan `name`.
- ✅ `useRef` dapat membaca satu input atau mengakses elemen DOM, seperti memindahkan fokus.
- ✅ Gunakan controlled input saat nilai perlu dipakai atau diubah saat kamu mengetik.

Isi form tetap perlu diperiksa sebelum dikirim. Berikutnya, kita belajar cara memeriksanya.
