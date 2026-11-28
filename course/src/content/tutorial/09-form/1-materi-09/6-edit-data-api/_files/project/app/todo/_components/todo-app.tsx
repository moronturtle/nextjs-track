"use client";

import { useTodos } from "@/contexts/todo-context";
import TodoListRhf from "./todo-list-rhf";

export default function TodoApp() {
  const { todos, sedangMemuat, error, editTodo } = useTodos();

  if (sedangMemuat) return <p>Memuat daftar Todo...</p>;
  if (error) return <p role="alert">{error}</p>;

  return <TodoListRhf todos={todos} saatEdit={editTodo} />;
}
