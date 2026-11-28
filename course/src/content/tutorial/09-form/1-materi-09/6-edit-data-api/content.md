---
type: lesson
title: "Isi form edit dari data API"
template: baca
previews: false
terminal: false
focus: /project/app/todo/_components/todo-app.tsx
---

# Isi form edit dari data API

Di lesson sebelumnya, kita membuat form dengan React Hook Form dan memeriksa isinya dengan Zod. Sekarang kita pakai cara itu untuk mengedit Todo yang sudah tersimpan di API.

Alurnya terdiri dari dua request:

1. **GET** mengambil daftar Todo untuk `owner=nami`.
2. **PUT** mengirim perubahan Todo yang dipilih.

Alamat dasar API adalah `https://nextjs-track-api.vercel.app`.

## 1. Ambil daftar Todo dengan GET

Request GET yang dipakai adalah:

```text
https://nextjs-track-api.vercel.app/api/todos?owner=nami
```

Bagian `?owner=nami` memilih daftar milik `nami`. Kalau bagian owner tidak cocok dengan nilai yang dipakai saat menyimpan data, API akan mengambil daftar owner yang berbeda.

Di `project/lib/todo-api.ts` — file yang mengirim request ke API — fungsi GET dapat ditulis seperti ini:

```ts
import type { Todo } from "@/types/todo";

export const API_URL = "https://nextjs-track-api.vercel.app";

export async function bacaTodos(owner: string): Promise<Todo[]> {
  const res = await fetch(`${API_URL}/api/todos?owner=${owner}`);
  if (!res.ok) throw new Error("Gagal mengambil daftar Todo.");

  const data: { todos: Todo[] } = await res.json();
  return data.todos;
}
```

API mengembalikan objek yang memiliki properti `todos`. Properti tersebut berisi daftar Todo, misalnya:

```json
{
  "todos": [
    { "id": 123, "teks": "Belajar Next.js", "selesai": false }
  ]
}
```

Angka `123` dan teks di contoh hanya contoh data. Nilai dari API-mu bisa berbeda.

`project/contexts/todo-context.tsx` — file yang menyimpan daftar Todo dan fungsi edit — memanggil fungsi GET dengan owner yang sama:

```tsx
const OWNER = "nami";

useEffect(() => {
  async function muatTodos() {
    const daftar = await api.bacaTodos(OWNER);
    setTodos(daftar);
  }

  void muatTodos();
}, []);
```

Daftar itu tidak langsung muncul di `TodoListRhf`. Ada komponen induk yang mengambilnya dari Context dan mengirimkannya lewat props.

Pertama, `project/app/todo/layout.tsx` — layout yang membungkus route Todo — memasang `TodoProvider`:

```tsx
return <TodoProvider>{children}</TodoProvider>;
```

Lalu `project/app/todo/page.tsx` — halaman route Todo — menampilkan `TodoApp`:

```tsx
import TodoApp from "./_components/todo-app";

export default function TodoPage() {
  return <TodoApp />;
}
```

Di `project/app/todo/_components/todo-app.tsx`, komponen `TodoApp` mengambil `todos` dan fungsi edit dari Context dengan `useTodos()`, lalu meneruskannya ke `TodoListRhf`:

```tsx
const { todos, sedangMemuat, error, editTodo } = useTodos();

if (sedangMemuat) return <p>Memuat daftar Todo...</p>;
if (error) return <p role="alert">{error}</p>;

return <TodoListRhf todos={todos} saatEdit={editTodo} />;
```

`useTodos()` tidak mengirim request GET. Hook itu membaca nilai yang sudah disediakan `TodoProvider`. Nilai `todos` berasal dari `setTodos(daftar)` setelah request GET selesai.

Sekarang data sudah jelas mengalir: `layout.tsx` memasang `TodoProvider`; `TodoProvider` mengambil data GET dan menyimpannya; `TodoApp` membaca `todos`; `TodoApp` mengirim `todos` ke `TodoListRhf` lewat prop.

Buka `project/app/todo/_components/todo-list-rhf.tsx` — file yang menerima prop `todos`, lalu meneruskan satu Todo ke setiap komponen edit:

```tsx
export default function TodoListRhf({ todos, saatEdit }) {
  return (
    <ul>
      {todos.map((todo) => (
        <TodoItemRhf key={todo.id} todo={todo} saatEdit={saatEdit} />
      ))}
    </ul>
  );
}
```

`TodoListRhf` menerima seluruh daftar lewat prop `todos`. Di dalam `map`, setiap Todo dikirim satu per satu ke `TodoItemRhf` lewat prop `todo`. Tombol Edit dan `reset` ada di komponen item tersebut.

## 2. Masukkan Todo yang dipilih ke form

Buka `project/app/todo/_components/todo-item-rhf.tsx` — komponen yang menampilkan satu Todo dan menyediakan tombol Edit. `todo` adalah objek yang sebelumnya diterima dari GET API.

Saat pengguna menekan Edit, panggil `reset`:

```tsx
function mulaiEdit() {
  reset({ teks: todo.teks });
  setSedangEdit(true);
}
```

`reset` memasukkan teks dari Todo yang dipilih ke form React Hook Form. Jadi, kolom edit menampilkan teks dari API, bukan kolom kosong.

`defaultValues` hanya dibaca saat React Hook Form dibuat. Jika data API baru datang setelah form dibuat, React Hook Form tidak mengganti nilainya secara otomatis. Panggil `reset` setelah data tersedia. Dalam contoh ini, daftar dimuat dulu, lalu `reset` dipanggil saat tombol Edit ditekan.

## 3. Kirim perubahan dengan PUT

Misalnya Todo yang dipilih memiliki `id` `123`. Alamat PUT-nya:

```text
https://nextjs-track-api.vercel.app/api/todos/123?owner=nami
```

Angka `123` berasal dari `todo.id`. Bagian `?owner=nami` tetap disertakan agar API mengubah Todo pada daftar owner yang sama.

`PUT` mengganti data Todo yang bisa diedit. Karena itu, body request harus mengirim `teks` dan `selesai`, termasuk status `selesai` yang tidak sedang diubah:

```json
{
  "teks": "Belajar Next.js lebih dalam",
  "selesai": false
}
```

Fungsi di `project/lib/todo-api.ts` mengirim request tersebut:

```ts
export async function editTodo(
  owner: string,
  id: number,
  todo: { teks: string; selesai: boolean },
): Promise<Todo> {
  const res = await fetch(`${API_URL}/api/todos/${id}?owner=${owner}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(todo),
  });

  if (!res.ok) throw new Error("Gagal menyimpan perubahan Todo.");
  return res.json();
}
```

Di `project/contexts/todo-context.tsx`, Context mencari Todo yang akan diedit supaya nilai `selesai` tetap ikut dikirim:

```tsx
async function saatEdit(id: number, teks: string) {
  const target = todos.find((todo) => todo.id === id);
  if (!target) return;

  const hasil = await api.editTodo(OWNER, id, {
    teks,
    selesai: target.selesai,
  });

  setTodos((daftarLama) =>
    daftarLama.map((todo) => (todo.id === id ? hasil : todo)),
  );
}
```

Fungsi submit pada `TodoItemRhf` meneruskan teks dari form ke Context:

```tsx
async function simpan(data: DataEditTodo) {
  await saatEdit(todo.id, data.teks);
  setSedangEdit(false);
}
```

Sebelum `simpan` berjalan, `handleSubmit` meminta Zod memeriksa teks. Jika API menerima PUT, Context mengganti Todo lama di daftar dengan `hasil` dari respons API. Jika request gagal, tampilkan pesan error dan biarkan form tetap terbuka.

## Ikuti urutan request

1. Browser meminta `GET https://nextjs-track-api.vercel.app/api/todos?owner=nami`.
2. `TodoProvider` mengambil properti `todos` dari jawaban dan menyimpannya di Context.
3. `TodoApp` membaca daftar dengan `useTodos()`, lalu mengirimnya ke `TodoListRhf` lewat prop `todos`.
4. `TodoListRhf` menjalankan `todos.map(...)` dan mengirim satu Todo ke `TodoItemRhf` lewat prop `todo`.
5. Tombol Edit memanggil `reset({ teks: todo.teks })`.
6. Saat Simpan ditekan, Zod memeriksa teks. Jika teks lolos, browser meminta `PUT https://nextjs-track-api.vercel.app/api/todos/{id}?owner=nami` dengan body `teks` dan `selesai`.
7. Context memperbarui daftar memakai Todo dari jawaban PUT.

:::warning{title="Server tetap memeriksa data"}
Zod memberi pesan cepat di browser. API tetap harus memeriksa data yang diterimanya. Jangan menganggap pemeriksaan di browser menggantikan pemeriksaan server.
:::

## Ringkasan

- ✅ GET `/api/todos?owner=nami` mengambil daftar Todo milik `nami`.
- ✅ `TodoApp` meneruskan `todos` dari Context ke `TodoListRhf`; list meneruskan setiap item ke form edit.
- ✅ `reset({ teks: todo.teks })` mengisi form dengan Todo yang dipilih.
- ✅ PUT `/api/todos/{id}?owner=nami` mengirim perubahan beserta `teks` dan `selesai`.
- ✅ Context memperbarui daftar dari jawaban API setelah PUT berhasil.
