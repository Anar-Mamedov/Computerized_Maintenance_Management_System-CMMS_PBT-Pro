import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import DetayPenceresi from "./DetayPenceresi";

const DetayBaglami = createContext({ detayAc: () => {} });

/** Panellerin detay penceresini actigi fonksiyon: detayAc(NextDrilldown). */
export const useDetay = () => useContext(DetayBaglami);

/** Seviye acildiginda tablonun arama, siralama, sayfa ve kaydirma durumu. */
const BOS_ARAYUZ = { arama: "", siralamaAlani: "", siralamaYonu: "DESC", sayfa: 1, tumVeriler: false, kaydirma: 0 };

/**
 * Detay penceresinin seviye yiginini tutar. Seviye { id, eylem, filtreler, arayuz }: `eylem` API'nin verdigi NextDrilldown
 * nesnesidir ve oldugu gibi GetDrilldown'a gonderilir; `filtreler` pencere icinde secilip FilterParams'in uzerine yazilir.
 * Panelden acilan seviye yigini sifirdan baslatir; pencere icindeki tiklamalar yeni seviye ekler.
 */
export default function DetayYoneticisi({ filtre, lokasyonlar, children }) {
  const [yigin, setYigin] = useState([]);
  const sayac = useRef(0);

  const yeniSeviye = useCallback((eylem) => {
    sayac.current += 1;
    return { id: sayac.current, eylem, filtreler: {}, arayuz: BOS_ARAYUZ };
  }, []);

  const detayAc = useCallback((eylem) => eylem?.DrilldownType && setYigin([yeniSeviye(eylem)]), [yeniSeviye]);
  const ilerle = useCallback((eylem) => eylem?.DrilldownType && setYigin((onceki) => [...onceki, yeniSeviye(eylem)]), [yeniSeviye]);
  const geri = useCallback(() => setYigin((onceki) => onceki.slice(0, -1)), []);
  const seviyeyeDon = useCallback((sira) => setYigin((onceki) => onceki.slice(0, sira + 1)), []);
  const kapat = useCallback(() => setYigin([]), []);
  const seviyeyiGuncelle = useCallback((id, { arayuz, filtreler }) => {
    setYigin((onceki) =>
      onceki.map((seviye) =>
        seviye.id === id ? { ...seviye, arayuz: { ...seviye.arayuz, ...arayuz }, filtreler: filtreler ? { ...seviye.filtreler, ...filtreler } : seviye.filtreler } : seviye
      )
    );
  }, []);

  const baglam = useMemo(() => ({ detayAc }), [detayAc]);

  return (
    <DetayBaglami.Provider value={baglam}>
      {children}
      {yigin.length > 0 && (
        <DetayPenceresi
          yigin={yigin}
          filtre={filtre}
          lokasyonlar={lokasyonlar}
          onIlerle={ilerle}
          onGeri={geri}
          onSeviyeyeDon={seviyeyeDon}
          onKapat={kapat}
          onSeviyeyiGuncelle={seviyeyiGuncelle}
        />
      )}
    </DetayBaglami.Provider>
  );
}

DetayYoneticisi.propTypes = {
  filtre: PropTypes.object.isRequired,
  lokasyonlar: PropTypes.arrayOf(PropTypes.shape({ LokasyonID: PropTypes.number.isRequired, LokasyonAdi: PropTypes.string.isRequired })).isRequired,
  children: PropTypes.node,
};
