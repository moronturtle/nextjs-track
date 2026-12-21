---
type: lesson
title: "Pertemuan 12 — Login dan token"
template: baca
previews: false
terminal: false
focus: /project/lib/auth.ts
---

# Pertemuan 12 — Login dan token

Selama ini aplikasimu memisahkan data lewat `?owner=nama`. Itu berhasil untuk latihan, tapi ada masalah besar: **siapa pun bisa mengaku sebagai siapa pun**. Request `?owner=budi` dari browser siapa saja membaca daftar milik budi — tidak ada pembuktian.

Pertemuan ini menggantinya dengan cara yang dipakai aplikasi nyata: **login, dapatkan sepasang token, kirim token di setiap request**.

## Model-model auth yang umum dipakai

Sebelum ke kodenya, kenali dulu cara-cara besar yang dipakai aplikasi untuk "mengenali" pengguna. Ada empat yang akan sering kamu temui:

**1. Session klasik — server yang mencatat**

Cara paling tua: setelah login, server menulis catatan sesi di memori atau database-nya — *"sesi abc123 = budi"* — lalu mengirim `abc123` sebagai cookie ke browser. Tiap request, browser membawa cookie itu dan server **mencari catatannya**: "abc123... oh, ini budi."

```ts
// contoh kecil — pola session klasik, semuanya di sisi server
const sesi: Record<string, string> = {}; // "abc123" → "budi"

// saat login: tulis catatan, kirim id-nya sebagai cookie
sesi["abc123"] = "budi";
res.setHeader("Set-Cookie", "sid=abc123; HttpOnly");

// tiap request berikutnya: cari catatan dulu, baru tahu siapa kamu
const nama = sesi["abc123"]; // → "budi" — pencarian di SETIAP request
```

Contohnya WordPress, Laravel, Rails — kebanyakan framework web generasi lama bekerja begini. Kelebihannya: sesi gampang dimatikan — hapus catatannya, pengguna keluar seketika. Kekurangannya: server harus menyimpan **dan mencari** sesi di setiap request — sepuluh ribu pengguna berarti sepuluh ribu pencarian terus-menerus. Cookie sesi juga repot saat API dipakai dari domain berbeda — urusan CORS dan `SameSite` yang nanti kamu temui di materi bonus.

**2. API key — satu kunci per aplikasi**

Kakak paling tua dari token — tapi dia membuktikan identitas **aplikasi**, bukan pengguna. Kamu mendaftar ke penyedia layanan (OpenWeather, Google Maps, Midtrans), dapat satu kunci panjang, lalu menempelkannya di setiap request. Tidak ada login, tidak ada kedaluwarsa, tidak ada perbedaan antara budi dan siti.

```ts
// contoh kecil — API key: kunci yang sama di semua request
fetch(`https://api.cuaca.id/now?kota=Jakarta&key=${API_KEY}`);      // lewat query
fetch("https://api.cuaca.id/now", {
  headers: { "X-API-Key": API_KEY },                                // atau lewat header
});
```

Cocok untuk "mesin ke mesin" — server-mu menelepon API orang lain. Kurang cocok untuk login pengguna: satu kunci untuk semua orang berarti server tidak bisa membedakan siapa yang menelepon.

**3. Token / JWT — bukti yang dibawa sendiri**

Cara API modern: setelah login, server **tidak mencatat apa-apa** — dia membuat token bertanda tangan berisi identitas, lalu menyerahkannya ke client. Tiap request, client menempelkan token itu di header `Authorization`; server cukup memeriksa tanda tangannya — selesai, tanpa pencarian catatan.

```ts
// contoh kecil — pola token; masuk() di lib/auth.ts melakukan langkah pertama ini
const data = await masuk("budi", "rahasia123"); // server membalas token, bukan cookie
// client menyimpannya, lalu menempelkannya sendiri di tiap request:
fetch(`${API}/todos`, {
  headers: { Authorization: `Bearer ${data.accessToken}` },
});
// di server: verifikasi tanda tangan → tahu ini budi. Tanpa catatan, tanpa pencarian.
```

Contohnya hampir semua API modern — GitHub, Vercel, Firebase, Supabase.

**4. OAuth 2.0 — login lewat orang lain**

Tombol *"Login dengan Google"* atau *"Login dengan GitHub"* itu OAuth — aplikasinya tidak meminta password sama sekali. Dia menyerahkan pembuktian ke pihak ketiga yang memang memegang akunmu. Alurnya:

1. Kamu klik "Login dengan Google" → browser dilempar ke halaman `accounts.google.com`.
2. Kamu login di halaman **Google** — password-mu tidak pernah lewat aplikasi.
3. Google melempar balik ke aplikasi sambil membawa `code` di URL.
4. Server aplikasi menukar `code` itu ke Google → dapat token + profilmu.

```ts
// contoh kecil — langkah 4, di sisi server aplikasi
const code = url.searchParams.get("code");        // dibawa Google saat melempar balik
const profil = await tukarCodeKeGoogle(code);      // tukar code → token + profil
// profil: { nama: "budi", email: "budi@gmail.com" } — Google yang membuktikan ini kamu
```

Bedanya dengan tiga model di atas: bukan soal *bagaimana* bukti dibawa, tapi **siapa yang menerbitkannya** — Google yang membuktikan kamu adalah kamu, aplikasi tinggal percaya. Dan setelah OAuth selesai, aplikasi biasanya tetap menerbitkan session atau JWT-nya sendiri untuk request berikutnya — jadi OAuth sering berdiri **di depan** salah satu model lain, bukan menggantikannya.

## Kenapa kita pakai JWT?

- **Server stateless** — memverifikasi tanda tangan, bukan mencari di database. Request ke-1000 sama murahnya dengan request pertama; server tidak makin berat ketika pengguna makin banyak.
- **Netral client** — token dibawa di header, bukan cookie; Postman, aplikasi mobile, CLI, atau web dari domain lain semua memakai cara yang sama. API kita memang dipakai dari banyak origin: localhost-mu, WebContainer, Vercel.
- **Token membawa identitas** — `{"nama": "budi"}` ada di dalam JWT; server tahu siapa kamu tanpa bertanya ke database.

Apa maksud "memverifikasi tanda tangan"? Bayangkan uang kertas: kasir toko tidak menelepon bank sentral untuk setiap lembar seratus ribu yang dia terima — dia cukup memeriksa **tanda air**nya. Tanda air dibuat dengan alat rahasia milik bank: memalsukannya hampir mustahil, tapi memeriksanya cepat dan bisa dilakukan di mana saja, tanpa mencari catatan apa pun.

JWT bekerja persis begitu. Saat membuat token, server mengambil isi token (`{"nama": "budi"}`), mencampurnya dengan **kunci rahasia** yang hanya dia miliki, lalu menghasilkan deretan huruf panjang di bagian akhir token — itulah tanda tangannya. Saat token kembali dibawa request, server mengulangi campuran yang sama: kalau hasilnya cocok dengan tanda tangan yang menempel, token asli. Kalau kamu mengubah `"budi"` menjadi `"admin"`, campurannya menghasilkan tanda tangan yang berbeda — langsung ketahuan palsu. Tidak ada pencarian ke mana-mana: **hitung, bandingkan, selesai** — itulah yang membuatnya murah.

Jujur, ada harganya: token yang sudah keluar dari server **tidak bisa ditarik kembali begitu saja** — server tidak menyimpan daftarnya. Kalau access token umur 7 hari dicuri, pencurinya bebas seminggu. Itulah kenapa desain kita bukan "satu token" melainkan **sepasang**: access token dibuat super pendek supaya jendela pencurian kecil, dan refresh token — yang *memang* dicatat server — mengisi ulang sesinya. Dapat kecepatan stateless di tiap request, tapi tetap punya rem di server.

## Dari "mengaku" menjadi "membuktikan"

Alurnya seperti kartu anggota:

1. Kamu membuat akun (register), lalu mengirim nama + password ke server — `POST /api/auth/login` dengan body `{"nama": "budi", "password": "rahasia123"}`.
2. Server membuat **token** dan membalas `{accessToken, refreshToken, nama, expiresIn, refreshExpiresIn}` — perhatikan, ada **dua** token, dan masing-masing diberi tahu umurnya dalam detik: `expiresIn` untuk access token, `refreshExpiresIn` untuk refresh token.
3. Setiap request berikutnya menyertakan access token di header `Authorization`.
4. Server memeriksa tanda tangannya. Token palsu atau diubah → ditolak. Token asli → server tahu siapa pemiliknya.

Bedanya dengan `?owner=`: parameter bisa diketik siapa saja; token hanya bisa dibuat oleh server. Mengubah isinya membuat tanda tangannya tidak cocok — server langsung tahu ada pemalsuan.

## Register dulu, baru login

API latihan kita punya dua langkah — sama seperti aplikasi nyata:

1. **Register** — membuat akun sekali: `POST /api/auth/register` dengan body `{"nama": "budi", "password": "rahasia123"}`. Server menyimpan password sebagai **hash** — bentuk acak yang tidak bisa dibalik jadi password asli — lalu langsung membalas sepasang token.
2. **Login** — setiap kali butuh token lagi: `POST /api/auth/login` dengan `{"nama": "budi", "password": "rahasia123"}`. Server memeriksa hash-nya cocok, baru menerbitkan token.

Kenapa hash? Karena database yang bocor tidak boleh ikut membocorkan password murid. Hash `salt:hash` di server bisa diverifikasi, tapi tidak bisa dibaca balik — itulah kenapa kamu akan melihat isinya aneh saat membuka Data Browser Upstash nanti.

Perhatikan jawabannya saat salah: nama belum terdaftar atau password keliru → server membalas **`401`** dengan pesan `"nama atau password salah"` — sengaja tidak memberitahu mana yang salah, supaya penyerang tidak bisa menebak nama yang terdaftar. Nama sudah dipakai saat register → **`409`**.

## Apa itu access token?

**Access token** adalah "kartu masuk" yang kamu tempelkan di setiap request. Bentuknya **JWT** (JSON Web Token) — standar token yang isinya JSON, ditandatangani secara kriptografi. Ini token asli yang baru saja diterbitkan API kita — satu string panjang, tiga bagian dipisah titik:

```text
eyJhbGciOiJIUzI1NiJ9.eyJuYW1hIjoiYnVkaSIsInRpcGUiOiJha3NlcyIsImV4cCI6MTc5NzY1MTQwMH0.FYqJ8G7c1vZrUFYyklZGUO9v-1IV64JDGutJBikkMTw
└─── header ───┘└────────────────── isi (payload) ──────────────────┘└──────────── tanda tangan ─────────────┘
```

- **Header** — jenis tanda tangannya: `{"alg": "HS256"}` (algoritma HMAC-SHA256).
- **Isi (payload)** — data yang dibawa: `{"nama": "budi", "tipe": "akses", "exp": 1797651400}`.
- **Tanda tangan** — "deretan huruf" yang tadi dibahas: hasil mencampur isi + `JWT_SECRET`. Inilah yang membuktikan isinya dibuat server dan tidak diubah.

Ketiganya hanya di-*encode* base64 — **bukan** dienkripsi. Tempel token itu di [jwt.io](https://jwt.io) dan ketiga bagiannya langsung terbaca. Yang tidak bisa dilakukan siapa pun: **mengubah isi tanpa ketahuan** — karena membuat ulang tanda tangan butuh rahasia.

## JWT_SECRET itu apa?

Bukan teknologi rumit — cuma **sebaris teks acak yang disimpan di environment variable server**:

```bash
# .env di server — tidak pernah dikirim ke client, tidak pernah muncul di respons
JWT_SECRET=9f3kL2mQxP7wT8vBzN4cH6jR1sD5gY0uAeI2oKlM3nB7vC9xZ4qW8eR6tY1uI
```

Dia adalah "alat pembuat tanda air" dalam analogi uang tadi. Server memakainya di dua momen: saat **membuat** token (campur isi + secret → tanda tangan) dan saat **memeriksa** (ulangi campuran yang sama → bandingkan hasilnya). Karena hanya server yang tahu nilai secret-nya, hanya dia yang bisa menghasilkan tanda tangan yang sah — kamu boleh menulis `"admin"` di payload, tapi tidak bisa membuat tanda tangan yang cocok untuknya.

Perlakukan `JWT_SECRET` seperti password database: kalau bocor, pencurinya bisa mencetak token sah sendiri untuk nama siapa pun. Di API latihan kita nilainya disimpan sebagai environment variable di Vercel — bukan ditulis di kode, supaya tidak ikut ter-commit.

Access token sengaja dibuat **berumur pendek** — di API latihan kita **15 menit** (`expiresIn: 900`). Kenapa pendek? Karena access token dikirim di setiap request dan disimpan di browser — kalau dicuri, pencurinya hanya bisa menyamar sampai token itu kedaluwarsa.

## Apa itu refresh token?

Masalah: kalau access token hanya hidup 15 menit, apakah pengguna harus login ulang tiap 15 menit? Tidak — di sinilah **refresh token** bekerja.

Refresh token adalah "kartu penukar" yang disimpan lebih aman dan **berumur panjang** (7 hari di API kita). Tugasnya cuma satu: **menukar access token baru** lewat `POST /api/auth/refresh` — tanpa mengetik password lagi.

Beda keduanya:

| | Access token | Refresh token |
| --- | --- | --- |
| Bentuk | JWT berisi `nama` | String acak, tidak ada isinya |
| Umur | Pendek — 15 menit | Panjang — 7 hari |
| Dipakai untuk | Setiap request ke `/api/todos` | Sekali saja, ke `/api/auth/refresh` |
| Dicek bagaimana | Tanda tangan JWT | Cocok dengan catatan di server |

Refresh token **bukan JWT** — dia cuma teks acak yang dicatat server (`refresh:<token>` → `nama`). Kalau tokennya tidak ada di catatan, server menolaknya. Karena dicatat, server bisa **menghapusnya kapan saja** — misalnya saat logout.

## Alur saat access token kedaluwarsa: a1 r1 → a2 r2

Ini bagian terpentingnya. Setelah login, kamu memegang pasangan **(a1, r1)** — access token pertama dan refresh token pertama. Begini ceritanya saat `a1` kedaluwarsa:

```text
1. Request biasa membawa a1
   → server: "a1 sudah kedaluwarsa" → 401

2. Client otomatis memanggil POST /api/auth/refresh dengan r1
   → server: "r1 masih sah, ini pasangan baru" → (a2, r2)
   → r1 langsung DIHAPUS dari catatan server — hangus selamanya

3. Client menyimpan (a2, r2), mengulangi request awal dengan a2
   → server menerima → lanjut seperti tidak terjadi apa-apa

4. 15 menit kemudian a2 kedaluwarsa
   → ulangi langkah 2 dengan r2 → dapat (a3, r3) → r2 hangus
   → dan seterusnya, sampai refresh token kedaluwarsa (7 hari)
   → baru kemudian pengguna login ulang
```

Jadi pasangan tokenmu **bergerak terus**: `(a1, r1)` → `(a2, r2)` → `(a3, r3)` … Pengguna tidak pernah login ulang, tapi tidak ada satu token pun yang hidup lama.

Satu detail penting: **umur 7 hari refresh token di-reset tiap rotasi**. Setiap `/refresh` menerbitkan `r` baru dengan umur 7 hari penuh lagi — jadi selama pengguna masih aktif membuka aplikasi, sesinya tidak pernah berakhir. Yang memaksa login ulang cuma dua hal: pengguna **diam lebih dari 7 hari** (refresh token-nya kedaluwarsa), atau refresh tokennya **dihapus** — saat logout, atau saat token bekas ketahuan dipakai dua kali.

Kenapa refresh token **sekali pakai** (rotasi)? **Deteksi pencurian.** Bayangkan pencuri menyalin `r1` dan memakainya setelah kamu sudah menukar `r2`: server melihat `r1` — yang seharusnya sudah hangus — dipakai lagi. Itu bukti ada yang menyalin token, dan server bisa menolaknya. Coba di Postman: pakai `r1` dua kali → panggilan kedua dijawab `401`.

## Token disimpan di mana? Cookie

Token perlu bertahan saat halaman di-refresh — variabel biasa tidak cukup, dia ikut hilang. Browser menyediakan tiga gudang penyimpanan; bandingkan dulu sebelum memilih:

| | `localStorage` | `sessionStorage` | `document.cookie` |
| --- | --- | --- | --- |
| Cara menulis | `localStorage.setItem(kunci, nilai)` | `sessionStorage.setItem(kunci, nilai)` | `document.cookie = "nama=nilai; ..."` |
| Bertahan sampai | Selamanya — sampai dihapus | Tab ditutup | Umur yang kamu tulis (`max-age`) |
| Tab/jendela baru | Ikut terbawa | Tidak — tiap tab gudang sendiri | Ikut terbawa |
| Ikut terkirim ke server | Tidak pernah | Tidak pernah | Otomatis, tiap request ke domainnya |
| Bisa ditulis server | Tidak | Tidak | Bisa — lewat header `Set-Cookie` |
| Bisa dibaca JavaScript | Ya | Ya | Ya — kecuali yang `HttpOnly` |

```ts
// localStorage — hidup selamanya sampai dihapus, tidak punya konsep umur
localStorage.setItem("token", "abc");
localStorage.getItem("token"); // "abc"

// sessionStorage — hidup hanya selama tab ini terbuka
sessionStorage.setItem("token", "abc");

// cookie — satu string berisi nilai + atributnya: umur, path, SameSite
document.cookie = "token=abc; max-age=900; path=/; SameSite=Lax";
```

`localStorage` memang paling gampang dipakai — tapi dua hal membuat cookie lebih pas untuk token:

1. **Umur ikut tercatat** — `max-age=900` membuat cookie mati sendiri bersama tokennya. `localStorage` tidak punya konsep kedaluwarsa: token yang sudah hangus akan terus nongkrong di sana sampai ada yang menghapusnya.
2. **Jalan menuju versi aman** — cookie satu-satunya dari tiga gudang ini yang **bisa ditulis server** lewat header `Set-Cookie`, termasuk versi `HttpOnly` yang tidak bisa dibaca JavaScript sama sekali. Materi bonus nanti memakai persis itu — formatnya sama, jadi upgrade tidak mengubah cara aplikasimu bekerja.

Dan satu kemampuan yang kita sengaja **belum** pakai: cookie ikut terkirim otomatis ke server di tiap request. Materi utama tetap mengirim token lewat header `Authorization` — lebih netral, cara yang sama bekerja dari Postman dan aplikasi mobile. Kirim-otomatisnya baru kepakai di materi bonus httpOnly.

Jadi: cookie ditulis JavaScript lewat `document.cookie`. Buka `project/lib/auth.ts` — helper kecil `tulisCookie`/`bacaCookie`/`hapusCookie`, lalu fungsi-fungsi utamanya:

```ts
const COOKIE_AKSES = "token_akses";
const COOKIE_REFRESH = "token_refresh";

function tulisCookie(nama: string, nilai: string, umurDetik: number) {
  document.cookie = `${nama}=${encodeURIComponent(nilai)}; path=/; max-age=${umurDetik}; SameSite=Lax`;
}
```

Atribut cookie-nya bermakna: `path=/` (berlaku di semua halaman), `max-age` (umur cookie — untuk token akses mengikuti `expiresIn` dari server, jadi cookie ikut kedaluwarsa bersama tokennya), `SameSite=Lax` (tidak ikut terkirim dari situs lain).

## Fungsi-fungsi di `lib/auth.ts`

File ini terlihat panjang, tapi isinya tiga kelompok kecil. Helper internal dulu — tidak dipanggil dari luar:

| Fungsi | Tugasnya |
| --- | --- |
| `tulisCookie` / `bacaCookie` / `hapusCookie` | Menulis, membaca, menghapus satu cookie lewat `document.cookie` |
| `simpanSesi` | Menulis tiga cookie sekaligus setelah server menjawab: `token_akses`, `token_refresh`, `nama_akun` |
| `bersihkanSesi` | Kebalikannya — menghapus ketiga cookie |
| `mintaSesi` | Memanggil endpoint auth (`/login` atau `/register`), lalu `simpanSesi` hasilnya |

Lalu fungsi yang dipanggil komponenmu:

| Fungsi | Dipakai untuk |
| --- | --- |
| `masuk(nama, password)` | `POST /api/auth/login` — lewat `mintaSesi`, sukses langsung login |
| `daftar(nama, password)` | `POST /api/auth/register` — sama, akun baru langsung punya sesi |
| `bacaTokenAkses()` | Membaca cookie `token_akses` — dipakai `kirimRequest` untuk menempel `Bearer` |
| `bacaTokenRefresh()` | Membaca cookie `token_refresh` — dipakai `segarkan` dan gerbang login |
| `bacaNama()` | Membaca cookie `nama_akun` — untuk tulisan "Masuk sebagai budi" |
| `segarkan()` | Menukar refresh token dengan sepasang token baru — alur `a1 → a2` |
| `siapaSaya()` | `GET /api/auth/me` — endpoint yang benar-benar dipagari token |
| `keluar()` | Logout dua arah: hapus cookie + hapus refresh token di server |

Dua yang patut dilihat lebih dekat:

`segarkan()` menjalankan alur a1→a2 di atas: membaca refresh token dari cookie, memanggil `/api/auth/refresh`, menyimpan pasangan baru lewat `simpanSesi`. Kalau server menolak (refresh token hangus atau dihapus), `bersihkanSesi` dipanggil — sesi benar-benar selesai dan pengguna memang harus login ulang.

`keluar()` bekerja dua arah: menghapus cookie **dan** memberi tahu server untuk menghapus refresh token lewat `/api/auth/logout` — token yang sempat disalin siapa pun ikut mati.

:::warning{title="Jujur: access token lama tetap hidup sampai exp"}
Logout **tidak bisa mencabut** access token yang sudah beredar. JWT itu stateless — server tidak mencatat token yang pernah diterbitkan, jadi tidak ada yang bisa dihapus. Buktikan sendiri: logout lalu `GET /api/auth/me` dengan `a1` lama → masih `200`, sampai `exp`-nya tiba. Yang mati seketika cuma refresh token — `POST /refresh` dengan `r` bekas → `401`. Jadi sesi tidak mati instan, tapi **tidak bisa diperpanjang**: paling lama sisa umur access token (≤15 menit). Itulah alasan umurnya dibuat pendek. Sistem yang butuh cabut-instan menambah "daftar blokir" di server — dengan harga: setiap request jadi harus mengecek catatan, mengorbankan sebagian keuntungan stateless.
:::

:::warning{title="Catatan jujur soal cookie JavaScript"}
Cookie yang ditulis `document.cookie` masih bisa dibaca script apa pun di halamanmu — soal ketahanan terhadap script jahat, **sama saja dengan localStorage**. Keunggulannya: formatnya standar (umur, path, SameSite) dan ini jalan menuju versi aman — cookie `httpOnly` yang di-set server dan tidak bisa disentuh JavaScript sama sekali. Itu dibahas di materi bonus.
:::

## Coba di Postman

Alurnya bisa kamu buktikan tanpa browser — jalankan API lokal (`http://localhost:3001`) atau pakai alamat yang diberikan mentor:

1. `POST /api/auth/register` body `{"nama": "budi", "password": "rahasia123"}` → dapat `(a1, r1)` + `expiresIn: 900` + `refreshExpiresIn: 604800`.
2. `GET /api/auth/me` dengan header `Authorization: Bearer <a1>` → `{"nama": "budi"}` — contoh endpoint terproteksi yang menjawab pemilik token.
3. `POST /api/auth/refresh` body `{"refreshToken": "<r1>"}` → dapat `(a2, r2)` — `r1` langsung hangus.
4. Ulangi langkah 3 dengan `r1` **lagi** → `401` — rotasi bekerja, token bekas ditolak.
5. `GET /api/auth/me` dengan `a2` → tetap `{"nama": "budi"}` — identitas berpindah ke token baru.
6. `POST /api/auth/logout` body `{"refreshToken": "<r2>"}` → `{"ok": true}`; tukar `r2` lagi → `401` — sesi mati total.

## Ringkasan

- ✅ Dua model besar: **session** (server mencatat sesi, client membawa id-nya) vs **token/JWT** (bukti ditandatangani, server tidak mencatat) — API kita pakai JWT karena stateless, netral client, dan identitasnya ada di dalam token.
- ✅ `?owner=` = mengaku; token = membuktikan — hanya server yang bisa membuatnya.
- ✅ Register membuat akun (password di-hash); login membalas `{accessToken, refreshToken, nama, expiresIn, refreshExpiresIn}` — umur tiap token diberi tahu dalam detik.
- ✅ **Access token** = JWT umur pendek (15 mnt) yang ditempel di tiap request; **refresh token** = string acak umur panjang (7 hari) yang dicatat server, khusus untuk menukar access token baru.
- ✅ Alur kedaluwarsa: `401` → tukar refresh token → dapat pasangan baru — `(a1, r1)` → `(a2, r2)` → `(a3, r3)`. Token lama hangus begitu dipakai (rotasi = deteksi pencurian).
- ✅ Token disimpan di cookie lewat `document.cookie`; `keluar()` menghapus cookie dan menghapus refresh token di server.

Berikutnya: halaman register — pengguna membuat akunnya sendiri lewat form.
