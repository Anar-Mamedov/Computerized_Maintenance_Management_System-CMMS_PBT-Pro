import React from "react";
import PropTypes from "prop-types";
import { useKartBoyutu } from "../kartBoyutuBaglami";

const EN_AZ_YUKSEKLIK = 120;

/**
 * Grafigin yuksekligi: normalde sabit `yukseklik`; satirda elle yukseklik verilmis kart varsa kartta kalan alani doldurur.
 * Grafik ic kutuda mutlak konumlanir ki kart kucultulurken kendi eski yuksekligi alani acik tutmasin.
 */
export default function GrafikAlani({ yukseklik, children }) {
  const { yukseklikVar, satirdaYukseklikVar } = useKartBoyutu();
  const olcu = satirdaYukseklikVar ? { flex: "1 1 0", minHeight: yukseklikVar ? EN_AZ_YUKSEKLIK : yukseklik } : { height: yukseklik };

  return (
    <div className="relative w-full" style={olcu}>
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}

GrafikAlani.propTypes = {
  yukseklik: PropTypes.number.isRequired,
  children: PropTypes.node.isRequired,
};
