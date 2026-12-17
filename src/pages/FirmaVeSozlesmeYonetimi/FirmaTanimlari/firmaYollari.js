export const FIRMA_LISTE_YOLU = "/firmaTanimlari";
export const YENI_FIRMA = "yeni";
/** Detay, liste ile aynı rotada sorgu parametresiyle açılır; menü seçimi ve breadcrumb "Firma Tanımları"nda kalır. */
export const FIRMA_PARAMETRESI = "firma";

/** Firma detay ekranının adresi; `sekme` açılacak sekme, `aktif` sözleşmeler sekmesinde "Yalnız aktif". */
export const firmaDetayYolu = (firmaId, { sekme, aktif } = {}) => {
  const parametreler = new URLSearchParams({ [FIRMA_PARAMETRESI]: String(firmaId) });
  if (sekme) parametreler.set("sekme", sekme);
  if (aktif) parametreler.set("aktif", "1");
  return `${FIRMA_LISTE_YOLU}?${parametreler.toString()}`;
};
