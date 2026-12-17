import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import NumberInput from "../../../../../utils/components/NumberInput";
import Alan from "../../../ortak/components/Alan";
import KontrolAlani from "../../../ortak/components/KontrolAlani";
import { SURELER, SURE_PARCALARI } from "../sozlesmeFormu";

const SURE_BAYRAKLARI = { mudahaleSuresi: "CST_MUDAHALE_SURESI", onarimSuresi: "CST_ONARIM_SURESI", parcaTeminSuresi: "CST_PARCA_TEMIN_SURESI" };

/** Bakım ve servis süreleri (müdahale, onarım, parça temin) gün / saat / dakika olarak ve Parça Dahil kutusu. */
export default function SureKosullari({ zorunlu }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.sozlesme.bakimKosullari")}</h3>
          <p>{t("firmaSozlesme.sozlesme.bakimKosullariAciklama")}</p>
        </div>
        <KontrolAlani name="CAS_PARCA_DAHIL" etiket={t("firmaSozlesme.sozlesme.parcaDahil")} />
      </div>
      {SURELER.map((sure) => {
        const etiket = t(`firmaSozlesme.sozlesme.alan.${sure.anahtar}`);
        return (
          <div className="fs-duration-row" key={sure.onek}>
            <span>
              {etiket}
              {zorunlu[SURE_BAYRAKLARI[sure.anahtar]] && <em className="fs-zorunlu-isaret"> *</em>}
            </span>
            {SURE_PARCALARI.map((parca) => (
              <Alan key={parca.sonek} etiket={`${etiket} · ${t(`firmaSozlesme.sozlesme.${parca.anahtar}`)}`}>
                <NumberInput name1={`${sure.onek}_${parca.sonek}`} minNumber={0} maxNumber={parca.azami} />
              </Alan>
            ))}
          </div>
        );
      })}
    </>
  );
}

SureKosullari.propTypes = { zorunlu: PropTypes.objectOf(PropTypes.bool).isRequired };
