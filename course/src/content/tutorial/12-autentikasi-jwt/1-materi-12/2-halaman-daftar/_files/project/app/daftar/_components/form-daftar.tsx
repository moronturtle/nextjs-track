"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { daftar } from "@/lib/auth";

export default function FormDaftar() {
  const [nama, setNama] = useState("");
  const [password, setPassword] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (nama.trim().length < 3 || password.length < 6 || sedangMengirim) return;

    setSedangMengirim(true);
    setError(null);
    try {
      await daftar(nama.trim(), password);
      window.location.assign("/todo");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal");
      setSedangMengirim(false);
    }
  }

  return (
    <form
      onSubmit={kirim}
      className="w-full max-w-xs rounded-lg bg-white p-6 shadow-sm"
    >
      <h1 className="mb-4 text-lg font-semibold text-slate-900">Daftar</h1>
      <input
        className="mb-3 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        value={nama}
        onChange={(event) => setNama(event.target.value)}
        placeholder="Nama (minimal 3 karakter)"
      />
      <input
        className="mb-3 w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password (minimal 6 karakter)"
      />
      {error && <p className="mb-3 text-sm text-rose-600">{error}</p>}
      <button
        type="submit"
        disabled={sedangMengirim}
        className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        {sedangMengirim ? "Memproses..." : "Daftar"}
      </button>
      <Link
        href="/login"
        className="mt-3 block w-full text-center text-sm text-indigo-600 hover:underline"
      >
        Sudah punya akun? Masuk
      </Link>
    </form>
  );
}
