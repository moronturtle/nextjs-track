"use client";

import { useEffect, useState } from "react";
import { siapaSaya } from "@/lib/auth";

// Memanggil GET /api/auth/me — endpoint yang menolak request tanpa Bearer.
// Berbeda dengan /api/todos yang masih menerima ?owner= sebagai cadangan,
// di sini token benar-benar wajib.
export default function ProfilAkun() {
  const [nama, setNama] = useState<string | null>(null);

  useEffect(() => {
    siapaSaya().then((profil) => setNama(profil?.nama ?? null));
  }, []);

  return (
    <div className="rounded-lg bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">
        Jawaban <code>GET /api/auth/me</code>:
      </p>
      <p className="mt-1 text-lg font-semibold text-slate-900">
        {nama === null ? "Memuat..." : `nama: "${nama}"`}
      </p>
      <p className="mt-2 text-sm text-slate-600">
        Server memeriksa Bearer-mu dan membalas identitas dari dalam token —
        bukan dari parameter, bukan dari tebakan.
      </p>
    </div>
  );
}
