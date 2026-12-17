import { useCallback, useEffect, useState } from "react";

/**
 * Liste isteğini gövde değiştikçe atar; gövde JSON içeriğiyle karşılaştırılır (aynı içerikte tekrar istek yok).
 * Geç dönen eski yanıt yeni yanıtın üzerine yazılmaz. `getir` modül düzeyinde sabit bir fonksiyon olmalıdır.
 */
export default function useListeVerisi(getir, govde) {
  const [durum, setDurum] = useState({ yanit: null, yukleniyor: true, hata: null });
  const [yenilemeSayaci, setYenilemeSayaci] = useState(0);
  const govdeAnahtari = JSON.stringify(govde);

  useEffect(() => {
    let iptal = false;
    setDurum((onceki) => ({ ...onceki, yukleniyor: true }));
    getir(JSON.parse(govdeAnahtari))
      .then((yanit) => {
        if (!iptal) setDurum({ yanit, yukleniyor: false, hata: null });
      })
      .catch((hata) => {
        if (!iptal) setDurum({ yanit: null, yukleniyor: false, hata });
      });
    return () => {
      iptal = true;
    };
  }, [getir, govdeAnahtari, yenilemeSayaci]);

  const yenile = useCallback(() => setYenilemeSayaci((sayac) => sayac + 1), []);
  return { ...durum, yenile };
}
