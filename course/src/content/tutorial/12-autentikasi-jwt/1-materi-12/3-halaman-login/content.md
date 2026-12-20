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

`bacaTokenAkses()` dibaca dari cookie tepat sebelum request — token yang baru login langsung terpakai, dan `...init?.headers` mempertahankan header lain seperti `Content-Type`.

## Saat access token kedaluwarsa — alur a1 → a2 di kode

Ingat alur di lesson pertama: `401` → tukar refresh token → ulangi request. Sekarang baca seluruh `kirimRequest` dengan nomor urut jalannya:

```ts
async function kirimRequest(alamat, init, sudahCobaLagi = false) {
  let token = bacaTokenAkses();                  // ① baca cookie akses
  if (!token && (await segarkan())) {            // ② kosong? tukar DULUAN
    token = bacaTokenAkses();
  }
  const res = await fetch(`${API_URL}${alamat}`, {
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (res.status === 401 && !sudahCobaLagi && (await segarkan())) {
    return kirimRequest(alamat, init, true);     // ③ ditolak? tukar lalu ULANGI
  }
  if (res.status === 401) {
    throw new Error("Sesi berakhir. Silakan login kembali.");
  }
}
```

Kapan tiap bagian jalan — tiga skenario:

| Skenario | Yang terjadi berurutan |
| --- | --- |
| Token masih hidup | ① dapat token → kirim → `200`. `segarkan()` tidak dipanggil sama sekali |
| Cookie `token_akses` habis, `token_refresh` masih ada | ① kosong → ② `segarkan()` → `POST /api/auth/refresh` → token baru → kirim normal |
| Token dikirim tapi server menolak `401` | kirim → `401` → ③ `segarkan()` → `kirimRequest` memanggil **dirinya sendiri** → request yang sama diulang dengan token baru → server menerima |

`segarkan()` yang dipanggil dua tempat itu adalah fungsi di `lib/auth.ts` — dialah yang benar-benar menelepon server:

```ts
export async function segarkan(): Promise<boolean> {
  const refreshToken = bacaTokenRefresh();
  if (!refreshToken) return false;                    // tidak ada r → gagal

  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    bersihkanSesi();                                  // r hangus → sesi selesai
    return false;
  }
  simpanSesi(await res.json());                       // (a2, r2) tersimpan
  return true;
}
```

`sudahCobaLagi` adalah rem: kalau setelah refresh server masih menjawab `401` (refresh token hangus/dihapus), loop berhenti dan error "Sesi berakhir" tampil lewat state `error` yang sudah ada — pengguna tahu harus login ulang.

Pengguna tidak melihat semua ini — dari matanya, request biasa saja berhasil. Jadi ada **dua pintu menuju refresh** di fungsi yang sama: token tidak ada → tukar duluan sebelum kirim; token ditolak `401` → tukar lalu ulangi. Dua-duanya berujung ke `segarkan()` yang sama.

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
