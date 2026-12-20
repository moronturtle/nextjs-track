---
type: lesson
title: "Protected dan public route"
template: baca
previews: false
terminal: false
focus: /project/components/gerbang-login.tsx
---

# Protected dan public route

Login dan register jalan, token menempel di setiap request. Tinggal satu masalah: **siapa pun masih bisa langsung membuka `/todo`** — URL-nya tidak dijaga. Lesson ini memilah route jadi dua jenis:

- **Public route** — bebas dibuka siapa saja: `/` (beranda), `/login`, `/daftar`. Justru di sinilah tamu berubah jadi anggota.
- **Protected route** — hanya untuk yang sudah login: `/todo` dan semua yang di bawahnya.

## GerbangLogin — pagar yang bisa dipakai ulang

Buka `project/components/gerbang-login.tsx` — komponen pembungkus kecil dengan satu keputusan:

```tsx
const [bolehMasuk, setBolehMasuk] = useState<boolean | null>(null);

useEffect(() => {
  setBolehMasuk(bacaTokenAkses() !== null || bacaTokenRefresh() !== null);
}, []);

if (bolehMasuk === null) return null;
if (!bolehMasuk) return /* kartu "Masuk dulu" + tautan ke /login */;
return <>{children}</>;
```

Tiga keadaannya:

1. `null` — belum tahu. Cookie baru bisa dibaca setelah komponen jalan di browser (alasan yang sama dengan `localStorage` dulu), jadi `useEffect` yang memeriksanya. Sementara itu `return null` — layar kosong sebentar, supaya konten tidak berkedip.
2. `false` — tidak ada token sama sekali → tampilkan ajakan masuk + tautan ke `/login`.
3. `true` → render `children` seperti biasa.

Kenapa memeriksa **kedua** token? Access token bisa kedaluwarsa sewaktu-waktu — selama refresh token masih ada, `kirimRequest` akan menukarnya otomatis lewat `segarkan()`. Menolak pengguna hanya karena `a`-nya habis padahal `r`-nya masih sah = mengusir pengguna yang sebenarnya masih login.

## Dipasang di layout — satu pagar untuk satu folder

`GerbangLogin` dipasang di `app/todo/layout.tsx`, **membungkus** `TodoProvider`:

```tsx
export default function TodoLayout({ children }: { children: ReactNode }) {
  return (
    <GerbangLogin>
      <TodoProvider>{children}</TodoProvider>
    </GerbangLogin>
  );
}
```

Urutan pembungkusnya penting: `GerbangLogin` di luar. Provider baru dipasang **setelah** gerbang memastikan ada token — jadi request pertamanya sudah membawa `Authorization`, tidak ada fetch percuma. Dan karena layout membungkus semua route di bawah `/todo/*`, satu pagar melindungi seluruh foldernya.

## Sisi publik: beranda `/`

Sementara itu `app/page.tsx` — beranda — tetap bebas dibuka tanpa login. Isinya kartu sambutan dengan `StatusMasuk` (`app/_components/status-masuk.tsx`) — komponen kecil yang membaca `nama_akun` dari cookie dan menampilkan "Masuk sebagai budi." kalau ada sesi, atau "Kamu belum masuk." kalau tidak. Di bawahnya empat tautan: **Buka daftar tugas** (route terproteksi — akan kena gerbang kalau belum login), **Lihat akun** (juga terproteksi), **Masuk**, dan **Daftar**.

Kontrasnya langsung terasa: `/` menjawab siapa pun, `/todo` meminta bukti.

## Halaman terproteksi kedua: `/akun`

Satu hal yang jujur perlu kamu tahu: `/api/todos` di server latihan kita **tidak murni terproteksi** — tanpa token dia jatuh ke `?owner=` (cadangan supaya lesson lama tetap jalan). Endpoint yang benar-benar menolak request tanpa Bearer adalah `GET /api/auth/me` — dan itulah yang dipakai halaman baru **`/akun`**.

Buka `project/app/akun/page.tsx` — halaman terproteksi kedua, dipagari `GerbangLogin` yang sama. Isinya `profil-akun.tsx` yang memanggil `siapaSaya()` dari `lib/auth.ts`:

```ts
export async function siapaSaya(): Promise<{ nama: string } | null> {
  const kirim = () =>
    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${bacaTokenAkses()}` },
    });
  let res = await kirim();
  if (res.status === 401 && (await segarkan())) res = await kirim();
  return res.ok ? await res.json() : null;
}
```

Polanya persis `kirimRequest`: `401` → `segarkan()` → ulangi sekali. Jadi `/akun` adalah halaman dengan **dua lapis perlindungan**: gerbang client menjaga halamannya, dan server menjaga datanya. Bedanya dengan `/todo`: kalau kamu paksa `bolehMasuk` jadi `true` lewat DevTools, `/akun` tetap menampilkan "Memuat..." selamanya — datanya tidak pernah datang karena server menolak.

## Tombol Keluar sekarang bekerja dua arah

Di `todo-app.tsx`, baris atas kini menampilkan `"Masuk sebagai {nama}"`, tautan **Akun** (ke halaman `/akun` tadi), dan tombol **Keluar**:

```tsx
onClick={async () => {
  await keluar();
  window.location.assign("/");
}}
```

`keluar()` di `lib/auth.ts` sekarang `async`: menghapus ketiga cookie **dan** memanggil `POST /api/auth/logout` — server menghapus refresh token dari catatannya. Cookie di browsermu hilang, token di server mati — rangkaian `(a, r)` benar-benar putus, bukan cuma "browser lupa". Setelah itu muat ulang ke beranda publik `/`.

Kenapa `await` dulu baru pindah? Supaya request `logout` selesai terkirim sebelum halaman berganti — kalau navigasi mendahului, request-nya bisa terputus di tengah jalan.

:::info{title="Gerbang client, bukan tembok"}
Gerbang ini berjalan di browser — pengguna berotak-atik DevTools bisa memaksa `bolehMasuk = true`. Itu wajar: tembok sebenarnya ada di **server** — tanpa token sah, endpoint terproteksi seperti `/api/auth/me` tetap menjawab `401` (catatan: `/api/todos` masih menerima `?owner=` sebagai cadangan di server latihan). Gerbang client hanya soal kenyamanan: mengarahkan tamu ke pintu login, bukan menampilkan layar rusak. Pertahanan sungguhan tetap di API.
:::

## Buktikan sendiri

- Hapus semua cookie, buka `/todo` langsung → ajakan masuk tampil, bukan daftar.
- Buka `/` tanpa login → tampil "Kamu belum masuk." dan ketiga tautan.
- Login → `/todo` terbuka, tertulis "Masuk sebagai budi." → kembali ke `/` → "Masuk sebagai budi."
- Keluar → kembali ke `/` → "Kamu belum masuk." → buka `/todo` → kena gerbang lagi.
- Di DevTools → Network saat klik Keluar: ada `POST /api/auth/logout`. Di Postman, tukar `r` yang sama → `401` — server ikut mematikannya.
- Buka `/akun` → "nama: budi" dari `GET /api/auth/me`. Hapus semua cookie → buka `/akun` lagi → kena gerbang; di Postman tanpa Bearer → `401`.

## Ringkasan

- ✅ Route publik (`/`, `/login`, `/daftar`) bebas; route terproteksi (`/todo/*`, `/akun`) dipagari `GerbangLogin`.
- ✅ Gerbang memeriksa **kedua** token — access token kedaluwarsa masih bisa pulih lewat refresh.
- ✅ Provider berada **di dalam** gerbang — request pertama selalu membawa token.
- ✅ `keluar()` menghapus cookie + menghapus refresh token di server; sesi putus di dua sisi.
- ✅ Gerbang client = kenyamanan; tembok sebenarnya = `401` di server.

Selanjutnya materi bonus opsional — memindahkan refresh token ke cookie `httpOnly` yang tidak bisa disentuh JavaScript sama sekali.
