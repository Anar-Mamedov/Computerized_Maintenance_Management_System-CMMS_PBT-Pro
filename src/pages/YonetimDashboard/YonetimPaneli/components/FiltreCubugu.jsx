import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { LuArrowLeftRight } from "react-icons/lu";
import DonemSecici from "./DonemSecici";
import LokasyonSecici from "./LokasyonSecici";

/**
 * Lokasyon ve donem filtreleri; sagda karsilastirma donemi. Karsilastirmayi backend yaptigi icin onun kullandigi tarihler
 * (`karsilastirmaDonemi`, KPI yanitindaki Donem) gosterilir; yanit gelene kadar secili doneme gore hesaplanan aralik yazilir.
 */
export default function FiltreCubugu({ lokasyonlar, seciliLokasyonlar, onLokasyonlarDegisti, donem, karsilastirmaDonemi, onDonemDegisti }) {
  const { t } = useTranslation();
  const karsilastirma = t(`yonetimPaneli.karsilastirmaMetni.${donem.donem}`, {
    baslangic: dayjs(karsilastirmaDonemi?.OncekiBaslangicTarihi ?? donem.oncekiBaslangic).format("L"),
    bitis: dayjs(karsilastirmaDonemi?.OncekiBitisTarihi ?? donem.oncekiBitis).format("L"),
    gun: karsilastirmaDonemi?.OncekiGunSayisi ?? donem.gunSayisi,
  });

  return (
    <div className="yp-kart flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        <LokasyonSecici lokasyonlar={lokasyonlar} seciliIds={seciliLokasyonlar} onDegisti={onLokasyonlarDegisti} />
        <DonemSecici donem={donem} onDegisti={onDonemDegisti} />
      </div>
      <div className="flex items-center gap-1.5 text-[11px] text-(--yp-soluk)">
        <LuArrowLeftRight size={14} className="shrink-0" />
        <span>{t("yonetimPaneli.karsilastirma")}:</span>
        <span className="font-medium text-(--yp-on) tabular-nums">{karsilastirma}</span>
      </div>
    </div>
  );
}

FiltreCubugu.propTypes = {
  lokasyonlar: PropTypes.array.isRequired,
  seciliLokasyonlar: PropTypes.arrayOf(PropTypes.number).isRequired,
  onLokasyonlarDegisti: PropTypes.func.isRequired,
  donem: PropTypes.shape({
    donem: PropTypes.string.isRequired,
    oncekiBaslangic: PropTypes.object.isRequired,
    oncekiBitis: PropTypes.object.isRequired,
    gunSayisi: PropTypes.number.isRequired,
  }).isRequired,
  karsilastirmaDonemi: PropTypes.shape({
    OncekiBaslangicTarihi: PropTypes.string,
    OncekiBitisTarihi: PropTypes.string,
    OncekiGunSayisi: PropTypes.number,
  }),
  onDonemDegisti: PropTypes.func.isRequired,
};
