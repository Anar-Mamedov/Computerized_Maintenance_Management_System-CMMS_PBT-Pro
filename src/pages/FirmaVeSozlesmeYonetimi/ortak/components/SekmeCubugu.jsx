import React from "react";
import PropTypes from "prop-types";

/** Detay ekranlarındaki sekme çubuğu; sayısı olan sekmede küçük sayı rozeti. */
export default function SekmeCubugu({ sekmeler, aktif, onSec, etiket }) {
  return (
    <div className="fs-tabs" role="tablist" aria-label={etiket}>
      {sekmeler.map((sekme) => (
        <button key={sekme.anahtar} type="button" role="tab" aria-selected={aktif === sekme.anahtar} className={aktif === sekme.anahtar ? "fs-active" : ""} onClick={() => onSec(sekme.anahtar)}>
          {sekme.etiket}
          {sekme.sayi !== null && sekme.sayi !== undefined && <span className="fs-tab-count">{sekme.sayi}</span>}
        </button>
      ))}
    </div>
  );
}

SekmeCubugu.propTypes = {
  sekmeler: PropTypes.arrayOf(PropTypes.shape({ anahtar: PropTypes.string.isRequired, etiket: PropTypes.string.isRequired, sayi: PropTypes.number })).isRequired,
  aktif: PropTypes.string.isRequired,
  onSec: PropTypes.func.isRequired,
  etiket: PropTypes.string,
};
