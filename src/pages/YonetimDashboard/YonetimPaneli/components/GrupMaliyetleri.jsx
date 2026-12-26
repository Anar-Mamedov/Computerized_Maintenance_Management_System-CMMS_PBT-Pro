import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight } from "react-icons/lu";
import { useProgramParaBirimi } from "../../../../hooks/useParaBirimi";
import { sayi, tutar, yuzde } from "../formatlayicilar";
import { buyuktenKucuge, gosterilecekSatirlar } from "../panelSatirlari";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";

/** Ekipman grubu bazinda toplam gider ve toplam icindeki pay; gideri en yuksek gruplar kartta, tamami tam ekranda. */
export default function GrupMaliyetleri({ veri }) {
  const { t, i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useProgramParaBirimi();
  const { MaliyetToplamEkipman, MaliyetGenelToplam } = veri;
  const gruplar = buyuktenKucuge(veri.MaliyetGruplari, "ToplamGider");
  const toplamPay = MaliyetGenelToplam > 0 ? 100 : 0;
  const para = (deger) => tutar(deger, dil, paraBirimi);
  const { detayAc } = useDetay();

  const aktarim = (bicim) => ({
    basliklar: [t("yonetimPaneli.grup.ekipmanGrubu"), t("yonetimPaneli.grup.ekipmanSayisi"), t("yonetimPaneli.grup.toplamGider"), t("yonetimPaneli.grup.pay")],
    satirlar: [
      ...gruplar.map((satir) => [satir.GrupAdi, bicim.sayi(satir.EkipmanSayisi), bicim.tutar(satir.ToplamGider), bicim.yuzde(satir.PayYuzde)]),
      [t("yonetimPaneli.toplam"), bicim.sayi(MaliyetToplamEkipman), bicim.tutar(MaliyetGenelToplam), bicim.yuzde(toplamPay)],
    ],
  });

  return (
    <Panel
      baslik={t("yonetimPaneli.grup.maliyetBaslik")}
      altBaslik={t("yonetimPaneli.grup.maliyetAltBaslik")}
      bilgiKodu="grupMaliyetleri"
      aktarim={aktarim}
      tumunuIncele={t("yonetimPaneli.grup.tumunuIncele")}
    >
      {(tamEkranda) => (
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
              {gosterilecekSatirlar(gruplar, tamEkranda).map((satir, sira) => (
                <tr key={`grup-${sira}`} className="hover:bg-(--yp-yuzey)">
                  <td className="py-2.5 pr-2">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.GiderDrilldown)}
                      className="yp-hucre -ml-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-left font-semibold text-(--yp-on)"
                    >
                      <span>{satir.GrupAdi}</span>
                      <LuChevronRight size={12} className="opacity-50" />
                    </button>
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.EkipmanDrilldown)}
                      title={t("yonetimPaneli.grup.ipucu.ekipmanlar", { grup: satir.GrupAdi })}
                      className="yp-hucre px-1.5 py-0.5 font-medium text-(--yp-soluk)"
                    >
                      {sayi(satir.EkipmanSayisi, dil)}
                    </button>
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.GiderDrilldown)}
                      title={t("yonetimPaneli.grup.ipucu.hareketler", { grup: satir.GrupAdi })}
                      className="yp-hucre px-1.5 py-0.5 font-semibold text-(--yp-on)"
                    >
                      {para(satir.ToplamGider)}
                    </button>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => detayAc(satir.GiderDrilldown)}
                      title={t("yonetimPaneli.grup.ipucu.pay", { grup: satir.GrupAdi })}
                      className="yp-hucre ml-auto inline-flex flex-col items-end gap-1 p-0 text-xs"
                    >
                      <span className="font-medium text-(--yp-on) tabular-nums">{yuzde(satir.PayYuzde, dil)}</span>
                      <span className="block h-1.5 w-20 overflow-hidden rounded-full bg-(--yp-muted)">
                        <span className="block h-full rounded-full bg-(--yp-marka)" style={{ width: `${Math.min(100, satir.PayYuzde)}%` }} />
                      </span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-(--yp-cizgi) bg-(--yp-yuzey)/60 font-bold text-(--yp-on)">
                <td className="py-2.5 pl-1">{t("yonetimPaneli.toplam")}</td>
                <td className="py-2.5 text-right tabular-nums">{sayi(MaliyetToplamEkipman, dil)}</td>
                <td className="py-2.5 text-right tabular-nums">{para(MaliyetGenelToplam)}</td>
                <td className="py-2.5 text-right tabular-nums">{yuzde(toplamPay, dil)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Panel>
  );
}

GrupMaliyetleri.propTypes = {
  veri: PropTypes.shape({
    MaliyetGruplari: PropTypes.arrayOf(PropTypes.object).isRequired,
    MaliyetToplamEkipman: PropTypes.number,
    MaliyetGenelToplam: PropTypes.number,
  }).isRequired,
};
