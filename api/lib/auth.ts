import { SignJWT, jwtVerify } from "jose";

const RAHASIA = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "rahasia-dev-lokal-ganti-di-vercel",
);

// Umur access token dalam detik. Pendek di produksi (15 menit);
// diset lewat env supaya demo kadaluwarsa bisa dibuat lebih singkat.
export const UMUR_AKSES_DETIK = Number(process.env.JWT_AKSES_UMUR_DETIK ?? 900);

// Access token: JWT berumur pendek, dikirim di header Authorization.
export async function buatTokenAkses(nama: string): Promise<string> {
  return new SignJWT({ nama, tipe: "akses" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${UMUR_AKSES_DETIK}s`)
    .sign(RAHASIA);
}

// Membaca nama dari access token yang sah. Token kedaluwarsa atau
// ditandatangani pihak lain mengembalikan null.
export async function namaDariTokenAkses(
  token: string,
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, RAHASIA);
    if (payload.tipe !== "akses") return null;
    return typeof payload.nama === "string" ? payload.nama : null;
  } catch {
    return null;
  }
}

async function bacaToken(request: Request): Promise<string | null> {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return namaDariTokenAkses(header.slice(7));
}

// Owner diambil dari token JWT kalau ada; kalau tidak, dari ?owner=.
// Tanpa keduanya, pakai "demo" supaya contoh sederhana tetap jalan.
export async function ownerDari(request: Request): Promise<string> {
  const dariToken = await bacaToken(request);
  if (dariToken) return dariToken;

  const owner = new URL(request.url).searchParams.get("owner");
  return owner?.trim() || "demo";
}
