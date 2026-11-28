"use client";

import type { FormEvent } from "react";

export default function FormTamu() {
  function kirim(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const nama = data.get("nama");
    const pesan = data.get("pesan");
    alert(`Halo ${nama}, pesanmu: ${pesan}`);
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-3">
      <input
        name="nama"
        defaultValue=""
        placeholder="Nama"
        className="w-full rounded-lg border px-4 py-2"
      />
      <textarea
        name="pesan"
        defaultValue=""
        placeholder="Pesan"
        className="w-full rounded-lg border px-4 py-2"
      />
      <button type="submit" className="rounded-lg border px-4 py-2">
        Kirim
      </button>
    </form>
  );
}
