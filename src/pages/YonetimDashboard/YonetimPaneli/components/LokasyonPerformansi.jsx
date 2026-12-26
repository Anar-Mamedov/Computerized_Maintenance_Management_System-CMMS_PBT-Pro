import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuColumns, LuRotateCcw } from "react-icons/lu";
import useKolonAyarlari from "../../../../utils/components/KolonAyarlari/useKolonAyarlari";
import { degisimYonu, isaretliYuzde, sayi, yuzde } from "../formatlayicilar";
import { gosterilecekSatirlar } from "../panelSatirlari";
import useHucreBicimleri from "../useHucreBicimleri";
import { lokasyonPerformansiExcelGetir } from "../yonetimPaneliServisi";
import Panel from "./Panel";
import SiraliBaslik from "./SiraliBaslik";
import SutunSecici from "./SutunSecici";
import { useDetay } from "./detay/DetayYoneticisi";

const KOLON_AYARLARI_ANAHTARI = "yonetimPaneli.lokasyonPerformansi.kolonlar";

/** Tiklaninca detayi acilan sayi kolonlari; `tur`, degerin useHucreBicimleri'ndeki bicimidir. */
const SAYI_KOLONLARI = [
  { alan: "EkipmanSayisi", toplam: "ToplamEkipman", detay: "EkipmanDrilldown", etiket: "yonetimPaneli.lokasyon.ekipman", tur: "sayi", sinif: "font-medium" },
  { alan: "CalismaSuresi", toplam: "ToplamCalismaSuresi", detay: "CalismaDrilldown", etiket: "yonetimPaneli.lokasyon.calismaSuresi", tur: "saat", sinif: "whitespace-nowrap" },
  { alan: "YakitGideri", toplam: "ToplamYakitGideri", detay: "YakitDrilldown", etiket: "yonetimPaneli.lokasyon.yakitGideri", tur: "tutar", sinif: "whitespace-nowrap" },
  {
    alan: "BakimOnarimGideri",
    toplam: "ToplamBakimOnarimGideri",
    detay: "BakimDrilldown",
    etiket: "yonetimPaneli.kategori.bakimOnarim",
    tur: "tutar",
    sinif: "whitespace-nowrap",
  },
  { alan: "MalzemeGideri", toplam: "ToplamMalzemeGideri", detay: "MalzemeDrilldown", etiket: "yonetimPaneli.kategori.malzeme", tur: "tutar", sinif: "whitespace-nowrap" },
  {
    alan: "ToplamGider",
    toplam: "ToplamGider",
    detay: "ToplamGiderDrilldown",
    etiket: "yonetimPaneli.lokasyon.toplamGider",
    tur: "tutar",
    sinif: "font-bold whitespace-nowrap",
  },
];
const KULLANIM_KOLONU = { alan: "KullanimOrani", etiket: "yonetimPaneli.lokasyon.kullanimOrani" };
const DEGISIM_KOLONU = { alan: "DonemDegisimYuzde", etiket: "yonetimPaneli.lokasyon.donemDegisimi" };

/** Lokasyon adi disindaki, gizlenebilen kolonlar. */
const KOLONLAR = [...SAYI_KOLONLARI, KULLANIM_KOLONU, DEGISIM_KOLONU];

/** Yanit alani (PascalCase) -> sortField (camelCase). */
const siralamaAlani = (alan) => alan.charAt(0).toLowerCase() + alan.slice(1);

/** Toplam giderin onceki doneme gore degisimi; onceki donemde veri yoksa null ("—" yazilir). */
const donemDegisimi = (satir) => (satir.KarsilastirmaYapilabilir ? satir.DonemDegisimYuzde : null);

const DEGISIM_TONLARI = {
  artis: "bg-(--yp-uyari-soft) text-(--yp-uyari-on)",
  azalis: "bg-(--yp-basari-soft) text-(--yp-basari)",
  notr: "bg-(--yp-muted) text-(--yp-soluk)",
};

/**
 * Lokasyon bazinda finansal gider ve operasyonel kullanim tablosu; siradaki ilk lokasyonlar kartta, tamami tam ekranda. Lokasyon
 * adi disindaki kolonlar gizlenebilir. Siralama istekle sunucuda yapilir; indirilen dosya ayni istekle Excel ucundan alinir.
 */
export default function LokasyonPerformansi({ veri, istek, onSirala, onSiralamaSifirla }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { metin } = useHucreBicimleri();
  const { detayAc } = useDetay();
  const [kolonSeciciAcik, setKolonSeciciAcik] = useState(false);

  const kolonTanimlari = useMemo(() => KOLONLAR.map((kolon) => ({ key: kolon.alan, baslik: t(kolon.etiket) })), [t]);
  const kolonAyarlari = useKolonAyarlari(kolonTanimlari, KOLON_AYARLARI_ANAHTARI);
  const gorunur = (alan) => kolonAyarlari.kolonlar.find((kolon) => kolon.key === alan)?.gorunur !== false;
  const sayiKolonlari = SAYI_KOLONLARI.filter((kolon) => gorunur(kolon.alan));
  const kullanimGorunur = gorunur(KULLANIM_KOLONU.alan);
  const degisimGorunur = gorunur(DEGISIM_KOLONU.alan);

  const tabloyaCevir = (satirlar, bicim) => ({
    basliklar: [t("yonetimPaneli.lokasyon.lokasyon"), ...KOLONLAR.filter((kolon) => gorunur(kolon.alan)).map((kolon) => t(kolon.etiket))],
    satirlar: satirlar.map((satir) => {
      const hucreler = [satir.LokasyonAdi, ...sayiKolonlari.map((kolon) => bicim[kolon.tur](satir[kolon.alan]))];
      if (kullanimGorunur) hucreler.push(bicim.yuzde(satir.KullanimOrani));
      if (degisimGorunur) hucreler.push(degisimYonu(donemDegisimi(satir)) ? bicim.isaretliYuzde(donemDegisimi(satir)) : bicim.bos);
      return hucreler;
    }),
  });
  const aktarim = (bicim) => tabloyaCevir(veri.Rows, bicim);
  const excelAktarimi = (bicim) => lokasyonPerformansiExcelGetir(istek).then((yanit) => tabloyaCevir(yanit.Rows, bicim));

  const ekMenu = [
    { key: "sutunlar", icon: <LuColumns size={14} className="text-(--yp-soluk)" />, label: t("yonetimPaneli.menu.sutunlariDuzenle"), onClick: () => setKolonSeciciAcik(true) },
    {
      key: "sifirla",
      icon: <LuRotateCcw size={14} className="text-(--yp-soluk)" />,
      label: t("yonetimPaneli.menu.gorunumuSifirla"),
      onClick: () => {
        onSiralamaSifirla();
        kolonAyarlari.sifirla();
      },
    },
  ];

  return (
    <Panel
      baslik={t("yonetimPaneli.lokasyon.baslik")}
      altBaslik={t("yonetimPaneli.lokasyon.altBaslik")}
      bilgiKodu="lokasyonPerformansi"
      aktarim={aktarim}
      excelAktarimi={excelAktarimi}
      ekMenu={ekMenu}
      ekAlan={<SutunSecici kolonAyarlari={kolonAyarlari} acik={kolonSeciciAcik} onAcikDegisti={setKolonSeciciAcik} />}
      tumunuIncele={t("yonetimPaneli.lokasyon.tumunuIncele")}
    >
      {(tamEkranda) => (
        <div className="-mx-5 overflow-x-auto px-5">
          <table className="w-full min-w-[960px] text-xs">
            <thead>
              <tr className="border-b border-(--yp-cizgi) text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
                <th className="sticky left-0 z-10 min-w-[205px] bg-white pr-3 pb-2.5 text-left">
                  <SiraliBaslik etiket={t("yonetimPaneli.lokasyon.lokasyon")} onSirala={() => onSirala("lokasyonAdi", true)} />
                </th>
                {sayiKolonlari.map((kolon) => (
                  <th key={kolon.alan} className="px-2 pb-2.5 text-right">
                    <SiraliBaslik etiket={t(kolon.etiket)} sagaYasli onSirala={() => onSirala(siralamaAlani(kolon.alan))} />
                  </th>
                ))}
                {kullanimGorunur && (
                  <th className="min-w-[125px] px-2 pb-2.5 text-right">
                    <SiraliBaslik etiket={t(KULLANIM_KOLONU.etiket)} sagaYasli onSirala={() => onSirala(siralamaAlani(KULLANIM_KOLONU.alan))} />
                  </th>
                )}
                {degisimGorunur && <th className="pb-2.5 pl-2 text-right">{t(DEGISIM_KOLONU.etiket)}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-(--yp-cizgi)/70">
              {gosterilecekSatirlar(veri.Rows, tamEkranda).map((satir, sira) => {
                const degisim = donemDegisimi(satir);
                const yon = degisimYonu(degisim);
                return (
                  <tr key={`lokasyon-${sira}`} className="hover:bg-(--yp-yuzey)">
                    <td className="sticky left-0 z-10 bg-white py-2.5 pr-3">
                      <button
                        type="button"
                        onClick={() => detayAc(satir.LokasyonDrilldown)}
                        className="yp-hucre -ml-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-left font-semibold text-(--yp-on)"
                      >
                        <span className="max-w-[185px] truncate">{satir.LokasyonAdi}</span>
                        <LuChevronRight size={12} className="shrink-0 opacity-50" />
                      </button>
                    </td>
                    {sayiKolonlari.map((kolon) => (
                      <td key={kolon.alan} className="px-2 py-2.5 text-right tabular-nums">
                        <button type="button" onClick={() => detayAc(satir[kolon.detay])} className={`yp-hucre px-1.5 py-0.5 text-(--yp-on) ${kolon.sinif}`}>
                          {metin[kolon.tur](satir[kolon.alan])}
                        </button>
                      </td>
                    ))}
                    {kullanimGorunur && (
                      <td className="px-2 py-2.5 text-right tabular-nums">
                        <button type="button" onClick={() => detayAc(satir.KullanimDrilldown)} className="yp-hucre inline-flex w-full items-center justify-end gap-2 px-1.5 py-0.5">
                          <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-(--yp-muted) sm:block">
                            <span className="block h-full rounded-full bg-(--yp-basari)" style={{ width: `${Math.min(100, satir.KullanimOrani)}%` }} />
                          </span>
                          <span className="font-medium text-(--yp-on)">{yuzde(satir.KullanimOrani, dil)}</span>
                        </button>
                      </td>
                    )}
                    {degisimGorunur && (
                      <td className="py-2.5 pl-2 text-right tabular-nums">
                        {yon ? (
                          <span className={`inline-flex items-center rounded-sm px-1.5 py-0.5 text-[11px] font-medium ${DEGISIM_TONLARI[yon]}`}>{isaretliYuzde(degisim, dil)}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 font-bold text-(--yp-on)">
                <td className="sticky left-0 z-10 bg-(--yp-yuzey) py-2.5 pr-3">{t("yonetimPaneli.lokasyon.toplamSatiri", { adet: sayi(veri.ToplamLokasyon, dil) })}</td>
                {sayiKolonlari.map((kolon) => (
                  <td key={kolon.alan} className="px-2 py-2.5 text-right whitespace-nowrap tabular-nums">
                    {metin[kolon.tur](veri[kolon.toplam])}
                  </td>
                ))}
                {kullanimGorunur && <td className="px-2 py-2.5 text-right font-normal text-(--yp-soluk)">—</td>}
                {degisimGorunur && <td className="py-2.5 pl-2 text-right font-normal text-(--yp-soluk)">—</td>}
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Panel>
  );
}

LokasyonPerformansi.propTypes = {
  veri: PropTypes.shape({
    ToplamLokasyon: PropTypes.number,
    Rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  }).isRequired,
  istek: PropTypes.object.isRequired,
  onSirala: PropTypes.func.isRequired,
  onSiralamaSifirla: PropTypes.func.isRequired,
};
