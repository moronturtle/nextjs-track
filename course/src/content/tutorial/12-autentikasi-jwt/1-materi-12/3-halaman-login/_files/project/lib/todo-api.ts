import { bacaTokenAkses, segarkan } from "@/lib/auth";
import type { Todo } from "@/types/todo";

// Alamat server latihan. Ganti dengan alamat yang diberikan mentor.
export const API_URL = "http://localhost:3001";

export type DaftarTodos = {
  todos: Todo[];
  total: number;
  page: number;
  limit: number;
  totalHalaman: number;
};

async function kirimRequest(
  alamat: string,
  init?: RequestInit,
  sudahCobaLagi = false,
): Promise<Response> {
  let token = bacaTokenAkses();
  // Cookie akses boleh sudah habis — selama refresh token masih ada, tukar
  // dulu supaya request jalan dengan token baru, bukan tanpa identitas.
  if (!token && (await segarkan())) {
    token = bacaTokenAkses();
  }
  const res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    headers: {
      ...init?.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  // Access token kedaluwarsa → tukar refresh token sekali, lalu ulangi
  // request yang sama dengan token baru — pengguna tidak merasa apa-apa.
  if (res.status === 401 && !sudahCobaLagi && (await segarkan())) {
    return kirimRequest(alamat, init, true);
  }
  if (res.status === 401) {
    throw new Error("Sesi berakhir. Silakan login kembali.");
  }
  if (!res.ok) {
    throw new Error(`Server menjawab ${res.status}`);
  }
  return res;
}

export async function bacaTodos(
  opsi: { q?: string; status?: string; page?: number; limit?: number } = {},
): Promise<DaftarTodos> {
  const params = new URLSearchParams();
  if (opsi.q) params.set("q", opsi.q);
  if (opsi.status && opsi.status !== "semua") params.set("status", opsi.status);
  if (opsi.page) params.set("page", String(opsi.page));
  if (opsi.limit) params.set("limit", String(opsi.limit));

  const res = await kirimRequest(`/api/todos?${params}`);
  return res.json();
}

export async function tambahTodo(teks: string): Promise<Todo> {
  const res = await kirimRequest("/api/todos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ teks }),
  });
  return res.json();
}

export async function ubahTodo(
  id: number,
  perubahan: { teks?: string; selesai?: boolean },
): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(perubahan),
  });
  return res.json();
}

export async function hapusTodo(id: number): Promise<void> {
  await kirimRequest(`/api/todos/${id}`, { method: "DELETE" });
}
