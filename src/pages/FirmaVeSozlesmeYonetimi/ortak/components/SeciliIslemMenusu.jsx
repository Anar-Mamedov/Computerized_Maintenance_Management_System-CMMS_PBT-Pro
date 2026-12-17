import React from "react";
import PropTypes from "prop-types";
import { Dropdown } from "antd";
import { useTranslation } from "react-i18next";
import { LuMoreVertical } from "react-icons/lu";

/**
 * Seçili kayıt sayısını gösteren yeşil düğme ve açılan işlem menüsü (tasarımdaki selection-button).
 * Hiç kayıt seçili değilse düğme pasiftir.
 */
export default function SeciliIslemMenusu({ seciliSayisi, ogeler, onSec }) {
  const { t } = useTranslation();
  return (
    <Dropdown trigger={["click"]} placement="bottomRight" disabled={seciliSayisi === 0} rootClassName="fs-tokenlar fs-dropdown" menu={{ items: ogeler, onClick: ({ key }) => onSec(key) }}>
      <button type="button" className="fs-selection-button" disabled={seciliSayisi === 0} aria-label={t("firmaSozlesme.seciliIslemler", { sayi: seciliSayisi })}>
        <span>{seciliSayisi}</span>
        <LuMoreVertical size={16} />
      </button>
    </Dropdown>
  );
}

SeciliIslemMenusu.propTypes = {
  seciliSayisi: PropTypes.number.isRequired,
  ogeler: PropTypes.arrayOf(PropTypes.object).isRequired,
  onSec: PropTypes.func.isRequired,
};
