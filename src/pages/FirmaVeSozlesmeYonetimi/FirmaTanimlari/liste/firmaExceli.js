import { tabloyuExceleYaz } from "../../../../utils/tabloExceli";

/**
 * GetFirmaListExcel'den gelen satırları tasarımdaki indirme kolonlarıyla Excel'e yazar.
 * Seçili kayıt varsa yalnız onlar yazılır.
 */
export function firmalariExceleYaz({ satirlar, seciliIdler, t }) {
  const yazilacaklar = seciliIdler.length ? satirlar.filter((satir) => seciliIdler.includes(satir.TB_CARI_ID)) : satirlar;
  const kolon = (dataIndex, anahtar, width, render) => ({ dataIndex, title: t(anahtar), width, render });
  tabloyuExceleYaz({
    satirlar: yazilacaklar,
    dosyaAdi: t("firmaSozlesme.firma.excelDosyaAdi"),
    kolonlar: [
      kolon("CAR_KOD", "firmaSozlesme.firma.firmaKodu", 100),
      kolon("CAR_TANIM", "firmaSozlesme.firma.firmaUnvani", 240),
      kolon("FIRMA_TIPI", "firmaSozlesme.firma.firmaTipi", 120),
      kolon("LOKASYON", "firmaSozlesme.lokasyon", 120),
      kolon("SEKTOR", "firmaSozlesme.firma.sektor", 100),
      kolon("CAR_SEHIR", "firmaSozlesme.firma.sehir", 100),
      kolon("CAR_ULKE", "firmaSozlesme.firma.ulke", 100),
      kolon("CAR_TEL1", "firmaSozlesme.firma.telefon", 120),
      kolon("CAR_EMAIL", "firmaSozlesme.firma.eposta", 180),
      kolon("AKTIF_SOZLESME_SAYISI", "firmaSozlesme.firma.aktifSozlesme", 110),
      kolon("CAR_AKTIF", "firmaSozlesme.durum.baslik", 80, (aktif) => (aktif ? t("firmaSozlesme.durum.aktif") : t("firmaSozlesme.durum.pasif"))),
    ],
  });
}
