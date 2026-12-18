---
type: lesson
title: "Bonus: cookie httpOnly"
template: baca
previews: false
terminal: false
focus: /project/contoh-server-auth.ts
---

# Materi bonus — cookie httpOnly

Materi utama sudah memakai access token + refresh token berotasi — arsitektur yang sama dengan aplikasi produksi. Satu celah yang tersisa: refresh token kita disimpan di cookie yang **ditulis dan dibaca JavaScript** (`document.cookie`), jadi script jahat yang menyusup ke halaman masih bisa menyalinnya.

Lesson ini menunjukkan versi bentengnya: **refresh token di cookie `httpOnly` yang di-set server** — cookie yang tidak bisa disentuh JavaScript sama sekali. Kamu tidak perlu mengubah project — baca dan pahami polanya saja.

## Masalah yang dipecahkan

Token yang bisa dibaca JavaScript — entah di `localStorage` atau `document.cookie` — bisa dicuri **script apa pun** yang berjalan di halamanmu: lewat dependency yang tercemar atau celah XSS (script jahat yang menyusup ke halaman). Kalau refresh token berumur 7 hari itu dicuri, pencurinya bisa menyamar seminggu penuh.

Solusinya: refresh token tidak boleh melewati JavaScript. Caranya — server yang menuliskannya langsung sebagai cookie `httpOnly` lewat header `Set-Cookie`. Browser menyimpannya otomatis; JavaScript tidak melihatnya sama sekali; browser mengirimnya otomatis pada request berikutnya.

## Bedanya dengan yang kita pakai

| | Materi utama (cookie JS) | Versi httpOnly |
| --- | --- | --- |
| Siapa penulis cookie | `document.cookie` di client | Header `Set-Cookie` dari server |
| Bisa dibaca JavaScript | Ya — dicuri lewat XSS | Tidak — benteng tertutup |
| Refresh token dikirim | Di body: `{refreshToken}` | Otomatis sebagai cookie |
| Access token | Di cookie juga | Cukup di memori (umur pendek) |

Access token tetap Bearer di header — yang berpindah ke cookie httpOnly hanya refresh tokennya, karena dialah yang berumur panjang dan paling berbahaya kalau bocor.

## Kode sisi server

Buka `project/contoh-server-auth.ts` — gambaran Route Handler Next.js untuk versi ini. Kuncinya di route login:

```ts
const res = Response.json({ accessToken, nama });
res.headers.set(
  "Set-Cookie",
  `rt=${refreshToken}; HttpOnly; Secure; SameSite=Lax; Path=/api/auth; Max-Age=2592000`,
);
return res;
```

Atribut cookie-nya bermakna:

- `HttpOnly` — JavaScript tidak bisa membaca cookie ini.
- `Secure` — hanya terkirim lewat HTTPS.
- `SameSite=Lax` — tidak terkirim dari situs lain (perlindungan CSRF).
- `Path=/api/auth` — cookie hanya terkirim ke endpoint auth, bukan ke semua request.

Route `/api/auth/refresh`-nya membaca `rt` dari cookie (bukan body), memverifikasi masih yang terbaru di catatan server, lalu menerbitkan `(a2, r2)` dan menghanguskan `r1` — rotasi yang sama dengan API kita, hanya lewat cookie.

## Kode sisi client

Buka `project/lib/api-cookie.ts` — `kirimRequest` versi cookie. Polanya mirip yang kita pakai: kirim access token di header; kalau jawabannya `401`, panggil `/api/auth/refresh` sekali, lalu ulangi requestnya:

```ts
let res = await fetch(`${API_URL}${alamat}`, { ...init, headers });

if (res.status === 401 && (await segarkan())) {
  res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    headers: { ...headers, Authorization: `Bearer ${accessToken}` },
  });
}
```

Dua detail tambahan di versi ini:

- `credentials: "include"` — memberi tahu fetch untuk membawa cookie. Tanpa ini, cookie `rt` tidak ikut terkirim.
- `janjiRefresh` — refresh token hanya boleh ditukar **satu kali** (ingat: sekali pakai, berotasi). Kalau tiga request kena `401` bersamaan, ketiganya menunggu satu panggilan refresh yang sama — bukan tiga panggilan yang saling menghanguskan.

## Syarat di CORS

Cookie lintas origin punya aturan tambahan — alasan kenapa versi body lebih sederhana untuk API latihan kita:

- Server harus menjawab `Access-Control-Allow-Credentials: true`.
- `Access-Control-Allow-Origin` **tidak boleh `*`** — harus menyebut origin persisnya.
- Client wajib `credentials: "include"` di request yang membawa cookie.

## Kapan pakai yang mana?

| Situasi | Pilihan |
| --- | --- |
| API untuk banyak client (web, mobile, CLI) | Bearer di body/header — seperti materi utama |
| Web first-party, keamanan maksimal | Access token pendek + refresh httpOnly berotasi |
| Latihan belajar fetch/auth | Cookie `document.cookie` + rotasi — seperti materi utama |

## Ringkasan

- ✅ `httpOnly` menjadikan refresh token tidak bisa disentuh JavaScript — benteng terhadap XSS.
- ✅ Rotasi tetap sama — bedanya refresh token berpindah dari body ke cookie yang di-set server.
- ✅ `credentials: "include"` + CORS ketat adalah harganya — itulah kenapa materi utama memakai versi sederhananya dulu.
- ✅ Satu refresh per gelombang `401` — refresh token sekali pakai tidak boleh ditukar dua kali bersamaan.

Selanjutnya quiz, lalu tugas pertemuan 12 seperti biasa — materi bonus ini tidak mengubah tugasnya.
