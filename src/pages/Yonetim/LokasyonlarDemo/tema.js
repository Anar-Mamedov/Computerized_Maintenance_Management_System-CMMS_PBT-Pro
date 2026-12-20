import { theme } from "antd";

/** Tasarım renklerinin antd token'ları için onaltılık karşılıkları (antd oklch okumaz); CSS'teki --ld-* ile aynı renklerdir. */
const RENK = { on: "#1b222e", vurgu: "#eaf1f8", input: "#d0d4db", zemin: "#f1f4f6" };

export const TEMA = {
  token: { colorText: RENK.on, fontFamily: "Manrope, system-ui, sans-serif", borderRadius: 4 },
  components: {
    Select: {
      controlHeight: 36,
      fontSize: 14,
      colorBorder: RENK.input,
      borderRadiusLG: 4,
      borderRadiusSM: 2,
      optionPadding: "6px 8px",
      optionHeight: 32,
      optionLineHeight: "20px",
      optionActiveBg: RENK.vurgu,
      optionSelectedBg: "transparent",
      optionSelectedFontWeight: 400,
    },
    Switch: { trackHeight: 20, trackMinWidth: 36, trackPadding: 2, handleSize: 16, handleBg: RENK.zemin, colorTextQuaternary: RENK.input, colorTextTertiary: RENK.input },
  },
};

/** Ana renk (Ekle, Kaydet, seçim kutusu, aktif sekme...): sitenin tema rengi. Her portal köküne ayrıca verilir. */
export const useAnaRenk = () => ({ "--ld-ana": theme.useToken().token.colorPrimary });
