import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuAlertCircle, LuAlertTriangle } from "react-icons/lu";
import { sayi } from "../formatlayicilar";
import Panel from "./Panel";

const SEVIYELER = {
  uyari: { ikon: LuAlertTriangle, ikonRengi: "text-(--yp-uyari)", rozet: "bg-(--yp-uyari-soft) text-(--yp-uyari-on)" },
  kritik: { ikon: LuAlertCircle, ikonRengi: "text-(--yp-kritik)", rozet: "bg-(--yp-kritik-soft) text-(--yp-kritik)" },
};

/** Mudahale gerektiren operasyonel kontrol basliklari ve kayit sayilari; etiket ve esik metni Kod'a gore cevrilir. */
export default function OperasyonelKontrolOzeti({ kontroller }) {
  const { t, i18n } = useTranslation();
  const etiket = (kontrol) => t(`yonetimPaneli.kontrol.${kontrol.Kod}`);
  const esik = (kontrol) => t(`yonetimPaneli.kontrol.${kontrol.Kod}Esik`, { esik: kontrol.Esik });

  const aktarim = () => ({
    basliklar: [t("yonetimPaneli.kontrol.kontrolBasligi"), t("yonetimPaneli.kontrol.esik"), t("yonetimPaneli.adet")],
    satirlar: kontroller.map((kontrol) => [etiket(kontrol), esik(kontrol), sayi(kontrol.Adet, i18n.language)]),
  });

  return (
    <Panel
      baslik={t("yonetimPaneli.kontrol.baslik")}
      altBaslik={t("yonetimPaneli.kontrol.altBaslik", { adet: kontroller.length })}
      bilgiKodu="kontrolOzeti"
      aktarim={aktarim}
      sinif="h-full"
      govdeSinifi="flex-1 px-5 py-4"
    >
      <ul className="m-0 list-none divide-y divide-(--yp-cizgi)/70 p-0">
        {kontroller.map((kontrol) => {
          const seviye = SEVIYELER[kontrol.Seviye] || SEVIYELER.uyari;
          const Ikon = seviye.ikon;
          return (
            <li key={kontrol.Kod}>
              <div className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-(--yp-yuzey)">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Ikon size={16} className={`shrink-0 ${seviye.ikonRengi}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-(--yp-on)">{etiket(kontrol)}</div>
                    <div className="text-[10px] text-(--yp-soluk)">{esik(kontrol)}</div>
                  </div>
                </div>
                <span className={`inline-flex min-w-[28px] shrink-0 items-center justify-center rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${seviye.rozet}`}>
                  {sayi(kontrol.Adet, i18n.language)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

OperasyonelKontrolOzeti.propTypes = {
  kontroller: PropTypes.arrayOf(
    PropTypes.shape({
      Kod: PropTypes.string.isRequired,
      Adet: PropTypes.number.isRequired,
      Seviye: PropTypes.oneOf(["uyari", "kritik"]).isRequired,
      Esik: PropTypes.number,
    })
  ).isRequired,
};
