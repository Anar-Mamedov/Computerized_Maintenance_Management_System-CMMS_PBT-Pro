import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import TasarimModali from "./TasarimModali";

/** Silme gibi geri alınamaz işlemler için onay penceresi. */
export default function OnayModali({ acik, baslik, metin, onayMetni, yukleniyor = false, onOnay, onKapat }) {
  const { t } = useTranslation();
  return (
    <TasarimModali acik={acik} baslik={baslik} aciklama={metin} onKapat={onKapat} genislik={460}>
      <div className="fs-toolbar-actions fs-modal-footer">
        <button type="button" className="fs-button" onClick={onKapat} disabled={yukleniyor}>
          {t("firmaSozlesme.vazgec")}
        </button>
        <button type="button" className="fs-button fs-primary" onClick={onOnay} disabled={yukleniyor}>
          {onayMetni}
        </button>
      </div>
    </TasarimModali>
  );
}

OnayModali.propTypes = {
  acik: PropTypes.bool.isRequired,
  baslik: PropTypes.string.isRequired,
  metin: PropTypes.string,
  onayMetni: PropTypes.string.isRequired,
  yukleniyor: PropTypes.bool,
  onOnay: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};
