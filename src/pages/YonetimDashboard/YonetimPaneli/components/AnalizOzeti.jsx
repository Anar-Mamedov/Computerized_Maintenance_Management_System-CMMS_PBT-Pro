import React from "react";
import PropTypes from "prop-types";

/** Ariza ve durus analizlerinin ustundeki uc ozet deger. */
export default function AnalizOzeti({ degerler }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-2 border-b border-(--yp-cizgi) pb-2">
      {degerler.map((item) => (
        <div key={item.etiket} className="min-w-0">
          <p className="mb-1 text-[10px] text-(--yp-soluk)">{item.etiket}</p>
          <div className="flex min-h-7 items-center text-xs font-semibold text-(--yp-on)">{item.deger}</div>
        </div>
      ))}
    </div>
  );
}

AnalizOzeti.propTypes = {
  degerler: PropTypes.arrayOf(
    PropTypes.shape({
      etiket: PropTypes.string.isRequired,
      deger: PropTypes.node.isRequired,
    })
  ).isRequired,
};
