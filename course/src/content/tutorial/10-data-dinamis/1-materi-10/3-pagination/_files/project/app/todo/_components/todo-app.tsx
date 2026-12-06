"use client";

import { useState } from "react";
import { useTodos } from "@/contexts/todo-context";
import styles from "@/styles/todo.module.css";
import TodoCardList from "./todo-card-list";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";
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
    tambahTodo,
    ubahSelesai,
    hapusTodo,
  } = useTodos();
  const [bentukDaftar, setBentukDaftar] = useState<"kartu" | "tabel">("kartu");

  return (
    <div className={styles.card}>
      <TodoForm saatTambah={tambahTodo} />
      <input
        className={styles.input}
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Cari tugas..."
        aria-label="Cari tugas"
      />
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
      {sedangMemuat ? (
        <p className={styles.note}>Memuat daftar tugas dari server...</p>
      ) : error ? (
        <p className={styles.note}>{error}</p>
      ) : (
        <>
          {bentukDaftar === "kartu" ? (
            <TodoCardList
              todos={todos}
              saatDiubah={(id) => void ubahSelesai(id)}
              saatDihapus={(id) => void hapusTodo(id)}
            />
          ) : (
            <TodoTable
              todos={todos}
              saatDiubah={(id) => void ubahSelesai(id)}
              saatDihapus={(id) => void hapusTodo(id)}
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
    </div>
  );
}
