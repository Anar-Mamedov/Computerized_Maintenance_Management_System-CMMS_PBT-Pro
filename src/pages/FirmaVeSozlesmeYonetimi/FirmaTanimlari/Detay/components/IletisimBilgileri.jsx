import React from "react";
import { useTranslation } from "react-i18next";
import TextInput from "../../../../../utils/components/Form/TextInput";
import Textarea from "../../../../../utils/components/Form/Textarea";
import Alan from "../../../ortak/components/Alan";

/** İletişim Bilgileri sekmesi: adres (ülke, şehir, ilçe, posta kodu, adres) ve iletişim (telefon, GSM, e-posta, web). */
export default function IletisimBilgileri() {
  const { t } = useTranslation();
  return (
    <div className="fs-contact-columns">
      <div>
        <h3>{t("firmaSozlesme.firma.adresBilgileri")}</h3>
        <div className="fs-field-pair">
          <Alan etiket={t("firmaSozlesme.firma.ulke")}>
            <TextInput name="CAR_ULKE" />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.sehir")}>
            <TextInput name="CAR_SEHIR" />
          </Alan>
        </div>
        <div className="fs-field-pair">
          <Alan etiket={t("firmaSozlesme.firma.ilce")}>
            <TextInput name="CAR_ILCE" />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.postaKodu")}>
            <TextInput name="CAR_POSTA_KOD" />
          </Alan>
        </div>
        <Alan etiket={t("firmaSozlesme.firma.adres")}>
          <Textarea name="CAR_ADRES" styles={{ minHeight: 100 }} />
        </Alan>
      </div>
      <div>
        <h3>{t("firmaSozlesme.firma.iletisimBilgileri")}</h3>
        <div className="fs-field-pair">
          <Alan etiket={t("firmaSozlesme.firma.telefon")}>
            <TextInput name="CAR_TEL1" />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.gsm")}>
            <TextInput name="CAR_GSM" />
          </Alan>
        </div>
        <div className="fs-field-pair">
          <Alan etiket={t("firmaSozlesme.firma.eposta")}>
            <TextInput name="CAR_EMAIL" />
          </Alan>
          <Alan etiket={t("firmaSozlesme.firma.webSitesi")}>
            <TextInput name="CAR_WEB" />
          </Alan>
        </div>
      </div>
    </div>
  );
}
