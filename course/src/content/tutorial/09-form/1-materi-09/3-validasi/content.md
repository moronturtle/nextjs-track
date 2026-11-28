---
type: lesson
title: "Validasi form"
template: baca
previews: false
terminal: false
focus: /project/app/daftar/form-pendaftaran.tsx
---

# Validasi: periksa isi form sebelum dikirim

Validasi berarti memeriksa apakah isi form sudah sesuai aturan. Contohnya, nama harus berisi minimal 3 karakter. Kita memeriksa isi form sebelum mengirimnya supaya pengguna bisa langsung melihat bagian yang perlu diperbaiki.

## Periksa setiap kolom, kumpulkan pesannya

Buka `project/app/daftar/form-pendaftaran.tsx` — form pendaftaran dengan aturan untuk nama dan email:

```tsx
const [errors, setErrors] = useState<{ nama?: string; email?: string }>({});

function validasi(nama: string, email: string) {
  const salah: { nama?: string; email?: string } = {};
  if (nama.trim().length < 3) salah.nama = "Nama minimal 3 karakter";
  if (!email.includes("@")) salah.email = "Email harus berisi @";
  return salah;
}

async function kirim(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const salah = validasi(nama, email);
  setErrors(salah);
  if (Object.keys(salah).length > 0) return; // berhenti — jangan kirim

  // baru kirim ke server...
}
```

Poinnya:

- Fungsi `validasi` memeriksa nama dan email. Jika ada yang tidak sesuai, fungsi mengembalikan pesan untuk kolom tersebut. Misalnya, `salah.nama` berisi pesan untuk nama.
- `Object.keys(salah).length > 0` memeriksa apakah ada kolom yang salah. Jika ada, `return` menghentikan fungsi `kirim`, jadi data belum dikirim.
- Pesan ditampilkan tepat di bawah kolom yang perlu diperbaiki: `{errors.nama && <p>{errors.nama}</p>}`.

## Validasi bisa di tahap berbeda

- **Saat form dikirim** — seperti contoh di atas. Pengguna melihat semua pesan setelah menekan tombol kirim.
- **Saat mengetik** — periksa isi setiap kali pengguna mengubahnya. Pesan muncul lebih cepat, tetapi bisa muncul saat kolom masih kosong.
- **Saat pengguna pindah dari kolom** (`onBlur`) — pesan muncul setelah pengguna selesai mengisi kolom dan berpindah ke bagian lain.

Mulai dengan memeriksa isi saat form dikirim. Cara ini paling mudah dibuat dan cukup untuk banyak form.

## Server juga harus memeriksa

**Client** adalah browser dan halaman yang sedang dipakai pengguna. Pemeriksaan di client membantu pengguna, tetapi bisa dilewati. Seseorang masih bisa mengirim data langsung ke **server**, komputer yang menerima dan memproses data aplikasi, tanpa memakai form.

Karena itu, server juga harus memeriksa data. Pada latihan kita, server membalas dengan kode `400` jika isi `teks` terlalu pendek. Kode `400` berarti server menolak data yang dikirim karena isinya tidak sesuai aturan.

Jadi, ada dua pemeriksaan:

- **Pemeriksaan di client** — memberi tahu pengguna dengan cepat apa yang perlu diperbaiki.
- **Pemeriksaan di server** — memastikan data yang tidak sesuai aturan tidak diterima, meskipun pemeriksaan di browser dilewati.

Saat server membalas `400`, jawabannya bisa berisi alasan penolakan, misalnya `{ "error": "teks wajib diisi dan minimal 3 karakter" }`. Kode berikut membaca alasan itu agar pengguna tahu apa yang perlu diperbaiki:

```ts
if (!res.ok) {
  const isi = await res.json();
  throw new Error(isi.error ?? `Server menjawab ${res.status}`);
}
```

## Coba di project-mu

Kirim form dengan nama `ab` dan email kosong. Pesan untuk nama dan email akan muncul di bawah kolom masing-masing. Perbaiki nama, tetapi biarkan email kosong. Sekarang hanya pesan untuk email yang muncul.

## Ringkasan

- ✅ Fungsi `validasi` memeriksa semua kolom dan menyiapkan pesan untuk kolom yang perlu diperbaiki.
- ✅ Jika ada kesalahan, fungsi `kirim` berhenti dan data tidak dikirim.
- ✅ Pemeriksaan di browser membantu pengguna; server tetap memeriksa data sebelum menerimanya.
- ✅ Jika server menolak data dengan kode `400`, halaman bisa menampilkan alasan yang dikirim server.

Aturan dengan `if` ini bekerja. Berikutnya, kita lihat cara menulis aturan form di satu tempat dengan Zod.
