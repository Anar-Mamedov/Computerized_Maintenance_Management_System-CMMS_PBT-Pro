import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { litre, tarihSaat, yuzde } from "../../bicim";
import { tankDurumu } from "../../veri/lokasyonHesaplari";
import { UyariIkonu } from "../ikonlar";
import Rozet from "../Rozet";
import KayitBaglantisi from "./KayitBaglantisi";

const DURUM_TONLARI = { normal: "basari", kritik: "tehlike", asildi: "tehlike", tanimsiz: "uyari" };

/** Tank çizimi: doluluk oranı kadar dolu, kesikli çizgi kritik miktarı gösterir. Kapasite tanımsızsa taralıdır. */
function TankCizimi({ oran, durum, kritikOrani }) {
  const { t, i18n } = useTranslation();
  const etiket = oran === null ? t("lokasyonlarDemo.tank.dolulukYok") : t("lokasyonlarDemo.tank.doluluk", { oran: yuzde(oran, i18n.language) });
  return (
    <div className="relative h-40 w-[88px] shrink-0 overflow-hidden rounded-[25.6px] border-2 bg-(--ld-muted)" role="img" aria-label={etiket}>
      {oran === null ? (
        <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_6px,var(--ld-cizgi)_6px_7px)]" />
      ) : (
        <div
          className={`absolute inset-x-0 bottom-0 transition-[height] ${durum === "normal" ? "bg-(--ld-basari-dolu)" : "bg-(--ld-tehlike)"}`}
          style={{ height: `${Math.min(oran, 100)}%` }}
        />
      )}
      {kritikOrani !== null && oran !== null && (
        <div className="absolute inset-x-0 border-t border-dashed border-(--ld-tehlike)" style={{ bottom: `${Math.min(kritikOrani, 100)}%` }} />
      )}
      <div className="absolute inset-0 grid place-items-center">
        <span className="rounded-[4px] bg-(--ld-kart)/90 px-1.5 py-0.5 text-sm font-extrabold tabular-nums shadow-xs">{oran === null ? "—" : yuzde(oran, i18n.language)}</span>
      </div>
    </div>
  );
}

TankCizimi.propTypes = { oran: PropTypes.number, durum: PropTypes.string.isRequired, kritikOrani: PropTypes.number };

function BilgiSatiri({ etiket, deger }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t py-1.5 first:border-t-0">
      <dt className="shrink-0 whitespace-nowrap text-(--ld-soluk)">{etiket}</dt>
      <dd className="text-right font-semibold tabular-nums">{deger}</dd>
    </div>
  );
}

BilgiSatiri.propTypes = { etiket: PropTypes.string.isRequired, deger: PropTypes.string.isRequired };

export default function TankKarti({ tank }) {
  const { t, i18n } = useTranslation();
  const { kod, ad, yakitTipi, kapasite, mevcut, kritikMiktar, sonHareketTarihi, sonHareket } = tank;
  const { oran, kalan, durum } = tankDurumu(tank);
  const kritikOrani = kapasite && kritikMiktar !== null ? (kritikMiktar / kapasite) * 100 : null;
  const miktar = (deger) => (deger === null ? t("lokasyonlarDemo.tank.tanimliDegil") : litre(deger, i18n.language));

  return (
    <article className="flex gap-5 rounded-md border bg-(--ld-kart) p-4" aria-label={`${kod} ${ad}`}>
      <TankCizimi oran={oran} durum={durum} kritikOrani={kritikOrani} />
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <KayitBaglantisi tur={t("lokasyonlarDemo.tank.kart")} kod={kod} />
            <h4 className="truncate text-sm font-bold">{ad}</h4>
            <p className="text-xs text-(--ld-soluk)">{t("lokasyonlarDemo.tank.yakitTipi", { tip: yakitTipi })}</p>
          </div>
          <Rozet ton={DURUM_TONLARI[durum]}>{t(`lokasyonlarDemo.tank.durum.${durum}`)}</Rozet>
        </div>
        <dl>
          <BilgiSatiri etiket={t("lokasyonlarDemo.tank.mevcut")} deger={litre(mevcut, i18n.language)} />
          <BilgiSatiri etiket={t("lokasyonlarDemo.tank.kapasite")} deger={miktar(kapasite)} />
          <BilgiSatiri etiket={t("lokasyonlarDemo.tank.kalan")} deger={kalan === null ? "—" : litre(kalan, i18n.language)} />
          <BilgiSatiri etiket={t("lokasyonlarDemo.tank.kritikMiktar")} deger={miktar(kritikMiktar)} />
          <BilgiSatiri etiket={t("lokasyonlarDemo.tank.sonHareket")} deger={`${tarihSaat(sonHareketTarihi)} · ${sonHareket}`} />
        </dl>
        {durum === "asildi" && (
          <p role="alert" className="mt-2 flex items-start gap-1.5 rounded-[4px] bg-(--ld-tehlike-soft) px-2 py-1.5 text-xs font-semibold text-(--ld-tehlike)">
            <UyariIkonu className="mt-px h-3.5 w-3.5 shrink-0" />
            {t("lokasyonlarDemo.tank.asildiUyarisi", { miktar: litre(mevcut - kapasite, i18n.language) })}
          </p>
        )}
        {durum === "tanimsiz" && (
          <p className="mt-2 flex items-start gap-1.5 rounded-[4px] bg-(--ld-uyari-soft) px-2 py-1.5 text-xs font-semibold text-(--ld-uyari)">
            <UyariIkonu className="mt-px h-3.5 w-3.5 shrink-0" />
            {t("lokasyonlarDemo.tank.tanimsizUyarisi")}
          </p>
        )}
      </div>
    </article>
  );
}

TankKarti.propTypes = { tank: PropTypes.object.isRequired };
