import { kodId, sayiVeyaNull } from "../../ortak/bicim";
import { OZEL_ALAN_SAYISI } from "../../ortak/components/OzelAlanlar";

/** Firma Rolleri kutuları (tasarımdaki sıra) ve karşılık gelen kolonlar. */
export const FIRMA_ROLLERI = [
  { alan: "CAR_TASERON", anahtar: "taseron" },
  { alan: "CAR_TEDARIKCI", anahtar: "tedarikci" },
  { alan: "CAR_MUSTERI", anahtar: "musteri" },
  { alan: "CAR_NAKLIYECI", anahtar: "nakliyeci" },
  { alan: "CAR_SERVIS", anahtar: "servis" },
  { alan: "CAR_SUBE", anahtar: "sube" },
  { alan: "CAR_DIGER", anahtar: "diger" },
];

const METIN_ALANLARI = ["CAR_KOD", "CAR_TANIM", "CAR_MUHASEBE_KOD", "CAR_ULKE", "CAR_SEHIR", "CAR_ILCE", "CAR_POSTA_KOD", "CAR_ADRES", "CAR_TEL1", "CAR_GSM", "CAR_EMAIL", "CAR_WEB", "CAR_ACIKLAMA"];
const OZEL_ALANLAR = Array.from({ length: OZEL_ALAN_SAYISI }, (_, sira) => `CAR_OZEL_ALAN_${sira + 1}`);

export const bosIlgiliKisi = () => ({ TB_CARI_ILGILI_ID: 0, CRI_TANIM: "", CRI_UNVAN: "", CRI_DEPARTMAN: "", CRI_TELEFON: "", CRI_DAHILI: "", CRI_EMAIL: "" });

/**
 * API kaydını (GetFirmaById + GetFirmaIlgiliKisiList) form değerlerine çevirir. Kod alanlarında görünen alan
 * etiketle, gizli ...ID alanı ID ile doldurulur (KodIDSelectbox / LokasyonTablo deseni). Yeni kayıtta `firma` boştur.
 */
export function firmaFormunaCevir(firma = {}, kisiler = []) {
  const deger = (alan) => firma[alan] ?? "";
  return {
    ...Object.fromEntries(METIN_ALANLARI.map((alan) => [alan, deger(alan)])),
    ...Object.fromEntries(OZEL_ALANLAR.map((alan) => [alan, deger(alan)])),
    ...Object.fromEntries(FIRMA_ROLLERI.map(({ alan }) => [alan, Boolean(firma[alan])])),
    CAR_AKTIF: firma.TB_CARI_ID ? Boolean(firma.CAR_AKTIF) : true,
    firmaTipi: kodId(firma.CAR_TIP_KOD_ID) ? firma.FIRMA_TIPI : null,
    firmaTipiID: kodId(firma.CAR_TIP_KOD_ID),
    sektor: kodId(firma.CAR_SEKTOR_KOD_ID) ? firma.SEKTOR : null,
    sektorID: kodId(firma.CAR_SEKTOR_KOD_ID),
    lokasyonTanim: kodId(firma.CAR_LOKASYON_ID) ? firma.LOKASYON : "",
    lokasyonID: kodId(firma.CAR_LOKASYON_ID),
    CAR_TERMIN_SURE: firma.CAR_TERMIN_SURE ?? null,
    ilgiliKisiler: kisiler.map((kisi) => ({ ...bosIlgiliKisi(), ...kisi })),
  };
}

/**
 * Form değerlerinden AddUpdateFirma gövdesi. Formda olmayan kolonlar (bölge, vergi, kredi limiti vb.) kaydın
 * kendisinden aynen geri gönderilir ki güncelleme onları silmesin. İlgili kişiler aynı istekte senkronize edilir.
 */
export function firmaKayitGovdesi(form, orijinal = {}) {
  const firmaId = orijinal.TB_CARI_ID || 0;
  return {
    ...orijinal,
    TB_CARI_ID: firmaId,
    ...Object.fromEntries(METIN_ALANLARI.map((alan) => [alan, (form[alan] ?? "").toString().trim()])),
    ...Object.fromEntries(OZEL_ALANLAR.map((alan) => [alan, form[alan] ?? ""])),
    ...Object.fromEntries(FIRMA_ROLLERI.map(({ alan }) => [alan, Boolean(form[alan])])),
    CAR_AKTIF: Boolean(form.CAR_AKTIF),
    CAR_TIP_KOD_ID: kodId(form.firmaTipiID),
    CAR_SEKTOR_KOD_ID: kodId(form.sektorID),
    CAR_LOKASYON_ID: kodId(form.lokasyonID),
    CAR_TERMIN_SURE: sayiVeyaNull(form.CAR_TERMIN_SURE),
    IlgiliKisiler: (form.ilgiliKisiler || []).map((kisi) => ({
      TB_CARI_ILGILI_ID: kisi.TB_CARI_ILGILI_ID || 0,
      CRI_CARI_ID: firmaId,
      CRI_TANIM: (kisi.CRI_TANIM || "").trim(),
      CRI_UNVAN: kisi.CRI_UNVAN || "",
      CRI_DEPARTMAN: kisi.CRI_DEPARTMAN || "",
      CRI_TELEFON: kisi.CRI_TELEFON || "",
      CRI_DAHILI: kisi.CRI_DAHILI || "",
      CRI_EMAIL: kisi.CRI_EMAIL || "",
    })),
  };
}
