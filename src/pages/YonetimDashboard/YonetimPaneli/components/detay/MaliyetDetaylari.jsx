import React from "react";
import PropTypes from "prop-types";
import { LuChevronRight } from "react-icons/lu";
import { sabitOndalik } from "../../formatlayicilar";
import DetayTablosu from "./DetayTablosu";
import { baslik, ekipmanEtiketi, kapsamAl, kategoriAdi, seviye, seviyeler, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

const KATEGORI_SEVIYESI = { yakit: "yakitHareketleri", bakimOnarim: "isEmirleri", malzeme: "malzemeHareketleri" };
const KATEGORILER = ["yakit", "bakimOnarim", "malzeme", "lastik", "diger"];

/** Satira tiklaninca alt seviyeye inildigini gosteren okla birlikte kalin metin. */
export function Okli({ children }) {
  return (
    <span className="inline-flex items-center gap-1 font-semibold text-(--yp-on)">
      {children}
      <LuChevronRight size={14} className="text-(--yp-marka)" />
    </span>
  );
}

Okli.propTypes = {
  children: PropTypes.node,
};

/** Maliyet kategorileri: kategori bazinda ekipman, hareket, tutar ve pay. */
export function MaliyetKategorileri({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const { istek } = aktif;
  const kategori = (kod) => t(`yonetimPaneli.kategori.${kod}`);
  const kolonlar = [
    {
      anahtar: "kategori",
      baslik: t("yonetimPaneli.detay.kolon.maliyetKategorisi"),
      deger: (s) => kategori(s.Kategori),
      goster: (s) => <Okli>{kategori(s.Kategori)}</Okli>,
      siralamaDegeri: (s) => kategori(s.Kategori),
      altDeger: t("yonetimPaneli.toplam"),
    },
    { anahtar: "ekipman", baslik: t("yonetimPaneli.detay.kolon.ekipman"), hiza: "sag", deger: (s) => b.sayi(s.EkipmanSayisi), siralamaDegeri: (s) => s.EkipmanSayisi },
    {
      anahtar: "hareket",
      baslik: t("yonetimPaneli.detay.kolon.hareketAdedi"),
      hiza: "sag",
      deger: (s) => b.sayi(s.HareketSayisi),
      siralamaDegeri: (s) => s.HareketSayisi,
      altDeger: b.sayi(veri.ToplamHareket),
    },
    {
      anahtar: "tutar",
      baslik: t("yonetimPaneli.detay.kolon.toplamTutar"),
      hiza: "sag",
      deger: (s) => b.tutar(s.Tutar),
      goster: (s) => <strong className="text-(--yp-on)">{b.tutar(s.Tutar)}</strong>,
      siralamaDegeri: (s) => s.Tutar,
      altDeger: b.tutar(veri.ToplamTutar),
    },
    { anahtar: "pay", baslik: t("yonetimPaneli.detay.kolon.payYuzde"), hiza: "sag", deger: (s) => b.yuzde(s.Pay), siralamaDegeri: (s) => s.Pay, altDeger: b.yuzde(100) },
  ];

  const satiraGit = (s) => {
    let tur = istek.EkipmanID ? "maliyetHareketleri" : "ekipmanMaliyetKirilimi";
    if (s.Kategori === "diger") tur = istek.GrupID ? "maliyetHareketleri" : "digerGiderTurleri";
    ilerle(
      seviye(tur, baslik(istek.EkipmanID ? "kategoriHareketleri" : "kategoriKirilimi", { kategori: kategoriAdi(s.Kategori) }), {
        Kategori: s.Kategori,
        ...kapsamAl(istek, ["GrupID", "LokasyonID", "EkipmanID", "DonemOverride"]),
      })
    );
  };

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.Kategori}
      kolonlar={kolonlar}
      aramaMetni={(s) => kategori(s.Kategori)}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.kategoriToplami")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("maliyet_kategorileri", kolonlar)}
      onSatirTikla={satiraGit}
    />
  );
}

/** Bir kategorinin (ya da diger gider alt turunun) ekipman bazinda kirilimi. */
export function EkipmanMaliyetKirilimi({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const { istek } = aktif;
  const kolonlar = [
    {
      anahtar: "kod",
      baslik: t("yonetimPaneli.detay.kolon.kod"),
      deger: (s) => s.EkipmanKodu,
      goster: (s) => <span className="font-mono font-semibold">{s.EkipmanKodu}</span>,
      siralamaDegeri: (s) => s.EkipmanKodu,
      altDeger: t("yonetimPaneli.toplam"),
    },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => s.EkipmanAdi ?? "-",
      goster: (s) => <Okli>{s.EkipmanAdi ?? "-"}</Okli>,
      siralamaDegeri: (s) => s.EkipmanAdi ?? "",
    },
    {
      anahtar: "lokasyon",
      baslik: t("yonetimPaneli.detay.kolon.lokasyon"),
      deger: (s) => s.LokasyonAdi ?? "-",
      goster: (s) => <span className="text-(--yp-soluk)">{s.LokasyonAdi ?? "-"}</span>,
      siralamaDegeri: (s) => s.LokasyonAdi ?? "",
    },
    {
      anahtar: "hareket",
      baslik: t("yonetimPaneli.detay.kolon.hareket"),
      hiza: "sag",
      deger: (s) => b.sayi(s.HareketSayisi),
      siralamaDegeri: (s) => s.HareketSayisi,
      altDeger: b.sayi(veri.ToplamHareket),
    },
    {
      anahtar: "tutar",
      baslik: t("yonetimPaneli.detay.kolon.toplamGider"),
      hiza: "sag",
      deger: (s) => b.tutar(s.Tutar),
      goster: (s) => <strong>{b.tutar(s.Tutar)}</strong>,
      siralamaDegeri: (s) => s.Tutar,
      altDeger: b.tutar(veri.ToplamTutar),
    },
  ];

  const satiraGit = (s) =>
    ilerle(
      seviye(
        KATEGORI_SEVIYESI[istek.Kategori] ?? "maliyetHareketleri",
        `${s.EkipmanKodu} (${s.EkipmanAdi})`,
        { EkipmanID: s.EkipmanID, ...kapsamAl(istek, ["Kategori", "GiderTuruID", "LokasyonID", "DonemOverride"]) },
        istek.Kategori ? baslik("kategoriHareketleriAlt", { kategori: kategoriAdi(istek.Kategori) }) : baslik("maliyetHareketleri")
      )
    );

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi} ${s.LokasyonAdi}`}
      ozetEtiketi={t("yonetimPaneli.detay.kolon.toplamGider")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("ekipman_maliyet_kirilimi", kolonlar)}
      onSatirTikla={satiraGit}
    />
  );
}

/** En maliyetli ekipmanlar panelinin tam listesi; gruba gore suzulebilir. */
export function TumEkipmanMaliyetleri({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const birim = (s) => t(s.BirimTuru === "km" ? "yonetimPaneli.ekipman.birimKm" : "yonetimPaneli.ekipman.birimSaat", { paraBirimi: b.paraBirimi });
  const tutarKolonu = (anahtar, etiket, alan) => ({ anahtar, baslik: etiket, hiza: "sag", deger: (s) => b.tutar(s[alan]), siralamaDegeri: (s) => s[alan] });
  const kolonlar = [
    {
      anahtar: "kod",
      baslik: t("yonetimPaneli.detay.kolon.kod"),
      deger: (s) => s.EkipmanKodu,
      goster: (s) => <span className="font-mono font-semibold">{s.EkipmanKodu}</span>,
      siralamaDegeri: (s) => s.EkipmanKodu,
      altDeger: t("yonetimPaneli.toplam"),
    },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => s.EkipmanAdi,
      goster: (s) => <span className="font-semibold text-(--yp-on)">{s.EkipmanAdi}</span>,
      siralamaDegeri: (s) => s.EkipmanAdi,
    },
    {
      anahtar: "lokasyon",
      baslik: t("yonetimPaneli.detay.kolon.lokasyon"),
      deger: (s) => s.LokasyonAdi,
      goster: (s) => <span className="text-(--yp-soluk)">{s.LokasyonAdi}</span>,
      siralamaDegeri: (s) => s.LokasyonAdi,
    },
    tutarKolonu("yakit", t("yonetimPaneli.kategori.yakit"), "Yakit"),
    tutarKolonu("bakim", t("yonetimPaneli.detay.kolon.bakim"), "BakimOnarim"),
    tutarKolonu("malzeme", t("yonetimPaneli.kategori.malzeme"), "Malzeme"),
    {
      ...tutarKolonu("lastik", t("yonetimPaneli.kategori.lastik"), "Lastik"),
      tikla: (s) => ilerle(seviye("maliyetHareketleri", baslik("ekipmanLastik", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID, Kategori: "lastik" })),
    },
    { ...tutarKolonu("toplam", t("yonetimPaneli.toplam"), "Toplam"), goster: (s) => <strong>{b.tutar(s.Toplam)}</strong>, altDeger: b.tutar(veri.ToplamTutar) },
    {
      anahtar: "birim",
      baslik: t("yonetimPaneli.ekipman.birimMaliyet"),
      hiza: "sag",
      deger: (s) => (s.BirimMaliyet === null ? b.veriYok : `${sabitOndalik(s.BirimMaliyet, b.dil, 2)} ${birim(s)}`),
    },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaYerTutucu={t("yonetimPaneli.detay.ekipmanAra")}
      aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi} ${s.MarkaModel} ${s.LokasyonAdi} ${s.GrupAdi}`}
      filtreSecenekleri={veri.Gruplar.map((grup) => ({ value: String(grup.GrupID), label: grup.GrupAdi }))}
      filtreDegeri={(s) => String(s.GrupID)}
      ozetEtiketi={t("yonetimPaneli.genelToplam")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("tum_ekipman_maliyetleri", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("maliyetKategorileri", baslik("ekipmanMaliyetHareketleri", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID }, s.EkipmanAdi))}
    />
  );
}

/** Kanonik maliyet hareketleri; diger giderlerde alt tur, ekipman, lokasyon ve kaynak belgeye gecilebilir. */
export function MaliyetHareketleri({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const { istek } = aktif;
  const diger = istek.Kategori === "diger";
  const kategori = (kod) => t(`yonetimPaneli.kategori.${kod}`);
  const altTureGit = (s) =>
    ilerle(
      seviye("digerGiderTurleri", baslik("giderAltTuru", { tur: s.GiderTuruAdi }), {
        Kategori: "diger",
        GiderTuruID: s.GiderTuruID,
        ...kapsamAl(istek, ["GrupID", "EkipmanID", "LokasyonID"]),
      })
    );

  const kolonlar = [
    { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.tarih"), deger: (s) => b.tarih(s.Tarih), siralamaDegeri: (s) => s.Tarih, altDeger: t("yonetimPaneli.toplam") },
    {
      anahtar: "belge",
      baslik: t("yonetimPaneli.detay.kolon.belgeNo"),
      deger: (s) => s.BelgeNo,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.BelgeNo}</span>,
      siralamaDegeri: (s) => s.BelgeNo,
      tikla: diger
        ? (s) => ilerle(seviye("kayit", baslik("kaynakBelge", { no: s.BelgeNo }), { KaynakTuru: s.KaynakTuru, KaynakID: s.KaynakID, EkipmanID: s.EkipmanID }))
        : undefined,
    },
    { anahtar: "kategori", baslik: t("yonetimPaneli.detay.kolon.kategori"), deger: (s) => kategori(s.Kategori), siralamaDegeri: (s) => s.Kategori },
    ...(diger
      ? [
          {
            anahtar: "altTur",
            baslik: t("yonetimPaneli.detay.kolon.giderAltTuru"),
            deger: (s) => s.GiderTuruAdi ?? b.veriYok,
            goster: (s) => <span className="text-(--yp-marka)">{s.GiderTuruAdi ?? b.veriYok}</span>,
            tikla: (s) => s.GiderTuruID && altTureGit(s),
          },
        ]
      : []),
    {
      anahtar: "ekipman",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => ekipmanEtiketi(s),
      siralamaDegeri: (s) => s.EkipmanKodu,
      tikla: diger ? (s) => ilerle(seviyeler.ekipmanKarti(s, true)) : undefined,
    },
    {
      anahtar: "lokasyon",
      baslik: t("yonetimPaneli.detay.kolon.lokasyon"),
      deger: (s) => s.LokasyonAdi ?? "-",
      goster: (s) => <span className="text-(--yp-soluk)">{s.LokasyonAdi ?? "-"}</span>,
      tikla: diger ? (s) => ilerle(seviyeler.lokasyonMaliyeti(s.LokasyonID, s.LokasyonAdi)) : undefined,
    },
    {
      anahtar: "aciklama",
      baslik: t("yonetimPaneli.detay.kolon.aciklama"),
      deger: (s) => s.Aciklama,
      goster: (s) => <span className="block max-w-[220px] truncate">{s.Aciklama}</span>,
    },
    {
      anahtar: "tutar",
      baslik: t("yonetimPaneli.detay.kolon.tutar"),
      hiza: "sag",
      deger: (s) => b.tutar(s.Tutar),
      goster: (s) => <strong>{b.tutar(s.Tutar)}</strong>,
      siralamaDegeri: (s) => s.Tutar,
      altDeger: b.tutar(veri.ToplamTutar),
    },
  ];

  const satiraGit = (s) =>
    ilerle(
      s.Kategori === "diger"
        ? seviye("digerGiderHareketi", baslik("kaynakKayit", { no: s.BelgeNo }), { KaynakID: s.KaynakID }, s.Aciklama)
        : seviye("kayit", baslik("kaynakKayit", { no: s.BelgeNo }), { KaynakTuru: s.KaynakTuru, KaynakID: s.KaynakID }, s.Aciklama)
    );

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.KayitID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.BelgeNo} ${s.Aciklama} ${s.EkipmanAdi ?? ""} ${s.EkipmanKodu}`}
      filtreSecenekleri={istek.Kategori ? [] : KATEGORILER.map((kod) => ({ value: kod, label: kategori(kod) }))}
      filtreDegeri={(s) => s.Kategori}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.hareketToplami")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("maliyet_hareketleri", kolonlar)}
      onSatirTikla={satiraGit}
    />
  );
}

/** Diger giderlerin alt turleri (sigorta, muayene, ceza, ozel giderler). */
export function DigerGiderTurleri({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const { istek } = aktif;
  const kolonlar = [
    { anahtar: "tur", baslik: t("yonetimPaneli.detay.kolon.giderAltTuru"), deger: (s) => s.GiderTuruAdi, goster: (s) => <Okli>{s.GiderTuruAdi}</Okli> },
    { anahtar: "hareket", baslik: t("yonetimPaneli.detay.kolon.hareket"), hiza: "sag", deger: (s) => b.sayi(s.HareketSayisi) },
    { anahtar: "tutar", baslik: t("yonetimPaneli.detay.kolon.tutar"), hiza: "sag", deger: (s) => b.tutar(s.Tutar), siralamaDegeri: (s) => s.Tutar },
  ];

  const satiraGit = (s) =>
    ilerle(
      seviye(istek.EkipmanID ? "maliyetHareketleri" : "ekipmanMaliyetKirilimi", baslik(istek.EkipmanID ? "turHareketleri" : "turKirilimi", { tur: s.GiderTuruAdi }), {
        Kategori: "diger",
        GiderTuruID: s.GiderTuruID,
        ...kapsamAl(istek, ["EkipmanID", "GrupID", "LokasyonID"]),
      })
    );

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.GiderTuruID}
      kolonlar={kolonlar}
      aramaMetni={(s) => s.GiderTuruAdi}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.digerGiderToplami")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("diger_gider_alt_turleri", kolonlar)}
      onSatirTikla={satiraGit}
    />
  );
}

MaliyetKategorileri.propTypes = icerikPropTipleri;
EkipmanMaliyetKirilimi.propTypes = icerikPropTipleri;
TumEkipmanMaliyetleri.propTypes = icerikPropTipleri;
MaliyetHareketleri.propTypes = icerikPropTipleri;
DigerGiderTurleri.propTypes = icerikPropTipleri;
