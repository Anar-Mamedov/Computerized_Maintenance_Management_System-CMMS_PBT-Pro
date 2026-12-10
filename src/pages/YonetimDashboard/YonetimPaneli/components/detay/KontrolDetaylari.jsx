import React from "react";
import DetayTablosu from "./DetayTablosu";
import { baslik, ekipmanEtiketi, seviye, seviyeler, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

/** Planli tarihi ya da sayac esigi gecmis periyodik bakimlar. */
export function BakimiGecikenler({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    {
      anahtar: "ekipman",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => ekipmanEtiketi(s),
      goster: (s) => <span className="font-semibold text-(--yp-on)">{ekipmanEtiketi(s)}</span>,
      siralamaDegeri: (s) => s.EkipmanKodu,
    },
    { anahtar: "tip", baslik: t("yonetimPaneli.detay.kolon.bakimTipi"), deger: (s) => s.BakimTipi },
    {
      anahtar: "planlanan",
      baslik: t("yonetimPaneli.detay.kolon.planlananEsik"),
      deger: (s) => `${b.tarih(s.PlanlananTarih)} (${s.EsikAciklamasi})`,
      goster: (s) => (
        <div>
          <div>{b.tarih(s.PlanlananTarih)}</div>
          <div className="text-[11px] text-(--yp-soluk)">{s.EsikAciklamasi}</div>
        </div>
      ),
    },
    {
      anahtar: "gecikme",
      baslik: t("yonetimPaneli.detay.kolon.gecikme"),
      hiza: "sag",
      deger: (s) => b.gun(s.GecikmeGun),
      goster: (s) => <span className="font-bold text-(--yp-kritik)">{b.gun(s.GecikmeGun)}</span>,
      siralamaDegeri: (s) => s.GecikmeGun,
    },
    {
      anahtar: "isEmri",
      baslik: t("yonetimPaneli.detay.kolon.ilgiliIsEmri"),
      deger: (s) => s.IsEmriNo ?? "-",
      goster: (s) => <span className="font-mono text-(--yp-marka)">{s.IsEmriNo ?? "-"}</span>,
    },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.KayitID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.BakimTipi} ${s.EkipmanAdi ?? ""} ${s.EkipmanKodu}`}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("bakimi_geciken_ekipmanlar", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("kayit", baslik("periyodikBakim", { kod: s.EkipmanKodu }), { KaynakTuru: "bakimPlani", KaynakID: s.KayitID }, s.BakimTipi))}
    />
  );
}

/** Donemde esik sayisindan fazla ariza onarimi acilan ekipmanlar. */
export function TekrarlayanArizalar({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    {
      anahtar: "ekipman",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => ekipmanEtiketi(s),
      goster: (s) => <strong className="text-(--yp-on)">{ekipmanEtiketi(s)}</strong>,
    },
    {
      anahtar: "adet",
      baslik: t("yonetimPaneli.detay.kolon.arizaSayisi"),
      hiza: "sag",
      deger: (s) => t("yonetimPaneli.detay.kezDegeri", { deger: b.sayi(s.ArizaSayisi) }),
      goster: (s) => <span className="font-bold text-(--yp-kritik)">{t("yonetimPaneli.detay.kezDegeri", { deger: b.sayi(s.ArizaSayisi) })}</span>,
      siralamaDegeri: (s) => s.ArizaSayisi,
    },
    { anahtar: "tur", baslik: t("yonetimPaneli.detay.kolon.tekrarEdenAriza"), deger: (s) => s.ArizaTuru },
    {
      anahtar: "isEmri",
      baslik: t("yonetimPaneli.detay.kolon.sonIsEmri"),
      deger: (s) => s.SonIsEmriNo,
      goster: (s) => <span className="font-mono text-(--yp-marka)">{s.SonIsEmriNo}</span>,
    },
    { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.sonArizaTarihi"), deger: (s) => b.tarih(s.SonArizaTarihi), siralamaDegeri: (s) => s.SonArizaTarihi },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.ArizaTuru} ${s.SonIsEmriNo} ${s.EkipmanAdi ?? ""}`}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("tekrarlayan_arizalar", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("kayit", baslik("sonArizaIsEmri", { no: s.SonIsEmriNo }), { KaynakTuru: "isEmri", KaynakID: s.SonIsEmriID }))}
    />
  );
}

/** Saatlik yakit tuketimi referansin esik yuzdesi ustunde olan ekipmanlar. */
export function YuksekYakitTuketenler({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const litreSaat = (deger) => t("yonetimPaneli.detay.litreSaatDegeri", { deger: b.ondalik(deger) });
  const kolonlar = [
    {
      anahtar: "ekipman",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => ekipmanEtiketi(s),
      goster: (s) => <strong className="text-(--yp-on)">{ekipmanEtiketi(s)}</strong>,
    },
    { anahtar: "gercek", baslik: t("yonetimPaneli.detay.kolon.gercekTuketim"), hiza: "sag", deger: (s) => litreSaat(s.GercekTuketim), siralamaDegeri: (s) => s.GercekTuketim },
    { anahtar: "referans", baslik: t("yonetimPaneli.detay.kolon.referans"), hiza: "sag", deger: (s) => litreSaat(s.Referans) },
    {
      anahtar: "sapma",
      baslik: t("yonetimPaneli.detay.kolon.sapma"),
      hiza: "sag",
      deger: (s) => `+%${b.ondalik(s.SapmaYuzde)}`,
      goster: (s) => <span className="font-bold text-(--yp-uyari-on)">+%{b.ondalik(s.SapmaYuzde)}</span>,
      siralamaDegeri: (s) => s.SapmaYuzde,
    },
    { anahtar: "litre", baslik: t("yonetimPaneli.detay.kolon.donemLitre"), hiza: "sag", deger: (s) => b.litre(s.DonemLitre) },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi}`}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("yuksek_yakit_tuketenler", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("yakitHareketleri", baslik("ekipmanYakit", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID }))}
    />
  );
}

/** Mevcut stogu kritik seviyede ya da altinda olan malzemeler. */
export function KritikStoklar({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    { anahtar: "kod", baslik: t("yonetimPaneli.detay.kolon.kod"), deger: (s) => s.MalzemeKodu, goster: (s) => <span className="font-mono font-semibold">{s.MalzemeKodu}</span> },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.malzeme"),
      deger: (s) => s.MalzemeAdi,
      goster: (s) => <strong className="text-(--yp-on)">{s.MalzemeAdi}</strong>,
      siralamaDegeri: (s) => s.MalzemeAdi,
    },
    { anahtar: "depo", baslik: t("yonetimPaneli.detay.kolon.depo"), deger: (s) => s.DepoAdi ?? "-" },
    {
      anahtar: "mevcut",
      baslik: t("yonetimPaneli.detay.kolon.mevcut"),
      hiza: "sag",
      deger: (s) => `${b.sayi(s.MevcutStok)} ${s.Birim}`,
      goster: (s) => <span className="font-bold text-(--yp-kritik)">{`${b.sayi(s.MevcutStok)} ${s.Birim}`}</span>,
      siralamaDegeri: (s) => s.MevcutStok,
    },
    { anahtar: "kritik", baslik: t("yonetimPaneli.detay.kolon.kritikSeviye"), hiza: "sag", deger: (s) => `${b.sayi(s.KritikSeviye)} ${s.Birim}` },
    { anahtar: "son", baslik: t("yonetimPaneli.detay.kolon.sonHareket"), deger: (s) => b.tarih(s.SonHareketTarihi) },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.MalzemeID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.MalzemeKodu} ${s.MalzemeAdi} ${s.DepoAdi ?? ""}`}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("kritik_stok_malzemeler", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("kayit", `${s.MalzemeKodu} — ${s.MalzemeAdi}`, { KaynakTuru: "malzeme", KaynakID: s.MalzemeID }))}
    />
  );
}

/** Ekipman listesi; 7+ gun calismayanlarda calisilmayan gun, sayaci guncellenmeyenlerde son sayac bilgisi gosterilir. */
export function EkipmanListesi({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const sayac = aktif.Tur === "sayaciGuncellenmeyenler";
  const atil = aktif.Tur === "calismayanEkipmanlar";
  const durum = (s) => t(`yonetimPaneli.detay.ekipmanDurumu.${s.Durum}`);
  const metrik = (s) => (sayac ? b.gun(s.SayacGecikmeGun) : atil ? b.gun(s.AtilGun) : durum(s));
  const kolonlar = [
    {
      anahtar: "kod",
      baslik: t("yonetimPaneli.detay.kolon.kod"),
      deger: (s) => s.EkipmanKodu,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.EkipmanKodu}</span>,
      siralamaDegeri: (s) => s.EkipmanKodu,
    },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.ekipman"),
      deger: (s) => s.EkipmanAdi,
      goster: (s) => (
        <div>
          <div className="font-semibold text-(--yp-on)">{s.EkipmanAdi}</div>
          <div className="text-[11px] text-(--yp-soluk)">{s.GrupAdi ?? ""}</div>
        </div>
      ),
      siralamaDegeri: (s) => s.EkipmanAdi,
    },
    { anahtar: "lokasyon", baslik: t("yonetimPaneli.detay.kolon.lokasyon"), deger: (s) => s.LokasyonAdi ?? "-" },
    {
      anahtar: "tarih",
      baslik: t(sayac ? "yonetimPaneli.detay.kolon.sonSayacTarihi" : "yonetimPaneli.detay.kolon.sonCalismaTarihi"),
      deger: (s) => b.tarih(sayac ? s.SonSayacTarihi : s.SonCalismaTarihi),
      siralamaDegeri: (s) => (sayac ? s.SonSayacTarihi : s.SonCalismaTarihi) ?? "",
    },
    {
      anahtar: "metrik",
      baslik: t(sayac ? "yonetimPaneli.detay.kolon.guncellenmeyenGun" : atil ? "yonetimPaneli.detay.kolon.calisilmayanGun" : "yonetimPaneli.detay.kolon.durum"),
      hiza: sayac || atil ? "sag" : "sol",
      deger: metrik,
      goster: (s) => (sayac || atil ? <span className="font-bold text-(--yp-uyari-on)">{metrik(s)}</span> : metrik(s)),
      siralamaDegeri: (s) => (sayac ? s.SayacGecikmeGun : atil ? s.AtilGun : durum(s)),
    },
    ...(sayac
      ? [
          {
            anahtar: "sayac",
            baslik: t("yonetimPaneli.detay.kolon.sonSayac"),
            hiza: "sag",
            deger: (s) => (s.SonSayac === null ? b.veriYok : b.calisma(s.SonSayac, s.SayacTipi)),
          },
        ]
      : []),
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi} ${s.Marka} ${s.Model} ${s.LokasyonAdi ?? ""}`}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("ekipman_listesi", kolonlar)}
      onSatirTikla={(s) => ilerle(seviyeler.ekipmanKarti(s))}
    />
  );
}

BakimiGecikenler.propTypes = icerikPropTipleri;
TekrarlayanArizalar.propTypes = icerikPropTipleri;
YuksekYakitTuketenler.propTypes = icerikPropTipleri;
KritikStoklar.propTypes = icerikPropTipleri;
EkipmanListesi.propTypes = icerikPropTipleri;
