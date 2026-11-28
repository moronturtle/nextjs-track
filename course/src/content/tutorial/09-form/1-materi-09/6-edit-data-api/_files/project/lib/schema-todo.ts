import { z } from "zod";

export const schemaTodo = z.object({
  teks: z.string().trim().min(3, "Todo minimal 3 karakter"),
});
