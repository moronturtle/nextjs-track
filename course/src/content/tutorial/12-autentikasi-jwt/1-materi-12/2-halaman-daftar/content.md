---
type: lesson
title: "Halaman register"
template: baca
previews: false
terminal: false
focus: /project/app/daftar/_components/form-daftar.tsx
---

# Halaman register

Konsep token sudah jelas. Sekarang antarmukanya — dimulai dari halaman untuk **membuat akun baru** di `/daftar`.

## Satu form, dua kolom, satu panggilan

Buka `project/app/daftar/_components/form-daftar.tsx` — form controlled yang isinya sudah familier dari pertemuan 09: dua `useState` untuk kolom, satu handler `kirim` saat form di-submit:

```tsx
async function kirim(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  if (nama.trim().length < 3 || password.length < 6 || sedangMengirim) return;

  setSedangMengirim(true);
  setError(null);
  try {
    await daftar(nama.trim(), password);
    window.location.assign("/todo");
  } catch (e) {
    setError(e instanceof Error ? e.message : "Gagal");
    setSedangMengirim(false);
  }
}
```

Bedanya dengan form-form sebelumnya hanya satu baris: `await daftar(...)`. Fungsi `daftar` di `lib/auth.ts` memanggil `POST /api/auth/register`, dan — karena register membalas bentuk yang sama dengan login — sepasang token langsung tersimpan di cookie. Pengguna yang baru mendaftar **langsung masuk**; tidak perlu login ulang.

Perhatikan juga `sedangMengirim` — state yang menjaga tombol tetap `disabled` selama request berjalan, supaya satu klik tidak mengirim dua akun. Pola yang sama dengan form tambah tugas.

## Kenapa `window.location.assign`?

Setelah `daftar` berhasil, kita berpindah ke `/todo` dengan **muat ulang penuh**, bukan `router.push`. Sengaja: `TodoProvider` akan berjalan dari awal dan request pertamanya sudah membawa access token yang baru disimpan — tidak ada jeda "request tanpa token".

## Halamannya tipis

`app/daftar/page.tsx` hanya memasang `FormDaftar` di tengah layar — pola yang sama seperti halaman-halaman sebelumnya. Route `/daftar` sendiri **publik** — siapa pun boleh membukanya; justru itu fungsinya, mengubah tamu jadi anggota.

Dan tombol kecil di bawah form — `"Sudah punya akun? Masuk"` — mengarahkan ke `/login`. Antara halaman daftar dan login saling menautkan, seperti aplikasi nyata.

## Error dari server tampil apa adanya

Kalau nama `budi` sudah dipakai orang lain, server menjawab `409` dengan pesan `"nama sudah dipakai, silakan login"` — pesan itu tampil di atas tombol lewat state `error`. Nama terlalu pendek atau password kurang dari 6 karakter → `400` dengan pesan validasinya. Form tidak menebak-nebak; pesan dari server ditampilkan apa adanya — pola yang sama dengan pertemuan 09.

## Buktikan sendiri

- Buka `/daftar`, isi `budi` + password → langsung masuk ke `/todo` — tanpa form login.
- Buka DevTools → Application → Cookies: ada `token_akses`, `token_refresh`, `nama_akun`.
- Buka `/daftar` lagi dan daftar `budi` sekali lagi → `409` "nama sudah dipakai, silakan login" tampil.
- Di Postman: `POST /api/auth/register` dengan nama yang sama → `{accessToken, refreshToken, nama, expiresIn}` — sepasang token terbit saat register, bukan cuma saat login.

## Ringkasan

- ✅ `/daftar` adalah route publik berisi satu form register — dua kolom controlled + validasi minimal.
- ✅ `daftar()` memanggil `POST /api/auth/register` → sepasang token tersimpan → `window.location.assign("/todo")` membawa pengguna masuk.
- ✅ Error `400`/`409` dari server ditampilkan apa adanya; `sedangMengirim` menjaga tombol dari klik ganda.

Berikutnya: halaman login — dan di dalamnya, kode yang membuat setiap request membawa token.
