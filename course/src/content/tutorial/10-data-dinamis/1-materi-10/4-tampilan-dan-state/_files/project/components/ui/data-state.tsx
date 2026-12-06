import styles from "@/styles/data-state.module.css";

export function LoadingState({ label = "Memuat data..." }: { label?: string }) {
  return (
    <div className={styles.state} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className={styles.state} role="status">
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
    </div>
  );
}

export function ErrorState({
  message,
  saatCobaLagi,
}: {
  message: string;
  saatCobaLagi: () => void;
}) {
  return (
    <div className={styles.error} role="alert">
      <div>
        <h2 className={styles.title}>Data belum bisa ditampilkan</h2>
        <p className={styles.description}>{message}</p>
      </div>
      <button className={styles.retry} type="button" onClick={saatCobaLagi}>
        Coba lagi
      </button>
    </div>
  );
}
