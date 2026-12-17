import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronDown } from "react-icons/lu";
import { sayiMetni } from "../bicim";

/** Tasarımdaki KPI kartı: renkli ikon kutusu, etiket ve değer. `onClick` verilirse kart düğme olur ve sağ üstte ok görünür. */
export default function KpiKarti({ etiket, deger, ikon: Ikon, ton, onClick }) {
  const { i18n } = useTranslation();
  const icerik = (
    <>
      <div className={`fs-kpi-icon fs-ton-${ton}`}>
        <Ikon size={21} />
      </div>
      <div>
        <span className="fs-kpi-label">{etiket}</span>
        <strong className="fs-kpi-value">{sayiMetni(deger, i18n.language)}</strong>
      </div>
    </>
  );
  if (!onClick) return <div className="fs-kpi-card">{icerik}</div>;
  return (
    <button type="button" className="fs-kpi-card" onClick={onClick}>
      {icerik}
      <LuChevronDown className="fs-kpi-chevron" size={15} />
    </button>
  );
}

KpiKarti.propTypes = {
  etiket: PropTypes.string.isRequired,
  deger: PropTypes.number,
  ikon: PropTypes.elementType.isRequired,
  ton: PropTypes.oneOf(["info", "success", "neutral", "purple", "warning", "danger"]).isRequired,
  onClick: PropTypes.func,
};
