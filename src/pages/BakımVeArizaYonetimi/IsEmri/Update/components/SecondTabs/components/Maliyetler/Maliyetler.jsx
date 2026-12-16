import React from "react";
import PropTypes from "prop-types";
import { Typography } from "antd";
import { useTranslation } from "react-i18next";
import MaliyetSatiri from "./MaliyetSatiri";

const { Text } = Typography;

// Malzeme, işçilik ve dış servis maliyeti Malzeme, Personel ve Dış Servis sekmelerinden gelir (salt okunur);
// genel giderler, indirim ve KDV burada girilir. Toplam, useIsEmriMaliyetleri ile hesaplanır.
export default function Maliyetler({ fieldRequirements }) {
  const { t } = useTranslation();
  const toplamZorunlu = Boolean(fieldRequirements?.toplamMaliyetGercek);

  return (
    <div style={{ paddingBottom: "35px" }}>
      <div style={{ display: "flex", gap: "10px", flexDirection: "column", width: "100%", maxWidth: "450px" }}>
        <div style={{ borderBottom: "1px solid #e8e8e8", marginBottom: "5px", paddingBottom: "5px", width: "100%" }}>
          <Text style={{ fontSize: "14px", fontWeight: "500", color: "#0062ff" }}>{t("workOrder.costs.title")}</Text>
        </div>
        <div style={{ width: "100%", maxWidth: "450px" }}>
          <div style={{ width: "300px", display: "flex", justifyContent: "space-between", float: "inline-end" }}>
            <Text style={{ fontSize: "14px" }}>{t("workOrder.costs.actual")}</Text>
            <Text style={{ fontSize: "14px", width: "145px" }}>{t("workOrder.costs.planned")}</Text>
          </div>
        </div>
        <MaliyetSatiri etiket={t("workOrder.costs.material")} gercekAlan="malzemeMaliyetiGercek" ongorulenAlan="malzemeMaliyetiOngorulen" gercekKilitli />
        <MaliyetSatiri etiket={t("workOrder.costs.labor")} gercekAlan="iscilikMaliyetiGercek" ongorulenAlan="iscilikMaliyetiOngorulen" gercekKilitli />
        <MaliyetSatiri etiket={t("workOrder.costs.externalService")} gercekAlan="maliyet" ongorulenAlan="disServisMaliyetiOngorulen" gercekKilitli />
        <MaliyetSatiri etiket={t("workOrder.costs.overhead")} gercekAlan="genelGiderlerGercek" ongorulenAlan="genelGiderlerOngorulen" bosSifir />
        <MaliyetSatiri etiket={t("workOrder.costs.discount")} gercekAlan="indirimGercek" ongorulenAlan="indirimOngorulen" bosSifir />
        <MaliyetSatiri etiket={t("workOrder.costs.vat")} gercekAlan="kdvGercek" ongorulenAlan="kdvOngorulen" bosSifir />
        <MaliyetSatiri
          etiket={t("workOrder.costs.total")}
          gercekAlan="toplamMaliyetGercek"
          ongorulenAlan="toplamMaliyetOngorulen"
          gercekKilitli
          kalin={toplamZorunlu}
          kurallar={{ required: toplamZorunlu ? t("alanBosBirakilamaz") : false }}
        />
      </div>
    </div>
  );
}

Maliyetler.propTypes = {
  fieldRequirements: PropTypes.object,
};
