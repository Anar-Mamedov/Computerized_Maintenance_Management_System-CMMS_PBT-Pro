import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, message } from "antd";
import { SiMicrosoftexcel } from "react-icons/si";
import { t } from "i18next";
import AxiosInstance from "../../../../api/http";
import { tabloyuExceleYaz, varsayilanHucreDegeri } from "../../../../utils/tabloExceli";

// Tabloda obje, iki satır ya da ikonla gösterilen alanlar Excel'e metin olarak yazılır.
const hucreDegeri = (kolon, satir) => {
  switch (kolon.dataIndex) {
    case "Ekipman":
      return [satir.Ekipman?.Kod, satir.Ekipman?.Adi].filter(Boolean).join(" - ");
    case "Lokasyon":
      return satir.Lokasyon?.Yol || satir.Lokasyon?.Adi || "";
    case "TarihSaat": {
      const [tarih = "", saat = ""] = (satir.TarihSaat || "").split("\n");
      return `${tarih} ${saat.substring(0, 5)}`.trim();
    }
    case "StoktanKullanim":
      return satir.StoktanKullanim ? t("evet") : t("hayir");
    default:
      return varsayilanHucreDegeri(kolon, satir);
  }
};

// Yanıt liste ucuyla aynı biçimdeyse (data.Liste) ya da doğrudan dizi döndüyse (data) satırlar alınır.
const excelSatirlari = (yanit) => (Array.isArray(yanit?.data) ? yanit.data : yanit?.data?.Liste);

/**
 * Yakıt İşlemleri Excel düğmesi. GetAracYakitListesi sayfalı çalıştığı için listeyle aynı gövde (AracYakitListeFiltreDTO)
 * sayfalamasız GetAracYakitListesiExcel'e gönderilir; filtreye uyan tüm kayıtlar tablodaki görünür kolonlarla yazılır.
 */
export default function YakitIslemleriExcelButonu({ govde, kolonlar }) {
  const [yukleniyor, setYukleniyor] = useState(false);

  const indir = async () => {
    setYukleniyor(true);
    try {
      const yanit = await AxiosInstance.post("GetAracYakitListesiExcel", govde);
      const satirlar = excelSatirlari(yanit);
      if (yanit?.has_error || !Array.isArray(satirlar)) {
        message.error(t("hataOlustu"));
        return;
      }
      if (!satirlar.length) {
        message.warning(t("kayitBulunamadi"));
        return;
      }

      tabloyuExceleYaz({ satirlar, kolonlar, dosyaAdi: "yakit_islemleri", hucreDegeri });
    } catch (error) {
      console.error("Yakıt işlemleri Excel'i alınamadı:", error);
      message.error(t("hataOlustu"));
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <Button style={{ display: "flex", alignItems: "center" }} onClick={indir} loading={yukleniyor} icon={<SiMicrosoftexcel />}>
      {t("indir")}
    </Button>
  );
}

YakitIslemleriExcelButonu.propTypes = {
  govde: PropTypes.object.isRequired,
  kolonlar: PropTypes.arrayOf(
    PropTypes.shape({
      title: PropTypes.node,
      dataIndex: PropTypes.string,
      width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      render: PropTypes.func,
    })
  ).isRequired,
};
