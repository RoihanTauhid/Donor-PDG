/**
 * Utility untuk memformat tanggal ke format Bahasa Indonesia
 * Contoh input: "2026-11-13" atau Date/ISO string
 * Hasil output: "13 November 2026"
 */
export function formatIndonesianDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "-";

  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  if (typeof dateInput === "string") {
    const trimmed = dateInput.trim();

    // Jika sudah berformat nama bulan Bahasa Indonesia (misal: "13 November 2026")
    const alreadyIndonesian = months.some((m) => trimmed.includes(m));
    if (alreadyIndonesian) {
      return trimmed;
    }

    // Tangani format YYYY-MM-DD
    const isoDateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoDateMatch) {
      const year = parseInt(isoDateMatch[1], 10);
      const monthIdx = parseInt(isoDateMatch[2], 10) - 1;
      const day = parseInt(isoDateMatch[3], 10);

      if (!isNaN(year) && monthIdx >= 0 && monthIdx < 12 && !isNaN(day)) {
        return `${day} ${months[monthIdx]} ${year}`;
      }
    }

    // Tangani format DD/MM/YYYY atau DD-MM-YYYY
    const dmyMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (dmyMatch) {
      const day = parseInt(dmyMatch[1], 10);
      const monthIdx = parseInt(dmyMatch[2], 10) - 1;
      const year = parseInt(dmyMatch[3], 10);

      if (!isNaN(year) && monthIdx >= 0 && monthIdx < 12 && !isNaN(day)) {
        return `${day} ${months[monthIdx]} ${year}`;
      }
    }
  }

  // Fallback ke objek Date
  try {
    const d = new Date(dateInput);
    if (!isNaN(d.getTime())) {
      const day = d.getDate();
      const month = months[d.getMonth()];
      const year = d.getFullYear();
      return `${day} ${month} ${year}`;
    }
  } catch {
    // Biarkan mengembalikan string asli jika parsing gagal
  }

  return String(dateInput);
}

