import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuArrowLeft, LuSave, LuX } from "react-icons/lu";

/** Detay ekranının üstü: geri bağlantısı, ikonlu başlık, alt başlık (ve rozet), Vazgeç / Kaydet. */
export default function DetayBasligi({ geriMetni, onGeri, ikon: Ikon, baslik, altBaslik, rozet, onVazgec, onKaydet, kaydediliyor }) {
  const { t } = useTranslation();
  return (
    <>
      <button type="button" className="fs-form-back" onClick={onGeri}>
        <LuArrowLeft size={16} />
        {geriMetni}
      </button>
      <div className="fs-form-heading">
        <div className="fs-form-title">
          <div className="fs-form-symbol">
            <Ikon size={25} />
          </div>
          <div>
            <h1>{baslik}</h1>
            <p>{altBaslik}</p>
          </div>
          {rozet}
        </div>
        <div className="fs-toolbar-actions">
          <button type="button" className="fs-button" onClick={onVazgec}>
            <LuX size={15} />
            {t("firmaSozlesme.vazgec")}
          </button>
          <button type="button" className="fs-button fs-primary" onClick={onKaydet} disabled={kaydediliyor}>
            <LuSave size={15} />
            {t("firmaSozlesme.kaydet")}
          </button>
        </div>
      </div>
    </>
  );
}

DetayBasligi.propTypes = {
  geriMetni: PropTypes.string.isRequired,
  onGeri: PropTypes.func.isRequired,
  ikon: PropTypes.elementType.isRequired,
  baslik: PropTypes.string.isRequired,
  altBaslik: PropTypes.node,
  rozet: PropTypes.node,
  onVazgec: PropTypes.func.isRequired,
  onKaydet: PropTypes.func.isRequired,
  kaydediliyor: PropTypes.bool,
};
