---
type: lesson
title: "Bonus: cookie httpOnly"
template: baca
previews: false
terminal: false
focus: /project/contoh-server-auth.ts
---

# Materi bonus — cookie httpOnly

Materi utama menyimpan refresh token di cookie yang **ditulis JavaScript** (`document.cookie`). Artinya cookie itu bisa dibaca script apa pun di halaman — sama rentannya dengan localStorage terhadap XSS (script jahat yang menyusup ke halaman).

Ada mode yang lebih aman, dan **API latihan kita juga mendukungnya**: refresh token di-set langsung oleh server sebagai cookie `httpOnly` — cookie yang tidak bisa disentuh JavaScript sama sekali.

Kamu tidak perlu mengubah project — baca polanya, lalu buktikan di Postman.

## Cookie httpOnly ditulis oleh backend, bukan JavaScript

Ini poin yang sering terlewat: `httpOnly` **tidak bisa dibuat dari `document.cookie`**. Cookie ini hanya bisa lahir dari server — lewat header `Set-Cookie` di respons HTTP:

```text
HTTP/1.1 200 OK
Set-Cookie: rt=OjDH2G6n...; HttpOnly; Secure; SameSite=None; Path=/api/auth; Max-Age=604800
```

Begitu browser menerima header itu, browser sendiri yang menyimpan cookie-nya — JavaScript tidak pernah melihat nilainya, dan `document.cookie` tidak menampilkannya. Pada request berikutnya ke `/api/auth/*`, browser **mengirimkannya otomatis** — tanpa satu baris pun kode client.

Atributnya bermakna:

- `HttpOnly` — JavaScript tidak bisa membaca cookie ini. Titik.
- `Secure` — hanya terkirim lewat HTTPS (localhost dianggap aman oleh browser).
- `SameSite=None` — cookie boleh terkirim walau API dan frontend beda origin — kebutuhan kita, karena API latihan tinggal di domain lain dari project-mu.
- `Path=/api/auth` — cookie hanya terkirim ke endpoint auth, bukan ikut di semua request.
- `Max-Age` — umur cookie, mengikuti umur refresh token (7 hari).

## SameSite itu apa? — aturan kurir soal lintas situs

Tiga atribut itu menjawab tiga pertanyaan berbeda. `HttpOnly` menjawab *"siapa boleh membaca isinya"* (bukan JavaScript). `Secure` menjawab *"surat ini boleh lewat jalan seperti apa"* (cuma HTTPS). `SameSite` menjawab pertanyaan ketiga: *"request dari situs mana yang boleh membawa cookie ini?"*

"Situs" di sini adalah domain induknya. `namadomain.com` dan `api.namadomain.com` itu **satu situs** — subdomain tidak dihitung. Tapi `myapp.pages.dev` dan `api.run.app` adalah **dua situs** — seperti `localhost:3303` dan `nextjs-track-api.vercel.app` di latihan kita.

Cookie selalu milik satu domain — `rt` milik domain API. Browser seperti kurir: tiap kali ada request berangkat, dia memutuskan surat ini ikut atau tidak. `SameSite` adalah aturannya:

| Nilai | Aturan kurir |
| --- | --- |
| `Strict` | Hanya request dari situsnya sendiri — klik link dari situs lain pun tidak membawanya |
| `Lax` | Request situs sendiri + klik link biasa (navigasi GET) — request `fetch` lintas situs tetap tidak membawanya |
| `None` | Request dari situs mana pun boleh membawanya |

Apa yang dilindungi? Serangan bernama **CSRF** — situs jahat menyuruh browser korban mengirim request palsu sambil membawa cookie korban. Bayangkan kamu sedang login, lalu membuka situs jahat; situs itu diam-diam memanggil API-mu. Kalau cookie-nya `None`, surat sah ikut terkirim atas nama gedung lain. `Strict`/`Lax` menutup celah itu di level browser — kurirnya menolak membawa.

Lalu kenapa kita berani pakai `None`? Karena arsitektur memaksa: frontend dan API latihan tinggal di domain berbeda. Tanpa `None`, `rt` tidak akan pernah terkirim dan refresh tidak jalan. Dan `None` tidak boleh berdiri sendiri — harganya ditumpuk pertahanan lain: `Secure` (surat tak diintip di jalan), CORS daftar putih (hanya origin yang kita kenal boleh request credentials), dan rotasi refresh (token bekas ketahuan).

:::tip{title="Aturan memilih"}
Frontend dan backend satu domain → `Lax` atau `Strict`, paling aman. Beda domain seperti latihan ini → `None`, dan wajib `Secure` — browser memang menolak `SameSite=None` tanpa `Secure`.
:::

## API kita: satu respons, dua mode

Register dan login kita sekarang membalas **dua hal sekaligus**: sepasang token di body JSON (untuk mode materi utama), *dan* header `Set-Cookie: rt=...` yang sama (untuk mode httpOnly). Client boleh memilih gaya yang dipakai:

| | Mode materi utama (cookie JS) | Mode httpOnly |
| --- | --- | --- |
| Siapa penulis cookie | `document.cookie` di client | Header `Set-Cookie` dari server |
| Bisa dibaca JavaScript | Ya — rentan dicuri lewat XSS | Tidak — benteng tertutup |
| Token dibaca di mana | `bacaCookie("token_refresh")` | Tidak dibaca — browser yang mengirim |
| Refresh dipanggil bagaimana | `POST /refresh` body `{refreshToken}` | `POST /refresh` tanpa body + `credentials: "include"` |
| Peran client | Memegang dan mengirim token | Cukup "mengizinkan cookie ikut" |
| CORS | `Authorization` header saja | Butuh `Allow-Credentials: true` + origin persis |

Route `/api/auth/refresh` menerima **keduanya**: ada `refreshToken` di body → pakai itu; tidak ada → baca cookie `rt`. Hasil rotasinya pun dikirim dua arah — pasangan baru di body *dan* `Set-Cookie` baru. Logout menghapus keduanya (`Set-Cookie: rt=; Max-Age=0` menghapus cookie di browser).

## Baris yang berubah — cookie biasa vs httpOnly

Hanya empat titik kecil yang beda — selebihnya identik. Ini dia berdampingan:

**1. Menyimpan refresh token**

```ts
// Mode biasa — JavaScript kita yang menulisnya (lib/auth.ts)
document.cookie = `token_refresh=${r}; max-age=604800; SameSite=Lax`;
```

```ts
// Mode httpOnly — client TIDAK menulis apa-apa.
// Server yang menulis lewat header respons:
//   Set-Cookie: rt=...; HttpOnly; Secure; SameSite=None
```

Nilai `rt` tidak pernah lewat tangan JavaScript — dia muncul langsung di penyimpanan browser.

**2. Menukar refresh token**

```ts
// Mode biasa — dibaca JS, dikirim di body (segarkan di lib/auth.ts)
const refreshToken = bacaCookie("token_refresh");
fetch("/api/auth/refresh", {
  method: "POST",
  body: JSON.stringify({ refreshToken }),
});
```

```ts
// Mode httpOnly — tidak ada yang dibaca, tidak ada body (lib/api-cookie.ts)
fetch("/api/auth/refresh", {
  method: "POST",
  credentials: "include", // browser sendiri yang menyelipkan rt
});
```

**3. Menyimpan access token**

```ts
// Mode biasa — cookie (bertahan, tapi terbaca JS)
document.cookie = `token_akses=${a}; max-age=900`;
```

```ts
// Mode httpOnly — variabel biasa di memori (lib/api-cookie.ts)
let accessToken: string | null = null; // hilang saat F5 — tidak apa, rt siap menerbitkan baru
```

**4. Logout**

```ts
// Mode biasa — kirim refresh token di body supaya server menghapusnya
fetch("/api/auth/logout", {
  method: "POST",
  body: JSON.stringify({ refreshToken }),
});
```

```ts
// Mode httpOnly — tanpa body lagi; server yang mematikan cookienya:
//   Set-Cookie: rt=; Max-Age=0
```

## Kode client versi httpOnly

Buka `project/lib/api-cookie.ts` — `kirimRequest` versi mode ini. Kerangkanya persis `kirimRequest` materi utama; tiga baris yang diganti diberi tanda:

```ts
let accessToken: string | null = null; // ← BEDA: variabel memori, bukan cookie

export async function kirimRequest(alamat: string, init?: RequestInit) {
  const headers = {
    ...init?.headers,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    //     ↑ BEDA: dibaca dari memori — bukan bacaTokenAkses() dari cookie
  };

  let res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    credentials: "include", // ← BEDA: izinkan cookie rt ikut terkirim
    headers,
  });

  if (res.status === 401 && (await segarkan())) {
    res = await fetch(`${API_URL}${alamat}`, {
      ...init,
      credentials: "include",
      headers: { ...headers, Authorization: `Bearer ${accessToken}` },
    });
  }
  return res;
}
```

Tiga perubahan itu semua:

1. **`accessToken` di memori** — variabel biasa, bukan cookie. Hilang saat `F5`? Tidak apa-apa — `rt` di cookie siap menerbitkan yang baru.
2. **`credentials: "include"`** — memberi tahu fetch untuk membawa cookie lintas origin. Tanpa ini, cookie `rt` tidak ikut — dan `Set-Cookie` dari server pun diabaikan browser.
3. **`segarkan()` tanpa body** — refresh token tidak dibaca dari mana-mana; browser sendiri yang menyelipkan `rt` saat fetch jalan.

Satu tambahan pengaman yang belum ada di versi materi utama — `janjiRefresh`:

```ts
let janjiRefresh: Promise<boolean> | null = null;

async function segarkan(): Promise<boolean> {
  janjiRefresh ??= (async () => {
    // ... fetch refresh ...
  })().finally(() => {
    janjiRefresh = null;
  });
  return janjiRefresh;
}
```

Kalau tiga request kena `401` **berbarengan**, ketiganya menunggu janji yang sama — refresh dipanggil **satu kali** saja. Ini penting karena refresh token kita sekali pakai: ditukar dua kali, yang kedua pasti gagal.

## Kode sisi server

Buka `project/contoh-server-auth.ts` — gambaran Route Handler yang menulis cookie itu. Intinya persis seperti API kita: `res.headers.append("Set-Cookie", "rt=...; HttpOnly; ...")`, lalu route refresh membaca header `Cookie` dari request — bukan body.

## Buktikan sendiri — di API yang sama

API latihan kita sudah dual-mode, jadi bisa dibuktikan langsung:

1. **Postman**: `POST /api/auth/login` → di bagian bawah tab **Cookies** ada `rt` beratribut `HttpOnly` — Postman memperlakukannya seperti browser.
2. `POST /api/auth/refresh` **tanpa body** → Postman mengirim cookie `rt` otomatis → dapat `(a2, r2)` + `Set-Cookie` baru — rotasi lewat cookie, tangan tidak menyentuh token.
3. **Browser**: login dari aplikasimu, lalu DevTools → Application → Cookies → domain API → `rt` terlihat dengan centang **HttpOnly** — tapi `document.cookie` di Console **tidak** menampilkannya. Itulah bedanya dengan `token_refresh` buatan JavaScript.
4. **curl** (kalau tersedia): `curl -c jar.txt -X POST .../login` menyimpan cookie; `curl -b jar.txt -X POST .../refresh` memakainya tanpa body — rotasi tetap jalan.

## Kapan pakai yang mana?

| Situasi | Pilihan |
| --- | --- |
| API untuk banyak client (web, mobile, CLI) | Token di body/header — seperti materi utama |
| Web first-party, keamanan maksimal | Refresh httpOnly berotasi + access token di memori |
| Latihan belajar fetch/auth | Cookie `document.cookie` + rotasi — seperti materi utama |

## Ringkasan

- ✅ `httpOnly` hanya bisa dibuat server lewat `Set-Cookie` — JavaScript tidak bisa membacanya maupun membuatnya.
- ✅ API kita dual-mode: token di body *dan* cookie `rt` — refresh/logout menerima keduanya.
- ✅ Mode httpOnly: client tidak pernah memegang refresh token — `credentials: "include"` yang membawanya.
- ✅ Harganya: CORS credentials + `SameSite=None; Secure` + logika cookie — itulah kenapa materi utama memakai versi sederhananya dulu.

Selanjutnya quiz, lalu tugas pertemuan 12 seperti biasa — materi bonus ini tidak mengubah tugasnya.
