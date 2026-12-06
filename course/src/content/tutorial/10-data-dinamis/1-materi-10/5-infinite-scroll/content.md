---
type: lesson
title: "Infinite scroll"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-app.tsx
---

# Langkah 5: infinite scroll

Pada pagination, daftar diganti saat pengguna pindah halaman. Pada infinite scroll, halaman pertama ditampilkan lebih dulu. Saat pengguna mendekati bagian bawah daftar, aplikasi menambahkan tugas dari halaman berikutnya.

Cara ini disebut **infinite scroll**: aplikasi memuat data berikutnya secara otomatis saat pengguna menggulir. Pemuatan berhenti setelah semua halaman selesai ditampilkan.

## Server tetap mengirim data per halaman

Infinite scroll memakai `page` dan `limit` yang sama dengan pagination. Bedanya hanya pada cara menampilkan hasil:

- Pagination mengganti daftar dengan isi halaman yang dipilih.
- Infinite scroll menambahkan tugas baru di bawah tugas yang sudah tampil.

Di `project/contexts/todo-context.tsx`, fungsi `muatLagi` meminta halaman berikutnya. Tugas dari respons server ditambahkan ke daftar:

```tsx
const [todos, setTodos] = useState<Todo[]>([]);

const muat = useCallback(async () => {
  const data = await api.bacaTodos(OWNER, {
    q,
    status,
    page,
    limit: ITEM_PER_HALAMAN,
  });

  const modeRequest = requestMode.current;
  setTodos((sebelumnya) =>
    modeRequest === "append"
      ? [...sebelumnya, ...data.todos]
      : data.todos,
  );
  setTotal(data.total);
  setTotalHalaman(data.totalHalaman);
}, [q, status, page]);
```

`sebelumnya` adalah daftar yang sudah tampil. Operator `...` menyalin tugas lama, lalu menambahkan tugas dari respons terbaru.

`sedangMuatLagi.current` menandai bahwa permintaan berikutnya sedang berjalan agar guliran cepat tidak meminta halaman yang sama berulang kali. `requestNumber.current` membedakan setiap permintaan, sehingga Context dapat mengabaikan respons lama jika pencarian berubah sebelum respons datang.

## Saat pengguna mendekati akhir daftar

`IntersectionObserver` adalah fitur browser yang memantau elemen dan memberi tahu aplikasi saat elemen masuk ke area yang terlihat. Pada halaman Todo, elemen penanda diletakkan setelah daftar:

```tsx
useEffect(() => {
  const target = penandaGulir.current;
  if (!target || !adaHalamanBerikutnya || sedangMemuat) return;

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) muatLagi();
  });

  observer.observe(target);
  return () => observer.disconnect();
}, [adaHalamanBerikutnya, sedangMemuat, muatLagi]);
```

Saat penanda terlihat, aplikasi meminta halaman selanjutnya. `observer.disconnect()` menghentikan pemantauan saat daftar berubah atau komponen tidak lagi dipakai.

Halaman juga menyediakan tombol "Muat tugas berikutnya". Pengguna bisa memakai tombol tersebut untuk memuat data secara manual, termasuk saat browser tidak mendukung `IntersectionObserver`.

## Tampilkan pesan selama pemuatan

Saat permintaan halaman berikutnya berlangsung, daftar lama tetap terlihat dan pesan memuat muncul di bawahnya. Setelah semua halaman dimuat, tombol diganti dengan pesan bahwa semua tugas sudah ditampilkan.

Saat pencarian atau filter berubah, jangan gabungkan daftar lama dengan hasil baru. Context kembali ke halaman 1 dan mengganti daftar dengan hasil terbaru.

## Coba di project-mu

Pilih "Muat otomatis", lalu gulir ke bagian bawah daftar. Periksa tab Network: URL permintaan berikutnya memuat nomor `page` yang lebih besar, dan tugas baru muncul di bawah tugas sebelumnya.

Pilih "Per halaman" untuk kembali ke tombol Sebelumnya dan Berikutnya. Cari kata yang cocok dengan satu tugas saja; daftar kembali ke halaman pertama dan tidak menampilkan hasil lama.

## Ringkasan

- ✅ Infinite scroll tetap memakai `page`, `limit`, dan jumlah hasil dari server.
- ✅ Hasil halaman baru ditambahkan ke daftar yang sudah terlihat.
- ✅ `IntersectionObserver` memicu pemuatan saat penanda mendekati area layar.
- ✅ Tombol "Muat tugas berikutnya" menjadi pilihan manual.
- ✅ Pencarian dan filter mengganti daftar serta mengembalikan halaman ke 1.

Di pertemuan ini, kamu sudah belajar meminta data sesuai parameter, mencari dan memfilter daftar, menampilkan tugas sebagai kartu atau tabel, membagi hasil per halaman, memuat halaman berikutnya saat menggulir, serta menampilkan pesan saat data dimuat, gagal, atau kosong.
