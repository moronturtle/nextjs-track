export default function ContohTodoItem() {
  return (
    <li className="flex w-full flex-col gap-3 rounded-lg bg-white p-3 sm:flex-row sm:items-center">
      <input type="checkbox" aria-label="Tandai tugas selesai" />
      <span className="min-w-0 flex-1 break-words">
        Mengerjakan tugas Next.js
      </span>
      <span className="self-start sm:self-auto">Belum</span>
      <button type="button">Hapus</button>
    </li>
  );
}
