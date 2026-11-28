"use client";

import { useState, type FormEvent } from "react";
import { schemaPendaftaran } from "@/lib/schema-pendaftaran";

export default function FormPendaftaran() {
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{
    nama?: string[];
    email?: string[];
  }>({});
  const [terkirim, setTerkirim] = useState(false);

  async function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const hasil = schemaPendaftaran.safeParse({ nama, email });
    if (!hasil.success) {
      setErrors(hasil.error.flatten().fieldErrors);
      return;
    }

    setErrors({});

    // Di sini data dikirim ke server — contoh ini cukup menandai terkirim.
    setTerkirim(true);
  }

  if (terkirim) {
    return <p>Terima kasih, {nama}! Pendaftaranmu diterima.</p>;
  }

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-3">
      <div>
        <label htmlFor="nama">Nama</label>
        <input
          id="nama"
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          className="w-full rounded-lg border px-4 py-2"
        />
        {errors.nama && <p className="text-sm text-rose-700">{errors.nama[0]}</p>}
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border px-4 py-2"
        />
        {errors.email && (
          <p className="text-sm text-rose-700">{errors.email[0]}</p>
        )}
      </div>
      <button type="submit" className="rounded-lg border px-4 py-2">
        Daftar
      </button>
    </form>
  );
}
