import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import DurumRozeti from "../../../ortak/components/DurumRozeti";
import { bos, kalanGunMetni, kalanGunSinifi, tarihMetni } from "../../../ortak/bicim";

/**
 * Firmanın sözleşmeleri tablosu ve sözleşme bağlama penceresi için ortak kolonlar (tasarımdaki sıra). `onSozlesmeAc`
 * verilirse sözleşme tanımı sözleşme drawer'ını açar; bağlama penceresinde düz metindir.
 */
export default function useFirmaSozlesmeKolonlari({ onSozlesmeAc } = {}) {
  const { t, i18n } = useTranslation();
  return useMemo(
    () => [
      { key: "no", ellipsis: true, width: 100, title: t("firmaSozlesme.sozlesme.sozlesmeNo"), render: (_, satir) => bos(satir.CAS_SOZLESME_NO) },
      {
        key: "tanim",
        ellipsis: true,
        width: 200,
        title: t("firmaSozlesme.sozlesme.sozlesmeTanimi"),
        render: (_, satir) =>
          onSozlesmeAc ? (
            <button type="button" className="fs-link-button" title={satir.CAS_TANIM} onClick={() => onSozlesmeAc({ sozlesmeId: satir.TB_CARI_SOZLESME_ID })}>
              {satir.CAS_TANIM}
            </button>
          ) : (
            bos(satir.CAS_TANIM)
          ),
      },
      { key: "tip", ellipsis: true, width: 130, title: t("firmaSozlesme.sozlesme.sozlesmeTipi"), render: (_, satir) => bos(satir.SOZLESME_TIPI) },
      { key: "baslangic", width: 95, title: t("firmaSozlesme.sozlesme.baslangic"), render: (_, satir) => tarihMetni(satir.CAS_BASLANGIC_TARIH, i18n.language) },
      { key: "bitis", width: 95, title: t("firmaSozlesme.sozlesme.bitis"), render: (_, satir) => tarihMetni(satir.CAS_BITIS_TARIH, i18n.language) },
      {
        key: "kalan",
        width: 90,
        title: t("firmaSozlesme.sozlesme.kalanGun"),
        render: (_, satir) => <span className={kalanGunSinifi(satir.KALAN_GUN, satir.DURUM)}>{kalanGunMetni(satir.KALAN_GUN, t)}</span>,
      },
      { key: "durum", width: 90, title: t("firmaSozlesme.durum.baslik"), render: (_, satir) => <DurumRozeti deger={satir.DURUM} /> },
    ],
    [t, i18n.language, onSozlesmeAc]
  );
}
