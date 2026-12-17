import { useMemo, useState } from "react";
import { SAYFA_BOYUTLARI } from "./sabitler";

/**
 * Sıralama, sayfa ve sayfa boyutu durumu. Sayfa numarası filtre gövdesinin anahtarıyla birlikte tutulur:
 * filtre değiştiği render'da sayfa kendiliğinden 1 olur, eski sayfa için ayrıca istek atılmaz.
 */
export default function useSayfaliListe(filtreGovdesi, varsayilanSiralama) {
  const [siralama, setSiralama] = useState(varsayilanSiralama);
  const [sayfaBoyutu, setSayfaBoyutu] = useState(SAYFA_BOYUTLARI[0]);
  const filtreAnahtari = JSON.stringify([filtreGovdesi, siralama, sayfaBoyutu]);
  const [sayfaDurumu, setSayfaDurumu] = useState({ anahtar: filtreAnahtari, sayfa: 1 });
  const sayfa = sayfaDurumu.anahtar === filtreAnahtari ? sayfaDurumu.sayfa : 1;

  const govde = useMemo(() => ({ ...filtreGovdesi, ...siralama, Page: sayfa, PageSize: sayfaBoyutu, IsExcel: false }), [filtreGovdesi, siralama, sayfa, sayfaBoyutu]);

  return {
    govde,
    siralama,
    setSiralama,
    sayfa,
    setSayfa: (yeniSayfa) => setSayfaDurumu({ anahtar: filtreAnahtari, sayfa: yeniSayfa }),
    sayfaBoyutu,
    setSayfaBoyutu,
  };
}
