import React from "react";
import PropTypes from "prop-types";
import { OnayIkonu } from "./ikonlar";

/** Tablo satırı ve başlığındaki seçim kutusu. `kismi`: satırların yalnız bir kısmı seçili. */
export default function SecimKutusu({ secili, kismi = false, disabled = false, etiket, onDegisti }) {
  const dolu = secili || kismi;
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={kismi ? "mixed" : secili}
      aria-label={etiket}
      disabled={disabled}
      onClick={() => onDegisti(!secili)}
      className={`grid h-4 w-4 shrink-0 place-content-center rounded-sm border border-(--ld-input) focus-visible:ring-1 focus-visible:ring-(--ld-ana) focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 ${
        dolu ? "bg-(--ld-ana) text-(--ld-ana-on)" : ""
      }`}
    >
      {dolu && <OnayIkonu className="h-4 w-4" />}
    </button>
  );
}

SecimKutusu.propTypes = {
  secili: PropTypes.bool.isRequired,
  kismi: PropTypes.bool,
  disabled: PropTypes.bool,
  etiket: PropTypes.string.isRequired,
  onDegisti: PropTypes.func.isRequired,
};
