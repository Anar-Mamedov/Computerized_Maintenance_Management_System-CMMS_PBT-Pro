import React from "react";
import PropTypes from "prop-types";
import { Modal } from "antd";
import { useTranslation } from "react-i18next";
import { LuX } from "react-icons/lu";

/** Tasarımdaki modal: başlık + açıklama solda, kapatma düğmesi sağda; altlık yok (düğmeler içerikte). */
export default function TasarimModali({ acik, baslik, aciklama, onKapat, genislik = 900, children }) {
  const { t } = useTranslation();
  return (
    <Modal open={acik} onCancel={onKapat} footer={null} closable={false} centered width={genislik} wrapClassName="fs-tokenlar fs-modal" destroyOnClose>
      <div className="fs-modal-heading">
        <div>
          <h2>{baslik}</h2>
          {aciklama && <p>{aciklama}</p>}
        </div>
        <button type="button" className="fs-icon-button" aria-label={t("firmaSozlesme.pencereyiKapat")} onClick={onKapat}>
          <LuX size={20} />
        </button>
      </div>
      {children}
    </Modal>
  );
}

TasarimModali.propTypes = {
  acik: PropTypes.bool.isRequired,
  baslik: PropTypes.string.isRequired,
  aciklama: PropTypes.string,
  onKapat: PropTypes.func.isRequired,
  genislik: PropTypes.number,
  children: PropTypes.node,
};
