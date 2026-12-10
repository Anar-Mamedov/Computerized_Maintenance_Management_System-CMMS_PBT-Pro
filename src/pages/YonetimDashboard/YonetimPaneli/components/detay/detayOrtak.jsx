import React, { useMemo } from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import useParaBirimi from "../../../../../hooks/useParaBirimi";
import { paraBirimiEkle } from "../../../../../utils/paraBirimi";
import { sabitOndalik, sayi, tutar, yuzde } from "../../formatlayicilar";

/*
 * Detay penceresi seviyelerinin ortak parcalari. Bir seviye { Tur, baslik, altBaslik, istek } nesnesidir: Tur ve istek
 * detay servisine gider; baslik ve altBaslik ya veri metnidir (ekipman kodu, belge no) ya da { k, d } ceviri tanimidir.
 * Ceviri ekranda yapilir; boylece dil degisince acik penceredeki basliklar da degisir.
 */

/** Detay basligi ceviri tanimi. `d` icindeki degerler de { k, d } olabilir (ornegin kategori adi). */
export const baslik = (anahtar, degerler) => ({ k: `yonetimPaneli.detay.baslik.${anahtar}`, d: degerler });

/** Kategori adinin ceviri tanimi (baslik degerlerinde kullanilir). */
export const kategoriAdi = (kod) => ({ k: `yonetimPaneli.kategori.${kod}` });

/** Baslik tanimini metne cevirir; veri metinleri oldugu gibi doner. */
export const metin = (t, deger) => {
  if (!deger) return "";
  if (typeof deger === "string") return deger;
  const degerler = Object.fromEntries(Object.entries(deger.d ?? {}).map(([anahtar, item]) => [anahtar, item && typeof item === "object" ? metin(t, item) : item]));
  return t(deger.k, degerler);
};

/** Yeni seviye tanimi. */
export const seviye = (Tur, baslikDegeri, istek = {}, altBaslik = null) => ({ Tur, baslik: baslikDegeri, altBaslik, istek });

/** Seviye isteginden yalnizca verilen alanlari (tanimli olanlari) alir; alt seviyeye kapsam tasimak icin. */
export const kapsamAl = (istek, alanlar) => Object.fromEntries(alanlar.filter((alan) => istek[alan] !== undefined && istek[alan] !== null).map((alan) => [alan, istek[alan]]));

/** Ekipman kodu ve adi: "KMY-002 · CAT 745 Kaya Kamyonu". */
export const ekipmanEtiketi = (satir) => (satir.EkipmanAdi ? `${satir.EkipmanKodu} · ${satir.EkipmanAdi}` : String(satir.EkipmanKodu));

/** Sik kullanilan seviyeler. */
export const seviyeler = {
  ekipmanKarti: (satir, kisaBaslik = false) =>
    kisaBaslik
      ? seviye("kayit", baslik("ekipmanKartiKod", { kod: satir.EkipmanKodu }), { KaynakTuru: "ekipman", KaynakID: satir.EkipmanID })
      : seviye("kayit", `${satir.EkipmanKodu} — ${satir.EkipmanAdi}`, { KaynakTuru: "ekipman", KaynakID: satir.EkipmanID }, baslik("ekipmanKarti")),
  isEmri: (id, belgeNo, altBaslik = null) => seviye("kayit", baslik("isEmri", { no: belgeNo }), { KaynakTuru: "isEmri", KaynakID: id }, altBaslik),
  lokasyonMaliyeti: (lokasyonId, lokasyonAdi) => seviye("maliyetKategorileri", baslik("lokasyonMaliyet", { lokasyon: lokasyonAdi }), { LokasyonID: lokasyonId }),
};

/** Detay ekranlarinin sayi, tutar, sure ve tarih bicimleri (dil ve para birimi ayarina gore). */
export const useDetayBicim = () => {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();

  return useMemo(() => {
    const veriYok = t("yonetimPaneli.detay.veriYok");
    const bos = (deger) => deger === null || deger === undefined || !Number.isFinite(Number(deger));
    return {
      t,
      dil,
      paraBirimi,
      veriYok,
      sayi: (deger) => sayi(deger, dil),
      tutar: (deger) => tutar(deger, dil, paraBirimi),
      tutarOndalik: (deger) => paraBirimiEkle(sabitOndalik(deger, dil, 2), paraBirimi),
      ondalik: (deger) => sabitOndalik(deger, dil, 1),
      yuzde: (deger) => (bos(deger) ? veriYok : yuzde(deger, dil)),
      litre: (deger) => t("yonetimPaneli.litreDegeri", { deger: sayi(deger, dil) }),
      saat: (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil) }),
      km: (deger) => t("yonetimPaneli.kmDegeri", { deger: sayi(deger, dil) }),
      /** Sayac birimine gore calisma: "949 saat" / "12.400 km". */
      calisma: (deger, birim) => t(birim === "km" ? "yonetimPaneli.kmDegeri" : "yonetimPaneli.saatDegeri", { deger: sayi(deger, dil) }),
      /** En fazla iki ondalikli saat; deger yoksa "Veri yok". */
      saatOndalik: (deger) => (bos(deger) ? veriYok : t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil, 2) })),
      gun: (deger) => t("yonetimPaneli.gunDegeri", { deger: sayi(deger, dil) }),
      gunOndalik: (deger) => t("yonetimPaneli.gunDegeri", { deger: sabitOndalik(deger, dil, 1) }),
      tarih: (deger) => (deger ? dayjs(deger).format("L") : veriYok),
      tarihSaat: (deger) => dayjs(deger).format("L LT"),
    };
  }, [t, dil, paraBirimi]);
};

/** Kayit kartlarindaki etiket / deger kutusu. */
export function AlanKutusu({ etiket, deger }) {
  return (
    <div className="rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3 py-2">
      <div className="text-[10px] font-semibold tracking-wider text-(--yp-soluk) uppercase">{etiket}</div>
      <div className="mt-0.5 text-xs font-semibold break-words text-(--yp-on) tabular-nums">{deger}</div>
    </div>
  );
}

AlanKutusu.propTypes = {
  etiket: PropTypes.string.isRequired,
  deger: PropTypes.node,
};

/** Kayit kartlarindaki alan kutulari izgarasi; `alanlar` [etiket, deger] ciftleridir. */
export function AlanIzgarasi({ alanlar }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {alanlar.map(([etiket, deger]) => (
        <AlanKutusu key={etiket} etiket={etiket} deger={deger} />
      ))}
    </div>
  );
}

AlanIzgarasi.propTypes = {
  alanlar: PropTypes.arrayOf(PropTypes.array).isRequired,
};

const DUGME_TABANI =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap shadow-sm transition-colors [&_svg]:shrink-0";

/** Cerceveli kucuk dugme (kayit kartlarindaki gezinme dugmeleri). */
export function CerceveliDugme({ children, onClick, birincil = false, sinif = "" }) {
  const renk = birincil ? "border-0 bg-(--yp-marka) text-white hover:bg-(--yp-marka)/90" : "border border-(--yp-input) bg-white text-(--yp-on) hover:bg-(--yp-vurgu)";
  return (
    <button type="button" onClick={onClick} className={`${DUGME_TABANI} ${renk} ${sinif}`}>
      {children}
    </button>
  );
}

CerceveliDugme.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func.isRequired,
  birincil: PropTypes.bool,
  sinif: PropTypes.string,
};

/**
 * Tablo hucresindeki baglanti gorunumlu dugme. `onClick` verilirse satir tiklamasini tetiklemez; verilmezse tiklama
 * hucrenin kendi gezinmesine (kolonun `tikla`'si) birakilir.
 */
export function BaglantiDugmesi({ children, onClick, sinif = "", disabled = false, alti = false }) {
  const gorunum = alti ? "text-(--yp-marka) underline-offset-4 hover:underline" : "rounded-md text-(--yp-marka) hover:bg-(--yp-vurgu)";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={
        onClick
          ? (olay) => {
              olay.stopPropagation();
              onClick();
            }
          : undefined
      }
      className={`inline-flex h-auto cursor-pointer items-center p-0 text-left text-xs font-medium whitespace-normal transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${gorunum} ${sinif}`}
    >
      {children}
    </button>
  );
}

BaglantiDugmesi.propTypes = {
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  sinif: PropTypes.string,
  disabled: PropTypes.bool,
  alti: PropTypes.bool,
};

/** Kayit kartlarinin ust bandi: ikon, ust etiket, baslik ve sagda ozet ya da durum rozeti. */
export function KayitBasligi({ ikon: Ikon, ikonSinifi = "bg-(--yp-marka-soft) text-(--yp-marka)", ustEtiket, baslik: baslikMetni, sag = null }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--yp-cizgi) bg-(--yp-yuzey) p-4">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-md ${ikonSinifi}`}>
          <Ikon size={16} />
        </div>
        <div>
          <div className="font-mono text-xs text-(--yp-soluk)">{ustEtiket}</div>
          <h3 className="text-base font-bold text-(--yp-on)">{baslikMetni}</h3>
        </div>
      </div>
      {sag}
    </div>
  );
}

KayitBasligi.propTypes = {
  ikon: PropTypes.elementType.isRequired,
  ikonSinifi: PropTypes.string,
  ustEtiket: PropTypes.node.isRequired,
  baslik: PropTypes.node.isRequired,
  sag: PropTypes.node,
};

/** Tablonun ustundeki iki ozet kart (yakit hareketlerinde litre ve tutar). */
export function OzetKartlari({ kartlar }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {kartlar.map(([etiket, deger]) => (
        <div key={etiket} className="rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3.5 py-2.5">
          <div className="text-[11px] font-medium text-(--yp-soluk)">{etiket}</div>
          <div className="mt-0.5 text-lg font-bold text-(--yp-on) tabular-nums">{deger}</div>
        </div>
      ))}
    </div>
  );
}

OzetKartlari.propTypes = {
  kartlar: PropTypes.arrayOf(PropTypes.array).isRequired,
};
