import TodoApp from "./_components/todo-app";

export default function TodoPage() {
  return (
    <main className="flex min-h-screen flex-col items-center gap-4 p-8">
      <h1 className="text-3xl font-bold text-slate-900">Mini Project Todo</h1>
      <p className="text-slate-600">
        Tampilannya mengikuti rancangan Figma; datanya tetap dibaca dari server.
      </p>
      <TodoApp />
    </main>
  );
}
