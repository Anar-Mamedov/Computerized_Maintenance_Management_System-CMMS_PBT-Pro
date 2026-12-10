import React, { useState } from "react";
import PropTypes from "prop-types";
import { Dropdown, Modal, message } from "antd";
import { useTranslation } from "react-i18next";
import { LuDownload, LuInfo, LuMaximize2, LuMoreVertical, LuPrinter } from "react-icons/lu";
import dayjs from "dayjs";
import { csvIndir, yazdir } from "../disaAktarim";
import { usePanelBaglami } from "../panelBaglami";
import PanelBilgisi from "./PanelBilgisi";

const MENU_IKONU = { size: 14, className: "text-(--yp-soluk)" };

/**
 * Paneldeki bolumlerin ortak karti: baslik, alt baslik, sagda istege bagli ek alan ve panel menusu.
 * Menu: Tam Ekran Goruntule, panele ozel islemler (`ekMenu`), `aktarim` verilirse CSV ve Yazdir, en altta Bilgi.
 * `aktarim` CSV / yazdirma icin { basliklar, satirlar } donduren fonksiyondur.
 */
export default function Panel({ baslik, altBaslik, ekAlan, bilgiKodu, aktarim, ekMenu = [], sinif = "", govdeSinifi = "p-5 flex-1", children }) {
  const { t } = useTranslation();
  const { lokasyonEtiketi, donemEtiketi } = usePanelBaglami();
  const [tamEkran, setTamEkran] = useState(false);
  const [bilgiAcik, setBilgiAcik] = useState(false);
  const raporBilgileri = [
    t("yonetimPaneli.rapor.lokasyon", { deger: lokasyonEtiketi }),
    t("yonetimPaneli.rapor.donem", { deger: donemEtiketi }),
    t("yonetimPaneli.rapor.raporTarihi", { deger: dayjs().format("L LT") }),
  ];

  const csvOlarakIndir = () => {
    const { basliklar, satirlar } = aktarim();
    csvIndir(baslik, basliklar, satirlar);
  };

  const yazdirAc = () => {
    const { basliklar, satirlar } = aktarim();
    if (!yazdir(baslik, raporBilgileri, basliklar, satirlar)) message.error(t("yonetimPaneli.rapor.acilirPencereEngelli"));
  };

  const menuOgeleri = [
    { key: "tamEkran", icon: <LuMaximize2 {...MENU_IKONU} />, label: t("yonetimPaneli.menu.tamEkran"), onClick: () => setTamEkran(true) },
    ...ekMenu,
    ...(aktarim
      ? [
          { key: "csv", icon: <LuDownload {...MENU_IKONU} />, label: t("yonetimPaneli.menu.csv"), onClick: csvOlarakIndir },
          { key: "yazdir", icon: <LuPrinter {...MENU_IKONU} />, label: t("yonetimPaneli.menu.yazdir"), onClick: yazdirAc },
        ]
      : []),
    { type: "divider" },
    {
      key: "bilgi",
      icon: <LuInfo size={14} />,
      label: <span className="font-medium">{t("yonetimPaneli.menu.bilgi")}</span>,
      onClick: () => setBilgiAcik(true),
      style: { color: "var(--yp-marka)" },
    },
  ];

  return (
    <>
      <section className={`yp-kart flex flex-col ${sinif}`}>
        <div className="flex items-start justify-between gap-3 border-b border-(--yp-cizgi)/70 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-bold tracking-tight text-(--yp-on)">{baslik}</h2>
            {altBaslik && <p className="mt-0.5 truncate text-xs text-(--yp-soluk)">{altBaslik}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {ekAlan}
            <Dropdown menu={{ items: menuOgeleri }} trigger={["click"]} placement="bottomRight" rootClassName="yp-acilir yp-tokenlar">
              <button
                type="button"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-(--yp-soluk) hover:bg-(--yp-muted) hover:text-(--yp-on)"
                aria-label={t("yonetimPaneli.menu.panelMenusu", { panel: baslik })}
              >
                <LuMoreVertical size={16} />
              </button>
            </Dropdown>
          </div>
        </div>
        <div className={govdeSinifi}>{children}</div>
      </section>

      <Modal open={tamEkran} onCancel={() => setTamEkran(false)} footer={null} width="min(1400px, 95vw)" centered title={baslik} destroyOnClose>
        <div className="yp-tokenlar">
          <div className="mb-5 border-b border-(--yp-cizgi) pb-3">
            {raporBilgileri.map((bilgi) => (
              <p key={bilgi} className="mt-1 text-xs text-(--yp-soluk)">
                {bilgi}
              </p>
            ))}
          </div>
          {children}
        </div>
      </Modal>

      {bilgiKodu && <PanelBilgisi acik={bilgiAcik} baslik={baslik} bilgiKodu={bilgiKodu} onKapat={() => setBilgiAcik(false)} />}
    </>
  );
}

Panel.propTypes = {
  baslik: PropTypes.string.isRequired,
  altBaslik: PropTypes.node,
  ekAlan: PropTypes.node,
  bilgiKodu: PropTypes.string,
  aktarim: PropTypes.func,
  ekMenu: PropTypes.array,
  sinif: PropTypes.string,
  govdeSinifi: PropTypes.string,
  children: PropTypes.node,
};
