import React from "react";
import PropTypes from "prop-types";
import { message } from "antd";
import { useTranslation } from "react-i18next";

/** Kayıt kodu bağlantısı. Demo kayıtlarının kendi ekranı olmadığı için yalnızca bilgi mesajı gösterir. */
export default function KayitBaglantisi({ tur, kod }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={() => message.info(t("lokasyonlarDemo.kayitAcilamaz", { kod, tur }))}
      className="font-semibold text-(--ld-bilgi) hover:underline focus-visible:underline focus-visible:outline-hidden"
    >
      {kod}
    </button>
  );
}

KayitBaglantisi.propTypes = { tur: PropTypes.string.isRequired, kod: PropTypes.string.isRequired };
