/** Filtre formunun varsayılanları ("Durum: Tümü" = -1). */
export const FIRMA_FILTRE_VARSAYILANLARI = { arama: "", firmaTipIds: [], lokasyonTanim: "", lokasyonIds: [], sektorIds: [], durum: -1 };

const diziMi = (deger) => (Array.isArray(deger) ? deger : []);

/**
 * GetFirmaList / GetFirmaListExcel filtre gövdesi (sıralama ve sayfa hariç). Liste ve Excel aynı gövdeyi kullanır.
 * Durum: null (Tümü), 1 (Aktif), 0 (Pasif).
 */
export const firmaFiltreGovdesi = (filtre) => ({
  SearchText: (filtre.arama || "").trim(),
  FirmaTipIds: diziMi(filtre.firmaTipIds),
  LokasyonIds: diziMi(filtre.lokasyonIds),
  SektorIds: diziMi(filtre.sektorIds),
  Durum: filtre.durum === -1 || filtre.durum === undefined ? null : filtre.durum,
});

/** Herhangi bir filtre varsayılandan farklı mı (Filtreler düğmesindeki nokta). */
export const firmaFiltresiVar = (filtre) =>
  Boolean((filtre.arama || "").trim()) || diziMi(filtre.firmaTipIds).length > 0 || diziMi(filtre.lokasyonIds).length > 0 || diziMi(filtre.sektorIds).length > 0 || filtre.durum !== -1;
