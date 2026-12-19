import { UMUR_AKSES_DETIK, buatTokenAkses } from "@/lib/auth";
import { jsonDenganCors, preflight } from "@/lib/cors";
import {
  UMUR_REFRESH_DETIK,
  bacaCookieRefresh,
  pakaiRefresh,
  setCookieRefresh,
  terbitkanRefresh,
} from "@/lib/refresh";

// Tukar refresh token dengan sepasang token baru. Dua mode didukung:
// refreshToken di body (mode JavaScript) ATAU cookie httpOnly "rt"
// (mode aman — browser mengirimnya otomatis).
// Refresh token bersifat sekali pakai — yang lama hangus begitu dipakai
// (rotasi), jadi pasangan bergerak terus: a1/r1 → a2/r2 → a3/r3.
export async function POST(request: Request) {
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // Body kosong/bukan JSON — boleh saja, coba cookie httpOnly.
  }

  const refreshToken =
    typeof body === "object" &&
    body !== null &&
    "refreshToken" in body &&
    typeof body.refreshToken === "string" &&
    body.refreshToken !== ""
      ? body.refreshToken
      : (bacaCookieRefresh(request) ?? "");

  if (!refreshToken) {
    return jsonDenganCors(
      request,
      { error: "refreshToken wajib diisi (body atau cookie rt)" },
      { status: 400 },
    );
  }

  const nama = await pakaiRefresh(refreshToken);
  if (!nama) {
    return jsonDenganCors(
      request,
      { error: "refresh token tidak valid atau sudah dipakai" },
      { status: 401 },
    );
  }

  const accessToken = await buatTokenAkses(nama);
  const refreshTokenBaru = await terbitkanRefresh(nama);
  const res = jsonDenganCors(request, {
    accessToken,
    refreshToken: refreshTokenBaru,
    nama,
    expiresIn: UMUR_AKSES_DETIK,
    refreshExpiresIn: UMUR_REFRESH_DETIK,
  });
  // Rotasi di cookie juga — pemakai mode httpOnly mendapat rt baru lewat
  // Set-Cookie tanpa menyentuh body.
  return setCookieRefresh(res, refreshTokenBaru);
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
