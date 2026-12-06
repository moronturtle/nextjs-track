export type Todo = {
  id: number;
  teks: string;
  selesai: boolean;
};

export type StatusTodo = "true" | "false";

export type DaftarTodos = {
  todos: Todo[];
  total: number;
  page: number;
  limit: number;
  totalHalaman: number;
};
