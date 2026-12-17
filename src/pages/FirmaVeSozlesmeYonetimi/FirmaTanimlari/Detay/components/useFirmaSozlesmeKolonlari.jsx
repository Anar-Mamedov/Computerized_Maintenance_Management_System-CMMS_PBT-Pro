import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import DurumRozeti from "../../../ortak/components/DurumRozeti";
import { bos, kalanGunMetni, kalanGunSinifi, tarihMetni } from "../../../ortak/bicim";
import { sozlesmeDetayYolu } from "../../../FirmaSozlesmeleri/sozlesmeYollari";

/** Firmanın sözleşmeleri tablosu ve sözleşme bağlama penceresi için ortak kolonlar (tasarımdaki sıra). */
export default function useFirmaSozlesmeKolonlari({ baglantili = true } = {}) {
  const { t, i18n } = useTranslation();
  return useMemo(
    () => [
      { key: "no", width: 100, title: t("firmaSozlesme.sozlesme.sozlesmeNo"), render: (_, satir) => bos(satir.CAS_SOZLESME_NO) },
      {
        key: "tanim",
        width: 200,
        title: t("firmaSozlesme.sozlesme.sozlesmeTanimi"),
        render: (_, satir) => (baglantili ? <Link to={sozlesmeDetayYolu(satir.TB_CARI_SOZLESME_ID)}>{satir.CAS_TANIM}</Link> : bos(satir.CAS_TANIM)),
      },
      { key: "tip", width: 130, title: t("firmaSozlesme.sozlesme.sozlesmeTipi"), render: (_, satir) => bos(satir.SOZLESME_TIPI) },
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
    [t, i18n.language, baglantili]
  );
}
