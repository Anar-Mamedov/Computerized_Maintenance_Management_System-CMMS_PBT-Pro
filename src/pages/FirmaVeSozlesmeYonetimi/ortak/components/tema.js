/**
 * Ekranlardaki antd bileşenlerinin (seçim kutuları, girişler, tablo, modal) tasarımdaki ölçü ve renklerle
 * çizilmesi için ConfigProvider teması. Değerler firmaSozlesme.css'teki --fs-* renklerinin hex karşılığıdır.
 */
export const FS_TEMA = {
  token: {
    colorPrimary: "#0776f9",
    colorText: "#1a222e",
    colorTextPlaceholder: "#9aa0a8",
    colorBorder: "#e1e5eb",
    colorBorderSecondary: "#e1e5eb",
    colorBgContainerDisabled: "#f4f5f8",
    colorTextDisabled: "#6e7580",
    borderRadius: 6,
    controlHeight: 36,
    fontSize: 12,
    fontFamily: '"Inter", "Segoe UI", Arial, sans-serif',
  },
  components: {
    Table: {
      headerBg: "#f4f5f8",
      headerColor: "#6e7580",
      headerSplitColor: "transparent",
      rowHoverBg: "#f4f5f8",
      rowSelectedBg: "#e5f8eb",
      rowSelectedHoverBg: "#e5f8eb",
      borderColor: "#e1e5eb",
      headerBorderRadius: 0,
    },
    // Tasarımdaki yerel onay kutusunun koyu gri kenarlığı.
    Checkbox: { controlInteractiveSize: 15, borderRadiusSM: 3, colorBorder: "#767676" },
  },
};

/** Filtre satırındaki daha küçük kontroller (tasarımda 34px, 11px yazı). */
export const FS_FILTRE_TEMASI = { token: { controlHeight: 34, fontSize: 11 } };
