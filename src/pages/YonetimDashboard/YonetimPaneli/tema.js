// O-MEGA Dashboard 2.0 grafik ve durum renkleri. Grafik kutuphanesi renkleri JS'ten aldigi icin
// yonetimPaneli.css'teki degiskenlerle ayni degerler burada da tutulur.

export const RENKLER = {
  metin: "#243243",
  soluk: "#677584",
  cizgi: "#dce1e6",
  zemin: "#eff3f6",
  basari: "#1e8565",
  uyari: "#d58a17",
  kritik: "#c84646",
  lacivert: "#233c5a",
  turuncu: "#f2671a",
  petrol: "#298b95",
};

/** Donemsel maliyet grafigindeki gider kategorileri; `alan` API yanitindaki aylik alan adidir. */
export const MALIYET_KATEGORILERI = [
  { alan: "Yakit", etiket: "yonetimPaneli.kategori.yakit", renk: "#659ee8" },
  { alan: "BakimOnarim", etiket: "yonetimPaneli.kategori.bakimOnarim", renk: "#ffa16c" },
  { alan: "Malzeme", etiket: "yonetimPaneli.kategori.malzeme", renk: "#42c4bc" },
  { alan: "Lastik", etiket: "yonetimPaneli.kategori.lastik", renk: "#81c784" },
  { alan: "Diger", etiket: "yonetimPaneli.kategori.diger", renk: "#b69ae8" },
];

/** Filo durum dagilimi renkleri (API Kod'una gore). */
export const FILO_DURUM_RENKLERI = {
  calisan: RENKLER.basari,
  bosta: RENKLER.uyari,
  bakimda: RENKLER.kritik,
  pasif: "rgba(103, 117, 132, 0.45)",
};

/** Envanter ozetinde tip sirasina gore renkler; "Diger" satiri her zaman notr gridir. */
export const ENVANTER_RENKLERI = [RENKLER.lacivert, RENKLER.turuncu, RENKLER.petrol, RENKLER.basari];
export const ENVANTER_DIGER_RENGI = "rgba(103, 117, 132, 0.5)";
