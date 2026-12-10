import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi, yuzde } from "../formatlayicilar";
import { ENVANTER_DIGER_RENGI, ENVANTER_RENKLERI } from "../tema";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";

/** Ekipman tiplerine gore adet ve pay ozeti; "Diger" satiri kalan tiplerin toplamidir. */
export default function EnvanterOzeti({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();
  const tipListesi = (tip) => detayAc(seviye("ekipmanListesi", baslik("envanterTipi", { tip: tip.baslik }), tip.Diger ? { DigerTipler: true } : { TipAdi: tip.TipAdi }));
  const tipler = veri.Tipler.map((tip, index) => ({
    ...tip,
    anahtar: `tip-${index}`,
    baslik: tip.Diger ? t("yonetimPaneli.envanter.diger") : tip.TipAdi,
    renk: tip.Diger ? ENVANTER_DIGER_RENGI : ENVANTER_RENKLERI[index % ENVANTER_RENKLERI.length],
  }));

  const aktarim = () => ({
    basliklar: [t("yonetimPaneli.envanter.ekipmanTipi"), t("yonetimPaneli.adet"), t("yonetimPaneli.pay")],
    satirlar: tipler.map((tip) => [tip.baslik, sayi(tip.Adet, dil), yuzde(tip.Oran, dil)]),
  });

  return (
    <Panel
      baslik={t("yonetimPaneli.envanter.baslik")}
      altBaslik={t("yonetimPaneli.envanter.altBaslik")}
      bilgiKodu="envanterOzeti"
      aktarim={aktarim}
      sinif="h-full"
      govdeSinifi="flex flex-1 flex-col p-5"
    >
      <div className="mb-2 flex min-h-4 items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-(--yp-on)">{t("yonetimPaneli.envanter.toplamEkipman")}</span>
        <span className="text-[11px] text-(--yp-soluk) tabular-nums">{t("yonetimPaneli.ekipmanDegeri", { deger: sayi(veri.ToplamEkipman, dil) })}</span>
      </div>
      <div className="mb-3 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-(--yp-muted)">
        {tipler.map((tip) => (
          <button
            key={tip.anahtar}
            type="button"
            onClick={() => tipListesi(tip)}
            className="h-full min-w-0 cursor-pointer transition-opacity hover:opacity-80"
            style={{ width: `${tip.Oran}%`, background: tip.renk }}
            title={`${tip.baslik}: ${sayi(tip.Adet, dil)} (${yuzde(tip.Oran, dil)})`}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2">
        {tipler.map((tip) => (
          <button
            key={tip.anahtar}
            type="button"
            onClick={() => tipListesi(tip)}
            className="group flex w-full cursor-pointer items-center justify-between rounded-md border border-(--yp-cizgi)/70 bg-(--yp-yuzey) px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-(--yp-marka)/50 hover:bg-(--yp-marka-soft)/40"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rounded-xs" style={{ background: tip.renk }} />
              <span className="truncate font-medium text-(--yp-on)">{tip.baslik}</span>
            </span>
            <span className="shrink-0 pl-2 tabular-nums">
              <strong className="text-(--yp-on)">{sayi(tip.Adet, dil)}</strong>
              <span className="ml-1 text-[11px] text-(--yp-soluk)">({yuzde(tip.Oran, dil)})</span>
            </span>
          </button>
        ))}
      </div>
    </Panel>
  );
}

EnvanterOzeti.propTypes = {
  veri: PropTypes.shape({
    ToplamEkipman: PropTypes.number.isRequired,
    Tipler: PropTypes.arrayOf(
      PropTypes.shape({
        TipAdi: PropTypes.string,
        Adet: PropTypes.number.isRequired,
        Oran: PropTypes.number.isRequired,
        Diger: PropTypes.bool,
      })
    ).isRequired,
  }).isRequired,
};
