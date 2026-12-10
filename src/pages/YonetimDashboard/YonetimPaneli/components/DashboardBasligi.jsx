import React from "react";
import PropTypes from "prop-types";
import { Dropdown } from "antd";
import { useTranslation } from "react-i18next";
import { LuChevronDown, LuLock, LuRefreshCw, LuShieldCheck } from "react-icons/lu";
import LocalizedDateText from "../../../../utils/components/LocalizedDateText";

export const PERSPEKTIFLER = ["yonetim", "operasyon", "depo"];

/** Sayfa basligi: ad ve surum, son guncelleme, perspektif sekmeleri, rol secici ve Yenile. */
export default function DashboardBasligi({ sonGuncelleme, perspektif, onPerspektifDegisti, roller, rol, onRolDegisti, onYenile }) {
  const { t } = useTranslation();
  const rolKapsami = (item) => (item.Lokasyonlar ? t("yonetimPaneli.rol.lokasyonSayisi", { adet: item.Lokasyonlar.length }) : t("yonetimPaneli.rol.tumLokasyonlar"));

  const rolMenusu = {
    items: roller.map((item) => ({
      key: item.RolKodu,
      label: (
        <span className="text-xs">
          <span>{item.RolAdi}</span>
          <span className="ml-1.5 text-(--yp-soluk)">({rolKapsami(item)})</span>
        </span>
      ),
    })),
    selectable: true,
    selectedKeys: rol ? [rol.RolKodu] : [],
    onClick: ({ key }) => onRolDegisti(key),
  };

  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="yp-display text-xl font-extrabold tracking-tight text-(--yp-on) sm:text-2xl">{t("yonetimPaneli.baslik")}</h1>
          <span className="inline-flex items-center rounded-md border border-(--yp-cizgi) bg-white px-2 py-0.5 text-[11px] font-semibold text-(--yp-marka)">2.0</span>
        </div>
        <p className="mt-1 text-xs text-(--yp-soluk)">
          {t("sonGuncelleme")}: {sonGuncelleme ? <LocalizedDateText value={sonGuncelleme} dateFormat="L LT" /> : "—"} · {t("yonetimPaneli.mutabakatNotu")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center rounded-lg border border-(--yp-cizgi) bg-white p-0.5 shadow-xs" role="tablist" aria-label={t("yonetimPaneli.perspektif.aria")}>
          {PERSPEKTIFLER.map((id) => {
            const izinli = !rol || rol.Perspektifler.includes(id);
            const secili = perspektif === id;
            const durum = secili
              ? "bg-(--yp-lacivert) text-(--yp-lacivert-on) shadow-xs"
              : izinli
                ? "text-(--yp-soluk) hover:bg-(--yp-muted)/70 hover:text-(--yp-on)"
                : "cursor-not-allowed text-(--yp-soluk)/45";
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={secili}
                disabled={!izinli}
                onClick={() => onPerspektifDegisti(id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${durum}`}
              >
                {!izinli && <LuLock size={12} />}
                <span>{t(`yonetimPaneli.perspektif.${id}`)}</span>
              </button>
            );
          })}
        </div>
        {rol && (
          <Dropdown menu={rolMenusu} trigger={["click"]} placement="bottomRight" rootClassName="yp-acilir">
            <button type="button" className="yp-dugme min-w-[175px] justify-between gap-1.5" aria-label={t("yonetimPaneli.rol.aria")}>
              <LuShieldCheck size={14} className="text-(--yp-marka)" />
              <span>
                <span>{rol.RolAdi}</span>
                <span className="ml-1.5 font-normal text-(--yp-soluk)">({rolKapsami(rol)})</span>
              </span>
              <LuChevronDown size={16} className="opacity-50" />
            </button>
          </Dropdown>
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
  roller: PropTypes.array.isRequired,
  rol: PropTypes.shape({
    RolKodu: PropTypes.string.isRequired,
    RolAdi: PropTypes.string.isRequired,
    Lokasyonlar: PropTypes.arrayOf(PropTypes.number),
    Perspektifler: PropTypes.arrayOf(PropTypes.string).isRequired,
  }),
  onRolDegisti: PropTypes.func.isRequired,
  onYenile: PropTypes.func.isRequired,
};
