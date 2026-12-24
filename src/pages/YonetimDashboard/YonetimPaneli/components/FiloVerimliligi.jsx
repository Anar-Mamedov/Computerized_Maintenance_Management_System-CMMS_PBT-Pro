import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { sayi, yuzde } from "../formatlayicilar";
import { FILO_DURUM_RENKLERI } from "../tema";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";

/** API durum Key'i -> ceviri anahtari (`yonetimPaneli.filo.<ad>` ve `<ad>Aciklama`). */
const CEVIRI_ADLARI = { CALISAN: "calisan", BOSTA: "bosta", BAKIMDA: "bakimda", PASIF: "pasif" };

/** Operasyonel durum dagilimi ve filo kullanim ozeti; durum etiketleri API Key'ine gore cevrilir. */
export default function FiloVerimliligi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();
  const ozetDugmesi = "flex min-w-0 cursor-pointer flex-col items-start gap-1 py-1 text-left text-sm font-medium whitespace-normal transition-colors hover:bg-(--yp-vurgu)";
  const durumlar = veri.Durumlar.map((durum) => {
    const ad = CEVIRI_ADLARI[durum.Key];
    return {
      ...durum,
      baslik: ad ? t(`yonetimPaneli.filo.${ad}`) : durum.Label,
      aciklama: ad ? t(`yonetimPaneli.filo.${ad}Aciklama`) : durum.Description,
      renk: FILO_DURUM_RENKLERI[durum.Key] ?? FILO_DURUM_RENKLERI.PASIF,
    };
  });
  const saat = t("yonetimPaneli.saatDegeri", { deger: sayi(veri.ToplamCalismaSuresi, dil) });
  const atil = t("yonetimPaneli.ekipmanDegeri", { deger: sayi(veri.BostaAtilSayisi, dil) });

  const aktarim = (bicim) => ({
    basliklar: [t("yonetimPaneli.filo.durum"), t("yonetimPaneli.adet"), t("yonetimPaneli.pay")],
    satirlar: [
      ...durumlar.map((durum) => [durum.baslik, bicim.sayi(durum.Adet), bicim.yuzde(durum.PayYuzde)]),
      [t("yonetimPaneli.filo.kullanimOrani"), bicim.yuzde(veri.KullanimOrani), ""],
      [t("yonetimPaneli.filo.calismaSuresi"), bicim.saat(veri.ToplamCalismaSuresi), ""],
      [t("yonetimPaneli.bostaAtil"), bicim.ekipman(veri.BostaAtilSayisi), ""],
    ],
  });

  return (
    <Panel
      baslik={t("yonetimPaneli.filo.baslik")}
      altBaslik={t("yonetimPaneli.filo.altBaslik")}
      bilgiKodu="filoVerimliligi"
      aktarim={aktarim}
      govdeSinifi="flex flex-1 flex-col p-5"
    >
      <div className="flex flex-1 flex-col">
        <div className="mb-2 flex min-h-4 items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-(--yp-on)">{t("yonetimPaneli.filo.durumDagilimi")}</span>
          <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.toplamMakine", { adet: sayi(veri.ToplamMakine, dil) })}</span>
        </div>
        <div className="flex h-3 w-full shrink-0 gap-0.5 overflow-hidden rounded-full bg-(--yp-muted)">
          {durumlar
            .filter((durum) => durum.Adet > 0)
            .map((durum) => (
              <button
                key={durum.Key}
                type="button"
                onClick={() => detayAc(durum.NextDrilldown)}
                className="h-full min-w-0 cursor-pointer transition-opacity hover:opacity-80"
                style={{ width: `${durum.PayYuzde}%`, background: durum.renk }}
                title={t("yonetimPaneli.filo.segmentIpucu", { durum: durum.baslik, adet: sayi(durum.Adet, dil), oran: yuzde(durum.PayYuzde, dil) })}
              />
            ))}
        </div>
        <div className="mt-3 divide-y divide-(--yp-cizgi)/60">
          {durumlar.map((durum) => (
            <button
              key={durum.Key}
              type="button"
              onClick={() => detayAc(durum.NextDrilldown)}
              className="group -mx-1.5 flex w-full cursor-pointer items-center justify-between rounded-sm px-1.5 py-2 text-left text-sm font-medium whitespace-nowrap transition-colors hover:bg-(--yp-yuzey)"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: durum.renk }} />
                <div className="min-w-0">
                  <div className="text-xs font-medium text-(--yp-on)">{durum.baslik}</div>
                  <div className="truncate text-[11px] text-(--yp-soluk)">{durum.aciklama}</div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2 pl-2 tabular-nums">
                <span className="text-xs font-bold text-(--yp-on)">{sayi(durum.Adet, dil)}</span>
                <span className="w-12 text-right text-[11px] text-(--yp-soluk)">{yuzde(durum.PayYuzde, dil)}</span>
              </div>
            </button>
          ))}
        </div>
        <div className="mt-auto pt-4">
          <div className="grid grid-cols-3 divide-x divide-(--yp-cizgi)/70 border-t border-(--yp-cizgi)/70 pt-4">
            <button type="button" onClick={() => detayAc(veri.KullanimDrilldown)} className={`${ozetDugmesi} pr-2`}>
              <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.kullanimOrani")}</span>
              <strong className="text-base text-(--yp-on) tabular-nums">{yuzde(veri.KullanimOrani, dil)}</strong>
            </button>
            <button type="button" onClick={() => detayAc(veri.CalismaDrilldown)} className={`${ozetDugmesi} px-3`}>
              <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.filo.calismaSuresi")}</span>
              <strong className="text-base text-(--yp-on) tabular-nums">{saat}</strong>
            </button>
            <button type="button" onClick={() => detayAc(veri.BostaAtilDrilldown)} className={`${ozetDugmesi} pl-3`}>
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
    ToplamMakine: PropTypes.number.isRequired,
    Durumlar: PropTypes.arrayOf(
      PropTypes.shape({
        Key: PropTypes.string.isRequired,
        Label: PropTypes.string,
        Description: PropTypes.string,
        Adet: PropTypes.number.isRequired,
        PayYuzde: PropTypes.number.isRequired,
        NextDrilldown: PropTypes.object,
      })
    ).isRequired,
    KullanimOrani: PropTypes.number,
    ToplamCalismaSuresi: PropTypes.number,
    BostaAtilSayisi: PropTypes.number,
    KullanimDrilldown: PropTypes.object,
    CalismaDrilldown: PropTypes.object,
    BostaAtilDrilldown: PropTypes.object,
  }).isRequired,
};
