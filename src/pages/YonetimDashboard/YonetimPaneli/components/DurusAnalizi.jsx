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

/** Durus nedenlerine gore adet, donem ici sure, kayitli maliyet ve sure payi; grafik sureye ya da adede gore. */
export default function DurusAnalizi({ veri, mod, onModDegisti }) {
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
    anahtar: `durus-${index}`,
    etiket: satir.NedenAdi || t("yonetimPaneli.nedeniBelirtilmemis"),
    deger: mod === "SURE" ? satir.DonemIciSaat : satir.Adet,
  }));

  const kolonlar = [
    { baslik: t("yonetimPaneli.durus.durusNedeni"), deger: (satir) => satir.etiket, tikla: satirDetayi },
    { baslik: t("yonetimPaneli.adet"), deger: (satir, bicim) => bicim.sayi(satir.Adet), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.durus.donemIciSure"), deger: (satir, bicim) => bicim.saat(satir.DonemIciSaat, 2), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.kayitliMaliyet"), deger: (satir, bicim) => bicim.tutar(satir.KayitliMaliyet), tikla: satirDetayi },
    { baslik: t("yonetimPaneli.durus.surePayi"), deger: (satir, bicim) => bicim.yuzde(satir.SurePayiYuzde), tikla: satirDetayi },
  ];

  const aktarim = (bicim) => ({ basliklar: kolonlar.map((kolon) => kolon.baslik), satirlar: satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir, bicim))) });
  const ipucuSatirlari = (satir) => [
    t("yonetimPaneli.analiz.kayitVeSure", { adet: sayi(satir.Adet, dil), sure: saat(satir.DonemIciSaat) }),
    `${para(satir.KayitliMaliyet)} · ${yuzde(satir.SurePayiYuzde, dil)}`,
  ];

  return (
    <Panel
      baslik={t("yonetimPaneli.durus.baslik")}
      altBaslik={t("yonetimPaneli.durus.altBaslik")}
      bilgiKodu="durusAnalizi"
      aktarim={aktarim}
      govdeSinifi="flex flex-1 flex-col px-4 py-3"
    >
      <div className="flex shrink-0 grow flex-col gap-2">
        <AnalizOzeti
          degerler={[
            { etiket: t("yonetimPaneli.durus.toplamDurusSayisi"), deger: sayi(veri.ToplamDurusSayisi, dil), tikla: toplamDetayi },
            { etiket: t("yonetimPaneli.durus.toplamDurusSuresi"), deger: saat(veri.ToplamDurusSaat), tikla: toplamDetayi },
            { etiket: t("yonetimPaneli.durus.toplamKayitliMaliyet"), deger: para(veri.ToplamKayitliMaliyet), tikla: toplamDetayi },
          ]}
        />
        <GorunumSecici
          deger={mod}
          onDegisti={onModDegisti}
          secenekler={[
            { value: "SURE", label: t("yonetimPaneli.durus.sureyeGore") },
            { value: "ADET", label: t("yonetimPaneli.durus.sayisinaGore") },
          ]}
        />
        <YatayCubukGrafik veri={satirlar} renk={RENKLER.petrol} ipucuSatirlari={ipucuSatirlari} onCubukTikla={satirDetayi} />
        <AnalizTablosu kolonlar={kolonlar} satirlar={satirlar} />
      </div>
    </Panel>
  );
}

DurusAnalizi.propTypes = {
  veri: PropTypes.shape({
    ToplamDurusSayisi: PropTypes.number.isRequired,
    ToplamDurusSaat: PropTypes.number.isRequired,
    ToplamKayitliMaliyet: PropTypes.number.isRequired,
    ToplamDrilldown: PropTypes.object,
    Rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  mod: PropTypes.oneOf(["SURE", "ADET"]).isRequired,
  onModDegisti: PropTypes.func.isRequired,
};
