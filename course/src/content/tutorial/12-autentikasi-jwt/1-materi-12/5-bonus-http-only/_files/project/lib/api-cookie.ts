// CONTOH sisi client — mode httpOnly.
// Access token disimpan di memori (umurnya pendek); refresh token
// tidak pernah disentuh JavaScript karena ada di cookie httpOnly —
// browser sendiri yang menyimpan dan mengirimkannya.

const API_URL = "http://localhost:3001";

let accessToken: string | null = null; // di memori, bukan cookie/localStorage

export function setAccessToken(token: string | null) {
  accessToken = token;
}

// Refresh sekali saja walau banyak request 401 berbarengan —
// refresh token sekali pakai tidak boleh ditukar dua kali.
let janjiRefresh: Promise<boolean> | null = null;

async function segarkan(): Promise<boolean> {
  janjiRefresh ??= (async () => {
    const res = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      credentials: "include", // cookie rt ikut terkirim — tanpa body
    });
    if (!res.ok) return false;
    const data = await res.json();
    accessToken = data.accessToken;
    return true;
  })().finally(() => {
    janjiRefresh = null;
  });
  return janjiRefresh;
}

export async function kirimRequest(
  alamat: string,
  init?: RequestInit,
): Promise<Response> {
  const headers = {
    ...init?.headers,
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  };

  let res = await fetch(`${API_URL}${alamat}`, {
    ...init,
    credentials: "include",
    headers,
  });

  // Access token kedaluwarsa → cookie rt ditukar otomatis → ulangi sekali.
  if (res.status === 401 && (await segarkan())) {
    res = await fetch(`${API_URL}${alamat}`, {
      ...init,
      credentials: "include",
      headers: { ...headers, Authorization: `Bearer ${accessToken}` },
    });
  }

  return res;
}
