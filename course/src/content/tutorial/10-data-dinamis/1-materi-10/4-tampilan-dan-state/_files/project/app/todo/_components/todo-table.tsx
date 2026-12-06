import type { Todo } from "@/types/todo";
import styles from "@/styles/todo.module.css";

export default function TodoTable({
  todos,
  saatDiubah,
  saatDihapus,
}: {
  todos: Todo[];
  saatDiubah: (id: number) => void;
  saatDihapus: (id: number) => void;
}) {
  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className={styles.visuallyHidden}>Daftar tugas</caption>
        <thead>
          <tr>
            <th scope="col">Tugas</th>
            <th scope="col">Status</th>
            <th scope="col">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {todos.map((todo) => (
            <tr key={todo.id}>
              <th className={styles.taskCell} scope="row">
                <span className={styles.todoId}>#{todo.id}</span>
                <span className={todo.selesai ? styles.done : ""}>{todo.teks}</span>
              </th>
              <td>
                <label className={styles.checkLabel}>
                  <input
                    type="checkbox"
                    checked={todo.selesai}
                    onChange={() => saatDiubah(todo.id)}
                  />
                  {todo.selesai ? "Selesai" : "Belum selesai"}
                </label>
              </td>
              <td>
                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => saatDihapus(todo.id)}
                  aria-label={`Hapus tugas: ${todo.teks}`}
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
