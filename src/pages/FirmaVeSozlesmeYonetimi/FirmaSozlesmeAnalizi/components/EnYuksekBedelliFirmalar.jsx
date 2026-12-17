import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuTrendingUp } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";
import BosDurum from "../../ortak/components/BosDurum";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { bos, tutarMetni } from "../../ortak/bicim";

/** Sözleşme Bedeli En Yüksek 5 Firma: toplam aktif bedel özeti ve firmalar. Para birimi sistem ayarından gelir. */
export default function EnYuksekBedelliFirmalar({ ozet }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useParaBirimi();
  const firmalar = ozet?.Firmalar || [];

  return (
    <AnalizPaneli ikon={LuTrendingUp} baslik={t("firmaSozlesme.analiz.enYuksekBedel")}>
      <div className="fs-amount-summary">
        <p>{t("firmaSozlesme.analiz.toplamAktifBedel")}</p>
        <strong>
          {tutarMetni(ozet?.ToplamAktifBedel ?? 0, i18n.language)} {paraBirimi}
        </strong>
        <small>{t("firmaSozlesme.analiz.bedelliSozlesme", { sayi: ozet?.BedelliSozlesmeSayisi ?? 0 })}</small>
      </div>
      {firmalar.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.analiz.bedelYok")} metin={t("firmaSozlesme.analiz.bedelYokMetni")} />
      ) : (
        <div className="fs-firm-value-list">
          {firmalar.map((firma, sira) => (
            <div className="fs-firm-value-row" key={`${firma.FirmaId}-${sira}`}>
              <span className="fs-rank">{sira + 1}</span>
              <div>
                <strong>{bos(firma.FirmaTanim)}</strong>
                <small>{t("firmaSozlesme.analiz.sozlesmeSayisi", { sayi: firma.SozlesmeSayisi })}</small>
              </div>
              <strong className="fs-value">
                {tutarMetni(firma.ToplamBedel, i18n.language)}
                <small>{paraBirimi}</small>
              </strong>
            </div>
          ))}
        </div>
      )}
    </AnalizPaneli>
  );
}

EnYuksekBedelliFirmalar.propTypes = { ozet: PropTypes.object };
