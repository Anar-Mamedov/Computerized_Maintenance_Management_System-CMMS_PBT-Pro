import React from "react";
import PropTypes from "prop-types";
import { Dropdown } from "antd";
import { useTranslation } from "react-i18next";
import { sayi } from "../bicim";
import { SAYI_KOLONLARI } from "../kolonlar";
import { AsagiOkIkonu, KonumIkonu, SagOkIkonu } from "./ikonlar";
import SecimKutusu from "./SecimKutusu";

const SEVIYE_GIRINTISI = 20;

/** Ağaç tablosunun satırı. Sağ tıkta `menuOgeleri` açılır. */
export default function LokasyonSatiri({ satir, adetler, secili, menuOgeleri, onMenuAcildi, onSec, onAcKapat, onGuncelle, onDetay }) {
  const { t, i18n } = useTranslation();
  const { lokasyon, seviye, altVar, acik } = satir;
  const { ad, aktif } = lokasyon;

  return (
    <Dropdown trigger={["contextMenu"]} menu={{ items: menuOgeleri }} overlayClassName="ld-tokenlar ld-menu" onOpenChange={(acildi) => acildi && onMenuAcildi()}>
      <tr className={`border-b ${secili ? "bg-(--ld-vurgu)/60" : ""} hover:bg-(--ld-muted)/50`}>
        <td className="py-3 pl-3">
          <SecimKutusu secili={secili} etiket={t("lokasyonlarDemo.satirSec", { ad })} onDegisti={onSec} />
        </td>
        <td className="px-2 py-3">
          <div className="flex items-center gap-2 whitespace-nowrap" style={{ paddingLeft: seviye * SEVIYE_GIRINTISI }}>
            {altVar ? (
              <button
                type="button"
                onClick={onAcKapat}
                aria-expanded={acik}
                aria-label={t(acik ? "lokasyonlarDemo.altlariKapat" : "lokasyonlarDemo.altlariAc", { ad })}
                className="grid h-5 w-5 shrink-0 place-items-center rounded-[4px] text-(--ld-soluk) hover:bg-(--ld-muted) hover:text-(--ld-on)"
              >
                {acik ? <AsagiOkIkonu className="h-3.5 w-3.5" /> : <SagOkIkonu className="h-3.5 w-3.5" />}
              </button>
            ) : (
              <span className="w-5 shrink-0" />
            )}
            <KonumIkonu className={`h-4 w-4 shrink-0 ${seviye === 0 ? "text-(--ld-ana)" : "text-(--ld-alt-konum)"}`} kalinlik={1.6} />
            <button
              type="button"
              onClick={onGuncelle}
              title={t("lokasyonlarDemo.kaydiGuncelle")}
              className={`rounded-sm text-left font-semibold hover:text-(--ld-ana) hover:underline focus-visible:text-(--ld-ana) focus-visible:underline focus-visible:outline-hidden ${
                aktif ? "" : "text-(--ld-soluk) line-through"
              }`}
            >
              {ad}
            </button>
          </div>
        </td>
        {SAYI_KOLONLARI.map((kolon) => {
          const adet = sayi(adetler[kolon], i18n.language);
          return (
            <td key={kolon} className="px-4 py-3 text-right">
              <button
                type="button"
                onClick={() => onDetay(kolon)}
                aria-label={`${ad} – ${t(`lokasyonlarDemo.kolon.${kolon}`)}: ${adet}`}
                className="rounded-sm px-1 text-(--ld-bilgi) tabular-nums hover:underline focus-visible:underline focus-visible:outline-hidden"
              >
                {adet}
              </button>
            </td>
          );
        })}
      </tr>
    </Dropdown>
  );
}

LokasyonSatiri.propTypes = {
  satir: PropTypes.shape({ lokasyon: PropTypes.object.isRequired, seviye: PropTypes.number.isRequired, altVar: PropTypes.bool.isRequired, acik: PropTypes.bool.isRequired })
    .isRequired,
  adetler: PropTypes.objectOf(PropTypes.number).isRequired,
  secili: PropTypes.bool.isRequired,
  menuOgeleri: PropTypes.arrayOf(PropTypes.object).isRequired,
  onMenuAcildi: PropTypes.func.isRequired,
  onSec: PropTypes.func.isRequired,
  onAcKapat: PropTypes.func.isRequired,
  onGuncelle: PropTypes.func.isRequired,
  onDetay: PropTypes.func.isRequired,
};
