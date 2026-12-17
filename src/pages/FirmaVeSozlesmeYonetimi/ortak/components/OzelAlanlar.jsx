import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import TextInput from "../../../../utils/components/Form/TextInput";
import Alan from "./Alan";

export const OZEL_ALAN_SAYISI = 10;

/**
 * Kaydın 10 özel alanı (CAR_OZEL_ALAN_1..10 / CAS_OZEL_ALAN_1..10). Bu kayıtlar için backend'de özel alan
 * adı tanımı (OzelAlan?form=...) bulunmadığından alanlar sıra numarasıyla adlandırılır.
 */
export default function OzelAlanlar({ alanOneki, aciklama }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.ozelAlanlar")}</h3>
          <p>{aciklama}</p>
        </div>
      </div>
      <div className="fs-conditions-grid">
        {Array.from({ length: OZEL_ALAN_SAYISI }, (_, sira) => (
          <Alan key={sira} etiket={t("firmaSozlesme.ozelAlan", { sira: sira + 1 })}>
            <TextInput name={`${alanOneki}${sira + 1}`} />
          </Alan>
        ))}
      </div>
    </>
  );
}

OzelAlanlar.propTypes = { alanOneki: PropTypes.string.isRequired, aciklama: PropTypes.string.isRequired };
