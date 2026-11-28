import { z } from "zod";

export const schemaPendaftaran = z.object({
  nama: z.string().trim().min(3, "Nama minimal 3 karakter"),
  email: z.email("Masukkan alamat email yang benar"),
});
