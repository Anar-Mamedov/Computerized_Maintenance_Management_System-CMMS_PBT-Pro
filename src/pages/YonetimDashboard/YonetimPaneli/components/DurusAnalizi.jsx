import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { sayi, tutar, yuzde } from "../formatlayicilar";
import { RENKLER } from "../tema";
import AnalizOzeti from "./AnalizOzeti";
import AnalizTablosu from "./AnalizTablosu";
import GorunumSecici from "./GorunumSecici";
import Panel from "./Panel";
import YatayCubukGrafik from "./YatayCubukGrafik";

/** Durus nedenlerine gore adet, donem ici sure, kayitli maliyet ve sure payi; grafik sureye ya da adede gore. */
export default function DurusAnalizi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const [gorunum, setGorunum] = useState("sure");
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil, 2) });

  const satirlar = veri.Nedenler.map((satir, index) => ({
    ...satir,
    anahtar: `durus-${index}`,
    etiket: satir.Ad || t("yonetimPaneli.nedeniBelirtilmemis"),
    deger: gorunum === "sure" ? satir.Saat : satir.Adet,
  }));

  const kolonlar = [
    { baslik: t("yonetimPaneli.durus.durusNedeni"), deger: (satir) => satir.etiket },
    { baslik: t("yonetimPaneli.adet"), deger: (satir) => sayi(satir.Adet, dil) },
    { baslik: t("yonetimPaneli.durus.donemIciSure"), deger: (satir) => saat(satir.Saat) },
    { baslik: t("yonetimPaneli.kayitliMaliyet"), deger: (satir) => para(satir.KayitliMaliyet) },
    { baslik: t("yonetimPaneli.durus.surePayi"), deger: (satir) => yuzde(satir.Pay, dil) },
  ];

  const aktarim = () => ({ basliklar: kolonlar.map((kolon) => kolon.baslik), satirlar: satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir))) });
  const ipucuSatirlari = (satir) => [
    t("yonetimPaneli.analiz.kayitVeSure", { adet: sayi(satir.Adet, dil), sure: saat(satir.Saat) }),
    `${para(satir.KayitliMaliyet)} · ${yuzde(satir.Pay, dil)}`,
  ];

  return (
    <Panel
      baslik={t("yonetimPaneli.durus.baslik")}
      altBaslik={t("yonetimPaneli.durus.altBaslik")}
      bilgiKodu="durusAnalizi"
      aktarim={aktarim}
      sinif="h-full min-w-0"
      govdeSinifi="flex-1 px-4 py-3"
    >
      <div className="space-y-2">
        <AnalizOzeti
          degerler={[
            { etiket: t("yonetimPaneli.durus.toplamDurusSayisi"), deger: sayi(veri.ToplamDurusSayisi, dil) },
            { etiket: t("yonetimPaneli.durus.toplamDurusSuresi"), deger: saat(veri.ToplamDurusSaati) },
            { etiket: t("yonetimPaneli.durus.toplamKayitliMaliyet"), deger: para(veri.ToplamKayitliMaliyet) },
          ]}
        />
        <GorunumSecici
          deger={gorunum}
          onDegisti={setGorunum}
          secenekler={[
            { value: "sure", label: t("yonetimPaneli.durus.sureyeGore") },
            { value: "adet", label: t("yonetimPaneli.durus.sayisinaGore") },
          ]}
        />
        <YatayCubukGrafik veri={satirlar} renk={RENKLER.petrol} ipucuSatirlari={ipucuSatirlari} />
        <AnalizTablosu kolonlar={kolonlar} satirlar={satirlar} />
      </div>
    </Panel>
  );
}

DurusAnalizi.propTypes = {
  veri: PropTypes.shape({
    ToplamDurusSayisi: PropTypes.number.isRequired,
    ToplamDurusSaati: PropTypes.number.isRequired,
    ToplamKayitliMaliyet: PropTypes.number.isRequired,
    Nedenler: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
};
