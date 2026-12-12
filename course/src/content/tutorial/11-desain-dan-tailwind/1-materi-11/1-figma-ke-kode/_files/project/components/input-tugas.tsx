const INPUT_CLASS =
  "min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm leading-[19px] placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none";

export default function InputTugas() {
  return <input className={INPUT_CLASS} placeholder="Tugas baru..." />;
}
