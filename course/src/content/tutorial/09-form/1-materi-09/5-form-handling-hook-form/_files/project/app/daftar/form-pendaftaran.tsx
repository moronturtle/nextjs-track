"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { schemaPendaftaran } from "@/lib/schema-pendaftaran";

type DataPendaftaran = z.infer<typeof schemaPendaftaran>;

export default function FormPendaftaran() {
  const [pesan, setPesan] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DataPendaftaran>({
    resolver: zodResolver(schemaPendaftaran),
    defaultValues: { nama: "", email: "" },
  });

  async function kirim(data: DataPendaftaran) {
    try {
      await new Promise<void>((selesai) => setTimeout(selesai, 500));
      console.log("Data yang lolos pemeriksaan:", data);
      setPesan(`Data ${data.nama} siap dikirim.`);
      reset();
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error instanceof Error ? error.message : "Data gagal dikirim.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(kirim)} noValidate className="flex flex-col gap-3">
      <div>
        <label htmlFor="nama">Nama</label>
        <input
          id="nama"
          {...register("nama")}
          className="w-full rounded-lg border px-4 py-2"
          aria-invalid={Boolean(errors.nama)}
          aria-describedby={errors.nama ? "nama-error" : undefined}
        />
        {errors.nama && (
          <p id="nama-error" className="text-sm text-rose-700" role="alert">
            {errors.nama.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          {...register("email")}
          className="w-full rounded-lg border px-4 py-2"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p id="email-error" className="text-sm text-rose-700" role="alert">
            {errors.email.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg border px-4 py-2 disabled:opacity-50"
      >
        {isSubmitting ? "Mengirim..." : "Daftar"}
      </button>

      {errors.root?.server && (
        <p className="text-sm text-rose-700" role="alert">
          {errors.root.server.message}
        </p>
      )}

      {pesan && <p role="status">{pesan}</p>}
    </form>
  );
}
