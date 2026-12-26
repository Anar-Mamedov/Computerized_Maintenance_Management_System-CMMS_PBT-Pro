import React from "react";
import PropTypes from "prop-types";
import { Checkbox, Popover } from "antd";
import { useTranslation } from "react-i18next";
import { LuListFilter } from "react-icons/lu";

/** Panel basligindaki "Sutunlar" dugmesi ve gorunur sutunlarin isaretlendigi pencere; `kolonAyarlari` useKolonAyarlari sonucudur. */
export default function SutunSecici({ kolonAyarlari, acik, onAcikDegisti }) {
  const { t } = useTranslation();

  const secenekler = (
    <div className="yp-tokenlar w-56 p-2">
      <p className="border-b border-(--yp-cizgi) px-2 pt-1 pb-1.5 text-xs font-semibold text-(--yp-on)">{t("yonetimPaneli.ekipman.gorunurSutunlar")}</p>
      <div className="mt-1 flex flex-col">
        {kolonAyarlari.kolonlar.map((kolon) => (
          <label key={kolon.key} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-(--yp-muted)">
            <Checkbox checked={kolon.gorunur} onChange={(event) => kolonAyarlari.gorunurlukDegistir(kolon.key, event.target.checked)} />
            <span className="text-(--yp-on)">{kolon.baslik}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <Popover content={secenekler} trigger="click" placement="bottomRight" open={acik} onOpenChange={onAcikDegisti} rootClassName="yp-acilir" arrow={false}>
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-2 py-1 text-[11px] font-medium text-(--yp-soluk) hover:text-(--yp-on)"
      >
        <LuListFilter size={12} />
        <span>{t("yonetimPaneli.ekipman.sutunlar")}</span>
      </button>
    </Popover>
  );
}

SutunSecici.propTypes = {
  kolonAyarlari: PropTypes.shape({
    kolonlar: PropTypes.arrayOf(PropTypes.shape({ key: PropTypes.string.isRequired, baslik: PropTypes.string.isRequired, gorunur: PropTypes.bool.isRequired })).isRequired,
    gorunurlukDegistir: PropTypes.func.isRequired,
  }).isRequired,
  acik: PropTypes.bool.isRequired,
  onAcikDegisti: PropTypes.func.isRequired,
};
