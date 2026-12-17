import React from "react";
import PropTypes from "prop-types";
import { ConfigProvider, Input } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { LuSearch, LuX } from "react-icons/lu";
import KodFilterSelectbox from "../../../../utils/components/KodFilterSelectbox";
import LokasyonTablo from "../../../../utils/components/LokasyonTablo";
import AktifPasifHepsiSelect from "../../../../utils/components/AktifPasifHepsiSelect";
import { FS_FILTRE_TEMASI } from "../../ortak/components/tema";
import { FIRMA_TIPI_KOD_GRUBU, SEKTOR_KOD_GRUBU } from "../firmaKodGruplari";

/** Firma listesinin açılır filtre satırı: arama, firma tipi, lokasyon, sektör, durum ve temizle. */
export default function FirmaFiltreleri({ onTemizle }) {
  const { t } = useTranslation();
  const { control, watch } = useFormContext();

  return (
    <ConfigProvider theme={FS_FILTRE_TEMASI}>
      <div className="fs-filter-row">
        <div className="fs-search-field">
          <Controller
            name="arama"
            control={control}
            render={({ field }) => <Input {...field} aria-label={t("firmaSozlesme.firma.ara")} prefix={<LuSearch size={16} color="#6e7580" />} placeholder={t("firmaSozlesme.firma.aramaPlaceholder")} />}
          />
        </div>
        <div className="fs-filtre">
          <Controller
            name="firmaTipIds"
            control={control}
            render={({ field }) => <KodFilterSelectbox kodGrubu={FIRMA_TIPI_KOD_GRUBU} placeholder={t("firmaSozlesme.firma.firmaTipi")} value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="fs-filtre">
          <LokasyonTablo multiple lokasyonFieldName="lokasyonTanim" lokasyonIdFieldName="lokasyonIds" workshopSelectedId={watch("lokasyonIds") || []} placeholder={t("firmaSozlesme.lokasyon")} />
        </div>
        <div className="fs-filtre">
          <Controller
            name="sektorIds"
            control={control}
            render={({ field }) => <KodFilterSelectbox kodGrubu={SEKTOR_KOD_GRUBU} placeholder={t("firmaSozlesme.firma.sektor")} value={field.value} onChange={field.onChange} />}
          />
        </div>
        <div className="fs-filtre">
          <Controller
            name="durum"
            control={control}
            render={({ field }) => (
              <AktifPasifHepsiSelect
                value={field.value}
                onChange={field.onChange}
                style={{ width: "100%" }}
                // Tasarımda "tümü" seçeneği kutuda "Durum: Tümü" olarak görünür.
                labelRender={(secenek) => (secenek.value === -1 ? t("firmaSozlesme.durum.tumu") : secenek.label)}
              />
            )}
          />
        </div>
        <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.filtreleriTemizle")} onClick={onTemizle}>
          <LuX size={17} />
        </button>
      </div>
    </ConfigProvider>
  );
}

FirmaFiltreleri.propTypes = { onTemizle: PropTypes.func.isRequired };
