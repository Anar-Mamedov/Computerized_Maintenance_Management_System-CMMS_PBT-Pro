import React from "react";
import PropTypes from "prop-types";
import { Spin } from "antd";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuClock } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";
import BosDurum from "../../ortak/components/BosDurum";
import { bos, kalanGunMetni, tarihMetni } from "../../ortak/bicim";
import { sozlesmeDetayYolu } from "../../FirmaSozlesmeleri/sozlesmeYollari";
import { YAKLASAN_GUNLER } from "../analizGovdesi";

const GOSTERILEN_KAYIT = 5;

/** Süresi Yaklaşan Sözleşmeler: seçilen gün (30 / 60 / 90) içinde bitecek aktif sözleşmelerin ilk beşi. */
export default function SuresiYaklasanlar({ sozlesmeler, gun, onGun, yukleniyor, hata }) {
  const { t, i18n } = useTranslation();

  const gunSecici = (
    <select aria-label={t("firmaSozlesme.analiz.yaklasanDonem")} value={gun} onChange={(olay) => onGun(Number(olay.target.value))}>
      {YAKLASAN_GUNLER.map((secenek) => (
        <option key={secenek} value={secenek}>
          {t("firmaSozlesme.kalanGun.gun", { gun: secenek })}
        </option>
      ))}
    </select>
  );

  return (
    <AnalizPaneli ikon={LuClock} baslik={t("firmaSozlesme.analiz.suresiYaklasanlar")} sag={gunSecici}>
      {hata && <div className="fs-error-message fs-form-error">{hata}</div>}
      <Spin spinning={yukleniyor}>
        {sozlesmeler.length === 0 ? (
          <BosDurum baslik={t("firmaSozlesme.analiz.yaklasanYok")} metin={t("firmaSozlesme.analiz.yaklasanYokMetni", { gun })} />
        ) : (
          <div className="fs-upcoming-list">
            {sozlesmeler.slice(0, GOSTERILEN_KAYIT).map((sozlesme, sira) => (
              <Link className="fs-upcoming-item" key={`${sozlesme.TB_CARI_SOZLESME_ID}-${sira}`} to={sozlesmeDetayYolu(sozlesme.TB_CARI_SOZLESME_ID)}>
                <div>
                  <strong>{sozlesme.CAS_TANIM}</strong>
                  <small>
                    {bos(sozlesme.FIRMA_TANIM)}
                    <br />
                    {tarihMetni(sozlesme.CAS_BITIS_TARIH, i18n.language)}
                  </small>
                </div>
                <span className="fs-days-badge">{kalanGunMetni(sozlesme.KALAN_GUN, t)}</span>
              </Link>
            ))}
          </div>
        )}
      </Spin>
    </AnalizPaneli>
  );
}

SuresiYaklasanlar.propTypes = {
  sozlesmeler: PropTypes.arrayOf(PropTypes.object).isRequired,
  gun: PropTypes.number.isRequired,
  onGun: PropTypes.func.isRequired,
  yukleniyor: PropTypes.bool.isRequired,
  hata: PropTypes.string,
};
