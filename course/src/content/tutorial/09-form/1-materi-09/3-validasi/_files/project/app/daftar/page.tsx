import FormPendaftaran from "./form-pendaftaran";

export default function DaftarPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Pendaftaran</h1>
      <div className="mt-4">
        <FormPendaftaran />
      </div>
    </main>
  );
}
