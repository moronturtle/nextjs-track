import { z } from "zod";

export const schemaPendaftaran = z.object({
  nama: z.string().min(3, "Nama minimal 3 karakter"),
  email: z.email("Format email belum benar"),
});
