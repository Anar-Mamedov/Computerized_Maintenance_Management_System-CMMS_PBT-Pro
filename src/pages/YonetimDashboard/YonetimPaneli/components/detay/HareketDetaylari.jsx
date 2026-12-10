import React from "react";
import DetayTablosu from "./DetayTablosu";
import { BaglantiDugmesi, OzetKartlari, baslik, ekipmanEtiketi, seviye, seviyeler, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

/** Para birimi sembolu tanimliysa kolon basligina eklenir: "Tutar ($)". */
const paraBirimli = (etiket, sembol, ek = "") => (sembol ? `${etiket} (${sembol}${ek})` : etiket);

const yakitFisiSeviyesi = (s, b) =>
  seviye("kayit", baslik("yakitFisi", { no: s.BelgeNo }), { KaynakTuru: "yakit", KaynakID: s.KayitID, EkipmanID: s.EkipmanID }, `${b.litre(s.Litre)} · ${s.EkipmanAdi ?? ""}`);

/** Yakit ikmal hareketleri; ustte toplam litre ve tutar. */
export function YakitHareketleri({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.islemTarihi"), deger: (s) => b.tarih(s.Tarih), siralamaDegeri: (s) => s.Tarih, altDeger: t("yonetimPaneli.toplam") },
    {
      anahtar: "fis",
      baslik: t("yonetimPaneli.detay.kolon.fisNo"),
      deger: (s) => s.BelgeNo,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.BelgeNo}</span>,
      siralamaDegeri: (s) => s.BelgeNo,
    },
    { anahtar: "ekipman", baslik: t("yonetimPaneli.detay.kolon.ekipman"), deger: (s) => ekipmanEtiketi(s), siralamaDegeri: (s) => s.EkipmanKodu },
    { anahtar: "lokasyon", baslik: t("yonetimPaneli.detay.kolon.lokasyon"), deger: (s) => s.LokasyonAdi ?? "-" },
    { anahtar: "tur", baslik: t("yonetimPaneli.detay.kolon.yakitTuru"), deger: (s) => s.YakitTuru },
    {
      anahtar: "litre",
      baslik: t("yonetimPaneli.detay.kolon.miktarLitre"),
      hiza: "sag",
      deger: (s) => b.litre(s.Litre),
      goster: (s) => <strong>{b.litre(s.Litre)}</strong>,
      siralamaDegeri: (s) => s.Litre,
      altDeger: b.litre(veri.ToplamLitre),
    },
    { anahtar: "fiyat", baslik: paraBirimli(t("yonetimPaneli.detay.kolon.birimFiyat"), b.paraBirimi, "/L"), hiza: "sag", deger: (s) => b.tutarOndalik(s.BirimFiyat) },
    {
      anahtar: "tutar",
      baslik: paraBirimli(t("yonetimPaneli.detay.kolon.tutar"), b.paraBirimi),
      hiza: "sag",
      deger: (s) => (s.Tutar === null ? b.veriYok : b.tutarOndalik(s.Tutar)),
      goster: (s) => (
        <BaglantiDugmesi alti onClick={() => ilerle(yakitFisiSeviyesi(s, b))}>
          {s.Tutar === null ? b.veriYok : b.tutarOndalik(s.Tutar)}
        </BaglantiDugmesi>
      ),
      siralamaDegeri: (s) => s.Tutar ?? -1,
      altDeger: b.tutarOndalik(veri.ToplamTutar),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <OzetKartlari
        kartlar={[
          [t("yonetimPaneli.detay.ozet.toplamYakitTuketimi"), b.litre(veri.ToplamLitre)],
          [paraBirimli(t("yonetimPaneli.detay.ozet.toplamYakitTutari"), b.paraBirimi), b.tutar(veri.ToplamTutar)],
        ]}
      />
      <div className="min-h-0 flex-1">
        <DetayTablosu
          satirlar={veri.Satirlar}
          satirAnahtari={(s) => s.KayitID}
          kolonlar={kolonlar}
          aramaMetni={(s) => `${s.BelgeNo} ${s.TankAdi} ${s.EkipmanAdi ?? ""} ${s.EkipmanKodu}`}
          arayuz={arayuz}
          onArayuzDegisti={onArayuzDegisti}
          aktarim={aktarim("yakit_hareketleri", kolonlar)}
          onSatirTikla={(s) => ilerle(yakitFisiSeviyesi(s, b))}
        />
      </div>
    </div>
  );
}

/** Bakim is emirleri ya da 30+ gundur acik is emirleri. */
export function IsEmirleri({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const acik = aktif.Tur === "acikIsEmirleri";
  const kolonlar = [
    {
      anahtar: "no",
      baslik: t("yonetimPaneli.detay.kolon.isEmriNo"),
      deger: (s) => s.BelgeNo,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.BelgeNo}</span>,
      siralamaDegeri: (s) => s.BelgeNo,
      altDeger: t("yonetimPaneli.toplam"),
    },
    { anahtar: "ekipman", baslik: t("yonetimPaneli.detay.kolon.ekipman"), deger: (s) => ekipmanEtiketi(s), siralamaDegeri: (s) => s.EkipmanKodu },
    { anahtar: "tip", baslik: t("yonetimPaneli.detay.kolon.tip"), deger: (s) => s.Tip, siralamaDegeri: (s) => s.Tip },
    { anahtar: "acilis", baslik: t("yonetimPaneli.detay.kolon.acilis"), deger: (s) => b.tarih(s.AcilisTarihi), siralamaDegeri: (s) => s.AcilisTarihi },
    acik
      ? {
          anahtar: "gun",
          baslik: t("yonetimPaneli.detay.kolon.gecenGun"),
          hiza: "sag",
          deger: (s) => b.gun(s.GecenGun),
          goster: (s) => <span className="font-bold text-(--yp-kritik)">{b.gun(s.GecenGun)}</span>,
        }
      : { anahtar: "durum", baslik: t("yonetimPaneli.detay.kolon.durum"), deger: (s) => s.Durum },
    {
      anahtar: "iscilik",
      baslik: t("yonetimPaneli.detay.kolon.iscilikServis"),
      hiza: "sag",
      deger: (s) => b.tutar(s.IscilikServis),
      goster: (s) => <strong>{b.tutar(s.IscilikServis)}</strong>,
      siralamaDegeri: (s) => s.IscilikServis,
      altDeger: b.tutar(veri.ToplamTutar),
    },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.KayitID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.BelgeNo} ${s.ArizaKategorisi} ${s.Ozet} ${s.EkipmanAdi ?? ""} ${s.EkipmanKodu}`}
      filtreSecenekleri={veri.Tipler.map((tip) => ({ value: tip, label: tip }))}
      filtreDegeri={(s) => s.Tip}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.iscilikToplami")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("is_emirleri", kolonlar)}
      onSatirTikla={(s) => ilerle(seviyeler.isEmri(s.KayitID, s.BelgeNo, `${s.EkipmanKodu} · ${s.ArizaKategorisi}`))}
    />
  );
}

/** Malzeme cikis hareketleri. */
export function MalzemeHareketleri({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.tarih"), deger: (s) => b.tarih(s.Tarih), siralamaDegeri: (s) => s.Tarih, altDeger: t("yonetimPaneli.toplam") },
    {
      anahtar: "fis",
      baslik: t("yonetimPaneli.detay.kolon.cikisFisi"),
      deger: (s) => s.BelgeNo,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.BelgeNo}</span>,
      siralamaDegeri: (s) => s.BelgeNo,
    },
    {
      anahtar: "malzeme",
      baslik: t("yonetimPaneli.detay.kolon.malzemeAdiKodu"),
      deger: (s) => `${s.MalzemeKodu} - ${s.MalzemeAdi}`,
      goster: (s) => (
        <div>
          <div className="font-semibold text-(--yp-on)">{s.MalzemeAdi}</div>
          <div className="text-[11px] text-(--yp-soluk)">{s.MalzemeKodu}</div>
        </div>
      ),
      siralamaDegeri: (s) => s.MalzemeAdi,
    },
    { anahtar: "miktar", baslik: t("yonetimPaneli.detay.kolon.miktar"), hiza: "sag", deger: (s) => `${b.sayi(s.Miktar)} ${s.Birim}`, siralamaDegeri: (s) => s.Miktar },
    { anahtar: "birim", baslik: t("yonetimPaneli.detay.kolon.birimMaliyet"), hiza: "sag", deger: (s) => b.tutarOndalik(s.BirimMaliyet) },
    {
      anahtar: "toplam",
      baslik: t("yonetimPaneli.toplam"),
      hiza: "sag",
      deger: (s) => b.tutar(s.Tutar),
      goster: (s) => <strong>{b.tutar(s.Tutar)}</strong>,
      siralamaDegeri: (s) => s.Tutar,
      altDeger: b.tutar(veri.ToplamTutar),
    },
    { anahtar: "depo", baslik: t("yonetimPaneli.detay.kolon.depo"), deger: (s) => s.DepoAdi, goster: (s) => <span className="text-(--yp-soluk)">{s.DepoAdi}</span> },
    {
      anahtar: "isEmri",
      baslik: t("yonetimPaneli.detay.kolon.ilgiliIsEmri"),
      deger: (s) => s.IsEmriNo ?? "-",
      goster: (s) => <span className="font-mono text-[11px]">{s.IsEmriNo ?? "-"}</span>,
    },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.KayitID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.BelgeNo} ${s.MalzemeKodu} ${s.MalzemeAdi} ${s.DepoAdi} ${s.IsEmriNo ?? ""}`}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.malzemeToplami")}
      ozetDegeri={b.tutar(veri.ToplamTutar)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("kullanilan_malzemeler", kolonlar)}
      onSatirTikla={(s) =>
        ilerle(
          seviye("kayit", baslik("malzemeCikisi", { no: s.BelgeNo }), { KaynakTuru: "malzemeCikisi", KaynakID: s.KayitID }, `${s.MalzemeAdi} (${b.sayi(s.Miktar)} ${s.Birim})`)
        )
      }
    />
  );
}

/** Sayac ve calisma hareketleri. */
export function SayacHareketleri({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.tarih"), deger: (s) => b.tarih(s.Tarih), siralamaDegeri: (s) => s.Tarih, altDeger: t("yonetimPaneli.toplam") },
    {
      anahtar: "no",
      baslik: t("yonetimPaneli.detay.kolon.kayitNo"),
      deger: (s) => s.BelgeNo,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.BelgeNo}</span>,
      siralamaDegeri: (s) => s.BelgeNo,
    },
    { anahtar: "ekipman", baslik: t("yonetimPaneli.detay.kolon.ekipman"), deger: (s) => ekipmanEtiketi(s) },
    { anahtar: "lokasyon", baslik: t("yonetimPaneli.detay.kolon.lokasyon"), deger: (s) => s.LokasyonAdi ?? "-" },
    { anahtar: "onceki", baslik: t("yonetimPaneli.detay.kolon.onceki"), hiza: "sag", deger: (s) => b.sayi(s.Onceki) },
    { anahtar: "yeni", baslik: t("yonetimPaneli.detay.kolon.yeni"), hiza: "sag", deger: (s) => b.sayi(s.Yeni) },
    {
      anahtar: "calisma",
      baslik: t("yonetimPaneli.detay.kolon.calisma"),
      hiza: "sag",
      deger: (s) => b.calisma(s.Calisma, s.SayacTipi),
      goster: (s) => <strong>{b.calisma(s.Calisma, s.SayacTipi)}</strong>,
      siralamaDegeri: (s) => s.Calisma,
      altDeger: b.calisma(veri.ToplamCalisma, veri.Birim),
    },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.KayitID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.BelgeNo} ${s.Operator} ${s.EkipmanAdi ?? ""}`}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.toplamCalisma")}
      ozetDegeri={b.calisma(veri.ToplamCalisma, veri.Birim)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("sayac_hareketleri", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("kayit", baslik("sayacKaydi", { no: s.BelgeNo }), { KaynakTuru: "sayac", KaynakID: s.KayitID }))}
    />
  );
}

/** Aktif personel listesi. */
export function PersonelListesi({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const kolonlar = [
    {
      anahtar: "sicil",
      baslik: t("yonetimPaneli.detay.kolon.sicil"),
      deger: (s) => s.Sicil,
      goster: (s) => <span className="font-mono font-semibold">{s.Sicil}</span>,
      siralamaDegeri: (s) => s.Sicil,
    },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.adSoyad"),
      deger: (s) => s.AdSoyad,
      goster: (s) => <strong className="text-(--yp-on)">{s.AdSoyad}</strong>,
      siralamaDegeri: (s) => s.AdSoyad,
    },
    { anahtar: "gorev", baslik: t("yonetimPaneli.detay.kolon.gorev"), deger: (s) => s.Gorev, siralamaDegeri: (s) => s.Gorev },
    { anahtar: "ekip", baslik: t("yonetimPaneli.detay.kolon.ekipAtolye"), deger: (s) => s.Ekip },
    { anahtar: "lokasyon", baslik: t("yonetimPaneli.detay.kolon.lokasyon"), deger: (s) => s.LokasyonAdi ?? "-" },
    { anahtar: "devam", baslik: t("yonetimPaneli.detay.kolon.devamDurumu"), deger: (s) => s.DevamDurumu, siralamaDegeri: (s) => s.DevamDurumu },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.PersonelID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.Sicil} ${s.AdSoyad} ${s.Gorev} ${s.Ekip}`}
      filtreSecenekleri={veri.DevamDurumlari.map((durum) => ({ value: durum, label: durum }))}
      filtreDegeri={(s) => s.DevamDurumu}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("aktif_personel", kolonlar)}
      onSatirTikla={(s) => ilerle(seviye("kayit", s.AdSoyad, { KaynakTuru: "personel", KaynakID: s.PersonelID }, `${s.Sicil} · ${s.Gorev}`))}
    />
  );
}

YakitHareketleri.propTypes = icerikPropTipleri;
IsEmirleri.propTypes = icerikPropTipleri;
MalzemeHareketleri.propTypes = icerikPropTipleri;
SayacHareketleri.propTypes = icerikPropTipleri;
PersonelListesi.propTypes = icerikPropTipleri;
