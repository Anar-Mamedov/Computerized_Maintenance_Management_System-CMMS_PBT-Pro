import React from "react";
import PropTypes from "prop-types";

/** Ozet degeri tiklanabilirse (detay acilir) dugme olarak gosterilir. */
export const ANALIZ_DUGMESI =
  "inline-flex min-h-7 cursor-pointer items-center rounded-md p-0 text-left text-xs font-semibold whitespace-normal text-(--yp-on) transition-colors hover:bg-(--yp-vurgu) hover:text-(--yp-marka)";

/** Ariza ve durus analizlerinin ustundeki uc ozet deger; `tikla` verilen deger ilgili detayi acar. */
export default function AnalizOzeti({ degerler }) {
  return (
    <div className="grid grid-cols-3 gap-x-3 gap-y-2 border-b border-(--yp-cizgi) pb-2">
      {degerler.map((item) => (
        <div key={item.etiket} className="min-w-0">
          <p className="mb-1 text-[10px] text-(--yp-soluk)">{item.etiket}</p>
          {item.tikla ? (
            <button type="button" aria-label={item.etiket} onClick={item.tikla} className={ANALIZ_DUGMESI}>
              {item.deger}
            </button>
          ) : (
            <div className="flex min-h-7 items-center text-xs font-semibold text-(--yp-on)">{item.deger}</div>
          )}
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
      tikla: PropTypes.func,
    })
  ).isRequired,
};
