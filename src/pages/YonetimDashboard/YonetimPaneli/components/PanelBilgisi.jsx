import React from "react";
import PropTypes from "prop-types";
import { Modal } from "antd";
import { useTranslation } from "react-i18next";
import { LuBookOpen, LuInfo } from "react-icons/lu";
import BilgiBolumleri from "./BilgiBolumleri";

/** Ayrintili bilgisi sekmelerle anlatilan paneller; sekmeler panelin kendi satir adlarini kullanir. */
const BOLUMLU_BILGILER = {
  kontrolOzeti: {
    baslikOneki: "yonetimPaneli.kontrol",
    adlar: ["calismayanEkipman", "tekrarlayanAriza", "bakimiGeciken", "yuksekYakitTuketimi", "kritikStok", "sayaciGuncellenmeyen", "acikIsEmri"],
  },
  filoVerimliligi: { baslikOneki: "yonetimPaneli.filo", adlar: ["calisan", "bosta", "bakimda", "pasif"] },
};

/** Panelin ne gosterdigini anlatan bilgi penceresi ("Panel Rehberi"). */
export default function PanelBilgisi({ acik, baslik, bilgiKodu, onKapat }) {
  const { t, i18n } = useTranslation();
  const bolumler = BOLUMLU_BILGILER[bilgiKodu];

  return (
    <Modal open={acik} onCancel={onKapat} footer={null} width={bolumler ? 960 : 672} centered styles={{ content: { padding: 0, overflow: "hidden" } }}>
      <div className="yp-tokenlar" lang={i18n.language}>
        <div className="flex items-center gap-2.5 border-b border-(--yp-cizgi) bg-(--yp-yuzey) px-6 py-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-(--yp-marka-soft) text-(--yp-marka)">
            <LuInfo size={16} />
          </div>
          <div>
            <h2 className="text-base font-bold text-(--yp-on)">{t("yonetimPaneli.bilgi.baslik", { panel: baslik })}</h2>
            <p className="mt-0.5 text-xs text-(--yp-soluk)">{t("yonetimPaneli.bilgi.altBaslik")}</p>
          </div>
        </div>
        <div className="space-y-5 p-6 text-sm">
          <section>
            <h4 className="mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wider text-(--yp-soluk) uppercase">
              <LuBookOpen size={14} className="text-(--yp-marka)" />
              {t("yonetimPaneli.bilgi.panelHakkinda")}
            </h4>
            <p className="leading-relaxed text-(--yp-on)">{t(`yonetimPaneli.bilgi.${bilgiKodu}`)}</p>
          </section>
          {bolumler && <BilgiBolumleri bilgiKodu={bilgiKodu} {...bolumler} />}
        </div>
      </div>
    </Modal>
  );
}

PanelBilgisi.propTypes = {
  acik: PropTypes.bool.isRequired,
  baslik: PropTypes.string.isRequired,
  bilgiKodu: PropTypes.string.isRequired,
  onKapat: PropTypes.func.isRequired,
};
