"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as api from "@/lib/todo-api";
import type { Todo } from "@/types/todo";

const OWNER = "nami";

type TodoContextValue = {
  todos: Todo[];
  sedangMemuat: boolean;
  error: string | null;
  editTodo: (id: number, teks: string) => Promise<void>;
};

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let masihTerpasang = true;

    async function muatTodos() {
      try {
        const daftar = await api.bacaTodos(OWNER);
        if (masihTerpasang) setTodos(daftar);
      } catch (err) {
        if (masihTerpasang) {
          setError(err instanceof Error ? err.message : "Gagal mengambil Todo.");
        }
      } finally {
        if (masihTerpasang) setSedangMemuat(false);
      }
    }

    void muatTodos();
    return () => {
      masihTerpasang = false;
    };
  }, []);

  const editTodo = useCallback(
    async (id: number, teks: string) => {
      const target = todos.find((todo) => todo.id === id);
      if (!target) return;

      const hasil = await api.editTodo(OWNER, id, {
        teks,
        selesai: target.selesai,
      });

      setTodos((daftarLama) =>
        daftarLama.map((todo) => (todo.id === id ? hasil : todo)),
      );
    },
    [todos],
  );

  const value = useMemo(
    () => ({ todos, sedangMemuat, error, editTodo }),
    [todos, sedangMemuat, error, editTodo],
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodoContext);
  if (context === null) {
    throw new Error("useTodos harus dipakai di dalam TodoProvider.");
  }
  return context;
}
