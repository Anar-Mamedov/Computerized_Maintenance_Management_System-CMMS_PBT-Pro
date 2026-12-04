import React from "react";
import { Button, Checkbox, ConfigProvider } from "antd";
import { Controller, useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { BILGI_GRUPLARI, GENEL_BILGILER_ETIKETI } from "./bilgiGrubuSabitleri";

// Tasarımdaki yuvarlak, koyu işaretli seçim kutuları yalnızca bu bölüm için ayarlanır.
const SECIM_KUTUSU_TEMASI = {
  components: {
    Checkbox: {
      colorPrimary: "#111827",
      colorPrimaryHover: "#374151",
      borderRadiusSM: 8,
    },
  },
};

export default function BilgiGruplari() {
  const { t } = useTranslation();
  const { control, setValue } = useFormContext();

  const tumunuAyarla = (secili) => {
    BILGI_GRUPLARI.forEach(({ alan }) => setValue(alan, secili));
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <span style={{ fontSize: "14px", fontWeight: 600, color: "#111827" }}>{t("workOrder.duplicate.groupsTitle")}</span>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <Button type="link" size="small" style={{ padding: 0, height: "auto" }} onClick={() => tumunuAyarla(true)}>
            {t("workOrder.duplicate.selectAll")}
          </Button>
          <span style={{ color: "#D1D5DB" }}>|</span>
          <Button type="link" size="small" style={{ padding: 0, height: "auto", color: "#6B7280" }} onClick={() => tumunuAyarla(false)}>
            {t("workOrder.duplicate.clearSelection")}
          </Button>
        </div>
      </div>

      <ConfigProvider theme={SECIM_KUTUSU_TEMASI}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: "14px", columnGap: "16px" }}>
          <Checkbox checked disabled>
            <span style={{ color: "#111827" }}>{t(GENEL_BILGILER_ETIKETI)}</span>
          </Checkbox>
          {BILGI_GRUPLARI.map(({ alan, etiket }) => (
            <Controller
              key={alan}
              name={alan}
              control={control}
              render={({ field }) => (
                <Checkbox checked={Boolean(field.value)} onChange={(event) => field.onChange(event.target.checked)}>
                  {t(etiket)}
                </Checkbox>
              )}
            />
          ))}
        </div>
      </ConfigProvider>
    </div>
  );
}
