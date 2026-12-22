import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuAlertCircle, LuAlertTriangle, LuChevronRight } from "react-icons/lu";
import { sayi } from "../formatlayicilar";
import Panel from "./Panel";
import { useDetay } from "./detay/DetayYoneticisi";

const SEVIYELER = {
  warning: { ikon: LuAlertTriangle, ikonRengi: "text-(--yp-uyari)", rozet: "bg-(--yp-uyari-soft) text-(--yp-uyari-on)" },
  critical: { ikon: LuAlertCircle, ikonRengi: "text-(--yp-kritik)", rozet: "bg-(--yp-kritik-soft) text-(--yp-kritik)" },
};

/** API Key'i -> ceviri anahtari (`yonetimPaneli.kontrol.<ad>` ve `<ad>Esik`). */
const CEVIRI_ADLARI = {
  CALISMAYAN_7_GUN: "calismayanEkipman",
  TEKRARLAYAN_ARIZA: "tekrarlayanAriza",
  BAKIMI_GECIKEN: "bakimiGeciken",
  NORMAL_USTU_YAKIT: "yuksekYakitTuketimi",
  KRITIK_STOK: "kritikStok",
  SAYAC_GUNCEL_DEGIL: "sayaciGuncellenmeyen",
  ACIK_ISEMRI_30_GUN: "acikIsEmri",
};

/** Esik degeri backend parametresidir ve yalnizca ThresholdText icinde gelir ("Eşik: ≥ 7 gün" -> "7"). */
const esikDegeri = (kontrol) => kontrol.ThresholdText?.match(/\d+/)?.[0] ?? "";

/** Mudahale gerektiren operasyonel kontrol basliklari ve kayit sayilari; etiket ve esik metni Key'e gore cevrilir. */
export default function OperasyonelKontrolOzeti({ kontroller }) {
  const { t, i18n } = useTranslation();
  const { detayAc } = useDetay();
  const etiket = (kontrol) => (CEVIRI_ADLARI[kontrol.Key] ? t(`yonetimPaneli.kontrol.${CEVIRI_ADLARI[kontrol.Key]}`) : kontrol.Title);
  const esik = (kontrol) => (CEVIRI_ADLARI[kontrol.Key] ? t(`yonetimPaneli.kontrol.${CEVIRI_ADLARI[kontrol.Key]}Esik`, { esik: esikDegeri(kontrol) }) : kontrol.ThresholdText);

  const aktarim = () => ({
    basliklar: [t("yonetimPaneli.kontrol.kontrolBasligi"), t("yonetimPaneli.kontrol.esik"), t("yonetimPaneli.adet")],
    satirlar: kontroller.map((kontrol) => [etiket(kontrol), esik(kontrol), sayi(kontrol.Count, i18n.language)]),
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
          const durumSeviyesi = SEVIYELER[kontrol.Severity] || SEVIYELER.warning;
          const Ikon = durumSeviyesi.ikon;
          return (
            <li key={kontrol.Key}>
              <button
                type="button"
                onClick={() => detayAc(kontrol.NextDrilldown)}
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
                    {sayi(kontrol.Count, i18n.language)}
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
      Key: PropTypes.string.isRequired,
      Title: PropTypes.string,
      ThresholdText: PropTypes.string,
      Severity: PropTypes.string,
      Count: PropTypes.number.isRequired,
      NextDrilldown: PropTypes.object,
    })
  ).isRequired,
};
