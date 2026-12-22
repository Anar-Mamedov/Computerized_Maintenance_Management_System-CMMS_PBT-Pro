import { useCallback, useEffect, useState } from "react";
import { detayGetir } from "../../yonetimPaneliServisi";

const SAYFA_BOYUTU = 12;
// "Tum Verileri Gor" gorunumu; sunucu bir sayfada en fazla 200 satir doner.
const TUM_VERI_SAYFA_BOYUTU = 200;

/** Seviyenin GetDrilldown istegi: NextDrilldown nesnesi, pencerede secilen filtreler ve tablo durumu. */
export const istekOlustur = ({ eylem, filtreler, arayuz }) => ({
  ...eylem,
  FilterParams: { ...eylem.FilterParams, ...filtreler },
  search: arayuz.arama,
  sortField: arayuz.siralamaAlani,
  sortDir: arayuz.siralamaYonu,
  page: arayuz.sayfa,
  pageSize: arayuz.tumVeriler ? TUM_VERI_SAYFA_BOYUTU : SAYFA_BOYUTU,
});

/**
 * Ustteki seviyenin yaniti. Yanitlar istek icerigine gore saklanir; geri donulunce yeniden istek atilmaz. Arama, siralama,
 * sayfa ya da filtre degisirken yeni yanit gelene kadar seviyenin son verisi gosterilir.
 */
export default function useDetayVerisi(seviye) {
  const [yanitlar, setYanitlar] = useState({});
  const [sonVeriler, setSonVeriler] = useState({});
  const { id } = seviye;
  const istekMetni = JSON.stringify(istekOlustur(seviye));
  const anahtar = `${id}|${istekMetni}`;
  const yanit = yanitlar[anahtar];

  const getir = useCallback(() => {
    setYanitlar((onceki) => ({ ...onceki, [anahtar]: { yukleniyor: true } }));
    detayGetir(JSON.parse(istekMetni))
      .then((veri) => {
        setYanitlar((onceki) => ({ ...onceki, [anahtar]: { veri } }));
        setSonVeriler((onceki) => ({ ...onceki, [id]: veri }));
      })
      .catch((hata) => {
        console.error("Detay verisi alınamadı:", hata);
        setYanitlar((onceki) => ({ ...onceki, [anahtar]: { hata: true } }));
      });
  }, [id, anahtar, istekMetni]);

  useEffect(() => {
    if (!yanit) getir();
  }, [yanit, getir]);

  /** Saklanan yanitlari birakir; acik seviye (ve geri donulen seviyeler) yeniden istenir. */
  const yenile = useCallback(() => setYanitlar({}), []);

  return { veri: yanit?.veri ?? sonVeriler[id], yukleniyor: !yanit || Boolean(yanit.yukleniyor), hata: Boolean(yanit?.hata), tekrarDene: getir, yenile };
}
