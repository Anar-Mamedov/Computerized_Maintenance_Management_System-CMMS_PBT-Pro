/**
 * Backend'in DURUM metinleri (firma için CAR_AKTIF'ten türetilen Aktif / Pasif dahil): renk tonu, analiz grafiğindeki
 * renk ve çeviri anahtarı. Pasif, tasarımdaki "Taslak"ın yerini aldığı için onun mor rengini kullanır (doküman).
 */
export const DURUMLAR = {
  Aktif: { ton: "success", renk: "var(--fs-success)", anahtar: "firmaSozlesme.durum.aktif" },
  Pasif: { ton: "neutral", renk: "var(--fs-purple)", anahtar: "firmaSozlesme.durum.pasif" },
  "Süresi Doldu": { ton: "danger", renk: "var(--fs-danger)", anahtar: "firmaSozlesme.durum.suresiDoldu" },
};

/** Durum metninin ekranda gösterilecek (çevrilmiş) hali; bilinmeyen durum olduğu gibi döner. */
export const durumEtiketi = (deger, t) => (DURUMLAR[deger] ? t(DURUMLAR[deger].anahtar) : deger || "—");
