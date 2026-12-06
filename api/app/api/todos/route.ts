import { ownerDari } from "@/lib/auth";
import { jsonDenganCors, preflight } from "@/lib/cors";
import { daftarTodos, tambahTodo } from "@/lib/store";
import type { StatusTodo } from "@/lib/types";

export async function GET(request: Request) {
  const owner = await ownerDari(request);
  const url = new URL(request.url);

  const nilaiStatus = url.searchParams.get("status");
  if (nilaiStatus !== null && nilaiStatus !== "true" && nilaiStatus !== "false") {
    return jsonDenganCors(
      request,
      { error: "status harus berupa true atau false" },
      { status: 400 },
    );
  }
  const status: StatusTodo | undefined = nilaiStatus ?? undefined;

  const page = Number(url.searchParams.get("page") ?? 1);
  const limit = Number(url.searchParams.get("limit") ?? 50);
  if (!Number.isInteger(page) || page < 1) {
    return jsonDenganCors(
      request,
      { error: "page harus berupa bilangan bulat mulai dari 1" },
      { status: 400 },
    );
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    return jsonDenganCors(
      request,
      { error: "limit harus berupa bilangan bulat dari 1 sampai 50" },
      { status: 400 },
    );
  }
  const q = url.searchParams.get("q")?.trim() ?? "";

  const hasil = await daftarTodos(owner, {
    q,
    status,
    page,
    limit,
  });

  return jsonDenganCors(request, hasil);
}

export async function POST(request: Request) {
  const owner = await ownerDari(request);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonDenganCors(
      request,
      { error: 'Body harus berupa JSON, misalnya {"teks": "Belajar fetch"}' },
      { status: 400 },
    );
  }

  const teks =
    typeof body === "object" &&
    body !== null &&
    "teks" in body &&
    typeof body.teks === "string"
      ? body.teks.trim()
      : "";

  if (teks.length < 3) {
    return jsonDenganCors(
      request,
      { error: "teks wajib diisi dan minimal 3 karakter" },
      { status: 400 },
    );
  }

  const todo = await tambahTodo(owner, teks);
  return jsonDenganCors(request, todo, { status: 201 });
}

export async function OPTIONS(request: Request) {
  return preflight(request);
}
