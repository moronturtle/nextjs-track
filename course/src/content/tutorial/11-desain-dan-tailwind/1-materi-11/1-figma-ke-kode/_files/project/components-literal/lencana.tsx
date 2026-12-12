type VarianLencana = "selesai" | "belum";

const GAYA: Record<VarianLencana, string> = {
  selesai: "bg-[#D1FAE5] text-[#047857]",
  belum: "bg-[#FEF3C7] text-[#B45309]",
};

export default function Lencana({
  varian,
  teks,
}: {
  varian: VarianLencana;
  teks: string;
}) {
  return (
    <span
      className={`rounded-[999px] px-[8px] py-[2px] text-[12px] leading-[16px] font-medium ${GAYA[varian]}`}
    >
      {teks}
    </span>
  );
}
