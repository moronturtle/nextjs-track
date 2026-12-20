import Link from "next/link";
import StatusMasuk from "./_components/status-masuk";

export default function HalamanUtama() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-xs rounded-lg bg-white p-6 text-center shadow-sm">
        <h1 className="mb-2 text-lg font-semibold text-slate-900">
          Mini Project Todo
        </h1>
        <StatusMasuk />
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/todo"
            className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            Buka daftar tugas
          </Link>
          <Link
            href="/akun"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-400"
          >
            Lihat akun
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:border-indigo-400"
          >
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="text-sm text-indigo-600 hover:underline"
          >
            Belum punya akun? Daftar
          </Link>
        </div>
      </div>
    </main>
  );
}
