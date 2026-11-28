---
type: lesson
title: "Validasi dengan schema (Zod)"
template: baca
previews: false
terminal: false
focus: /project/lib/schema-pendaftaran.ts
---

# Validasi dengan schema: kumpulkan aturan di satu tempat

Di lesson sebelumnya, kita memakai `if` untuk memeriksa setiap kolom. Cara itu bisa dipakai, tetapi fungsi pemeriksaannya akan bertambah panjang saat kolom form bertambah.

Kita bisa mengumpulkan aturan dalam satu **schema**. Schema adalah daftar aturan tentang data yang boleh diterima. **Zod** adalah paket tambahan yang membantu kita menulis dan memeriksa daftar aturan tersebut.

## Pasang Zod

```bash
npm install zod
```

## Menulis schema

Buka `project/lib/schema-pendaftaran.ts` — file yang menyimpan aturan untuk form pendaftaran:

```ts
import { z } from "zod";

export const schemaPendaftaran = z.object({
  nama: z.string().min(3, "Nama minimal 3 karakter"),
  email: z.email("Format email belum benar"),
});
```

Baca aturan di dalam schema:

- `z.object({...})` berarti data yang diperiksa harus punya kolom `nama` dan `email`.
- `z.string().min(3, "...")` berarti `nama` harus berupa teks dengan minimal 3 karakter. Jika tidak, Zod menyiapkan pesan di dalam tanda kutip.
- `z.email("...")` berarti `email` harus ditulis dengan bentuk alamat email. Jika tidak, Zod menyiapkan pesan yang ada di dalam tanda kutip.

Aturan dan pesan untuk setiap kolom sekarang tersimpan di file schema. Form bisa memakai schema itu untuk memeriksa isinya.

Pemeriksaan `z.email()` hanya memeriksa bentuk alamatnya. Zod tidak mengirim email dan tidak bisa memastikan alamat tersebut benar-benar dimiliki seseorang.

## Memakai schema saat form dikirim

Buka `project/app/daftar/form-pendaftaran.tsx`. Bentuk formnya sama seperti lesson sebelumnya. Bedanya, fungsi yang berisi beberapa `if` diganti dengan satu pemeriksaan:

```tsx
const hasil = schemaPendaftaran.safeParse({ nama, email });

if (!hasil.success) {
  setErrors(hasil.error.flatten().fieldErrors);
  return; // berhenti — jangan kirim
}
```

Cara membacanya:

- `safeParse` meminta Zod memeriksa `nama` dan `email` dengan aturan di schema.
- Jika semua kolom sesuai aturan, `hasil.success` bernilai `true`. Jika ada kolom yang tidak sesuai, nilainya `false`.
- `hasil.error.flatten().fieldErrors` mengumpulkan pesan berdasarkan nama kolom. Contohnya, `{ nama: ["Nama minimal 3 karakter"] }` berarti nama perlu diperbaiki.
- Pesan-pesan tersebut disimpan di `errors`. Karena satu kolom bisa punya beberapa pesan, tampilan mengambil pesan pertama dengan `errors.nama[0]`.

## Buktikan di console

Di dalam blok `if (!hasil.success)`, tambahkan baris ini sebelum `setErrors`:

```tsx
console.log(hasil.error.flatten().fieldErrors);
```

Kirim form dengan nama `ab` dan email kosong. Console menampilkan alasan untuk kedua kolom:

```text
{ nama: ["Nama minimal 3 karakter"], email: ["Format email belum benar"] }
```

Zod mengumpulkan semua pesan dalam satu hasil pemeriksaan. Kita tidak perlu menulis `if` sendiri untuk setiap kolom.

## Kapan schema berguna?

- **Aturan terkumpul di satu tempat.** Saat menambah kolom, kita bisa menambahkan aturannya di schema.
- **Schema bisa dipakai di browser dan server.** Server tetap harus menjalankan pemeriksaan sendiri. Memakai file aturan yang sama membantu menjaga agar aturannya tetap sama.

:::info{title="react-hook-form: alat untuk form dengan banyak kolom"}
`react-hook-form` adalah paket untuk mengelola banyak kolom form. Paket ini bisa dipakai bersama Zod, tetapi tidak perlu dipakai di contoh ini. Cara `value` + `onChange` dan `safeParse` sudah cukup untuk memahami pemeriksaan dengan schema.
:::

:::tip{title="Isi form tetap ada saat pindah halaman"}
Di pertemuan 05, kita memakai Zustand untuk berbagi nilai antara beberapa komponen. Jika pengguna perlu berpindah halaman saat mengisi form, isi form bisa disimpan di **store** Zustand (tempat menyimpan nilai bersama) agar tetap tersedia saat pengguna kembali. Nilai bersama yang bisa dipakai beberapa komponen disebut **global state**. Store biasa tidak menyimpan isi form setelah halaman dimuat ulang; untuk itu perlu cara penyimpanan tambahan.
:::

## Ringkasan

- ✅ Schema adalah daftar aturan untuk memeriksa data form.
- ✅ `safeParse` menjalankan aturan, lalu memberi tahu apakah isi form sesuai.
- ✅ `fieldErrors` mengumpulkan pesan berdasarkan kolom yang perlu diperbaiki.
- ❌ Pemeriksaan di browser tidak menggantikan pemeriksaan di server. Server tetap harus memeriksa data yang diterimanya.

Berikutnya, kita hubungkan schema Zod ke React Hook Form supaya aturan dan pesan form dikelola bersama.
