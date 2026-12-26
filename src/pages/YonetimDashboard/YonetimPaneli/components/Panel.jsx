import React, { useState } from "react";
import PropTypes from "prop-types";
import { Dropdown, Modal, message } from "antd";
import { useTranslation } from "react-i18next";
import { LuDownload, LuInfo, LuMaximize2, LuMoreVertical, LuPrinter } from "react-icons/lu";
import dayjs from "dayjs";
import { excelIndir, yazdir } from "../disaAktarim";
import { ICERIK_BOYUTU, KartBoyutuBaglami, useKartBoyutu } from "../kartBoyutuBaglami";
import { usePanelBaglami } from "../panelBaglami";
import useHucreBicimleri from "../useHucreBicimleri";
import PanelBasligi from "./PanelBasligi";
import PanelBilgisi from "./PanelBilgisi";

const MENU_IKONU = { size: 14, className: "text-(--yp-soluk)" };

/**
 * Paneldeki bolumlerin ortak karti: baslik, alt baslik, sagda istege bagli ek alan ve panel menusu.
 * Menu: Tam Ekran Goruntule, panele ozel islemler (`ekMenu`), `aktarim` verilirse Excel ve Yazdir, en altta Bilgi.
 * `aktarim(bicim)` { basliklar, satirlar } dondurur; degerler `useHucreBicimleri`'nin verilen bicimiyle (Excel ya da metin) yazilir.
 * `excelAktarimi` verilirse Excel verisi ondan (Excel ucundan, Promise ile) alinir.
 * `tumunuIncele` verilirse icerigin altina bu metinle tam ekrani acan baglanti konur. Icerik tam ekranda farkliysa `children`
 * fonksiyon verilir: children(tamEkranda).
 */
export default function Panel({ baslik, altBaslik, ekAlan, bilgiKodu, aktarim, excelAktarimi, ekMenu = [], tumunuIncele, govdeSinifi = "p-5 flex-1", children }) {
  const { t } = useTranslation();
  const { lokasyonEtiketi, donemEtiketi } = usePanelBaglami();
  const { yukseklikVar } = useKartBoyutu();
  const { metin, excel } = useHucreBicimleri();
  const [tamEkran, setTamEkran] = useState(false);
  const [bilgiAcik, setBilgiAcik] = useState(false);
  const icerik = (tamEkranda) => (typeof children === "function" ? children(tamEkranda) : children);
  const raporBilgileri = [
    t("yonetimPaneli.rapor.lokasyon", { deger: lokasyonEtiketi }),
    t("yonetimPaneli.rapor.donem", { deger: donemEtiketi }),
    t("yonetimPaneli.rapor.raporTarihi", { deger: dayjs().format("L LT") }),
  ];

  const excelOlarakIndir = async () => {
    try {
      const { basliklar, satirlar } = await (excelAktarimi ?? aktarim)(excel);
      excelIndir(baslik, basliklar, satirlar);
    } catch (hata) {
      console.error("Rapor verisi alınamadı:", hata);
      message.error(t("yonetimPaneli.rapor.indirilemedi"));
    }
  };

  const yazdirAc = () => {
    const { basliklar, satirlar } = aktarim(metin);
    if (!yazdir(baslik, raporBilgileri, basliklar, satirlar)) message.error(t("yonetimPaneli.rapor.acilirPencereEngelli"));
  };

  const menuOgeleri = [
    { key: "tamEkran", icon: <LuMaximize2 {...MENU_IKONU} />, label: t("yonetimPaneli.menu.tamEkran"), onClick: () => setTamEkran(true) },
    ...ekMenu,
    ...(aktarim
      ? [
          { key: "excel", icon: <LuDownload {...MENU_IKONU} />, label: t("yonetimPaneli.menu.excel"), onClick: excelOlarakIndir },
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
      <section className="yp-kart flex h-full min-w-0 flex-col">
        <PanelBasligi baslik={baslik} altBaslik={altBaslik}>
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
        </PanelBasligi>
        <div className={`${govdeSinifi} ${yukseklikVar ? "min-h-0 overflow-y-auto" : ""}`}>
          {icerik(false)}
          {tumunuIncele && (
            <div className="mt-3 flex justify-end text-[11px]">
              <button type="button" onClick={() => setTamEkran(true)} className="cursor-pointer font-semibold text-(--yp-marka) hover:underline">
                {tumunuIncele}
              </button>
            </div>
          )}
        </div>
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
          <KartBoyutuBaglami.Provider value={ICERIK_BOYUTU}>{icerik(true)}</KartBoyutuBaglami.Provider>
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
  excelAktarimi: PropTypes.func,
  ekMenu: PropTypes.array,
  tumunuIncele: PropTypes.string,
  govdeSinifi: PropTypes.string,
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
};
