import { randomBytes } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { Redis } from "@upstash/redis";

// Refresh token BUKAN JWT — hanya string acak yang dicatat server.
// Setiap dipakai, token lama dihapus dan yang baru diterbitkan (rotasi):
// token bekas yang dipakai ulang langsung ketahuan dan ditolak.

export const UMUR_REFRESH_DETIK = Number(
  process.env.JWT_REFRESH_UMUR_DETIK ?? 7 * 24 * 60 * 60, // 7 hari
);

const redis = process.env.UPSTASH_REDIS_REST_URL
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN ?? "",
    })
  : null;

const FILE_REFRESH = path.join(process.cwd(), ".data", "refresh.json");

type CatatanRefresh = { nama: string; kedaluwarsa: number };

async function bacaFile(): Promise<Record<string, CatatanRefresh>> {
  try {
    const isi = await readFile(FILE_REFRESH, "utf8");
    return JSON.parse(isi) as Record<string, CatatanRefresh>;
  } catch {
    return {};
  }
}

async function tulisFile(data: Record<string, CatatanRefresh>) {
  await mkdir(path.dirname(FILE_REFRESH), { recursive: true });
  await writeFile(FILE_REFRESH, JSON.stringify(data, null, 2));
}

const kunci = (token: string) => `refresh:${token}`;

// Membuat refresh token baru untuk user dan mencatatnya di server.
export async function terbitkanRefresh(nama: string): Promise<string> {
  const token = randomBytes(48).toString("base64url");
  if (redis) {
    await redis.set(kunci(token), nama, { ex: UMUR_REFRESH_DETIK });
    return token;
  }
  const data = await bacaFile();
  data[kunci(token)] = {
    nama,
    kedaluwarsa: Date.now() + UMUR_REFRESH_DETIK * 1000,
  };
  await tulisFile(data);
  return token;
}

// Memakai refresh token: mengembalikan nama pemiliknya sekaligus
// MENGHAPUS tokennya — setiap token hanya sah dipakai satu kali.
export async function pakaiRefresh(token: string): Promise<string | null> {
  if (redis) {
    const nama = await redis.get<string>(kunci(token));
    await redis.del(kunci(token));
    return nama;
  }
  const data = await bacaFile();
  const catatan = data[kunci(token)];
  delete data[kunci(token)];
  await tulisFile(data);
  if (!catatan || catatan.kedaluwarsa < Date.now()) return null;
  return catatan.nama;
}

// Menghapus refresh token tanpa memakainya — dipakai saat logout.
export async function hapusRefresh(token: string): Promise<void> {
  if (redis) {
    await redis.del(kunci(token));
    return;
  }
  const data = await bacaFile();
  delete data[kunci(token)];
  await tulisFile(data);
}

// === Mode httpOnly ===
// Refresh token yang sama juga dikirim sebagai cookie httpOnly — JavaScript
// tidak bisa membacanya; browser mengirimnya otomatis. SameSite=None+Secure
// dipakai karena API dan frontend latihan berada di origin berbeda.
const NAMA_COOKIE = "rt";

const ATRIBUT_COOKIE = `HttpOnly; Secure; SameSite=None; Path=/api/auth`;

export function setCookieRefresh(res: Response, token: string): Response {
  res.headers.append(
    "Set-Cookie",
    `${NAMA_COOKIE}=${token}; ${ATRIBUT_COOKIE}; Max-Age=${UMUR_REFRESH_DETIK}`,
  );
  return res;
}

export function hapusCookieRefresh(res: Response): Response {
  res.headers.append("Set-Cookie", `${NAMA_COOKIE}=; ${ATRIBUT_COOKIE}; Max-Age=0`);
  return res;
}

export function bacaCookieRefresh(request: Request): string | null {
  const header = request.headers.get("cookie") ?? "";
  const pasangan = header
    .split("; ")
    .find((item) => item.startsWith(`${NAMA_COOKIE}=`));
  return pasangan ? pasangan.slice(NAMA_COOKIE.length + 1) : null;
}
