import React from "react";
import PropTypes from "prop-types";
import { Modal } from "antd";
import { useTranslation } from "react-i18next";
import { useAnaRenk } from "../tema";
import Dugme from "./Dugme";

const MODAL_STILLERI = { mask: { background: "rgba(0, 0, 0, 0.8)" }, content: { padding: 24, borderRadius: 6, background: "var(--ld-zemin)" } };

export default function SilmeOnayi({ acik, adlar, onSil, onKapat }) {
  const { t } = useTranslation();
  const anaRenk = useAnaRenk();
  return (
    <Modal
      rootClassName="ld-tokenlar"
      style={anaRenk}
      styles={MODAL_STILLERI}
      width={512}
      centered
      closable={false}
      maskClosable={false}
      footer={null}
      open={acik}
      onCancel={onKapat}
    >
      <div className="grid gap-4">
        <div className="flex flex-col space-y-2">
          <h2 className="text-lg font-semibold">{t("lokasyonlarDemo.sil.baslik")}</h2>
          <p className="text-sm text-(--ld-soluk)">{t("lokasyonlarDemo.sil.aciklama", { adlar: adlar.join(", ") })}</p>
        </div>
        <div className="flex justify-end gap-2">
          <Dugme tur="cerceveli" onClick={onKapat}>
            {t("lokasyonlarDemo.iptal")}
          </Dugme>
          <Dugme onClick={onSil}>{t("lokasyonlarDemo.sil.sil")}</Dugme>
        </div>
      </div>
    </Modal>
  );
}

SilmeOnayi.propTypes = {
  acik: PropTypes.bool.isRequired,
  adlar: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSil: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};
