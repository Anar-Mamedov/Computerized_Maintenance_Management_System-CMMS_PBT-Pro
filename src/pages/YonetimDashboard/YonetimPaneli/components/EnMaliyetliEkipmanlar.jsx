import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Checkbox, Popover } from "antd";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuColumns, LuListFilter, LuRotateCcw } from "react-icons/lu";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import useKolonAyarlari from "../../../../utils/components/KolonAyarlari/useKolonAyarlari";
import { sabitOndalik, sayi, tutar } from "../formatlayicilar";
import useSiralama from "../useSiralama";
import Panel from "./Panel";
import SiraliBaslik from "./SiraliBaslik";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, kategoriAdi, seviye, seviyeler } from "./detay/detayOrtak";

const KOLON_AYARLARI_ANAHTARI = "yonetimPaneli.enMaliyetliEkipmanlar.kolonlar";

/** En yuksek toplam maliyetli ekipmanlar; kod, ekipman ve toplam maliyet disindaki kolonlar gizlenebilir. */
export default function EnMaliyetliEkipmanlar({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const [kolonSeciciAcik, setKolonSeciciAcik] = useState(false);
  const { sirali, sirala, sifirla } = useSiralama(veri.Satirlar, dil);
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const birim = (satir) => t(satir.SayacTipi === "km" ? "yonetimPaneli.ekipman.birimKm" : "yonetimPaneli.ekipman.birimSaat", { paraBirimi });
  const calisma = (satir) => t(satir.SayacTipi === "km" ? "yonetimPaneli.kmDegeri" : "yonetimPaneli.saatDegeri", { deger: sayi(satir.Calisma, dil) });
  const { detayAc } = useDetay();
  const ekipmanAdi = (satir) => ({ kod: satir.EkipmanKodu, ad: satir.EkipmanAdi });
  const kategoriDetayi =
    (tur, kategori, anahtar = "ekipmanKategori") =>
    (satir) =>
      seviye(tur, baslik(anahtar, { ...ekipmanAdi(satir), kategori: kategoriAdi(kategori) }), { EkipmanID: satir.EkipmanID, Kategori: kategori });

  // Gizlenebilen kolonlar; gorunurluk tercihi global kolon ayarlari hook'uyla tarayicida saklanir.
  const kolonTanimlari = useMemo(
    () => [
      { key: "lokasyon", baslik: t("yonetimPaneli.lokasyon.lokasyon") },
      { key: "calisma", baslik: t("yonetimPaneli.ekipman.calismaSuresi") },
      { key: "yakit", baslik: t("yonetimPaneli.ekipman.yakitMaliyeti") },
      { key: "bakimOnarim", baslik: t("yonetimPaneli.kategori.bakimOnarim") },
      { key: "malzeme", baslik: t("yonetimPaneli.ekipman.malzemeMaliyeti") },
      { key: "lastik", baslik: t("yonetimPaneli.ekipman.lastikMaliyeti") },
      { key: "birimMaliyet", baslik: t("yonetimPaneli.ekipman.birimMaliyet") },
    ],
    [t]
  );
  const kolonAyarlari = useKolonAyarlari(kolonTanimlari, KOLON_AYARLARI_ANAHTARI);
  const gorunur = (key) => kolonAyarlari.kolonlar.find((kolon) => kolon.key === key)?.gorunur !== false;

  const sayiKolonlari = [
    {
      key: "calisma",
      alan: "Calisma",
      etiket: t("yonetimPaneli.ekipman.calisma"),
      bicim: calisma,
      ipucu: "calisma",
      detay: (satir) => seviye("sayacHareketleri", baslik("ekipmanCalismaHareketleri", ekipmanAdi(satir)), { EkipmanID: satir.EkipmanID }),
    },
    {
      key: "yakit",
      alan: "YakitMaliyeti",
      etiket: t("yonetimPaneli.ekipman.yakitMaliyeti"),
      bicim: (satir) => para(satir.YakitMaliyeti),
      ipucu: "yakit",
      detay: kategoriDetayi("yakitHareketleri", "yakit"),
    },
    {
      key: "bakimOnarim",
      alan: "BakimOnarimMaliyeti",
      etiket: t("yonetimPaneli.kategori.bakimOnarim"),
      bicim: (satir) => para(satir.BakimOnarimMaliyeti),
      ipucu: "bakimOnarim",
      detay: kategoriDetayi("isEmirleri", "bakimOnarim"),
    },
    {
      key: "malzeme",
      alan: "MalzemeMaliyeti",
      etiket: t("yonetimPaneli.ekipman.malzemeMaliyeti"),
      bicim: (satir) => para(satir.MalzemeMaliyeti),
      ipucu: "malzeme",
      detay: kategoriDetayi("malzemeHareketleri", "malzeme", "ekipmanKullanilanMalzemeler"),
    },
    {
      key: "lastik",
      alan: "LastikMaliyeti",
      etiket: t("yonetimPaneli.ekipman.lastik"),
      bicim: (satir) => para(satir.LastikMaliyeti),
      ipucu: "lastik",
      detay: kategoriDetayi("maliyetHareketleri", "lastik"),
      altiCizili: true,
    },
  ].filter((kolon) => gorunur(kolon.key));

  const aktarim = () => {
    const basliklar = [t("yonetimPaneli.ekipman.kod"), t("yonetimPaneli.ekipman.ekipmanAdi")];
    if (gorunur("lokasyon")) basliklar.push(t("yonetimPaneli.lokasyon.lokasyon"));
    basliklar.push(...sayiKolonlari.map((kolon) => kolon.etiket), t("yonetimPaneli.ekipman.toplamMaliyet"));
    if (gorunur("birimMaliyet")) basliklar.push(t("yonetimPaneli.ekipman.birimMaliyet"));
    const satirlar = sirali.map((satir) => {
      const hucreler = [satir.EkipmanKodu, `${satir.EkipmanAdi} (${satir.MarkaModel} · ${satir.GrupAdi})`];
      if (gorunur("lokasyon")) hucreler.push(satir.LokasyonAdi);
      hucreler.push(...sayiKolonlari.map((kolon) => kolon.bicim(satir)), para(satir.ToplamMaliyet));
      if (gorunur("birimMaliyet")) hucreler.push(satir.BirimMaliyet === null ? "—" : `${sabitOndalik(satir.BirimMaliyet, dil, 2)} ${birim(satir)}`);
      return hucreler;
    });
    return { basliklar, satirlar };
  };

  const kolonSecici = (
    <div className="yp-tokenlar w-56 p-2">
      <p className="border-b border-(--yp-cizgi) px-2 pt-1 pb-1.5 text-xs font-semibold text-(--yp-on)">{t("yonetimPaneli.ekipman.gorunurSutunlar")}</p>
      <div className="mt-1 flex flex-col">
        {kolonAyarlari.kolonlar.map((kolon) => (
          <label key={kolon.key} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-xs hover:bg-(--yp-muted)">
            <Checkbox checked={kolon.gorunur} onChange={(event) => kolonAyarlari.gorunurlukDegistir(kolon.key, event.target.checked)} />
            <span className="text-(--yp-on)">{kolon.baslik}</span>
          </label>
        ))}
      </div>
    </div>
  );

  const ekMenu = [
    { key: "sutunlar", icon: <LuColumns size={14} className="text-(--yp-soluk)" />, label: t("yonetimPaneli.menu.sutunlariDuzenle"), onClick: () => setKolonSeciciAcik(true) },
    {
      key: "sifirla",
      icon: <LuRotateCcw size={14} className="text-(--yp-soluk)" />,
      label: t("yonetimPaneli.menu.gorunumuSifirla"),
      onClick: () => {
        sifirla();
        kolonAyarlari.sifirla();
      },
    },
  ];

  const sutunlarDugmesi = (
    <Popover content={kolonSecici} trigger="click" placement="bottomRight" open={kolonSeciciAcik} onOpenChange={setKolonSeciciAcik} rootClassName="yp-acilir" arrow={false}>
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-2 py-1 text-[11px] font-medium text-(--yp-soluk) hover:text-(--yp-on)"
      >
        <LuListFilter size={12} />
        <span>{t("yonetimPaneli.ekipman.sutunlar")}</span>
      </button>
    </Popover>
  );

  return (
    <Panel
      baslik={t("yonetimPaneli.ekipman.baslik")}
      altBaslik={t("yonetimPaneli.ekipman.altBaslik", { adet: sirali.length })}
      bilgiKodu="enMaliyetliEkipmanlar"
      aktarim={aktarim}
      ekMenu={ekMenu}
      ekAlan={sutunlarDugmesi}
    >
      <div className="space-y-3">
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[980px] text-xs">
            <thead>
              <tr className="border-b border-(--yp-cizgi) text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
                <th className="sticky left-0 z-10 w-24 bg-white pr-2 pb-2.5 text-left">
                  <SiraliBaslik etiket={t("yonetimPaneli.ekipman.kod")} onSirala={() => sirala("EkipmanKodu", true)} />
                </th>
                <th className="min-w-[195px] px-2 pb-2.5 text-left">{t("yonetimPaneli.ekipman.ekipmanAdi")}</th>
                {gorunur("lokasyon") && (
                  <th className="min-w-[165px] px-2 pb-2.5 text-left">
                    <SiraliBaslik etiket={t("yonetimPaneli.lokasyon.lokasyon")} onSirala={() => sirala("LokasyonAdi", true)} />
                  </th>
                )}
                {sayiKolonlari.map((kolon) => (
                  <th key={kolon.key} className="px-2 pb-2.5 text-right">
                    <SiraliBaslik etiket={kolon.etiket} sagaYasli onSirala={() => sirala(kolon.alan)} />
                  </th>
                ))}
                <th className="px-2 pb-2.5 text-right">
                  <SiraliBaslik etiket={t("yonetimPaneli.ekipman.toplamMaliyet")} sagaYasli onSirala={() => sirala("ToplamMaliyet")} />
                </th>
                {gorunur("birimMaliyet") && (
                  <th className="min-w-[115px] pb-2.5 pl-2 text-right" title={t("yonetimPaneli.ekipman.birimMaliyetIpucu", { paraBirimi })}>
                    {t("yonetimPaneli.ekipman.birimMaliyet")}
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--yp-cizgi)/70">
              {sirali.map((satir) => (
                <tr key={satir.EkipmanID} className="hover:bg-(--yp-yuzey)">
                  <td className="sticky left-0 z-10 bg-white py-2.5 pr-2 font-mono text-[11px] font-semibold whitespace-nowrap text-(--yp-on)">
                    <button type="button" onClick={() => detayAc(seviyeler.ekipmanKarti(satir))} className="yp-hucre -ml-1.5 px-1.5 py-0.5">
                      {satir.EkipmanKodu}
                    </button>
                  </td>
                  <td className="px-2 py-2.5">
                    <button type="button" onClick={() => detayAc(seviyeler.ekipmanKarti(satir))} className="yp-hucre group -ml-1.5 px-1.5 py-0.5 text-left">
                      <div className="flex items-center gap-1 font-semibold text-(--yp-on) group-hover:text-(--yp-marka)">
                        <span>{satir.EkipmanAdi}</span>
                        <LuChevronRight size={12} className="shrink-0 opacity-45" />
                      </div>
                      <div className="text-[11px] text-(--yp-soluk)">{[satir.MarkaModel, satir.GrupAdi].filter(Boolean).join(" · ")}</div>
                    </button>
                  </td>
                  {gorunur("lokasyon") && <td className="max-w-[180px] truncate px-2 py-2.5 text-(--yp-soluk)">{satir.LokasyonAdi}</td>}
                  {sayiKolonlari.map((kolon) => (
                    <td key={kolon.key} className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                      <button
                        type="button"
                        onClick={() => detayAc(kolon.detay(satir))}
                        title={t(`yonetimPaneli.ekipman.ipucu.${kolon.ipucu}`, { kod: satir.EkipmanKodu })}
                        className={`yp-hucre px-1.5 py-0.5 text-(--yp-on) ${kolon.altiCizili ? "underline-offset-4 hover:underline" : ""}`}
                      >
                        {kolon.bicim(satir)}
                      </button>
                    </td>
                  ))}
                  <td className="px-2 py-2.5 text-right tabular-nums">
                    <button
                      type="button"
                      onClick={() =>
                        detayAc(
                          seviye(
                            "maliyetKategorileri",
                            baslik("ekipmanMaliyetKirilimi", ekipmanAdi(satir)),
                            { EkipmanID: satir.EkipmanID },
                            baslik("toplamTutar", { tutar: para(satir.ToplamMaliyet) })
                          )
                        )
                      }
                      title={t("yonetimPaneli.ekipman.ipucu.toplam", { kod: satir.EkipmanKodu })}
                      className="yp-hucre px-1.5 py-0.5 font-bold whitespace-nowrap text-(--yp-on)"
                    >
                      {para(satir.ToplamMaliyet)}
                    </button>
                  </td>
                  {gorunur("birimMaliyet") && (
                    <td className="py-2.5 pl-2 text-right tabular-nums">
                      {satir.BirimMaliyet === null ? (
                        "—"
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-sm bg-(--yp-muted) px-1.5 py-0.5 font-medium whitespace-nowrap text-(--yp-on)">
                          <span>{sabitOndalik(satir.BirimMaliyet, dil, 2)}</span>
                          <span className="text-[10px] text-(--yp-soluk)">{birim(satir)}</span>
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-(--yp-cizgi)/60 pt-2 text-[11px] text-(--yp-soluk)">
          <span>
            {t("yonetimPaneli.ekipman.gosterilen")}: <strong className="text-(--yp-on)">{sayi(sirali.length, dil)}</strong> /{" "}
            {t("yonetimPaneli.ekipmanDegeri", { deger: sayi(veri.ToplamEkipmanSayisi, dil) })}
          </span>
          <button
            type="button"
            onClick={() =>
              detayAc(seviye("tumEkipmanMaliyetleri", baslik("tumEkipmanMaliyetleri"), {}, baslik("tumEkipmanMaliyetleriAlt", { adet: sayi(veri.ToplamEkipmanSayisi, dil) })))
            }
            className="cursor-pointer font-semibold text-(--yp-marka) hover:underline"
          >
            {t("yonetimPaneli.ekipman.tumunuIncele")}
          </button>
        </div>
      </div>
    </Panel>
  );
}

EnMaliyetliEkipmanlar.propTypes = {
  veri: PropTypes.shape({
    ToplamEkipmanSayisi: PropTypes.number.isRequired,
    Satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
};
