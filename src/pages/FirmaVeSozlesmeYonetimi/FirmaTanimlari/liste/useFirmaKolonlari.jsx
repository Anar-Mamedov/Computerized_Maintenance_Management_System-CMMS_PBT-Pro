import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LuBuilding2 } from "react-icons/lu";
import SiralamaDugmesi from "../../ortak/components/SiralamaDugmesi";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import { bos } from "../../ortak/bicim";

/**
 * Firma listesi kolonları (tasarımdaki sıra ve oranlar); başlıklar sunucu tarafı sıralama düğmesidir. Firma adı ve
 * aktif sözleşme sayısı firma drawer'ını açar (sayı, sözleşmeler sekmesinde yalnız aktiflerle).
 */
export default function useFirmaKolonlari(siralama, onSirala, onFirmaAc) {
  const { t } = useTranslation();

  return useMemo(() => {
    const baslik = (anahtar, alan) => <SiralamaDugmesi etiket={t(anahtar)} alan={alan} siralama={siralama} onSirala={onSirala} />;
    return [
      {
        key: "CAR_TANIM",
        width: 240,
        title: baslik("firmaSozlesme.firma.firmaUnvani", "CAR_TANIM"),
        render: (_, satir) => (
          <div className="fs-firm-cell">
            <div className="fs-firm-symbol">
              <LuBuilding2 size={17} />
            </div>
            <div>
              <button type="button" className="fs-link-button" onClick={() => onFirmaAc({ firmaId: satir.TB_CARI_ID })}>
                {satir.CAR_TANIM}
              </button>
              <small>{bos(satir.CAR_KOD)}</small>
            </div>
          </div>
        ),
      },
      { key: "FIRMA_TIPI", ellipsis: true, width: 108, title: baslik("firmaSozlesme.firma.firmaTipi", "FIRMA_TIPI"), render: (_, satir) => bos(satir.FIRMA_TIPI) },
      { key: "LOKASYON", ellipsis: true, width: 108, title: baslik("firmaSozlesme.lokasyon", "LOKASYON"), render: (_, satir) => bos(satir.LOKASYON) },
      { key: "SEKTOR", ellipsis: true, width: 76, title: baslik("firmaSozlesme.firma.sektor", "SEKTOR"), render: (_, satir) => bos(satir.SEKTOR) },
      {
        key: "CAR_SEHIR",
        ellipsis: true,
        width: 71,
        title: baslik("firmaSozlesme.firma.sehir", "CAR_SEHIR"),
        render: (_, satir) => (
          <>
            {bos(satir.CAR_SEHIR)}
            <small>{bos(satir.CAR_ULKE)}</small>
          </>
        ),
      },
      {
        key: "CAR_TEL1",
        ellipsis: true,
        width: 164,
        title: baslik("firmaSozlesme.firma.telefon", "CAR_TEL1"),
        render: (_, satir) => (
          <>
            {bos(satir.CAR_TEL1)}
            <small>{bos(satir.CAR_EMAIL)}</small>
          </>
        ),
      },
      {
        key: "AKTIF_SOZLESME_SAYISI",
        width: 116,
        align: "right",
        title: baslik("firmaSozlesme.firma.aktifSozlesme", "AKTIF_SOZLESME_SAYISI"),
        render: (_, satir) => (
          <button
            type="button"
            className="fs-link-button fs-count-link"
            onClick={() => onFirmaAc({ firmaId: satir.TB_CARI_ID, baslangicSekmesi: "sozlesmeler", yalnizAktifSozlesmeler: true })}
          >
            {satir.AKTIF_SOZLESME_SAYISI ?? 0}
          </button>
        ),
      },
      { key: "CAR_AKTIF", width: 77, title: baslik("firmaSozlesme.durum.baslik", "CAR_AKTIF"), render: (_, satir) => <DurumRozeti deger={satir.CAR_AKTIF ? "Aktif" : "Pasif"} /> },
    ];
  }, [t, siralama, onSirala, onFirmaAc]);
}
