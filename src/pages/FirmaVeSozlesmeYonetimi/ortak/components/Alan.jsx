import React from "react";
import PropTypes from "prop-types";

/** Form alanı çerçevesi: üstte küçük gri etiket (zorunluysa kırmızı yıldız), altında kontrol. */
export default function Alan({ etiket, zorunlu = false, hata, children, className = "" }) {
  return (
    <div className={`fs-field ${className}`}>
      <span>
        {etiket}
        {zorunlu && <em> *</em>}
      </span>
      {children}
      {hata && <span className="fs-field-error">{hata}</span>}
    </div>
  );
}

Alan.propTypes = {
  etiket: PropTypes.string.isRequired,
  zorunlu: PropTypes.bool,
  hata: PropTypes.string,
  children: PropTypes.node,
  className: PropTypes.string,
};
