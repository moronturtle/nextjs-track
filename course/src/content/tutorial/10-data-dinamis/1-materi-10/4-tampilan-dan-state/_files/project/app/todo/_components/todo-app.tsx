"use client";

import { useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-state";
import { useTodos } from "@/contexts/todo-context";
import styles from "@/styles/todo.module.css";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";
import TodoCardList from "./todo-card-list";
import TodoPagination from "./todo-pagination";
import TodoTable from "./todo-table";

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
    page,
    totalHalaman,
    setPage,
    limit,
    setLimit,
    segarkan,
    tambahTodo,
    ubahSelesai,
    hapusTodo,
  } = useTodos();
  const [bentukDaftar, setBentukDaftar] = useState<"kartu" | "tabel">("kartu");
  const [errorAksi, setErrorAksi] = useState<string | null>(null);

  async function jalankanAksi(aksi: () => Promise<void>) {
    setErrorAksi(null);
    try {
      await aksi();
    } catch {
      setErrorAksi("Perubahan gagal disimpan. Periksa koneksi, lalu coba lagi.");
    }
  }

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
        <div className={styles.optionGroup} role="group" aria-label="Bentuk daftar">
          <span className={styles.optionLabel}>Tampilan</span>
          <button
            className={`${styles.filter} ${bentukDaftar === "kartu" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={bentukDaftar === "kartu"}
            onClick={() => setBentukDaftar("kartu")}
          >
            Kartu
          </button>
          <button
            className={`${styles.filter} ${bentukDaftar === "tabel" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={bentukDaftar === "tabel"}
            onClick={() => setBentukDaftar("tabel")}
          >
            Tabel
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

      {sedangMemuat ? (
        <LoadingState label="Memuat daftar tugas..." />
      ) : error ? (
        <ErrorState message={error} saatCobaLagi={() => void segarkan()} />
      ) : todos.length === 0 ? (
        <EmptyState
          title={q || status !== "semua" ? "Tidak ada tugas yang cocok" : "Belum ada tugas"}
          description={
            q || status !== "semua"
              ? "Ubah kata pencarian atau pilih filter status yang lain."
              : "Tambahkan tugas pertama menggunakan kolom di atas."
          }
        />
      ) : (
        <>
          {bentukDaftar === "kartu" ? (
            <TodoCardList
              todos={todos}
              saatDiubah={(id) => void jalankanAksi(() => ubahSelesai(id))}
              saatDihapus={(id) => void jalankanAksi(() => hapusTodo(id))}
            />
          ) : (
            <TodoTable
              todos={todos}
              saatDiubah={(id) => void jalankanAksi(() => ubahSelesai(id))}
              saatDihapus={(id) => void jalankanAksi(() => hapusTodo(id))}
            />
          )}
          <TodoPagination
            page={page}
            totalHalaman={totalHalaman}
            total={total}
            saatPindah={setPage}
          />
        </>
      )}
    </section>
  );
}
