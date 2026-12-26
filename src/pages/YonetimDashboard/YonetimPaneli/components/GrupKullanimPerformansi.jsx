import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight } from "react-icons/lu";
import { sayi, yuzde } from "../formatlayicilar";
import { buyuktenKucuge, gosterilecekSatirlar } from "../panelSatirlari";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";

const HUCRE = "yp-hucre inline-flex h-auto p-0 text-xs";

function OranHucresi({ oran, dil }) {
  if (oran === null || oran === undefined) return "—";
  return (
    <span className="inline-flex flex-col items-end gap-1 text-xs font-medium">
      <span>{yuzde(oran, dil)}</span>
      <span className="block h-1 w-16 overflow-hidden rounded-full bg-(--yp-muted)">
        <span className="block h-full rounded-full bg-(--yp-basari)" style={{ width: `${Math.min(100, oran)}%` }} />
      </span>
    </span>
  );
}

OranHucresi.propTypes = {
  oran: PropTypes.number,
  dil: PropTypes.string.isRequired,
};

/**
 * Ekipman grubu bazinda toplam calisma suresi ve kullanim orani; en cok calisan gruplar kartta, tamami tam ekranda. Yanitta
 * genel toplam yoktur: ekipman ve saat toplamlari butun satirlardan toplanir, genel kullanim orani satirlardan
 * hesaplanamayacagi icin "—" gosterilir.
 */
export default function GrupKullanimPerformansi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const gruplar = buyuktenKucuge(veri.KullanimGruplari, "ToplamCalismaSaat");
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil) });
  const { detayAc } = useDetay();
  const topla = (alan) => gruplar.reduce((toplam, satir) => toplam + (satir[alan] ?? 0), 0);
  const toplamEkipman = topla("EkipmanSayisi");
  const toplamSaat = topla("ToplamCalismaSaat");
  const basliklar = [
    t("yonetimPaneli.grup.ekipmanGrubu"),
    t("yonetimPaneli.grup.ekipmanSayisi"),
    t("yonetimPaneli.grup.toplamCalismaSuresi"),
    t("yonetimPaneli.grup.kullanimOrani"),
  ];

  const aktarim = (bicim) => ({
    basliklar,
    satirlar: [
      ...gruplar.map((satir) => [
        satir.GrupAdi,
        bicim.sayi(satir.EkipmanSayisi),
        bicim.saat(satir.ToplamCalismaSaat),
        satir.KullanimOraniYuzde === null ? bicim.bos : bicim.yuzde(satir.KullanimOraniYuzde),
      ]),
      [t("yonetimPaneli.genelToplam"), bicim.sayi(toplamEkipman), bicim.saat(toplamSaat), bicim.bos],
    ],
  });

  /** Kullanim orani hucresinin ipucu: oranin kac ekipmandan hesaplandigi. */
  const oranIpucu = (satir) =>
    [
      `${satir.GrupAdi} — ${t("yonetimPaneli.grup.kullanimOrani")}`,
      t("yonetimPaneli.grup.kullanimKapsami", { dahil: sayi(satir.KullanimaDahilSayisi ?? 0, dil), disi: sayi(satir.KapsamDisiSayisi ?? 0, dil) }),
    ].join("\n");

  return (
    <Panel
      baslik={t("yonetimPaneli.grup.kullanimBaslik")}
      altBaslik={t("yonetimPaneli.grup.kullanimAltBaslik")}
      bilgiKodu="grupKullanim"
      aktarim={aktarim}
      tumunuIncele={t("yonetimPaneli.grup.tumunuIncele")}
    >
      {(tamEkranda) => (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[400px] text-xs">
            <thead>
              <tr className="border-b border-(--yp-cizgi) text-[11px] font-semibold text-(--yp-soluk) uppercase">
                {basliklar.map((baslik, index) => (
                  <th key={baslik} className={index === 0 ? "pb-2.5 text-left" : "pb-2.5 pl-2 text-right"}>
                    {index === 0 ? baslik : <span className="inline-block max-w-28">{baslik}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {gosterilecekSatirlar(gruplar, tamEkranda).map((satir, sira) => (
                <tr key={`grup-${sira}`} className="border-b border-(--yp-cizgi)/70 text-(--yp-on) hover:bg-(--yp-yuzey)">
                  <td className="py-2.5 pr-2">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.EkipmanDrilldown)}
                      className={`${HUCRE} items-center justify-start gap-2 text-left font-semibold whitespace-normal`}
                    >
                      {satir.GrupAdi}
                      <LuChevronRight size={12} className="shrink-0 opacity-50" />
                    </button>
                  </td>
                  <td className="py-2.5 pl-2 text-right text-xs font-medium tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.EkipmanDrilldown)}
                      title={`${satir.GrupAdi} — ${t("yonetimPaneli.grup.ekipmanSayisi")}`}
                      className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
                    >
                      {sayi(satir.EkipmanSayisi, dil)}
                    </button>
                  </td>
                  <td className="py-2.5 pl-2 text-right text-xs font-medium tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.CalismaDrilldown)}
                      title={`${satir.GrupAdi} — ${t("yonetimPaneli.grup.toplamCalismaSuresi")}`}
                      className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
                    >
                      {saat(satir.ToplamCalismaSaat)}
                    </button>
                  </td>
                  <td className="py-2.5 pl-2 text-right tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.KullanimDrilldown)}
                      title={oranIpucu(satir)}
                      className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
                    >
                      <OranHucresi oran={satir.KullanimOraniYuzde} dil={dil} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 text-xs font-bold text-(--yp-on)">
                <td className="py-2.5 pr-2">{t("yonetimPaneli.genelToplam")}</td>
                <td className="py-2.5 pl-2 text-right tabular-nums">{sayi(toplamEkipman, dil)}</td>
                <td className="py-2.5 pl-2 text-right tabular-nums">{saat(toplamSaat)}</td>
                <td className="py-2.5 pl-2 text-right tabular-nums">—</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Panel>
  );
}

GrupKullanimPerformansi.propTypes = {
  veri: PropTypes.shape({ KullanimGruplari: PropTypes.arrayOf(PropTypes.object).isRequired }).isRequired,
};
