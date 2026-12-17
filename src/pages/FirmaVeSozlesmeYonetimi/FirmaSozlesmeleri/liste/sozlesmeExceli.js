import { tabloyuExceleYaz } from "../../../../utils/tabloExceli";
import { kalanGunMetni, tarihMetni } from "../../ortak/bicim";

/** GetSozlesmeListExcel satırlarını Excel'e yazar; seçili kayıt varsa yalnız onlar yazılır. Bedel ham sayı yazılır. */
export function sozlesmeleriExceleYaz({ satirlar, seciliIdler, t, dil, paraBirimi }) {
  const yazilacaklar = seciliIdler.length ? satirlar.filter((satir) => seciliIdler.includes(satir.TB_CARI_SOZLESME_ID)) : satirlar;
  const kolon = (dataIndex, title, width, render) => ({ dataIndex, title, width, render });
  tabloyuExceleYaz({
    satirlar: yazilacaklar,
    dosyaAdi: t("firmaSozlesme.sozlesme.excelDosyaAdi"),
    kolonlar: [
      kolon("CAS_SOZLESME_NO", t("firmaSozlesme.sozlesme.sozlesmeNo"), 100),
      kolon("CAS_TANIM", t("firmaSozlesme.sozlesme.sozlesmeTanimi"), 220),
      kolon("FIRMA_KOD", t("firmaSozlesme.firma.firmaKodu"), 100),
      kolon("FIRMA_TANIM", t("firmaSozlesme.sozlesme.firma"), 200),
      kolon("SEKTOR", t("firmaSozlesme.firma.sektor"), 100),
      kolon("SOZLESME_TIPI", t("firmaSozlesme.sozlesme.sozlesmeTipi"), 140),
      kolon("LOKASYON", t("firmaSozlesme.lokasyon"), 120),
      kolon("CAS_SOZLESME_BEDELI", paraBirimi ? `${t("firmaSozlesme.sozlesme.sozlesmeBedeli")} (${paraBirimi})` : t("firmaSozlesme.sozlesme.sozlesmeBedeli"), 130),
      kolon("CAS_BASLANGIC_TARIH", t("firmaSozlesme.sozlesme.baslangic"), 100, (deger) => tarihMetni(deger, dil)),
      kolon("CAS_BITIS_TARIH", t("firmaSozlesme.sozlesme.bitis"), 100, (deger) => tarihMetni(deger, dil)),
      kolon("KALAN_GUN", t("firmaSozlesme.sozlesme.kalanGun"), 100, (deger) => kalanGunMetni(deger, t)),
      kolon("DURUM", t("firmaSozlesme.durum.baslik"), 100),
    ],
  });
}
