---
type: lesson
title: "Pertemuan 11 — Handoff Figma ke kode"
template: baca
previews: false
terminal: false
focus: /project/components/kartu-tugas.tsx
---

# Pertemuan 11 — Handoff Figma ke kode

Di pertemuan ini, kita membaca desain yang sudah ada di Figma, lalu menerapkan ukuran, warna, dan jaraknya ke kode Tailwind. Targetnya, tampilan di browser mengikuti frame Figma — bukan membuat desain baru.

Di kerja tim, desainer UI/UX — perancang tampilan dan pengalaman pengguna — biasanya menyiapkan desain di **Figma**, aplikasi untuk membuat rancangan antarmuka. Desainer lalu melakukan **handoff**: menyerahkan rancangan beserta ukuran, warna, perilaku, dan aset yang dibutuhkan kepada developer. Handoff yang baik bukan sekadar mengirim tautan Figma. Developer harus bisa memahami apa yang perlu dibuat tanpa menebak-nebak.

Alurnya: buka frame Figma, baca spesifikasinya, tulis tampilan dengan Tailwind, lalu bandingkan hasil web dengan frame tersebut.

## Amati kartu pada desain Figma

Bayangkan desainer meminta kartu seperti ini:

```text
┌────────────────────────────────────────────┐
│ □ Belajar fetch        Belum        Hapus  │
└────────────────────────────────────────────┘
```

Gambar saja belum cukup. Developer masih perlu tahu ukuran teks, jarak, warna, dan apa yang terjadi saat kotak dicentang. Informasi itulah yang perlu dibaca sebelum mulai menulis kode.

## Langkah 1: buka file desain dan baca spesifikasinya

Untuk latihan ini, anggap file Figma yang kamu buka adalah handoff dari desainer UI/UX. Di kerja nyata, desainer menyiapkan file lalu mengirim tautannya ke developer frontend. Tugasmu bukan mengubah desainnya, melainkan **membaca spesifikasi dan membuat tampilan web yang mengikutinya**.

1. Buka tautan file `Todo — handoff` yang dibagikan ke kelas. Kalau diminta masuk, pilih `Log in`; kalau belum punya akun, pilih `Sign up` dan daftar dengan email atau akun Google.
2. Di sidebar kiri ada tiga halaman: `Komponen`, `Peta Tailwind`, dan `Layar`. Buka `Peta Tailwind` untuk melihat preview setiap bagian dan padanan class-nya. Buka `Layar` untuk melihat semua bagian tersusun menjadi satu halaman.
3. Klik satu kartu tugas di canvas — panel kanan menampilkan spesifikasinya: bagian `Auto layout` menunjukkan `Gap` 12 dan `Padding` 12, `Fill` putih, `Corner radius` 8, dan `Effects` berisi bayangan tipis.
4. Klik teks `Belajar fetch` — ukurannya 14, warnanya `#0F172A`. Klik teks `Hapus` — bobotnya medium, warnanya `#E11D48`.
5. Klik komponen `Tombol` dan `Lencana` — panel kanan menampilkan daftar variannya (`utama`, `bahaya`, `netral` untuk tombol; `selesai` dan `belum` untuk lencana). Varian ini nanti kamu terjemahkan menjadi prop di kode.
6. Bandingkan kartu "Belajar fetch" dengan "Rapikan tampilan" — kartu yang selesai punya kotak centang biru dan teks yang dicoret. Itu adalah keadaan (state) yang juga harus masuk ke kode.
7. Buka halaman `Komponen` — di sana ada daftar token warna dan gaya teks dengan nama-nama seperti `warna/utama` dan `teks/isi-14`. Nama itulah yang dipakai desainer supaya nilainya konsisten.

Semua angka yang kamu baca di panel kanan adalah piksel — Figma tidak menampilkan tulisan `px` di kolomnya. Kalau kolom `Padding` menampilkan empat angka, itu berarti padding atas, kanan, bawah, dan kiri dibaca terpisah.

Kalau akunmu punya akses **Dev Mode** — mode Figma khusus developer untuk memeriksa ukuran, jarak, warna, dan aset — panel kanan menampilkan nilai yang sama dengan lebih detail. Tanpa Dev Mode, panel `Design` biasa sudah cukup untuk membaca semua spesifikasi di atas.

## Contoh: baca ukuran komponen

Halaman `Peta Tailwind` di Figma menampilkan preview, nilai desain, dan padanan Tailwind untuk setiap komponen. Gambar pertama menunjukkan frame Todo, form, input, tombol, dan daftar tugas.

![Bagian pertama halaman Peta Tailwind di Figma: frame Todo, form, input, tombol, dan daftar tugas beserta ukuran dan padanan Tailwind.](/diagrams/figma-todo-peta-komponen-1.png)

[Buka gambar pertama dalam ukuran penuh](/diagrams/figma-todo-peta-komponen-1.png).

Mulai dari satu nilai, lalu cari class Tailwind yang sesuai:

| Yang dibaca di Figma | Arti | Class Tailwind |
| --- | --- | --- |
| `W 78 Hug`, `H 29 Hug` | Lebar dan tinggi mengikuti isi tombol | Biarkan ukuran otomatis; tidak perlu `w-*` atau `h-*` |
| `Gap 0` | Tidak ada jarak antarisi tombol | Tidak perlu class `gap-*`; tombol hanya berisi satu label |
| `Padding 12` mendatar | Jarak kiri dan kanan 12 px | `px-3` |
| `Padding 6` tegak | Jarak atas dan bawah 6 px | `py-1.5` |
| `Corner radius 6` | Sudut tombol membulat 6 px | `rounded-md` |
| `Fill #4F46E5` | Latar indigo | `bg-indigo-600` |
| Teks putih, 14 px, medium, line-height 17 px | Warna, ukuran, ketebalan, dan tinggi baris label | `text-white text-sm leading-[17px] font-medium` |

`Hug` berarti ukuran elemen mengikuti isi. Karena itu, tombol tidak perlu diberi lebar atau tinggi tetap. Angka Figma dibaca sebagai piksel; pada skala bawaan Tailwind, `px-3` berarti 12 px dan `py-1.5` berarti 6 px.

Di `project/components/tombol.tsx` — file komponen tombol yang dipakai ulang — bentuk dan ukuran ditulis sekali. Warna utamanya dipilih lewat varian `utama`: `bg-indigo-600 text-white`. Jadi, class tombol pada desain ini adalah `inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm leading-[17px] font-medium bg-indigo-600 text-white`.

Gambar kedua melanjutkan halaman `Peta Tailwind`. Bagian ini menunjukkan dua keadaan kartu tugas dan dua varian lencana status.

![Bagian kedua halaman Peta Tailwind di Figma: kartu tugas belum selesai dan selesai, lencana status, serta aturan menerjemahkan Fill dan Hug.](/diagrams/figma-todo-peta-komponen-2.png)

[Buka gambar kedua dalam ukuran penuh](/diagrams/figma-todo-peta-komponen-2.png).

Pada gambar pertama, form memiliki lebar `592 Fill`, tinggi `33 Hug`, `Gap` 12 px, dan padding 0. `Fill` berarti form mengisi lebar ruang yang tersedia. Frame `Todo` lebarnya 640 px dan padding kiri-kanannya masing-masing 24 px, jadi ruang isi form menjadi 592 px. Di Tailwind kita pakai `w-full`, bukan mengunci lebar dengan `w-[592px]`. Jika jendela lebih sempit, form tetap mengikuti lebar wadahnya.

## Peta ukuran ke Tailwind

Di halaman `Peta Tailwind` pada Figma, setiap komponen memiliki preview, nilai Figma, dan class Tailwind. Gunakan tabel ini sebagai panduan saat membuka file komponen di editor:

| Bagian | Nilai yang dibaca di Figma | Padanan Tailwind |
| --- | --- | --- |
| Frame `Todo` | W 640 px, H 480 px tetap, padding 24 px, gap 16 px, latar `#F1F5F9`, radius 12 px | `w-full max-w-[640px] h-[480px] flex flex-col gap-4 rounded-xl bg-slate-100 p-6` |
| Form tambah tugas | W 592 px Fill, H Hug, gap 12 px, padding 0 | `flex w-full items-center gap-3` |
| Input tugas | Mengisi sisa lebar form, tinggi 33 px, padding X 12 / Y 6 px, radius 6 px, latar putih, garis `#CBD5E1` | `min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading-[19px]` |
| Tombol `Tambah` | Hug, 78 × 29 px, padding X 12 / Y 6 px, radius 6 px, latar `#4F46E5` | `inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm leading-[17px] font-medium bg-indigo-600 text-white` |
| Daftar tugas | W 592 px Fill, H Hug (183 px untuk 3 kartu), susunan vertikal, gap 12 px, padding 0 | `flex w-full flex-col gap-3` |
| Kartu tugas | W 592 px Fill, H 53 px Hug, gap 12 px, padding 12 px, radius 8 px, latar putih | `flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm` |
| Checkbox | 16 × 16 px | `h-4 w-4 accent-indigo-600` |
| Teks tugas | 14 px, `#0F172A`; saat selesai menjadi pudar dan dicoret | `flex-1 text-sm text-slate-900`; selesai: `text-slate-400 line-through` |
| Lencana status | W Hug, H 20 px, padding X 8 / Y 2 px, radius 999 px, teks 12/16 px | `rounded-full px-2 py-0.5 text-xs font-medium` ditambah warna variannya |
| Tombol `Hapus` | Hug, padding X 12 / Y 6 px, radius 6 px, latar `#E11D48` | `inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm leading-[17px] font-medium bg-rose-600 text-white` |

Gunakan class ukuran khusus seperti `w-[120px]` hanya jika Figma menyatakan lebar tetap `120 px`. Untuk `Fill`, gunakan `w-full` atau `flex-1`. Untuk `Hug`, biarkan ukuran mengikuti isi dan jangan menambah `w-*` atau `h-*` tanpa alasan.

Saat menjelaskan desain ini, mulai dari satu baris saja: “Form ini mengisi 592 px yang tersedia. Karena Figma menandainya `Fill`, kita pakai `w-full`. Jarak antar input dan tombol 12 px, jadi kita pakai `gap-3`.” Lanjutkan dengan cara yang sama untuk input dan kartu. Setelah itu, jalankan project-mu di browser dan bandingkan susunan serta jaraknya.

## Langkah 2: yang kamu pastikan terbaca saat handoff

Handoff yang baik membuatmu tidak perlu menebak. Saat membaca file dari desainer, pastikan hal-hal ini terjawab — kalau ada yang belum jelas, tanyakan sebelum memilih sendiri perilakunya:

- **Ukuran dan jarak:** ukuran elemen, padding (jarak dari isi ke tepi), dan gap (jarak antar elemen) — di file ini terbaca lewat bagian `Auto layout`.
- **Teks dan warna:** nama gaya teks dan kode warna seperti `#e11d48` — di file ini tercatat sebagai token di halaman `Komponen`.
- **Keadaan:** tampilan sebelum dan sesudah kotak dicentang, serta perubahan saat elemen diarahkan atau dinonaktifkan — di file ini terlihat lewat varian komponen.
- **Perilaku:** apa yang terjadi saat tombol ditekan — contoh: `Hapus` menghapus tugas setelah pengguna menekan tombol konfirmasi. Perilaku sering ditulis desainer sebagai catatan di file.
- **Ukuran layar:** aturan saat kartu berada di layar lebar dan sempit — elemen mana yang turun baris atau memenuhi lebar wadah. Di file ini, teks tugas memakai `Fill container`, artinya ia mengisi ruang yang tersedia.
- **Aset:** file ikon atau gambar yang benar-benar dipakai. Aset adalah file seperti ikon atau gambar yang dipakai di halaman; untuk ikon, utamakan format SVG agar tetap tajam saat ukurannya berubah.
- **Nama layer:** nama yang jelas seperti `Kartu/Tugas` dan `Tombol hapus` membuat file mudah dicari — kalau menemukan `Frame 42` atau `Rectangle 18`, tanyakan maksudnya ke desainer.

:::warning{title="Jangan menyalin kode Figma mentah-mentah"}
Figma dapat menampilkan potongan CSS — aturan yang mengatur tampilan halaman — tetapi potongan itu bukan pengganti komponen React atau class Tailwind yang rapi. Pakai angka dan nilai di Figma sebagai spesifikasi, lalu pilih class yang sesuai dengan pola project-mu.
:::

## Langkah 3: terjemahkan spesifikasi ke Tailwind

Buka folder `project/components` di editor. Setiap file berisi satu bagian desain agar class-nya mudah diperiksa. Di sampingnya ada `project/components-literal` — isinya file yang sama persis, tetapi class-nya menulis nilai mentah; perbedaan keduanya dibahas setelah daftar ini.

- `form-tambah-tugas.tsx` — menyusun input dan tombol dalam satu baris.
- `input-tugas.tsx` — mengatur lebar, padding, radius, garis, dan placeholder input.
- `daftar-tugas.tsx` — menyusun kartu secara vertikal dengan jarak 12 px.
- `kartu-tugas.tsx` — menyusun checkbox, teks, lencana, dan tombol hapus.
- `tombol.tsx` dan `lencana.tsx` — menyimpan gaya serta warna varian yang dipakai ulang.
- `todo-desain.tsx` — menyusun semua komponen menjadi frame Todo seperti halaman `Layar` di Figma.

Buka `project/components/kartu-tugas.tsx` — file ini menerapkan ukuran dan jarak pada satu kartu:

```tsx
import Lencana from "./lencana";
import Tombol from "./tombol";

export default function KartuTugas({
  teks,
  selesai,
}: {
  teks: string;
  selesai: boolean;
}) {
  return (
    <li className="flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
      <input
        type="checkbox"
        defaultChecked={selesai}
        className="h-4 w-4 accent-indigo-600"
      />
      <span
        className={`min-w-0 flex-1 text-sm ${
          selesai ? "text-slate-400 line-through" : "text-slate-900"
        }`}
      >
        {teks}
      </span>
      <Lencana varian={selesai ? "selesai" : "belum"} teks={selesai ? "Selesai" : "Belum"} />
      <Tombol varian="bahaya" type="button">
        Hapus
      </Tombol>
    </li>
  );
}
```

Ini peta dari rancangan ke class:

| Spesifikasi Figma | Class Tailwind |
| --- | --- |
| Elemen disusun mendatar dan rata tengah | `flex items-center` |
| Jarak antar elemen 12 px | `gap-3` |
| Jarak isi ke tepi 12 px | `p-3` |
| Sudut 8 px | `rounded-lg` |
| Latar putih | `bg-white` |
| Bayangan tipis | `shadow-sm` |
| Teks 14 px | `text-sm` |
| Teks tugas warna `#0f172a` | `text-slate-900` |
| Lencana belum selesai | `rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700` |
| Tombol hapus berlatar `#e11d48` | `inline-flex items-center justify-center rounded-md bg-rose-600 px-3 py-1.5 text-sm leading-[17px] font-medium text-white` |
| Kotak centang 16 × 16 px | `h-4 w-4` |

Pada skala bawaan Tailwind, `3` berarti 12 px dan `4` berarti 16 px. Warna `slate-900` dan `rose-600` juga pilihan dari palet bawaan Tailwind. Nilainya dekat dengan spesifikasi Figma, tetapi tetap periksa hasilnya di browser. Jika warna harus sama persis dengan desain, gunakan token warna khusus project.

## Dua cara menulis nilai dari Figma

Panel file punya dua folder dengan isi yang sama:

- `components/` — memakai **padanan token** bawaan Tailwind: `px-3` untuk 12 px, `rounded-md` untuk 6 px, `bg-indigo-600` untuk `#4F46E5`.
- `components-literal/` — memakai **nilai mentah** persis seperti yang tertulis di Figma: `px-[12px]`, `rounded-[6px]`, `bg-[#4F46E5]`. Tailwind menyebut penulisan ini *arbitrary value* — nilai apa pun boleh dimasukkan ke dalam kurung siku.

Buka `components/kartu-tugas.tsx` dan `components-literal/kartu-tugas.tsx` berdampingan. Tampilannya identik; yang berbeda hanya cara nilainya ditulis:

```tsx
// components/kartu-tugas.tsx — padanan token
<li className="flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm">

// components-literal/kartu-tugas.tsx — nilai mentah
<li className="flex w-full items-center gap-[12px] rounded-[8px] bg-[#FFFFFF] p-[12px] shadow-[0_1px_2px_0_rgba(0,0,0,0.08)]">
```

Keduanya sah. Versi literal paling dekat dengan angka Figma, tetapi setiap tempat menulis ulang nilainya — kalau warna utama berubah, semua `bg-[#4F46E5]` harus diganti satu per satu. Versi token menulis keputusan sekali (`indigo-600` = warna utama), jadi perubahan cukup di satu tempat.

Aturan praktisnya: pakai token bawaan dulu, dan pakai nilai literal hanya saat spesifikasi memang tidak punya padanan — `max-w-[640px]`, `h-[480px]`, dan `leading-[17px]` tetap ditulis dengan kurung siku di kedua versi karena angkanya tidak ada di skala bawaan.

## Siapkan design system kecil

**Design system** adalah kumpulan keputusan tampilan yang dipakai bersama agar halaman dan komponen tetap konsisten. Untuk mulai, kamu tidak perlu membuat sistem yang besar. Tetapkan beberapa pilihan yang memang berulang:

| Keputusan | Pilihan untuk Todo |
| --- | --- |
| Warna utama untuk aksi | `indigo-600` |
| Warna untuk tindakan berbahaya | `rose-600` |
| Warna teks utama | `slate-900` |
| Jarak | skala Tailwind, misalnya `gap-3` dan `p-3` |
| Radius kartu | `rounded-lg` |
| Ukuran teks isi | `text-sm` |

Kumpulan nilai bernama yang dipakai berulang disebut **token desain**. Misalnya, keputusan “tombol utama memakai indigo” adalah token warna utama. Tailwind sudah menyediakan palet dan skala jarak bawaan; untuk project latihan, pilih nilai yang ada lalu gunakan secara konsisten. Jika project membutuhkan nama warna sendiri, Tailwind versi 4 dapat mendaftarkannya di `app/globals.css` melalui `@theme` — file itu sudah dibahas pada pertemuan 02.

Di lesson berikutnya, pilihan warna dan ukuran ini akan dipakai bersama di komponen tombol dan lencana. Hindari membuat nilai baru untuk setiap elemen; ubah token bersama jika keputusan desain berubah.

## Coba di project-mu

Terapkan contoh `KartuTugas` ke project Todo-mu, lalu jalankan halaman di browser. Buka halaman web dan frame `Layar` di Figma berdampingan. Cocokkan susunan, jarak, warna, dan ukuran teks; ubah class Tailwind yang belum sesuai sampai tampilan web mengikuti frame Figma. Setelah cocok, ubah `p-3` menjadi `p-6`, lalu kembalikan lagi. Jarak isi kartu berubah dari 12 px menjadi 24 px — kamu bisa melihat langsung dampak satu spesifikasi pada hasil web.

## Ringkasan

- ✅ Tugas frontend adalah membaca spesifikasi dari desain Figma lalu menerapkannya ke kode sampai tampilan web mengikuti desain.
- ✅ Dev Mode atau panel inspeksi membantu developer membaca ukuran, jarak, warna, dan aset; class Tailwind dipilih sesuai pola project.
- ✅ Design system kecil dimulai dari pilihan token yang konsisten, bukan dari banyak warna dan ukuran baru.
- ❌ Jangan membuat ulang desain di Figma, menebak perilaku yang belum dijelaskan, atau menyalin CSS Figma mentah sebagai kode aplikasi.

Berikutnya, kita pakai pola yang sama untuk membuat komponen dengan beberapa varian.
