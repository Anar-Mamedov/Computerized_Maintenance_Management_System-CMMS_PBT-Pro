import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuFileText } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";
import BosDurum from "../../ortak/components/BosDurum";

/** Sözleşme Tipleri: aktif sözleşmelerin tiplere göre adedi, en çoktan aza yatay çubuklar. */
export default function TipDagilimi({ dagilim }) {
  const { t } = useTranslation();
  const tipler = [...dagilim].sort((a, b) => b.Adet - a.Adet);
  const enBuyuk = Math.max(1, ...tipler.map((tip) => tip.Adet));

  return (
    <AnalizPaneli ikon={LuFileText} baslik={t("firmaSozlesme.analiz.tipler")} sag={<span className="fs-panel-tag">{t("firmaSozlesme.analiz.aktifSozlesmeler")}</span>}>
      {tipler.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.analiz.aktifSozlesmeYok")} />
      ) : (
        <div className="fs-type-list">
          {tipler.map((tip) => (
            <div className="fs-type-row" key={`${tip.TipId}-${tip.TipTanim}`}>
              <span title={tip.TipTanim}>{tip.TipTanim || t("firmaSozlesme.analiz.belirtilmemis")}</span>
              <div className="fs-bar-track">
                <div className="fs-bar-fill" style={{ width: `${(tip.Adet / enBuyuk) * 100}%` }} />
              </div>
              <strong>{tip.Adet}</strong>
            </div>
          ))}
        </div>
      )}
    </AnalizPaneli>
  );
}

TipDagilimi.propTypes = {
  dagilim: PropTypes.arrayOf(PropTypes.shape({ TipId: PropTypes.number, TipTanim: PropTypes.string, Adet: PropTypes.number })).isRequired,
};
