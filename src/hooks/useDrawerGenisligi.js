import { useState } from "react";

/** Ayni tarayiciyi kullanan kullanicilarin ayarlari karismasin diye kayit kullaniciya ozeldir. */
const depolamaAnahtariniBul = () => {
  const kullanici = JSON.parse(localStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("user"));
  return `drawerGenislikleri.${kullanici?.userId ?? "genel"}`;
};

const kayitlariOku = () => {
  try {
    return JSON.parse(localStorage.getItem(depolamaAnahtariniBul())) ?? {};
  } catch {
    return {};
  }
};

/**
 * Kullanicinin bir drawer icin sectigi genislik. Tarayicida `anahtar` ile saklanir, drawer tekrar acilinca ayni genislikle gelir.
 * `genislik` pikseldir ve kullanici degistirmediyse yoktur; `tamEkran` yalnizca bu gorunumu olan drawer'larda kullanilir.
 */
export default function useDrawerGenisligi(anahtar) {
  const [ayar, setAyar] = useState(() => kayitlariOku()[anahtar] ?? {});

  const ayariDegistir = (yeni) => {
    const guncel = { ...ayar, ...yeni };
    setAyar(guncel);
    try {
      localStorage.setItem(depolamaAnahtariniBul(), JSON.stringify({ ...kayitlariOku(), [anahtar]: guncel }));
    } catch (hata) {
      console.error("Drawer genişliği kaydedilemedi:", hata);
    }
  };

  return { genislik: ayar.genislik, tamEkran: Boolean(ayar.tamEkran), ayariDegistir };
}
