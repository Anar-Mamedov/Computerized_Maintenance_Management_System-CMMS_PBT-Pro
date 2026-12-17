import AxiosInstance from "../../../api/http";

/**
 * Firma ve Sözleşmeler modülünün tüm API çağrıları (Frontend API Entegrasyon Dökümanı). Yalnızca yeni
 * api/FirmaYonetim ve api/SozlesmeYonetim uçları kullanılır; eski FirmaController uçlarına gidilmez.
 */

/** `has_error` dönen ya da HTTP hatasıyla biten istekler. `status` backend'in kullanıcıya gösterilecek mesajıdır. */
export class FsApiHatasi extends Error {
  constructor(mesaj, durumKodu, eksikAlanlar) {
    super(mesaj || "");
    this.durumKodu = durumKodu ?? null;
    this.eksikAlanlar = Array.isArray(eksikAlanlar) ? eksikAlanlar : [];
  }
}

async function istek(cagri) {
  let yanit;
  try {
    yanit = await cagri;
  } catch (hata) {
    const govde = hata?.response?.data;
    throw new FsApiHatasi(govde?.status || govde?.Message || "", govde?.status_code ?? hata?.response?.status, govde?.missing_fields);
  }
  if (yanit?.has_error === true) throw new FsApiHatasi(yanit.status, yanit.status_code, yanit.missing_fields);
  return yanit;
}

/** Bildirimde gösterilecek metin: backend mesajı, yoksa genel hata metni. */
export const hataMetni = (hata, t) => (hata instanceof FsApiHatasi && hata.message ? hata.message : t("firmaSozlesme.genelHata"));

// 1. Firmalar
export const firmaListesiGetir = (govde) => istek(AxiosInstance.post("FirmaYonetim/GetFirmaList", govde));
export const firmaExcelGetir = (govde) => istek(AxiosInstance.post("FirmaYonetim/GetFirmaListExcel", govde));
export const firmaDurumuGuncelle = (ids, aktif) => istek(AxiosInstance.post("FirmaYonetim/UpdateFirmaDurum", { Ids: ids, Aktif: aktif }));
export const firmaSil = (ids) => istek(AxiosInstance.post("FirmaYonetim/DeleteFirma", ids));
export const firmaGetir = (id) => istek(AxiosInstance.get(`FirmaYonetim/GetFirmaById?id=${id}`));
export const firmaKaydet = (govde) => istek(AxiosInstance.post("FirmaYonetim/AddUpdateFirma", govde));
export const ilgiliKisileriGetir = (firmaId) => istek(AxiosInstance.get(`FirmaYonetim/GetFirmaIlgiliKisiList?firmaId=${firmaId}`));
export const firmaSozlesmeleriniGetir = (firmaId, yalnizAktif) =>
  istek(AxiosInstance.get(`FirmaYonetim/GetFirmaSozlesmeList?firmaId=${firmaId}&yalnizAktif=${yalnizAktif ? "true" : "false"}`));

// 2. Sözleşmeler
export const sozlesmeOzetiGetir = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/GetSozlesmeOzet", govde));
export const sozlesmeListesiGetir = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/GetSozlesmeList", govde));
export const sozlesmeExcelGetir = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/GetSozlesmeListExcel", govde));
export const sozlesmeSil = (ids) => istek(AxiosInstance.post("SozlesmeYonetim/DeleteSozlesme", ids));
export const sozlesmeGetir = (id) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeById?id=${id}`));
export const sozlesmeKaydet = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/AddUpdateSozlesme", govde));
export const sozlesmeleriFirmayaBagla = (firmaId, sozlesmeIds) => istek(AxiosInstance.post("SozlesmeYonetim/BaglaFirma", { FirmaId: firmaId, SozlesmeIds: sozlesmeIds }));

export const kosullariGetir = (sozlesmeId) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeKosulList?sozlesmeId=${sozlesmeId}`));
export const kosulKaydet = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/AddUpdateSozlesmeKosul", govde));
export const kosullariSil = (ids) => istek(AxiosInstance.post("SozlesmeYonetim/DeleteSozlesmeKosul", ids));

export const ekipmanlariGetir = (sozlesmeId) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeEkipmanList?sozlesmeId=${sozlesmeId}`));
export const ekipmanEkle = (sozlesmeId, makineIds) => istek(AxiosInstance.post("SozlesmeYonetim/AddSozlesmeEkipman", { SozlesmeId: sozlesmeId, MakineIds: makineIds }));
export const ekipmanlariCikar = (ids) => istek(AxiosInstance.post("SozlesmeYonetim/DeleteSozlesmeEkipman", ids));

export const islemGecmisiniGetir = (sozlesmeId) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeLogList?sozlesmeId=${sozlesmeId}`));

// 3. Sözleşme tipi tanımları
export const sozlesmeTipleriniGetir = (sadeceAktif) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeTipiList?sadeceAktif=${sadeceAktif ? "true" : "false"}`));
export const sozlesmeTipiGetir = (id) => istek(AxiosInstance.get(`SozlesmeYonetim/GetSozlesmeTipiById?id=${id}`));
export const sozlesmeTipiKaydet = (govde) => istek(AxiosInstance.post("SozlesmeYonetim/AddUpdateSozlesmeTipi", govde));
export const sozlesmeTipiSil = (ids) => istek(AxiosInstance.post("SozlesmeYonetim/DeleteSozlesmeTipi", ids));

// 4. Firma ve sözleşme analizleri (tüm uçlar { FirmaIds, LokasyonIds, SozlesmeTipIds, YaklasanGun } alır)
export const analizGetir = (govde) => istek(AxiosInstance.post("FirmaSozlesmeAnaliz/GetAnaliz", govde));
export const suresiYaklasanlariGetir = (govde) => istek(AxiosInstance.post("FirmaSozlesmeAnaliz/GetSuresiYaklasanlar", govde));
export const aktifSozlesmeliFirmalariGetir = (govde) => istek(AxiosInstance.post("FirmaSozlesmeAnaliz/GetAktifSozlesmeliFirmalar", govde));
export const kartSozlesmeleriniGetir = (govde) => istek(AxiosInstance.post("FirmaSozlesmeAnaliz/GetKartSozlesmeList", govde));
