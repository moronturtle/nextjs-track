---
type: lesson
title: "Mengelola form dengan React Hook Form dan Zod"
template: baca
previews: false
terminal: false
focus: /project/app/daftar/form-pendaftaran.tsx
---

# Mengelola form dengan React Hook Form dan Zod

**Form handling** berarti mengurus alur form dari awal sampai selesai: membaca isi kolom, memeriksa isinya, menampilkan pesan, lalu mengirim data.

Kita sudah bisa mengurus alur itu dengan `useState` dan fungsi sendiri. Untuk form dengan banyak kolom, ada dua alat yang membantu:

- **React Hook Form** menghubungkan kolom ke form, membaca nilainya, dan mengatur pesan pemeriksaan.
- **Zod** memeriksa apakah isi form sesuai aturan yang kita tulis.

React Hook Form dan Zod punya tugas berbeda. Keduanya bekerja bersama lewat alat penghubung bernama **resolver**.

## Pasang tiga paket

Di terminal project Next.js milikmu, jalankan:

```bash
npm install react-hook-form @hookform/resolvers zod
```

Paket yang dipasang:

- `react-hook-form` untuk mengelola form dan isi kolomnya.
- `zod` untuk menulis aturan dan memeriksa isi form.
- `@hookform/resolvers` untuk menghubungkan hasil pemeriksaan Zod ke React Hook Form.

## Tulis aturan dengan Zod

Buka `project/lib/schema-pendaftaran.ts`:

```ts
import { z } from "zod";

export const schemaPendaftaran = z.object({
  nama: z.string().trim().min(3, "Nama minimal 3 karakter"),
  email: z.email("Masukkan alamat email yang benar"),
});
```

**Zod** adalah paket JavaScript yang memeriksa data saat program berjalan. TypeScript membantu memeriksa bentuk data saat kita menulis kode, sedangkan Zod memeriksa nilai yang benar-benar dikirim pengguna.

Aturan pemeriksaan disebut **schema**. Anggap schema sebagai daftar syarat yang harus dipenuhi data:

- `z.object({...})` mengatakan bahwa data pendaftaran harus punya kolom `nama` dan `email`.
- `z.string()` mengatakan bahwa isi kolom harus berupa teks.
- `.trim()` membuang spasi yang tidak sengaja ada di awal atau akhir teks.
- `.min(3, "...")` mengharuskan nama memiliki minimal 3 karakter. Teks di dalam tanda kutip menjadi pesan jika aturan tidak terpenuhi.
- `z.email("...")` memeriksa bentuk alamat email dan menyiapkan pesannya jika bentuknya salah.

Schema tidak mengirim data dan tidak menyimpan data. Schema hanya memeriksa nilai dan memberi tahu apakah nilainya sesuai aturan.

## Hubungkan Zod dengan React Hook Form

Buka `project/app/daftar/form-pendaftaran.tsx`:

```tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { schemaPendaftaran } from "@/lib/schema-pendaftaran";

type DataPendaftaran = z.infer<typeof schemaPendaftaran>;

export default function FormPendaftaran() {
  const [pesan, setPesan] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DataPendaftaran>({
    resolver: zodResolver(schemaPendaftaran),
    defaultValues: { nama: "", email: "" },
  });

  async function kirim(data: DataPendaftaran) {
    try {
      await new Promise<void>((selesai) => setTimeout(selesai, 500));
      console.log("Data yang lolos pemeriksaan:", data);
      setPesan(`Data ${data.nama} siap dikirim.`);
      reset();
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error instanceof Error ? error.message : "Data gagal dikirim.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(kirim)} noValidate>
      <label htmlFor="nama">Nama</label>
      <input
        id="nama"
        {...register("nama")}
        aria-invalid={Boolean(errors.nama)}
        aria-describedby={errors.nama ? "nama-error" : undefined}
      />
      {errors.nama && (
        <p id="nama-error" role="alert">
          {errors.nama.message}
        </p>
      )}

      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        {...register("email")}
        aria-invalid={Boolean(errors.email)}
        aria-describedby={errors.email ? "email-error" : undefined}
      />
      {errors.email && (
        <p id="email-error" role="alert">
          {errors.email.message}
        </p>
      )}

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Mengirim..." : "Daftar"}
      </button>

      {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
      <p>{pesan}</p>
    </form>
  );
}
```

`z.infer<typeof schemaPendaftaran>` meminta TypeScript mengambil bentuk data dari schema. Jadi, kita tidak perlu menulis daftar kolom `nama` dan `email` dua kali. Baris ini membantu TypeScript saat kita menulis kode; pemeriksaan nilai tetap dilakukan oleh Zod.

`useState` di contoh ini hanya menyimpan pesan berhasil. Isi kolom dikelola React Hook Form, bukan oleh `useState`.

### Apa tugas React Hook Form?

`useForm()` menyiapkan alat untuk mengelola form. Kita mengambil beberapa alat dari hasilnya:

- **`register("nama")`** menghubungkan input nama ke React Hook Form. Hasilnya berisi nama kolom, penghubung ke elemen input, dan fungsi untuk mengikuti perubahan isinya. Karena itu kita tidak menulis `value` dan `onChange` sendiri.
- **`handleSubmit(kirim)`** menangani saat tombol Daftar ditekan dan mencegah halaman dimuat ulang. Fungsi ini meminta resolver memeriksa isi form. Jika semua kolom lolos, `handleSubmit` memanggil fungsi `kirim` dan memberikan data yang sudah diperiksa. Jika ada kolom yang salah, `kirim` tidak dijalankan.
- **`errors`** berisi pesan untuk kolom yang tidak lolos pemeriksaan. Contohnya, `errors.nama.message` berisi pesan untuk nama.
- **`defaultValues`** menentukan isi awal kolom, seperti nama dan email yang masih kosong.
- **`reset()`** mengembalikan isi kolom ke nilai awal setelah data berhasil diproses.
- **`isSubmitting`** bernilai `true` saat fungsi pengiriman sedang berjalan. Tombol dapat menampilkan "Mengirim..." dan tidak bisa ditekan lagi selama proses itu. Jeda setengah detik di contoh hanya untuk memperlihatkan perubahan tombol; aplikasi sungguhan menggantinya dengan pengiriman ke server.

`{...register("nama")}` terlihat seperti satu baris, tetapi React Hook Form memakai hasilnya untuk menghubungkan nama kolom, perubahan isi, dan elemen input. Karena itu kita tidak perlu menulis `useState` untuk setiap kolom.

Input yang memakai `register` dikelola seperti uncontrolled input: browser menyimpan isi kolom, dan React Hook Form membaca nilainya saat diperlukan. Ini berbeda dari controlled input yang menyimpan isi setiap kolom di state React.

### Beri tahu teknologi bantu tentang kolom yang salah

Contoh input di atas memakai dua atribut `aria-`. ARIA adalah kumpulan atribut yang memberi keterangan tambahan kepada teknologi bantu. Salah satunya, pembaca layar, adalah aplikasi yang membacakan isi halaman untuk pengguna.

- `aria-invalid={Boolean(errors.nama)}` memberi tahu teknologi bantu, seperti pembaca layar, bahwa kolom nama sedang salah. `Boolean(...)` mengubah ada atau tidaknya pesan error menjadi nilai `true` atau `false`: jika `errors.nama` ada, hasilnya `true`; jika tidak ada, hasilnya `false`.
- `aria-describedby={errors.nama ? "nama-error" : undefined}` menghubungkan kolom nama dengan pesan yang punya `id="nama-error"`. Saat pesan ada, pembaca layar dapat menyebutkan pesan itu untuk kolom yang sedang dibaca.
- `role="alert"` pada pesan meminta pembaca layar mengumumkan pesan saat pesan muncul.

`nama-error` bukan nama khusus dari React Hook Form atau Zod. Kita sendiri yang memilih nama tersebut sebagai `id` pada elemen `<p>` pesan error. Teksnya harus sama persis di dua tempat: `aria-describedby="nama-error"` pada input dan `id="nama-error"` pada pesan. Jika tidak ada error, `aria-describedby` bernilai `undefined`, jadi input tidak menunjuk ke pesan apa pun.

Atribut `aria-invalid` tidak memeriksa isi input dan tidak menampilkan pesan dengan sendirinya. Zod yang memeriksa isinya; React Hook Form menyimpan hasilnya di `errors`; atribut `aria-` membantu teknologi bantu menyampaikan hasil itu kepada pengguna.

### Jika pengiriman ke server gagal

Pesan dari Zod menjelaskan kolom yang tidak sesuai aturan. Pesan dari server bisa menjelaskan masalah lain, misalnya server sedang tidak tersedia. Di fungsi `kirim` pada contoh, bagian `catch` memakai `setError` untuk menampilkan pesan seperti ini:

```tsx
catch (error) {
  setError("root.server", {
    type: "server",
    message: error instanceof Error ? error.message : "Data gagal dikirim.",
  });
}
```

`setError("root.server", ...)` menyimpan pesan umum dari server di `errors.root.server.message`. Kode JSX di contoh menampilkan pesan itu di bawah tombol. Jeda setengah detik di contoh tidak menghasilkan error; ganti jeda itu dengan pengiriman ke server sungguhan. Jangan panggil `reset()` saat pengiriman gagal, supaya isi form masih bisa dicoba lagi.

### Apa tugas Zod Resolver?

`zodResolver(schemaPendaftaran)` adalah penghubung antara Zod dan React Hook Form:

1. React Hook Form mengambil isi kolom saat form dikirim.
2. Resolver memberikan isi itu kepada schema Zod.
3. Zod memeriksa setiap aturan.
4. Jika ada yang salah, resolver mengubah hasil Zod menjadi pesan di `errors`.
5. Jika semua aturan lolos, React Hook Form memanggil `kirim(data)`.

Tanpa resolver, React Hook Form tidak otomatis memakai schema Zod. Tanpa React Hook Form, kita masih bisa memanggil `schemaPendaftaran.safeParse(data)` sendiri seperti lesson sebelumnya.

## Ikuti alur form

Kirim form dengan nama `ab` dan email kosong:

- React Hook Form menghentikan fungsi `kirim` karena pemeriksaan belum lolos.
- Zod menyiapkan pesan untuk nama dan email.
- Resolver mengirim pesan tersebut ke `errors`.
- Pesan tampil di bawah kolom yang perlu diperbaiki.

Sekarang masukkan nama yang panjangnya minimal 3 karakter dan email yang benar. Fungsi `kirim` berjalan. Tombol menampilkan "Mengirim..." sebentar. Setelah itu, console menampilkan data yang lolos pemeriksaan dan kolom dikosongkan.

Di contoh ini, `kirim` baru menampilkan data. Dalam aplikasi sungguhan, ganti bagian itu dengan pengiriman ke server. Jika pengiriman gagal, tampilkan pesan gagal dan jangan jalankan `reset()`.

## Mengapa memakai dua alat?

| Alat | Tugas |
| --- | --- |
| React Hook Form | Mengelola kolom, proses pengiriman, dan pesan di form |
| Zod | Menyimpan aturan dan memeriksa isi form |
| `zodResolver` | Mengirim hasil pemeriksaan Zod ke React Hook Form |

Untuk form kecil, `useState` dan pemeriksaan manual sudah cukup. React Hook Form dan Zod berguna saat form punya banyak kolom atau aturan pemeriksaan yang perlu dipakai di beberapa tempat.

Pemeriksaan di browser tetap bisa dilewati. Server harus memeriksa data lagi sebelum menerimanya.

## Ringkasan

- ✅ Form handling adalah alur membaca, memeriksa, menampilkan pesan, dan mengirim isi form.
- ✅ React Hook Form mengelola input dan proses form; `register` menghubungkan input, `handleSubmit` menangani pengiriman, dan `errors` menyimpan pesan.
- ✅ Zod menyimpan aturan dalam schema dan memeriksa nilai yang dikirim pengguna.
- ✅ `zodResolver` menghubungkan hasil Zod dengan pesan yang dikelola React Hook Form.
- ❌ Pemeriksaan di browser tidak menggantikan pemeriksaan di server.

Berikutnya, kita pakai React Hook Form untuk mengisi form edit dari data GET API. Setelah lesson itu, kerjakan quiz dan lanjutkan project yang sama di tugas.
