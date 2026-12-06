import styles from "@/styles/todo.module.css";

export default function TodoPagination({
  page,
  totalHalaman,
  total,
  saatPindah,
}: {
  page: number;
  totalHalaman: number;
  total: number;
  saatPindah: (page: number) => void;
}) {
  return (
    <nav className={styles.pagination} aria-label="Navigasi halaman daftar tugas">
      <button
        className={styles.secondaryButton}
        type="button"
        disabled={page <= 1}
        onClick={() => saatPindah(page - 1)}
      >
        Sebelumnya
      </button>
      <p className={styles.paginationInfo} aria-live="polite">
        Halaman {page} dari {totalHalaman} · {total} tugas cocok
      </p>
      <button
        className={styles.secondaryButton}
        type="button"
        disabled={page >= totalHalaman}
        onClick={() => saatPindah(page + 1)}
      >
        Berikutnya
      </button>
    </nav>
  );
}
