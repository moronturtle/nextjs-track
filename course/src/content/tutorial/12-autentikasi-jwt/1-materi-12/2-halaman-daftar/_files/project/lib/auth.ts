import { API_URL } from "./todo-api";

// Sepasang token disimpan sebagai cookie — tetap ada setelah refresh,
// dan selangkah menuju versi aman (cookie httpOnly dari server) nanti.
// Cookie di sini ditulis JavaScript, jadi nilainya masih bisa dibaca
// script lain di halaman — sama rentannya dengan localStorage. Bedanya:
// format cookie adalah standar, sehingga mudah diganti versi server.
const KUKI_AKSES = "token_akses";
const KUKI_REFRESH = "token_refresh";
const KUKI_NAMA = "nama_akun";

// Umur cookie refresh mengikuti umur refresh token di server (7 hari).
const UMUR_REFRESH_DETIK = 7 * 24 * 60 * 60;

function tulisKuki(nama: string, nilai: string, umurDetik: number) {
  document.cookie = `${nama}=${encodeURIComponent(nilai)}; path=/; max-age=${umurDetik}; SameSite=Lax`;
}

function bacaKuki(nama: string): string | null {
  if (typeof document === "undefined") return null;
  const pasangan = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${nama}=`));
  return pasangan ? decodeURIComponent(pasangan.slice(nama.length + 1)) : null;
}

function hapusKuki(nama: string) {
  tulisKuki(nama, "", 0);
}

export function bacaTokenAkses(): string | null {
  return bacaKuki(KUKI_AKSES);
}

export function bacaTokenRefresh(): string | null {
  return bacaKuki(KUKI_REFRESH);
}

export function bacaNama(): string | null {
  return bacaKuki(KUKI_NAMA);
}

type Sesi = {
  accessToken: string;
  refreshToken: string;
  nama: string;
  expiresIn: number;
  refreshExpiresIn?: number;
};

function simpanSesi(data: Sesi) {
  // Umur cookie mengikuti umur token dari server — cookie ikut
  // kedaluwarsa bersama tokennya, tidak menempel lebih lama.
  tulisKuki(KUKI_AKSES, data.accessToken, data.expiresIn);
  const umurRefresh = data.refreshExpiresIn ?? UMUR_REFRESH_DETIK;
  tulisKuki(KUKI_REFRESH, data.refreshToken, umurRefresh);
  tulisKuki(KUKI_NAMA, data.nama, umurRefresh);
}

function bersihkanSesi() {
  hapusKuki(KUKI_AKSES);
  hapusKuki(KUKI_REFRESH);
  hapusKuki(KUKI_NAMA);
}

async function mintaSesi(
  alamat: string,
  nama: string,
  password: string,
): Promise<void> {
  const res = await fetch(`${API_URL}${alamat}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nama, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "Gagal");
  }
  simpanSesi(data);
}

export function daftar(nama: string, password: string): Promise<void> {
  return mintaSesi("/api/auth/register", nama, password);
}

export function masuk(nama: string, password: string): Promise<void> {
  return mintaSesi("/api/auth/login", nama, password);
}

// Menukar refresh token dengan sepasang token baru. Dipanggil otomatis
// oleh kirimRequest saat server menjawab 401, atau manual saat dibutuhkan.
export async function segarkan(): Promise<boolean> {
  const refreshToken = bacaTokenRefresh();
  if (!refreshToken) return false;

  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    // Refresh token hangus/dihapus — sesi benar-benar selesai.
    bersihkanSesi();
    return false;
  }
  simpanSesi(await res.json());
  return true;
}

// Keluar: hapus cookie, lalu hapus refresh token di server supaya
// tidak bisa dipakai lagi — bahkan oleh yang sempat menyalinnya.
export async function keluar(): Promise<void> {
  const refreshToken = bacaTokenRefresh();
  bersihkanSesi();
  if (!refreshToken) return;
  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    // Server tidak terjangkau — cookie tetap sudah dihapus.
  }
}
