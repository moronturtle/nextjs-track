"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { debounce } from "@/lib/debounce";
import * as api from "@/lib/todo-api";
import type { FilterTodo, Todo } from "@/types/todo";

const OWNER = "demo";
const ITEM_PER_HALAMAN = 5;

type TodoContextValue = {
  todos: Todo[];
  total: number;
  totalHalaman: number;
  sedangMemuat: boolean;
  error: string | null;
  q: string;
  status: FilterTodo;
  page: number;
  adaHalamanBerikutnya: boolean;
  setQ: (kata: string) => void;
  setStatus: (pilihan: FilterTodo) => void;
  limit: number;
  setLimit: (jumlah: number) => void;
  muatLagi: () => void;
  segarkan: () => Promise<void>;
  tambahTodo: (teks: string) => Promise<void>;
  ubahSelesai: (id: number) => Promise<void>;
  hapusTodo: (id: number) => Promise<void>;
};

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [total, setTotal] = useState(0);
  const [totalHalaman, setTotalHalaman] = useState(1);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<FilterTodo>("semua");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(ITEM_PER_HALAMAN);
  const requestNumber = useRef(0);
  const requestMode = useRef<"replace" | "append">("replace");
  const sedangMuatLagi = useRef(false);

  const muat = useCallback(async () => {
    const nomorRequest = ++requestNumber.current;
    const modeRequest = requestMode.current;
    requestMode.current = "replace";
    setSedangMemuat(true);
    setError(null);

    try {
      const data = await api.bacaTodos(OWNER, {
        q,
        status,
        page,
        limit,
      });
      if (nomorRequest !== requestNumber.current) return;

      setTodos((sebelumnya) =>
        modeRequest === "append" ? [...sebelumnya, ...data.todos] : data.todos,
      );
      setTotal(data.total);
      setTotalHalaman(data.totalHalaman);
      setPage(data.page);
    } catch (errorRequest) {
      if (nomorRequest === requestNumber.current) {
        if (modeRequest === "append") requestMode.current = "append";
        setError(
          errorRequest instanceof Error
            ? errorRequest.message
            : "Gagal memuat daftar tugas dari server",
        );
      }
    } finally {
      if (nomorRequest === requestNumber.current) {
        setSedangMemuat(false);
        sedangMuatLagi.current = false;
      }
    }
  }, [q, status, page, limit]);

  // Perubahan q, status, page, atau limit sama-sama lewat satu debounce —
  // muat dijadwalkan 300 ms setelah perubahan terakhir.
  useEffect(() => {
    const muatDenganJeda = debounce(muat, 300);
    muatDenganJeda();
    return muatDenganJeda.cancel;
  }, [muat]);

  const cari = useCallback((kata: string) => {
    requestMode.current = "replace";
    setQ(kata);
    setPage(1);
  }, []);

  const pilihStatus = useCallback((pilihan: FilterTodo) => {
    requestMode.current = "replace";
    setStatus(pilihan);
    setPage(1);
  }, []);

  // Mengganti jumlah per halaman juga mengembalikan ke halaman 1.
  const pilihLimit = useCallback((jumlah: number) => {
    requestMode.current = "replace";
    setLimit(jumlah);
    setPage(1);
  }, []);

  const muatLagi = useCallback(() => {
    if (sedangMuatLagi.current || sedangMemuat || page >= totalHalaman) return;
    sedangMuatLagi.current = true;
    requestMode.current = "append";
    setPage((halaman) => halaman + 1);
  }, [page, sedangMemuat, totalHalaman]);

  const adaHalamanBerikutnya = page < totalHalaman;

  const tambahTodo = useCallback(
    async (teks: string) => {
      await api.tambahTodo(OWNER, teks);
      await muat();
    },
    [muat],
  );

  const ubahSelesai = useCallback(
    async (id: number) => {
      const target = todos.find((todo) => todo.id === id);
      if (!target) return;
      await api.ubahTodo(OWNER, id, { selesai: !target.selesai });
      await muat();
    },
    [todos, muat],
  );

  const hapusTodo = useCallback(
    async (id: number) => {
      await api.hapusTodo(OWNER, id);
      await muat();
    },
    [muat],
  );

  const value = useMemo(
    () => ({
      todos,
      total,
      totalHalaman,
      sedangMemuat,
      error,
      q,
      status,
      page,
      adaHalamanBerikutnya,
      setQ: cari,
      setStatus: pilihStatus,
      limit,
      setLimit: pilihLimit,
      muatLagi,
      segarkan: muat,
      tambahTodo,
      ubahSelesai,
      hapusTodo,
    }),
    [
      todos,
      total,
      totalHalaman,
      sedangMemuat,
      error,
      q,
      status,
      page,
      adaHalamanBerikutnya,
      cari,
      pilihStatus,
      limit,
      pilihLimit,
      muatLagi,
      muat,
      tambahTodo,
      ubahSelesai,
      hapusTodo,
    ],
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodos() {
  const context = useContext(TodoContext);

  if (context === null) {
    throw new Error("useTodos harus dipakai di dalam TodoProvider");
  }

  return context;
}
