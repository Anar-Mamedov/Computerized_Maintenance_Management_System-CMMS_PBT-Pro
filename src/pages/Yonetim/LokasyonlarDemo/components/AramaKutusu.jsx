import React from "react";
import PropTypes from "prop-types";
import { AramaIkonu } from "./ikonlar";

export default function AramaKutusu({ deger, onDegisti, ipucu, className = "" }) {
  return (
    <label className={`flex h-9 items-center gap-2 rounded-md border border-(--ld-input) bg-(--ld-kart) px-3 focus-within:border-(--ld-ana) ${className}`}>
      <AramaIkonu className="h-3.5 w-3.5 shrink-0 text-(--ld-bilgi)" kalinlik={1.8} />
      <input
        type="search"
        value={deger}
        onChange={(olay) => onDegisti(olay.target.value)}
        placeholder={ipucu}
        aria-label={ipucu}
        className="w-full min-w-0 bg-transparent text-[13px] outline-hidden placeholder:text-(--ld-soluk)"
      />
    </label>
  );
}

AramaKutusu.propTypes = {
  deger: PropTypes.string.isRequired,
  onDegisti: PropTypes.func.isRequired,
  ipucu: PropTypes.string.isRequired,
  className: PropTypes.string,
};
