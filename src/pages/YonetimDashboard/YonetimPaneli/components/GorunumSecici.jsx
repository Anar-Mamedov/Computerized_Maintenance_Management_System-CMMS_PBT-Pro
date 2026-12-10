import React from "react";
import PropTypes from "prop-types";

/** Ariza / durus analizlerinde grafik ve tablo gorunumunu degistiren iki dugme. */
export default function GorunumSecici({ deger, secenekler, onDegisti }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {secenekler.map((secenek) => (
        <button
          key={secenek.value}
          type="button"
          onClick={() => onDegisti(secenek.value)}
          className={`inline-flex h-7 cursor-pointer items-center justify-center rounded-md px-3 text-xs font-medium whitespace-nowrap ${
            deger === secenek.value ? "bg-(--yp-ikincil) text-(--yp-on) shadow-sm" : "text-(--yp-on) hover:bg-(--yp-vurgu)"
          }`}
        >
          {secenek.label}
        </button>
      ))}
    </div>
  );
}

GorunumSecici.propTypes = {
  deger: PropTypes.string.isRequired,
  secenekler: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })).isRequired,
  onDegisti: PropTypes.func.isRequired,
};
