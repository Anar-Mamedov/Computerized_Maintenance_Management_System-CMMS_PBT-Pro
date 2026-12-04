import React from "react";
import PropTypes from "prop-types";
import { ProfileOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

// Boş parçaları atlayarak "A · B" biçiminde birleştirir.
const birlestir = (...parcalar) =>
  parcalar
    .map((parca) => (typeof parca === "string" ? parca.trim() : parca))
    .filter(Boolean)
    .join(" · ");

// Kaynak bilgiler ayrı bir istekle değil, listedeki seçili satırdan gelir.
export default function KaynakIsEmriKarti({ satir }) {
  const { t } = useTranslation();

  const makine = birlestir(satir?.MAKINE_KODU, satir?.MAKINE_TANIMI);
  const lokasyonVeTip = birlestir(satir?.LOKASYON, satir?.ISEMRI_TIP);

  return (
    <div style={{ background: "#F7F8FA", borderRadius: "10px", padding: "12px 14px", marginBottom: "16px" }}>
      <div style={{ fontSize: "12px", color: "#6B7280", marginBottom: "8px" }}>{t("workOrder.duplicate.source")}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <ProfileOutlined style={{ fontSize: "20px", color: "#374151", flexShrink: 0, marginTop: "18px" }} />
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.45 }}>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#111827", marginBottom: "4px" }}>{satir?.ISEMRI_NO || "-"}</span>
          <span style={{ fontSize: "13px", color: "#111827" }}>{satir?.KONU || "-"}</span>
          {makine && <span style={{ fontSize: "12px", color: "#6B7280" }}>{makine}</span>}
          {lokasyonVeTip && <span style={{ fontSize: "12px", color: "#6B7280" }}>{lokasyonVeTip}</span>}
        </div>
      </div>
    </div>
  );
}

KaynakIsEmriKarti.propTypes = {
  satir: PropTypes.object,
};
