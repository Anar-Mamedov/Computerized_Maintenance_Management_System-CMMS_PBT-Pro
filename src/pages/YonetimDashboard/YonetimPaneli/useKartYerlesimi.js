import { useCallback, useEffect, useState } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { KARTLAR, VARSAYILAN_SIRA, yerlesimiDogrula } from "./kartYerlesimi";

/** Ayni tarayiciyi kullanan kullanicilarin duzenleri karismasin diye kayit kullaniciya ozeldir. */
const depolamaAnahtariniBul = () => {
  const kullanici = JSON.parse(localStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("user"));
  return `yonetimPaneli.kartYerlesimi.${kullanici?.userId ?? "genel"}`;
};

const kaydiOku = (depolamaAnahtari) => {
  try {
    return yerlesimiDogrula(JSON.parse(localStorage.getItem(depolamaAnahtari)));
  } catch {
    return yerlesimiDogrula(null);
  }
};

const varsayilanGenislikleriAt = (genislikler) => Object.fromEntries(Object.entries(genislikler).filter(([anahtar, genislik]) => genislik !== KARTLAR[anahtar].genislik));

const anahtariAt = (olculer, atilan) => Object.fromEntries(Object.entries(olculer).filter(([anahtar]) => anahtar !== atilan));

/**
 * Yonetim perspektifindeki kartlarin sirasi ve kullanicinin degistirdigi boyutlar. Her degisiklik tarayicida saklanir;
 * varsayilan duzende kayit tutulmaz.
 */
export default function useKartYerlesimi() {
  const [depolamaAnahtari] = useState(depolamaAnahtariniBul);
  const [yerlesim, setYerlesim] = useState(() => kaydiOku(depolamaAnahtari));
  const { sira, genislikler, yukseklikler } = yerlesim;
  const varsayilanMi = !Object.keys(genislikler).length && !Object.keys(yukseklikler).length && sira.every((anahtar, index) => anahtar === VARSAYILAN_SIRA[index]);

  useEffect(() => {
    try {
      if (varsayilanMi) localStorage.removeItem(depolamaAnahtari);
      else localStorage.setItem(depolamaAnahtari, JSON.stringify(yerlesim));
    } catch (hata) {
      console.error("Dashboard düzeni kaydedilemedi:", hata);
    }
  }, [depolamaAnahtari, varsayilanMi, yerlesim]);

  /** Karti `hedef` kartin yerine tasir. */
  const tasi = useCallback((kaynak, hedef) => setYerlesim((onceki) => ({ ...onceki, sira: arrayMove(onceki.sira, onceki.sira.indexOf(kaynak), onceki.sira.indexOf(hedef)) })), []);

  const boyutlariDegistir = useCallback(
    (yeni) =>
      setYerlesim((onceki) => ({
        ...onceki,
        genislikler: varsayilanGenislikleriAt({ ...onceki.genislikler, ...yeni.genislikler }),
        yukseklikler: { ...onceki.yukseklikler, ...yeni.yukseklikler },
      })),
    []
  );

  const boyutuSifirla = useCallback(
    (anahtar) => setYerlesim((onceki) => ({ ...onceki, genislikler: anahtariAt(onceki.genislikler, anahtar), yukseklikler: anahtariAt(onceki.yukseklikler, anahtar) })),
    []
  );

  const varsayilanaDon = useCallback(() => setYerlesim(yerlesimiDogrula(null)), []);

  return { sira, genislikler, yukseklikler, varsayilanMi, tasi, boyutlariDegistir, boyutuSifirla, varsayilanaDon };
}
