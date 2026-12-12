// HSI — Todo Handoff (versi script — untuk script runner di browser)
// Paste seluruh isi file ini ke plugin "CodeFig" di figma.com, lalu Run.
// Membangun file "Todo — handoff": token, komponen, peta Tailwind,
// dan layar Todo dengan nilai yang diselaraskan ke materi pertemuan 11.

const C = {
  indigo600: { r: 0x4f / 255, g: 0x46 / 255, b: 0xe5 / 255 },
  indigo500: { r: 0x63 / 255, g: 0x66 / 255, b: 0xf1 / 255 },
  rose600: { r: 0xe1 / 255, g: 0x1d / 255, b: 0x48 / 255 },
  slate900: { r: 0x0f / 255, g: 0x17 / 255, b: 0x2a / 255 },
  slate700: { r: 0x33 / 255, g: 0x41 / 255, b: 0x55 / 255 },
  slate500: { r: 0x64 / 255, g: 0x74 / 255, b: 0x8b / 255 },
  slate400: { r: 0x94 / 255, g: 0xa3 / 255, b: 0xb8 / 255 },
  slate300: { r: 0xcb / 255, g: 0xd5 / 255, b: 0xe1 / 255 },
  slate200: { r: 0xe2 / 255, g: 0xe8 / 255, b: 0xf0 / 255 },
  slate100: { r: 0xf1 / 255, g: 0xf5 / 255, b: 0xf9 / 255 },
  emerald100: { r: 0xd1 / 255, g: 0xfa / 255, b: 0xe5 / 255 },
  emerald700: { r: 0x04 / 255, g: 0x78 / 255, b: 0x57 / 255 },
  amber100: { r: 0xfe / 255, g: 0xf3 / 255, b: 0xc7 / 255 },
  amber700: { r: 0xb4 / 255, g: 0x53 / 255, b: 0x09 / 255 },
  white: { r: 1, g: 1, b: 1 },
};

const FONTS = {
  regular: { family: "Inter", style: "Regular" },
  medium: { family: "Inter", style: "Medium" },
  semibold: { family: "Inter", style: "Semi Bold" },
};

function solid(color, opacity) {
  return { type: "SOLID", color, opacity: opacity === undefined ? 1 : opacity };
}

function teks(chars, font, size, color) {
  const t = figma.createText();
  t.fontName = font;
  t.characters = chars;
  t.fontSize = size;
  t.fills = [solid(color)];
  const lineHeights = { 10: 14, 12: 16, 13: 20, 14: 20, 16: 24, 18: 28, 30: 36 };
  if (lineHeights[size]) {
    t.lineHeight = { unit: "PIXELS", value: lineHeights[size] };
  }
  return t;
}

function autoLayout(node, mode, gap, pad) {
  node.layoutMode = mode;
  node.itemSpacing = gap;
  node.paddingLeft = pad;
  node.paddingRight = pad;
  node.paddingTop = pad;
  node.paddingBottom = pad;
}

function bayanganTipis(node) {
  node.effects = [
    {
      type: "DROP_SHADOW",
      color: { r: C.slate900.r, g: C.slate900.g, b: C.slate900.b, a: 0.05 },
      offset: { x: 0, y: 1 },
      radius: 2,
      spread: 0,
      visible: true,
      blendMode: "NORMAL",
    },
  ];
}

function buatColorStyles() {
  const daftar = [
    ["warna/utama", C.indigo600],
    ["warna/utama-hover", C.indigo500],
    ["warna/bahaya", C.rose600],
    ["warna/teks", C.slate900],
    ["warna/teks-pudar", C.slate400],
    ["warna/teks-netral", C.slate700],
    ["warna/latar-halaman", C.slate100],
    ["warna/netral-bg", C.slate200],
    ["warna/garis", C.slate300],
    ["warna/selesai-bg", C.emerald100],
    ["warna/selesai-teks", C.emerald700],
    ["warna/belum-bg", C.amber100],
    ["warna/belum-teks", C.amber700],
  ];
  for (const [nama, color] of daftar) {
    const s = figma.createPaintStyle();
    s.name = nama;
    s.paints = [solid(color)];
  }
}

function buatTextStyles() {
  const daftar = [
    ["teks/judul-18-semibold", FONTS.semibold, 18],
    ["teks/isi-14", FONTS.regular, 14],
    ["teks/isi-14-medium", FONTS.medium, 14],
    ["teks/kecil-12-medium", FONTS.medium, 12],
  ];
  for (const [nama, font, size] of daftar) {
    const s = figma.createTextStyle();
    s.name = nama;
    s.fontName = font;
    s.fontSize = size;
    s.lineHeight = { unit: "PIXELS", value: size === 18 ? 28 : size === 12 ? 16 : 20 };
  }
}

function buatTombol(varian) {
  const c = figma.createComponent();
  c.name = `Varian=${varian}`;
  autoLayout(c, "HORIZONTAL", 0, 0);
  c.paddingLeft = 12;
  c.paddingRight = 12;
  c.paddingTop = 6;
  c.paddingBottom = 6;
  c.cornerRadius = 6;
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "AUTO";

  const label = {
    utama: ["Tambah", C.indigo600, C.white],
    bahaya: ["Hapus", C.rose600, C.white],
    netral: ["Batal", C.slate200, C.slate700],
  }[varian];

  c.fills = [solid(label[1])];
  const t = teks(label[0], FONTS.medium, 14, label[2]);
  t.lineHeight = { unit: "PIXELS", value: 17 };
  c.appendChild(t);
  return c;
}

function buatLencana(varian) {
  const c = figma.createComponent();
  c.name = `Varian=${varian}`;
  autoLayout(c, "HORIZONTAL", 0, 0);
  c.paddingLeft = 8;
  c.paddingRight = 8;
  c.paddingTop = 2;
  c.paddingBottom = 2;
  c.cornerRadius = 999;
  c.primaryAxisSizingMode = "AUTO";
  c.counterAxisSizingMode = "AUTO";

  const label = {
    selesai: ["Selesai", C.emerald100, C.emerald700],
    belum: ["Belum", C.amber100, C.amber700],
  }[varian];

  c.fills = [solid(label[1])];
  const t = teks(label[0], FONTS.medium, 12, label[2]);
  c.appendChild(t);
  return c;
}

function buatKotakCentang(selesai) {
  const box = figma.createFrame();
  box.name = selesai ? "Kotak centang — aktif" : "Kotak centang";
  box.resize(16, 16);
  box.cornerRadius = 3;
  box.layoutMode = "HORIZONTAL";
  box.primaryAxisAlignItems = "CENTER";
  box.counterAxisAlignItems = "CENTER";
  if (selesai) {
    box.fills = [solid(C.indigo600)];
    const t = teks("✓", FONTS.medium, 11, C.white);
    box.appendChild(t);
  } else {
    box.fills = [solid(C.white)];
    box.strokes = [solid(C.slate400)];
    box.strokeWeight = 1;
  }
  box.clipsContent = true;
  return box;
}

function buatKartuTugas(variant, tombolBahaya, lencanaSelesai, lencanaBelum) {
  const selesai = variant === "selesai";
  const c = figma.createComponent();
  c.name = `State=${selesai ? "selesai" : "default"}`;
  c.resize(592, 53);
  autoLayout(c, "HORIZONTAL", 12, 12);
  c.counterAxisAlignItems = "CENTER";
  c.primaryAxisSizingMode = "FIXED";
  c.counterAxisSizingMode = "AUTO";
  c.fills = [solid(C.white)];
  c.cornerRadius = 8;
  bayanganTipis(c);

  c.appendChild(buatKotakCentang(selesai));

  const t = teks(
    selesai ? "Rapikan tampilan" : "Belajar fetch",
    FONTS.regular,
    14,
    selesai ? C.slate400 : C.slate900
  );
  t.name = "Teks tugas";
  if (selesai) t.textDecoration = "STRIKETHROUGH";
  c.appendChild(t);
  t.layoutSizingHorizontal = "FILL";

  const lencana = (selesai ? lencanaSelesai : lencanaBelum).createInstance();
  c.appendChild(lencana);

  const tombol = tombolBahaya.createInstance();
  c.appendChild(tombol);

  return c;
}

function buatInput() {
  const input = figma.createComponent();
  input.name = "Input tugas";
  input.resize(502, 33);
  autoLayout(input, "HORIZONTAL", 0, 0);
  input.paddingLeft = 12;
  input.paddingRight = 12;
  input.paddingTop = 6;
  input.paddingBottom = 6;
  input.cornerRadius = 6;
  input.primaryAxisSizingMode = "FIXED";
  input.counterAxisSizingMode = "AUTO";
  input.counterAxisAlignItems = "CENTER";
  input.fills = [solid(C.white)];
  input.strokes = [solid(C.slate300)];
  input.strokeWeight = 1;

  const placeholder = teks("Tugas baru...", FONTS.regular, 14, C.slate400);
  placeholder.name = "Placeholder";
  placeholder.lineHeight = { unit: "PIXELS", value: 19 };
  input.appendChild(placeholder);
  return input;
}

function buatFormTambahTugas(inputMaster, tombolUtama) {
  const form = figma.createComponent();
  form.name = "Form tambah tugas";
  form.resize(592, 33);
  autoLayout(form, "HORIZONTAL", 12, 0);
  form.primaryAxisSizingMode = "FIXED";
  form.counterAxisSizingMode = "AUTO";
  form.counterAxisAlignItems = "CENTER";
  form.fills = [];

  const input = inputMaster.createInstance();
  form.appendChild(input);
  input.layoutSizingHorizontal = "FILL";
  form.appendChild(tombolUtama.createInstance());
  return form;
}

function buatDaftarTugas(kartuDefault, kartuSelesai) {
  const daftar = figma.createComponent();
  daftar.name = "Daftar tugas";
  daftar.resize(592, 192);
  autoLayout(daftar, "VERTICAL", 12, 0);
  daftar.primaryAxisSizingMode = "AUTO";
  daftar.counterAxisSizingMode = "FIXED";
  daftar.fills = [];

  const item1 = kartuDefault.createInstance();
  const item2 = kartuSelesai.createInstance();
  const item3 = kartuDefault.createInstance();
  const teksItem3 = item3.findOne((node) => node.name === "Teks tugas");
  if (teksItem3 && teksItem3.type === "TEXT") {
    teksItem3.characters = "Baca dokumentasi API";
  }

  // Each card is already 592px wide, matching the list container.
  for (const item of [item1, item2, item3]) {
    daftar.appendChild(item);
  }
  return daftar;
}

function teksPeta(chars, font, size, color, width) {
  const node = teks(chars, font, size, color);
  node.textAutoResize = "HEIGHT";
  node.resize(width, size + 4);
  return node;
}

function buatKartuPeta(parent, { nama, ukuran, tailwind, preview, tinggiPreview = 76 }) {
  const card = figma.createFrame();
  card.name = `Peta Tailwind — ${nama}`;
  autoLayout(card, "VERTICAL", 10, 16);
  card.resize(676, 200);
  card.primaryAxisSizingMode = "AUTO";
  card.counterAxisSizingMode = "FIXED";
  card.fills = [solid(C.white)];
  card.strokes = [solid(C.slate200)];
  card.strokeWeight = 1;
  card.cornerRadius = 12;

  card.appendChild(teks(nama, FONTS.semibold, 18, C.slate900));

  const sample = figma.createFrame();
  sample.name = `Preview ${nama}`;
  autoLayout(sample, "HORIZONTAL", 12, 12);
  sample.resize(644, tinggiPreview);
  sample.primaryAxisSizingMode = "FIXED";
  sample.counterAxisSizingMode = "FIXED";
  sample.primaryAxisAlignItems = "CENTER";
  sample.counterAxisAlignItems = "CENTER";
  sample.fills = [solid(C.slate100)];
  sample.cornerRadius = 8;
  sample.clipsContent = false;
  sample.appendChild(preview);
  card.appendChild(sample);

  card.appendChild(teks("NILAI DI FIGMA", FONTS.semibold, 10, C.slate500));
  const sizeText = teksPeta(ukuran, FONTS.regular, 12, C.slate700, 640);
  card.appendChild(sizeText);
  sizeText.layoutSizingHorizontal = "FILL";

  card.appendChild(teks("PADANAN TAILWIND", FONTS.semibold, 10, C.indigo600));
  const codeBox = figma.createFrame();
  codeBox.name = `Class Tailwind — ${nama}`;
  autoLayout(codeBox, "VERTICAL", 0, 10);
  codeBox.resize(644, 48);
  codeBox.primaryAxisSizingMode = "AUTO";
  codeBox.counterAxisSizingMode = "FIXED";
  codeBox.fills = [solid(C.slate900)];
  codeBox.cornerRadius = 8;
  const codeText = teksPeta(tailwind, FONTS.regular, 12, C.white, 624);
  codeBox.appendChild(codeText);
  codeText.layoutSizingHorizontal = "FILL";
  card.appendChild(codeBox);

  parent.appendChild(card);
  return card;
}

function buatKolomToken(warna, nama, hex) {
  const row = figma.createFrame();
  row.name = `token/${nama}`;
  autoLayout(row, "HORIZONTAL", 8, 0);
  row.counterAxisAlignItems = "CENTER";
  row.counterAxisSizingMode = "AUTO";
  row.primaryAxisSizingMode = "AUTO";
  row.fills = [];

  const chip = figma.createRectangle();
  chip.resize(24, 24);
  chip.cornerRadius = 4;
  chip.fills = [solid(warna)];
  chip.strokes = [solid(C.slate200)];
  chip.strokeWeight = 1;
  row.appendChild(chip);

  const label = teks(`${nama} — ${hex}`, FONTS.regular, 12, C.slate500);
  row.appendChild(label);
  return row;
}

async function main() {
  await Promise.all([
    figma.loadFontAsync(FONTS.regular),
    figma.loadFontAsync(FONTS.medium),
    figma.loadFontAsync(FONTS.semibold),
  ]);

  buatColorStyles();
  buatTextStyles();

  // ---------- Halaman Komponen ----------
  figma.currentPage.name = "Komponen";

  const judul = teks("Todo — handoff · design tokens dan komponen", FONTS.semibold, 18, C.slate900);
  judul.x = 0;
  judul.y = 0;
  figma.currentPage.appendChild(judul);

  const tokenWrap = figma.createFrame();
  tokenWrap.name = "Design tokens";
  autoLayout(tokenWrap, "VERTICAL", 8, 16);
  tokenWrap.fills = [solid(C.white)];
  tokenWrap.cornerRadius = 8;
  tokenWrap.counterAxisSizingMode = "AUTO";
  tokenWrap.primaryAxisSizingMode = "AUTO";
  tokenWrap.x = 0;
  tokenWrap.y = 48;
  figma.currentPage.appendChild(tokenWrap);

  tokenWrap.appendChild(teks("Token warna", FONTS.semibold, 14, C.slate900));
  const tokenList = [
    [C.indigo600, "warna/utama", "#4F46E5 · indigo-600"],
    [C.rose600, "warna/bahaya", "#E11D48 · rose-600"],
    [C.slate900, "warna/teks", "#0F172A · slate-900"],
    [C.slate400, "warna/teks-pudar", "#94A3B8 · slate-400"],
    [C.slate100, "warna/latar-halaman", "#F1F5F9 · slate-100"],
    [C.slate300, "warna/garis", "#CBD5E1 · slate-300"],
    [C.emerald100, "warna/selesai-bg", "#D1FAE5 · emerald-100"],
    [C.emerald700, "warna/selesai-teks", "#047857 · emerald-700"],
    [C.amber100, "warna/belum-bg", "#FEF3C7 · amber-100"],
    [C.amber700, "warna/belum-teks", "#B45309 · amber-700"],
    [C.slate200, "warna/netral-bg", "#E2E8F0 · slate-200"],
    [C.slate700, "warna/netral-teks", "#334155 · slate-700"],
  ];
  for (const [warna, nama, hex] of tokenList) {
    tokenWrap.appendChild(buatKolomToken(warna, nama, hex));
  }

  // Komponen varian — dibuat di luar layar, di halaman Komponen.
  const lencanaBelum = buatLencana("belum");
  const lencanaSelesai = buatLencana("selesai");
  lencanaBelum.x = 0;
  lencanaBelum.y = 480;
  lencanaSelesai.x = 0;
  lencanaSelesai.y = 520;
  figma.currentPage.appendChild(lencanaBelum);
  figma.currentPage.appendChild(lencanaSelesai);
  const setLencana = figma.combineAsVariants([lencanaBelum, lencanaSelesai], figma.currentPage);
  setLencana.name = "Lencana";

  const tombolUtama = buatTombol("utama");
  const tombolBahaya = buatTombol("bahaya");
  const tombolNetral = buatTombol("netral");
  tombolUtama.x = 160;
  tombolUtama.y = 480;
  tombolBahaya.x = 160;
  tombolBahaya.y = 520;
  tombolNetral.x = 160;
  tombolNetral.y = 560;
  figma.currentPage.appendChild(tombolUtama);
  figma.currentPage.appendChild(tombolBahaya);
  figma.currentPage.appendChild(tombolNetral);
  const setTombol = figma.combineAsVariants(
    [tombolUtama, tombolBahaya, tombolNetral],
    figma.currentPage
  );
  setTombol.name = "Tombol";

  const kartuDefault = buatKartuTugas("default", tombolBahaya, lencanaSelesai, lencanaBelum);
  const kartuSelesai = buatKartuTugas("selesai", tombolBahaya, lencanaSelesai, lencanaBelum);
  kartuDefault.x = 0;
  kartuDefault.y = 640;
  kartuSelesai.x = 0;
  kartuSelesai.y = 720;
  figma.currentPage.appendChild(kartuDefault);
  figma.currentPage.appendChild(kartuSelesai);
  const setKartu = figma.combineAsVariants([kartuDefault, kartuSelesai], figma.currentPage);
  setKartu.name = "Kartu/Tugas";

  const inputMaster = buatInput();
  inputMaster.x = 800;
  inputMaster.y = 480;
  figma.currentPage.appendChild(inputMaster);

  const formMaster = buatFormTambahTugas(inputMaster, tombolUtama);
  formMaster.x = 800;
  formMaster.y = 540;
  figma.currentPage.appendChild(formMaster);

  const daftarMaster = buatDaftarTugas(kartuDefault, kartuSelesai);
  daftarMaster.x = 800;
  daftarMaster.y = 600;
  figma.currentPage.appendChild(daftarMaster);

  // ---------- Halaman Peta Tailwind ----------
  const halamanPeta = figma.createPage();
  halamanPeta.name = "Peta Tailwind";
  await figma.setCurrentPageAsync(halamanPeta);

  const peta = figma.createFrame();
  peta.name = "Peta komponen: nilai Figma ke Tailwind";
  autoLayout(peta, "VERTICAL", 24, 32);
  peta.resize(1440, 900);
  peta.primaryAxisSizingMode = "AUTO";
  peta.counterAxisSizingMode = "FIXED";
  peta.fills = [solid(C.slate100)];
  halamanPeta.appendChild(peta);

  peta.appendChild(teks("Nilai Figma → class Tailwind", FONTS.semibold, 30, C.slate900));
  const pengantar = teksPeta(
    "Setiap kartu menunjukkan preview komponen, ukuran yang dibaca di Figma, dan class yang menghasilkan tampilan tersebut di web.",
    FONTS.regular,
    16,
    C.slate500,
    1200
  );
  peta.appendChild(pengantar);
  const ukuranFrame = teksPeta(
    "FRAME TODO · W 640 px · H 480 px Fixed · Padding 24 px · Gap 16 px · Radius 12 px · Fill #F1F5F9\nTailwind · w-full max-w-[640px] h-[480px] flex flex-col gap-4 rounded-xl bg-slate-100 p-6",
    FONTS.regular,
    13,
    C.slate700,
    1200
  );
  peta.appendChild(ukuranFrame);

  function barisPeta() {
    const row = figma.createFrame();
    autoLayout(row, "HORIZONTAL", 24, 0);
    row.resize(1376, 200);
    row.primaryAxisSizingMode = "FIXED";
    row.counterAxisSizingMode = "AUTO";
    row.fills = [];
    peta.appendChild(row);
    return row;
  }

  const barisForm = barisPeta();
  const previewForm = formMaster.createInstance();
  previewForm.resize(592, 33);
  buatKartuPeta(barisForm, {
    nama: "01 · Form tambah tugas",
    ukuran: "W 592 px Fill · H 33 px Hug · Gap 12 px · Padding 0",
    tailwind: "flex w-full items-center gap-3",
    preview: previewForm,
  });

  const previewInput = inputMaster.createInstance();
  previewInput.resize(502, 33);
  buatKartuPeta(barisForm, {
    nama: "02 · Input tugas",
    ukuran: "W Fill (502 px pada frame 640) · H 33 px Hug · Padding X 12 / Y 6 px · Radius 6 px",
    tailwind:
      "min-w-0 flex-1 rounded-md border border-slate-300 bg-white\npx-3 py-1.5 text-sm leading-[19px]\nplaceholder:text-slate-400",
    preview: previewInput,
  });

  const previewTombol = figma.createFrame();
  previewTombol.name = "Preview varian tombol";
  autoLayout(previewTombol, "HORIZONTAL", 12, 0);
  previewTombol.primaryAxisSizingMode = "AUTO";
  previewTombol.counterAxisSizingMode = "AUTO";
  previewTombol.fills = [];
  for (const tombol of [tombolUtama, tombolBahaya, tombolNetral]) {
    previewTombol.appendChild(tombol.createInstance());
  }
  const barisDaftar = barisPeta();
  buatKartuPeta(barisDaftar, {
    nama: "03 · Tombol",
    ukuran: "Hug (utama 78 × 29 px) · Padding X 12 / Y 6 px · Radius 6 px · Gap 0",
    tailwind:
      "inline-flex items-center justify-center rounded-md\npx-3 py-1.5 text-sm leading-[17px] font-medium\nutama: bg-indigo-600 text-white\nbahaya: bg-rose-600 text-white",
    preview: previewTombol,
  });

  const previewDaftar = daftarMaster.createInstance();
  previewDaftar.resize(592, 192);
  buatKartuPeta(barisDaftar, {
    nama: "04 · Daftar tugas",
    ukuran: "W 592 px Fill · H Hug (183 px untuk 3 kartu) · Gap 12 px · Padding 0",
    tailwind: "flex w-full flex-col gap-3",
    preview: previewDaftar,
    tinggiPreview: 220,
  });

  const previewKartu = figma.createFrame();
  previewKartu.name = "Preview state kartu tugas";
  autoLayout(previewKartu, "VERTICAL", 12, 0);
  previewKartu.resize(592, 124);
  previewKartu.primaryAxisSizingMode = "FIXED";
  previewKartu.counterAxisSizingMode = "FIXED";
  previewKartu.fills = [];
  previewKartu.appendChild(kartuDefault.createInstance());
  previewKartu.appendChild(kartuSelesai.createInstance());

  const previewLencana = figma.createFrame();
  previewLencana.name = "Preview varian lencana";
  autoLayout(previewLencana, "HORIZONTAL", 8, 0);
  previewLencana.primaryAxisSizingMode = "AUTO";
  previewLencana.counterAxisSizingMode = "AUTO";
  previewLencana.fills = [];
  previewLencana.appendChild(lencanaBelum.createInstance());
  previewLencana.appendChild(lencanaSelesai.createInstance());

  const barisKartu = barisPeta();
  buatKartuPeta(barisKartu, {
    nama: "05 · Kartu tugas",
    ukuran: "W 592 px Fill · H 53 px Hug · Gap 12 px · Padding 12 px · Radius 8 px · Fill #FFFFFF",
    tailwind:
      "flex w-full items-center gap-3 rounded-lg\nbg-white p-3 shadow-sm\ncheckbox: h-4 w-4 accent-indigo-600",
    preview: previewKartu,
    tinggiPreview: 152,
  });
  buatKartuPeta(barisKartu, {
    nama: "06 · Lencana status",
    ukuran: "W Hug · H 20 px · Padding X 8 / Y 2 px · Radius 999 px · Teks 12/16 px",
    tailwind:
      "rounded-full px-2 py-0.5 text-xs font-medium\nbelum: bg-amber-100 text-amber-700\nselesai: bg-emerald-100 text-emerald-700",
    preview: previewLencana,
  });
  const aturanUkuran = teksPeta(
    "Aturan lebar: Figma Fill → w-full atau flex-1. Figma Hug → biarkan ukuran mengikuti isi. Gunakan w-[120px] hanya jika Figma menunjukkan lebar tetap 120 px.",
    FONTS.regular,
    14,
    C.slate700,
    1200
  );
  peta.appendChild(aturanUkuran);

  // ---------- Halaman Layar ----------
  const halamanLayar = figma.createPage();
  halamanLayar.name = "Layar";
  await figma.setCurrentPageAsync(halamanLayar);

  const layar = figma.createFrame();
  layar.name = "Todo";
  layar.resize(640, 480);
  autoLayout(layar, "VERTICAL", 16, 24);
  layar.fills = [solid(C.slate100)];
  layar.cornerRadius = 12;
  layar.primaryAxisSizingMode = "FIXED";
  layar.counterAxisSizingMode = "FIXED";
  halamanLayar.appendChild(layar);

  const judulLayar = teks("Todo", FONTS.semibold, 18, C.slate900);
  layar.appendChild(judulLayar);

  // Gunakan instance komponen yang sama seperti pada halaman Komponen.
  const formLayar = formMaster.createInstance();
  layar.appendChild(formLayar);
  formLayar.layoutSizingHorizontal = "FILL";

  const daftarLayar = daftarMaster.createInstance();
  layar.appendChild(daftarLayar);
  daftarLayar.layoutSizingHorizontal = "FILL";

  // Baris bawah: info + pagination
  const info = teks("2 tugas belum selesai · Halaman 1 dari 1", FONTS.regular, 14, C.slate500);
  layar.appendChild(info);

  await figma.setCurrentPageAsync(halamanPeta);
  figma.viewport.scrollAndZoomIntoView([peta]);

  figma.notify(
    "Selesai — buka Peta Tailwind untuk spesifikasi per komponen, lalu Layar untuk melihat Todo utuh."
  );
}

main().catch((e) => {
  console.error(e);
  figma.notify("Gagal: " + e.message, { error: true });
});
