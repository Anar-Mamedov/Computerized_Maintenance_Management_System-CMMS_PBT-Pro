import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { useProgramParaBirimi } from "../../../../hooks/useParaBirimi";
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
  const paraBirimi = useProgramParaBirimi();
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
    { baslik: t("yonetimPaneli.adet"), deger: (satir, bicim) => bicim.sayi(satir.Adet), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.ariza.fiiliOnarim"), deger: (satir, bicim) => bicim.saat(satir.FiiliOnarimSaat, 2), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.kayitliMaliyet"), deger: (satir, bicim) => bicim.tutar(satir.KayitliMaliyet), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.ariza.arizaPayi"), deger: (satir, bicim) => bicim.yuzde(satir.ArizaPayiYuzde), tikla: satirDetayi },
    {
      baslik: t("yonetimPaneli.ariza.arizaSikligi"),
      deger: (satir, bicim) => (satir.ArizaSikligiGun === null ? bicim.bos : bicim.gun(satir.ArizaSikligiGun, 1)),
      tikla: satirDetayi,
    },
  ];

  const aktarim = (bicim) => ({ basliklar: kolonlar.map((kolon) => kolon.baslik), satirlar: satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir, bicim))) });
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
