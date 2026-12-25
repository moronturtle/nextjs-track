---
type: lesson
title: "Pertemuan 13 — Membaca OpenAPI"
template: baca
previews: false
terminal: false
focus: /project/contoh-openapi.json
---

# Pertemuan 13 — Membaca dokumentasi API

Di pertemuan sebelumnya, kita memakai API latihan yang sudah dijelaskan di materi. Saat membuat aplikasi, kamu mungkin perlu memakai API lain. Dokumentasi API membantu kamu tahu alamat yang harus dipanggil, data yang perlu dikirim, dan jawaban yang akan diterima.

## Apa itu OpenAPI?

**OpenAPI** adalah format standar untuk menulis panduan API agar bisa dibaca manusia maupun alat komputer. Panduan ini mencatat alamat, cara meminta data, data yang perlu dikirim, dan kemungkinan jawaban server.

Satu alamat API untuk satu pekerjaan disebut **endpoint**. Contohnya, `GET /api/todos` meminta daftar tugas dan `POST /api/todos` mengirim tugas baru. `GET` dan `POST` disebut **method**; method memberi tahu server jenis pekerjaan yang diminta.

OpenAPI bisa ditulis dalam format JSON atau YAML. Keduanya hanya cara menulis dokumen yang sama — bukan program yang dijalankan.

## Siapa yang menulis OpenAPI?

Developer backend biasanya menulis atau membuat dokumen OpenAPI dari kode API, karena mereka membuat alamat dan aturan server. Di tim, developer frontend memakai dokumen yang sama untuk mengetahui cara meminta data. Developer frontend tidak harus membuat seluruh dokumen OpenAPI, tetapi perlu tahu cara membacanya dan boleh membantu memperbaruinya bersama tim.

Anggap dokumen OpenAPI seperti daftar kesepakatan antara frontend dan backend: alamat mana yang tersedia, apa yang harus dikirim, dan apa jawaban yang akan diterima.

## Membuka OpenAPI API latihan

Di panel **File**, buka `project/contoh-openapi.json`. File itu berisi contoh dokumen OpenAPI API Todo untuk dibaca sambil mengikuti penjelasan di bawah.

API latihan menyediakan dokumen OpenAPI dalam format JSON di alamat ini. Buka alamat berikut untuk melihat panduannya:

```text
https://nextjs-track-api.vercel.app/api/openapi.json
```

Salin alamat tersebut ke browser untuk melihat dokumen mentahnya. Untuk melihat versi yang lebih mudah dibaca dan mencoba API, buka halaman Swagger UI di lesson berikutnya: `https://nextjs-track-api.vercel.app/docs`. Kamu tidak perlu membuat file OpenAPI sendiri untuk memakai API latihan ini.

Kalau tim memberimu file bernama `openapi.yml` atau `openapi.yaml`, **jangan jalankan file itu seperti program**. Buka [Swagger Editor](https://editor.swagger.io), hapus contoh bawaan di panel kiri, lalu tempel isi file tersebut. Panel kanan akan menampilkan dokumentasinya. Cara ini hanya menampilkan panduan; untuk mencoba permintaan, server API harus berjalan dan alamat servernya harus disediakan di dokumen atau alat tersebut.

## Bagian yang perlu kamu kenali

Cuplikan berikut diringkas agar mudah dibaca. Tanda `...` berarti ada bagian lain yang tidak ditampilkan.

```json
{
  "openapi": "3.0.3",
  "info": { "title": "API Latihan Todo", "version": "1.0.0" },
  "paths": {
    "/api/todos": {
      "get": {
        "summary": "Daftar todo",
        "parameters": [
          { "name": "owner", "in": "query", "schema": { "type": "string" } },
          { "name": "q", "in": "query", "schema": { "type": "string" } },
          { "name": "status", "in": "query", "schema": { "type": "string", "enum": ["semua", "belum", "selesai"] } },
          { "name": "page", "in": "query", "schema": { "type": "number" } }
        ],
        "responses": {
          "200": { "description": "Daftar todo dalam satu halaman", ... }
        }
      },
      "post": {
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": ["teks"],
                "properties": { "teks": { "type": "string" } }
              }
            }
          }
        },
        "responses": {
          "201": { "description": "Todo berhasil dibuat" },
          "400": { "description": "Validasi gagal" }
        }
      }
    }
  },
  "components": {
    "schemas": {
      "Todo": {
        "properties": {
          "id": { "type": "number" },
          "teks": { "type": "string" },
          "selesai": { "type": "boolean" }
        }
      }
    }
  }
}
```

Cara membacanya:

| Bagian                                          | Yang bisa kamu cari                                               |
| ----------------------------------------------- | ----------------------------------------------------------------- |
| `paths` → `"/api/todos"` → `get`/`post`         | Alamat apa yang tersedia dan pekerjaan apa yang dilakukan?       |
| `parameters`                                    | Nilai tambahan apa yang bisa dikirim? Apakah pilihannya dibatasi? |
| `requestBody` → `schema`                        | Data JSON apa yang harus dikirim?                                 |
| `responses` → `200`/`201`/`400`/`404`           | Jawaban apa yang mungkin diberikan server?                       |
| `components` → `schemas`                        | Apa saja isi data `Todo`?                                         |
| `components` → `securitySchemes` → `bearerAuth` | Bagaimana cara mengirim token?                                    |

`"$ref": "#/components/schemas/Todo"` berarti bagian itu memakai bentuk data `Todo` yang dijelaskan di `components`. Jadi bentuk data yang sama tidak perlu ditulis berulang kali.

Parameter juga memberi tahu di mana nilainya dikirim. Contohnya, `owner` dikirim di bagian query alamat, seperti `?owner=budi`. Sementara itu, `id` pada `/api/todos/{id}` menjadi bagian alamat, seperti `/api/todos/5`.

## Kenapa dokumentasi ini berguna?

- Kamu bisa melihat data yang perlu dikirim sebelum menulis kode frontend.
- Developer frontend dan backend bisa memakai panduan yang sama.
- Swagger UI bisa membaca dokumen OpenAPI lalu menampilkan halaman untuk mencoba API.

## Buktikan sendiri

Buka `https://nextjs-track-api.vercel.app/api/openapi.json` di browser. Cari `paths` → `/api/todos/{id}` → `patch`. Lihat `requestBody`. Bagian itu menjelaskan bahwa permintaan boleh mengirim `teks`, `selesai`, atau keduanya. Cocokkan dengan data yang dikirim fungsi `ubahTodo`.

## Ringkasan

- ✅ OpenAPI adalah dokumen panduan API, bukan program yang harus dijalankan.
- ✅ Developer frontend membaca OpenAPI untuk mengetahui cara meminta data; developer backend biasanya menulis atau membuat dokumennya.
- ✅ `paths` berisi alamat API; `parameters` dan `requestBody` menjelaskan data yang dikirim.
- ✅ `responses` menjelaskan jawaban server; `schemas` menjelaskan bentuk data.
- ✅ `bearerAuth` menjelaskan cara mengirim token lewat header `Authorization`.

Dokumen JSON dan YAML mudah dibaca alat komputer, tetapi bentuknya bisa terasa padat bagi kita. Berikutnya kita buka Swagger UI, halaman yang menampilkan panduan itu dengan lebih rapi dan menyediakan tombol untuk mencoba API.
