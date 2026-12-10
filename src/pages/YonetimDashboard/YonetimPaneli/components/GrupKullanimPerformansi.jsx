import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight } from "react-icons/lu";
import { sayi, yuzde } from "../formatlayicilar";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";

const HUCRE = "yp-hucre inline-flex h-auto p-0 text-xs";

function OranHucresi({ oran, dil }) {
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
  oran: PropTypes.number.isRequired,
  dil: PropTypes.string.isRequired,
};

/** Ekipman grubu bazinda toplam calisma suresi ve kullanim orani. */
export default function GrupKullanimPerformansi({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const { Satirlar, Toplam } = veri;
  const saat = (deger) => t("yonetimPaneli.saatDegeri", { deger: sayi(deger, dil) });
  const { detayAc } = useDetay();
  // Grup satirindan (GrupID'li) ya da genel toplamdan (tum gruplar) acilan detaylar.
  const ac = (satir, ad, tur, anahtar) =>
    detayAc(seviye(tur, baslik(anahtar, { grup: ad }), { ...(satir.GrupID ? { GrupID: satir.GrupID } : {}), ...(tur === "ekipmanListesi" ? { SadeceAktif: true } : {}) }));
  const basliklar = [
    t("yonetimPaneli.grup.ekipmanGrubu"),
    t("yonetimPaneli.grup.ekipmanSayisi"),
    t("yonetimPaneli.grup.toplamCalismaSuresi"),
    t("yonetimPaneli.grup.kullanimOrani"),
  ];

  const aktarim = () => ({
    basliklar,
    satirlar: [
      ...Satirlar.map((satir) => [satir.GrupAdi, sayi(satir.EkipmanSayisi, dil), saat(satir.CalismaSaati), yuzde(satir.KullanimOrani, dil)]),
      [t("yonetimPaneli.genelToplam"), sayi(Toplam.EkipmanSayisi, dil), saat(Toplam.CalismaSaati), yuzde(Toplam.KullanimOrani, dil)],
    ],
  });

  const satirHucreleri = (satir, ad) => (
    <>
      <td className="py-2.5 pr-2">
        <button
          type="button"
          onClick={() => ac(satir, ad, "ekipmanListesi", "grupEkipmanlari")}
          className={`${HUCRE} items-center justify-start gap-2 text-left font-semibold whitespace-normal`}
        >
          {ad}
          <LuChevronRight size={12} className="shrink-0 opacity-50" />
        </button>
      </td>
      <td className="py-2.5 pl-2 text-right text-xs font-medium tabular-nums">
        <button
          type="button"
          onClick={() => ac(satir, ad, "ekipmanListesi", "grupEkipmanlari")}
          title={`${ad} — ${t("yonetimPaneli.grup.ekipmanSayisi")}`}
          className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
        >
          {sayi(satir.EkipmanSayisi, dil)}
        </button>
      </td>
      <td className="py-2.5 pl-2 text-right text-xs font-medium tabular-nums">
        <button
          type="button"
          onClick={() => ac(satir, ad, "grupCalismaSureleri", "grupCalisma")}
          title={`${ad} — ${t("yonetimPaneli.grup.toplamCalismaSuresi")}`}
          className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
        >
          {saat(satir.CalismaSaati)}
        </button>
      </td>
      <td className="py-2.5 pl-2 text-right tabular-nums">
        <button
          type="button"
          onClick={() => ac(satir, ad, "kullanimAnalizi", "grupKullanim")}
          title={`${ad} — ${t("yonetimPaneli.grup.kullanimOrani")}`}
          className={`${HUCRE} max-w-full flex-col items-end gap-1 font-medium`}
        >
          <OranHucresi oran={satir.KullanimOrani} dil={dil} />
        </button>
      </td>
    </>
  );

  return (
    <Panel baslik={t("yonetimPaneli.grup.kullanimBaslik")} altBaslik={t("yonetimPaneli.grup.kullanimAltBaslik")} bilgiKodu="grupKullanim" aktarim={aktarim} sinif="h-full">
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
            {Satirlar.map((satir) => (
              <tr key={satir.GrupID} className="border-b border-(--yp-cizgi)/70 text-(--yp-on) hover:bg-(--yp-yuzey)">
                {satirHucreleri(satir, satir.GrupAdi)}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 font-bold text-(--yp-on)">{satirHucreleri(Toplam, t("yonetimPaneli.genelToplam"))}</tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}

GrupKullanimPerformansi.propTypes = {
  veri: PropTypes.shape({
    Satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
    Toplam: PropTypes.object.isRequired,
  }).isRequired,
};
