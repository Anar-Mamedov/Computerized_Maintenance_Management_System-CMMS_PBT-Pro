import AxiosInstance from "../../../api/http";

/*
 * O-MEGA Dashboard 2.0 uclari (api/OmegaDashboard/*). Hepsi POST'tur ve { status_code, has_error, status, data } doner;
 * is hatasinda da HTTP kodu 200 oldugu icin zarf burada denetlenir ve hata olarak firlatilir. Yanit alanlari PascalCase,
 * dinamik detay satirlarinin anahtarlari camelCase'tir. Tutarlar saf sayidir; para birimi ekranda eklenir.
 *
 * Panel istegi: { baslangicTarihi, bitisTarihi, lokasyonIds } (tarihler "YYYY-MM-DD", bos lokasyonIds = tum lokasyonlar).
 */
const yanitiDenetle = (yanit) => {
  if (yanit?.status_code === 200 && !yanit.has_error) return yanit.data;
  throw new Error(yanit?.status || "OmegaDashboard yaniti alinamadi");
};

const uc = (ad) => (istek) => AxiosInstance.post(`OmegaDashboard/${ad}`, istek).then(yanitiDenetle);

export const kpiKartlariGetir = uc("GetKpiCards");
/** Istek: { yil, lokasyonIds } */
export const aylikMaliyetleriGetir = uc("GetMonthlyCostAnalysis");
export const kontrolOzetiGetir = uc("GetOperationalControlSummary");
/** Panel istegine ek: { sortField, sortDir: "ASC" | "DESC" } */
export const lokasyonPerformansiGetir = uc("GetLocationPerformance");
export const lokasyonPerformansiExcelGetir = uc("GetLocationPerformanceExcel");
export const filoVerimliligiGetir = uc("GetFleetEfficiency");
export const envanterOzetiGetir = uc("GetInventorySummary");
/** Panel istegine ek: { mod: "TIP" | "NEDEN" } */
export const arizaAnaliziGetir = uc("GetFailureAnalysis");
/** Panel istegine ek: { mod: "SURE" | "ADET" } */
export const durusAnaliziGetir = uc("GetDowntimeAnalysis");
/** Panel istegine ek: { topN, sortField, sortDir } */
export const enMaliyetliEkipmanlarGetir = uc("GetTopCostEquipments");
export const enMaliyetliEkipmanlarExcelGetir = uc("GetTopCostEquipmentsExcel");
export const grupAnaliziGetir = uc("GetEquipmentGroupAnalysis");

/**
 * Detay penceresinin bir seviyesi. Istek, tiklanan ogenin NextDrilldown nesnesi + { search, sortField, sortDir, page, pageSize }.
 * Yanit ViewType'a gore dinamik tablo ("table") ya da kayit kartidir ("detail_card").
 */
export const detayGetir = uc("GetDrilldown");
/** Ayni istek; sayfalama uygulanmadan butun satirlar doner (Excel ve yazdirma icin). */
export const detayExcelGetir = uc("GetDrilldownExcel");

/** Lokasyon filtresinin secenekleri. */
export const lokasyonlariGetir = () =>
  AxiosInstance.get("GetLokasyonList").then((yanit) => {
    const liste = Array.isArray(yanit?.data) ? yanit.data : yanit;
    return (Array.isArray(liste) ? liste : []).map((item) => ({ LokasyonID: item.TB_LOKASYON_ID, LokasyonAdi: item.LOK_TANIM ?? "" }));
  });

/**
 * Personel guncelleme ekrani alanlarini personel listesindeki satirdan doldurur (tek kayit ucu yok); satir, Personel Tanimlari
 * listesindeki bicimiyle hazirlanir. Kayit yoksa null.
 */
export const personelSatiriGetir = (id) =>
  AxiosInstance.get("Personel", { params: { atolyeId: undefined } }).then((liste) => {
    const personel = Array.isArray(liste) && liste.find((item) => item.TB_PERSONEL_ID === id);
    if (!personel) return null;
    return {
      ...personel,
      key: personel.TB_PERSONEL_ID,
      code: personel.PRS_PERSONEL_KOD,
      subject: personel.PRS_ISIM,
      workdays: personel.PRS_UNVAN,
      description: personel.PRS_TIP,
      fifthcolumn: personel.PRS_DEPARTMAN,
      sixthcolumn: personel.PRS_LOKASYON,
    };
  });

/** Periyodik bakim guncelleme ekraninin basligi icin kod ve tanimi listedeki satirdan alir. Kayit yoksa null. */
export const bakimSatiriGetir = (id) =>
  AxiosInstance.get(`PeriyodikBakimDetayByBakim?BakimId=${id}`).then((liste) => {
    const bakim = Array.isArray(liste) ? liste[0] : null;
    return bakim ? { key: id, PBK_KOD: bakim.PBK_KOD, PBK_TANIM: bakim.PBK_TANIM } : null;
  });
