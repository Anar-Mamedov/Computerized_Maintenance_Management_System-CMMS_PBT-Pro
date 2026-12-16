import React from "react";
import PropTypes from "prop-types";
import { InputNumber, Typography } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { formatNumberWithSeparators, getNumberSeparatorsByLanguage, parseLocalizedNumber } from "../../../../../../../../utils/numberLocale";

const { Text } = Typography;

const satirStili = { display: "flex", flexWrap: "wrap", alignItems: "center", maxWidth: "480px", gap: "10px", width: "100%", justifyContent: "space-between" };
const alanlarStili = { display: "flex", alignItems: "center", maxWidth: "300px", gap: "10px", width: "100%" };

/**
 * Maliyetler sekmesinin bir satırı: solda gerçekleşen, sağda öngörülen (salt okunur) değer.
 * `gercekKilitli` gerçekleşen değeri başka sekmeden gelen satırlarda elle girişi kapatır.
 * `bosSifir` silinen değeri boş bırakmaz, 0 yapar.
 */
export default function MaliyetSatiri({ etiket, gercekAlan, ongorulenAlan, gercekKilitli = false, kalin = false, kurallar, bosSifir = false }) {
  const {
    control,
    formState: { errors },
  } = useFormContext();
  const { i18n } = useTranslation();
  const dil = i18n.language;
  const hata = errors[gercekAlan];

  const sayiAlani = {
    min: 0,
    style: { width: "145px" },
    formatter: (deger) => formatNumberWithSeparators(deger, dil),
    parser: (deger) => parseLocalizedNumber(deger, dil),
    decimalSeparator: getNumberSeparatorsByLanguage(dil).decimal,
  };

  return (
    <div style={satirStili}>
      <Text style={{ fontSize: "14px", fontWeight: kalin ? "600" : "normal" }}>{etiket}</Text>
      <div style={alanlarStili}>
        <Controller
          name={gercekAlan}
          control={control}
          rules={kurallar}
          render={({ field }) => (
            <InputNumber {...field} {...sayiAlani} disabled={gercekKilitli} status={hata ? "error" : ""} onChange={(deger) => field.onChange(bosSifir ? (deger ?? 0) : deger)} />
          )}
        />
        <Controller name={ongorulenAlan} control={control} render={({ field }) => <InputNumber {...field} {...sayiAlani} disabled />} />
        {hata && <div style={{ color: "red", marginTop: "5px" }}>{hata.message}</div>}
      </div>
    </div>
  );
}

MaliyetSatiri.propTypes = {
  etiket: PropTypes.string.isRequired,
  gercekAlan: PropTypes.string.isRequired,
  ongorulenAlan: PropTypes.string.isRequired,
  gercekKilitli: PropTypes.bool,
  kalin: PropTypes.bool,
  kurallar: PropTypes.object,
  bosSifir: PropTypes.bool,
};
