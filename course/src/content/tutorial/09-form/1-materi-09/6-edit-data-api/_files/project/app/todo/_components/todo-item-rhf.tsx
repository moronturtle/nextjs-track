"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { Todo } from "@/types/todo";
import { schemaTodo } from "@/lib/schema-todo";

type DataEditTodo = z.infer<typeof schemaTodo>;

export default function TodoItemRhf({
  todo,
  saatEdit,
}: {
  todo: Todo;
  saatEdit: (id: number, teks: string) => Promise<void>;
}) {
  const [sedangEdit, setSedangEdit] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DataEditTodo>({
    resolver: zodResolver(schemaTodo),
    defaultValues: { teks: todo.teks },
  });

  async function simpan(data: DataEditTodo) {
    try {
      await saatEdit(todo.id, data.teks);
      setSedangEdit(false);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message: error instanceof Error ? error.message : "Todo gagal disimpan.",
      });
    }
  }

  function mulaiEdit() {
    reset({ teks: todo.teks });
    setSedangEdit(true);
  }

  return (
    <li className="flex flex-wrap items-center gap-3 border-b py-3">
      {sedangEdit ? (
        <form
          className="flex min-w-0 flex-1 flex-wrap gap-2"
          onSubmit={handleSubmit(simpan)}
          noValidate
        >
          <input
            {...register("teks")}
            aria-label={`Edit ${todo.teks}`}
            aria-invalid={Boolean(errors.teks)}
            className="min-w-0 flex-1 rounded-lg border px-3 py-2"
            disabled={isSubmitting}
          />
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </button>
          <button
            type="button"
            onClick={() => {
              reset({ teks: todo.teks });
              setSedangEdit(false);
            }}
            disabled={isSubmitting}
          >
            Batal
          </button>
          {errors.teks && <p role="alert">{errors.teks.message}</p>}
          {errors.root?.server && <p role="alert">{errors.root.server.message}</p>}
        </form>
      ) : (
        <>
          <span className="min-w-0 flex-1">{todo.teks}</span>
          <button type="button" onClick={mulaiEdit}>
            Edit
          </button>
        </>
      )}
    </li>
  );
}
