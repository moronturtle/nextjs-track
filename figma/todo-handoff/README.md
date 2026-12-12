# HSI — Todo Handoff

Paket desain Figma untuk demo Pertemuan 11. Cara paling mudah tanpa Figma desktop adalah menjalankan `script.js` melalui plugin Community CodeFig.

## Jalankan di Figma browser

1. Buka file Design kosong di figma.com.
2. Jalankan plugin Community **CodeFig** dari Quick Actions atau menu **Plugins**.
3. Buka `script.js` di repo ini, salin seluruh isinya, lalu tempel untuk mengganti isi editor CodeFig.
4. Klik **Run**. Jangan jalankan ulang di dokumen yang sama karena plugin akan menambah halaman dan komponen lagi.
5. File berisi tiga halaman:
   - **Komponen** — master komponen dan variannya, seperti `Input tugas`, `Form tambah tugas`, `Tombol`, `Lencana`, `Daftar tugas`, dan `Kartu/Tugas`.
   - **Peta Tailwind** — preview setiap komponen, ukuran yang dibaca di Figma, dan class Tailwind yang sepadan.
   - **Layar** — frame Todo utuh berukuran 640 × 480 px. Halaman ini untuk dibandingkan dengan route playground `/demo/todo-desain`.
6. Rename dokumen, lalu pilih **Share → Anyone with the link can view** untuk membagikannya kepada murid.

Script tidak menghapus layer atau halaman. Jika CodeFig berhenti setelah sebagian hasil muncul, biarkan dokumen itu sebagai salinan parsial dan jalankan script terbaru di file Design kosong yang baru. Jangan menjalankan ulang di dokumen parsial karena komponen dan halaman akan terduplikasi.

Murid cukup membuka tautan Figma dari browser. Mereka tidak perlu memasang CodeFig atau menjalankan script.

## File yang tersedia

- `script.js` — versi script untuk CodeFig di browser.
- `manifest.json` dan `code.js` — versi plugin pengembangan lokal untuk Figma desktop.
- `todo-handoff.svg` — papan presentasi statis yang dapat diseret langsung ke canvas. SVG tidak membawa Auto Layout atau properti component variant native.
