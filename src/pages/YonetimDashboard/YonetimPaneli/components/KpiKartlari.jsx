import React, { useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuAlertCircle, LuChevronRight, LuClock, LuFuel, LuGauge, LuInfo, LuTruck, LuUsers, LuWallet } from "react-icons/lu";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { isaretliSayi, sayi, tutar, yuzde } from "../formatlayicilar";
import DegisimRozeti from "./DegisimRozeti";
import PanelBilgisi from "./PanelBilgisi";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";

function KpiKarti({ ikon: Ikon, baslik, onBilgi, children, alt }) {
  const { t } = useTranslation();

  return (
    <article className="yp-kart flex flex-col px-4 py-2.5">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-(--yp-soluk)">
          {Ikon && <Ikon size={14} className="text-(--yp-marka)" />}
          {baslik}
        </span>
        <button
          type="button"
          onClick={onBilgi}
          className="cursor-pointer rounded-sm p-0.5 text-(--yp-soluk)/70 hover:text-(--yp-marka)"
          aria-label={t("yonetimPaneli.kpi.bilgiAria", { kart: baslik })}
        >
          <LuInfo size={14} />
        </button>
      </div>
      {children}
      <div className="mt-auto flex min-h-[34px] items-center border-t border-(--yp-cizgi)/60 pt-1.5">{alt}</div>
    </article>
  );
}

KpiKarti.propTypes = {
  ikon: PropTypes.elementType,
  baslik: PropTypes.string.isRequired,
  onBilgi: PropTypes.func.isRequired,
  children: PropTypes.node,
  alt: PropTypes.node,
};

const DEGER_SINIFI = "yp-display text-xl 2xl:text-2xl font-extrabold tracking-tight text-(--yp-on) tabular-nums whitespace-nowrap";
const ODAK_SINIFI = "focus-visible:ring-2 focus-visible:ring-(--yp-marka) focus-visible:outline-none";

/** Kartin ana degeri; tiklaninca ilgili detay acilir. `sag` verilmezse ok ikonu gosterilir. */
function DegerDugmesi({ deger, onClick, sag, children }) {
  return (
    <button type="button" onClick={onClick} className={`group mt-1.5 mb-2 cursor-pointer rounded-sm text-left ${ODAK_SINIFI}`}>
      <div className="flex items-baseline justify-between gap-1">
        <span className={`${DEGER_SINIFI} transition-colors group-hover:text-(--yp-marka)`}>{deger}</span>
        {sag ?? <LuChevronRight size={16} className="shrink-0 text-(--yp-soluk)/50 transition-all group-hover:translate-x-0.5 group-hover:text-(--yp-marka)" />}
      </div>
      {children}
    </button>
  );
}

DegerDugmesi.propTypes = {
  deger: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
  sag: PropTypes.node,
  children: PropTypes.node,
};

function AktifKutu({ ikon: Ikon, baslik: kutuBasligi, deger, altMetin, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group min-w-0 cursor-pointer rounded-md border border-(--yp-cizgi)/80 bg-(--yp-yuzey) px-2 py-1.5 text-left transition-colors hover:border-(--yp-marka)/50 hover:bg-(--yp-marka-soft)/45 ${ODAK_SINIFI}`}
    >
      <div className="flex items-center gap-1 text-[11px] text-(--yp-soluk)">
        <Ikon size={12} className="shrink-0 text-(--yp-marka)" />
        <span className="truncate">{kutuBasligi}</span>
      </div>
      <div className="yp-display mt-0.5 text-lg font-extrabold text-(--yp-on) tabular-nums group-hover:text-(--yp-marka) 2xl:text-xl">{deger}</div>
      <div className="truncate text-[10px] text-(--yp-soluk)">{altMetin}</div>
    </button>
  );
}

AktifKutu.propTypes = {
  ikon: PropTypes.elementType.isRequired,
  baslik: PropTypes.string.isRequired,
  deger: PropTypes.string.isRequired,
  altMetin: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

/** Ust siradaki bes ozet kart: operasyonel gider, yakit, calisma suresi, aktif ekipman/personel ve kullanim orani. */
export default function KpiKartlari({ kpi }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const [bilgi, setBilgi] = useState(null);
  const { detayAc } = useDetay();
  const ac =
    (tur, anahtar, istek = {}) =>
    () =>
      detayAc(seviye(tur, baslik(anahtar), istek, baslik(`${anahtar}Alt`)));
  const { OperasyonelGider, YakitTuketimi, CalismaSuresi, AktifEkipman, AktifPersonel, KullanimOrani } = kpi;
  const bilgiAc = (kod, baslik) => () => setBilgi({ kod, baslik });

  return (
    <section aria-label={t("yonetimPaneli.kpi.bolumAria")} className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
      <KpiKarti
        ikon={LuWallet}
        baslik={t("yonetimPaneli.kpi.operasyonelGider")}
        onBilgi={bilgiAc("kpiOperasyonelGider", t("yonetimPaneli.kpi.operasyonelGider"))}
        alt={<DegisimRozeti degisimYuzde={OperasyonelGider.DegisimYuzde} artisKotu />}
      >
        <DegerDugmesi deger={tutar(OperasyonelGider.Toplam, dil, paraBirimi)} onClick={ac("maliyetKategorileri", "kpiOperasyonelGider")}>
          <p className="mt-0.5 min-h-4 text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.kpi.operasyonelGiderAciklama")}</p>
        </DegerDugmesi>
      </KpiKarti>

      <KpiKarti
        ikon={LuFuel}
        baslik={t("yonetimPaneli.kpi.yakitTuketimi")}
        onBilgi={bilgiAc("kpiYakit", t("yonetimPaneli.kpi.yakitTuketimi"))}
        alt={<DegisimRozeti degisimYuzde={YakitTuketimi.DegisimYuzde} artisKotu />}
      >
        <DegerDugmesi deger={t("yonetimPaneli.litreDegeri", { deger: sayi(YakitTuketimi.Litre, dil) })} onClick={ac("yakitHareketleri", "kpiYakit")}>
          <p className="mt-0.5 min-h-4 text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.kpi.yakitTuketimiAciklama", { adet: sayi(YakitTuketimi.IkmalSayisi, dil) })}</p>
        </DegerDugmesi>
      </KpiKarti>

      <KpiKarti
        ikon={LuClock}
        baslik={t("yonetimPaneli.kpi.calismaSuresi")}
        onBilgi={bilgiAc("kpiCalismaSuresi", t("yonetimPaneli.kpi.calismaSuresi"))}
        alt={<DegisimRozeti degisimYuzde={CalismaSuresi.DegisimYuzde} />}
      >
        <DegerDugmesi deger={t("yonetimPaneli.saatDegeri", { deger: sayi(CalismaSuresi.Saat, dil) })} onClick={ac("sayacHareketleri", "kpiCalisma")}>
          <p className="mt-0.5 flex min-h-4 items-center gap-1 text-[11px] text-(--yp-soluk)">
            <span>{t("yonetimPaneli.kpi.calismaSuresiAciklama", { adet: sayi(CalismaSuresi.SaatSayacliEkipman, dil) })}</span>
            {CalismaSuresi.KmBazliHaric > 0 && (
              <span
                className="inline-flex items-center gap-0.5 text-(--yp-uyari-on)"
                title={t("yonetimPaneli.kpi.calismaSuresiHaricIpucu", { km: CalismaSuresi.KmBazliHaric, sayacsiz: CalismaSuresi.SayacsizHaric })}
              >
                <LuAlertCircle size={12} className="shrink-0" />
              </span>
            )}
          </p>
        </DegerDugmesi>
      </KpiKarti>

      <KpiKarti
        baslik={t("yonetimPaneli.kpi.aktifEkipmanPersonel")}
        onBilgi={bilgiAc("kpiAktif", t("yonetimPaneli.kpi.aktifEkipmanPersonel"))}
        alt={<span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.kpi.aktifEkipmanPersonelAciklama")}</span>}
      >
        <div className="mt-1.5 mb-2 grid grid-cols-2 gap-2">
          <AktifKutu
            ikon={LuTruck}
            baslik={t("yonetimPaneli.kpi.ekipman")}
            deger={sayi(AktifEkipman.Aktif, dil)}
            altMetin={t("yonetimPaneli.kpi.calisiyor", { adet: sayi(AktifEkipman.Calisan, dil) })}
            onClick={ac("ekipmanListesi", "aktifEkipman", { SadeceAktif: true })}
          />
          <AktifKutu
            ikon={LuUsers}
            baslik={t("yonetimPaneli.kpi.personel")}
            deger={sayi(AktifPersonel.Aktif, dil)}
            altMetin={t("yonetimPaneli.kpi.gorevde", { adet: sayi(AktifPersonel.Gorevde, dil) })}
            onClick={ac("personelListesi", "aktifPersonel")}
          />
        </div>
      </KpiKarti>

      <KpiKarti
        ikon={LuGauge}
        baslik={t("yonetimPaneli.kpi.kullanimOrani")}
        onBilgi={bilgiAc("kpiKullanim", t("yonetimPaneli.kpi.kullanimOrani"))}
        alt={
          <button
            type="button"
            onClick={ac("atilEkipmanlar", "atilEkipmanlar")}
            className="group -mx-1.5 flex w-full cursor-pointer items-center justify-between rounded-sm px-1.5 py-1 text-xs transition-colors hover:bg-(--yp-uyari-soft)"
          >
            <span className="text-(--yp-soluk) group-hover:text-(--yp-uyari-on)">{t("yonetimPaneli.bostaAtil")}</span>
            <span className="inline-flex items-center gap-1 font-semibold text-(--yp-uyari-on) tabular-nums">
              {t("yonetimPaneli.ekipmanDegeri", { deger: sayi(KullanimOrani.AtilEkipman, dil) })}
              <LuChevronRight size={14} />
            </span>
          </button>
        }
      >
        <DegerDugmesi
          deger={yuzde(KullanimOrani.Oran, dil)}
          onClick={ac("kullanimAnalizi", "kullanimAnalizi")}
          sag={
            <span
              className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                KullanimOrani.DegisimPuan >= 0 ? "bg-(--yp-basari-soft) text-(--yp-basari)" : "bg-(--yp-kritik-soft) text-(--yp-kritik)"
              }`}
            >
              {t("yonetimPaneli.puanDegeri", { deger: isaretliSayi(KullanimOrani.DegisimPuan, dil) })}
            </span>
          }
        >
          <p className="mt-0.5 min-h-4 text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.kpi.kullanimOraniAciklama", { adet: sayi(KullanimOrani.IzlenebilirEkipman, dil) })}</p>
        </DegerDugmesi>
      </KpiKarti>

      {bilgi && <PanelBilgisi acik baslik={bilgi.baslik} bilgiKodu={bilgi.kod} onKapat={() => setBilgi(null)} />}
    </section>
  );
}

KpiKartlari.propTypes = {
  kpi: PropTypes.shape({
    OperasyonelGider: PropTypes.object.isRequired,
    YakitTuketimi: PropTypes.object.isRequired,
    CalismaSuresi: PropTypes.object.isRequired,
    AktifEkipman: PropTypes.object.isRequired,
    AktifPersonel: PropTypes.object.isRequired,
    KullanimOrani: PropTypes.object.isRequired,
  }).isRequired,
};
