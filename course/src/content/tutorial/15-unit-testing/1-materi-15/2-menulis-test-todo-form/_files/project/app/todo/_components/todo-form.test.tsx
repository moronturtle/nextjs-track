import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "./todo-form";

describe("TodoForm", () => {
  it("tidak mengirim teks yang kurang dari tiga karakter", async () => {
    const saatTambah = vi.fn(async (_teks: string) => {});
    const user = userEvent.setup();
    render(<TodoForm saatTambah={saatTambah} />);

    await user.type(screen.getByPlaceholderText("Tugas baru..."), "ab");
    await user.click(screen.getByRole("button", { name: "Tambah" }));

    expect(saatTambah).not.toHaveBeenCalled();
  });

  it("mengirim teks yang sudah dirapikan lalu mengosongkan input", async () => {
    const saatTambah = vi.fn(async (_teks: string) => {});
    const user = userEvent.setup();
    render(<TodoForm saatTambah={saatTambah} />);
    const input = screen.getByPlaceholderText("Tugas baru...");

    await user.type(input, "  Belajar Next.js  ");
    await user.click(screen.getByRole("button", { name: "Tambah" }));

    expect(saatTambah).toHaveBeenCalledWith("Belajar Next.js");
    await waitFor(() => expect(input).toHaveValue(""));
  });

  it("menampilkan pesan jika penyimpanan gagal", async () => {
    const saatTambah = vi.fn(async (_teks: string) => {
      throw new Error("server gagal");
    });
    const user = userEvent.setup();
    render(<TodoForm saatTambah={saatTambah} />);

    await user.type(screen.getByPlaceholderText("Tugas baru..."), "Belajar Next.js");
    await user.click(screen.getByRole("button", { name: "Tambah" }));

    expect(
      await screen.findByText("Gagal menyimpan tugas ke server. Coba lagi."),
    ).toBeInTheDocument();
  });
});
