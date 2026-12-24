import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuDownload, LuPrinter } from "react-icons/lu";

/* Detay penceresindeki tablo ve kartlarin ortak parcalari. */

/** Kucuk cerceveli dugme: arac cubugu ve kayit kartlarindaki gecis dugmeleri. */
export function CerceveliDugme({ children, onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-(--yp-input) bg-white px-3 text-xs font-medium whitespace-nowrap text-(--yp-on) shadow-sm transition-colors hover:bg-(--yp-vurgu) disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0"
    >
      {children}
    </button>
  );
}

CerceveliDugme.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};

export const aktarimSekli = PropTypes.shape({ excel: PropTypes.func.isRequired, yazdir: PropTypes.func.isRequired, aktariliyor: PropTypes.bool.isRequired });

/** Excel Indir ve Yazdir dugmeleri. */
export function AktarimDugmeleri({ aktarim }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center gap-1.5">
      <CerceveliDugme onClick={aktarim.excel} disabled={aktarim.aktariliyor}>
        <LuDownload size={14} />
        <span>{t("yonetimPaneli.detay.excelIndir")}</span>
      </CerceveliDugme>
      <CerceveliDugme onClick={aktarim.yazdir} disabled={aktarim.aktariliyor}>
        <LuPrinter size={14} />
        <span>{t("yonetimPaneli.menu.yazdir")}</span>
      </CerceveliDugme>
    </div>
  );
}

AktarimDugmeleri.propTypes = { aktarim: aktarimSekli.isRequired };

/** Tablonun ustundeki ozet kartlari (yakit hareketlerinde litre ve tutar gibi); `kartlar` [etiket, deger] ciftleridir. */
export function OzetKartlari({ kartlar }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {kartlar.map(([etiket, deger]) => (
        <div key={etiket} className="rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-(--yp-soluk)">{etiket}</div>
          <div className="mt-0.5 text-lg font-bold text-(--yp-on) tabular-nums">{deger}</div>
        </div>
      ))}
    </div>
  );
}

OzetKartlari.propTypes = { kartlar: PropTypes.arrayOf(PropTypes.array).isRequired };
