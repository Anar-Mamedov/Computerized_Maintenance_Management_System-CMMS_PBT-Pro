import React, { useState } from "react";
import PropTypes from "prop-types";
import { Dropdown } from "antd";
import { useTranslation } from "react-i18next";
import { LuMoreVertical } from "react-icons/lu";
import SilmeOnayi from "./SilmeOnayi";

/**
 * Seçili kayıt sayısını gösteren yeşil düğme ve açılan işlem menüsü (tasarımdaki selection-button).
 * Hiç kayıt seçili değilse düğme pasiftir. `silmeOnayi` metni olan öğe, uygulamadaki gibi menü açıkken yanında
 * Popconfirm ile onay ister; işlem ancak "Evet" ile seçilir.
 */
export default function SeciliIslemMenusu({ seciliSayisi, ogeler, onSec }) {
  const { t } = useTranslation();
  const [acik, setAcik] = useState(false);

  const sec = (anahtar) => {
    setAcik(false);
    onSec(anahtar);
  };

  const onayliAnahtarlar = ogeler.filter((oge) => oge.silmeOnayi).map((oge) => oge.key);
  const menuOgeleri = ogeler.map(({ silmeOnayi, ...oge }) =>
    silmeOnayi
      ? {
          ...oge,
          label: (
            <SilmeOnayi metin={silmeOnayi} onOnay={() => sec(oge.key)} disabled={oge.disabled}>
              <span className="fs-menu-onayli">{oge.label}</span>
            </SilmeOnayi>
          ),
        }
      : oge
  );

  return (
    <Dropdown
      trigger={["click"]}
      placement="bottomRight"
      disabled={seciliSayisi === 0}
      rootClassName="fs-tokenlar fs-dropdown"
      open={acik}
      // Menü öğesine tıklayınca antd menüyü kapatır; onaylı öğede onay balonu açık kalabilsin diye kapanmayı sec() yapar.
      onOpenChange={(sonraki, bilgi) => {
        if (bilgi?.source !== "menu") setAcik(sonraki);
      }}
      menu={{
        items: menuOgeleri,
        onClick: ({ key }) => {
          if (!onayliAnahtarlar.includes(key)) sec(key);
        },
      }}
    >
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
