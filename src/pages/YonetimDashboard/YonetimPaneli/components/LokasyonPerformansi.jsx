import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuRotateCcw } from "react-icons/lu";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { degisimYonu, isaretliYuzde, sayi, tutar, yuzde } from "../formatlayicilar";
import useSiralama from "../useSiralama";
import Panel from "./Panel";
import SiraliBaslik from "./SiraliBaslik";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, kategoriAdi, seviye } from "./detay/detayOrtak";

const DEGISIM_TONLARI = {
  artis: "bg-(--yp-uyari-soft) text-(--yp-uyari-on)",
  azalis: "bg-(--yp-basari-soft) text-(--yp-basari)",
  notr: "bg-(--yp-muted) text-(--yp-soluk)",
};

/** Lokasyon bazinda finansal gider ve operasyonel kullanim tablosu. */
export default function LokasyonPerformansi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const { sirali, sirala, sifirla } = useSiralama(veri.Satirlar, dil);
  const { Toplam } = veri;
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil) });
  const { detayAc } = useDetay();

  // Lokasyon satirindan acilan detaylar; istek seviyenin lokasyon kapsamini tasir.
  const ekipmanlar = (satir, anahtar) => seviye("ekipmanListesi", baslik(anahtar, { lokasyon: satir.LokasyonAdi }), { LokasyonID: satir.LokasyonID, SadeceAktif: true });
  const kategoriHareketleri = (tur, kategori) => (satir) =>
    seviye(tur, baslik("lokasyonKategori", { lokasyon: satir.LokasyonAdi, kategori: kategoriAdi(kategori) }), { LokasyonID: satir.LokasyonID, Kategori: kategori });
  const maliyetKirilimi = (satir) => seviye("maliyetKategorileri", baslik("lokasyonMaliyet", { lokasyon: satir.LokasyonAdi }), { LokasyonID: satir.LokasyonID });

  const kolonlar = [
    {
      alan: "EkipmanSayisi",
      etiket: t("yonetimPaneli.lokasyon.ekipman"),
      bicim: (d) => sayi(d, dil),
      sinif: "font-medium",
      detay: (satir) => ekipmanlar(satir, "lokasyonEkipmanlari"),
    },
    {
      alan: "CalismaSaati",
      etiket: t("yonetimPaneli.lokasyon.calismaSuresi"),
      bicim: saat,
      sinif: "whitespace-nowrap",
      detay: (satir) => seviye("sayacHareketleri", baslik("lokasyonCalisma", { lokasyon: satir.LokasyonAdi }), { LokasyonID: satir.LokasyonID }),
    },
    { alan: "YakitGideri", etiket: t("yonetimPaneli.lokasyon.yakitGideri"), bicim: para, sinif: "whitespace-nowrap", detay: kategoriHareketleri("yakitHareketleri", "yakit") },
    {
      alan: "BakimOnarimGideri",
      etiket: t("yonetimPaneli.kategori.bakimOnarim"),
      bicim: para,
      sinif: "whitespace-nowrap",
      detay: kategoriHareketleri("isEmirleri", "bakimOnarim"),
    },
    { alan: "MalzemeGideri", etiket: t("yonetimPaneli.kategori.malzeme"), bicim: para, sinif: "whitespace-nowrap", detay: kategoriHareketleri("malzemeHareketleri", "malzeme") },
    { alan: "ToplamGider", etiket: t("yonetimPaneli.lokasyon.toplamGider"), bicim: para, sinif: "font-bold whitespace-nowrap", detay: maliyetKirilimi },
  ];

  const aktarim = () => ({
    basliklar: [
      t("yonetimPaneli.lokasyon.lokasyon"),
      ...kolonlar.map((kolon) => kolon.etiket),
      t("yonetimPaneli.lokasyon.kullanimOrani"),
      t("yonetimPaneli.lokasyon.donemDegisimi"),
    ],
    satirlar: sirali.map((satir) => [
      satir.LokasyonAdi,
      ...kolonlar.map((kolon) => kolon.bicim(satir[kolon.alan])),
      yuzde(satir.KullanimOrani, dil),
      satir.DegisimYuzde === null ? "—" : isaretliYuzde(satir.DegisimYuzde, dil),
    ]),
  });

  const sifirlaMenusu = { key: "sifirla", icon: <LuRotateCcw size={14} className="text-(--yp-soluk)" />, label: t("yonetimPaneli.menu.gorunumuSifirla"), onClick: sifirla };

  return (
    <Panel baslik={t("yonetimPaneli.lokasyon.baslik")} altBaslik={t("yonetimPaneli.lokasyon.altBaslik")} bilgiKodu="lokasyonPerformansi" aktarim={aktarim} ekMenu={[sifirlaMenusu]}>
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-[960px] text-xs">
          <thead>
            <tr className="border-b border-(--yp-cizgi) text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
              <th className="sticky left-0 z-10 min-w-[205px] bg-white pr-3 pb-2.5 text-left">
                <SiraliBaslik etiket={t("yonetimPaneli.lokasyon.lokasyon")} onSirala={() => sirala("LokasyonAdi", true)} />
              </th>
              {kolonlar.map((kolon) => (
                <th key={kolon.alan} className="px-2 pb-2.5 text-right">
                  <SiraliBaslik etiket={kolon.etiket} sagaYasli onSirala={() => sirala(kolon.alan)} />
                </th>
              ))}
              <th className="min-w-[125px] px-2 pb-2.5 text-right">
                <SiraliBaslik etiket={t("yonetimPaneli.lokasyon.kullanimOrani")} sagaYasli onSirala={() => sirala("KullanimOrani")} />
              </th>
              <th className="pb-2.5 pl-2 text-right">{t("yonetimPaneli.lokasyon.donemDegisimi")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--yp-cizgi)/70">
            {sirali.map((satir) => {
              const yon = degisimYonu(satir.DegisimYuzde);
              return (
                <tr key={satir.LokasyonID} className="hover:bg-(--yp-yuzey)">
                  <td className="sticky left-0 z-10 bg-white py-2.5 pr-3">
                    <button
                      type="button"
                      onClick={() =>
                        detayAc(
                          seviye(
                            "maliyetKategorileri",
                            baslik("lokasyonDetayi", { lokasyon: satir.LokasyonAdi }),
                            { LokasyonID: satir.LokasyonID },
                            baslik("lokasyonDetayiAlt", { adet: sayi(satir.EkipmanSayisi, dil), tutar: para(satir.ToplamGider) })
                          )
                        )
                      }
                      className="yp-hucre -ml-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-left font-semibold text-(--yp-on)"
                    >
                      <span className="max-w-[185px] truncate">{satir.LokasyonAdi}</span>
                      <LuChevronRight size={12} className="shrink-0 opacity-50" />
                    </button>
                  </td>
                  {kolonlar.map((kolon) => (
                    <td key={kolon.alan} className="px-2 py-2.5 text-right tabular-nums">
                      <button type="button" onClick={() => detayAc(kolon.detay(satir))} className={`yp-hucre px-1.5 py-0.5 text-(--yp-on) ${kolon.sinif}`}>
                        {kolon.bicim(satir[kolon.alan])}
                      </button>
                    </td>
                  ))}
                  <td className="px-2 py-2.5 text-right tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(ekipmanlar(satir, "lokasyonKullanim"))}
                      className="yp-hucre inline-flex w-full items-center justify-end gap-2 px-1.5 py-0.5"
                    >
                      <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-(--yp-muted) sm:block">
                        <span className="block h-full rounded-full bg-(--yp-basari)" style={{ width: `${Math.min(100, satir.KullanimOrani)}%` }} />
                      </span>
                      <span className="font-medium text-(--yp-on)">{yuzde(satir.KullanimOrani, dil)}</span>
                    </button>
                  </td>
                  <td className="py-2.5 pl-2 text-right tabular-nums">
                    {yon ? (
                      <span className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-medium ${DEGISIM_TONLARI[yon]}`}>
                        {isaretliYuzde(satir.DegisimYuzde, dil)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 font-bold text-(--yp-on)">
              <td className="sticky left-0 z-10 bg-(--yp-yuzey) py-2.5 pr-3">{t("yonetimPaneli.lokasyon.toplamSatiri", { adet: Toplam.LokasyonSayisi })}</td>
              {kolonlar.map((kolon) => (
                <td key={kolon.alan} className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                  {kolon.bicim(Toplam[kolon.alan])}
                </td>
              ))}
              <td className="px-2 py-2.5 text-right font-normal text-(--yp-soluk)">—</td>
              <td className="py-2.5 pl-2 text-right font-normal text-(--yp-soluk)">—</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}

LokasyonPerformansi.propTypes = {
  veri: PropTypes.shape({
    Satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
    Toplam: PropTypes.object.isRequired,
  }).isRequired,
};
