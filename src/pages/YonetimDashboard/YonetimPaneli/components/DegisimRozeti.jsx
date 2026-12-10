import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuMinus, LuTrendingDown, LuTrendingUp } from "react-icons/lu";
import { degisimYonu, isaretliYuzde } from "../formatlayicilar";

const IKONLAR = { artis: LuTrendingUp, azalis: LuTrendingDown, notr: LuMinus };
const TONLAR = {
  iyi: "bg-(--yp-basari-soft) text-(--yp-basari)",
  kotu: "bg-(--yp-kritik-soft) text-(--yp-kritik)",
  notr: "bg-(--yp-muted) text-(--yp-soluk)",
};

/**
 * Onceki doneme gore yuzde degisim rozeti. `artisKotu` gider gibi artisin olumsuz oldugu degerlerde
 * renkleri tersine cevirir (artis kirmizi, azalis yesil).
 */
export default function DegisimRozeti({ degisimYuzde, artisKotu = false }) {
  const { t, i18n } = useTranslation();
  const yon = degisimYonu(degisimYuzde);

  if (!yon) return <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.karsilastirmaVerisiYok")}</span>;

  const iyi = artisKotu ? yon === "azalis" : yon === "artis";
  const kotu = artisKotu ? yon === "artis" : yon === "azalis";
  const Ikon = IKONLAR[yon];

  return (
    <div className="flex items-center gap-1.5 text-[11px]">
      <span className={`inline-flex items-center gap-0.5 rounded-sm px-1.5 py-0.5 font-semibold tabular-nums ${TONLAR[iyi ? "iyi" : kotu ? "kotu" : "notr"]}`}>
        <Ikon size={12} />
        {isaretliYuzde(degisimYuzde, i18n.language)}
      </span>
      <span className="truncate text-(--yp-soluk)">{t("yonetimPaneli.oncekiDonemeGore")}</span>
    </div>
  );
}

DegisimRozeti.propTypes = {
  degisimYuzde: PropTypes.number,
  artisKotu: PropTypes.bool,
};
