---
type: lesson
title: "Pertemuan 09 — Form dan controlled input"
template: baca
previews: false
terminal: false
focus: /project/app/blog/kotak-cari.tsx
---

# Pertemuan 09 — Form dan controlled input

Di pertemuan 04, kamu sudah memakai pola yang disebut *controlled input*. Artinya, React menyimpan isi input dan menentukan teks yang tampil di kotak. Saat isi kotak berubah, React menyimpan nilai terbaru.

Sekarang kita bandingkan pola itu dengan cara lain, lalu belajar memeriksa isi form sebelum dikirim.

## Dua cara menyimpan isi input

Di HTML biasa, `<input>` menyimpan teks yang kamu ketik. Kamu bisa membaca atau memakai teks itu saat diperlukan. Di React, ada dua cara mengelola isi input:

| Cara | Siapa yang menyimpan isi input? | Ciri di kode |
| --- | --- | --- |
| **Dikendalikan React** (*controlled*) | State React, yaitu nilai yang disimpan React | `value={teks}` + `onChange` |
| **Dikelola input sendiri** (*uncontrolled*) | Input di browser | `defaultValue`, dibaca saat form dikirim |

Pakai controlled input jika halaman perlu memakai atau mengubah isi kolom saat pengguna sedang mengetik. Contohnya, kotak pencarian yang langsung menyaring daftar.

Pakai uncontrolled input jika halaman hanya perlu mengambil isi kolom saat form dikirim. Contohnya, form pesan singkat yang tidak perlu menampilkan hasil saat pengguna mengetik.

## Controlled: React menyimpan isi input

Buka `project/app/blog/kotak-cari.tsx` — komponen kotak pencarian yang sama dari pertemuan 04.

Sebelum membaca kode, kenali dua istilah ini:

- **Komponen induk** adalah komponen yang menampilkan komponen lain. Di contoh ini, `DaftarTulisan` adalah komponen induk.
- **Props** adalah nilai atau fungsi yang dikirim komponen induk ke komponen yang ditampilkan.

Ini kode `KotakCari`:

```tsx
export default function KotakCari({
  nilai,
  saatBerubah,
}: {
  nilai: string;
  saatBerubah: (teks: string) => void;
}) {
  return (
    <input
      value={nilai}
      onChange={(e) => saatBerubah(e.target.value)}
    />
  );
}
```

`KotakCari` menerima isi input lewat props `nilai`. Saat kamu mengetik dan isi kotak berubah, `onChange` menjalankan fungsi `saatBerubah`.

Komponen induk `DaftarTulisan` menyimpan isi pencarian di state, yaitu nilai yang React simpan. Buka `project/app/blog/daftar-tulisan.tsx`:

```tsx
const [cari, setCari] = useState("");

<KotakCari nilai={cari} saatBerubah={setCari} />
```

Alurnya seperti ini:

1. Kamu mengetik satu huruf di kotak.
2. `onChange` menjalankan `saatBerubah`.
3. `saatBerubah` memanggil `setCari`, lalu React menyimpan teks terbaru di `cari`.
4. React memperbarui tampilan. Istilahnya, komponen **dirender ulang** — React membuat tampilan terbaru dari nilai yang tersimpan.
5. Nilai terbaru dikirim kembali ke `KotakCari` lewat props `nilai`.

Jadi, isi kotak selalu mengikuti nilai `cari` yang disimpan React. Kalau `cari` berubah, teks di kotak juga ikut berubah.

Karena React menyimpan isinya, komponen lain bisa memakai `cari` kapan saja. Contohnya, `DaftarTulisan` memakai teks itu untuk memilih tulisan yang cocok. Kode juga bisa mengganti isinya, misalnya `setCari("")` untuk mengosongkan kotak.

Itulah controlled input: **React menyimpan isi input dan mengirimkan nilai yang harus tampil**.

## Dampaknya

Setiap kali isi input berubah, React memperbarui tampilan. Untuk form kecil, biasanya tidak terasa. Kalau form punya banyak kolom, banyak perubahan dapat membuat React lebih sering memperbarui tampilan. Di lesson berikutnya, kita lihat cara yang tidak menyimpan setiap perubahan di state React.

## Buktikan di console

**Console** adalah bagian di alat pengembang browser yang menampilkan pesan dari kode. Tambahkan baris ini di dalam `DaftarTulisan`, sebelum `return`:

```tsx
console.log("Isi pencarian:", JSON.stringify(cari));
```

Buka console, lalu ketik `bel` satu huruf demi satu huruf. Console menampilkan nilai pencarian yang berubah. Ini contoh sebagian hasilnya:

```text
Isi pencarian: ""
Isi pencarian: "b"
Isi pencarian: "be"
Isi pencarian: "bel"
```

Baris `""` menunjukkan nilai awal yang masih kosong. Setelah itu, setiap huruf yang kamu ketik mengubah nilai di state. Saat mode pengembangan aktif, React mungkin menampilkan nilai yang sama lebih dari sekali.

## Coba di project-mu

Di `daftar-tulisan.tsx`, tambahkan `<p>{cari}</p>` di bawah `<KotakCari />`. Teks yang kamu ketik akan muncul di bawah kotak. Ini menunjukkan komponen membaca nilai pencarian yang sama dengan nilai di input.

## Ringkasan

- ✅ Controlled input: React menyimpan isi input. `value` menampilkan nilai dari React, dan `onChange` memberi tahu React saat isinya berubah.
- ✅ Uncontrolled input: input menyimpan isinya sendiri. React membacanya saat diperlukan, misalnya saat form dikirim.
- ✅ Controlled berguna saat nilai perlu dipakai langsung, misalnya untuk mencari tulisan atau memeriksa isi form.

Berikutnya, kita lihat cara kerja uncontrolled input dan kapan cara itu berguna.
