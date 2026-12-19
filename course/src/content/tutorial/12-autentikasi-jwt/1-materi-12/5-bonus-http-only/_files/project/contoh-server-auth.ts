// CONTOH sisi server — ringkasan cara API latihan kita bekerja.
// Refresh token dikirim dua arah: di body JSON (mode JavaScript) DAN
// sebagai cookie httpOnly "rt" lewat header Set-Cookie (mode aman).

// === Menulis cookie httpOnly ===
// HttpOnly hanya bisa dibuat lewat header Set-Cookie di respons —
// JavaScript di client tidak bisa menuliskannya.
export function contohSetCookie(res: Response, refreshToken: string) {
  res.headers.append(
    "Set-Cookie",
    [
      `rt=${refreshToken}`,
      "HttpOnly", // tidak bisa dibaca JavaScript
      "Secure", // hanya HTTPS (localhost dianggap aman)
      "SameSite=None", // boleh lintas origin — API dan frontend beda domain
      "Path=/api/auth", // hanya terkirim ke endpoint auth
      `Max-Age=${7 * 24 * 60 * 60}`, // 7 hari
    ].join("; "),
  );
  return res;
}

// === POST /api/auth/refresh — menerima dua mode ===
// refreshToken di body (mode JS), ATAU cookie rt (mode httpOnly).
export async function POST_refresh(request: Request) {
  // 1. Coba body dulu — mode JavaScript.
  let refreshToken = "";
  try {
    const body = await request.json();
    refreshToken = typeof body?.refreshToken === "string" ? body.refreshToken : "";
  } catch {
    // Body kosong — lanjut coba cookie.
  }

  // 2. Kalau body kosong, baca cookie rt — mode httpOnly.
  if (!refreshToken) {
    const cookieHeader = request.headers.get("cookie") ?? "";
    const pasangan = cookieHeader
      .split("; ")
      .find((item) => item.startsWith("rt="));
    refreshToken = pasangan ? pasangan.slice(3) : "";
  }

  // 3. Rotasi: pakaiRefresh menghapus token lama — sekali pakai.
  const nama = await pakaiRefresh(refreshToken);
  if (!nama) {
    return Response.json(
      { error: "refresh token tidak valid atau sudah dipakai" },
      { status: 401 },
    );
  }

  const accessToken = await buatTokenAkses(nama);
  const refreshBaru = await terbitkanRefresh(nama);

  // 4. Balas dua arah: body untuk mode JS, Set-Cookie untuk mode httpOnly.
  const res = Response.json({
    accessToken,
    refreshToken: refreshBaru,
    nama,
    expiresIn: 900,
  });
  return contohSetCookie(res, refreshBaru);
}

// === POST /api/auth/logout ===
export async function POST_logout(request: Request) {
  const rt = bacaCookieRefresh(request);
  if (rt) await hapusRefresh(rt);

  const res = Response.json({ ok: true });
  // Max-Age=0 menghapus cookie di browser.
  res.headers.append(
    "Set-Cookie",
    "rt=; HttpOnly; Secure; SameSite=None; Path=/api/auth; Max-Age=0",
  );
  return res;
}

// --- Fungsi bantu (versi aslinya ada di lib/auth.ts dan lib/refresh.ts) ---
declare function buatTokenAkses(nama: string): Promise<string>;
declare function terbitkanRefresh(nama: string): Promise<string>;
declare function pakaiRefresh(token: string): Promise<string | null>;
declare function hapusRefresh(token: string): Promise<void>;
declare function bacaCookieRefresh(request: Request): string | null;
