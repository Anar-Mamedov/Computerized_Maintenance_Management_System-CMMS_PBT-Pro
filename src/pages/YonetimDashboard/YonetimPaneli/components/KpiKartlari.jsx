import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuClock, LuFuel, LuGauge, LuTruck, LuUsers, LuWallet } from "react-icons/lu";
import { useProgramParaBirimi } from "../../../../hooks/useParaBirimi";
import { isaretliSayi, sayi, tutar, yuzde } from "../formatlayicilar";
import DegisimRozeti from "./DegisimRozeti";
import KpiKarti, { AktifKutu, DegerDugmesi } from "./KpiKarti";
import { useDetay } from "./detay/DetayYoneticisi";

const ACIKLAMA_SINIFI = "mt-0.5 min-h-4 text-[11px] text-(--yp-soluk)";

const KART_TIPLERI = { baslik: PropTypes.string.isRequired, veri: PropTypes.object.isRequired };

// Onceki donemde yeterli veri yoksa backend KarsilastirmaYapilabilir: false doner; rozet "yeterli veri yok" yazar.
const degisim = (veri) => (veri.KarsilastirmaYapilabilir ? veri.DegisimYuzde : null);

function OperasyonelGider({ baslik, veri }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useProgramParaBirimi();
  const { detayAc } = useDetay();

  return (
    <KpiKarti ikon={LuWallet} baslik={baslik} bilgiKodu="kpiOperasyonelGider" alt={<DegisimRozeti degisimYuzde={degisim(veri)} artisKotu />}>
      <DegerDugmesi deger={tutar(veri.ToplamTutar, i18n.language, paraBirimi)} onClick={() => detayAc(veri.NextDrilldown)}>
        <p className={ACIKLAMA_SINIFI}>{t("yonetimPaneli.kpi.operasyonelGiderAciklama")}</p>
      </DegerDugmesi>
    </KpiKarti>
  );
}

OperasyonelGider.propTypes = KART_TIPLERI;

function YakitTuketimi({ baslik, veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();

  return (
    <KpiKarti ikon={LuFuel} baslik={baslik} bilgiKodu="kpiYakit" alt={<DegisimRozeti degisimYuzde={degisim(veri)} artisKotu />}>
      <DegerDugmesi deger={t("yonetimPaneli.litreDegeri", { deger: sayi(veri.ToplamLitre, dil) })} onClick={() => detayAc(veri.NextDrilldown)}>
        <p className={ACIKLAMA_SINIFI}>{t("yonetimPaneli.kpi.yakitTuketimiAciklama", { adet: sayi(veri.IkmalAdedi, dil) })}</p>
      </DegerDugmesi>
    </KpiKarti>
  );
}

YakitTuketimi.propTypes = KART_TIPLERI;

function CalismaSuresi({ baslik, veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();

  return (
    <KpiKarti ikon={LuClock} baslik={baslik} bilgiKodu="kpiCalismaSuresi" alt={<DegisimRozeti degisimYuzde={degisim(veri)} />}>
      <DegerDugmesi deger={t("yonetimPaneli.saatDegeri", { deger: sayi(veri.ToplamSaat, dil) })} onClick={() => detayAc(veri.NextDrilldown)}>
        <p className={ACIKLAMA_SINIFI}>{t("yonetimPaneli.kpi.calismaSuresiAciklama", { adet: sayi(veri.SaatSayacliMakineSayisi, dil) })}</p>
      </DegerDugmesi>
    </KpiKarti>
  );
}

CalismaSuresi.propTypes = KART_TIPLERI;

function AktifEkipmanPersonel({ baslik, veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();

  return (
    <KpiKarti baslik={baslik} bilgiKodu="kpiAktif" alt={<span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.kpi.aktifEkipmanPersonelAciklama")}</span>}>
      <div className="mt-1.5 mb-2 grid grid-cols-2 gap-2">
        <AktifKutu
          ikon={LuTruck}
          baslik={t("yonetimPaneli.kpi.ekipman")}
          deger={sayi(veri.ToplamAktifEkipman, dil)}
          altMetin={t("yonetimPaneli.kpi.calisiyor", { adet: sayi(veri.CalisanEkipman, dil) })}
          onClick={() => detayAc(veri.EkipmanDrilldown)}
        />
        <AktifKutu
          ikon={LuUsers}
          baslik={t("yonetimPaneli.kpi.personel")}
          deger={sayi(veri.ToplamAktifPersonel, dil)}
          altMetin={t("yonetimPaneli.kpi.gorevde", { adet: sayi(veri.GorevdePersonel, dil) })}
          onClick={() => detayAc(veri.PersonelDrilldown)}
        />
      </div>
    </KpiKarti>
  );
}

AktifEkipmanPersonel.propTypes = KART_TIPLERI;

function KullanimOrani({ baslik, veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { detayAc } = useDetay();

  const bostaAtil = (
    <button
      type="button"
      onClick={() => detayAc(veri.BostaAtilDrilldown)}
      className="group -mx-1.5 flex w-full cursor-pointer items-center justify-between rounded-sm px-1.5 py-1 text-xs transition-colors hover:bg-(--yp-uyari-soft)"
    >
      <span className="text-(--yp-soluk) group-hover:text-(--yp-uyari-on)">{t("yonetimPaneli.bostaAtil")}</span>
      <span className="inline-flex items-center gap-1 font-semibold text-(--yp-uyari-on) tabular-nums">
        {t("yonetimPaneli.ekipmanDegeri", { deger: sayi(veri.BostaAtilEkipman, dil) })}
        <LuChevronRight size={14} />
      </span>
    </button>
  );
  const puanFarki = veri.KarsilastirmaYapilabilir ? (
    <span
      className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
        veri.PuanFarki >= 0 ? "bg-(--yp-basari-soft) text-(--yp-basari)" : "bg-(--yp-kritik-soft) text-(--yp-kritik)"
      }`}
    >
      {t("yonetimPaneli.puanDegeri", { deger: isaretliSayi(veri.PuanFarki, dil) })}
    </span>
  ) : undefined;

  return (
    <KpiKarti ikon={LuGauge} baslik={baslik} bilgiKodu="kpiKullanim" alt={bostaAtil}>
      <DegerDugmesi deger={yuzde(veri.KullanimYuzde, dil)} onClick={() => detayAc(veri.NextDrilldown)} sag={puanFarki}>
        <p className={ACIKLAMA_SINIFI}>{t("yonetimPaneli.kpi.kullanimOraniAciklama", { adet: sayi(veri.IzlenebilirAktifEkipman, dil) })}</p>
      </DegerDugmesi>
    </KpiKarti>
  );
}

KullanimOrani.propTypes = KART_TIPLERI;

/** GetKpiCards yanitindaki alan -> o alani gosteren kart. */
const KPI_ICERIKLERI = {
  OperasyonelGider,
  YakitTuketimi,
  ToplamCalismaSuresi: CalismaSuresi,
  AktifEkipmanPersonel,
  EkipmanKullanimOrani: KullanimOrani,
};

/** Yanitin `alan` bolumunu gosteren ozet kart; her KPI karti izgarada ayri durur. */
export default function KpiKartlari({ alan, baslik, kpi }) {
  const Kart = KPI_ICERIKLERI[alan];
  return <Kart baslik={baslik} veri={kpi[alan]} />;
}

KpiKartlari.propTypes = {
  alan: PropTypes.oneOf(Object.keys(KPI_ICERIKLERI)).isRequired,
  baslik: PropTypes.string.isRequired,
  kpi: PropTypes.objectOf(PropTypes.object).isRequired,
};
