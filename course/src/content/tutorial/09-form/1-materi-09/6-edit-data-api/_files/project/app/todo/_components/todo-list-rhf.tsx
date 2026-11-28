"use client";

import type { Todo } from "@/types/todo";
import TodoItemRhf from "./todo-item-rhf";

export default function TodoListRhf({
  todos,
  saatEdit,
}: {
  todos: Todo[];
  saatEdit: (id: number, teks: string) => Promise<void>;
}) {
  return (
    <ul>
      {todos.map((todo) => (
        <TodoItemRhf key={todo.id} todo={todo} saatEdit={saatEdit} />
      ))}
    </ul>
  );
}
