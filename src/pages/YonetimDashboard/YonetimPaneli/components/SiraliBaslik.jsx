import React from "react";
import PropTypes from "prop-types";
import { LuArrowUpDown } from "react-icons/lu";

/** Tiklaninca kolona gore siralayan tablo basligi dugmesi; ayni kolona tekrar tiklamak yonu degistirir. */
export default function SiraliBaslik({ etiket, sagaYasli = false, onSirala }) {
  return (
    <button type="button" onClick={onSirala} className={`inline-flex cursor-pointer items-center gap-1 normal-case hover:text-(--yp-on) ${sagaYasli ? "w-full justify-end" : ""}`}>
      <span>{etiket}</span>
      <LuArrowUpDown size={12} className="shrink-0 opacity-60" />
    </button>
  );
}

SiraliBaslik.propTypes = {
  etiket: PropTypes.string.isRequired,
  sagaYasli: PropTypes.bool,
  onSirala: PropTypes.func.isRequired,
};
