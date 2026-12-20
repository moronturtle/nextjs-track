import GerbangLogin from "@/components/gerbang-login";
import ProfilAkun from "./_components/profil-akun";

// Halaman terproteksi kedua: selain /todo, /akun juga dipagari GerbangLogin.
// Bedanya dengan /todo: isinya diambil dari endpoint yang BENAR-BENAR
// menolak request tanpa token — /api/auth/me.
export default function HalamanAkun() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <h1 className="mb-4 text-xl font-semibold text-slate-900">Akun</h1>
      <GerbangLogin>
        <ProfilAkun />
      </GerbangLogin>
    </main>
  );
}
