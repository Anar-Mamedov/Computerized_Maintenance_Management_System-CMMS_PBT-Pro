import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import BosDurum from "../../../ortak/components/BosDurum";
import { hataMetni, islemGecmisiniGetir } from "../../../ortak/firmaSozlesmeServisi";
import { bos, tarihMetni, tarihSaatMetni } from "../../../ortak/bicim";

/** İşlem Geçmişi sekmesi (TB_CARI_SOZLESME_LOG): en yeni işlem üstte. */
export default function IslemGecmisi({ sozlesmeId }) {
  const { t, i18n } = useTranslation();
  const [durum, setDurum] = useState({ kayitlar: [], yukleniyor: true, hata: "" });

  useEffect(() => {
    let iptal = false;
    islemGecmisiniGetir(sozlesmeId)
      .then((yanit) => {
        if (iptal) return;
        const kayitlar = [...(yanit.data || [])].sort((a, b) => String(b.CSL_ISLEM_TARIHI || "").localeCompare(String(a.CSL_ISLEM_TARIHI || "")));
        setDurum({ kayitlar, yukleniyor: false, hata: "" });
      })
      .catch((hata) => !iptal && setDurum({ kayitlar: [], yukleniyor: false, hata: hataMetni(hata, t) }));
    return () => {
      iptal = true;
    };
  }, [sozlesmeId, t]);

  const dil = i18n.language;
  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.sozlesme.sekme.islemGecmisi")}</h3>
          <p>{t("firmaSozlesme.sozlesme.islemGecmisiAciklama")}</p>
        </div>
      </div>
      {durum.hata && <div className="fs-error-message fs-form-error">{durum.hata}</div>}
      <Spin spinning={durum.yukleniyor}>
        {!durum.yukleniyor && durum.kayitlar.length === 0 ? (
          <BosDurum baslik={t("firmaSozlesme.sozlesme.gecmisYok")} metin={t("firmaSozlesme.sozlesme.gecmisYokMetni")} />
        ) : (
          <div className="fs-history-list">
            {durum.kayitlar.map((kayit, sira) => (
              <div className="fs-history-row" key={`${kayit.TB_CARI_SOZLESME_LOG_ID}-${sira}`}>
                <span className="fs-history-dot" />
                <div>
                  <strong>
                    {bos(kayit.CSL_DURUM)} · {bos(kayit.CSL_ACIKLAMA)}
                  </strong>
                  <small>
                    {t("firmaSozlesme.sozlesme.gecmisDonem", { baslangic: tarihMetni(kayit.CSL_BASLAMA_TARIH, dil), bitis: tarihMetni(kayit.CSL_BITIS_TARIH, dil) })}
                  </small>
                  <small>
                    {tarihSaatMetni(kayit.CSL_ISLEM_TARIHI, dil)} · {bos(kayit.ISLEM_YAPAN)}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </Spin>
    </>
  );
}

IslemGecmisi.propTypes = { sozlesmeId: PropTypes.number.isRequired };
