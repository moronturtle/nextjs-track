---
type: lesson
title: "List rendering: kartu, tabel, dan state"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-table.tsx
---

# Langkah 4: list rendering — kartu, tabel, dan state

Server sudah mengirim daftar yang sesuai dengan pencarian, filter, dan halaman. Bentuk tampilan tidak mengubah data. Kita bisa menampilkan daftar tugas yang sama sebagai kartu atau tabel.

**List rendering** berarti menampilkan daftar dengan membuat satu komponen untuk setiap item. Di React, kita memakai `map` untuk membuat setiap kartu atau baris tabel.

## Kartu atau tabel?

Kartu cocok saat setiap tugas memiliki beberapa informasi dan membutuhkan ruang lebih luas. Tabel cocok saat pengguna perlu membaca dan membandingkan banyak tugas dengan kolom yang sama.

`project/app/todo/_components/todo-card-list.tsx` — komponen lokal yang membuat satu kartu untuk setiap tugas — memakai `map` dan `todo.id` sebagai `key`:

```tsx
<ul aria-label="Daftar tugas dalam bentuk kartu">
  {todos.map((todo) => (
    <li key={todo.id}>
      <span>{todo.selesai ? "Selesai" : "Belum selesai"}</span>
      <h2>{todo.teks}</h2>
    </li>
  ))}
</ul>
```

`key` adalah penanda unik untuk setiap data. Gunakan `todo.id`, bukan nomor urut dari `map`, supaya React mengenali tugas yang sama saat daftar berubah.

`project/app/todo/_components/todo-table.tsx` — komponen lokal untuk tampilan tabel — memakai elemen HTML tabel:

```tsx
<table>
  <caption>Daftar tugas</caption>
  <thead>
    <tr>
      <th scope="col">Tugas</th>
      <th scope="col">Status</th>
      <th scope="col">Aksi</th>
    </tr>
  </thead>
  <tbody>
    {todos.map((todo) => (
      <tr key={todo.id}>
        <th scope="row">{todo.teks}</th>
        <td>{todo.selesai ? "Selesai" : "Belum selesai"}</td>
        <td>...</td>
      </tr>
    ))}
  </tbody>
</table>
```

`caption` memberi nama pada tabel, sedangkan `scope` menjelaskan hubungan judul kolom dengan isinya. Informasi ini juga membantu alat pembaca layar.

## Tampilkan pesan untuk setiap state data

Data dari server tidak selalu langsung tersedia. Siapkan tampilan untuk empat state berikut:

| State | Kapan ditampilkan |
| --- | --- |
| Memuat | Permintaan sedang berjalan |
| Gagal | Permintaan ke server gagal |
| Kosong | Permintaan berhasil, tetapi tidak ada tugas yang cocok |
| Berhasil | Ada tugas yang bisa ditampilkan |

`project/components/ui/data-state.tsx` — komponen bersama untuk menampilkan pesan saat data sedang dimuat, gagal, atau kosong — juga bisa dipakai di halaman lain. Komponen kartu dan tabel tetap berada di folder Todo karena hanya dipakai di halaman Todo.

```tsx
if (sedangMemuat) {
  return <LoadingState label="Memuat daftar tugas..." />;
}

if (error) {
  return <ErrorState message={error} saatCobaLagi={muatUlang} />;
}

if (todos.length === 0) {
  return (
    <EmptyState
      title="Tidak ada tugas yang cocok"
      description="Ubah kata pencarian atau filter status."
    />
  );
}
```

Hasil kosong bukan tanda ada kesalahan. Artinya, permintaan berhasil tetapi tidak ada tugas yang cocok. Jika permintaan gagal, tampilkan pesan kesalahan dan pilihan untuk mencoba lagi.

## Peran tiap folder

- `project/types/todo.ts` — bentuk data `Todo` dan pilihan filter yang dipakai bersama.
- `project/lib/todo-api.ts` — menyusun URL dan mengirim permintaan ke server.
- `project/contexts/todo-context.tsx` — menyimpan daftar, pencarian, filter, halaman, state pemuatan, dan pesan kesalahan.
- `project/components/ui/` — komponen bersama yang dapat dipakai di beberapa halaman.
- `project/app/todo/_components/` — komponen khusus halaman Todo, seperti kartu dan tabel.
- `project/styles/` — aturan tampilan untuk komponen.

Dengan susunan ini, kamu bisa menemukan kode data, komponen, dan tampilan di folder yang sesuai.

## Coba di project-mu

Pilih tampilan kartu, lalu ubah ke tabel. Daftar tugasnya tetap sama; yang berubah hanya cara daftar itu ditampilkan.

Cari kata yang tidak ada untuk melihat pesan bahwa tidak ada tugas yang cocok. Untuk melihat tampilan pemuatan, buka DevTools, perlambat jaringan, lalu ketik kata pencarian. Untuk melihat pesan gagal, hentikan server API lalu tekan "Coba lagi".

## Ringkasan

- ✅ `map` membuat satu kartu atau baris untuk setiap tugas.
- ✅ `todo.id` menjadi `key` yang stabil untuk React.
- ✅ Kartu dan tabel memakai data yang sama, tetapi menyajikannya dengan cara berbeda.
- ✅ Memuat, gagal, kosong, dan berhasil adalah state yang berbeda.
- ✅ Komponen umum berada di folder global; komponen khusus Todo berada dekat halaman Todo.

Pencarian, tampilan daftar, dan pesan untuk setiap state data sudah siap. Berikutnya, kita muat halaman berikutnya saat pengguna menggulir.
