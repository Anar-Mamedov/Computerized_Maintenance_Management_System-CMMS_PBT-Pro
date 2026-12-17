import { useCallback, useState } from "react";

/**
 * Bir kayıt drawer'ının açık/kapalı durumu ve açılış seçenekleri (hangi kayıt, hangi sekme). Her açılışta `anahtar`
 * artar; drawer bileşeni `key={anahtar}` ile verilince her kayıt temiz bir formla açılır, kapanırken de kapanış
 * animasyonu bozulmaz (bileşen kapanınca hemen değil, bir sonraki açılışta yenilenir).
 */
export default function useKayitDrawer() {
  const [durum, setDurum] = useState({ acik: false, anahtar: 0, secenekler: {} });
  const ac = useCallback((secenekler = {}) => setDurum((onceki) => ({ acik: true, anahtar: onceki.anahtar + 1, secenekler })), []);
  const kapat = useCallback(() => setDurum((onceki) => ({ ...onceki, acik: false })), []);
  return { ...durum, ac, kapat };
}
