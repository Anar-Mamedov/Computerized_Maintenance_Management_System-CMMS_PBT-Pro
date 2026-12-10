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
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";
import YatayCubukGrafik from "./YatayCubukGrafik";

/** Ariza tipine ya da nedenine gore adet, onarim suresi, maliyet, pay ve tekrar sikligi. */
export default function ArizaAnalizi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const [gorunum, setGorunum] = useState("tip");
  const { detayAc } = useDetay();

  /** Ozet, tablo ya da grafikten detay: metrik (kayit, maliyet, aralik), varsa grup satiri ve alt kume. */
  const detay = (metrik, satir, altKume) => {
    const tur = metrik === "maliyet" ? "arizaMaliyetleri" : "arizaKayitlari";
    const bolum = { k: `yonetimPaneli.detay.bolum.${metrik === "maliyet" ? "maliyetHareketleri" : metrik === "aralik" ? "arizaSikligi" : "kayitlar"}` };
    const panel = { k: "yonetimPaneli.ariza.baslik" };
    detayAc(
      seviye(tur, satir ? baslik("analizGruplu", { panel, grup: satir.etiket, bolum }) : baslik("analiz", { panel, bolum }), {
        Kapsam: { GrupTuru: gorunum, TekrarGun: 30, ...(satir ? { Grup: satir.Ad } : {}), ...(altKume ? { AltKume: altKume } : {}) },
        ...(metrik === "aralik" ? { Aralik: true } : {}),
      })
    );
  };
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil, 2) });

  const satirlar = (gorunum === "tip" ? veri.Tipler : veri.Nedenler).map((satir, index) => ({
    ...satir,
    anahtar: `${gorunum}-${index}`,
    etiket: satir.Ad || t("yonetimPaneli.nedeniBelirtilmemis"),
    deger: satir.Adet,
  }));

  const kolonlar = [
    {
      baslik: gorunum === "tip" ? t("yonetimPaneli.ariza.arizaTipi") : t("yonetimPaneli.ariza.arizaNedeni"),
      deger: (satir) => satir.etiket,
      tikla: (satir) => detay("kayit", satir),
    },
    { baslik: t("yonetimPaneli.adet"), deger: (satir) => sayi(satir.Adet, dil), tikla: (satir) => detay("kayit", satir) },
    { baslik: t("yonetimPaneli.ariza.fiiliOnarim"), deger: (satir) => saat(satir.OnarimSaati), tikla: (satir) => detay("kayit", satir) },
    { baslik: t("yonetimPaneli.kayitliMaliyet"), deger: (satir) => para(satir.KayitliMaliyet), tikla: (satir) => detay("maliyet", satir) },
    { baslik: t("yonetimPaneli.ariza.arizaPayi"), deger: (satir) => yuzde(satir.Pay, dil), tikla: (satir) => detay("kayit", satir) },
    {
      baslik: t("yonetimPaneli.ariza.arizaSikligi"),
      deger: (satir) => (satir.SiklikGun === null ? "—" : t("yonetimPaneli.gunDegeri", { deger: sayi(satir.SiklikGun, dil, 1) })),
      tikla: (satir) => detay("aralik", satir),
    },
  ];

  const aktarim = () => ({ basliklar: kolonlar.map((kolon) => kolon.baslik), satirlar: satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir))) });
  const ipucuSatirlari = (satir) => [
    t("yonetimPaneli.analiz.kayitVeSure", { adet: sayi(satir.Adet, dil), sure: saat(satir.OnarimSaati) }),
    `${para(satir.KayitliMaliyet)} · ${yuzde(satir.Pay, dil)}`,
  ];

  return (
    <Panel
      baslik={t("yonetimPaneli.ariza.baslik")}
      altBaslik={t("yonetimPaneli.ariza.altBaslik")}
      bilgiKodu="arizaAnalizi"
      aktarim={aktarim}
      sinif="h-full min-w-0"
      govdeSinifi="flex-1 px-4 py-3"
    >
      <div className="space-y-2">
        <AnalizOzeti
          degerler={[
            { etiket: t("yonetimPaneli.ariza.toplamArizaSayisi"), deger: sayi(veri.ToplamArizaSayisi, dil), tikla: () => detay("kayit") },
            { etiket: t("yonetimPaneli.ariza.toplamOnarimSuresi"), deger: saat(veri.ToplamOnarimSaati), tikla: () => detay("kayit") },
            { etiket: t("yonetimPaneli.ariza.toplamOnarimMaliyeti"), deger: para(veri.ToplamOnarimMaliyeti), tikla: () => detay("maliyet") },
          ]}
        />
        <GorunumSecici
          deger={gorunum}
          onDegisti={setGorunum}
          secenekler={[
            { value: "tip", label: t("yonetimPaneli.ariza.tipineGore") },
            { value: "neden", label: t("yonetimPaneli.ariza.nedenineGore") },
          ]}
        />
        <YatayCubukGrafik veri={satirlar} renk={RENKLER.turuncu} ipucuSatirlari={ipucuSatirlari} onCubukTikla={(satir) => detay("kayit", satir)} />
        <AnalizTablosu kolonlar={kolonlar} satirlar={satirlar} />
      </div>
    </Panel>
  );
}

ArizaAnalizi.propTypes = {
  veri: PropTypes.shape({
    ToplamArizaSayisi: PropTypes.number.isRequired,
    ToplamOnarimSaati: PropTypes.number.isRequired,
    ToplamOnarimMaliyeti: PropTypes.number.isRequired,
    Tipler: PropTypes.arrayOf(PropTypes.object).isRequired,
    Nedenler: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
};
