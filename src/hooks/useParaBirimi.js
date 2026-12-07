import { useAppContext } from "../AppContext";
import { aktifParaBirimiSembolu, programParaBirimiSembolu } from "../utils/paraBirimi";

/**
 * Ekranda gösterilecek para birimi sembolü (ayarlardan). Para birimi ayarı değişince
 * AppContext güncellenir ve bileşen yeni sembolle yeniden çizilir.
 */
export default function useParaBirimi() {
  const { activeCurrency } = useAppContext();
  return aktifParaBirimiSembolu(activeCurrency);
}

/** Her zaman uygulamanın (program) para birimiyle gösterilen tutarlar için sembol. */
export function useProgramParaBirimi() {
  const { activeCurrency } = useAppContext();
  return programParaBirimiSembolu(activeCurrency);
}
