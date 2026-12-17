import React from "react";
import PropTypes from "prop-types";

/** Analiz paneli çerçevesi: ikonlu başlık, sağda etiket ya da seçici, altında içerik. */
export default function AnalizPaneli({ ikon: Ikon, baslik, sag, children }) {
  return (
    <section className="fs-surface fs-analysis-panel">
      <div className="fs-panel-heading">
        <h3>
          <Ikon size={17} />
          {baslik}
        </h3>
        {sag}
      </div>
      {children}
    </section>
  );
}

AnalizPaneli.propTypes = { ikon: PropTypes.elementType.isRequired, baslik: PropTypes.string.isRequired, sag: PropTypes.node, children: PropTypes.node };
