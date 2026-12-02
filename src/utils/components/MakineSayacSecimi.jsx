import React, { useState } from "react";
import PropTypes from "prop-types";
import { Modal, Table, message } from "antd";
import { PlusOutlined, StarFilled } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import AxiosInstance from "../../api/http";
import { formatNumberWithSeparators } from "../numberLocale";

/**
 * Sayac alaninin yanindaki "+" dugmesi: makinenin (ekipmanin) sayaclarini listeler, secilen sayac kaydi `onSelect` ile doner
 * (guncel deger `MES_GUNCEL_DEGER`). Makine secilmeden dugme pasiftir. Acilista varsayilan sayac secili gelir.
 */
export default function MakineSayacSecimi({ makineId, onSelect, disabled = false }) {
  const { t, i18n } = useTranslation();
  const [acik, setAcik] = useState(false);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [sayaclar, setSayaclar] = useState([]);
  const [seciliAnahtar, setSeciliAnahtar] = useState(null);
  const pasif = disabled || !makineId;

  const ac = async () => {
    setAcik(true);
    setSayaclar([]);
    setSeciliAnahtar(null);
    setYukleniyor(true);
    try {
      const yanit = await AxiosInstance.get("GetMakineSayaclar", { params: { MakineID: makineId } });
      if (yanit?.has_error) throw new Error("GetMakineSayaclar has_error");
      // Backend ID'si yalnizca veri olarak kalir; tablo anahtari istemcide uretilir.
      const liste = (Array.isArray(yanit?.data) ? yanit.data : []).map((sayac, sira) => ({ ...sayac, clientKey: `${sayac.TB_SAYAC_ID}-${sira}` }));
      setSayaclar(liste);
      setSeciliAnahtar(liste.find((sayac) => sayac.MES_VARSAYILAN)?.clientKey ?? null);
    } catch (error) {
      console.error("Sayaçlar alınamadı:", error);
      message.error(t("hataOlustu"));
    } finally {
      setYukleniyor(false);
    }
  };

  const sec = () => {
    const sayac = sayaclar.find((kayit) => kayit.clientKey === seciliAnahtar);
    if (!sayac) return;
    onSelect(sayac);
    setAcik(false);
  };

  const kolonlar = [
    {
      title: t("makineSayacSecimi.tanim"),
      key: "tanim",
      render: (_, kayit) => (
        <span>
          {kayit.MES_VARSAYILAN && <StarFilled style={{ color: "#52c41a", marginRight: 6 }} title={t("makineSayacSecimi.varsayilan")} />}
          {kayit.MES_TANIM}
        </span>
      ),
    },
    { title: t("makineSayacSecimi.birim"), dataIndex: "MES_SAYAC_BIRIM", key: "birim", width: 110 },
    { title: t("makineSayacSecimi.tip"), dataIndex: "MES_SAYAC_TIP", key: "tip", width: 140 },
    {
      title: t("makineSayacSecimi.guncelDeger"),
      key: "guncelDeger",
      width: 140,
      align: "right",
      render: (_, kayit) => formatNumberWithSeparators(kayit.MES_GUNCEL_DEGER, i18n.language),
    },
  ];

  return (
    <>
      <PlusOutlined
        role="button"
        aria-label={t("makineSayacSecimi.sec")}
        title={pasif ? t("onceMakineSeciniz") : t("makineSayacSecimi.sec")}
        style={{ color: pasif ? "#d9d9d9" : "#0091ff", cursor: pasif ? "not-allowed" : "pointer", fontSize: "12px" }}
        onClick={pasif ? undefined : ac}
      />
      <Modal width={640} title={t("makineSayacSecimi.baslik")} open={acik} onOk={sec} onCancel={() => setAcik(false)} okButtonProps={{ disabled: !seciliAnahtar }}>
        <Table
          size="small"
          rowKey="clientKey"
          columns={kolonlar}
          dataSource={sayaclar}
          loading={yukleniyor}
          pagination={false}
          rowSelection={{ type: "radio", selectedRowKeys: seciliAnahtar ? [seciliAnahtar] : [], onChange: (anahtarlar) => setSeciliAnahtar(anahtarlar[0] ?? null) }}
          onRow={(kayit) => ({ onClick: () => setSeciliAnahtar(kayit.clientKey), style: { cursor: "pointer" } })}
        />
      </Modal>
    </>
  );
}

MakineSayacSecimi.propTypes = {
  makineId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onSelect: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
};
