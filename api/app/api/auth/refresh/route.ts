import { UMUR_AKSES_DETIK, buatTokenAkses } from "@/lib/auth";
import { jsonDenganCors, preflight } from "@/lib/cors";
import { pakaiRefresh, terbitkanRefresh } from "@/lib/refresh";

// Tukar refresh token dengan sepasang token baru.
// Refresh token bersifat sekali pakai — yang lama hangus begitu dipakai
// (rotasi), jadi pasangan bergerak terus: a1/r1 → a2/r2 → a3/r3.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonDenganCors(
      request,
      { error: "Body harus berupa JSON, misalnya {\"refreshToken\": \"...\"}" },
      { status: 400 },
    );
  }

  const refreshToken =
    typeof body === "object" &&
    body !== null &&
    "refreshToken" in body &&
    typeof body.refreshToken === "string"
      ? body.refreshToken
      : "";

  if (!refreshToken) {
    return jsonDenganCors(
      request,
      { error: "refreshToken wajib diisi" },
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
  return jsonDenganCors(request, {
    accessToken,
    refreshToken: refreshTokenBaru,
    nama,
    expiresIn: UMUR_AKSES_DETIK,
  });
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
