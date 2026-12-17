export const SOZLESME_LISTE_YOLU = "/firmaSozlesme";
export const YENI_SOZLESME = "yeni";
/** Detay, liste ile aynı rotada sorgu parametresiyle açılır; menü seçimi ve breadcrumb "Firma Sözleşmeleri"nde kalır. */
export const SOZLESME_PARAMETRESI = "sozlesme";

/** Sözleşme detay ekranının adresi; `sekme` açılacak sekme. */
export const sozlesmeDetayYolu = (sozlesmeId, { sekme } = {}) => {
  const parametreler = new URLSearchParams({ [SOZLESME_PARAMETRESI]: String(sozlesmeId) });
  if (sekme) parametreler.set("sekme", sekme);
  return `${SOZLESME_LISTE_YOLU}?${parametreler.toString()}`;
};
