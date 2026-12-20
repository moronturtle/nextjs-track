---
type: lesson
title: "Halaman login"
template: baca
previews: false
terminal: false
focus: /project/app/login/_components/form-login.tsx
---

# Halaman login

Akun sudah bisa dibuat di `/daftar`. Sekarang pintu masuknya — halaman `/login` untuk pengguna yang sudah punya akun, plus perubahan yang membuat **setiap request membawa token**.

## Form login

Buka `project/app/login/_components/form-login.tsx` — bentuknya hampir sama dengan form register, tapi memanggil `masuk`:

```tsx
try {
  await masuk(nama.trim(), password);
  window.location.assign("/todo");
} catch (e) {
  setError(e instanceof Error ? e.message : "Gagal");
  setSedangMasuk(false);
}
```

`masuk` memanggil `POST /api/auth/login` → sepasang token tersimpan → muat ulang penuh ke `/todo`. Dan tautan di bawahnya — `"Belum punya akun? Daftar"` — membalik tautan yang ada di halaman register.

Pesan error dari server tetap tampil apa adanya: `"nama atau password salah"` (401) atau pesan validasi (400).

## Token ikut di setiap request — header `Authorization`

Token sudah tersimpan di cookie. Sekarang setiap request ke `/api/todos` harus membawanya — bukan di URL, tapi di header bernama `Authorization` dengan format `Bearer <token>`:

```text
Authorization: Bearer eyJhbGciOi...
```

`Bearer` artinya "pembawa" — siapa pun yang membawa token sah ini dianggap pemiliknya. Itulah kenapa token diperlakukan seperti kunci: disimpan baik-baik, tidak disebar.

Keuntungan `kirimRequest` yang kamu buat di pertemuan 07: header hanya ditambah **di satu tempat**. Buka `project/lib/todo-api.ts`:

```ts
async function kirimRequest(alamat: string, init?: RequestInit, sudahCobaLagi = false) {
  let token = bacaTokenAkses();
  if (!token && (await segarkan())) {
    token = bacaTokenAkses();
  }
  const res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    headers: {
      ...init?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  // ...
}
```

`bacaTokenAkses()` dibaca dari cookie tepat sebelum request — token yang baru login langsung terpakai, dan `...init?.headers` mempertahankan header lain seperti `Content-Type`. Tiga baris `if (!token ...)` adalah pintu pertama menuju refresh: cookie `token_akses` umurnya sama dengan tokennya, jadi saat cookie itu habis — selama `token_refresh` masih ada — `segarkan()` menukar dulu **sebelum** request dikirim. Request tidak pernah berangkat tanpa identitas.

## Saat access token kedaluwarsa — alur a1 → a2 di kode

Ingat alur di lesson pertama: `401` → tukar refresh token → ulangi request. Itu **pintu kedua** — untuk kasus token dikirim tapi ditolak server. Alur itu tinggal tiga baris di `kirimRequest`:

```ts
if (res.status === 401 && !sudahCobaLagi && (await segarkan())) {
  return kirimRequest(alamat, init, true);
}
if (res.status === 401) {
  throw new Error("Sesi berakhir. Silakan login kembali.");
}
```

Dibaca pelan-pelan:

1. Request membawa `a1` → server menjawab `401` (kedaluwarsa).
2. `segarkan()` berjalan — membaca `r1` dari cookie → `POST /api/auth/refresh` → sepasang `(a2, r2)` tersimpan.
3. `kirimRequest` memanggil **dirinya sendiri** dengan `sudahCobaLagi = true` → request yang sama diulang, kini membawa `a2` → server menerima.

Pengguna tidak melihat apa-apa — dari matanya, request biasa saja berhasil. `sudahCobaLagi` adalah rem: kalau setelah refresh server masih menjawab `401` (refresh token hangus/dihapus), loop berhenti dan error "Sesi berakhir" tampil lewat state `error` yang sudah ada — pengguna tahu harus login ulang.

Jadi ada **dua pintu menuju refresh** di fungsi yang sama: token tidak ada → tukar duluan sebelum kirim; token ditolak `401` → tukar lalu ulangi. Dua-duanya berujung ke `segarkan()` yang sama.

Ini bukti alur `(a1, r1)` → `(a2, r2)` benar-benar hidup di kode — bukan cuma diagram.

## `?owner=` pensiun

Karena token sudah membawa nama pemilik, `contexts/todo-context.tsx` tidak lagi punya konstanta `OWNER` — panggilannya menjadi `api.bacaTodos({q, status, page, limit})`, `api.tambahTodo(teks)`, dan seterusnya. Tidak ada lagi argumen `owner` di mana-mana. Siapa kamu ditentukan oleh token — bukan oleh teks di URL yang bisa diketik bebas.

:::tip{title="API kita memaafkan"}
Server latihan masih menerima `?owner=` sebagai cadangan supaya lesson lama tetap jalan. Di aplikasi produksi, endpoint terproteksi biasanya **menolak** request tanpa token — jawabannya 401.
:::

## Buktikan sendiri

- Login sebagai `budi` → tambah tugas → buka DevTools → Network → request `POST /api/todos` membawa `Authorization: Bearer eyJ...`.
- Buka Application → Cookies → hapus `token_akses` (biarkan `token_refresh`) → refresh halaman → daftar tetap termuat. Lihat di tab Network: `POST /api/auth/refresh` berjalan **duluan** — `segarkan()` menukar `(a2, r2)` — baru kemudian request `GET /api/todos` membawa token baru.
- Hapus **kedua** cookie → refresh → gerbang menutup sebelum request dikirim — halaman berhenti di kartu "masuk dulu". Endpoint `GET /api/auth/me` di halaman `/akun` menunjukkan penolakan `401` yang sebenarnya kalau dipanggil tanpa token.
- Di Postman: `GET /api/todos` tanpa header `Authorization` → fallback `?owner=`; dengan `Bearer <a>` → data milik nama di token.

## Ringkasan

- ✅ `/login` memanggil `masuk()` → sepasang token tersimpan → muat ulang penuh ke `/todo`.
- ✅ `Authorization: Bearer <token>` ditambah sekali di `kirimRequest` — semua fungsi API otomatis membawanya.
- ✅ `401` → `segarkan()` menukar refresh token → request diulang sekali; masih `401` → "Sesi berakhir. Silakan login kembali."
- ✅ Argumen `owner` hilang dari context dan semua fungsi API — identitas datang dari token.

Berikutnya: memagari halaman — route mana yang terproteksi, mana yang bebas.
