import DaftarTugas from "./daftar-tugas";
import FormTambahTugas from "./form-tambah-tugas";

export default function TodoDesain() {
  return (
    <div className="flex h-[480px] w-full max-w-[640px] flex-col gap-[16px] rounded-[12px] bg-[#F1F5F9] p-[24px]">
      <h2 className="text-[18px] leading-[28px] font-semibold text-[#0F172A]">Todo</h2>
      <FormTambahTugas />
      <DaftarTugas />
      <p className="text-[14px] leading-[20px] text-[#64748B]">2 tugas belum selesai · Halaman 1 dari 1</p>
    </div>
  );
}
