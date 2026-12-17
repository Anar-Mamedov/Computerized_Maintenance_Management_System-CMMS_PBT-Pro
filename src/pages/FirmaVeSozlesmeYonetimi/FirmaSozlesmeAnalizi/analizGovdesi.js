/** Süresi yaklaşanlar paneli gün seçenekleri (doküman 4.2) ve dashboard'un varsayılanı. */
export const YAKLASAN_GUNLER = [30, 60, 90];
export const VARSAYILAN_YAKLASAN_GUN = 30;

export const ANALIZ_FILTRE_VARSAYILANLARI = { firmaIds: [], lokasyonTanim: "", lokasyonIds: [], sozlesmeTipIds: [] };

const diziMi = (deger) => (Array.isArray(deger) ? deger : []);

/** Tüm analiz uçlarının ortak filtre modeli (YaklasanGun hariç). */
export const analizFiltreGovdesi = (filtre) => ({
  FirmaIds: diziMi(filtre.firmaIds),
  LokasyonIds: diziMi(filtre.lokasyonIds),
  SozlesmeTipIds: diziMi(filtre.sozlesmeTipIds),
});

/** KPI kartları: KartTipi (GetKartSozlesmeList) ya da firma listesi (GetAktifSozlesmeliFirmalar). */
export const KPI_KARTLARI = {
  FIRMA: "aktifFirmalar",
  TUMU: "tumSozlesmeler",
  AKTIF: "aktifSozlesmeler",
  YAKLASAN: "yaklasanSozlesmeler",
  SURESI_DOLDU: "suresiDolanlar",
};
