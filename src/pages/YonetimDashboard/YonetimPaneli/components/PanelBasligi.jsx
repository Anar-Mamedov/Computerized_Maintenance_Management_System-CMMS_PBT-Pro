import React from "react";
import PropTypes from "prop-types";

/** Panel kartinin ust bandi: baslik, alt baslik ve sagdaki islemler. */
export default function PanelBasligi({ baslik, altBaslik, children }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-(--yp-cizgi)/70 px-5 pt-4 pb-3">
      <div className="min-w-0">
        <h2 className="truncate text-[15px] font-bold tracking-tight text-(--yp-on)">{baslik}</h2>
        {altBaslik && <p className="mt-0.5 truncate text-xs text-(--yp-soluk)">{altBaslik}</p>}
      </div>
      {children && <div className="flex shrink-0 items-center gap-1.5">{children}</div>}
    </div>
  );
}

PanelBasligi.propTypes = {
  baslik: PropTypes.string.isRequired,
  altBaslik: PropTypes.node,
  children: PropTypes.node,
};
