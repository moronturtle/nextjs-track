"use client";

import { useState, type FormEvent } from "react";
import styles from "@/styles/todo.module.css";

export default function TodoForm({
  saatTambah,
}: {
  saatTambah: (teks: string) => Promise<void>;
}) {
  const [teks, setTeks] = useState("");
  const [sedangMengirim, setSedangMengirim] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  async function kirimTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (teks.trim().length < 3 || sedangMengirim) return;
    setSedangMengirim(true);
    setErrorForm(null);
    try {
      await saatTambah(teks.trim());
      setTeks("");
    } catch {
      setErrorForm("Gagal menyimpan tugas ke server. Coba lagi.");
    } finally {
      setSedangMengirim(false);
    }
  }

  return (
    <>
      <form className={styles.form} onSubmit={kirimTodo}>
        <input
          className={styles.input}
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          placeholder="Tugas baru..."
          aria-label="Tugas baru"
        />
        <button className={styles.button} type="submit" disabled={sedangMengirim}>
          {sedangMengirim ? "Menyimpan..." : "Tambah"}
        </button>
      </form>
      {errorForm && <p className={styles.note}>{errorForm}</p>}
    </>
  );
}
