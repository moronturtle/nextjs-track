import type { ComponentProps } from "react";

type VarianTombol = "utama" | "bahaya" | "netral";

const GAYA: Record<VarianTombol, string> = {
  utama: "bg-[#4F46E5] text-[#FFFFFF] hover:bg-[#6366F1]",
  bahaya: "bg-[#E11D48] text-[#FFFFFF] hover:bg-[#F43F5E]",
  netral: "bg-[#E2E8F0] text-[#334155] hover:bg-[#CBD5E1]",
};

export default function Tombol({
  varian = "utama",
  className = "",
  ...props
}: { varian?: VarianTombol } & ComponentProps<"button">) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-[6px] px-[12px] py-[6px] text-[14px] leading-[17px] font-medium transition disabled:opacity-50 ${GAYA[varian]} ${className}`}
      {...props}
    />
  );
}
