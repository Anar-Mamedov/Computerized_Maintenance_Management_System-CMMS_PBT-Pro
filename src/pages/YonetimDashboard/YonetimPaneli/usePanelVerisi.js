import { useCallback, useEffect, useState } from "react";
import { message } from "antd";
import { t } from "i18next";

const HATA_MESAJI = "yonetimPaneliHatasi";

/**
 * Bir panelin verisini kendi ucundan yukler; panellerden birinin hata vermesi digerlerini etkilemez. Istegin icerigi ya da
 * `yenileme` degisince yeniden istenir, bu sirada eldeki veri korunur. Gec kalan eski yanitlar yok sayilir.
 */
export default function usePanelVerisi(getir, istek, yenileme, onAlindi) {
  const [durum, setDurum] = useState({ veri: null, yukleniyor: true, hata: false });
  const [deneme, setDeneme] = useState(0);
  const istekMetni = JSON.stringify(istek);

  useEffect(() => {
    let iptal = false;
    setDurum((onceki) => ({ ...onceki, yukleniyor: true, hata: false }));
    getir(JSON.parse(istekMetni))
      .then((veri) => {
        if (iptal) return;
        setDurum({ veri, yukleniyor: false, hata: false });
        onAlindi?.();
      })
      .catch((hata) => {
        if (iptal) return;
        console.error("Yönetim paneli verisi alınamadı:", hata);
        setDurum({ veri: null, yukleniyor: false, hata: true });
        // Ayni anda birden cok panel hata verirse tek bildirim gosterilir.
        message.error({ key: HATA_MESAJI, content: t("yonetimPaneli.veriAlinamadi") });
      });
    return () => {
      iptal = true;
    };
  }, [getir, istekMetni, yenileme, deneme, onAlindi]);

  const tekrarDene = useCallback(() => setDeneme((onceki) => onceki + 1), []);

  return { ...durum, tekrarDene };
}
