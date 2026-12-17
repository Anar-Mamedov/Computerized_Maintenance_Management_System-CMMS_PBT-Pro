import React from "react";
import PropTypes from "prop-types";
import { ConfigProvider, Drawer, Modal } from "antd";
import { useTranslation } from "react-i18next";
import { LuSave, LuX } from "react-icons/lu";
import { FS_TEMA } from "./tema";
import "../firmaSozlesme.css";

/**
 * Firma ve sözleşme ekleme/güncelleme drawer'ı. Uygulamadaki diğer kayıt ekranları gibi liste yerinde kalırken
 * sağdan açılır (1200px); içerik tasarımın detay ekranıdır. Başlıkta ikon, başlık, alt başlık ve rozet, sağda
 * Vazgeç / Kaydet. Kaydedilmemiş değişiklik varken kapatma (çarpı, Vazgeç, dışarı tıklama), uygulamadaki drawer'lar
 * gibi antd onay penceresiyle sorulur; değişiklik yoksa sormadan kapanır.
 */
export default function KayitDrawer({ acik, ikon: Ikon, baslik, altBaslik, rozet, degisiklikVar, onKapat, onKaydet, kaydediliyor = false, kaydedilebilir = true, children }) {
  const { t } = useTranslation();
  const kapatmayiDene = () => {
    if (!degisiklikVar) {
      onKapat();
      return;
    }
    Modal.confirm({
      title: t("iptalEtmekIstedigindenEminMisin"),
      content: t("kaydedilmemisDegisikliklerKaybolacaktir"),
      okText: t("evet"),
      cancelText: t("hayir"),
      onOk: onKapat,
    });
  };

  return (
    <ConfigProvider theme={FS_TEMA}>
      <Drawer
        open={acik}
        placement="right"
        width="min(1200px, 100vw)"
        rootClassName="fs-tokenlar fs-drawer"
        onClose={kapatmayiDene}
        destroyOnClose
        title={
          <div className="fs-form-title">
            <div className="fs-form-symbol">
              <Ikon size={20} />
            </div>
            <div>
              <h2>{baslik}</h2>
              {altBaslik && <p>{altBaslik}</p>}
            </div>
            {rozet}
          </div>
        }
        extra={
          <div className="fs-toolbar-actions">
            <button type="button" className="fs-button" onClick={kapatmayiDene}>
              <LuX size={15} />
              {t("firmaSozlesme.vazgec")}
            </button>
            {kaydedilebilir && (
              <button type="button" className="fs-button fs-primary" onClick={onKaydet} disabled={kaydediliyor}>
                <LuSave size={15} />
                {t("firmaSozlesme.kaydet")}
              </button>
            )}
          </div>
        }
      >
        {children}
      </Drawer>
    </ConfigProvider>
  );
}

KayitDrawer.propTypes = {
  acik: PropTypes.bool.isRequired,
  ikon: PropTypes.elementType.isRequired,
  baslik: PropTypes.string.isRequired,
  altBaslik: PropTypes.node,
  rozet: PropTypes.node,
  degisiklikVar: PropTypes.bool.isRequired,
  onKapat: PropTypes.func.isRequired,
  onKaydet: PropTypes.func.isRequired,
  kaydediliyor: PropTypes.bool,
  kaydedilebilir: PropTypes.bool,
  children: PropTypes.node,
};
