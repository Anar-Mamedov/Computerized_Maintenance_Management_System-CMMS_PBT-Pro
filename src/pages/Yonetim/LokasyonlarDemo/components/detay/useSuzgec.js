import { useMemo, useState } from "react";
import { icerir } from "../../veri/lokasyonHesaplari";

export const SAYFA_BOYUTU = 10;

/**
 * Ekipman ve personel sekmelerinin ortak süzgeci: KPI kartıyla seçilen grup + arama + sayfalama.
 * `grupAlani` kaydın gruplandığı alan, `aramaAlanlari` aramanın baktığı alanlardır. Süzgeç değişince ilk sayfaya dönülür.
 */
export function useSuzgec(kayitlar, grupAlani, aramaAlanlari) {
  const [grup, setGrup] = useState(null);
  const [arama, setArama] = useState("");
  const [sayfa, setSayfa] = useState(1);

  const suzulen = useMemo(
    () => kayitlar.filter((kayit) => (grup === null || kayit[grupAlani] === grup) && aramaAlanlari.some((alan) => icerir(kayit[alan], arama))),
    [kayitlar, grup, arama, grupAlani, aramaAlanlari]
  );

  return {
    grup,
    arama,
    sayfa,
    setSayfa,
    toplam: suzulen.length,
    sayfadakiler: suzulen.slice((sayfa - 1) * SAYFA_BOYUTU, sayfa * SAYFA_BOYUTU),
    grupSec: (yeniGrup) => {
      setGrup(yeniGrup);
      setSayfa(1);
    },
    ara: (metin) => {
      setArama(metin);
      setSayfa(1);
    },
  };
}
