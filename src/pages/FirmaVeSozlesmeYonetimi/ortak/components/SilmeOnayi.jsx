import React from "react";
import PropTypes from "prop-types";
import { Popconfirm } from "antd";
import { QuestionCircleOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";

/**
 * Silme onayı, uygulamanın genelindeki gibi: tetikleyicinin yanında "Silme İşlemi" başlıklı Popconfirm, Evet / Hayır
 * ve kırmızı soru ikonu (ör. Yonetim/ServisOncelikleri ContextMenu Sil.jsx).
 */
export default function SilmeOnayi({ metin, onOnay, disabled = false, children }) {
  const { t } = useTranslation();
  return (
    <Popconfirm
      title={t("silmeIslemi")}
      description={metin}
      onConfirm={onOnay}
      okText={t("evet")}
      cancelText={t("hayir")}
      icon={<QuestionCircleOutlined style={{ color: "red" }} />}
      overlayStyle={{ maxWidth: 360 }}
      disabled={disabled}
    >
      {children}
    </Popconfirm>
  );
}

SilmeOnayi.propTypes = {
  metin: PropTypes.string.isRequired,
  onOnay: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
