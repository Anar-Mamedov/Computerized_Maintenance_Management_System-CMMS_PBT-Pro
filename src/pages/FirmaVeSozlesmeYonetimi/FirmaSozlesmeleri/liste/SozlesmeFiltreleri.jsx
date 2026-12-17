import React from "react";
import PropTypes from "prop-types";
import { Checkbox, ConfigProvider, Input, Select } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuSearch, LuX } from "react-icons/lu";
import FirmaFilterSelectbox from "../../../../utils/components/FirmaFilterSelectbox";
import SozlesmeTipiFilterSelectbox from "../../../../utils/components/SozlesmeTipiFilterSelectbox";
import LokasyonTablo from "../../../../utils/components/LokasyonTablo";
import { FS_FILTRE_TEMASI } from "../../ortak/components/tema";
import { SOZLESME_DURUM_FILTRELERI } from "./sozlesmeListeGovdesi";

/** Sözleşme listesinin açılır filtre satırı: arama, firma, sözleşme tipi, lokasyon, durum, temizle ve Sektör kolonu. */
export default function SozlesmeFiltreleri({ onTemizle, sektorGoster, onSektorGoster }) {
  const { t } = useTranslation();
  const { control, watch } = useFormContext();

  return (
    <ConfigProvider theme={FS_FILTRE_TEMASI}>
      <div className="fs-filter-row">
        <div className="fs-search-field">
          <Controller
            name="arama"
            control={control}
            render={({ field }) => <Input {...field} aria-label={t("firmaSozlesme.sozlesme.ara")} prefix={<LuSearch size={16} color="#6e7580" />} placeholder={t("firmaSozlesme.sozlesme.aramaPlaceholder")} />}
          />
        </div>
        <div className="fs-filtre">
          <Controller name="firmaIds" control={control} render={({ field }) => <FirmaFilterSelectbox placeholder={t("firmaSozlesme.sozlesme.tumFirmalar")} value={field.value} onChange={field.onChange} />} />
        </div>
        <div className="fs-filtre">
          <Controller
            name="sozlesmeTipIds"
            control={control}
            render={({ field }) => <SozlesmeTipiFilterSelectbox placeholder={t("firmaSozlesme.sozlesme.sozlesmeTipi")} value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="fs-filtre">
          <LokasyonTablo multiple lokasyonFieldName="lokasyonTanim" lokasyonIdFieldName="lokasyonIds" workshopSelectedId={watch("lokasyonIds") || []} placeholder={t("firmaSozlesme.lokasyon")} />
        </div>
        <div className="fs-filtre">
          <Controller
            name="durum"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                aria-label={t("firmaSozlesme.durum.baslik")}
                style={{ width: "100%" }}
                options={[{ value: "", label: t("firmaSozlesme.durum.tumu") }, ...SOZLESME_DURUM_FILTRELERI.map((durum) => ({ value: durum, label: t(`firmaSozlesme.durum.filtre.${durum}`) }))]}
              />
            )}
          />
        </div>
        <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.filtreleriTemizle")} onClick={onTemizle}>
          <LuX size={17} />
        </button>
        <Checkbox className="fs-check-field" checked={sektorGoster} onChange={(olay) => onSektorGoster(olay.target.checked)}>
          {t("firmaSozlesme.firma.sektor")}
        </Checkbox>
      </div>
    </ConfigProvider>
  );
}

SozlesmeFiltreleri.propTypes = { onTemizle: PropTypes.func.isRequired, sektorGoster: PropTypes.bool.isRequired, onSektorGoster: PropTypes.func.isRequired };
