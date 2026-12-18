"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { bacaTokenAkses, bacaTokenRefresh } from "@/lib/auth";

// Gerbang untuk route terproteksi: membungkus bagian halaman yang hanya
// boleh dilihat setelah login. Bungkus sekali di layout, seluruh
// route di bawahnya ikut terlindungi.
export default function GerbangLogin({ children }: { children: ReactNode }) {
  const [bolehMasuk, setBolehMasuk] = useState<boolean | null>(null);

  useEffect(() => {
    // Access token boleh kedaluwarsa — selama refresh token masih ada,
    // kirimRequest akan menukarnya otomatis, jadi keduanya dihitung.
    setBolehMasuk(bacaTokenAkses() !== null || bacaTokenRefresh() !== null);
  }, []);

  // Cookie baru bisa dibaca setelah komponen jalan di browser —
  // tampilkan kosong sebentar supaya konten tidak berkedip.
  if (bolehMasuk === null) return null;

  if (!bolehMasuk) {
    return (
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          Halaman ini khusus yang sudah login. Masuk dulu untuk melihat daftar
          tugasmu.
        </p>
        <Link
          href="/login"
          className="mt-2 inline-block text-sm font-medium text-indigo-600"
        >
          Ke halaman login
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
