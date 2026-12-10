import React, { useState } from "react";
import PropTypes from "prop-types";
import { Checkbox, Popover } from "antd";
import { useTranslation } from "react-i18next";
import { LuCheck, LuChevronDown, LuMapPin } from "react-icons/lu";

/** Lokasyon filtresi: tumu ya da birden cok lokasyon secimi. Bos secim "Tum Lokasyonlar" demektir. */
export default function LokasyonSecici({ lokasyonlar, seciliIds, onDegisti }) {
  const { t } = useTranslation();
  const [acik, setAcik] = useState(false);

  const etiket =
    seciliIds.length === 0
      ? t("tumLokasyonlar")
      : seciliIds.length === 1
        ? (lokasyonlar.find((item) => item.LokasyonID === seciliIds[0])?.LokasyonAdi ?? t("yonetimPaneli.filtre.lokasyonSayisi", { adet: 1 }))
        : t("yonetimPaneli.filtre.lokasyonSecili", { adet: seciliIds.length });

  const degistir = (id) => onDegisti(seciliIds.includes(id) ? seciliIds.filter((item) => item !== id) : [...seciliIds, id]);

  const icerik = (
    <div className="yp-tokenlar w-72 p-2">
      <div className="mb-1 flex items-center justify-between border-b border-(--yp-cizgi) px-2 py-1.5">
        <span className="text-xs font-semibold text-(--yp-on)">{t("yonetimPaneli.filtre.lokasyonSecimi")}</span>
        {seciliIds.length > 0 && (
          <button type="button" onClick={() => onDegisti([])} className="cursor-pointer text-[11px] font-medium text-(--yp-marka) hover:underline">
            {t("yonetimPaneli.filtre.tumunuGoster")}
          </button>
        )}
      </div>
      <div className="max-h-60 space-y-0.5 overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            onDegisti([]);
            setAcik(false);
          }}
          className={`flex w-full cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs hover:bg-(--yp-muted) ${seciliIds.length === 0 ? "bg-(--yp-marka-soft) font-semibold text-(--yp-marka)" : "text-(--yp-on)"}`}
        >
          <span>{t("yonetimPaneli.filtre.tumLokasyonlarAdet", { adet: lokasyonlar.length })}</span>
          {seciliIds.length === 0 && <LuCheck size={14} />}
        </button>
        {lokasyonlar.map((lokasyon) => (
          <label key={lokasyon.LokasyonID} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-(--yp-muted)">
            <Checkbox checked={seciliIds.includes(lokasyon.LokasyonID)} onChange={() => degistir(lokasyon.LokasyonID)} />
            <span className="flex-1 truncate text-(--yp-on)">{lokasyon.LokasyonAdi}</span>
            <span className="text-[10px] text-(--yp-soluk)">{lokasyon.LokasyonKodu}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <Popover content={icerik} trigger="click" placement="bottomLeft" open={acik} onOpenChange={setAcik} rootClassName="yp-acilir" arrow={false}>
      <button type="button" className="yp-dugme" aria-label={t("yonetimPaneli.filtre.lokasyonAria")}>
        <LuMapPin size={14} className="text-(--yp-marka)" />
        <span className="max-w-[220px] truncate">{etiket}</span>
        <LuChevronDown size={14} className="text-(--yp-soluk)" />
      </button>
    </Popover>
  );
}

LokasyonSecici.propTypes = {
  lokasyonlar: PropTypes.arrayOf(
    PropTypes.shape({
      LokasyonID: PropTypes.number.isRequired,
      LokasyonKodu: PropTypes.string,
      LokasyonAdi: PropTypes.string.isRequired,
    })
  ).isRequired,
  seciliIds: PropTypes.arrayOf(PropTypes.number).isRequired,
  onDegisti: PropTypes.func.isRequired,
};
