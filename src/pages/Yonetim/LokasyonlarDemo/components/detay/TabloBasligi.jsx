import React from "react";
import PropTypes from "prop-types";
import AramaKutusu from "../AramaKutusu";

/** Detay sekmelerinde tablonun üstündeki başlık ve arama kutusu. */
export default function TabloBasligi({ baslik, arama, onAra, ipucu }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
      <h3 className="text-sm font-bold">{baslik}</h3>
      <AramaKutusu deger={arama} onDegisti={onAra} ipucu={ipucu} className="w-60" />
    </div>
  );
}

TabloBasligi.propTypes = {
  baslik: PropTypes.string.isRequired,
  arama: PropTypes.string.isRequired,
  onAra: PropTypes.func.isRequired,
  ipucu: PropTypes.string.isRequired,
};
