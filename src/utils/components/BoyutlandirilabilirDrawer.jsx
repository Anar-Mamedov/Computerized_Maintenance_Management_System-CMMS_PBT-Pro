import React, { useContext } from "react";
import PropTypes from "prop-types";
import { Drawer } from "antd";
import useDrawerGenisligi from "../../hooks/useDrawerGenisligi";
import DrawerTutamaci from "./DrawerTutamaci";
import { DrawerBoyutlandirmaBaglami } from "./drawerBoyutlandirmaBaglami";

/** Formlarin `position: fixed` alt bantlari pencereye degil drawer'a gore yerlesir; drawer daralinca disina tasmaz. */
const SABIT_OGELERI_KAPSA = { contain: "layout" };

/**
 * Sagdan acilan antd Drawer; `width` ile acilir. `DrawerBoyutlandirmaBaglami` acikken kullanici sol kenarindan genisligini
 * ayarlar ve secimi `genislikAnahtari` ile saklanir. Baglam kapaliyken antd Drawer'dan farki yoktur.
 */
export default function BoyutlandirilabilirDrawer({ genislikAnahtari, width, styles, ...drawerOzellikleri }) {
  const ayarlanabilir = useContext(DrawerBoyutlandirmaBaglami);
  const { genislik, ayariDegistir } = useDrawerGenisligi(genislikAnahtari);

  if (!ayarlanabilir) return <Drawer {...drawerOzellikleri} styles={styles} width={width} />;

  const tutamacliCiz = (icerik) => (
    <>
      <DrawerTutamaci onDegisti={(yeniGenislik) => ayariDegistir({ genislik: yeniGenislik })} />
      {icerik}
    </>
  );

  return <Drawer {...drawerOzellikleri} width={genislik ?? width} styles={{ ...styles, wrapper: { ...styles?.wrapper, ...SABIT_OGELERI_KAPSA } }} drawerRender={tutamacliCiz} />;
}

BoyutlandirilabilirDrawer.propTypes = {
  genislikAnahtari: PropTypes.string.isRequired,
  width: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  styles: PropTypes.object,
};
