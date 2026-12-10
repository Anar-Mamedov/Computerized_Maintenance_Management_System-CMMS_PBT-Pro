import React from "react";
import PropTypes from "prop-types";
import DetayTablosu from "./DetayTablosu";
import { BaglantiDugmesi, baslik, ekipmanEtiketi, seviye, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

/** Ariza / durus tablolarindan acilan kayit kartlari; baslik belge no ya da ekipman etiketidir. */
const kayitSeviyesi = (KaynakTuru, KaynakID, baslikMetni) => seviye("kayit", baslikMetni, { KaynakTuru, KaynakID });

const Aciklama = ({ children }) => <p className="mb-3 text-xs text-(--yp-soluk)">{children}</p>;
Aciklama.propTypes = { children: PropTypes.node };

/**
 * Ariza ve durus analizi detaylari: ariza kayitlari (ve tekrar araligi), onarim maliyet kaynaklari, ilgili ekipmanlar,
 * durus kayitlari. Kapsam (grup, alt kume, is emri) seviye isteginde tasinir.
 */
export function ArizaDurusDetayi({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const { Tur, istek } = aktif;
  const git = (KaynakTuru, KaynakID, baslikMetni) => ilerle(kayitSeviyesi(KaynakTuru, KaynakID, baslikMetni));
  const baglanti = (icerik, tikla, sinif = "") => (
    <BaglantiDugmesi onClick={tikla} sinif={sinif}>
      {icerik}
    </BaglantiDugmesi>
  );
  const ekipmanKolonu = {
    anahtar: "ekipman",
    baslik: t("yonetimPaneli.detay.kolon.ekipman"),
    deger: (s) => ekipmanEtiketi(s),
    goster: (s) => baglanti(ekipmanEtiketi(s), () => git("ekipman", s.EkipmanID, ekipmanEtiketi(s))),
    siralamaDegeri: (s) => ekipmanEtiketi(s),
  };
  const neden = (s) => s.Neden ?? t("yonetimPaneli.nedeniBelirtilmemis");
  const tablo = (dosyaKodu, kolonlar, satirAnahtari, aramaMetni, onSatirTikla, ozet = {}) => (
    <div className="min-h-0 flex-1">
      <DetayTablosu
        satirlar={veri.Satirlar}
        satirAnahtari={satirAnahtari}
        kolonlar={kolonlar}
        aramaMetni={aramaMetni}
        arayuz={arayuz}
        onArayuzDegisti={onArayuzDegisti}
        onSatirTikla={onSatirTikla}
        aktarim={aktarim(dosyaKodu, kolonlar, t("yonetimPaneli.detay.ariza.raporNotu"))}
        {...ozet}
      />
    </div>
  );

  if (Tur === "arizaMaliyetleri") {
    const kolonlar = [
      {
        anahtar: "belge",
        baslik: t("yonetimPaneli.detay.kolon.kaynakBelge"),
        deger: (s) => s.BelgeNo,
        goster: (s) => baglanti(s.BelgeNo, () => git(s.KaynakTuru, s.KaynakID, s.BelgeNo)),
      },
      { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.maliyetTarihi"), deger: (s) => b.tarih(s.Tarih) },
      ekipmanKolonu,
      {
        anahtar: "tur",
        baslik: t("yonetimPaneli.detay.kolon.maliyetTuru"),
        deger: (s) => t(s.Kategori === "bakimOnarim" ? "yonetimPaneli.detay.ariza.iscilikServis" : "yonetimPaneli.kategori.malzeme"),
      },
      {
        anahtar: "tutar",
        baslik: t("yonetimPaneli.detay.kolon.netTutar"),
        deger: (s) => b.tutarOndalik(s.Tutar),
        siralamaDegeri: (s) => s.Tutar,
        altDeger: b.tutarOndalik(veri.ToplamTutar),
      },
    ];
    return (
      <>
        <Aciklama>{t("yonetimPaneli.detay.ariza.maliyetAciklamasi")}</Aciklama>
        {tablo(
          "ariza_maliyetleri",
          kolonlar,
          (s) => s.KayitID,
          (s) => `${s.BelgeNo} ${s.Aciklama} ${ekipmanEtiketi(s)}`,
          (s) => git(s.KaynakTuru, s.KaynakID, s.BelgeNo)
        )}
      </>
    );
  }

  if (Tur === "arizaEkipmanlari" || Tur === "durusEkipmanlari") {
    const ariza = Tur === "arizaEkipmanlari";
    const kayitlaraGit = (s) =>
      ilerle(
        seviye(ariza ? "arizaKayitlari" : "durusKayitlari", baslik(ariza ? "ekipmanArizaKayitlari" : "ekipmanDurusKayitlari", { kod: s.EkipmanKodu }), {
          EkipmanID: s.EkipmanID,
          Kapsam: istek.Kapsam,
        })
      );
    const kolonlar = [
      {
        anahtar: "kod",
        baslik: t("yonetimPaneli.detay.kolon.kod"),
        deger: (s) => s.EkipmanKodu,
        goster: (s) => baglanti(s.EkipmanKodu, () => git("ekipman", s.EkipmanID, s.EkipmanKodu)),
      },
      { anahtar: "ad", baslik: t("yonetimPaneli.detay.kolon.ekipman"), deger: (s) => s.EkipmanAdi },
      {
        anahtar: "olay",
        baslik: t(ariza ? "yonetimPaneli.detay.kolon.arizaOlaylari" : "yonetimPaneli.detay.kolon.durusOlaylari"),
        deger: (s) => b.sayi(s.OlaySayisi),
        goster: (s) => baglanti(b.sayi(s.OlaySayisi), () => kayitlaraGit(s)),
      },
    ];
    return tablo(
      ariza ? "ariza_ekipmanlari" : "durus_ekipmanlari",
      kolonlar,
      (s) => s.EkipmanID,
      (s) => `${s.EkipmanKodu} ${s.EkipmanAdi}`,
      (s) => git("ekipman", s.EkipmanID, s.EkipmanKodu)
    );
  }

  if (Tur === "arizaKayitlari" && istek.Aralik) {
    const ortalama = veri.Ozet.OrtalamaAralikGun;
    const kolonlar = [
      ekipmanKolonu,
      { anahtar: "tip", baslik: t("yonetimPaneli.detay.kolon.arizaTipi"), deger: (s) => s.ArizaTipi },
      { anahtar: "neden", baslik: t("yonetimPaneli.detay.kolon.arizaNedeni"), deger: neden },
      { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.arizaTarihi"), deger: (s) => b.tarih(s.DuzenlenmeTarihi), siralamaDegeri: (s) => s.DuzenlenmeTarihi },
      {
        anahtar: "onceki",
        baslik: t("yonetimPaneli.detay.kolon.oncekiArizaTarihi"),
        deger: (s) => (s.OncekiTarih ? b.tarih(s.OncekiTarih) : "—"),
        goster: (s) =>
          s.OncekiTarih && s.OncekiIsEmriID
            ? baglanti(b.tarih(s.OncekiTarih), () => git("isEmri", s.OncekiIsEmriID, s.OncekiIsEmriNo ?? t("yonetimPaneli.detay.baslik.oncekiArizaIsEmri")))
            : "—",
        siralamaDegeri: (s) => s.OncekiTarih ?? "",
      },
      {
        anahtar: "aralik",
        baslik: t("yonetimPaneli.detay.kolon.ikiArizaArasi"),
        hiza: "sag",
        deger: (s) => (s.AralikGun === null ? "—" : b.gunOndalik(s.AralikGun)),
        goster: (s) => <strong className="tabular-nums">{b.gunOndalik(s.AralikGun ?? 0)}</strong>,
        siralamaDegeri: (s) => s.AralikGun ?? -1,
        altDeger: ortalama === null ? "—" : t("yonetimPaneli.detay.ariza.ortalamaGun", { deger: b.gunOndalik(ortalama) }),
      },
      {
        anahtar: "no",
        baslik: t("yonetimPaneli.detay.kolon.isEmriNumarasi"),
        deger: (s) => s.IsEmriNo,
        goster: (s) => baglanti(s.IsEmriNo, () => git("isEmri", s.IsEmriID, s.IsEmriNo), "font-mono whitespace-nowrap"),
        siralamaDegeri: (s) => s.IsEmriNo,
      },
    ];
    return (
      <>
        <Aciklama>{t(veri.Satirlar.length ? "yonetimPaneli.detay.ariza.aralikAciklamasi" : "yonetimPaneli.detay.ariza.aralikYok")}</Aciklama>
        {tablo(
          "ariza_sikligi",
          kolonlar,
          (s) => s.IsEmriID,
          (s) => `${s.IsEmriNo} ${ekipmanEtiketi(s)} ${s.ArizaTipi} ${neden(s)}`,
          (s) => git("isEmri", s.IsEmriID, s.IsEmriNo),
          { ozetEtiketi: t("yonetimPaneli.ariza.arizaSikligi"), ozetDegeri: ortalama === null ? "—" : b.gunOndalik(ortalama) }
        )}
      </>
    );
  }

  if (Tur === "arizaKayitlari") {
    const kolonlar = [
      {
        anahtar: "isEmri",
        baslik: t("yonetimPaneli.detay.kolon.isEmri"),
        deger: (s) => s.IsEmriNo,
        goster: (s) => baglanti(s.IsEmriNo, () => git("isEmri", s.IsEmriID, s.IsEmriNo)),
      },
      ekipmanKolonu,
      { anahtar: "tip", baslik: t("yonetimPaneli.detay.kolon.arizaTipi"), deger: (s) => s.ArizaTipi },
      { anahtar: "neden", baslik: t("yonetimPaneli.detay.kolon.nedeni"), deger: neden },
      { anahtar: "tarih", baslik: t("yonetimPaneli.detay.kolon.duzenlenmeTarihi"), deger: (s) => b.tarih(s.DuzenlenmeTarihi), siralamaDegeri: (s) => s.DuzenlenmeTarihi },
      { anahtar: "durum", baslik: t("yonetimPaneli.detay.kolon.durum"), deger: (s) => s.Durum },
      {
        anahtar: "sure",
        baslik: t("yonetimPaneli.detay.kolon.fiiliOnarimSuresi"),
        deger: (s) => b.saatOndalik(s.OnarimSaati),
        goster: (s) => baglanti(b.saatOndalik(s.OnarimSaati), () => git("isEmri", s.IsEmriID, t("yonetimPaneli.detay.baslik.sureKaynagi", { no: s.IsEmriNo }))),
        siralamaDegeri: (s) => s.OnarimSaati ?? -1,
        altDeger: b.saatOndalik(veri.Ozet.ToplamSaat),
      },
      {
        anahtar: "kaynak",
        baslik: t("yonetimPaneli.detay.kolon.sureKaynagi"),
        deger: (s) => (s.SureKaynagi ? t("yonetimPaneli.detay.ariza.temsiliSureKaydi") : b.veriYok),
      },
      { anahtar: "takvim", baslik: t("yonetimPaneli.detay.kolon.takvimSuresi"), deger: (s) => b.saatOndalik(s.TakvimSaati) },
      {
        anahtar: "maliyet",
        baslik: t("yonetimPaneli.detay.kolon.onarimMaliyeti"),
        deger: (s) => b.tutarOndalik(s.Maliyet),
        goster: (s) =>
          baglanti(b.tutarOndalik(s.Maliyet), () => ilerle(seviye("arizaMaliyetleri", baslik("maliyetKaynaklari", { no: s.IsEmriNo }), { Kapsam: { IsEmriID: s.IsEmriID } }))),
        siralamaDegeri: (s) => s.Maliyet,
        altDeger: b.tutarOndalik(veri.Ozet.ToplamMaliyet),
      },
      {
        anahtar: "aralik",
        baslik: t("yonetimPaneli.detay.kolon.arizaSikligiAraligi"),
        deger: (s) => (s.AralikGun === null ? "—" : b.gunOndalik(s.AralikGun)),
        goster: (s) =>
          s.AralikGun === null
            ? "—"
            : baglanti(b.gunOndalik(s.AralikGun), () => git("isEmri", s.OncekiIsEmriID ?? s.IsEmriID, s.OncekiIsEmriNo ?? t("yonetimPaneli.detay.baslik.oncekiArizaIsEmri"))),
      },
      { anahtar: "tekrar", baslik: t("yonetimPaneli.detay.kolon.tekrar"), deger: (s) => t(s.Tekrar ? "yonetimPaneli.detay.evet" : "yonetimPaneli.detay.hayir") },
    ];
    return (
      <>
        <Aciklama>{t("yonetimPaneli.detay.ariza.kayitAciklamasi", { gun: istek.Kapsam?.TekrarGun ?? 30 })}</Aciklama>
        {tablo(
          "ariza_kayitlari",
          kolonlar,
          (s) => s.IsEmriID,
          (s) => `${s.IsEmriNo} ${ekipmanEtiketi(s)} ${s.ArizaTipi} ${neden(s)}`,
          (s) => git("isEmri", s.IsEmriID, s.IsEmriNo)
        )}
      </>
    );
  }

  const { Ozet } = veri;
  const tarihSaat = (deger) => (deger ? b.tarihSaat(deger) : t("yonetimPaneli.detay.durus.acikDurus"));
  const kolonlar = [
    { anahtar: "kayit", baslik: t("yonetimPaneli.detay.kolon.durusKaydi"), deger: (s) => s.BelgeNo, goster: (s) => baglanti(s.BelgeNo, () => git("durus", s.DurusID, s.BelgeNo)) },
    ekipmanKolonu,
    { anahtar: "neden", baslik: t("yonetimPaneli.detay.kolon.durusNedeni"), deger: neden },
    { anahtar: "baslangic", baslik: t("yonetimPaneli.detay.kolon.baslangic"), deger: (s) => tarihSaat(s.Baslangic), siralamaDegeri: (s) => s.Baslangic },
    { anahtar: "bitis", baslik: t("yonetimPaneli.detay.kolon.bitis"), deger: (s) => tarihSaat(s.Bitis) },
    {
      anahtar: "sure",
      baslik: t("yonetimPaneli.durus.donemIciSure"),
      deger: (s) => b.saatOndalik(s.Saat),
      siralamaDegeri: (s) => s.Saat,
      altDeger: b.saatOndalik(Ozet.ToplamSaat),
    },
    {
      anahtar: "planli",
      baslik: t("yonetimPaneli.detay.kolon.planliPlansiz"),
      deger: (s) => t(s.Planli ? "yonetimPaneli.detay.durus.planli" : "yonetimPaneli.detay.durus.plansiz"),
    },
    {
      anahtar: "kayitli",
      baslik: t("yonetimPaneli.detay.kolon.donemIciKayitliMaliyet"),
      deger: (s) => (s.KayitliMaliyet === null ? b.veriYok : b.tutarOndalik(s.KayitliMaliyet)),
      goster: (s) =>
        baglanti(s.KayitliMaliyet === null ? b.veriYok : b.tutarOndalik(s.KayitliMaliyet), () =>
          git("durus", s.DurusID, t("yonetimPaneli.detay.baslik.maliyetHesabi", { no: s.BelgeNo }))
        ),
      siralamaDegeri: (s) => s.KayitliMaliyet ?? -1,
      altDeger: b.tutarOndalik(Ozet.ToplamKayitli),
    },
    {
      anahtar: "tahmini",
      baslik: t("yonetimPaneli.detay.kolon.tahminiMaliyet"),
      deger: (s) => (s.TahminiMaliyet === null ? "—" : b.tutarOndalik(s.TahminiMaliyet)),
      goster: (s) => baglanti(s.TahminiMaliyet === null ? "—" : b.tutarOndalik(s.TahminiMaliyet), () => git("durus", s.DurusID, s.BelgeNo)),
      altDeger: b.tutarOndalik(Ozet.ToplamTahmini),
    },
    {
      anahtar: "isEmri",
      baslik: t("yonetimPaneli.detay.kolon.iliskiliIsEmri"),
      deger: (s) => s.IsEmriNo ?? t("yonetimPaneli.detay.durus.baglantiYok"),
      goster: (s) => (s.IsEmriID ? baglanti(s.IsEmriNo, () => git("isEmri", s.IsEmriID, s.IsEmriNo)) : t("yonetimPaneli.detay.durus.baglantiYok")),
    },
  ];
  return (
    <>
      <Aciklama>
        {t("yonetimPaneli.detay.durus.kayitAciklamasi", { kayit: b.saatOndalik(Ozet.ToplamSaat), tekil: b.saatOndalik(Ozet.TekilSaat), an: b.tarihSaat(Ozet.HesapAni) })}
      </Aciklama>
      {tablo(
        "durus_kayitlari",
        kolonlar,
        (s) => s.DurusID,
        (s) => `${s.BelgeNo} ${neden(s)} ${ekipmanEtiketi(s)}`,
        (s) => git("durus", s.DurusID, s.BelgeNo)
      )}
    </>
  );
}

ArizaDurusDetayi.propTypes = icerikPropTipleri;
