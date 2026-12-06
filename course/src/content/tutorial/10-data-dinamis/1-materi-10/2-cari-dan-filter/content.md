---
type: lesson
title: "Cari dan filter daftar Todo"
template: baca
previews: false
terminal: false
focus: /project/lib/debounce.ts
---

# Langkah 2: cari dan filter daftar Todo

Pada langkah sebelumnya, kita sudah mengenal query `q` untuk mencari Todo dan `status` untuk memilih tugas yang selesai atau belum selesai. Sekarang, kita pakai kedua nilai itu dari kotak pencarian dan filter status.

**State** adalah nilai yang React simpan agar tampilan dapat diperbarui saat pengguna berinteraksi. Buka `project/contexts/todo-context.tsx` — Context ini menyimpan daftar Todo, kata pencarian, status filter, dan fungsi yang dipakai komponen halaman.

## Simpan kata pencarian dan pilihan status di Context

```tsx
const [q, setQ] = useState("");
const [status, setStatus] = useState<FilterTodo>("semua");

const muat = useCallback(async () => {
  setSedangMemuat(true);
  setError(null);
  try {
    const data = await api.bacaTodos(OWNER, { q, status });
    setTodos(data.todos);
    setTotal(data.total);
  } catch {
    setError("Gagal memuat daftar tugas dari server");
  } finally {
    setSedangMemuat(false);
  }
}, [q, status]);
```

Kotak pencarian dan tombol filter tidak meminta data sendiri — mereka cukup mengubah `q` atau `status`. Urutannya seperti ini:

1. Kamu mengetik di kotak pencarian → `setQ` menyimpan huruf terbaru. Klik tombol filter → `setStatus` menyimpan pilihan terbaru.
2. `q` atau `status` berubah → daftar dependency `[q, status]` membuat React memperbarui fungsi `muat` dengan nilai terbaru.
3. `muat` berubah → `useEffect` menjadwalkannya lewat `debounce` — permintaan baru dikirim 300 milidetik setelah perubahan terakhir.
4. `muat` menyimpan daftar Todo dan jumlah hasil dari respons server ke state.

`Context` menyediakan `q` dan `status` untuk kotak pencarian dan daftar. Dengan begitu, keduanya memakai nilai yang sama tanpa meneruskan props lewat komponen perantara.

## Gunakan debounce pada pencarian

Setiap huruf yang kamu ketik mengubah nilai `q`. Jika setiap huruf langsung meminta data, satu kata pencarian bisa menghasilkan banyak permintaan ke server.

**Debounce** menunggu sampai tidak ada perubahan selama waktu tertentu sebelum menjalankan fungsi. Jika ada perubahan baru sebelum jeda habis, jadwal sebelumnya dibatalkan dan hitungan waktunya dimulai lagi.

Fungsi `debounce` ada di `project/lib/debounce.ts` — fungsi bantu yang bisa dipakai ulang tanpa menyalin kodenya. Panggil `debounce(fungsi, jeda)`. Hasilnya adalah fungsi baru yang bisa dipanggil seperti fungsi biasa. Contoh kecil ini memakai fungsi bernama `kirimPencarian` untuk melihat aturan pakainya:

```ts
const kirimPencarian = debounce((kata: string) => {
  console.log("Kata pencarian:", kata);
}, 300);

kirimPencarian("bela"); // menjadwalkan pemanggilan
kirimPencarian("belajar"); // mengganti jadwal sebelumnya

kirimPencarian.cancel(); // menghentikan timer, callback tidak jadi dipanggil
kirimPencarian.flush(); // menjalankan callback sekarang, tanpa menunggu jeda
```

- Setiap kali fungsi hasil `debounce` dipanggil, callback dijadwalkan untuk dijalankan setelah `delay` milidetik. Panggilan baru sebelum jeda habis mengganti jadwal sebelumnya.
- `cancel()` menghentikan timer tanpa menjalankan callback.
- `flush()` menjalankan callback segera, sebelum timer selesai.

Di dalamnya, `debounce` memakai `setTimeout` untuk membuat jadwal dan `clearTimeout` untuk membatalkannya. Tipe `Args` menjaga agar fungsi hasil debounce menerima argumen yang sama dengan callback. Pada contoh di atas, argumennya tetap berupa `kata` bertipe `string`.

`kirimPencarian` hanya contoh untuk membaca API helper. Di project Todo, yang dibungkus `debounce` adalah `muat` itu sendiri — di `project/contexts/todo-context.tsx`. Karena `q` dan `status` sama-sama ada di dependency `muat`, mengetik dan klik filter lewat jalur yang sama: perubahan apa pun menjadwalkan `muat`, dan jadwal lama dibatalkan kalau ada perubahan baru sebelum 300 milidetik habis.

```tsx
import { debounce } from "@/lib/debounce";

useEffect(() => {
  const muatDenganJeda = debounce(muat, 300);
  muatDenganJeda();
  return muatDenganJeda.cancel;
}, [muat]);
```

- `debounce(muat, 300)` membuat fungsi baru yang menjalankan `muat` 300 milidetik setelah dipanggil terakhir.
- `muatDenganJeda()` menjadwalkan pemanggilan setiap kali `muat` berubah — yaitu setiap kali `q` atau `status` berubah.
- `return muatDenganJeda.cancel` membatalkan jadwal lama sebelum React menjadwalkan yang baru. Ini yang membuat ketikan cepat hanya menghasilkan satu permintaan — dengan `q` terbaru.

:::warning {title="Buat debounce di dalam useEffect atau useMemo"}
`debounce` menyimpan timer di variabel miliknya sendiri. Jangan menulis `const cari = debounce(...)` langsung di dalam fungsi komponen karena setiap render akan membuat fungsi dan timer baru. Buat fungsi debounce di dalam `useEffect` seperti contoh, atau di `useMemo` jika fungsi itu dipakai oleh event handler.
:::

## Muat ulang daftar setelah Todo berubah

Setelah Todo berhasil ditambah, diubah, atau dihapus, Context memanggil `muat()` untuk meminta daftar terbaru:

```tsx
const tambahTodo = useCallback(async (teks: string) => {
  await api.tambahTodo(OWNER, teks);
  await muat();
}, [muat]);
```

`muat()` meminta daftar terbaru setelah perubahan berhasil disimpan. Karena `muat` memakai `q` dan `status` yang aktif, hasil yang tampil tetap sesuai dengan pencarian dan filter saat ini.

## Hubungkan pencarian dan filter ke Context

`project/app/todo/_components/todo-app.tsx` — komponen lokal yang menyusun halaman Todo — menghubungkan kotak pencarian dan pilihan filter ke Context:

```tsx
const { todos, sedangMemuat, error, q, setQ, status, setStatus } = useTodos();

<input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Cari tugas..." />
<TodoFilter pilihan={status} saatPilih={setStatus} />
```

Input terikat ke `q`, dan `TodoFilter` mengubah `status`. Karena keduanya adalah dependency `muat`, mengetik dan klik filter sama-sama menjadwalkan permintaan lewat `debounce` — termasuk klik filter cepat berkali-kali, yang hanya mengirim satu permintaan dengan pilihan terakhir.

`TodoApp` menyusun halaman dari komponen yang sudah kamu bangun di pertemuan sebelumnya: `TodoForm` — form untuk menambah tugas, `TodoFilter` — tombol pilihan status, dan `TodoList` — daftar yang membuat satu `TodoItem` untuk setiap tugas. Kode ketiganya ada di panel file, jadi kamu bisa membacanya lagi kapan saja.

Daftar `todos` sudah difilter oleh server, jadi `TodoApp` tidak perlu memfilter ulang dengan `useMemo`.

## Coba di project-mu

- Ketik kata di kotak pencarian, lalu berhenti sejenak. Periksa tab Network: URL permintaan memuat kata terbaru pada `q=...` — dan hanya terkirim sekali setelah kamu berhenti mengetik.
- Pilih "Belum selesai". Permintaan juga lewat debounce yang sama — URL memuat `status=false` 300 milidetik setelah klik, dan daftar hanya berisi tugas dengan `selesai: false`.
- Ketik kata yang tidak ada. Server mengirim `todos: []`. Pesan untuk hasil kosong akan kita tampilkan pada Langkah 4.

## Ringkasan

- ✅ Context menyimpan `q` dan `status` untuk pencarian dan filter.
- ✅ Debounce menjeda `muat` — `q` dan `status` lewat jalur yang sama, jadi perubahan cepat hanya mengirim satu permintaan.
- ✅ Setelah data berubah, aplikasi meminta daftar terbaru dari server.
- ✅ `TodoApp` menghubungkan kontrol halaman dengan Context.

Pencarian dan filter sekarang mengubah permintaan ke server. Berikutnya, kita tampilkan hasilnya per halaman.
