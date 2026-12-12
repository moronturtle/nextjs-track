import InputTugas from "./input-tugas";
import Tombol from "./tombol";

export default function FormTambahTugas() {
  return (
    <div className="flex w-full items-center gap-[12px]">
      <InputTugas />
      <Tombol type="button">Tambah</Tombol>
    </div>
  );
}
