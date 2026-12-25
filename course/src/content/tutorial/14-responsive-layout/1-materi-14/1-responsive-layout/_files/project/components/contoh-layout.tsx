export default function ContohLayout() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-10">
      <header className="mb-6">
        <h1 className="text-2xl font-bold sm:text-3xl">Daftar tugas</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tugasmu tersusun rapi di layar kecil maupun besar.
        </p>
      </header>
      <section className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <div className="rounded-lg bg-white p-4">Daftar Todo</div>
        <aside className="rounded-lg bg-white p-4">Ringkasan</aside>
      </section>
    </main>
  );
}
