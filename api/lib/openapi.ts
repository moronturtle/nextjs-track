// Spesifikasi OpenAPI untuk semua endpoint. Ditampilkan di /docs lewat Swagger UI
// dan tersedia mentah di /api/openapi.json.
export const spesifikasiOpenApi = {
  openapi: "3.0.3",
  info: {
    title: "API Latihan Todo",
    version: "1.0.0",
    description:
      "API latihan untuk materi pertemuan 07–13. Setiap murid memakai parameter " +
      "`owner` dengan namanya sendiri supaya datanya tidak bercampur. " +
      "Setelah login, `owner` diambil dari token sehingga `?owner=` tidak perlu dikirim.",
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description:
          "Token dari POST /api/auth/login. Kirim sebagai `Authorization: Bearer <token>`.",
      },
    },
    schemas: {
      Todo: {
        type: "object",
        properties: {
          id: { type: "number", example: 1 },
          teks: { type: "string", example: "Belajar dasar fetch" },
          selesai: {
            type: "boolean",
            description: "true jika tugas selesai, false jika belum selesai.",
            example: true,
          },
        },
      },
      DaftarTodos: {
        type: "object",
        properties: {
          todos: {
            type: "array",
            items: { $ref: "#/components/schemas/Todo" },
          },
          total: { type: "number", example: 12 },
          page: { type: "number", example: 1 },
          limit: { type: "number", example: 10 },
          totalHalaman: { type: "number", example: 2 },
        },
      },
      Error: {
        type: "object",
        properties: {
          error: {
            type: "string",
            example: "teks wajib diisi dan minimal 3 karakter",
          },
        },
      },
      SesiToken: {
        type: "object",
        properties: {
          accessToken: {
            type: "string",
            description:
              "JWT umur pendek — kirim sebagai Authorization: Bearer <token>.",
          },
          refreshToken: {
            type: "string",
            description:
              "Token sekali pakai untuk POST /api/auth/refresh. Berotasi — token lama hangus setelah dipakai.",
          },
          nama: { type: "string", example: "budi" },
          expiresIn: {
            type: "number",
            description: "Umur access token dalam detik.",
            example: 900,
          },
          refreshExpiresIn: {
            type: "number",
            description: "Umur refresh token dalam detik — dihitung ulang tiap rotasi.",
            example: 604800,
          },
        },
      },
    },
    parameters: {
      owner: {
        name: "owner",
        in: "query",
        description:
          "Nama pemilik data. Tidak perlu dikirim jika memakai token JWT.",
        schema: { type: "string", example: "budi" },
      },
    },
  },
  paths: {
    "/api/todos": {
      get: {
        summary: "Daftar todo",
        description:
          "Mengambil daftar todo milik owner. Mendukung pagination, pencarian, dan filter status. " +
          "Owner baru memulai dengan daftar kosong — isinya hanya todo yang dibuat oleh pemilik nama itu.",
        parameters: [
          { $ref: "#/components/parameters/owner" },
          {
            name: "page",
            in: "query",
            description: "Nomor halaman, mulai dari 1.",
            schema: { type: "integer", minimum: 1, default: 1 },
          },
          {
            name: "limit",
            in: "query",
            description: "Jumlah item per halaman (maksimal 50).",
            schema: { type: "integer", minimum: 1, maximum: 50, default: 50 },
          },
          {
            name: "q",
            in: "query",
            description: "Cari todo yang teksnya mengandung kata ini.",
            schema: { type: "string" },
          },
          {
            name: "status",
            in: "query",
            description:
              "Gunakan true untuk tugas dengan selesai=true atau false untuk selesai=false. Jika parameter tidak dikirim, API mengirim semua tugas.",
            schema: {
              type: "string",
              enum: ["true", "false"],
            },
          },
        ],
        responses: {
          "200": {
            description: "Daftar todo beserta info pagination.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/DaftarTodos" },
              },
            },
          },
          "400": {
            description: "Parameter tidak valid.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
      post: {
        summary: "Tambah todo",
        parameters: [{ $ref: "#/components/parameters/owner" }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["teks"],
                properties: {
                  teks: {
                    type: "string",
                    minLength: 3,
                    example: "Mengerjakan tugas pertemuan 08",
                  },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Todo baru berhasil dibuat.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Todo" },
              },
            },
          },
          "400": {
            description: "Body tidak valid.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/todos/{id}": {
      get: {
        summary: "Detail satu todo",
        parameters: [
          { $ref: "#/components/parameters/owner" },
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "number" },
          },
        ],
        responses: {
          "200": {
            description: "Data todo.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Todo" },
              },
            },
          },
          "404": {
            description: "Todo tidak ditemukan.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
      patch: {
        summary: "Edit sebagian data todo",
        description:
          "Mengedit `teks`, `selesai`, atau keduanya. Field yang tidak dikirim tetap.",
        parameters: [
          { $ref: "#/components/parameters/owner" },
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "number" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                minProperties: 1,
                properties: {
                  teks: { type: "string", minLength: 3 },
                  selesai: { type: "boolean" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Todo setelah diedit.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Todo" },
              },
            },
          },
          "400": {
            description: "Body tidak valid.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "404": {
            description: "Todo tidak ditemukan.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
      put: {
        summary: "Ganti data todo",
        description:
          "Mengganti seluruh field yang dapat diedit. Body wajib mengirim `teks` dan `selesai`.",
        parameters: [
          { $ref: "#/components/parameters/owner" },
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "number" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["teks", "selesai"],
                properties: {
                  teks: {
                    type: "string",
                    minLength: 3,
                    example: "Belajar Next.js",
                  },
                  selesai: { type: "boolean", example: false },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description:
              "Todo setelah seluruh field yang dapat diedit diganti.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Todo" },
              },
            },
          },
          "400": {
            description: "Body tidak lengkap atau tidak valid.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "404": {
            description: "Todo tidak ditemukan.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
      delete: {
        summary: "Delete todo",
        parameters: [
          { $ref: "#/components/parameters/owner" },
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "number" },
          },
        ],
        responses: {
          "204": {
            description:
              "Todo berhasil di-delete. Respons tidak memiliki body.",
          },
          "404": {
            description: "Todo tidak ditemukan.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/auth/register": {
      post: {
        summary: "Register akun baru",
        description:
          "Membuat akun nama+password lalu langsung membalas sepasang token — " +
          "register sekaligus login. Password disimpan sebagai hash, " +
          "tidak pernah disimpan polos.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nama", "password"],
                properties: {
                  nama: { type: "string", example: "budi" },
                  password: { type: "string", example: "rahasia123" },
                },
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Akun dibuat dan sepasang token diterbitkan.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SesiToken" },
              },
            },
          },
          "400": {
            description: "Validasi gagal (nama/password terlalu pendek).",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "409": {
            description: "Nama sudah dipakai.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Login dengan nama dan password",
        description:
          "Memverifikasi nama+password lalu membalas sepasang token: " +
          "`accessToken` (JWT umur pendek, dikirim di header Authorization) " +
          "dan `refreshToken` (sekali pakai, untuk menukar access token baru). " +
          "Nama di dalam token menjadi owner untuk request berikutnya, jadi " +
          "`?owner=` tidak perlu dikirim lagi.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nama", "password"],
                properties: {
                  nama: { type: "string", example: "budi" },
                  password: { type: "string", example: "rahasia123" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Sepasang token baru dan nama pemiliknya.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SesiToken" },
              },
            },
          },
          "400": {
            description: "Body tidak valid.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "401": {
            description: "Nama atau password salah.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/auth/refresh": {
      post: {
        summary: "Tukar refresh token dengan sepasang token baru",
        description:
          "Menukar refresh token yang masih sah dengan accessToken + refreshToken baru. " +
          "Dua mode didukung: `refreshToken` di body (mode JavaScript) atau cookie " +
          "httpOnly `rt` yang dikirim otomatis browser (mode cookie — cukup `credentials: include`, body boleh kosong). " +
          "Refresh token sekali pakai dan berotasi — memakai token lama yang sudah " +
          "digantikan dijawab 401, supaya token curian ketahuan.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refreshToken"],
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Sepasang token baru (a2 + r2).",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/SesiToken" },
              },
            },
          },
          "400": {
            description: "refreshToken tidak dikirim.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "401": {
            description: "Refresh token tidak valid atau sudah dipakai.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        summary: "Logout dan hapus refresh token",
        description:
          "Menghapus refresh token di server supaya tidak bisa dipakai lagi — " +
          "dari body `{refreshToken}` atau cookie httpOnly `rt`; cookie `rt` di browser ikut dihapus. " +
          "Client tetap wajib menghapus token yang disimpannya.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  refreshToken: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Refresh token dihapus (atau memang tidak dikenal).",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { ok: { type: "boolean", example: true } },
                },
              },
            },
          },
        },
      },
    },
    "/api/auth/me": {
      get: {
        summary: "Profil pemilik token",
        description:
          "Contoh endpoint terproteksi: membalas nama pemilik access token yang " +
          "sah. Tanpa token atau token kedaluwarsa dijawab 401.",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Nama pemilik token.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { nama: { type: "string", example: "budi" } },
                },
              },
            },
          },
          "401": {
            description: "Token tidak valid atau kedaluwarsa.",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
  },
} as const;
