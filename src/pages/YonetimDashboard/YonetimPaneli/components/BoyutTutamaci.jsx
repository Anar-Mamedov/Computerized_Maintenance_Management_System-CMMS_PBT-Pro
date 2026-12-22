import React, { useRef } from "react";
import PropTypes from "prop-types";

/**
 * Kartin kenarindaki ya da kosesindeki boyutlandirma tutamaci. `onBasla` basilinca cagrilir ve isaretci hareket ettikce
 * calisacak fonksiyonu dondurur.
 */
export default function BoyutTutamaci({ eksen, etiket, onBasla }) {
  const boyutlandir = useRef(null);

  const basla = (event) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    boyutlandir.current = onBasla(eksen, event);
  };
  const bitir = () => {
    boyutlandir.current = null;
  };

  return (
    <span
      role="separator"
      aria-label={etiket}
      title={etiket}
      className={`yp-tutamac yp-tutamac-${eksen}`}
      onPointerDown={basla}
      onPointerMove={(event) => boyutlandir.current?.(event)}
      onPointerUp={bitir}
      onPointerCancel={bitir}
    />
  );
}

BoyutTutamaci.propTypes = {
  eksen: PropTypes.oneOf(["x", "y", "xy"]).isRequired,
  etiket: PropTypes.string.isRequired,
  onBasla: PropTypes.func.isRequired,
};
