---
type: lesson
title: "Pagination"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-pagination.tsx
---

# Langkah 3: pagination

Jika semua tugas ditampilkan sekaligus, halaman bisa terlalu panjang dan server perlu mengirim banyak data. **Pagination** (pembagian halaman) adalah cara membagi daftar menjadi beberapa halaman.

URL `?page=2&limit=5` meminta server mengirim lima tugas pada halaman kedua, bukan seluruh daftar.

## Simpan nomor halaman di Context

Di Context, kita menyimpan nomor halaman yang sedang dibuka dan jumlah halaman yang tersedia:

```tsx
const [page, setPage] = useState(1);
const [limit, setLimit] = useState(5);
const [totalHalaman, setTotalHalaman] = useState(1);

const muat = useCallback(async () => {
  const data = await api.bacaTodos(OWNER, { q, status, page, limit });
  setTodos(data.todos);
  setTotal(data.total);
  setTotalHalaman(data.totalHalaman);
  setPage(data.page);
}, [q, status, page, limit]);
```

Daftar dependency `muat` adalah `[q, status, page, limit]`. Karena `muat` memakai keempat nilai itu, React membuat versi fungsi yang baru saat salah satunya berubah. Jika `page` berubah, `useEffect` menjalankan `muat` untuk meminta halaman baru dari server.

Context juga menyimpan `data.page` dari respons server. Jika hasil berubah dan halaman yang diminta sudah tidak tersedia, API mengirim halaman terakhir yang masih ada. Dengan menyimpan nomor dari respons itu, tombol dan daftar tetap menunjukkan halaman yang sama.

Saat pencarian atau status berubah, halaman kembali ke 1. Hasil pencarian baru dapat memiliki jumlah halaman yang berbeda dari hasil sebelumnya.

## Tombol halaman

Buka `project/app/todo/_components/todo-pagination.tsx` — komponen lokal untuk tombol halaman:

```tsx
export default function TodoPagination({
  page,
  totalHalaman,
  saatPindah,
}: {
  page: number;
  totalHalaman: number;
  saatPindah: (page: number) => void;
}) {
  return (
    <nav aria-label="Navigasi halaman daftar tugas">
      <button disabled={page <= 1} onClick={() => saatPindah(page - 1)}>
        Sebelumnya
      </button>
      <span>
        Halaman {page} dari {totalHalaman}
      </span>
      <button disabled={page >= totalHalaman} onClick={() => saatPindah(page + 1)}>
        Berikutnya
      </button>
    </nav>
  );
}
```

`totalHalaman` berasal dari respons server. Tombol "Sebelumnya" tidak aktif di halaman pertama, dan tombol "Berikutnya" tidak aktif di halaman terakhir.

Jika permintaan meminta halaman yang sudah tidak tersedia, API mengembalikan halaman terakhir yang masih ada. Menghapus tugas terakhir pada halaman terakhir tidak membuat daftar tertahan di halaman kosong.

## Dropdown jumlah per halaman

Nilai `limit` tidak harus ditulis tetap — pengguna boleh memilihnya lewat dropdown "Per halaman". Di `todo-app.tsx`, `<select>` menampung pilihan jumlah dan mengirim nilainya ke `setLimit` di Context:

```tsx
const PILIHAN_LIMIT = [5, 10, 20, 50];

<select value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
  {PILIHAN_LIMIT.map((jumlah) => (
    <option key={jumlah} value={jumlah}>
      {jumlah}
    </option>
  ))}
</select>
```

`event.target.value` dari `<select>` selalu berupa string, jadi dibungkus `Number(...)` sebelum masuk state. Di Context, `setLimit` juga mengembalikan `page` ke 1 — jumlah per halaman yang baru mengubah total halaman, jadi halaman lama belum tentu masih ada.

## Coba di project-mu

Laci `demo` berisi 12 tugas dan batas setiap halaman adalah 5. Artinya, hasil dibagi menjadi tiga halaman. Kalau daftarmu sendiri masih sedikit, tambahkan beberapa tugas dulu supaya perpindahan halaman terlihat.

Tekan "Berikutnya" dan periksa tab Network. URL memuat `page=2&limit=5`, lalu daftar menampilkan tugas pada halaman kedua. Pilih filter status; halaman kembali ke 1. Coba juga ubah dropdown "Tugas per halaman" ke 10 — daftar dimuat ulang dengan `limit=10` dan jumlah halamannya berkurang.

Tombol Tampilan mengganti daftar antara kartu dan tabel; pagination berlaku untuk keduanya. Cara kerja kedua komponen itu dibahas pada langkah berikutnya.

## Ringkasan

- ✅ `page` memilih halaman dan `limit` membatasi jumlah data yang dikirim.
- ✅ Server memberi `totalHalaman` untuk mengatur tombol.
- ✅ Pencarian dan filter mengembalikan halaman ke 1.
- ✅ API memilih halaman terakhir jika halaman yang diminta sudah tidak tersedia.

Kita sudah bisa memilih halaman. Berikutnya, kita bedah cara kerja komponen kartu dan tabel, lalu menyiapkan tampilan saat data sedang dimuat, kosong, atau gagal diambil.
