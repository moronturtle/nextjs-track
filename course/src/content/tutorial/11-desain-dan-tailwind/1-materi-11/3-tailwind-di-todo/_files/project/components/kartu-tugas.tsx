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
    <li className="flex w-full items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
      <input
        type="checkbox"
        defaultChecked={selesai}
        className="h-4 w-4 accent-indigo-600"
      />
      <span
        className={`min-w-0 flex-1 text-sm ${
          selesai ? "text-slate-400 line-through" : "text-slate-900"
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
