import dayjs from "dayjs";
import { apiTarihi, kodId, sayiVeyaNull } from "../../ortak/bicim";
import { OZEL_ALAN_SAYISI } from "../../ortak/components/OzelAlanlar";

/** Bakım koşullarındaki süreler: her biri gün / saat / dakika olarak ayrı kolon. */
export const SURELER = [
  { onek: "CAS_MUDAHALE_SURESI", anahtar: "mudahaleSuresi" },
  { onek: "CAS_ONARIM_SURESI", anahtar: "onarimSuresi" },
  { onek: "CAS_PARCA_TEMIN_SURESI", anahtar: "parcaTeminSuresi" },
];
export const SURE_PARCALARI = [
  { sonek: "GUN", anahtar: "gun", azami: undefined },
  { sonek: "SAAT", anahtar: "saat", azami: 23 },
  { sonek: "DAKIKA", anahtar: "dakika", azami: 59 },
];
const SURE_ALANLARI = SURELER.flatMap(({ onek }) => SURE_PARCALARI.map(({ sonek }) => `${onek}_${sonek}`));

const METIN_ALANLARI = ["CAS_SOZLESME_NO", "CAS_TANIM", "CAS_REFERANS_NO", "CAS_IMZALAYAN", "CAS_SOZLESME_ACIKLAMA"];
const SAYI_ALANLARI = ["CAS_HATIRLATICI_SURE", "CAS_SOZLESME_BEDELI", "CAS_ODEME_VADESI", "CAS_TESLIM_SURESI", ...SURE_ALANLARI];
const OZEL_ALANLAR = Array.from({ length: OZEL_ALAN_SAYISI }, (_, sira) => `CAS_OZEL_ALAN_${sira + 1}`);

/**
 * GetSozlesmeById kaydını form değerlerine çevirir (yeni kayıtta boş). Kod alanlarında görünen alan etiketle,
 * gizli ...ID alanı ID ile doldurulur (KodIDSelectbox / LokasyonTablo / FirmaTablo deseni).
 */
export function sozlesmeFormunaCevir(sozlesme = {}) {
  const deger = (alan) => sozlesme[alan] ?? "";
  const tarih = (alan) => (sozlesme[alan] ? dayjs(sozlesme[alan]) : null);
  return {
    ...Object.fromEntries(METIN_ALANLARI.map((alan) => [alan, deger(alan)])),
    ...Object.fromEntries(SAYI_ALANLARI.map((alan) => [alan, sozlesme[alan] ?? null])),
    ...Object.fromEntries(OZEL_ALANLAR.map((alan) => [alan, deger(alan)])),
    CAS_BASLANGIC_TARIH: tarih("CAS_BASLANGIC_TARIH"),
    CAS_BITIS_TARIH: tarih("CAS_BITIS_TARIH"),
    CAS_KDV_DAHIL: Boolean(sozlesme.CAS_KDV_DAHIL),
    CAS_PARCA_DAHIL: Boolean(sozlesme.CAS_PARCA_DAHIL),
    firma: kodId(sozlesme.CAS_CARI_ID) ? sozlesme.FIRMA_TANIM : "",
    firmaID: kodId(sozlesme.CAS_CARI_ID),
    sozlesmeTipiID: kodId(sozlesme.CAS_TIP_KOD_ID),
    kategori: kodId(sozlesme.CAS_KATEGORI_KOD_ID) ? sozlesme.KATEGORI : null,
    kategoriID: kodId(sozlesme.CAS_KATEGORI_KOD_ID),
    odemeSekli: kodId(sozlesme.CAS_ODEME_SEKLI_KOD_ID) ? sozlesme.ODEME_SEKLI : null,
    odemeSekliID: kodId(sozlesme.CAS_ODEME_SEKLI_KOD_ID),
    lokasyonTanim: kodId(sozlesme.CAS_LOKASYON_ID) ? sozlesme.LOKASYON : "",
    lokasyonID: kodId(sozlesme.CAS_LOKASYON_ID),
  };
}

/**
 * AddUpdateSozlesme gövdesi. Formda olmayan kolonlar (malzeme tipi, tekil süre alanları, sözleşme içeriği vb.)
 * kaydın kendisinden aynen gönderilir. Para birimi backend'e gönderilmez (sistem para birimi gösterilir);
 * Sözleşme Tarihi ve Otomatik Yenileme dokümana göre formdan kaldırıldı.
 */
export function sozlesmeKayitGovdesi(form, orijinal = {}) {
  return {
    ...orijinal,
    TB_CARI_SOZLESME_ID: orijinal.TB_CARI_SOZLESME_ID || 0,
    ...Object.fromEntries(METIN_ALANLARI.map((alan) => [alan, (form[alan] ?? "").toString().trim()])),
    ...Object.fromEntries(SAYI_ALANLARI.map((alan) => [alan, sayiVeyaNull(form[alan])])),
    ...Object.fromEntries(OZEL_ALANLAR.map((alan) => [alan, form[alan] ?? ""])),
    CAS_BASLANGIC_TARIH: apiTarihi(form.CAS_BASLANGIC_TARIH),
    CAS_BITIS_TARIH: apiTarihi(form.CAS_BITIS_TARIH),
    CAS_KDV_DAHIL: Boolean(form.CAS_KDV_DAHIL),
    CAS_PARCA_DAHIL: Boolean(form.CAS_PARCA_DAHIL),
    CAS_CARI_ID: kodId(form.firmaID),
    CAS_TIP_KOD_ID: kodId(form.sozlesmeTipiID),
    CAS_KATEGORI_KOD_ID: kodId(form.kategoriID),
    CAS_ODEME_SEKLI_KOD_ID: kodId(form.odemeSekliID),
    CAS_LOKASYON_ID: kodId(form.lokasyonID),
  };
}
