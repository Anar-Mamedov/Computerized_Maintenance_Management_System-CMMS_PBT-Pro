import React from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import { LuCalendarDays } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";

const EN_YUKSEK_CUBUK = 125;

/** Bitiş Takvimi: bugün aktif sözleşmelerin önümüzdeki 6 aydaki bitiş adetleri (ay adı kullanıcının dilinde). */
export default function BitisTakvimi({ aylar }) {
  const { t, i18n } = useTranslation();
  const enBuyuk = Math.max(1, ...aylar.map((ay) => ay.Adet));
  const ayEtiketi = (ay) => dayjs(new Date(ay.Yil, ay.Ay - 1, 1)).locale(i18n.language.split("-")[0]).format("MMM YYYY");

  return (
    <AnalizPaneli ikon={LuCalendarDays} baslik={t("firmaSozlesme.analiz.bitisTakvimi")} sag={<span className="fs-panel-tag">{t("firmaSozlesme.analiz.altiAy")}</span>}>
      <small>{t("firmaSozlesme.analiz.bitisTakvimiAciklama")}</small>
      <div className="fs-calendar-chart">
        {aylar.map((ay) => (
          <div className="fs-month-column" key={`${ay.Yil}-${ay.Ay}`} aria-label={`${ayEtiketi(ay)}: ${ay.Adet}`}>
            <strong>{ay.Adet}</strong>
            <span className="fs-month-bar" style={{ height: `${(ay.Adet / enBuyuk) * EN_YUKSEK_CUBUK}px` }} />
          </div>
        ))}
      </div>
      <div className="fs-month-labels">
        {aylar.map((ay) => (
          <span key={`${ay.Yil}-${ay.Ay}`}>{ayEtiketi(ay)}</span>
        ))}
      </div>
    </AnalizPaneli>
  );
}

BitisTakvimi.propTypes = {
  aylar: PropTypes.arrayOf(PropTypes.shape({ Yil: PropTypes.number, Ay: PropTypes.number, Adet: PropTypes.number })).isRequired,
};
