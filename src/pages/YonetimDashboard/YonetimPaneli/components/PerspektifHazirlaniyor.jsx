import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuLayers } from "react-icons/lu";

/** Henuz kapsami acilmamis perspektif (Ekipman & Operasyon, Malzeme & Depo) icin bilgilendirme karti. */
export default function PerspektifHazirlaniyor({ perspektif, onYonetimeDon }) {
  const { t } = useTranslation();

  return (
    <div className="yp-kart mx-auto my-8 max-w-2xl p-8 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-(--yp-marka-soft) text-(--yp-marka)">
        <LuLayers size={20} />
      </div>
      <h2 className="text-lg font-bold text-(--yp-on)">{t("yonetimPaneli.perspektif.baslik", { perspektif: t(`yonetimPaneli.perspektif.${perspektif}`) })}</h2>
      <p className="mt-1.5 text-sm text-(--yp-soluk)">{t(`yonetimPaneli.perspektif.${perspektif}Aciklama`)}</p>
      <p className="mt-3 rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-4 py-2.5 text-xs text-(--yp-on)">{t("yonetimPaneli.perspektif.hazirlaniyor")}</p>
      <div className="mt-5 flex justify-center">
        <button type="button" className="yp-dugme-birincil" onClick={onYonetimeDon}>
          {t("yonetimPaneli.perspektif.yonetimeDon")}
        </button>
      </div>
    </div>
  );
}

PerspektifHazirlaniyor.propTypes = {
  perspektif: PropTypes.string.isRequired,
  onYonetimeDon: PropTypes.func.isRequired,
};
