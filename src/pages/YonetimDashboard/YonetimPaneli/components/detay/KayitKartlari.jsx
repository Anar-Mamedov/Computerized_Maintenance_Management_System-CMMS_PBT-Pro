import React from "react";
import PropTypes from "prop-types";
import {
  LuCalendarClock,
  LuCheckCircle2,
  LuChevronRight,
  LuCircleDot,
  LuDownload,
  LuExternalLink,
  LuFuel,
  LuGauge,
  LuMapPin,
  LuPackage,
  LuPackageX,
  LuPrinter,
  LuReceipt,
  LuTruck,
  LuUser,
  LuWrench,
} from "react-icons/lu";
import { MALIYET_KATEGORILERI } from "../../tema";
import { AlanIzgarasi, CerceveliDugme, KayitBasligi, baslik, ekipmanEtiketi, seviye, seviyeler, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

const LASTIK_RENGI = MALIYET_KATEGORILERI.find((item) => item.alan === "Lastik").renk;
const DIGER_RENGI = MALIYET_KATEGORILERI.find((item) => item.alan === "Diger").renk;
const KRITIK_IKON = "bg-(--yp-kritik-soft) text-(--yp-kritik)";

const DugmeSirasi = ({ children }) => <div className="flex flex-wrap gap-2">{children}</div>;
DugmeSirasi.propTypes = { children: PropTypes.node };

const BasariNotu = ({ children }) => (
  <div className="flex items-center gap-2 rounded-md border border-(--yp-basari)/30 bg-(--yp-basari-soft) px-3 py-2 text-[11px] text-(--yp-basari)">
    <LuCheckCircle2 size={16} className="shrink-0" />
    <span>{children}</span>
  </div>
);
BasariNotu.propTypes = { children: PropTypes.node };

/** Kayit kartinin "Alan / Deger" listesi CSV ve yazdirma icin. */
const ALAN_DEGER_KOLONLARI = (t) => [
  { anahtar: "alan", baslik: t("yonetimPaneli.detay.kart.alan"), deger: (satir) => satir[0] },
  { anahtar: "deger", baslik: t("yonetimPaneli.detay.kart.deger"), deger: (satir) => satir[1] },
];

function AktarimDugmeleri({ aktarim, dosyaKodu, satirlar, altNot }) {
  const { t } = useDetayBicim();
  const cikti = aktarim(dosyaKodu, ALAN_DEGER_KOLONLARI(t), altNot);
  return (
    <DugmeSirasi>
      <CerceveliDugme onClick={() => cikti.csv(satirlar)}>
        <LuDownload size={14} />
        {t("yonetimPaneli.detay.csvIndir")}
      </CerceveliDugme>
      <CerceveliDugme onClick={() => cikti.yazdir(satirlar)}>
        <LuPrinter size={14} />
        {t("yonetimPaneli.menu.yazdir")}
      </CerceveliDugme>
    </DugmeSirasi>
  );
}

AktarimDugmeleri.propTypes = {
  aktarim: PropTypes.func.isRequired,
  dosyaKodu: PropTypes.string.isRequired,
  satirlar: PropTypes.arrayOf(PropTypes.array).isRequired,
  altNot: PropTypes.string,
};

const kartPropTipleri = { kayit: PropTypes.object.isRequired, ilerle: PropTypes.func.isRequired };

function EkipmanKarti({ kayit, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  const git = (tur, anahtar) => ilerle(seviye(tur, baslik(anahtar, { kod: kayit.EkipmanKodu }), { EkipmanID: kayit.EkipmanID }));
  return (
    <div className="space-y-4">
      <KayitBasligi
        ikon={LuTruck}
        ikonSinifi="bg-(--yp-lacivert) text-(--yp-lacivert-on)"
        ustEtiket={`${k("ekipmanKarti")} · ${kayit.EkipmanKodu}`}
        baslik={kayit.EkipmanAdi}
        sag={
          <span className="rounded-md border border-(--yp-cizgi) bg-white px-2.5 py-1 text-xs font-semibold text-(--yp-on)">
            {t(`yonetimPaneli.detay.ekipmanKartDurumu.${kayit.Durum}`)}
          </span>
        }
      />
      <AlanIzgarasi
        alanlar={[
          [k("markaModel"), `${kayit.Marka} ${kayit.Model}`],
          [k("seriNoYil"), `${kayit.SeriNo} · ${kayit.Yil}`],
          [k("ekipmanGrubu"), kayit.GrupAdi ?? "-"],
          [k("ekipmanTipi"), kayit.TipAdi],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("operator"), kayit.Operator],
          [k("sonSayac"), kayit.SonSayac === null ? k("sayacYok") : `${b.calisma(kayit.SonSayac, kayit.SayacTipi)} (${b.tarih(kayit.SonSayacTarihi)})`],
          [k("sonCalismaTarihi"), b.tarih(kayit.SonCalismaTarihi)],
          [k("atilSure"), kayit.AtilGun > 0 ? b.gun(kayit.AtilGun) : k("aktifCalisiyor")],
        ]}
      />
      <div className="space-y-2 border-t border-(--yp-cizgi) pt-2">
        <h4 className="text-xs font-bold text-(--yp-on)">{k("iliskiliHareketler")}</h4>
        <DugmeSirasi>
          <CerceveliDugme onClick={() => git("maliyetHareketleri", "ekipmanTumMaliyet")}>{k("tumMaliyetler")}</CerceveliDugme>
          <CerceveliDugme onClick={() => git("yakitHareketleri", "ekipmanYakit")}>{k("yakitHareketleri")}</CerceveliDugme>
          <CerceveliDugme onClick={() => git("isEmirleri", "ekipmanIsEmirleri")}>{k("isEmirleriBakim")}</CerceveliDugme>
          <CerceveliDugme onClick={() => git("malzemeHareketleri", "ekipmanMalzemeler")}>{k("kullanilanMalzemeler")}</CerceveliDugme>
          <CerceveliDugme onClick={() => git("sayacHareketleri", "ekipmanSayac")}>{k("sayacHareketleri")}</CerceveliDugme>
        </DugmeSirasi>
      </div>
    </div>
  );
}
EkipmanKarti.propTypes = kartPropTipleri;

function YakitFisi({ kayit, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <KayitBasligi
        ikon={LuFuel}
        ustEtiket={k("yakitFisi")}
        baslik={`${kayit.BelgeNo} — ${kayit.YakitTuru}`}
        sag={
          <div className="text-right tabular-nums">
            <div className="yp-display text-base font-extrabold text-(--yp-on)">{b.litre(kayit.Litre)}</div>
            <div className="text-xs text-(--yp-soluk)">{b.tutar(kayit.Tutar)}</div>
          </div>
        }
      />
      <AlanIzgarasi
        alanlar={[
          [k("islemTarihi"), b.tarih(kayit.Tarih)],
          [k("ekipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("tank"), kayit.TankAdi],
          [k("tuketimMiktari"), b.litre(kayit.Litre)],
          [k("birimFiyat"), `${b.tutarOndalik(kayit.BirimFiyat)} / L`],
          [k("toplamTutar"), b.tutar(kayit.Tutar)],
          [k("dolumSayaci"), kayit.DolumSayaci === null ? k("sayacYokKisa") : b.calisma(kayit.DolumSayaci, kayit.SayacTipi)],
          [k("kanonikAnahtar"), kayit.TekillestirmeAnahtari],
        ]}
      />
      <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit))}>
        <LuTruck size={14} />
        {t("yonetimPaneli.detay.kart.ekipmanKartiniAc", { kod: kayit.EkipmanKodu })}
      </CerceveliDugme>
    </div>
  );
}
YakitFisi.propTypes = kartPropTipleri;

function IsEmriKarti({ kayit, ilerle, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  const ariza = kayit.ArizaDetayi;
  const ozet = kayit.ArizaOzeti;
  const neden = (deger) => deger ?? t("yonetimPaneli.nedeniBelirtilmemis");
  const aktarimSatirlari = ozet
    ? [
        [k("isEmri"), kayit.BelgeNo],
        [k("isEmriTipi"), k("arizaEslemesi")],
        [k("durum"), kayit.Durum],
        [k("duzenlenmeTarihi"), b.tarih(kayit.AcilisTarihi)],
        [k("ekipman"), kayit.EkipmanKodu],
        [k("konu"), ozet.Konu],
        [k("teknikTip"), ozet.ArizaTipi],
        [k("nedeni"), neden(ozet.Neden)],
        [k("fiiliSure"), b.saatOndalik(ozet.OnarimSaati)],
        [k("sureKaynagi"), t("yonetimPaneli.detay.ariza.temsiliSureKaydi")],
        [k("takvimSuresi"), b.saatOndalik(ozet.TakvimSaati)],
        [k("onarimMaliyeti"), b.tutarOndalik(ozet.Maliyet)],
        ...ozet.Kaynaklar.map((kaynak) => [t("yonetimPaneli.detay.kart.kaynakBelgeNo", { no: kaynak.BelgeNo }), `${b.tarih(kaynak.Tarih)} · ${b.tutarOndalik(kaynak.Tutar)}`]),
      ]
    : [];

  return (
    <div className="space-y-4">
      {ozet && <AktarimDugmeleri aktarim={aktarim} dosyaKodu={kayit.BelgeNo} satirlar={aktarimSatirlari} altNot={k("arizaRaporNotu")} />}
      <KayitBasligi
        ikon={LuWrench}
        ustEtiket={k("isEmriKaydi")}
        baslik={`${kayit.BelgeNo} — ${kayit.Tip}`}
        sag={
          <span className="rounded-md border border-(--yp-cizgi) bg-white px-2.5 py-1 text-xs font-semibold text-(--yp-on)">
            {t("yonetimPaneli.detay.kart.durumDegeri", { durum: kayit.Durum })}
          </span>
        }
      />
      <AlanIzgarasi
        alanlar={[
          [k("ekipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("arizaIslemTuru"), kayit.ArizaKategorisi],
          [k("acilisTarihi"), b.tarih(kayit.AcilisTarihi)],
          [k("kapanisTarihi"), kayit.KapanisTarihi ? b.tarih(kayit.KapanisTarihi) : k("acikDevam")],
          [k("atolyeTeknisyen"), `${kayit.Atolye} · ${kayit.Teknisyen}`],
          [k("iscilikServis"), b.tutar(kayit.IscilikServis)],
          [k("malzemeCikislari"), b.tutar(kayit.MalzemeTutari)],
          [k("toplamEtki"), b.tutar(kayit.IscilikServis + kayit.MalzemeTutari)],
        ]}
      />
      <div className="rounded-md border border-(--yp-cizgi) bg-white p-3.5 text-xs">
        <div className="mb-1 font-semibold text-(--yp-on)">{k("islemOzeti")}</div>
        <p className="text-(--yp-soluk)">{kayit.Ozet}</p>
      </div>
      {ariza && (
        <div className="space-y-3 border-y border-(--yp-cizgi) py-3 text-xs">
          <h4 className="font-bold">{k("arizaBilgileri")}</h4>
          <AlanIzgarasi
            alanlar={[
              [k("teknikArizaTipi"), ariza.ArizaTipi],
              [k("kayitliNeden"), neden(ariza.Neden)],
              [k("konu"), ariza.Konu],
              [k("fiiliOnarimSuresi"), b.saatOndalik(ariza.OnarimSaati)],
              [k("sureKaynagi"), t("yonetimPaneli.detay.ariza.temsiliSureKaydi")],
              [k("fiiliBaslangic"), b.tarihSaat(ariza.FiiliBaslangic)],
              [k("fiiliBitis"), ariza.FiiliBitis ? b.tarihSaat(ariza.FiiliBitis) : k("tamamlanmadi")],
            ]}
          />
          <p className="text-(--yp-soluk)">{k("arizaNotu")}</p>
          <CerceveliDugme
            onClick={() =>
              ilerle(
                seviye("arizaMaliyetleri", baslik("onarimMaliyetKaynaklari", { no: kayit.BelgeNo }), {
                  Kapsam: { IsEmriID: kayit.KayitID },
                  DonemOverride: { Baslangic: kayit.AcilisTarihi, Bitis: kayit.AcilisTarihi, Etiket: { k: "yonetimPaneli.detay.isEmriTarihi" } },
                })
              )
            }
          >
            {k("onarimMaliyetKaynaklari")}
          </CerceveliDugme>
        </div>
      )}
      {kayit.Duruslar.length > 0 && (
        <div className="space-y-2 border-b border-(--yp-cizgi) pb-3 text-xs">
          <h4 className="font-bold">{k("iliskiliDuruslar")}</h4>
          <DugmeSirasi>
            {kayit.Duruslar.map((durus) => (
              <CerceveliDugme key={durus.DurusID} onClick={() => ilerle(seviye("kayit", durus.BelgeNo, { KaynakTuru: "durus", KaynakID: durus.DurusID }))}>
                {`${durus.BelgeNo} · ${t(durus.Planli ? "yonetimPaneli.detay.durus.planli" : "yonetimPaneli.detay.durus.plansiz")}`}
              </CerceveliDugme>
            ))}
          </DugmeSirasi>
        </div>
      )}
      <BasariNotu>{t("yonetimPaneli.detay.kart.isEmriTekillestirme", { anahtar: kayit.TekillestirmeAnahtari })}</BasariNotu>
      {kayit.Malzemeler.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-bold text-(--yp-on)">{t("yonetimPaneli.detay.kart.kullanilanMalzemelerAdet", { adet: kayit.Malzemeler.length })}</h4>
          <div className="divide-y divide-(--yp-cizgi) rounded-md border border-(--yp-cizgi) bg-white">
            {kayit.Malzemeler.map((malzeme) => (
              <button
                key={malzeme.KayitID}
                type="button"
                onClick={() =>
                  ilerle(seviye("kayit", baslik("malzemeCikisFisi", { no: malzeme.BelgeNo }), { KaynakTuru: "malzemeCikisi", KaynakID: malzeme.KayitID }, malzeme.MalzemeAdi))
                }
                className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-(--yp-marka-soft)/45"
              >
                <div>
                  <div className="font-semibold text-(--yp-on)">{`${malzeme.BelgeNo} · ${malzeme.MalzemeAdi}`}</div>
                  <div className="text-[11px] text-(--yp-soluk)">{`${b.sayi(malzeme.Miktar)} ${malzeme.Birim} · ${malzeme.DepoAdi} · ${b.tarih(malzeme.Tarih)}`}</div>
                </div>
                <div className="flex items-center gap-1.5 font-semibold text-(--yp-on) tabular-nums">
                  {b.tutar(malzeme.Tutar)}
                  <LuChevronRight size={14} className="text-(--yp-marka)" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2 pt-2">
        <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit))}>
          <LuExternalLink size={14} />
          {t("yonetimPaneli.detay.kart.ekipmanKartinaGit", { kod: kayit.EkipmanKodu })}
        </CerceveliDugme>
      </div>
    </div>
  );
}
IsEmriKarti.propTypes = { ...kartPropTipleri, aktarim: PropTypes.func.isRequired };

function MalzemeCikisi({ kayit, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <KayitBasligi
        ikon={LuPackage}
        ustEtiket={k("malzemeCikisFisi")}
        baslik={`${kayit.BelgeNo} — ${kayit.MalzemeAdi}`}
        sag={<span className="yp-display text-base font-extrabold text-(--yp-on) tabular-nums">{b.tutar(kayit.Tutar)}</span>}
      />
      <AlanIzgarasi
        alanlar={[
          [k("malzemeKodu"), kayit.MalzemeKodu],
          [k("islemTarihi"), b.tarih(kayit.Tarih)],
          [k("cikisDeposu"), kayit.DepoAdi],
          [k("miktarBirim"), `${b.sayi(kayit.Miktar)} ${kayit.Birim}`],
          [k("birimMaliyet"), b.tutarOndalik(kayit.BirimMaliyet)],
          [k("toplamTutar"), b.tutar(kayit.Tutar)],
          [k("kullanilanEkipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("iliskiliIsEmri"), kayit.IsEmriNo ?? k("dogrudanCikis")],
        ]}
      />
      <BasariNotu>{t("yonetimPaneli.detay.kart.malzemeTekillestirme", { anahtar: kayit.TekillestirmeAnahtari })}</BasariNotu>
      <div className="flex flex-wrap gap-2 pt-1">
        {kayit.IsEmriID && (
          <CerceveliDugme birincil onClick={() => ilerle(seviyeler.isEmri(kayit.IsEmriID, kayit.IsEmriNo, baslik("iliskiliBakimIsEmri")))}>
            <LuWrench size={14} />
            {t("yonetimPaneli.detay.kart.isEmriniAc", { no: kayit.IsEmriNo })}
          </CerceveliDugme>
        )}
        <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit))}>
          <LuTruck size={14} />
          {t("yonetimPaneli.detay.kart.ekipmanKartiKod", { kod: kayit.EkipmanKodu })}
        </CerceveliDugme>
      </div>
    </div>
  );
}
MalzemeCikisi.propTypes = kartPropTipleri;

function BakimPlani({ kayit, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  const isEmri = kayit.IsEmri;
  return (
    <div className="space-y-4">
      <KayitBasligi
        ikon={LuCalendarClock}
        ikonSinifi={KRITIK_IKON}
        ustEtiket={k("periyodikBakimPlani")}
        baslik={kayit.BakimTipi}
        sag={
          <span className="rounded-md bg-(--yp-kritik-soft) px-2.5 py-1 text-xs font-bold text-(--yp-kritik)">
            {t("yonetimPaneli.detay.kart.gunGecikme", { gun: b.sayi(kayit.GecikmeGun) })}
          </span>
        }
      />
      <AlanIzgarasi
        alanlar={[
          [k("ekipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("planlananTarih"), b.tarih(kayit.PlanlananTarih)],
          [k("sayacEsik"), kayit.EsikAciklamasi],
          [k("iliskiliIsEmri"), isEmri ? `${isEmri.BelgeNo} (${isEmri.Durum})` : "-"],
        ]}
      />
      <DugmeSirasi>
        {isEmri && (
          <CerceveliDugme birincil onClick={() => ilerle(seviyeler.isEmri(isEmri.IsEmriID, isEmri.BelgeNo, isEmri.ArizaKategorisi))}>
            <LuWrench size={14} />
            {t("yonetimPaneli.detay.kart.isEmrineIlerle", { no: isEmri.BelgeNo })}
          </CerceveliDugme>
        )}
        <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit))}>
          <LuTruck size={14} />
          {t("yonetimPaneli.detay.kart.ekipmanKartiKod", { kod: kayit.EkipmanKodu })}
        </CerceveliDugme>
      </DugmeSirasi>
    </div>
  );
}
BakimPlani.propTypes = kartPropTipleri;

function SayacKaydi({ kayit }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <KayitBasligi ikon={LuGauge} ustEtiket={k("sayacHareketi")} baslik={kayit.BelgeNo} />
      <AlanIzgarasi
        alanlar={[
          [k("tarih"), b.tarih(kayit.Tarih)],
          [k("ekipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("oncekiSayac"), b.sayi(kayit.Onceki)],
          [k("yeniSayac"), b.sayi(kayit.Yeni)],
          [k("netCalisma"), b.calisma(kayit.Calisma, kayit.SayacTipi)],
          [k("operator"), kayit.Operator],
        ]}
      />
    </div>
  );
}
SayacKaydi.propTypes = kartPropTipleri;

function PersonelKarti({ kayit }) {
  const { t } = useDetayBicim();
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <KayitBasligi ikon={LuUser} ustEtiket={`${k("personelKarti")} · ${kayit.Sicil}`} baslik={kayit.AdSoyad} />
      <AlanIzgarasi
        alanlar={[
          [k("gorevUnvan"), kayit.Gorev],
          [k("ekipAtolye"), kayit.Ekip],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("aktiflik"), k(kayit.Aktif ? "aktifKadro" : "pasif")],
          [k("devamDurumu"), kayit.DevamDurumu],
          [k("iletisim"), kayit.Telefon],
        ]}
      />
    </div>
  );
}
PersonelKarti.propTypes = kartPropTipleri;

function MalzemeKarti({ kayit }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <KayitBasligi ikon={LuPackageX} ikonSinifi={KRITIK_IKON} ustEtiket={`${k("malzemeStokKarti")} · ${kayit.MalzemeKodu}`} baslik={kayit.MalzemeAdi} />
      <AlanIzgarasi
        alanlar={[
          [k("kategori"), kayit.Kategori],
          [k("depo"), kayit.DepoAdi ?? "-"],
          [k("mevcutStok"), `${b.sayi(kayit.MevcutStok)} ${kayit.Birim}`],
          [k("kritikSeviye"), `${b.sayi(kayit.KritikSeviye)} ${kayit.Birim}`],
          [k("birimMaliyet"), b.tutarOndalik(kayit.BirimMaliyet)],
          [k("sonHareketTarihi"), b.tarih(kayit.SonHareketTarihi)],
        ]}
      />
    </div>
  );
}
MalzemeKarti.propTypes = kartPropTipleri;

function LastikIslemi({ kayit, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 border-b border-(--yp-cizgi) pb-3">
        <LuCircleDot size={20} style={{ color: LASTIK_RENGI }} />
        <div>
          <p className="text-xs text-(--yp-soluk)">{`${k("lastikIslemi")}${kayit.Temsili ? ` · ${k("temsiliVeri")}` : ""}`}</p>
          <h3 className="text-base font-bold">{kayit.BelgeNo}</h3>
        </div>
      </div>
      <AlanIzgarasi
        alanlar={[
          [k("tarih"), b.tarih(kayit.Tarih)],
          [k("ekipman"), ekipmanEtiketi(kayit)],
          [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
          [k("islemTuru"), kayit.IslemTuru],
          [k("lastikKodu"), kayit.LastikKodu],
          [k("lastikEbati"), kayit.LastikEbati],
          [k("adet"), b.sayi(kayit.Adet)],
          [k("birimLastikGideri"), b.tutar(kayit.BirimGider)],
          [k("servisGideri"), b.tutar(kayit.ServisGideri)],
          [k("toplamLastikGideri"), b.tutar(kayit.Tutar)],
          [k("tekillestirmeAnahtari"), kayit.TekillestirmeAnahtari],
        ]}
      />
      <p className="text-xs text-(--yp-soluk)">{k("lastikNotu1")}</p>
      <p className="text-xs text-(--yp-soluk)">{k("lastikNotu2")}</p>
      <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit, true))}>
        <LuTruck size={14} />
        {t("yonetimPaneli.detay.kart.ekipmanKartiKod", { kod: kayit.EkipmanKodu })}
      </CerceveliDugme>
    </div>
  );
}
LastikIslemi.propTypes = kartPropTipleri;

function DigerGiderKarti({ kayit, ilerle, belge }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  const alanlar = [
    [k("islemTarihi"), b.tarih(kayit.Tarih)],
    [k("maliyetTarihi"), b.tarih(kayit.MaliyetTarihi)],
    [k("giderTuru"), kayit.GiderTuruAdi],
    [k("ekipman"), ekipmanEtiketi(kayit)],
    [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
    [k("tutarKdvHaric"), b.tutar(kayit.Tutar)],
    [k("paraBirimi"), b.paraBirimi || b.veriYok],
    [k("belgeTipi"), kayit.BelgeTipi],
    [k("belgeNumarasi"), kayit.BelgeNo],
    [k("kapsamBaslangici"), kayit.KapsamBaslangic ? b.tarih(kayit.KapsamBaslangic) : k("uygulanmaz")],
    [k("kapsamBitisi"), kayit.KapsamBitis ? b.tarih(kayit.KapsamBitis) : k("uygulanmaz")],
    [k("ilgiliKaynakKayit"), kayit.KayitID],
  ];
  return (
    <div className="space-y-4 text-xs">
      <div className="flex items-center gap-3 border-b border-(--yp-cizgi) pb-3">
        <LuReceipt size={20} style={{ color: DIGER_RENGI }} />
        <div>
          <p className="text-(--yp-soluk)">{`${belge ? t("yonetimPaneli.detay.kart.kaynakBelgeTipi", { tip: kayit.BelgeTipi }) : k("giderHareketi")}${kayit.Temsili ? ` · ${k("temsiliVeri")}` : ""}`}</p>
          <h3 className="text-base font-bold">{kayit.BelgeNo}</h3>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {alanlar.map(([etiket, deger]) => (
          <div key={etiket} className="border-b border-(--yp-cizgi) pb-2">
            <dt className="text-(--yp-soluk)">{etiket}</dt>
            <dd className="mt-1 font-semibold break-words">{deger}</dd>
          </div>
        ))}
      </dl>
      <p>{kayit.Aciklama}</p>
      <p className="text-(--yp-soluk)">{t("yonetimPaneli.detay.kart.digerGiderNotu", { tarih: b.tarih(kayit.MaliyetTarihi) })}</p>
      <DugmeSirasi>
        {!belge && (
          <CerceveliDugme
            onClick={() => ilerle(seviye("kayit", baslik("kaynakBelge", { no: kayit.BelgeNo }), { KaynakTuru: "digerGider", KaynakID: kayit.KayitID, EkipmanID: kayit.EkipmanID }))}
          >
            <LuReceipt size={14} />
            {k("kaynakBelge")}
          </CerceveliDugme>
        )}
        <CerceveliDugme
          onClick={() =>
            ilerle(
              seviye("digerGiderTurleri", baslik("giderAltTuru", { tur: kayit.GiderTuruAdi }), { Kategori: "diger", GiderTuruID: kayit.GiderTuruID, LokasyonID: kayit.LokasyonID })
            )
          }
        >
          {kayit.GiderTuruAdi}
        </CerceveliDugme>
        <CerceveliDugme onClick={() => ilerle(seviyeler.ekipmanKarti(kayit, true))}>
          <LuTruck size={14} />
          {k("ekipmanKarti")}
        </CerceveliDugme>
        <CerceveliDugme onClick={() => ilerle(seviyeler.lokasyonMaliyeti(kayit.LokasyonID, kayit.LokasyonAdi))}>
          <LuMapPin size={14} />
          {k("lokasyonGiderleri")}
        </CerceveliDugme>
      </DugmeSirasi>
      {belge && <p className="text-(--yp-soluk)">{k("temsiliBelgeNotu")}</p>}
    </div>
  );
}
DigerGiderKarti.propTypes = { ...kartPropTipleri, belge: PropTypes.bool };

function DurusKarti({ kayit, ilerle, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const k = (anahtar) => t(`yonetimPaneli.detay.kart.${anahtar}`);
  const tarihSaat = (deger) => (deger ? b.tarihSaat(deger) : t("yonetimPaneli.detay.durus.acikDurus"));
  const alanlar = [
    [k("makineTanimi"), ekipmanEtiketi(kayit)],
    [k("lokasyon"), kayit.LokasyonAdi ?? "-"],
    [k("durusNedeni"), kayit.Neden ?? t("yonetimPaneli.nedeniBelirtilmemis")],
    [k("baslamaZamani"), tarihSaat(kayit.Baslangic)],
    [k("bitisZamani"), tarihSaat(kayit.Bitis)],
    [k("kayitliSureDk"), kayit.SureDakika === null ? b.veriYok : b.sayi(kayit.SureDakika)],
    [k("donemIciSure"), b.saatOndalik(kayit.DonemIciSaat)],
    [k("saatlikMaliyet"), kayit.SaatlikMaliyet === null ? b.veriYok : b.tutarOndalik(kayit.SaatlikMaliyet)],
    [k("kayitliToplamMaliyet"), kayit.KayitliMaliyet === null ? b.veriYok : b.tutarOndalik(kayit.KayitliMaliyet)],
    [k("donemIciKayitliMaliyet"), kayit.DonemIciKayitli === null ? b.veriYok : b.tutarOndalik(kayit.DonemIciKayitli)],
    [k("tahminiMaliyet"), kayit.TahminiMaliyet === null ? "—" : b.tutarOndalik(kayit.TahminiMaliyet)],
    [k("planliDurus"), t(kayit.Planli ? "yonetimPaneli.detay.evet" : "yonetimPaneli.detay.hayir")],
    [k("aciklama"), kayit.Aciklama],
  ];
  return (
    <div className="space-y-4 overflow-auto text-xs">
      <h3 className="text-base font-bold">{t("yonetimPaneli.detay.kart.durusBasligi", { no: kayit.BelgeNo })}</h3>
      <AktarimDugmeleri aktarim={aktarim} dosyaKodu={kayit.BelgeNo} satirlar={alanlar} />
      <dl className="grid grid-cols-2 gap-4 border-y border-(--yp-cizgi) py-4 sm:grid-cols-3">
        {alanlar.map(([etiket, deger]) => (
          <div key={etiket}>
            <dt className="mb-1 text-(--yp-soluk)">{etiket}</dt>
            <dd className="font-semibold">{deger}</dd>
          </div>
        ))}
      </dl>
      <p>{k("durusNotu1")}</p>
      <p>{k("durusNotu2")}</p>
      {!kayit.Bitis && <p>{t("yonetimPaneli.detay.kart.acikDurusHesabi", { an: b.tarihSaat(kayit.HesapAni) })}</p>}
      <DugmeSirasi>
        {kayit.IsEmriID && (
          <CerceveliDugme onClick={() => ilerle(seviye("kayit", kayit.IsEmriNo, { KaynakTuru: "isEmri", KaynakID: kayit.IsEmriID }))}>
            {t("yonetimPaneli.detay.kart.iliskiliIsEmriDugmesi", { no: kayit.IsEmriNo })}
          </CerceveliDugme>
        )}
        <CerceveliDugme onClick={() => ilerle(seviye("kayit", kayit.EkipmanKodu, { KaynakTuru: "ekipman", KaynakID: kayit.EkipmanID }))}>
          {t("yonetimPaneli.detay.kart.ekipmanKartiDugmesi", { kod: kayit.EkipmanKodu })}
        </CerceveliDugme>
      </DugmeSirasi>
      <p className="text-(--yp-soluk)">{k("durusNotu3")}</p>
    </div>
  );
}
DurusKarti.propTypes = { ...kartPropTipleri, aktarim: PropTypes.func.isRequired };

const KARTLAR = {
  ekipman: EkipmanKarti,
  yakit: YakitFisi,
  isEmri: IsEmriKarti,
  malzemeCikisi: MalzemeCikisi,
  bakimPlani: BakimPlani,
  sayac: SayacKaydi,
  personel: PersonelKarti,
  malzeme: MalzemeKarti,
  lastik: LastikIslemi,
  digerGider: DigerGiderKarti,
  durus: DurusKarti,
};

/** Kaynak kayit karti; diger gider hareketi ayni kartin hareket gorunumudur. */
export function KayitKarti({ seviye: aktif, veri, ilerle, aktarim }) {
  const { t } = useDetayBicim();
  const hareket = aktif.Tur === "digerGiderHareketi";
  const tur = hareket ? "digerGider" : aktif.istek.KaynakTuru;
  const Kart = KARTLAR[tur];
  if (!veri.Kayit || !Kart) return <p className="text-xs text-(--yp-soluk)">{t("yonetimPaneli.detay.kart.bulunamadi")}</p>;
  return (
    <div className="overflow-auto pr-1">
      <Kart kayit={veri.Kayit} ilerle={ilerle} aktarim={aktarim} belge={tur === "digerGider" && !hareket} />
    </div>
  );
}

KayitKarti.propTypes = icerikPropTipleri;
