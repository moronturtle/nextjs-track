import type { Todo } from "@/types/todo";
import styles from "@/styles/todo.module.css";

export default function TodoCardList({
  todos,
  saatDiubah,
  saatDihapus,
}: {
  todos: Todo[];
  saatDiubah: (id: number) => void;
  saatDihapus: (id: number) => void;
}) {
  return (
    <ul className={styles.cardGrid} aria-label="Daftar tugas dalam bentuk kartu">
      {todos.map((todo) => (
        <li className={styles.todoCard} key={todo.id}>
          <div className={styles.todoCardHeader}>
            <span className={todo.selesai ? styles.completedBadge : styles.pendingBadge}>
              {todo.selesai ? "Selesai" : "Belum selesai"}
            </span>
            <span className={styles.todoId}>#{todo.id}</span>
          </div>
          <h2 className={`${styles.todoCardTitle} ${todo.selesai ? styles.done : ""}`}>
            {todo.teks}
          </h2>
          <div className={styles.todoCardFooter}>
            <label className={styles.checkLabel}>
              <input type="checkbox" checked={todo.selesai} onChange={() => saatDiubah(todo.id)} />
              {todo.selesai ? "Tandai belum selesai" : "Tandai selesai"}
            </label>
            <button
              type="button"
              className={styles.remove}
              onClick={() => saatDihapus(todo.id)}
              aria-label={`Hapus tugas: ${todo.teks}`}
            >
              Hapus
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
