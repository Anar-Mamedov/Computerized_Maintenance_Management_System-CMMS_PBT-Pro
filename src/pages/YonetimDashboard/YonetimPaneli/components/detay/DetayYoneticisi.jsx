import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import DetayPenceresi from "./DetayPenceresi";
import { BOS_ARAYUZ } from "./DetayTablosu";

const DetayBaglami = createContext({ detayAc: () => {} });

/** Panellerin detay penceresini actigi fonksiyon: detayAc(seviye). */
export const useDetay = () => useContext(DetayBaglami);

/**
 * Detay penceresinin seviye yiginini tutar. Panelden acilan seviye yigini sifirdan baslatir; pencere icindeki
 * tiklamalar yeni seviye ekler. Her seviyenin tablo arayuz durumu (arama, siralama, sayfa) yiginda saklanir.
 */
export default function DetayYoneticisi({ temelIstek, lokasyonlar, children }) {
  const [yigin, setYigin] = useState([]);
  const sayac = useRef(0);

  const yeniSeviye = useCallback((tanim) => {
    sayac.current += 1;
    return { ...tanim, id: sayac.current, arayuz: tanim.arayuz ?? BOS_ARAYUZ };
  }, []);

  const detayAc = useCallback((tanim) => setYigin([yeniSeviye(tanim)]), [yeniSeviye]);
  const ilerle = useCallback((tanim) => setYigin((onceki) => [...onceki, yeniSeviye(tanim)]), [yeniSeviye]);
  const geri = useCallback(() => setYigin((onceki) => onceki.slice(0, -1)), []);
  const seviyeyeDon = useCallback((sira) => setYigin((onceki) => onceki.slice(0, sira + 1)), []);
  const kapat = useCallback(() => setYigin([]), []);
  const ustSeviyeyiGuncelle = useCallback((degisiklik) => setYigin((onceki) => [...onceki.slice(0, -1), { ...onceki[onceki.length - 1], ...degisiklik }]), []);

  const baglam = useMemo(() => ({ detayAc }), [detayAc]);

  return (
    <DetayBaglami.Provider value={baglam}>
      {children}
      {yigin.length > 0 && (
        <DetayPenceresi
          yigin={yigin}
          temelIstek={temelIstek}
          lokasyonlar={lokasyonlar}
          onIlerle={ilerle}
          onGeri={geri}
          onSeviyeyeDon={seviyeyeDon}
          onKapat={kapat}
          onUstSeviyeyiGuncelle={ustSeviyeyiGuncelle}
        />
      )}
    </DetayBaglami.Provider>
  );
}

DetayYoneticisi.propTypes = {
  temelIstek: PropTypes.object,
  lokasyonlar: PropTypes.arrayOf(PropTypes.shape({ LokasyonID: PropTypes.number.isRequired, LokasyonAdi: PropTypes.string.isRequired })).isRequired,
  children: PropTypes.node,
};
