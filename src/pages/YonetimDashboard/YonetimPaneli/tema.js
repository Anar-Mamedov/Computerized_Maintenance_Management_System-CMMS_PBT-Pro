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

/** antd bilesenleri (onay kutusu, tarih secici, yukleniyor) tasarimin marka rengini kullanir. */
export const ANTD_TEMASI = { token: { colorPrimary: "#f2671a" } };

/** Donemsel maliyet grafigindeki gider kategorileri; `alan` API yanitindaki aylik alan, `seri` SeriDrilldowns anahtaridir. */
export const MALIYET_KATEGORILERI = [
  { alan: "Yakit", seri: "YAKIT", etiket: "yonetimPaneli.kategori.yakit", renk: "#659ee8" },
  { alan: "BakimOnarim", seri: "BAKIM", etiket: "yonetimPaneli.kategori.bakimOnarim", renk: "#ffa16c" },
  { alan: "Malzeme", seri: "MALZEME", etiket: "yonetimPaneli.kategori.malzeme", renk: "#42c4bc" },
  { alan: "Lastik", seri: "LASTIK", etiket: "yonetimPaneli.kategori.lastik", renk: "#81c784" },
  { alan: "DigerGiderler", seri: "DIGER", etiket: "yonetimPaneli.kategori.diger", renk: "#b69ae8" },
];

/** Filo durum dagilimi renkleri (API Key'ine gore). */
export const FILO_DURUM_RENKLERI = {
  CALISAN: RENKLER.basari,
  BOSTA: RENKLER.uyari,
  BAKIMDA: RENKLER.kritik,
  PASIF: "rgba(103, 117, 132, 0.45)",
};

/** Envanter ozetinde tip sirasina gore renkler; "Diger" satiri her zaman notr gridir. */
export const ENVANTER_RENKLERI = [RENKLER.lacivert, RENKLER.turuncu, RENKLER.petrol, RENKLER.basari];
export const ENVANTER_DIGER_RENGI = "rgba(103, 117, 132, 0.5)";
