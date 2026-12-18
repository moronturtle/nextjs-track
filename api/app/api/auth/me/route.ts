import { namaDariTokenAkses } from "@/lib/auth";
import { jsonDenganCors, preflight } from "@/lib/cors";

// Profil pemilik token — contoh endpoint terproteksi yang hanya
// bisa dibuka dengan Authorization: Bearer <accessToken>.
export async function GET(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const nama = token ? await namaDariTokenAkses(token) : null;

  if (!nama) {
    return jsonDenganCors(
      request,
      { error: "Token tidak valid atau kedaluwarsa" },
      { status: 401 },
    );
  }

  return jsonDenganCors(request, { nama });
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
