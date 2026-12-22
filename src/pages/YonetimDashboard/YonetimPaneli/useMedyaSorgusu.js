import { useCallback, useSyncExternalStore } from "react";

/** CSS medya sorgusunun o anki sonucu; pencere degistikce guncellenir. */
export default function useMedyaSorgusu(sorgu) {
  const aboneOl = useCallback(
    (degisti) => {
      const medya = window.matchMedia(sorgu);
      medya.addEventListener("change", degisti);
      return () => medya.removeEventListener("change", degisti);
    },
    [sorgu]
  );
  return useSyncExternalStore(aboneOl, () => window.matchMedia(sorgu).matches);
}
