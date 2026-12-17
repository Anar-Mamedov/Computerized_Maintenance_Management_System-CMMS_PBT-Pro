import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import SiralamaDugmesi from "../../ortak/components/SiralamaDugmesi";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { bos, kalanGunMetni, kalanGunSinifi, tarihMetni, tutarMetni } from "../../ortak/bicim";

/**
 * Sözleşme listesi kolonları (tasarımdaki sıra ve oranlar); Sektör kolonu filtre satırındaki kutuyla açılır.
 * Sözleşme tanımı sözleşme drawer'ını, firma adı firma drawer'ını (sözleşmeler sekmesinde) açar.
 */
export default function useSozlesmeKolonlari(siralama, onSirala, sektorGoster, { onSozlesmeAc, onFirmaAc }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useParaBirimi();

  return useMemo(() => {
    const baslik = (anahtar, alan) => <SiralamaDugmesi etiket={t(anahtar)} alan={alan} siralama={siralama} onSirala={onSirala} />;
    const kolonlar = [
      {
        key: "CAS_TANIM",
        ellipsis: true,
        width: 213,
        title: baslik("firmaSozlesme.sozlesme.sozlesmeTanimi", "CAS_TANIM"),
        render: (_, satir) => (
          <>
            <button type="button" className="fs-link-button" title={satir.CAS_TANIM} onClick={() => onSozlesmeAc({ sozlesmeId: satir.TB_CARI_SOZLESME_ID })}>
              {satir.CAS_TANIM}
            </button>
            <small>{bos(satir.CAS_SOZLESME_NO)}</small>
          </>
        ),
      },
      {
        key: "FIRMA_TANIM",
        ellipsis: true,
        width: 184,
        title: baslik("firmaSozlesme.sozlesme.firma", "FIRMA_TANIM"),
        render: (_, satir) => (
          <>
            {satir.CAS_CARI_ID ? (
              <button
                type="button"
                className="fs-link-button fs-subtle-link"
                title={satir.FIRMA_TANIM}
                onClick={() => onFirmaAc({ firmaId: satir.CAS_CARI_ID, baslangicSekmesi: "sozlesmeler" })}
              >
                {bos(satir.FIRMA_TANIM)}
              </button>
            ) : (
              "—"
            )}
            <small>{bos(satir.FIRMA_KOD)}</small>
          </>
        ),
      },
      ...(sektorGoster ? [{ key: "SEKTOR", ellipsis: true, width: 100, title: baslik("firmaSozlesme.firma.sektor", "SEKTOR"), render: (_, satir) => bos(satir.SEKTOR) }] : []),
      { key: "SOZLESME_TIPI", ellipsis: true, width: 129, title: baslik("firmaSozlesme.sozlesme.sozlesmeTipi", "SOZLESME_TIPI"), render: (_, satir) => bos(satir.SOZLESME_TIPI) },
      { key: "LOKASYON", ellipsis: true, width: 103, title: baslik("firmaSozlesme.lokasyon", "LOKASYON"), render: (_, satir) => bos(satir.LOKASYON) },
      {
        key: "CAS_SOZLESME_BEDELI",
        width: 125,
        align: "right",
        title: baslik("firmaSozlesme.sozlesme.sozlesmeBedeli", "CAS_SOZLESME_BEDELI"),
        render: (_, satir) => (
          <span className="fs-money-cell">
            {tutarMetni(satir.CAS_SOZLESME_BEDELI, i18n.language)} <span>{paraBirimi}</span>
          </span>
        ),
      },
      { key: "CAS_BASLANGIC_TARIH", width: 91, title: baslik("firmaSozlesme.sozlesme.baslangic", "CAS_BASLANGIC_TARIH"), render: (_, satir) => tarihMetni(satir.CAS_BASLANGIC_TARIH, i18n.language) },
      { key: "CAS_BITIS_TARIH", width: 90, title: baslik("firmaSozlesme.sozlesme.bitis", "CAS_BITIS_TARIH"), render: (_, satir) => tarihMetni(satir.CAS_BITIS_TARIH, i18n.language) },
      {
        key: "KALAN_GUN",
        width: 95,
        title: baslik("firmaSozlesme.sozlesme.kalanGun", "KALAN_GUN"),
        render: (_, satir) => <span className={kalanGunSinifi(satir.KALAN_GUN, satir.DURUM)}>{kalanGunMetni(satir.KALAN_GUN, t)}</span>,
      },
      { key: "DURUM", width: 77, title: baslik("firmaSozlesme.durum.baslik", "DURUM"), render: (_, satir) => <DurumRozeti deger={satir.DURUM} /> },
    ];
    return kolonlar;
  }, [t, i18n.language, paraBirimi, siralama, onSirala, sektorGoster, onSozlesmeAc, onFirmaAc]);
}
