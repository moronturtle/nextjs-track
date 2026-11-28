import FormTamu from "./form-tamu";
import FormTamuRef from "./form-tamu-ref";

export default function TamuPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">Contoh uncontrolled input</h1>
      <section className="mt-6">
        <h2 className="text-xl font-semibold">FormData — membaca beberapa kolom</h2>
        <div className="mt-3">
          <FormTamu />
        </div>
      </section>
      <section className="mt-8">
        <h2 className="text-xl font-semibold">useRef — membaca satu kolom</h2>
        <div className="mt-3">
          <FormTamuRef />
        </div>
      </section>
    </main>
  );
}
