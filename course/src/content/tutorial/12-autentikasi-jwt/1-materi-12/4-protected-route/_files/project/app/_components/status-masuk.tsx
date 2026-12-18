"use client";

import { useEffect, useState } from "react";
import { bacaNama } from "@/lib/auth";

// Komponen kecil untuk halaman publik: menampilkan siapa yang sedang
// masuk — membaca nama dari cookie, sama seperti GerbangLogin.
export default function StatusMasuk() {
  const [nama, setNama] = useState<string | null>(null);

  useEffect(() => {
    setNama(bacaNama());
  }, []);

  return (
    <p className="text-sm text-slate-600">
      {nama ? `Masuk sebagai ${nama}.` : "Kamu belum masuk."}
    </p>
  );
}
