import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuRefreshCw } from "react-icons/lu";
import LocalizedDateText from "../../../../utils/components/LocalizedDateText";

export const PERSPEKTIFLER = ["yonetim", "operasyon", "depo"];

/** Sayfa basligi: verinin son alindigi an, perspektif sekmeleri ve Yenile. */
export default function DashboardBasligi({ sonGuncelleme, perspektif, onPerspektifDegisti, onYenile }) {
  const { t } = useTranslation();

  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="min-w-0 text-xs text-(--yp-soluk)">
        {t("sonGuncelleme")}: {sonGuncelleme ? <LocalizedDateText value={sonGuncelleme} dateFormat="L LT" /> : "—"}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-(--yp-cizgi) bg-white p-0.5 shadow-xs" role="tablist" aria-label={t("yonetimPaneli.perspektif.aria")}>
          {PERSPEKTIFLER.map((id) => {
            const secili = perspektif === id;
            const durum = secili ? "bg-(--yp-lacivert) text-(--yp-lacivert-on) shadow-xs" : "text-(--yp-soluk) hover:bg-(--yp-muted)/70 hover:text-(--yp-on)";
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={secili}
                onClick={() => onPerspektifDegisti(id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${durum}`}
              >
                <span>{t(`yonetimPaneli.perspektif.${id}`)}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="yp-dugme gap-1.5" onClick={onYenile} title={t("yonetimPaneli.verileriYenile")}>
          <LuRefreshCw size={14} />
          <span className="hidden sm:inline">{t("yenile")}</span>
        </button>
      </div>
    </header>
  );
}

DashboardBasligi.propTypes = {
  sonGuncelleme: PropTypes.string,
  perspektif: PropTypes.string.isRequired,
  onPerspektifDegisti: PropTypes.func.isRequired,
  onYenile: PropTypes.func.isRequired,
};
