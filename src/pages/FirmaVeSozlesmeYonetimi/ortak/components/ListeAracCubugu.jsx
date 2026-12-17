import React from "react";
import PropTypes from "prop-types";
import { useTranslation } from "react-i18next";
import { LuChevronRight, LuDownload, LuFilter, LuPlus } from "react-icons/lu";
import SeciliIslemMenusu from "./SeciliIslemMenusu";

/** Liste kartının üst satırı: Filtreler düğmesi; İndir, seçili kayıt işlemleri ve Ekle. */
export default function ListeAracCubugu({ filtreAcik, filtreVar, onFiltre, onIndir, indiriliyor, seciliSayisi, menuOgeleri, onMenu, onEkle, ekDugmeler }) {
  const { t } = useTranslation();
  return (
    <div className="fs-list-toolbar">
      <button type="button" className={`fs-button ${filtreAcik ? "fs-filter-open" : ""}`} onClick={onFiltre}>
        <LuFilter size={15} />
        {t("firmaSozlesme.filtreler")}
        {filtreVar && <span className="fs-filter-dot" />}
        <LuChevronRight className={filtreAcik ? "fs-rotated" : ""} size={13} />
      </button>
      <div className="fs-toolbar-actions">
        {ekDugmeler}
        <button type="button" className="fs-button" onClick={onIndir} disabled={indiriliyor}>
          <LuDownload size={15} />
          <span>{t("firmaSozlesme.indir")}</span>
        </button>
        <SeciliIslemMenusu seciliSayisi={seciliSayisi} ogeler={menuOgeleri} onSec={onMenu} />
        <button type="button" className="fs-button fs-primary" onClick={onEkle}>
          <LuPlus size={17} />
          {t("firmaSozlesme.ekle")}
        </button>
      </div>
    </div>
  );
}

ListeAracCubugu.propTypes = {
  filtreAcik: PropTypes.bool.isRequired,
  filtreVar: PropTypes.bool.isRequired,
  onFiltre: PropTypes.func.isRequired,
  onIndir: PropTypes.func.isRequired,
  indiriliyor: PropTypes.bool.isRequired,
  seciliSayisi: PropTypes.number.isRequired,
  menuOgeleri: PropTypes.arrayOf(PropTypes.object).isRequired,
  onMenu: PropTypes.func.isRequired,
  onEkle: PropTypes.func.isRequired,
  ekDugmeler: PropTypes.node,
};
