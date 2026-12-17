import React from "react";
import PropTypes from "prop-types";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuRotateCcw } from "react-icons/lu";
import FirmaFilterSelectbox from "../../../../utils/components/FirmaFilterSelectbox";
import SozlesmeTipiFilterSelectbox from "../../../../utils/components/SozlesmeTipiFilterSelectbox";
import LokasyonTablo from "../../../../utils/components/LokasyonTablo";

/** Analiz filtre çubuğu: firma, lokasyon, sözleşme tipi (global seçiciler) ve sıfırla. */
export default function AnalizFiltresi({ onSifirla }) {
  const { t } = useTranslation();
  const { control, watch } = useFormContext();

  return (
    <div className="fs-surface fs-analysis-filter">
      <div className="fs-filtre">
        <Controller name="firmaIds" control={control} render={({ field }) => <FirmaFilterSelectbox placeholder={t("firmaSozlesme.sozlesme.tumFirmalar")} value={field.value} onChange={field.onChange} />} />
      </div>
      <div className="fs-filtre">
        <LokasyonTablo multiple lokasyonFieldName="lokasyonTanim" lokasyonIdFieldName="lokasyonIds" workshopSelectedId={watch("lokasyonIds") || []} placeholder={t("firmaSozlesme.analiz.tumLokasyonlar")} />
      </div>
      <div className="fs-filtre">
        <Controller
          name="sozlesmeTipIds"
          control={control}
          render={({ field }) => <SozlesmeTipiFilterSelectbox placeholder={t("firmaSozlesme.analiz.tumTipler")} value={field.value} onChange={field.onChange} />}
        />
      </div>
      <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.analiz.filtreleriSifirla")} onClick={onSifirla}>
        <LuRotateCcw size={16} />
      </button>
    </div>
  );
}

AnalizFiltresi.propTypes = { onSifirla: PropTypes.func.isRequired };
