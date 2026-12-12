import KartuTugas from "./kartu-tugas";

export default function DaftarTugas() {
  return (
    <ul className="flex w-full flex-col gap-[12px]">
      <KartuTugas teks="Belajar fetch" selesai={false} />
      <KartuTugas teks="Rapikan tampilan" selesai />
      <KartuTugas teks="Baca dokumentasi API" selesai={false} />
    </ul>
  );
}
