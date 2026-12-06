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

Di project ini, daftar selalu tampil sebagai kartu — infinite scroll tidak memakai tampilan tabel. Halaman menyediakan dua cara menggulir lewat pilihan **Area gulir**:

- **Halaman** — scroll milik browser; daftar memanjang mengikuti halaman. Ini pola infinite scroll yang umum di aplikasi nyata.
- **Daftar** — daftar dibungkus `.scrollArea`, area dengan tinggi maksimal yang punya scroll sendiri. Pola ini dipakai widget atau panel yang tidak menggulirkan seluruh halaman — misalnya panel notifikasi atau jendela chat.

## Muat halaman berikutnya

Di `project/contexts/todo-context.tsx`, fungsi `muatLagi` menaikkan `page` dan menandai bahwa hasilnya harus **ditambahkan**, bukan mengganti daftar:

```tsx
const requestMode = useRef<"replace" | "append">("replace");
const sedangMuatLagi = useRef(false);

const muatLagi = useCallback(() => {
  if (sedangMuatLagi.current || sedangMemuat || page >= totalHalaman) return;
  sedangMuatLagi.current = true;
  requestMode.current = "append";
  setPage((halaman) => halaman + 1);
}, [page, sedangMemuat, totalHalaman]);
```

- `page >= totalHalaman` menghentikan permintaan saat semua halaman sudah dimuat — Context menurunkannya sebagai `adaHalamanBerikutnya`.
- `sedangMuatLagi.current` menandai bahwa permintaan berikutnya sedang berjalan, agar scroll cepat tidak meminta halaman yang sama berulang kali.
- `requestMode.current = "append"` adalah penanda untuk `muat`: hasil permintaan ini harus digabung ke daftar lama.
- `setPage((halaman) => halaman + 1)` mengubah `page` → `muat` lahir ulang → `useEffect` menjadwalkannya lewat `debounce`, sama seperti perubahan parameter lainnya.

Di dalam `muat`, penanda itulah yang memutuskan respons mengganti atau menambah daftar:

```tsx
const modeRequest = requestMode.current;
requestMode.current = "replace";
// ...
const data = await api.bacaTodos(OWNER, { q, status, page, limit });
if (nomorRequest !== requestNumber.current) return;

setTodos((sebelumnya) =>
  modeRequest === "append" ? [...sebelumnya, ...data.todos] : data.todos,
);
```

`modeRequest` dibaca dan langsung dikembalikan ke `"replace"` sebelum `await` — jadi hanya permintaan dari `muatLagi` yang menambah daftar; perubahan `q`, `status`, atau `limit` selalu mengganti. `nomorRequest !== requestNumber.current` mengabaikan respons yang sudah kedaluwarsa — misalnya saat pengguna mengganti pencarian sebelum respons halaman berikutnya datang.

## Saat pengguna mendekati akhir daftar

`IntersectionObserver` adalah fitur browser yang memantau elemen dan memberi tahu aplikasi saat elemen masuk ke area yang terlihat. Pada halaman Todo, elemen penanda `penandaGulir` diletakkan setelah daftar, dan `useEffect` mulai memantaunya:

```tsx
const penandaGulir = useRef<HTMLDivElement>(null);

useEffect(() => {
  const target = penandaGulir.current;
  if (!target || !adaHalamanBerikutnya || sedangMemuat) return;
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) muatLagi();
    },
    { rootMargin: "160px" },
  );
  observer.observe(target);
  return () => observer.disconnect();
}, [adaHalamanBerikutnya, muatLagi, sedangMemuat]);
```

- `rootMargin: "160px"` memperluas area pantau sebesar 160 piksel — penanda dianggap "terlihat" sebelum benar-benar masuk layar, sehingga data sudah dimuat sebelum pengguna sampai di dasar.
- `observer.observe(target)` mulai memantau penanda; `observer.disconnect()` di cleanup menghentikan pemantauan saat daftar berubah atau komponen dilepas.
- Guard `!("IntersectionObserver" in window)` melewati pemasangan observer di browser lama — pengguna tetap bisa memuat lewat tombol manual.

Kedua area gulir bekerja dengan observer yang sama:

- **Halaman** — penanda berada di alur halaman biasa, terlihat saat halaman digulir ke bawah.
- **Daftar** — penanda berada di dalam `.scrollArea` dan tersembunyi oleh `overflow` sampai daftar itu sendiri digulir sampai dasar. `IntersectionObserver` tetap mendeteksinya karena ia mengukur posisi elemen terhadap area terlihat, apa pun elemen yang menggulirnya.

Halaman juga menyediakan tombol "Muat tugas berikutnya". Pengguna bisa memakai tombol tersebut untuk memuat data secara manual, termasuk saat browser tidak mendukung `IntersectionObserver`.

## Tampilkan pesan selama pemuatan

Penanda sekaligus menjadi tempat tiga kondisi dasar daftar — memuat, masih ada halaman, atau sudah habis:

```tsx
<div className={styles.infiniteArea} ref={penandaGulir}>
  {sedangMemuat ? (
    <LoadingState label="Memuat tugas berikutnya..." />
  ) : adaHalamanBerikutnya ? (
    <button className={styles.secondaryButton} type="button" onClick={muatLagi}>
      Muat tugas berikutnya
    </button>
  ) : (
    <p className={styles.note}>Semua tugas yang cocok sudah ditampilkan.</p>
  )}
</div>
```

Saat permintaan halaman berikutnya berlangsung, daftar lama tetap terlihat dan pesan memuat muncul di bawahnya — tidak seperti pagination, loading di sini tidak menggantikan daftar. Setelah semua halaman dimuat, tombol diganti dengan pesan bahwa semua tugas sudah ditampilkan.

Saat pencarian atau filter berubah, jangan gabungkan daftar lama dengan hasil baru. `cari`, `pilihStatus`, dan `pilihLimit` mengembalikan `requestMode` ke `"replace"` dan `page` ke 1, sehingga `muat` mengganti daftar dengan hasil terbaru.

## Coba di project-mu

- Gulir area daftar ke bagian bawah (area gulir "Daftar"). Periksa tab Network: URL permintaan berikutnya memuat nomor `page` yang lebih besar, dan tugas baru muncul di bawah tugas sebelumnya.
- Ganti area gulir ke "Halaman" dan ulangi — kali ini yang digulir adalah halaman browser, bukan area daftar.
- Cari kata yang cocok dengan satu tugas saja; daftar kembali ke halaman pertama dan tidak menampilkan hasil lama.

## Ringkasan

- ✅ Infinite scroll tetap memakai `page`, `limit`, dan jumlah hasil dari server.
- ✅ `muatLagi` menaikkan `page` dan menandai mode `"append"` — hasil halaman baru ditambahkan ke daftar yang sudah terlihat.
- ✅ `IntersectionObserver` memicu pemuatan saat penanda mendekati area terlihat — di halaman maupun di area daftar.
- ✅ Tombol "Muat tugas berikutnya" menjadi pilihan manual.
- ✅ Pencarian dan filter mengganti daftar serta mengembalikan halaman ke 1.

Di pertemuan ini, kamu sudah belajar meminta data sesuai parameter, mencari dan memfilter daftar, menampilkan tugas sebagai kartu atau tabel, membagi hasil per halaman, memuat halaman berikutnya saat menggulir, serta menampilkan pesan saat data dimuat, gagal, atau kosong.
