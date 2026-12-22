import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuInfo } from "react-icons/lu";
import { useKartBoyutu } from "../kartBoyutuBaglami";
import PanelBilgisi from "./PanelBilgisi";

/** KPI kartlarinin ortak kabugu: baslik, bilgi dugmesi, icerik ve alt satir. */
export default function KpiKarti({ ikon: Ikon, baslik, bilgiKodu, children, alt }) {
  const { t } = useTranslation();
  const { yukseklikVar } = useKartBoyutu();
  const [bilgiAcik, setBilgiAcik] = useState(false);

  return (
    <article className={`yp-kart flex h-full flex-col px-4 py-2.5 ${yukseklikVar ? "overflow-y-auto" : ""}`}>
      <div className="flex min-h-6 items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-(--yp-soluk)">
          {Ikon && <Ikon size={14} className="text-(--yp-marka)" />}
          {baslik}
        </span>
        <button
          type="button"
          onClick={() => setBilgiAcik(true)}
          className="cursor-pointer rounded-sm p-0.5 text-(--yp-soluk)/70 hover:text-(--yp-marka)"
          aria-label={t("yonetimPaneli.kpi.bilgiAria", { kart: baslik })}
        >
          <LuInfo size={14} />
        </button>
      </div>
      {children}
      <div className="mt-auto flex min-h-[34px] items-center border-t border-(--yp-cizgi)/60 pt-1.5">{alt}</div>
      <PanelBilgisi acik={bilgiAcik} baslik={baslik} bilgiKodu={bilgiKodu} onKapat={() => setBilgiAcik(false)} />
    </article>
  );
}

KpiKarti.propTypes = {
  ikon: PropTypes.elementType,
  baslik: PropTypes.string.isRequired,
  bilgiKodu: PropTypes.string.isRequired,
  children: PropTypes.node,
  alt: PropTypes.node,
};

const DEGER_SINIFI = "yp-display text-xl 2xl:text-2xl font-extrabold tracking-tight text-(--yp-on) tabular-nums whitespace-nowrap";
const ODAK_SINIFI = "focus-visible:ring-2 focus-visible:ring-(--yp-marka) focus-visible:outline-none";

/** Kartin ana degeri; tiklaninca ilgili detay acilir. `sag` verilmezse ok ikonu gosterilir. */
export function DegerDugmesi({ deger, onClick, sag, children }) {
  return (
    <button type="button" onClick={onClick} className={`group mt-1.5 mb-2 cursor-pointer rounded-sm text-left ${ODAK_SINIFI}`}>
      <div className="flex items-baseline justify-between gap-1">
        <span className={`${DEGER_SINIFI} transition-colors group-hover:text-(--yp-marka)`}>{deger}</span>
        {sag ?? <LuChevronRight size={16} className="shrink-0 text-(--yp-soluk)/50 transition-all group-hover:translate-x-0.5 group-hover:text-(--yp-marka)" />}
      </div>
      {children}
    </button>
  );
}

DegerDugmesi.propTypes = {
  deger: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  sag: PropTypes.node,
  children: PropTypes.node,
};

export function AktifKutu({ ikon: Ikon, baslik: kutuBasligi, deger, altMetin, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group min-w-0 cursor-pointer rounded-md border border-(--yp-cizgi)/80 bg-(--yp-yuzey) px-2 py-1.5 text-left transition-colors hover:border-(--yp-marka)/50 hover:bg-(--yp-marka-soft)/45 ${ODAK_SINIFI}`}
    >
      <div className="flex items-center gap-1 text-[11px] text-(--yp-soluk)">
        <Ikon size={12} className="shrink-0 text-(--yp-marka)" />
        <span className="truncate">{kutuBasligi}</span>
      </div>
      <div className="yp-display mt-0.5 text-lg font-extrabold text-(--yp-on) tabular-nums group-hover:text-(--yp-marka) 2xl:text-xl">{deger}</div>
      <div className="truncate text-[10px] text-(--yp-soluk)">{altMetin}</div>
    </button>
  );
}

AktifKutu.propTypes = {
  ikon: PropTypes.elementType.isRequired,
  baslik: PropTypes.string.isRequired,
  deger: PropTypes.string.isRequired,
  altMetin: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};
