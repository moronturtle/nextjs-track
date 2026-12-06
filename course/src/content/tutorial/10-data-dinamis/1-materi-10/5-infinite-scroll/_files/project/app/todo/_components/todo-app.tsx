"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/data-state";
import { useTodos } from "@/contexts/todo-context";
import styles from "@/styles/todo.module.css";
import TodoFilter from "./todo-filter";
import TodoForm from "./todo-form";
import TodoCardList from "./todo-card-list";
import TodoPagination from "./todo-pagination";
import TodoTable from "./todo-table";

export default function TodoApp() {
  const {
    todos,
    total,
    totalHalaman,
    sedangMemuat,
    error,
    q,
    setQ,
    status,
    setStatus,
    page,
    setPage,
    adaHalamanBerikutnya,
    muatLagi,
    segarkan,
    tambahTodo,
    ubahSelesai,
    hapusTodo,
  } = useTodos();
  const [bentukDaftar, setBentukDaftar] = useState<"kartu" | "tabel">("kartu");
  const [caraMemuat, setCaraMemuat] = useState<"halaman" | "gulir">("halaman");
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
    if (!target || caraMemuat !== "gulir" || !adaHalamanBerikutnya || sedangMemuat) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) muatLagi();
      },
      { rootMargin: "160px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [adaHalamanBerikutnya, caraMemuat, muatLagi, sedangMemuat]);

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
        <button className={styles.secondaryButton} type="button" onClick={segarkan}>
          Muat ulang
        </button>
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
        <div className={styles.optionGroup} role="group" aria-label="Cara memuat daftar">
          <span className={styles.optionLabel}>Cara memuat</span>
          <button
            className={`${styles.filter} ${caraMemuat === "halaman" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={caraMemuat === "halaman"}
            onClick={() => {
              setCaraMemuat("halaman");
              setPage(1);
            }}
          >
            Per halaman
          </button>
          <button
            className={`${styles.filter} ${caraMemuat === "gulir" ? styles.filterActive : ""}`}
            type="button"
            aria-pressed={caraMemuat === "gulir"}
            onClick={() => {
              setCaraMemuat("gulir");
              setPage(1);
            }}
          >
            Muat otomatis
          </button>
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
      {sedangMemuat && todos.length > 0 && caraMemuat === "halaman" && !error && (
        <LoadingState label="Memuat halaman yang dipilih..." />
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

          {caraMemuat === "halaman" ? (
            <TodoPagination
              page={page}
              totalHalaman={totalHalaman}
              total={total}
              saatPindah={setPage}
            />
          ) : (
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
          )}
        </>
      )}
    </section>
  );
}
