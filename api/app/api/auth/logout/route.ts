import { jsonDenganCors, preflight } from "@/lib/cors";
import { bacaKukiRefresh, hapusRefresh, hapusKukiRefresh } from "@/lib/refresh";

// Logout: hapus refresh token di server supaya tidak bisa dipakai lagi.
// Token boleh datang dari body (mode JavaScript) atau cookie rt (mode
// httpOnly) — keduanya dihapus, dan cookienya dihapus dari browser.
// Client tetap wajib menghapus token yang disimpannya.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const refreshToken =
    typeof body === "object" &&
    body !== null &&
    "refreshToken" in body &&
    typeof body.refreshToken === "string" &&
    body.refreshToken !== ""
      ? body.refreshToken
      : (bacaKukiRefresh(request) ?? "");

  if (refreshToken) {
    await hapusRefresh(refreshToken);
  }

  const res = jsonDenganCors(request, { ok: true });
  return hapusKukiRefresh(res);
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
