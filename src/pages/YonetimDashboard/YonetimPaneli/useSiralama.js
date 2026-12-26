import { useCallback, useState } from "react";

/**
 * Sunucuda siralanan panel tablolarinin siralamasi ({ sortField, sortDir }); istege eklenir. Ilk tiklamada sayilar buyukten
 * kucuge, metinler A-Z siralanir; ayni kolona tekrar tiklamak yonu cevirir. Secim yoksa `varsayilan` gecerlidir; o da null ise
 * API'nin varsayilan sirasi.
 */
export default function useSiralama(varsayilan = null) {
  const [siralama, setSiralama] = useState(varsayilan);

  const sirala = useCallback(
    (alan, metin = false) =>
      setSiralama((onceki) => {
        if (onceki?.sortField === alan) return { sortField: alan, sortDir: onceki.sortDir === "ASC" ? "DESC" : "ASC" };
        return { sortField: alan, sortDir: metin ? "ASC" : "DESC" };
      }),
    []
  );
  const sifirla = useCallback(() => setSiralama(varsayilan), [varsayilan]);

  return { siralama, sirala, sifirla };
}
