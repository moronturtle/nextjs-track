import DaftarTugas from "./daftar-tugas";
import FormTambahTugas from "./form-tambah-tugas";

export default function TodoDesain() {
  return (
    <div className="flex h-[480px] w-full max-w-[640px] flex-col gap-4 rounded-xl bg-slate-100 p-6">
      <h2 className="text-lg font-semibold text-slate-900">Todo</h2>
      <FormTambahTugas />
      <DaftarTugas />
      <p className="text-sm text-slate-500">2 tugas belum selesai · Halaman 1 dari 1</p>
    </div>
  );
}
