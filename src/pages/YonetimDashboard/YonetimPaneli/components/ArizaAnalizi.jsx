import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { sayi, tutar, yuzde } from "../formatlayicilar";
import { RENKLER } from "../tema";
import AnalizOzeti from "./AnalizOzeti";
import AnalizTablosu from "./AnalizTablosu";
import GorunumSecici from "./GorunumSecici";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import YatayCubukGrafik from "./YatayCubukGrafik";

/** Ariza tipine ya da nedenine gore adet, onarim suresi, maliyet, pay ve tekrar sikligi. */
export default function ArizaAnalizi({ veri, mod, onModDegisti }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const { detayAc } = useDetay();
  const satirDetayi = (satir) => detayAc(satir.NextDrilldown);
  const toplamDetayi = () => detayAc(veri.ToplamDrilldown);
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil, 2) });

  const satirlar = veri.Rows.map((satir, index) => ({
    ...satir,
    anahtar: `${mod}-${index}`,
    etiket: satir.Ad || t("yonetimPaneli.nedeniBelirtilmemis"),
    deger: satir.Adet,
  }));

  const kolonlar = [
    {
      baslik: mod === "TIP" ? t("yonetimPaneli.ariza.arizaTipi") : t("yonetimPaneli.ariza.arizaNedeni"),
      deger: (satir) => satir.etiket,
      tikla: satirDetayi,
    },
    { baslik: t("yonetimPaneli.adet"), deger: (satir) => sayi(satir.Adet, dil), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.ariza.fiiliOnarim"), deger: (satir) => saat(satir.FiiliOnarimSaat), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.kayitliMaliyet"), deger: (satir) => para(satir.KayitliMaliyet), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.ariza.arizaPayi"), deger: (satir) => yuzde(satir.ArizaPayiYuzde, dil), tikla: satirDetayi },
    {
      baslik: t("yonetimPaneli.ariza.arizaSikligi"),
      deger: (satir) => (satir.ArizaSikligiGun === null ? "—" : t("yonetimPaneli.gunDegeri", { deger: sayi(satir.ArizaSikligiGun, dil, 1) })),
      tikla: satirDetayi,
    },
  ];

  const aktarim = () => ({ basliklar: kolonlar.map((kolon) => kolon.baslik), satirlar: satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir))) });
  const ipucuSatirlari = (satir) => [
    t("yonetimPaneli.analiz.kayitVeSure", { adet: sayi(satir.Adet, dil), sure: saat(satir.FiiliOnarimSaat) }),
    `${para(satir.KayitliMaliyet)} · ${yuzde(satir.ArizaPayiYuzde, dil)}`,
  ];

  return (
    <Panel
      baslik={t("yonetimPaneli.ariza.baslik")}
      altBaslik={t("yonetimPaneli.ariza.altBaslik")}
      bilgiKodu="arizaAnalizi"
      aktarim={aktarim}
      govdeSinifi="flex flex-1 flex-col px-4 py-3"
    >
      <div className="flex shrink-0 grow flex-col gap-2">
        <AnalizOzeti
          degerler={[
            { etiket: t("yonetimPaneli.ariza.toplamArizaSayisi"), deger: sayi(veri.ToplamArizaSayisi, dil), tikla: toplamDetayi },
            { etiket: t("yonetimPaneli.ariza.toplamOnarimSuresi"), deger: saat(veri.ToplamFiiliOnarimSaat), tikla: toplamDetayi },
            { etiket: t("yonetimPaneli.ariza.toplamOnarimMaliyeti"), deger: para(veri.ToplamOnarimMaliyeti), tikla: toplamDetayi },
          ]}
        />
        <GorunumSecici
          deger={mod}
          onDegisti={onModDegisti}
          secenekler={[
            { value: "TIP", label: t("yonetimPaneli.ariza.tipineGore") },
            { value: "NEDEN", label: t("yonetimPaneli.ariza.nedenineGore") },
          ]}
        />
        <YatayCubukGrafik veri={satirlar} renk={RENKLER.turuncu} ipucuSatirlari={ipucuSatirlari} onCubukTikla={satirDetayi} />
        <AnalizTablosu kolonlar={kolonlar} satirlar={satirlar} />
      </div>
    </Panel>
  );
}

ArizaAnalizi.propTypes = {
  veri: PropTypes.shape({
    ToplamArizaSayisi: PropTypes.number.isRequired,
    ToplamFiiliOnarimSaat: PropTypes.number.isRequired,
    ToplamOnarimMaliyeti: PropTypes.number.isRequired,
    ToplamDrilldown: PropTypes.object,
    Rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  mod: PropTypes.oneOf(["TIP", "NEDEN"]).isRequired,
  onModDegisti: PropTypes.func.isRequired,
};
