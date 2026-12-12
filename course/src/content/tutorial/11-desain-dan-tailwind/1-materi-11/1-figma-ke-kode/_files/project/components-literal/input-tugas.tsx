const INPUT_CLASS =
  "min-w-0 flex-1 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] px-[12px] py-[6px] text-[14px] leading-[19px] placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none";

export default function InputTugas() {
  return <input className={INPUT_CLASS} placeholder="Tugas baru..." />;
}
