import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuAlertCircle, LuAlertTriangle, LuChevronRight } from "react-icons/lu";
import { sayi } from "../formatlayicilar";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";
import { seviye } from "./detay/detayOrtak";

const SEVIYELER = {
  uyari: { ikon: LuAlertTriangle, ikonRengi: "text-(--yp-uyari)", rozet: "bg-(--yp-uyari-soft) text-(--yp-uyari-on)" },
  kritik: { ikon: LuAlertCircle, ikonRengi: "text-(--yp-kritik)", rozet: "bg-(--yp-kritik-soft) text-(--yp-kritik)" },
};

/** Kontrol Kod'u -> acilan detay turu. */
const DETAY_TURLERI = {
  calismayanEkipman: "calismayanEkipmanlar",
  tekrarlayanAriza: "tekrarlayanArizalar",
  bakimiGeciken: "bakimiGecikenler",
  yuksekYakitTuketimi: "yuksekYakitTuketenler",
  kritikStok: "kritikStoklar",
  sayaciGuncellenmeyen: "sayaciGuncellenmeyenler",
  acikIsEmri: "acikIsEmirleri",
};

/** Mudahale gerektiren operasyonel kontrol basliklari ve kayit sayilari; etiket ve esik metni Kod'a gore cevrilir. */
export default function OperasyonelKontrolOzeti({ kontroller }) {
  const { t, i18n } = useTranslation();
  const { detayAc } = useDetay();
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
          const durumSeviyesi = SEVIYELER[kontrol.Seviye] || SEVIYELER.uyari;
          const Ikon = durumSeviyesi.ikon;
          return (
            <li key={kontrol.Kod}>
              <button
                type="button"
                onClick={() =>
                  detayAc(
                    seviye(
                      DETAY_TURLERI[kontrol.Kod],
                      { k: `yonetimPaneli.kontrol.${kontrol.Kod}` },
                      {},
                      { k: `yonetimPaneli.kontrol.${kontrol.Kod}Esik`, d: { esik: kontrol.Esik } }
                    )
                  )
                }
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm font-medium whitespace-normal transition-colors hover:bg-(--yp-yuzey) focus-visible:ring-2 focus-visible:ring-(--yp-marka) focus-visible:outline-none"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Ikon size={16} className={`shrink-0 ${durumSeviyesi.ikonRengi}`} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold whitespace-normal text-(--yp-on) transition-colors group-hover:text-(--yp-marka)">{etiket(kontrol)}</div>
                    <div className="text-[10px] text-(--yp-soluk)">{esik(kontrol)}</div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`inline-flex min-w-[28px] items-center justify-center rounded-md px-2 py-0.5 text-xs font-bold tabular-nums ${durumSeviyesi.rozet}`}>
                    {sayi(kontrol.Adet, i18n.language)}
                  </span>
                  <LuChevronRight size={16} className="text-(--yp-soluk)/50 transition-all group-hover:translate-x-0.5 group-hover:text-(--yp-marka)" />
                </div>
              </button>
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
