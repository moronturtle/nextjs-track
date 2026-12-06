"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-state";
import { useTodos } from "@/contexts/todo-context";
import styles from "@/styles/todo.module.css";
import TodoCardList from "./todo-card-list";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";

const PILIHAN_LIMIT = [2, 5, 10, 20, 50];

export default function TodoApp() {
  const {
    todos,
    total,
    sedangMemuat,
    error,
    q,
    setQ,
    status,
    setStatus,
    limit,
    setLimit,
    adaHalamanBerikutnya,
    muatLagi,
    segarkan,
    tambahTodo,
    ubahSelesai,
    hapusTodo,
  } = useTodos();
  const [areaGulir, setAreaGulir] = useState<"halaman" | "daftar">("daftar");
  const [errorAksi, setErrorAksi] = useState<string | null>(null);
  const penandaGulir = useRef<HTMLDivElement>(null);

  async function jalankanAksi(aksi: () => Promise<void>) {
    setErrorAksi(null);
    try {
      await aksi();
    } catch {
      setErrorAksi("Perubahan gagal disimpan. Periksa koneksi, lalu coba lagi.");
    }
  }

  useEffect(() => {
    const target = penandaGulir.current;
    if (!target || !adaHalamanBerikutnya || sedangMemuat) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) muatLagi();
      },
      { rootMargin: "160px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [adaHalamanBerikutnya, muatLagi, sedangMemuat]);

  return (
    <section className={styles.card} aria-label="Daftar tugas">
      <TodoForm saatTambah={tambahTodo} />
      <div className={styles.toolbar}>
        <label className={styles.searchLabel}>
          <span className={styles.visuallyHidden}>Cari berdasarkan nama tugas</span>
          <input
            className={styles.input}
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Cari tugas..."
          />
        </label>
      </div>

      <TodoFilter pilihan={status} saatPilih={setStatus} />

      <div className={styles.listOptions}>
        <div className={styles.optionGroup} role="group" aria-label="Area gulir">
          <span className={styles.optionLabel}>Area gulir</span>
          <button
            className={`${styles.filter} ${areaGulir === "halaman" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={areaGulir === "halaman"}
            onClick={() => setAreaGulir("halaman")}
          >
            Halaman
          </button>
          <button
            className={`${styles.filter} ${areaGulir === "daftar" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={areaGulir === "daftar"}
            onClick={() => setAreaGulir("daftar")}
          >
            Daftar
          </button>
        </div>
        <div className={styles.optionGroup} role="group" aria-label="Jumlah tugas per halaman">
          <span className={styles.optionLabel}>Tugas per halaman</span>
          <select
            className={styles.select}
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
          >
            {PILIHAN_LIMIT.map((jumlah) => (
              <option key={jumlah} value={jumlah}>
                {jumlah}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className={styles.resultMeta} aria-live="polite">
        Menampilkan {todos.length} dari {total} tugas yang cocok
      </p>

      {errorAksi && (
        <p className={styles.actionError} role="alert">
          {errorAksi}
        </p>
      )}
      {error && <ErrorState message={error} saatCobaLagi={() => void segarkan()} />}
      {sedangMemuat && todos.length === 0 && !error && (
        <LoadingState label="Memuat daftar tugas..." />
      )}
      {!sedangMemuat && !error && todos.length === 0 && (
        <EmptyState
          title={q || status !== "semua" ? "Tidak ada tugas yang cocok" : "Belum ada tugas"}
          description={
            q || status !== "semua"
              ? "Ubah kata pencarian atau pilih filter status yang lain."
              : "Tambahkan tugas pertama menggunakan kolom di atas."
          }
        />
      )}

      {todos.length > 0 && !error && (
        <div className={areaGulir === "daftar" ? styles.scrollArea : undefined}>
          <TodoCardList
            todos={todos}
            saatDiubah={(id) => void jalankanAksi(() => ubahSelesai(id))}
            saatDihapus={(id) => void jalankanAksi(() => hapusTodo(id))}
          />
          <div className={styles.infiniteArea} ref={penandaGulir}>
            {sedangMemuat ? (
              <LoadingState label="Memuat tugas berikutnya..." />
            ) : adaHalamanBerikutnya ? (
              <button className={styles.secondaryButton} type="button" onClick={muatLagi}>
                Muat tugas berikutnya
              </button>
            ) : (
              <p className={styles.note}>Semua tugas yang cocok sudah ditampilkan.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
