"use client";

import type { FilterTodo } from "@/types/todo";
import styles from "@/styles/todo.module.css";

const PILIHAN: { nilai: FilterTodo; label: string }[] = [
  { nilai: "semua", label: "Semua" },
  { nilai: "belum", label: "Belum selesai" },
  { nilai: "selesai", label: "Selesai" },
];

export default function TodoFilter({
  pilihan,
  saatPilih,
}: {
  pilihan: FilterTodo;
  saatPilih: (pilihan: FilterTodo) => void;
}) {
  return (
    <div className={styles.filters} role="group" aria-label="Filter status tugas">
      {PILIHAN.map((item) => (
        <button
          key={item.nilai}
          type="button"
          className={`${styles.filter} ${pilihan === item.nilai ? styles.filterActive : ""}`}
          aria-pressed={pilihan === item.nilai}
          onClick={() => saatPilih(item.nilai)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
