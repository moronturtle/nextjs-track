---
type: lesson
title: "Mengenal Data Dinamis"
template: baca
previews: false
terminal: false
focus: /project/lib/todo-api.ts
---

# Mengenal data dinamis

Di tugas edit Todo sebelumnya, kita sudah memakai dua bentuk URL:

| Contoh URL | Parameter | Tujuan |
| --- | --- | --- |
| `GET /api/todos?owner=nami` | Query parameter `owner=nami` | Meminta daftar Todo milik Nami |
| `PUT /api/todos/123?owner=nami` | Path parameter `123`; query parameter `owner=nami` | Mengubah Todo nomor 123 milik Nami |

## Path parameter dan query parameter

**Path parameter** adalah nilai di dalam jalur URL. Pada `/api/todos/123`, angka `123` menunjukkan Todo yang diminta.

**Query parameter** adalah nilai setelah tanda `?`. Pada `/api/todos?owner=nami`, `owner=nami` memilih daftar milik Nami. Jika URL memiliki beberapa query parameter, pisahkan masing-masing dengan tanda `&`.

Parameter path dan query bukan data itu sendiri. Nilainya memberi petunjuk kepada server tentang Todo atau daftar yang diminta.

## Apa yang dimaksud data dinamis?

Data dinamis adalah data yang dapat berubah sesuai permintaan pengguna atau perubahan data di server. Pada contoh Todo ini, daftar diambil dari server, bukan ditulis langsung di komponen.

Contohnya, `/api/todos/123` meminta Todo nomor 123, sedangkan `/api/todos/456` meminta Todo yang lain. Query `owner=nami` meminta daftar milik Nami. Jika nilai parameter atau data di server berubah, hasil yang dikirim juga bisa berbeda.

Dalam pertemuan ini, kita menambah query `q`, `status`, `page`, dan `limit` agar daftar dapat dicari, difilter, dan dibagi per halaman.

## Server memfilter sebelum mengirim

API `GET /api/todos` menerima beberapa parameter query:

| Parameter query | Kegunaan | Contoh |
| --- | --- | --- |
| `owner` | memilih Todo milik siapa yang diminta | `?owner=budi` |
| `q` | mencari kata di teks tugas | `?q=fetch` |
| `status` | memilih tugas berdasarkan nilai boolean `selesai` | `?status=true` atau `?status=false` |
| `page` | memilih nomor halaman | `?page=2` |
| `limit` | membatasi jumlah tugas per halaman | `?limit=5` |

Parameter tersebut dapat digabungkan. Untuk contoh ini, kita memakai `owner=demo` — laci yang sudah berisi tugas contoh, termasuk "Belajar dasar fetch" dengan `selesai: true`. Owner yang belum pernah dipakai memulai dengan daftar kosong; tugas di dalamnya hanya yang dibuat oleh pemilik nama itu. Di project-mu, pakai namamu sendiri seperti di pertemuan sebelumnya.

```text
GET /api/todos?owner=demo&q=belajar&status=true&page=1&limit=5
```

URL itu meminta server mencari tugas milik `demo` yang teksnya memuat "belajar" dan memiliki `selesai: true`. Server memfilter data lebih dulu, lalu mengirim hasil halaman pertama dengan batas lima tugas.

`GET` adalah metode untuk meminta data tanpa mengubahnya. Tanda `?` memulai query parameter, sedangkan `&` memisahkan satu query parameter dari yang lain.

## Respons dari server

Dengan isi laci `demo` saat ini, respons untuk URL di atas berisi satu tugas yang cocok:

```json
{
  "todos": [
    { "id": 1, "teks": "Belajar dasar fetch", "selesai": true }
  ],
  "total": 1,
  "page": 1,
  "limit": 5,
  "totalHalaman": 1
}
```

`todos` berisi tugas pada halaman yang diminta. `total` menunjukkan jumlah semua tugas yang cocok sebelum dibagi ke beberapa halaman. `totalHalaman` menunjukkan jumlah halaman yang tersedia.

Nilai `status` di URL mengikuti nilai boolean pada field `selesai`: `status=true` memilih Todo dengan `selesai: true`, sedangkan `status=false` memilih Todo dengan `selesai: false`. Jika parameter `status` tidak dikirim, API mengirim semua tugas.

Buka `project/lib/todo-api.ts` — file yang mengirim permintaan ke API. Fungsi `bacaTodos` menyusun parameter query:

```ts
import type { DaftarTodos, FilterTodo, Todo } from "@/types/todo";

export async function bacaTodos(
  owner: string,
  opsi: {
    q?: string;
    status?: FilterTodo;
    page?: number;
    limit?: number;
  } = {},
): Promise<DaftarTodos> {
  const params = new URLSearchParams({ owner });
  if (opsi.q) params.set("q", opsi.q);
  if (opsi.status === "belum") params.set("status", "false");
  if (opsi.status === "selesai") params.set("status", "true");
  if (opsi.page) params.set("page", String(opsi.page));
  if (opsi.limit) params.set("limit", String(opsi.limit));

  const res = await kirimRequest(`/api/todos?${params}`);
  return res.json();
}
```

`URLSearchParams` menyusun query parameter dan menangani spasi atau karakter khusus sesuai format URL. Opsi yang kosong tidak ditambahkan.

`FilterTodo` menyimpan pilihan yang mudah dibaca di tampilan. Fungsi `bacaTodos` mengubah pilihan "Belum selesai" menjadi `status=false` dan "Selesai" menjadi `status=true` sebelum mengirim permintaan.

`project/types/todo.ts` — file yang menetapkan bentuk Todo dan respons daftar — berisi tiga tipe penting. `Todo.selesai` bertipe boolean, `FilterTodo` menyimpan pilihan `semua`, `belum`, atau `selesai`, dan `DaftarTodos` menjelaskan data respons seperti `todos`, `total`, `page`, `limit`, dan `totalHalaman`.

## Filter di browser atau di server?

Memfilter daftar bisa dilakukan di dua tempat. Keduanya benar — yang menentukan adalah di mana datanya berada:

| Kondisi data | Difilter di mana |
| --- | --- |
| Semua data sudah terkirim ke browser dan jumlahnya sedikit | Di browser dengan `useMemo` — tidak perlu meminta server lagi |
| Data banyak sehingga dikirim per halaman | Di server — browser hanya memegang sebagian data, jadi hasil filter di browser tidak lengkap |

Kenapa data banyak tidak bisa difilter di browser? Karena browser cuma memegang satu halaman — misalnya 5 dari 200 tugas. Memfilter 5 tugas itu tidak akan menemukan tugas di halaman lain. Kalau server yang memfilter, pencarian mencakup semua 200 tugas.

Pada pertemuan ini datanya di server, jadi kita meminta server memfilter daftar agar browser hanya menerima tugas yang sesuai dengan pencarian dan filter.

## Coba di project-mu

Jalankan API latihan dan project Next.js milikmu. Buka halaman Todo, lalu periksa permintaan `GET /api/todos` di tab Network pada DevTools.

Ketik kata `fetch` di kotak pencarian, lalu periksa tab Network. URL permintaan akan memuat `q=fetch`. Buka respons API untuk melihat nilai `total`, `page`, dan `totalHalaman`.

## Ringkasan

- ✅ Parameter query memberi tahu server kata, status, dan halaman yang diminta.
- ✅ Server memfilter data sebelum mengirim daftar ke browser.
- ✅ `total` menunjukkan jumlah hasil, sedangkan `totalHalaman` menunjukkan jumlah halaman.
- ✅ `URLSearchParams` menyusun query parameter dengan aman.

Berikutnya, kita sambungkan kotak pencarian dan pilihan status ke parameter tersebut.
