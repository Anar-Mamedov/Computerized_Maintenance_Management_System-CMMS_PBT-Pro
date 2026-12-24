import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuCalendarClock, LuFileText, LuFuel, LuPackage, LuTimerOff, LuTruck, LuWrench } from "react-icons/lu";
import { AktarimDugmeleri, CerceveliDugme, aktarimSekli } from "./detayOrtak";
import useDetayBicim from "./useDetayBicim";

const MARKA_IKON = "bg-(--yp-marka-soft) text-(--yp-marka)";
const KRITIK_IKON = "bg-(--yp-kritik-soft) text-(--yp-kritik)";

/** Kart turu -> ikon ve ust etiket (`yonetimPaneli.detay.kart.<etiket>`); `aktarim` varsa Excel / Yazdir dugmeleri gosterilir. */
const KART_TURLERI = {
  EKIPMAN_KARTI: { ikon: LuTruck, ikonSinifi: "bg-(--yp-lacivert) text-(--yp-lacivert-on)", etiket: "ekipmanKarti" },
  YAKIT_FISI_KARTI: { ikon: LuFuel, ikonSinifi: MARKA_IKON, etiket: "yakitFisi" },
  ISEMRI_DETAY_KARTI: { ikon: LuWrench, ikonSinifi: MARKA_IKON, etiket: "isEmriKaydi", aktarim: true },
  MALZEME_CIKIS_KARTI: { ikon: LuPackage, ikonSinifi: MARKA_IKON, etiket: "malzemeCikisFisi" },
  DURUS_DETAY_KARTI: { ikon: LuTimerOff, ikonSinifi: MARKA_IKON, etiket: "durusKaydi", aktarim: true },
  PBAKIM_DETAY_KARTI: { ikon: LuCalendarClock, ikonSinifi: KRITIK_IKON, etiket: "periyodikBakimPlani" },
};

/** GetDrilldown'in "detail_card" yaniti: ust bant (durum rozetiyle), alan kutulari ve sonraki seviyelere gecis dugmeleri. */
export default function KayitKarti({ veri, tur, baslik, onIlerle, aktarim }) {
  const { t } = useTranslation();
  const { degerMetni } = useDetayBicim();
  const kart = KART_TURLERI[tur];
  const Ikon = kart?.ikon ?? LuFileText;
  const { Fields: alanlar, Actions: eylemler } = veri;
  const durum = alanlar.find((alan) => alan.Type === "badge" && alan.Value);

  return (
    <div className="space-y-4 overflow-y-auto">
      {kart?.aktarim && <AktarimDugmeleri aktarim={aktarim} />}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--yp-cizgi) bg-(--yp-yuzey) p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${kart?.ikonSinifi ?? MARKA_IKON}`}>
            <Ikon size={16} />
          </div>
          <div className="min-w-0">
            {kart && <div className="font-mono text-xs text-(--yp-soluk)">{t(`yonetimPaneli.detay.kart.${kart.etiket}`)}</div>}
            <h3 className="text-base font-bold text-(--yp-on)">{baslik}</h3>
          </div>
        </div>
        {durum && (
          <span className="rounded-md border border-(--yp-cizgi) bg-white px-2.5 py-1 text-xs font-semibold text-(--yp-on)" title={durum.Label}>
            {degerMetni(durum.Value, durum.Type)}
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {alanlar
          .filter((alan) => alan !== durum)
          .map((alan) => (
            <div key={alan.Label} className="rounded-md border border-(--yp-cizgi) bg-(--yp-yuzey) px-3 py-2">
              <div className="text-[10px] font-semibold tracking-wider text-(--yp-soluk) uppercase">{alan.Label}</div>
              <div className="mt-0.5 text-xs font-semibold break-words text-(--yp-on) tabular-nums">{degerMetni(alan.Value, alan.Type)}</div>
            </div>
          ))}
      </div>
      {eylemler?.length > 0 && (
        <div className="space-y-2 border-t border-(--yp-cizgi) pt-2">
          {tur === "EKIPMAN_KARTI" && <h4 className="text-xs font-bold text-(--yp-on)">{t("yonetimPaneli.detay.kart.iliskiliHareketler")}</h4>}
          <div className="flex flex-wrap gap-2">
            {eylemler.map((eylem) => (
              <CerceveliDugme key={eylem.Label} onClick={() => onIlerle(eylem.NextDrilldown)}>
                {eylem.Label}
              </CerceveliDugme>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

KayitKarti.propTypes = {
  veri: PropTypes.shape({
    Fields: PropTypes.arrayOf(PropTypes.object).isRequired,
    Actions: PropTypes.arrayOf(PropTypes.object),
  }).isRequired,
  tur: PropTypes.string.isRequired,
  baslik: PropTypes.string.isRequired,
  onIlerle: PropTypes.func.isRequired,
  aktarim: aktarimSekli.isRequired,
};
