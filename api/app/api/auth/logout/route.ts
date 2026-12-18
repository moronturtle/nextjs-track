import { jsonDenganCors, preflight } from "@/lib/cors";
import { cabutRefresh } from "@/lib/refresh";

// Logout: cabut refresh token di server supaya tidak bisa dipakai lagi.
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
    typeof body.refreshToken === "string"
      ? body.refreshToken
      : "";

  if (refreshToken) {
    await cabutRefresh(refreshToken);
  }

  return jsonDenganCors(request, { ok: true });
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
