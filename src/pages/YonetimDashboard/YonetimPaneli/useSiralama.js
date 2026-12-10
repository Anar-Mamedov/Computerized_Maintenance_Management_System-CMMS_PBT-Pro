import { useMemo, useState } from "react";

/**
 * Tablo satirlarini istemcide secilen kolona gore siralar (yalnizca gorunum siralamasi). Ilk tiklamada sayilar
 * buyukten kucuge, metinler A-Z siralanir; ayni kolona tekrar tiklamak yonu cevirir. `varsayilan` null ise API sirasi korunur.
 */
export default function useSiralama(satirlar, dil, varsayilan = null) {
  const [siralama, setSiralama] = useState(varsayilan);

  const sirali = useMemo(() => {
    if (!siralama) return satirlar;
    const { alan, yon } = siralama;
    return [...satirlar].sort((a, b) => {
      const x = a[alan];
      const y = b[alan];
      const fark = typeof x === "string" || typeof y === "string" ? String(x ?? "").localeCompare(String(y ?? ""), dil) : (x ?? -Infinity) - (y ?? -Infinity);
      return yon === "artan" ? fark : -fark;
    });
  }, [satirlar, siralama, dil]);

  const sirala = (alan, metin = false) =>
    setSiralama((onceki) => {
      if (onceki?.alan === alan) return { alan, yon: onceki.yon === "artan" ? "azalan" : "artan" };
      return { alan, yon: metin ? "artan" : "azalan" };
    });

  return { sirali, sirala, sifirla: () => setSiralama(varsayilan) };
}
