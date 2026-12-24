import React from "react";
import PropTypes from "prop-types";
import useHucreBicimleri from "../useHucreBicimleri";
import { ANALIZ_DUGMESI } from "./AnalizOzeti";

/** Ariza ve durus analizlerinin alt tablosu; `kolonlar` { baslik, deger(satir, bicim), tikla(satir) } listesidir. */
export default function AnalizTablosu({ kolonlar, satirlar }) {
  const { metin } = useHucreBicimleri();

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-(--yp-cizgi) text-(--yp-soluk)">
            {kolonlar.map((kolon) => (
              <th key={kolon.baslik} className="py-2 pr-3 text-left font-medium whitespace-nowrap">
                {kolon.baslik}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((satir) => (
            <tr key={satir.anahtar} className="border-b border-(--yp-cizgi)/50">
              {kolonlar.map((kolon) => (
                <td key={kolon.baslik} className="py-1 pr-3">
                  {kolon.tikla ? (
                    <button type="button" aria-label={`${kolon.baslik} — ${satir.etiket}`} onClick={() => kolon.tikla(satir)} className={ANALIZ_DUGMESI}>
                      {kolon.deger(satir, metin)}
                    </button>
                  ) : (
                    <span className="inline-flex min-h-7 items-center text-xs font-semibold text-(--yp-on)">{kolon.deger(satir, metin)}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

AnalizTablosu.propTypes = {
  kolonlar: PropTypes.arrayOf(PropTypes.shape({ baslik: PropTypes.string.isRequired, deger: PropTypes.func.isRequired, tikla: PropTypes.func })).isRequired,
  satirlar: PropTypes.arrayOf(PropTypes.shape({ anahtar: PropTypes.string.isRequired })).isRequired,
};
