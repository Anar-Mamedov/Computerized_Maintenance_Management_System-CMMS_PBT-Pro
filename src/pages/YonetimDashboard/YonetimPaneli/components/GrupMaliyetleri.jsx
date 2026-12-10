import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight } from "react-icons/lu";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { sayi, tutar, yuzde } from "../formatlayicilar";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import { baslik, seviye } from "./detay/detayOrtak";

/** Ekipman grubu bazinda toplam gider ve toplam icindeki pay. */
export default function GrupMaliyetleri({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();
  const { Satirlar, Toplam } = veri;
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const { detayAc } = useDetay();
  const hareketler = (satir) => detayAc(seviye("maliyetHareketleri", baslik("grupHareketleri", { grup: satir.GrupAdi }), { GrupID: satir.GrupID }));

  const aktarim = () => ({
    basliklar: [t("yonetimPaneli.grup.ekipmanGrubu"), t("yonetimPaneli.grup.ekipmanSayisi"), t("yonetimPaneli.grup.toplamGider"), t("yonetimPaneli.grup.pay")],
    satirlar: [
      ...Satirlar.map((satir) => [satir.GrupAdi, sayi(satir.EkipmanSayisi, dil), para(satir.ToplamGider), yuzde(satir.Pay, dil)]),
      [t("yonetimPaneli.toplam"), sayi(Toplam.EkipmanSayisi, dil), para(Toplam.ToplamGider), yuzde(Toplam.Pay, dil)],
    ],
  });

  return (
    <Panel baslik={t("yonetimPaneli.grup.maliyetBaslik")} altBaslik={t("yonetimPaneli.grup.maliyetAltBaslik")} bilgiKodu="grupMaliyetleri" aktarim={aktarim} sinif="h-full">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[440px] text-xs">
          <thead>
            <tr className="border-b border-(--yp-cizgi) text-[11px] font-semibold tracking-wider text-(--yp-soluk) uppercase">
              <th className="pb-2.5 text-left">{t("yonetimPaneli.grup.ekipmanGrubu")}</th>
              <th className="w-16 pb-2.5 text-right">
                <span className="inline-block max-w-16">{t("yonetimPaneli.grup.ekipmanSayisi")}</span>
              </th>
              <th className="w-32 pb-2.5 text-right">{t("yonetimPaneli.grup.toplamGider")}</th>
              <th className="w-20 pb-2.5 text-right">{t("yonetimPaneli.grup.pay")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--yp-cizgi)/70">
            {Satirlar.map((satir) => (
              <tr key={satir.GrupID} className="hover:bg-(--yp-yuzey)">
                <td className="py-2.5 pr-2">
                  <button
                    type="button"
                    onClick={() =>
                      detayAc(
                        seviye(
                          "maliyetKategorileri",
                          baslik("grupMaliyetleri", { grup: satir.GrupAdi }),
                          { GrupID: satir.GrupID },
                          baslik("grupMaliyetleriAlt", { adet: sayi(satir.EkipmanSayisi, dil), tutar: para(satir.ToplamGider) })
                        )
                      )
                    }
                    className="yp-hucre -ml-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-left font-semibold text-(--yp-on)"
                  >
                    <span>{satir.GrupAdi}</span>
                    <LuChevronRight size={12} className="opacity-50" />
                  </button>
                </td>
                <td className="py-2.5 text-right tabular-nums">
                  <button
                    type="button"
                    onClick={() => detayAc(seviye("ekipmanListesi", baslik("grupEkipmanlari", { grup: satir.GrupAdi }), { GrupID: satir.GrupID, SadeceAktif: true }))}
                    title={t("yonetimPaneli.grup.ipucu.ekipmanlar", { grup: satir.GrupAdi })}
                    className="yp-hucre px-1.5 py-0.5 font-medium text-(--yp-soluk)"
                  >
                    {sayi(satir.EkipmanSayisi, dil)}
                  </button>
                </td>
                <td className="py-2.5 text-right tabular-nums">
                  <button
                    type="button"
                    onClick={() => hareketler(satir)}
                    title={t("yonetimPaneli.grup.ipucu.hareketler", { grup: satir.GrupAdi })}
                    className="yp-hucre px-1.5 py-0.5 font-semibold text-(--yp-on)"
                  >
                    {para(satir.ToplamGider)}
                  </button>
                </td>
                <td className="py-2.5 pl-3 text-right">
                  <button
                    type="button"
                    onClick={() => hareketler(satir)}
                    title={t("yonetimPaneli.grup.ipucu.pay", { grup: satir.GrupAdi })}
                    className="yp-hucre ml-auto inline-flex flex-col items-end gap-1 p-0 text-xs"
                  >
                    <span className="font-medium text-(--yp-on) tabular-nums">{yuzde(satir.Pay, dil)}</span>
                    <span className="block h-1.5 w-20 overflow-hidden rounded-full bg-(--yp-muted)">
                      <span className="block h-full rounded-full bg-(--yp-marka)" style={{ width: `${Math.min(100, satir.Pay)}%` }} />
                    </span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 font-bold text-(--yp-on)">
              <td className="py-2.5 pl-1">{t("yonetimPaneli.toplam")}</td>
              <td className="py-2.5 text-right tabular-nums">{sayi(Toplam.EkipmanSayisi, dil)}</td>
              <td className="py-2.5 text-right tabular-nums">{para(Toplam.ToplamGider)}</td>
              <td className="py-2.5 text-right tabular-nums">{yuzde(Toplam.Pay, dil)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Panel>
  );
}

GrupMaliyetleri.propTypes = {
  veri: PropTypes.shape({
    Satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
    Toplam: PropTypes.object.isRequired,
  }).isRequired,
};
