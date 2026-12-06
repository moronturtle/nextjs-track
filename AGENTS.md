# AGENTS

## Gaya penulisan materi (WAJIB)

Semua teks materi (`course/src/content/**/*.md`) ditulis seperti mentor yang sedang ngobrol dengan murid awam — bukan dokumentasi, bukan tulisan AI.

- Bahasa Indonesia natural, kalimat pendek, satu ide per paragraf.
- Tulis seolah menjelaskan ke orang yang baru pertama kali dengar istilahnya.
- DILARANG frasa kaku/AI seperti: "memenuhi syarat teknis", "faktor di luar teknologi", "menjelajah", "implementasi", "utilisasi".
- DILARANG slang/kasar: "kayak", "mikir", "bandingin", "ilang", "beneran", "nggak" (pakai "tidak").
- DILARANG kiasan kabur: "menggambar halaman" (pakai "membuat/menampilkan"), "buta di mata Google" (pakai "tidak bisa dibaca Google"), "tinggal di file" (pakai "ada di file").
- Istilah teknis (SEO, CSR, SSR, MPA, hydration, crawler) HARUS dijelaskan saat pertama muncul — langsung, dalam kalimat yang sama atau callout.
- Rujukan harus eksplisit: jangan "dua-duanya", "dia", "itu" kalau konteksnya kabur — sebutkan benda/konsepnya.
- Kalau menyebut file, jelaskan perannya ("`layout.tsx` — bingkai semua halaman"), bukan cuma namanya.
- Setiap klaim harus bisa dibuktikan murid di demo/preview — jangan menyuruh "lihat kedipnya" kalau kedipnya tidak selalu kelihatan.
- Potongan kode di `content.md` harus sejalan dengan file di `_files/` yang tampil di panel dan implementasi playground. Kalau contoh hanya ilustrasi API (bukan kode project), beri label jelas seperti "contoh kecil" dan jangan pakai nama fungsi yang tidak ada di project. Nama variabel/fungsi dalam penjelasan harus sama dengan kode sebelahnya.
- Judul lesson mengikuti konvensi pertemuan lain, bukan istilah karangan: kuis selalu `Quiz` (bukan "Kuis"), tugas diawali `Tugas:`, judul materi langsung nama topiknya (misal `Pagination`, `Infinite scroll`, `useState`). Sebelum menulis judul/kosakata, cek pola judul di folder pertemuan lain.
- Struktur lesson: pengamatan → penjelasan → bukti → ringkasan ✅/❌ → transisi ke lesson berikutnya.
- Callout yang tersedia: `:::tip`, `:::info`, `:::warning`, `:::danger` dengan `{title="..."}`.

## Struktur project

- `course/` — aplikasi TutorialKit (Astro). Build: `npm run build`.
- `../playground-next-hsi/` — app demo LOKAL untuk mentor saat mengajar; TIDAK di-deploy dan tidak bisa diakses siswa. Materi dilarang menyuruh siswa membuka/mencoba di playground — arahkan selalu ke project siswa sendiri ("Coba di project-mu") atau ke preview/container TutorialKit.
- Lesson: `course/src/content/tutorial/<part>/<chapter>/<lesson>/content.md` + `_files/` (file yang tampil di panel).
- Template runtime: `course/src/templates/` — `baca` (server.js ringan, tanpa deps) untuk lesson bacaan; `nextjs` untuk lesson yang butuh Next.js jalan.
- Frontmatter lesson: `template`, `focus`, `previews` (false = tanpa preview), `terminal` (false = tanpa terminal). `title` WAJIB ada di tiap objek preview (disembunyikan via CSS).

## Catatan teknis

- `npm install`/`npm run dev` di set sebagai command global di `meta.md` — template `nextjs` berat (npm install real), `baca` ringan.
- File lesson dimuat dari endpoint `*-files.json` — kalau editor kosong tapi tree muncul, biasanya dev server stale setelah rename folder; restart `astro dev`.
- Nama folder chapter (`<part>/<chapter>/`) HARUS unik di seluruh tutorial — `nav.ts` TutorialKit mengelompokkan dropdown pakai `chapter.id` (nama folder) secara global, bukan per part. Dua part dengan chapter bernama sama (misal `1-materi`) akan digabung jadi satu di navigasi. Judul tampilan tetap bebas karena diambil dari `title` di `meta.md`.
- Curl TIDAK tersedia di WebContainers — pakai `node` + `fetch`.
- Babel/vendor besar membuat export StackBlitz gagal (HTTP 400) — jaga payload template kecil.
