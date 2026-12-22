import React from "react";
import PropTypes from "prop-types";
import { Tooltip } from "antd";

// Liste ucu ana lokasyonu ayrı alan olarak göndermez; tam yolda ("ÜST/ANA/LOKASYON") kayıtlı lokasyondan bir önceki basamaktır.
const anaLokasyonuBul = (yol) => yol?.split("/").at(-2);

/** Kayıtlı lokasyon ve altında ana lokasyonu; hücrenin üzerine gelince lokasyonun tam yolu gösterilir. */
export default function LokasyonHucresi({ lokasyon }) {
  const anaLokasyon = anaLokasyonuBul(lokasyon?.Yol);

  return (
    <Tooltip title={lokasyon?.Yol} placement="topLeft">
      <div>
        <span className="block truncate font-medium">{lokasyon?.Adi || "-"}</span>
        {anaLokasyon && <span className="block truncate text-[12px] text-[#8c8c8c]">{anaLokasyon}</span>}
      </div>
    </Tooltip>
  );
}

LokasyonHucresi.propTypes = {
  lokasyon: PropTypes.shape({
    Adi: PropTypes.string,
    Yol: PropTypes.string,
  }),
};
