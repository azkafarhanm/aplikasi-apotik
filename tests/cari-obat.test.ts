// Tes pencarian nama obat (lib/cari.ts). Tidak butuh database.
// Kasus uji diambil dari uji black-box Sesi 13 (#14): ejaan Inggris yang
// tertulis di kemasan harus tetap menemukan nama obat berejaan Indonesia.
import { describe, expect, it } from "vitest";
import { bentukDasar, namaCocok } from "../lib/cari";

describe("pencarian nama obat", () => {
  it.each([
    ["Parasetamol 500 mg", "paracetamol"],
    ["Parasetamol 500 mg", "PARASETAMOL"],
    ["Setirizin 10 mg", "cetirizine"],
    ["Omeprazol 20 mg", "omeprazole"],
    ["Ketokonazol Krim 2%", "ketoconazole"],
    ["Deksametason 0,5 mg", "dexamethasone"],
    ["Asiklovir Krim 5%", "acyclovir"],
    ["Pirantel Pamoat Sirup 125 mg/5 ml", "pyrantel"],
    ["Loratadin 10 mg", "loratadine"],
    ["Zinc 20 mg", "zinc"],
    ["Ibuprofen 400 mg", "ibu"],
  ])("%s ditemukan dengan kata kunci %s", (nama, kunci) => {
    expect(namaCocok(nama, kunci)).toBe(true);
  });

  it("kata kunci kosong atau spasi saja menampilkan semua obat", () => {
    expect(namaCocok("Oralit", "")).toBe(true);
    expect(namaCocok("Oralit", "   ")).toBe(true);
  });

  it("kata kunci yang tidak ada tetap tidak cocok", () => {
    expect(namaCocok("Parasetamol 500 mg", "amoksisilin")).toBe(false);
    expect(namaCocok("Oralit", "xyz123")).toBe(false);
  });

  it("angka dosis tetap bisa dicari", () => {
    expect(namaCocok("Vitamin A 200.000 IU", "200.000")).toBe(true);
    expect(bentukDasar("  Parasetamol   Tetes ")).toBe("parasetamol tetes");
  });
});
