"use client";

import { useState } from "react";
import { useTodos } from "@/contexts/todo-context";
import TodoForm from "./todo-form";
import TodoList from "./todo-list";

export default function TodoApp() {
  const { todos, sedangMemuat, error, tambahTodo, toggleSelesai, deleteTodo } =
    useTodos();
  const [errorAksi, setErrorAksi] = useState<string | null>(null);

  async function jalankanAksi(aksi: () => Promise<void>) {
    setErrorAksi(null);
    try {
      await aksi();
    } catch {
      setErrorAksi("Perubahan gagal disimpan. Coba lagi.");
    }
  }

  const belumSelesai = todos.filter((todo) => !todo.selesai).length;

  return (
    <section
      aria-label="Daftar tugas"
      className="flex w-full max-w-[640px] flex-col gap-4 rounded-xl bg-slate-100 p-6"
    >
      <h2 className="text-lg font-semibold text-slate-900">Todo</h2>
      <TodoForm saatTambah={tambahTodo} />
      {sedangMemuat ? (
        <p className="text-sm text-slate-500">Memuat daftar tugas...</p>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : (
        <TodoList
          todos={todos}
          saatDicentang={(id) => void jalankanAksi(() => toggleSelesai(id))}
          saatDihapus={(id) => void jalankanAksi(() => deleteTodo(id))}
        />
      )}
      {errorAksi && <p className="text-sm text-rose-600">{errorAksi}</p>}
      <p className="text-sm text-slate-500">{belumSelesai} tugas belum selesai</p>
    </section>
  );
}
