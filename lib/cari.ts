// Pencarian nama obat yang tahan beda ejaan (temuan uji black-box Sesi 13, #14).
//
// Nama obat di ApotikKu memakai ejaan Indonesia ("Parasetamol", "Setirizin",
// "Omeprazol"), sedangkan banyak orang mengetik ejaan Inggris yang tertulis di
// kemasan ("paracetamol", "cetirizine", "omeprazole"). Sebelumnya pencarian
// "paracetamol" menghasilkan 0 obat padahal Parasetamol ada.
//
// Caranya: kata kunci dan nama obat sama-sama diubah ke "bentuk dasar" dulu,
// baru dibandingkan. Ibaratnya dua orang menulis nama yang sama dengan ejaan
// berbeda, lalu keduanya dibacakan dengan lafal yang sama. File ini tidak
// memakai kode server, jadi aman dipakai di Katalog maupun layar Jual.

/**
 * Mengubah teks ke bentuk dasar untuk dibandingkan.
 * Contoh: "Paracetamol" → "parasetamol", "Cetirizine" → "setirizin".
 */
export function bentukDasar(teks: string): string {
  return teks
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // huruf beraksen → huruf biasa
    .replace(/ph/g, "f") // phenol → fenol
    .replace(/th/g, "t") // methyl → metil
    .replace(/c(?=[eiy])/g, "s") // paracetamol → parasetamol
    .replace(/c/g, "k") // ketoconazole → ketokonazole
    .replace(/x/g, "ks") // dexamethasone → deksametasone
    .replace(/y/g, "i") // pyrantel → pirantel
    .replace(/e\b/g, "") // omeprazole → omeprazol (huruf e di akhir kata)
    .replace(/\s+/g, " ")
    .trim();
}

/** true bila nama obat memuat kata kunci, tanpa peduli beda ejaan di atas. */
export function namaCocok(nama: string, kataKunci: string): boolean {
  const kunci = bentukDasar(kataKunci);
  return kunci === "" || bentukDasar(nama).includes(kunci);
}
