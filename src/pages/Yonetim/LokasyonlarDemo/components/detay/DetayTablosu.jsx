import React from "react";
import PropTypes from "prop-types";
import BosDurum from "../BosDurum";

const hizala = (kolon) => (kolon.saga ? "text-right" : "text-left");

/** Detay sekmelerinin tablosu: başlık sabit, gövde kendi içinde kayar. Kayıt yoksa `bosMesaj` gösterilir. */
export default function DetayTablosu({ kolonlar, satirlar, bosMesaj }) {
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-md border">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            {kolonlar.map((kolon) => (
              <th key={kolon.baslik} className={`sticky top-0 z-10 bg-(--ld-muted) px-3 py-2.5 text-xs font-bold whitespace-nowrap text-(--ld-on) ${hizala(kolon)}`}>
                {kolon.baslik}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((satir) => (
            <tr key={satir.id} className="hover:bg-(--ld-muted)/60">
              {kolonlar.map((kolon) => (
                <td key={kolon.baslik} className={`border-t px-3 py-2.5 align-middle ${hizala(kolon)} ${kolon.sinif ?? ""}`}>
                  {kolon.render(satir)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {satirlar.length === 0 && <BosDurum mesaj={bosMesaj} />}
    </div>
  );
}

DetayTablosu.propTypes = {
  kolonlar: PropTypes.arrayOf(PropTypes.shape({ baslik: PropTypes.string.isRequired, render: PropTypes.func.isRequired, saga: PropTypes.bool, sinif: PropTypes.string }))
    .isRequired,
  satirlar: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string.isRequired })).isRequired,
  bosMesaj: PropTypes.string.isRequired,
};
