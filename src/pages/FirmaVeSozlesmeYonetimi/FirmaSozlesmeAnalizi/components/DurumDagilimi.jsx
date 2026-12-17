import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuPieChart } from "react-icons/lu";
import AnalizPaneli from "./AnalizPaneli";
import BosDurum from "../../ortak/components/BosDurum";
import { DURUMLAR, durumEtiketi } from "../../ortak/durumlar";

const DONUT_YARICAPI = 76;

/** Sözleşme Durumları: halka grafik (ortada toplam) ve lejant; oranlar backend'den (Oran) gelir. */
export default function DurumDagilimi({ dagilim }) {
  const { t } = useTranslation();
  const durumlar = dagilim.filter((durum) => durum.Adet > 0);
  const toplam = durumlar.reduce((sayi, durum) => sayi + durum.Adet, 0);
  const renk = (durum) => DURUMLAR[durum]?.renk ?? "var(--fs-muted-foreground)";

  // Her dilim pathLength=100 üzerinden çizilir; dilimler arasında tasarımdaki gibi küçük bir boşluk bırakılır.
  let baslangic = 0;
  const dilimler = durumlar.map((durum) => {
    const pay = (durum.Adet / toplam) * 100;
    const uzunluk = Math.max(0, pay - 0.8);
    const dilim = { durum, uzunluk, ofset: -baslangic };
    baslangic += pay;
    return dilim;
  });

  return (
    <AnalizPaneli ikon={LuPieChart} baslik={t("firmaSozlesme.analiz.durumlar")} sag={<span className="fs-panel-tag">{t("firmaSozlesme.analiz.tumSozlesmeler")}</span>}>
      {toplam === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.analiz.sozlesmeYok")} metin={t("firmaSozlesme.analiz.sozlesmeYokMetni")} />
      ) : (
        <div className="fs-donut-content">
          <div className="fs-donut">
            <svg viewBox="0 0 200 200" role="img" aria-label={t("firmaSozlesme.analiz.durumDagilimi")}>
              {dilimler.map(({ durum, uzunluk, ofset }) => (
                <circle
                  key={durum.Durum}
                  cx="100"
                  cy="100"
                  r={DONUT_YARICAPI}
                  fill="none"
                  stroke={renk(durum.Durum)}
                  strokeWidth="22"
                  pathLength="100"
                  strokeDasharray={`${uzunluk} ${100 - uzunluk}`}
                  strokeDashoffset={ofset}
                />
              ))}
            </svg>
            <div className="fs-donut-center">
              <strong>{toplam}</strong>
              <small>{t("firmaSozlesme.sozlesme.kpi.toplam")}</small>
            </div>
          </div>
          <div className="fs-legend">
            {durumlar.map((durum) => (
              <div className="fs-legend-row" key={durum.Durum}>
                <span className="fs-color-dot" style={{ background: renk(durum.Durum) }} />
                <span>{durumEtiketi(durum.Durum, t)}</span>
                <strong>{durum.Adet}</strong>
                <small>%{Math.round(durum.Oran)}</small>
              </div>
            ))}
          </div>
        </div>
      )}
    </AnalizPaneli>
  );
}

DurumDagilimi.propTypes = {
  dagilim: PropTypes.arrayOf(PropTypes.shape({ Durum: PropTypes.string, Adet: PropTypes.number, Oran: PropTypes.number })).isRequired,
};
