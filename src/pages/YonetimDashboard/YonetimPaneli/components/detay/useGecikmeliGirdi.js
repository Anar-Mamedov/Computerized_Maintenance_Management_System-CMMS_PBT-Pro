import { useCallback, useEffect, useRef, useState } from "react";

const GECIKME_MS = 400;

/** Yazilan degeri hemen gosterir, `onDegisti`'yi yazma durunca cagirir (her tusta istek atilmaz). */
export default function useGecikmeliGirdi(ilkDeger, onDegisti) {
  const [deger, setDeger] = useState(ilkDeger);
  const zamanlayici = useRef(null);
  const guncelFonksiyon = useRef(onDegisti);

  useEffect(() => {
    guncelFonksiyon.current = onDegisti;
  }, [onDegisti]);

  useEffect(() => () => clearTimeout(zamanlayici.current), []);

  const degistir = useCallback((yeni) => {
    setDeger(yeni);
    clearTimeout(zamanlayici.current);
    zamanlayici.current = setTimeout(() => guncelFonksiyon.current(yeni), GECIKME_MS);
  }, []);

  return [deger, degistir];
}
