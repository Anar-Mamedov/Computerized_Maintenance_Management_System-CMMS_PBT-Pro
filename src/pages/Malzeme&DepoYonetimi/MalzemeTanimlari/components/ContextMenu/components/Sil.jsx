import React, { useCallback, useMemo } from "react";
import AxiosInstance from "../../../../../../api/http";
import { message, Popconfirm } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

const successStatuses = new Set([200, 201, 202]);

// AxiosInstance cevabın gövdesini döndürür: { has_error, status_code, status }.
const isDeleted = (result) => result.status === "fulfilled" && !result.value?.has_error && successStatuses.has(result.value?.status_code);

// Backend'in neden silinemediğini anlatan mesajı (hata cevabının ya da HTTP hatasının gövdesindeki status).
const failureReason = (result) => (result.status === "fulfilled" ? result.value?.status : result.reason?.response?.data?.status);

export default function Sil({ selectedRows, refreshTableData, disabled, hidePopover, icon, iconColor, title, description }) {
  const { t } = useTranslation();
  const rows = useMemo(() => (Array.isArray(selectedRows) ? selectedRows : []), [selectedRows]);
  const isDisabled = disabled || rows.length === 0;

  const handleDelete = useCallback(async () => {
    if (rows.length === 0) return;

    try {
      const results = await Promise.allSettled(
        rows.map((row) => {
          const stokId = row.TB_STOK_ID || row.key;
          return AxiosInstance.get(`DeleteStok?StokID=${stokId}`);
        })
      );

      const successes = results.filter(isDeleted).length;
      const failures = results.filter((result) => !isDeleted(result));

      if (successes) {
        message.success(t("malzemeTanimlari.sil.silindi", { count: successes }));
      }
      if (failures.length) {
        const reason = failures.map(failureReason).find(Boolean);
        message.error([t("malzemeTanimlari.sil.silinemedi", { count: failures.length }), reason].filter(Boolean).join(" "));
      }

      refreshTableData?.();
      hidePopover?.();
    } catch (error) {
      message.error(t("malzemeTanimlari.sil.hata"));
    }
  }, [hidePopover, refreshTableData, rows, t]);

  return (
    <div style={isDisabled ? { display: "none" } : {}}>
      <Popconfirm
        title="Silme İşlemi"
        description="Bu öğeyi silmek istediğinize emin misiniz?"
        onConfirm={handleDelete}
        okText="Evet"
        cancelText="Hayır"
        icon={
          <QuestionCircleOutlined
            style={{
              color: "red",
            }}
          />
        }
      >
        <div
          className="menu-item-hover"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "12px",
            cursor: "pointer",
            padding: "10px 12px",
            transition: "background-color 0.3s",
            width: "100%",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f5f5f5")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
        >
          <div>{icon && <span style={{ color: iconColor, fontSize: "18px", marginTop: "4px" }}>{icon}</span>}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {title && <span style={{ fontWeight: "500", color: "#262626", fontSize: "14px", lineHeight: "1.2" }}>{title}</span>}
            {description && <span style={{ fontSize: "12px", color: "#8c8c8c", marginTop: "4px", lineHeight: "1.4" }}>{description}</span>}
          </div>
        </div>
      </Popconfirm>
    </div>
  );
}
