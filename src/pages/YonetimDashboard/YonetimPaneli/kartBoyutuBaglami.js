import { createContext, useContext } from "react";

export const ICERIK_BOYUTU = { yukseklikVar: false, satirdaYukseklikVar: false };

/**
 * Karta (`yukseklikVar`) ya da ayni satirdaki bir karta (`satirdaYukseklikVar`) elle yukseklik verilip verilmedigi. Yukseklik
 * verilen kartta sigmayan icerik kart icinde kayar, grafikler de kalan alani doldurur.
 */
export const KartBoyutuBaglami = createContext(ICERIK_BOYUTU);

export const useKartBoyutu = () => useContext(KartBoyutuBaglami);
