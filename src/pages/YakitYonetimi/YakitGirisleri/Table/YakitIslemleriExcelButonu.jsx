import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, message } from "antd";
import { SiMicrosoftexcel } from "react-icons/si";
import { t } from "i18next";
import AxiosInstance from "../../../../api/http";
import { tabloyuExceleYaz, varsayilanHucreDegeri } from "../../../../utils/tabloExceli";

// Excel ucunun satırları liste ucundan farklıdır: obje yerine düz alanlar gelir (EkipmanKodu/EkipmanAdi, Tarih/Saat,
// LokasyonAdi/LokasyonTamyol). Tablo kolonları liste satırına göre tanımlı olduğu için bu kolonlar Excel satırından
// metne çevrilir; aynı adı taşıyan diğer alanlar (YakitTipi, Miktar, Operator...) varsayılan yolla yazılır.
const hucreDegeri = (kolon, satir) => {
  switch (kolon.dataIndex) {
    case "Ekipman":
      return [satir.EkipmanKodu, satir.EkipmanAdi].filter(Boolean).join(" - ");
    case "Lokasyon":
      return satir.LokasyonTamyol || satir.LokasyonAdi || "";
    case "TarihSaat":
      return [satir.Tarih, satir.Saat].filter(Boolean).join(" ");
    case "StoktanKullanim":
      return satir.StoktanKullanim ? t("evet") : t("hayir");
    default:
      return varsayilanHucreDegeri(kolon, satir);
  }
};

// AxiosInstance yanıt gövdesini döndürür; bu uç gövdeyi sarmalamadan doğrudan satır dizisi olarak gönderir.
const excelSatirlari = (yanit) => (Array.isArray(yanit) ? yanit : null);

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
      if (!satirlar) {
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
