import Lencana from "./lencana";
import Tombol from "./tombol";

export default function KartuTugas({
  teks,
  selesai,
}: {
  teks: string;
  selesai: boolean;
}) {
  return (
    <li className="flex w-full items-center gap-[12px] rounded-[8px] bg-[#FFFFFF] p-[12px] shadow-[0_1px_2px_0_rgba(0,0,0,0.08)]">
      <input
        type="checkbox"
        defaultChecked={selesai}
        className="h-[16px] w-[16px] accent-[#4F46E5]"
      />
      <span
        className={`min-w-0 flex-1 text-[14px] leading-[20px] ${
          selesai ? "text-[#94A3B8] line-through" : "text-[#0F172A]"
        }`}
      >
        {teks}
      </span>
      <Lencana varian={selesai ? "selesai" : "belum"} teks={selesai ? "Selesai" : "Belum"} />
      <Tombol varian="bahaya" type="button">
        Hapus
      </Tombol>
    </li>
  );
}
