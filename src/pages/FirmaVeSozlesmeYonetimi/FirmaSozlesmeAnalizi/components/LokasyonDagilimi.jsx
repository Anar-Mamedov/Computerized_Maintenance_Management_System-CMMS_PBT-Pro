import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuBarChart2, LuMapPin } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";
import BosDurum from "../../ortak/components/BosDurum";
import { formatNumberWithSeparators } from "../../../../utils/numberLocale";

const RENKLER = ["var(--fs-primary)", "var(--fs-teal)", "var(--fs-purple)", "var(--fs-warning)"];
// Tasarımda dar dilimlerin içine sayı yazılmaz.
const SAYI_YAZILAN_EN_KUCUK_PAY = 8;

/** Lokasyonlara Göre Sözleşmeler: aktif sözleşmelerin lokasyon payı (yatay şerit) ve 30 günde bitecekler tablosu. */
export default function LokasyonDagilimi({ lokasyonlar }) {
  const { t, i18n } = useTranslation();
  const aktifToplam = lokasyonlar.reduce((toplam, lokasyon) => toplam + lokasyon.AktifSayisi, 0);
  const ad = (lokasyon) => (lokasyon.LokasyonId ? lokasyon.LokasyonTanim : t("firmaSozlesme.analiz.belirtilmemis"));
  const pay = (oran) => formatNumberWithSeparators(Math.round(Number(oran || 0) * 10) / 10, i18n.language);

  return (
    <AnalizPaneli
      ikon={LuBarChart2}
      baslik={t("firmaSozlesme.analiz.lokasyonlar")}
      sag={
        <span className="fs-panel-tag">
          <LuMapPin size={13} />
          {t("firmaSozlesme.analiz.lokasyonSayisi", { sayi: lokasyonlar.length })}
        </span>
      }
    >
      <small>
        <strong>{aktifToplam}</strong> {t("firmaSozlesme.analiz.aktifSozlesmeEki")}
      </small>
      {lokasyonlar.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.analiz.aktifSozlesmeYok")} />
      ) : (
        <>
          <div className="fs-location-segments">
            {lokasyonlar.map((lokasyon, sira) => (
              <div
                key={`${lokasyon.LokasyonId}-${sira}`}
                style={{ width: `${lokasyon.PayOran}%`, background: RENKLER[sira % RENKLER.length] }}
                title={`${ad(lokasyon)}: %${pay(lokasyon.PayOran)}`}
              >
                {lokasyon.PayOran > SAYI_YAZILAN_EN_KUCUK_PAY ? lokasyon.AktifSayisi : ""}
              </div>
            ))}
          </div>
          <table className="fs-location-table">
            <thead>
              <tr>
                <th>{t("firmaSozlesme.lokasyon")}</th>
                <th>{t("firmaSozlesme.analiz.aktif")}</th>
                <th>{t("firmaSozlesme.analiz.pay")}</th>
                <th>{t("firmaSozlesme.analiz.otuzGundeBitecek")}</th>
              </tr>
            </thead>
            <tbody>
              {lokasyonlar.map((lokasyon, sira) => (
                <tr key={`${lokasyon.LokasyonId}-${sira}`}>
                  <td>
                    <span className="fs-location-name">
                      <LuMapPin style={{ color: RENKLER[sira % RENKLER.length] }} />
                      <span>{ad(lokasyon)}</span>
                    </span>
                  </td>
                  <td className="fs-location-count">{lokasyon.AktifSayisi}</td>
                  <td>%{pay(lokasyon.PayOran)}</td>
                  <td>{lokasyon.OtuzGundeBitecek ? <span className="fs-days-badge">{lokasyon.OtuzGundeBitecek}</span> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </AnalizPaneli>
  );
}

LokasyonDagilimi.propTypes = { lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired };
