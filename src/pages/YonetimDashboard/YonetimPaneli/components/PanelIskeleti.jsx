import React from "react";
import PropTypes from "prop-types";
import { Spin } from "antd";
import { useTranslation } from "react-i18next";
import PanelBasligi from "./PanelBasligi";

/**
 * `usePanelVerisi` durumuna gore paneli gosterir: veri gelene kadar basligi olan bos kart, hatada "Tekrar Dene", veri varken
 * panelin kendisi (yenilenirken uzerinde yukleniyor gostergesi). `children` veriyi alip paneli donduren fonksiyondur.
 */
export default function PanelIskeleti({ durum, baslik, altBaslik, children }) {
  const { t } = useTranslation();
  const { veri, yukleniyor, hata, tekrarDene } = durum;

  if (veri) {
    return (
      <Spin spinning={yukleniyor} wrapperClassName="yp-panel-spin">
        {children(veri)}
      </Spin>
    );
  }

  return (
    <section className="yp-kart flex h-full flex-col overflow-y-auto">
      {baslik && <PanelBasligi baslik={baslik} altBaslik={altBaslik} />}
      <div className="flex min-h-32 flex-1 flex-col items-center justify-center gap-3 p-5 text-xs text-(--yp-soluk)">
        {hata ? (
          <>
            <span>{t("yonetimPaneli.veriAlinamadi")}</span>
            <button type="button" className="yp-dugme" onClick={tekrarDene}>
              {t("tekrarDene")}
            </button>
          </>
        ) : (
          <Spin spinning />
        )}
      </div>
    </section>
  );
}

PanelIskeleti.propTypes = {
  durum: PropTypes.shape({
    veri: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
    yukleniyor: PropTypes.bool.isRequired,
    hata: PropTypes.bool.isRequired,
    tekrarDene: PropTypes.func.isRequired,
  }).isRequired,
  baslik: PropTypes.string,
  altBaslik: PropTypes.string,
  children: PropTypes.func.isRequired,
};
