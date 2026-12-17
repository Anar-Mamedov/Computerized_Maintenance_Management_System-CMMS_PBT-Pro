import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Select } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { t } from "i18next";
import AxiosInstance from "../../api/http";

/**
 * Sözleşme formundaki "Sözleşme Tipi" seçici (react-hook-form). Alan değeri tipin ID'sidir
 * (CAS_TIP_KOD_ID = TB_CARI_SOZLESME_TIPI_ID). Yalnız aktif tipler listelenir; kayıtlı tip artık pasifse
 * `mevcutEtiket` ile seçenek olarak eklenir. Tipin zorunlu alan bayrakları için yüklenen liste
 * `onTiplerYuklendi` ile ekrana verilir; `yenilemeAnahtari` değişince liste yeniden alınır.
 */
export default function SozlesmeTipiSelectbox({ name, isRequired = false, placeholder, mevcutEtiket, onTiplerYuklendi, yenilemeAnahtari = 0 }) {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext();
  const [tipler, setTipler] = useState([]);
  const [loading, setLoading] = useState(false);
  const seciliId = watch(name);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    AxiosInstance.get("SozlesmeYonetim/GetSozlesmeTipiList?sadeceAktif=true")
      .then((response) => {
        if (cancelled) return;
        const liste = response?.data || [];
        setTipler(liste);
        onTiplerYuklendi?.(liste);
      })
      .catch((error) => console.error("Sözleşme tipleri alınamadı:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [yenilemeAnahtari, onTiplerYuklendi]);

  const options = useMemo(() => {
    const liste = tipler.map((tip) => ({ value: tip.TB_CARI_SOZLESME_TIPI_ID, label: tip.CST_TANIM }));
    if (seciliId && mevcutEtiket && !liste.some((secenek) => secenek.value === seciliId)) {
      liste.unshift({ value: seciliId, label: mevcutEtiket });
    }
    return liste;
  }, [tipler, seciliId, mevcutEtiket]);

  return (
    <>
      <Controller
        name={name}
        control={control}
        rules={{ required: isRequired ? t("alanBosBirakilamaz") : false }}
        render={({ field }) => (
          <Select
            {...field}
            value={field.value ?? undefined}
            onChange={(deger) => field.onChange(deger ?? null)}
            status={errors[name] ? "error" : ""}
            style={{ width: "100%" }}
            placeholder={placeholder}
            options={options}
            loading={loading}
            optionFilterProp="label"
            allowClear
            showSearch
          />
        )}
      />
      {errors[name] && <div style={{ color: "red", marginTop: "5px" }}>{errors[name].message}</div>}
    </>
  );
}

SozlesmeTipiSelectbox.propTypes = {
  name: PropTypes.string.isRequired,
  isRequired: PropTypes.bool,
  placeholder: PropTypes.string,
  mevcutEtiket: PropTypes.string,
  onTiplerYuklendi: PropTypes.func,
  yenilemeAnahtari: PropTypes.number,
};
