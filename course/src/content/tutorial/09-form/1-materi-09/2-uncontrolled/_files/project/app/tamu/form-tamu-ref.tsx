"use client";

import { useRef, type FormEvent } from "react";

export default function FormTamuRef() {
  const namaRef = useRef<HTMLInputElement>(null);

  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log("Nama:", namaRef.current?.value);
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <label htmlFor="nama-ref">Nama — contoh useRef</label>
      <input
        id="nama-ref"
        ref={namaRef}
        defaultValue=""
        placeholder="Nama"
        className="w-full rounded-lg border px-4 py-2"
      />
      <button type="submit" className="rounded-lg border px-4 py-2">
        Baca nama
      </button>
    </form>
  );
}
