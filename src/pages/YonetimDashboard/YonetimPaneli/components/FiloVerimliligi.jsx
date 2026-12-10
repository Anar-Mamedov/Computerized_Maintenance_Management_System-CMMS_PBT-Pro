import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi, yuzde } from "../formatlayicilar";
import { FILO_DURUM_RENKLERI } from "../tema";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";

/** Operasyonel durum dagilimi ve filo kullanim ozeti; durum etiketleri API Kod'una gore cevrilir. */
export default function FiloVerimliligi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();
  const durumListesi = (durum) => detayAc(seviye("ekipmanListesi", baslik("filoDurum", { durum: durum.baslik }), { Durum: durum.Kod }));
  const ozetDugmesi = "flex min-w-0 cursor-pointer flex-col items-start gap-1 py-1 text-left text-sm font-medium whitespace-normal transition-colors hover:bg-(--yp-vurgu)";
  const durumlar = veri.Dagilim.map((durum) => ({ ...durum, baslik: t(`yonetimPaneli.filo.${durum.Kod}`), renk: FILO_DURUM_RENKLERI[durum.Kod] }));
  const saat = t("yonetimPaneli.saatDegeri", { deger: sayi(veri.CalismaSaati, dil) });
  const atil = t("yonetimPaneli.ekipmanDegeri", { deger: sayi(veri.AtilEkipman, dil) });

  const aktarim = () => ({
    basliklar: [t("yonetimPaneli.filo.durum"), t("yonetimPaneli.adet"), t("yonetimPaneli.pay")],
    satirlar: [
      ...durumlar.map((durum) => [durum.baslik, sayi(durum.Adet, dil), yuzde(durum.Oran, dil)]),
      [t("yonetimPaneli.filo.kullanimOrani"), yuzde(veri.KullanimOrani, dil), ""],
      [t("yonetimPaneli.filo.calismaSuresi"), saat, ""],
      [t("yonetimPaneli.bostaAtil"), atil, ""],
    ],
  });

  return (
    <Panel
      baslik={t("yonetimPaneli.filo.baslik")}
      altBaslik={t("yonetimPaneli.filo.altBaslik")}
      bilgiKodu="filoVerimliligi"
      aktarim={aktarim}
      sinif="h-full"
      govdeSinifi="flex flex-1 flex-col p-5"
    >
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex min-h-4 items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-(--yp-on)">{t("yonetimPaneli.filo.durumDagilimi")}</span>
          <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.toplamMakine", { adet: sayi(veri.ToplamEkipman, dil) })}</span>
        </div>
        <div className="flex h-3 w-full shrink-0 gap-0.5 overflow-hidden rounded-full bg-(--yp-muted)">
          {durumlar
            .filter((durum) => durum.Adet > 0)
            .map((durum) => (
              <button
                key={durum.Kod}
                type="button"
                onClick={() => durumListesi(durum)}
                className="h-full min-w-0 cursor-pointer transition-opacity hover:opacity-80"
                style={{ width: `${durum.Oran}%`, background: durum.renk }}
                title={t("yonetimPaneli.filo.segmentIpucu", { durum: durum.baslik, adet: sayi(durum.Adet, dil), oran: yuzde(durum.Oran, dil) })}
              />
            ))}
        </div>
        <div className="mt-3 divide-y divide-(--yp-cizgi)/60">
          {durumlar.map((durum) => (
            <button
              key={durum.Kod}
              type="button"
              onClick={() => durumListesi(durum)}
              className="group -mx-1.5 flex w-full cursor-pointer items-center justify-between rounded-sm px-1.5 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors hover:bg-(--yp-yuzey)"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: durum.renk }} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-(--yp-on)">{durum.baslik}</div>
                  <div className="truncate text-[11px] text-(--yp-soluk)">{t(`yonetimPaneli.filo.${durum.Kod}Aciklama`)}</div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 pl-2 tabular-nums">
                <span className="text-xs font-bold text-(--yp-on)">{sayi(durum.Adet, dil)}</span>
                <span className="w-12 text-right text-[11px] text-(--yp-soluk)">{yuzde(durum.Oran, dil)}</span>
              </div>
            </button>
          ))}
        </div>
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-3 divide-x divide-(--yp-cizgi)/70 border-t border-(--yp-cizgi)/70 pt-4">
            <button type="button" onClick={() => detayAc(seviye("kullanimAnalizi", baslik("kullanimAnalizi")))} className={`${ozetDugmesi} pr-2`}>
              <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.kullanimOrani")}</span>
              <strong className="text-base text-(--yp-on) tabular-nums">{yuzde(veri.KullanimOrani, dil)}</strong>
            </button>
            <button type="button" onClick={() => detayAc(seviye("sayacHareketleri", baslik("kpiCalisma")))} className={`${ozetDugmesi} px-3`}>
              <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.calismaSuresi")}</span>
              <strong className="text-base text-(--yp-on) tabular-nums">{saat}</strong>
            </button>
            <button type="button" onClick={() => detayAc(seviye("atilEkipmanlar", baslik("atilEkipmanlar")))} className={`${ozetDugmesi} pl-3`}>
              <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.bostaAtil")}</span>
              <strong className="text-base text-(--yp-on) tabular-nums">{atil}</strong>
            </button>
          </div>
        </div>
      </div>
    </Panel>
  );
}

FiloVerimliligi.propTypes = {
  veri: PropTypes.shape({
    ToplamEkipman: PropTypes.number.isRequired,
    Dagilim: PropTypes.arrayOf(
      PropTypes.shape({
        Kod: PropTypes.string.isRequired,
        Adet: PropTypes.number.isRequired,
        Oran: PropTypes.number.isRequired,
      })
    ).isRequired,
    KullanimOrani: PropTypes.number.isRequired,
    CalismaSaati: PropTypes.number.isRequired,
    AtilEkipman: PropTypes.number.isRequired,
  }).isRequired,
};
