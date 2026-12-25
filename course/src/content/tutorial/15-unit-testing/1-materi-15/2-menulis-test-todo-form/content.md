---
type: lesson
title: "Menulis test untuk TodoForm"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-form.test.tsx
---

# Menulis test untuk TodoForm

Di pertemuan 11, `TodoForm` menerima fungsi `saatTambah` dari komponen induknya. Kita bisa menguji form tanpa menghubungi API: ganti fungsi itu dengan fungsi tiruan, lalu periksa apakah form memanggilnya dengan teks yang benar.

## Fungsi tiruan untuk menggantikan API

**Fungsi tiruan** (*mock function*) adalah fungsi pengganti yang dipakai saat test. Kita bisa memeriksa apakah fungsi itu dipanggil dan nilai apa yang dikirim kepadanya.

Buka `project/app/todo/_components/todo-form.test.tsx`:

```tsx
import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "./todo-form";

describe("TodoForm", () => {
  it("tidak mengirim teks yang kurang dari tiga karakter", async () => {
    const saatTambah = vi.fn(async (_teks: string) => {});
    const user = userEvent.setup();
    render(<TodoForm saatTambah={saatTambah} />);

    await user.type(screen.getByPlaceholderText("Tugas baru..."), "ab");
    await user.click(screen.getByRole("button", { name: "Tambah" }));

    expect(saatTambah).not.toHaveBeenCalled();
  });
});
```

`render()` menampilkan komponen pada halaman tiruan. `screen` mencari elemen yang terlihat, sedangkan `userEvent` mengetik dan menekan tombol seperti orang. `expect()` memeriksa apakah hasilnya sesuai harapan.

## Periksa hasil yang dikirim form

Test kedua memastikan spasi di awal dan akhir dibuang, fungsi induk dipanggil, lalu input dikosongkan:

```tsx
it("mengirim teks yang sudah dirapikan lalu mengosongkan input", async () => {
  const saatTambah = vi.fn(async (_teks: string) => {});
  const user = userEvent.setup();
  render(<TodoForm saatTambah={saatTambah} />);
  const input = screen.getByPlaceholderText("Tugas baru...");

  await user.type(input, "  Belajar Next.js  ");
  await user.click(screen.getByRole("button", { name: "Tambah" }));

  expect(saatTambah).toHaveBeenCalledWith("Belajar Next.js");
  await waitFor(() => expect(input).toHaveValue(""));
});
```

`waitFor()` menunggu perubahan yang terjadi setelah fungsi async selesai. Tanpanya, test bisa memeriksa input sebelum form sempat mengosongkannya.

## Periksa saat penyimpanan gagal

Kita juga bisa membuat fungsi tiruan gagal untuk memeriksa pesan error:

```tsx
const saatTambah = vi.fn(async (_teks: string) => {
  throw new Error("server gagal");
});

// Setelah mengetik teks yang valid dan menekan Tambah:
expect(
  await screen.findByText("Gagal menyimpan tugas ke server. Coba lagi."),
).toBeInTheDocument();
```

`findByText()` menunggu sampai pesan muncul. Test ini tidak mengirim data ke API sungguhan — fungsi API sudah diganti dengan fungsi tiruan.

## Jalankan test

Simpan file dengan nama yang berakhiran `.test.tsx`, lalu jalankan:

```bash
npm run test
```

Tanda lulus berarti hasil yang ditampilkan form sesuai dengan yang diperiksa. Jika test gagal, Vitest menunjukkan file dan baris yang perlu diperiksa.

## Buktikan sendiri

- Jalankan `npm run test` dan pastikan semua test `TodoForm` lulus.
- Ubah sementara nilai minimal karakter dari 3 menjadi 4 pada `todo-form.tsx`. Test pertama seharusnya gagal karena sekarang `"ab"` tetap ditolak, tetapi test untuk teks valid masih lulus.
- Kembalikan nilai minimal menjadi 3.

## Ringkasan

- ✅ `vi.fn()` menggantikan fungsi API sehingga test tidak mengirim data sungguhan.
- ✅ `userEvent` mengetik dan menekan tombol; `screen` mencari elemen yang terlihat.
- ✅ `waitFor()` dan `findByText()` menunggu perubahan yang terjadi setelah proses async.
- ✅ Test mengunci perilaku form: validasi, data yang dikirim, dan pesan jika gagal.

Selanjutnya, kerjakan Quiz lalu tambahkan test untuk perilaku Todo di project-mu.
