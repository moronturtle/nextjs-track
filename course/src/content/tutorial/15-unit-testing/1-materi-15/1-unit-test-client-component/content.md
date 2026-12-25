---
type: lesson
title: "Pertemuan 15 — Unit Testing Client Component"
template: baca
previews: false
terminal: false
focus: /project/vitest.config.mts
---

# Pertemuan 15 — Unit Testing Client Component

Di pertemuan 14, kita memastikan tampilan Todo tetap nyaman pada berbagai ukuran layar. Sekarang kita periksa perilaku komponennya dengan **unit test**.

Unit test adalah pemeriksaan otomatis untuk satu bagian kecil program. **Client Component** adalah komponen Next.js yang memakai `"use client"` supaya dapat menyimpan state dan menangani tindakan seperti mengetik atau menekan tombol di browser. `TodoForm` adalah Client Component. Kita akan memeriksa apakah form menolak teks terlalu pendek, mengirim teks yang benar, dan menampilkan pesan jika penyimpanan gagal.

## Apa yang akan kita uji?

Kita akan memakai tiga alat:

- **Vitest** mencari dan menjalankan file test, lalu menampilkan hasilnya.
- **React Testing Library** menampilkan komponen di halaman browser tiruan dan membantu kita mencari tombol atau input.
- **jsdom** menyediakan halaman tiruan tanpa membuka browser sungguhan.

Kita menguji komponen dari hal yang terlihat dan dilakukan orang: mengetik, menekan tombol, lalu memeriksa hasilnya. Kita tidak menguji class warna atau cara internal React bekerja.

:::info{title="Batas unit test"}
Vitest cocok untuk fungsi dan Client Component seperti `TodoForm`. Untuk alur yang membutuhkan browser sungguhan atau Server Component async, gunakan pengujian end-to-end (E2E) — pengujian yang menjalankan alur aplikasi dari browser.
:::

## Pasang alat test

Di terminal project-mu, jalankan:

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/user-event @testing-library/jest-dom vite-tsconfig-paths
```

`-D` menaruh alat-alat ini sebagai kebutuhan pengembangan; paket tersebut tidak dikirim sebagai bagian dari aplikasi ke pengunjung.

`package.json` adalah file yang mencatat perintah dan paket yang dipakai project. Tambahkan script berikut di bagian `scripts`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

`npm run test` menjalankan semua test sekali. `npm run test:watch` tetap berjalan dan mengulang test saat file berubah.

## Hubungkan Vitest dengan project

Buka `project/vitest.config.mts` di panel File. File ini mengatur Vitest agar mengenali JSX React, alias `@/`, dan halaman browser tiruan:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
```

File `vitest.setup.ts` mendaftarkan pemeriksaan tambahan seperti `toBeInTheDocument()`:

```ts
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

afterEach(() => cleanup());
```

`cleanup()` mengosongkan halaman tiruan setelah setiap test. Dengan begitu, satu test tidak meninggalkan tombol atau teks yang mengganggu test berikutnya.

## Buktikan sendiri

- Buat dua file pengaturan tersebut di project-mu.
- Jalankan `npm run test`. Vitest seharusnya berjalan dan memberi tahu bahwa belum ada file test, bukan error karena pengaturan.
- Di lesson berikutnya, kita tambahkan test pertama untuk `TodoForm`.

## Ringkasan

- ✅ Unit test memeriksa satu bagian program secara terpisah.
- ✅ Vitest menjalankan test, React Testing Library membantu berinteraksi dengan komponen, dan jsdom menyediakan halaman tiruan.
- ✅ `vitest.config.mts` mengatur cara Vitest membaca project.

Berikutnya, kita uji form Todo dengan mengetik dan menekan tombol seperti yang dilakukan orang.
