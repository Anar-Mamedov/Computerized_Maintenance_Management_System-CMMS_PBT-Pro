/** Filtre formunun varsayılanları. Durum: "" (Tümü), AKTIF, YAKLASAN (30 gün), SURESI_DOLDU, PASIF. */
export const SOZLESME_FILTRE_VARSAYILANLARI = { arama: "", firmaIds: [], sozlesmeTipIds: [], lokasyonTanim: "", lokasyonIds: [], durum: "" };

export const SOZLESME_DURUM_FILTRELERI = ["AKTIF", "YAKLASAN", "SURESI_DOLDU", "PASIF"];

const diziMi = (deger) => (Array.isArray(deger) ? deger : []);

/** GetSozlesmeList / GetSozlesmeOzet / GetSozlesmeListExcel filtre gövdesi (sıralama ve sayfa hariç). */
export const sozlesmeFiltreGovdesi = (filtre) => ({
  SearchText: (filtre.arama || "").trim(),
  FirmaIds: diziMi(filtre.firmaIds),
  SozlesmeTipIds: diziMi(filtre.sozlesmeTipIds),
  LokasyonIds: diziMi(filtre.lokasyonIds),
  Durum: filtre.durum || "",
  ExcludeIds: [],
  SadeceBostaOlanlar: false,
});

export const sozlesmeFiltresiVar = (filtre) =>
  Boolean((filtre.arama || "").trim()) || diziMi(filtre.firmaIds).length > 0 || diziMi(filtre.sozlesmeTipIds).length > 0 || diziMi(filtre.lokasyonIds).length > 0 || Boolean(filtre.durum);
