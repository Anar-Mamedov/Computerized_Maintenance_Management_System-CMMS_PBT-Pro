import React, { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import PropTypes from "prop-types";
import { Button, Result, Spin } from "antd";
import { useTranslation } from "react-i18next";
import { LuArrowLeft, LuCalendar, LuChevronRight, LuMapPin, LuMaximize2, LuMinimize2, LuX } from "react-icons/lu";
import { detayGetir } from "../../yonetimPaneliServisi";
import { csvIndir, yazdir } from "../../disaAktarim";
import { usePanelBaglami } from "../../panelBaglami";
import PanelBilgisi from "../PanelBilgisi";
import { metin } from "./detayOrtak";
import { DETAY_ICERIKLERI } from "./detayIcerikleri";

const yanitAnahtari = (seviye) => `${seviye.id}|${JSON.stringify(seviye.istek)}`;

/**
 * Sagdan acilan detay penceresi: gezinme yolu, geri, lokasyon / donem etiketleri, genis gorunum ve kapatma.
 * Ustteki seviyenin verisi detay servisinden alinir ve seviye turune gore icerik bilesenine verilir.
 */
export default function DetayPenceresi({ yigin, temelIstek, lokasyonlar, onIlerle, onGeri, onSeviyeyeDon, onKapat, onUstSeviyeyiGuncelle }) {
  const { t, i18n } = useTranslation();
  const { lokasyonEtiketi, donemEtiketi } = usePanelBaglami();
  const [genis, setGenis] = useState(false);
  const [bilgi, setBilgi] = useState(null);
  const [yanitlar, setYanitlar] = useState({});
  // Seviyenin istegi degisirken (kullanim filtreleri) yeni yanit gelene kadar son veri gosterilir.
  const [sonVeriler, setSonVeriler] = useState({});
  const ust = yigin[yigin.length - 1];
  const anahtar = yanitAnahtari(ust);
  const yanit = yanitlar[anahtar];

  const getir = useCallback(() => {
    const istenen = anahtar;
    setYanitlar((onceki) => ({ ...onceki, [istenen]: { yukleniyor: true } }));
    detayGetir({ ...temelIstek, Tur: ust.Tur, ...ust.istek })
      .then((veri) => {
        setYanitlar((onceki) => ({ ...onceki, [istenen]: { veri } }));
        setSonVeriler((onceki) => ({ ...onceki, [ust.id]: veri }));
      })
      .catch(() => setYanitlar((onceki) => ({ ...onceki, [istenen]: { hata: true } })));
  }, [anahtar, temelIstek, ust.id, ust.Tur, ust.istek]);

  useEffect(() => {
    if (!yanitlar[anahtar]) getir();
  }, [anahtar, yanitlar, getir]);

  useEffect(() => {
    const tusaBasildi = (olay) => olay.key === "Escape" && !bilgi && onKapat();
    window.addEventListener("keydown", tusaBasildi);
    return () => window.removeEventListener("keydown", tusaBasildi);
  }, [onKapat, bilgi]);

  const veri = yanit?.veri ?? sonVeriler[ust.id];

  const baslikMetni = metin(t, ust.baslik);
  const lokasyonMetni = ust.istek.LokasyonID ? (lokasyonlar.find((item) => item.LokasyonID === ust.istek.LokasyonID)?.LokasyonAdi ?? lokasyonEtiketi) : lokasyonEtiketi;
  const donemMetni = ust.istek.DonemOverride ? metin(t, ust.istek.DonemOverride.Etiket) : donemEtiketi;

  /** Seviyenin CSV ve yazdirma ciktisi; kolonlarin `deger` metinleri kullanilir. */
  const aktarim = (dosyaKodu, kolonlar, altNot = "") => {
    const ustBilgiler = [
      t("yonetimPaneli.detay.raporBasligi", { baslik: baslikMetni }),
      t("yonetimPaneli.rapor.lokasyon", { deger: lokasyonMetni }),
      t("yonetimPaneli.rapor.donem", { deger: donemMetni }),
    ];
    const basliklar = kolonlar.map((kolon) => kolon.baslik);
    const hucreler = (satirlar) => satirlar.map((satir) => kolonlar.map((kolon) => kolon.deger(satir)));
    return {
      csv: (satirlar) => csvIndir(`omega_${dosyaKodu}`, basliklar, hucreler(satirlar), ustBilgiler),
      yazdir: (satirlar) =>
        yazdir(baslikMetni, [metin(t, ust.altBaslik), ...ustBilgiler.slice(1)].filter(Boolean), basliklar, hucreler(satirlar), altNot || t("yonetimPaneli.detay.raporAltNotu")),
    };
  };

  const Icerik = DETAY_ICERIKLERI[ust.Tur];

  const govde = () => {
    if (yanit?.hata) {
      return (
        <Result
          status="error"
          title={t("yonetimPaneli.veriAlinamadi")}
          extra={
            <Button type="primary" onClick={getir}>
              {t("tekrarDene")}
            </Button>
          }
        />
      );
    }
    if (!veri) return <Spin spinning className="flex h-44 items-center justify-center" />;
    return (
      <Spin spinning={!!yanit?.yukleniyor} wrapperClassName="yp-detay-spin flex min-h-0 flex-1 flex-col">
        <Icerik
          key={ust.id}
          seviye={ust}
          veri={veri}
          ilerle={onIlerle}
          arayuz={ust.arayuz}
          onArayuzDegisti={(arayuz) => onUstSeviyeyiGuncelle({ arayuz })}
          istekGuncelle={(degisiklik) => onUstSeviyeyiGuncelle({ istek: { ...ust.istek, ...degisiklik } })}
          aktarim={aktarim}
          bilgiAc={setBilgi}
        />
      </Spin>
    );
  };

  return createPortal(
    <div className="yp-tokenlar fixed inset-0 z-[999] flex justify-end" role="dialog" aria-modal="true" aria-label={baslikMetni} lang={i18n.language}>
      <button type="button" className="flex-1 cursor-default bg-(--yp-lacivert)/45 transition-opacity" onClick={onKapat} aria-label={t("yonetimPaneli.detay.paneliKapat")} />
      <div
        className={`relative flex h-full flex-col border-l border-(--yp-cizgi) bg-white shadow-2xl transition-[width] duration-200 ${genis ? "w-[96vw] max-w-[1440px]" : "w-full max-w-[820px]"}`}
      >
        <div className="space-y-2 border-b border-(--yp-cizgi) bg-(--yp-yuzey) px-5 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <nav aria-label={t("yonetimPaneli.detay.gezinmeYolu")} className="flex min-w-0 flex-wrap items-center gap-1 text-[11px] text-(--yp-soluk)">
              <button type="button" onClick={onKapat} className="cursor-pointer font-medium transition-colors hover:text-(--yp-marka)">
                {t("yonetimPaneli.detay.dashboard")}
              </button>
              {yigin.map((item, sira) => (
                <span key={item.id} className="inline-flex min-w-0 items-center gap-1">
                  <LuChevronRight size={12} className="shrink-0 opacity-60" />
                  {sira === yigin.length - 1 ? (
                    <span className="max-w-[240px] truncate font-semibold text-(--yp-on)">{metin(t, item.baslik)}</span>
                  ) : (
                    <button type="button" onClick={() => onSeviyeyeDon(sira)} className="max-w-[170px] cursor-pointer truncate transition-colors hover:text-(--yp-marka)">
                      {metin(t, item.baslik)}
                    </button>
                  )}
                </span>
              ))}
            </nav>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setGenis((onceki) => !onceki)}
                aria-label={t(genis ? "yonetimPaneli.detay.paneliDaralt" : "yonetimPaneli.detay.tamGenislik")}
                title={t(genis ? "yonetimPaneli.detay.normalGenislik" : "yonetimPaneli.detay.genisGorunum")}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-(--yp-on) transition-colors hover:bg-(--yp-vurgu)"
              >
                {genis ? <LuMinimize2 size={14} /> : <LuMaximize2 size={14} />}
              </button>
              <button
                type="button"
                onClick={onKapat}
                aria-label={t("yonetimPaneli.detay.kapat")}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-(--yp-on) transition-colors hover:bg-(--yp-vurgu)"
              >
                <LuX size={16} />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {yigin.length > 1 && (
                <button
                  type="button"
                  onClick={onGeri}
                  className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-(--yp-input) bg-white px-2 text-xs font-medium text-(--yp-on) shadow-sm hover:bg-(--yp-vurgu)"
                >
                  <LuArrowLeft size={14} />
                  {t("yonetimPaneli.detay.geri")}
                </button>
              )}
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold text-(--yp-on)">{baslikMetni}</h2>
                {ust.altBaslik && <p className="truncate text-xs text-(--yp-soluk)">{metin(t, ust.altBaslik)}</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-sm border border-(--yp-cizgi) bg-white px-2 py-0.5 text-(--yp-soluk)">
                <LuMapPin size={12} className="text-(--yp-marka)" />
                <span className="max-w-[180px] truncate font-medium text-(--yp-on)">{lokasyonMetni}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-sm border border-(--yp-cizgi) bg-white px-2 py-0.5 text-(--yp-soluk)">
                <LuCalendar size={12} className="text-(--yp-marka)" />
                <span className="font-medium text-(--yp-on) tabular-nums">{donemMetni}</span>
              </span>
            </div>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden p-5">{govde()}</div>
      </div>
      {bilgi && <PanelBilgisi acik baslik={bilgi.baslik} bilgiKodu={bilgi.kod} onKapat={() => setBilgi(null)} />}
    </div>,
    document.body
  );
}

DetayPenceresi.propTypes = {
  yigin: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.number.isRequired, Tur: PropTypes.string.isRequired, istek: PropTypes.object.isRequired })).isRequired,
  temelIstek: PropTypes.object,
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  onIlerle: PropTypes.func.isRequired,
  onGeri: PropTypes.func.isRequired,
  onSeviyeyeDon: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
  onUstSeviyeyiGuncelle: PropTypes.func.isRequired,
};
