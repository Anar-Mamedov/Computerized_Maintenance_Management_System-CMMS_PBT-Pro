import React from "react";
import PropTypes from "prop-types";
import { Popconfirm } from "antd";
import { useTranslation } from "react-i18next";
import { LuCheck, LuLayoutDashboard, LuRefreshCw, LuRotateCcw } from "react-icons/lu";
import LocalizedDateText from "../../../../utils/components/LocalizedDateText";

export const PERSPEKTIFLER = ["yonetim", "operasyon", "depo"];

/**
 * Sayfa basligi: verinin son alindigi an, perspektif sekmeleri, kart duzenleme ve Yenile. Kartlar yalnizca Yonetim
 * perspektifinde duzenlenir; duzenleme acikken "Varsayilana Don" ve "Bitir" gorunur.
 */
export default function DashboardBasligi({ sonGuncelleme, perspektif, onPerspektifDegisti, duzenleniyor, onDuzenlemeDegisti, varsayilanMi, onVarsayilanaDon, onYenile }) {
  const { t } = useTranslation();

  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="min-w-0 text-xs text-(--yp-soluk)">
        {duzenleniyor ? (
          t("yonetimPaneli.duzen.ipucu")
        ) : (
          <>
            {t("sonGuncelleme")}: {sonGuncelleme ? <LocalizedDateText value={sonGuncelleme} dateFormat="L LT" /> : "—"}
          </>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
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
        {perspektif === "yonetim" && !duzenleniyor && (
          <button type="button" className="yp-dugme gap-1.5" onClick={() => onDuzenlemeDegisti(true)}>
            <LuLayoutDashboard size={14} />
            <span className="hidden sm:inline">{t("duzenle")}</span>
          </button>
        )}
        {duzenleniyor && (
          <>
            <Popconfirm title={t("yonetimPaneli.duzen.varsayilanaDonOnay")} okText={t("evet")} cancelText={t("hayir")} onConfirm={onVarsayilanaDon} placement="bottomRight">
              <button type="button" className="yp-dugme gap-1.5" disabled={varsayilanMi}>
                <LuRotateCcw size={14} />
                {t("yonetimPaneli.duzen.varsayilanaDon")}
              </button>
            </Popconfirm>
            <button type="button" className="yp-dugme-birincil gap-1.5" onClick={() => onDuzenlemeDegisti(false)}>
              <LuCheck size={14} />
              {t("bitir")}
            </button>
          </>
        )}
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
  duzenleniyor: PropTypes.bool.isRequired,
  onDuzenlemeDegisti: PropTypes.func.isRequired,
  varsayilanMi: PropTypes.bool.isRequired,
  onVarsayilanaDon: PropTypes.func.isRequired,
  onYenile: PropTypes.func.isRequired,
};
