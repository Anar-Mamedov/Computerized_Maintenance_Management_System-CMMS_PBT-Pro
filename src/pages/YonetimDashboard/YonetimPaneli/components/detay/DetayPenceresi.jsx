import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { Button, Result, Spin } from "antd";
import { useTranslation } from "react-i18next";
import useDrawerGenisligi from "../../../../../hooks/useDrawerGenisligi";
import DrawerTutamaci from "../../../../../utils/components/DrawerTutamaci";
import { DrawerBoyutlandirmaBaglami } from "../../../../../utils/components/drawerBoyutlandirmaBaglami";
import { usePanelBaglami } from "../../panelBaglami";
import PanelBilgisi from "../PanelBilgisi";
import DetayBasligi from "./DetayBasligi";
import DetayTablosu from "./DetayTablosu";
import KayitKarti from "./KayitKarti";
import KayitModali from "./KayitModali";
import KullanimFiltreleri from "./KullanimFiltreleri";
import { OzetKartlari } from "./detayOrtak";
import useDetayAktarimi from "./useDetayAktarimi";
import useDetayBicim from "./useDetayBicim";
import useDetayVerisi from "./useDetayVerisi";

const KULLANIM_ANALIZI = "EKIPMAN_KULLANIM_ANALIZI";

/** Detay penceresinin varsayilan genisligi: ekranin sagdan yarisindan biraz fazlasi, dar ekranda en az 720 px. */
const VARSAYILAN_GENISLIK = "max(55.5vw, min(100vw, 720px))";

const gunu = (tarih) => String(tarih ?? "").slice(0, 10);

/** Lokasyon ve donem etiketleri: seviyenin kapsami panel filtresiyle ayniysa onun etiketi, degilse FilterParams'taki kapsam. */
const useKapsamMetinleri = (seviye, filtre, lokasyonlar) => {
  const { lokasyonEtiketi, donemEtiketi } = usePanelBaglami();
  const { LokasyonIds, BaslangicTarihi, BitisTarihi } = { ...seviye.eylem.FilterParams, ...seviye.filtreler };
  const lokasyonAdlari = lokasyonlar.filter((item) => LokasyonIds?.includes(item.LokasyonID)).map((item) => item.LokasyonAdi);
  const ayniDonem = !BaslangicTarihi || (gunu(BaslangicTarihi) === filtre.baslangicTarihi && gunu(BitisTarihi) === filtre.bitisTarihi);
  return {
    lokasyonMetni: lokasyonAdlari.length ? lokasyonAdlari.join(", ") : lokasyonEtiketi,
    donemMetni: ayniDonem ? donemEtiketi : `${dayjs(BaslangicTarihi).format("L")} - ${dayjs(BitisTarihi).format("L")}`,
  };
};

/**
 * Sagdan acilan tek detay penceresi. Ustteki seviyenin NextDrilldown nesnesi GetDrilldown'a gonderilir; yanit ViewType'a
 * gore dinamik tablo ya da kayit karti olarak cizilir. Mavi kodlar programdaki gercek kayit ekranini bu pencerenin uzerinde acar.
 * Kullanicinin ayarladigi genislik panelden acilan ilk seviyenin turuyle saklanir; icerideki gezinmede pencere boyut degistirmez.
 */
export default function DetayPenceresi({ yigin, filtre, lokasyonlar, onIlerle, onGeri, onSeviyeyeDon, onKapat, onSeviyeyiGuncelle }) {
  const { t, i18n } = useTranslation();
  const { ozetMetni } = useDetayBicim();
  const { genislik, tamEkran, ayariDegistir } = useDrawerGenisligi(`yonetimPaneli.${yigin[0].eylem.DrilldownType}`);
  const [bilgi, setBilgi] = useState(null);
  const [acikKayit, setAcikKayit] = useState(null);
  const ust = yigin[yigin.length - 1];
  const { eylem } = ust;
  const { veri, yukleniyor, hata, tekrarDene, yenile } = useDetayVerisi(ust);
  const { lokasyonMetni, donemMetni } = useKapsamMetinleri(ust, filtre, lokasyonlar);
  const baslik = eylem.Title || veri?.Title || "";
  const altBaslik = eylem.Subtitle || veri?.Subtitle || "";
  const aktarim = useDetayAktarimi({ seviye: ust, veri, baslik, altBaslik, lokasyonMetni, donemMetni });

  // Tam ekran kartin uzerinde de acilabilir: odak pencereye alinir ki Esc alttaki karti degil bu pencereyi kapatsin; kapaninca geri verilir.
  const pencere = useRef(null);
  useEffect(() => {
    const oncekiOdak = document.activeElement;
    pencere.current?.focus();
    return () => oncekiOdak?.focus({ preventScroll: true });
  }, []);

  // Uzerinde bilgi penceresi ya da kayit ekrani acikken Esc onlari kapatir, detay penceresini kapatmaz.
  const ustteAcik = Boolean(bilgi || acikKayit);
  useEffect(() => {
    const tusaBasildi = (olay) => olay.key === "Escape" && !ustteAcik && onKapat();
    window.addEventListener("keydown", tusaBasildi);
    return () => window.removeEventListener("keydown", tusaBasildi);
  }, [onKapat, ustteAcik]);

  const arayuzDegisti = (arayuz) => onSeviyeyiGuncelle(ust.id, { arayuz });
  const filtreDegisti = (filtreler) => onSeviyeyiGuncelle(ust.id, { filtreler, arayuz: { sayfa: 1 } });
  const kaydiKapat = useCallback(() => setAcikKayit(null), []);

  const tablo = () => {
    const icerik = <DetayTablosu veri={veri} arayuz={ust.arayuz} onArayuzDegisti={arayuzDegisti} onIlerle={onIlerle} onKayitAc={setAcikKayit} aktarim={aktarim} />;
    if (eylem.DrilldownType === KULLANIM_ANALIZI) {
      return (
        <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto sm:overflow-hidden">
          <KullanimFiltreleri veri={veri} seviye={ust} lokasyonlar={lokasyonlar} onFiltreDegisti={filtreDegisti} onArayuzDegisti={arayuzDegisti} onBilgiAc={setBilgi} />
          <div className="min-h-96 shrink-0 sm:min-h-0 sm:flex-1">{icerik}</div>
        </div>
      );
    }
    return (
      <div className="flex h-full min-h-0 flex-col gap-3">
        {veri.InfoBanner && <p className="text-xs text-(--yp-soluk)">{veri.InfoBanner}</p>}
        {veri.SummaryCards?.length > 0 && <OzetKartlari kartlar={veri.SummaryCards.map((kart) => [kart.Label, ozetMetni(kart)])} />}
        <div className="min-h-0 flex-1">{icerik}</div>
      </div>
    );
  };

  const govde = () => {
    if (hata) {
      return (
        <Result
          status="error"
          title={t("yonetimPaneli.veriAlinamadi")}
          extra={
            <Button type="primary" onClick={tekrarDene}>
              {t("tekrarDene")}
            </Button>
          }
        />
      );
    }
    if (!veri) return <Spin spinning className="flex h-44 items-center justify-center" />;
    return (
      <Spin key={ust.id} spinning={yukleniyor} wrapperClassName="yp-detay-spin flex min-h-0 flex-1 flex-col">
        {veri.ViewType === "detail_card" ? <KayitKarti veri={veri} tur={eylem.DrilldownType} baslik={baslik} onIlerle={onIlerle} aktarim={aktarim} /> : tablo()}
      </Spin>
    );
  };

  return (
    <>
      {createPortal(
        <div
          ref={pencere}
          tabIndex={-1}
          className="yp-tokenlar fixed inset-0 z-[1000] flex justify-end outline-none"
          role="dialog"
          aria-modal="true"
          aria-label={baslik}
          lang={i18n.language}
        >
          <button type="button" className="flex-1 cursor-default bg-(--yp-lacivert)/45 transition-opacity" onClick={onKapat} aria-label={t("yonetimPaneli.detay.paneliKapat")} />
          <div
            className="relative flex h-full max-w-full flex-col border-l border-(--yp-cizgi) bg-white shadow-2xl transition-[width] duration-200"
            style={{ width: tamEkran ? "100%" : (genislik ?? VARSAYILAN_GENISLIK) }}
          >
            <DrawerTutamaci onDegisti={(yeniGenislik) => ayariDegistir({ genislik: yeniGenislik, tamEkran: false })} />
            <DetayBasligi
              basliklar={yigin.map((seviye) => ({ id: seviye.id, baslik: seviye === ust ? baslik : seviye.eylem.Title || "…" }))}
              altBaslik={altBaslik}
              lokasyonMetni={lokasyonMetni}
              donemMetni={donemMetni}
              genis={tamEkran}
              onGenislikDegisti={() => ayariDegistir({ tamEkran: !tamEkran })}
              onGeri={onGeri}
              onSeviyeyeDon={onSeviyeyeDon}
              onKapat={onKapat}
            />
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-5">{govde()}</div>
          </div>
          {bilgi && <PanelBilgisi acik baslik={bilgi.baslik} bilgiKodu={bilgi.kod} onKapat={() => setBilgi(null)} />}
        </div>,
        document.body
      )}
      {acikKayit && (
        <DrawerBoyutlandirmaBaglami.Provider value>
          <KayitModali kayit={acikKayit} onKapat={kaydiKapat} onDegisti={yenile} />
        </DrawerBoyutlandirmaBaglami.Provider>
      )}
    </>
  );
}

DetayPenceresi.propTypes = {
  yigin: PropTypes.arrayOf(
    PropTypes.shape({ id: PropTypes.number.isRequired, eylem: PropTypes.object.isRequired, filtreler: PropTypes.object.isRequired, arayuz: PropTypes.object.isRequired })
  ).isRequired,
  filtre: PropTypes.object.isRequired,
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  onIlerle: PropTypes.func.isRequired,
  onGeri: PropTypes.func.isRequired,
  onSeviyeyeDon: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
  onSeviyeyiGuncelle: PropTypes.func.isRequired,
};
