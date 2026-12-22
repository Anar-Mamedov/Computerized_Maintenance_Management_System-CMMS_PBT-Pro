import React from "react";
import PropTypes from "prop-types";

/** Tablo hucresinin bicimli metni. */
export default function DetayHucresi({ kolon, metin }) {
  // Gecikme / gun rozetleri kritik renkte, durum metinleri duz yazilir.
  if (kolon.Type === "badge" && kolon.Key !== "durum") return <span className="font-bold text-(--yp-kritik)">{metin}</span>;
  return metin;
}

DetayHucresi.propTypes = {
  kolon: PropTypes.shape({ Key: PropTypes.string.isRequired, Type: PropTypes.string }).isRequired,
  metin: PropTypes.string.isRequired,
};
