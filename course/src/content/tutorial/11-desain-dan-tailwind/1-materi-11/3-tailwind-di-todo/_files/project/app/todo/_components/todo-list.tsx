import type { Todo } from "@/types/todo";
import TodoItem from "./todo-item";

export default function TodoList({
  todos,
  saatDicentang,
  saatDihapus,
}: {
  todos: Todo[];
  saatDicentang: (id: number) => void;
  saatDihapus: (id: number) => void;
}) {
  if (todos.length === 0) {
    return <p className="text-sm text-slate-500">Belum ada tugas.</p>;
  }

  return (
    <ul className="flex w-full flex-col gap-3">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          saatDicentang={saatDicentang}
          saatDihapus={saatDihapus}
        />
      ))}
    </ul>
  );
}
