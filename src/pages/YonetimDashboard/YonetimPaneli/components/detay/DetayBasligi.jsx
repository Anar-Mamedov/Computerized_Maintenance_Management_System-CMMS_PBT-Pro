import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuArrowLeft, LuCalendar, LuChevronRight, LuMapPin, LuMaximize2, LuMinimize2, LuX } from "react-icons/lu";

const IKON_DUGMESI = "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-(--yp-on) transition-colors hover:bg-(--yp-vurgu)";
const ETIKET = "inline-flex items-center gap-1 rounded-sm border border-(--yp-cizgi) bg-white px-2 py-0.5 text-(--yp-soluk)";

/** Detay penceresinin ust bandi: gezinme yolu, geri, baslik, lokasyon / donem etiketleri, genis gorunum ve kapatma. */
export default function DetayBasligi({ basliklar, altBaslik, lokasyonMetni, donemMetni, genis, onGenislikDegisti, onGeri, onSeviyeyeDon, onKapat }) {
  const { t } = useTranslation();
  const sonSira = basliklar.length - 1;

  return (
    <div className="space-y-2 border-b border-(--yp-cizgi) bg-(--yp-yuzey) px-5 py-3.5">
      <div className="flex items-center justify-between gap-2">
        <nav aria-label={t("yonetimPaneli.detay.gezinmeYolu")} className="flex min-w-0 flex-wrap items-center gap-1 text-[11px] text-(--yp-soluk)">
          <button type="button" onClick={onKapat} className="cursor-pointer font-medium transition-colors hover:text-(--yp-marka)">
            {t("yonetimPaneli.detay.dashboard")}
          </button>
          {basliklar.map(({ id, baslik }, sira) => (
            <span key={id} className="inline-flex min-w-0 items-center gap-1">
              <LuChevronRight size={12} className="shrink-0 opacity-60" />
              {sira === sonSira ? (
                <span className="max-w-[240px] truncate font-semibold text-(--yp-on)">{baslik}</span>
              ) : (
                <button type="button" onClick={() => onSeviyeyeDon(sira)} title={baslik} className="min-w-0 cursor-pointer transition-colors hover:text-(--yp-marka)">
                  <span className="block max-w-[170px] truncate">{baslik}</span>
                </button>
              )}
            </span>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onGenislikDegisti}
            aria-label={t(genis ? "yonetimPaneli.detay.paneliDaralt" : "yonetimPaneli.detay.tamGenislik")}
            title={t(genis ? "yonetimPaneli.detay.normalGenislik" : "yonetimPaneli.detay.genisGorunum")}
            className={IKON_DUGMESI}
          >
            {genis ? <LuMinimize2 size={14} /> : <LuMaximize2 size={14} />}
          </button>
          <button type="button" onClick={onKapat} aria-label={t("yonetimPaneli.detay.kapat")} className={IKON_DUGMESI}>
            <LuX size={16} />
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {sonSira > 0 && (
            <button
              type="button"
              onClick={onGeri}
              className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-(--yp-input) bg-white px-2 text-xs font-medium text-(--yp-on) shadow-sm hover:bg-(--yp-vurgu)"
            >
              <LuArrowLeft size={14} />
              {t("yonetimPaneli.detay.geri")}
            </button>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-(--yp-on)">{basliklar[sonSira].baslik}</h2>
            {altBaslik && <p className="truncate text-xs text-(--yp-soluk)">{altBaslik}</p>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className={ETIKET}>
            <LuMapPin size={12} className="text-(--yp-marka)" />
            <span className="max-w-[180px] truncate font-medium text-(--yp-on)">{lokasyonMetni}</span>
          </span>
          <span className={ETIKET}>
            <LuCalendar size={12} className="text-(--yp-marka)" />
            <span className="font-medium text-(--yp-on) tabular-nums">{donemMetni}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

DetayBasligi.propTypes = {
  basliklar: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.number.isRequired, baslik: PropTypes.string.isRequired })).isRequired,
  altBaslik: PropTypes.string,
  lokasyonMetni: PropTypes.string.isRequired,
  donemMetni: PropTypes.string.isRequired,
  genis: PropTypes.bool.isRequired,
  onGenislikDegisti: PropTypes.func.isRequired,
  onGeri: PropTypes.func.isRequired,
  onSeviyeyeDon: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};
