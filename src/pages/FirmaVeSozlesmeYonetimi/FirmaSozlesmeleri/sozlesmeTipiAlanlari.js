/**
 * Sözleşme tipinin 11 zorunlu alan bayrağı (TB_CARI_SOZLESME_TIPI) ve sözleşme formundaki karşılıkları
 * (dokümandaki Zorunlu Alan Eşleştirme Tablosu). `alanlar`dan biri dolu ise alan dolu sayılır.
 */
export const ZORUNLU_ALAN_BAYRAKLARI = [
  { bayrak: "CST_KATEGORI_KOD_ID", anahtar: "kategori", alanlar: ["kategoriID"] },
  { bayrak: "CST_SOZLESME_BEDELI", anahtar: "sozlesmeBedeli", alanlar: ["CAS_SOZLESME_BEDELI"] },
  { bayrak: "CST_REFERANS_NO", anahtar: "referansNo", alanlar: ["CAS_REFERANS_NO"] },
  { bayrak: "CST_LOKASYON_ID", anahtar: "lokasyon", alanlar: ["lokasyonID"] },
  { bayrak: "CST_MUDAHALE_SURESI", anahtar: "mudahaleSuresi", alanlar: ["CAS_MUDAHALE_SURESI_GUN", "CAS_MUDAHALE_SURESI_SAAT", "CAS_MUDAHALE_SURESI_DAKIKA"] },
  { bayrak: "CST_ONARIM_SURESI", anahtar: "onarimSuresi", alanlar: ["CAS_ONARIM_SURESI_GUN", "CAS_ONARIM_SURESI_SAAT", "CAS_ONARIM_SURESI_DAKIKA"] },
  { bayrak: "CST_PARCA_TEMIN_SURESI", anahtar: "parcaTeminSuresi", alanlar: ["CAS_PARCA_TEMIN_SURESI_GUN", "CAS_PARCA_TEMIN_SURESI_SAAT", "CAS_PARCA_TEMIN_SURESI_DAKIKA"] },
  { bayrak: "CST_IMZALAYAN", anahtar: "imzalayan", alanlar: ["CAS_IMZALAYAN"] },
  { bayrak: "CST_TESLIM_SURESI", anahtar: "teslimSuresi", alanlar: ["CAS_TESLIM_SURESI"] },
  { bayrak: "CST_ODEME_SEKLI_KOD_ID", anahtar: "odemeSekli", alanlar: ["odemeSekliID"] },
  { bayrak: "CST_ODEME_VADESI", anahtar: "odemeVadesi", alanlar: ["CAS_ODEME_VADESI"] },
];

const doluMu = (deger) => deger !== null && deger !== undefined && deger !== "" && !(typeof deger === "number" && Number.isNaN(deger));

/** Seçili tipin zorunlu kıldığı bayraklar ({ CST_...: true }). */
export const zorunluBayraklar = (tip) => Object.fromEntries(ZORUNLU_ALAN_BAYRAKLARI.map(({ bayrak }) => [bayrak, Boolean(tip?.[bayrak])]));

/** Formda boş kalan zorunlu alanların çeviri anahtarları (backend'in de yaptığı kontrolün önden gösterimi). */
export const eksikZorunluAlanlar = (tip, degerler) =>
  ZORUNLU_ALAN_BAYRAKLARI.filter(({ bayrak, alanlar }) => tip?.[bayrak] && !alanlar.some((alan) => doluMu(degerler[alan]))).map(({ anahtar }) => anahtar);
