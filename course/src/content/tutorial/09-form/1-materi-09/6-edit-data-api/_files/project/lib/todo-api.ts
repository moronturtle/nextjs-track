import type { Todo } from "@/types/todo";

export const API_URL = "https://nextjs-track-api.vercel.app";

type JawabanDaftarTodo = {
  todos: Todo[];
};

async function kirimRequest(alamat: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${alamat}`, init);

  if (!res.ok) {
    const data: { error?: string } | null = await res.json().catch(() => null);
    throw new Error(data?.error ?? `Request gagal (${res.status}).`);
  }

  return res;
}

export async function bacaTodos(owner: string): Promise<Todo[]> {
  const res = await kirimRequest(`/api/todos?owner=${owner}`);
  const data: JawabanDaftarTodo = await res.json();
  return data.todos;
}

export async function editTodo(
  owner: string,
  id: number,
  todo: { teks: string; selesai: boolean },
): Promise<Todo> {
  const res = await kirimRequest(`/api/todos/${id}?owner=${owner}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(todo),
  });

  return res.json();
}
