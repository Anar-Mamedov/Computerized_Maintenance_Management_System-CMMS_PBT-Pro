/*
 * Yonetim paneli icin GECICI dummy veri (O-MEGA Dashboard 2.0 prototipindeki ornek kurumsal veri seti).
 * Backend API'si hazir olana kadar yonetimPaneliServisi.js bu verileri dondurur. Alan adlari, API'den
 * beklenen yanit bicimini tarif eder: tum toplam, oran ve degisim degerleri backend'de hesaplanir,
 * istemci yalnizca gosterir. API hazir olunca bu dosya silinir.
 */

export const SON_GUNCELLEME = "2026-11-22T15:07:00";

export const KPI = {
  OperasyonelGider: { Toplam: 41770330, OncekiToplam: 34631806, DegisimYuzde: 20.61 },
  YakitTuketimi: { Litre: 753580, OncekiLitre: 637328, DegisimYuzde: 18.24, IkmalSayisi: 484 },
  CalismaSuresi: { Saat: 24674, OncekiSaat: 20732, DegisimYuzde: 19.01, SaatSayacliEkipman: 26, KmBazliHaric: 5, SayacsizHaric: 1 },
  AktifEkipman: { Aktif: 32, Calisan: 23 },
  AktifPersonel: { Aktif: 24, Gorevde: 21 },
  KullanimOrani: { Oran: 45.19, DegisimPuan: 7.22, IzlenebilirEkipman: 26, AtilEkipman: 6 },
};

const ay = (Ay, Yakit, BakimOnarim, Malzeme, Lastik, Diger, Toplam, DegisimYuzde, VeriVar = true) => ({
  Ay,
  Yakit,
  BakimOnarim,
  Malzeme,
  Lastik,
  Diger,
  Toplam,
  DegisimYuzde,
  VeriVar,
});

/** Yil bazinda aylik maliyet kirilimi. DegisimYuzde bir onceki aya gore degisimdir. */
export const AYLIK_MALIYETLER = {
  2026: {
    YilToplami: 70189634,
    Aylar: [
      ay(1, 4699902, 365034, 182885, 25200, 268000, 5541021, null),
      ay(2, 4208890, 362346, 180197, 75600, 268000, 5095033, -8.05),
      ay(3, 4741070, 400297, 219240, 757000, 268000, 6385607, 25.33),
      ay(4, 4734092, 391391, 174754, 25200, 268000, 5593437, -12.41),
      ay(5, 4881871, 383742, 194993, 75600, 268000, 5804206, 3.77),
      ay(6, 4802055, 392656, 351982, 757000, 268000, 6571693, 13.22),
      ay(7, 4983005, 515645, 248506, 25200, 268000, 6040356, -8.09),
      ay(8, 5050217, 330122, 212576, 75600, 268000, 5936515, -1.72),
      ay(9, 7123560, 317142, 150080, 757000, 268000, 8615782, 45.13),
      ay(10, 7248449, 526030, 145488, 25200, 268000, 8213167, -4.67),
      ay(11, 5364666, 431155, 253396, 75600, 268000, 6392817, -22.16),
      ay(12, 0, 0, 0, 0, 0, 0, null, false),
    ],
  },
  2025: {
    YilToplami: 65694359,
    Aylar: [
      ay(1, 4424493, 341453, 255440, 25200, 268000, 5314586, null),
      ay(2, 3882862, 271823, 150200, 75600, 268000, 4648485, -12.53),
      ay(3, 4296097, 341599, 123230, 757000, 268000, 5785926, 24.47),
      ay(4, 4301665, 274870, 191290, 25200, 268000, 5061025, -12.53),
      ay(5, 4576834, 310440, 143900, 75600, 268000, 5374774, 6.2),
      ay(6, 4392925, 229232, 152480, 757000, 268000, 5799637, 7.9),
      ay(7, 4505158, 390770, 353150, 25200, 268000, 5542278, -4.44),
      ay(8, 4398125, 321419, 240100, 75600, 268000, 5303244, -4.31),
      ay(9, 4294805, 252086, 163950, 757000, 268000, 5735841, 8.16),
      ay(10, 4660705, 299692, 184930, 25200, 268000, 5438527, -5.18),
      ay(11, 4629423, 278165, 165150, 75600, 268000, 5416338, -0.41),
      ay(12, 4657873, 386245, 204580, 757000, 268000, 6273698, 15.83),
    ],
  },
};

export const MALIYET_YILLARI = [2026, 2025];

/** Kod'a gore etiket ve aciklama istemcide cevrilir; Esik degerleri backend parametresidir. */
export const KONTROL_OZETI = [
  { Kod: "calismayanEkipman", Adet: 9, Seviye: "uyari", Esik: 7 },
  { Kod: "tekrarlayanAriza", Adet: 8, Seviye: "kritik", Esik: 3 },
  { Kod: "bakimiGeciken", Adet: 5, Seviye: "kritik", Esik: null },
  { Kod: "yuksekYakitTuketimi", Adet: 4, Seviye: "uyari", Esik: 20 },
  { Kod: "kritikStok", Adet: 7, Seviye: "kritik", Esik: null },
  { Kod: "sayaciGuncellenmeyen", Adet: 7, Seviye: "uyari", Esik: 14 },
  { Kod: "acikIsEmri", Adet: 4, Seviye: "kritik", Esik: 30 },
];

const lokasyon = (LokasyonID, LokasyonAdi, EkipmanSayisi, CalismaSaati, YakitGideri, BakimOnarimGideri, MalzemeGideri, ToplamGider, KullanimOrani, DegisimYuzde) => ({
  LokasyonID,
  LokasyonAdi,
  EkipmanSayisi,
  CalismaSaati,
  YakitGideri,
  BakimOnarimGideri,
  MalzemeGideri,
  ToplamGider,
  KullanimOrani,
  DegisimYuzde,
});

/** ToplamGider; yakit, bakim/onarim ve malzemeye ek olarak lastik ve diger giderleri de kapsar. */
export const LOKASYON_PERFORMANSI = {
  Satirlar: [
    lokasyon(1, "Şantiye A — Kuzey Otoyolu", 9, 5755, 9918525, 708830, 502372, 11948327, 100, 21.07),
    lokasyon(2, "Şantiye B — Maden Sahası", 7, 6724, 10118712, 621493, 319312, 11752317, 71.43, 25.05),
    lokasyon(4, "Şantiye D — Baraj Projesi", 5, 3809, 4166781, 356992, 133336, 5196309, 20, 19.03),
    lokasyon(3, "Şantiye C — Liman Altyapı", 5, 3660, 4202901, 298337, 167328, 5152066, 100, 14.29),
    lokasyon(6, "Doğu Taş Ocağı", 4, 2813, 3578413, 279037, 67816, 4427466, 75, 21.97),
    lokasyon(5, "Merkez Atölye & Park", 2, 1913, 2586620, 248061, 171864, 3293845, 0, 15.12),
  ],
  Toplam: {
    LokasyonSayisi: 6,
    EkipmanSayisi: 32,
    CalismaSaati: 24674,
    YakitGideri: 34571952,
    BakimOnarimGideri: 2512750,
    MalzemeGideri: 1362028,
    ToplamGider: 41770330,
  },
};

/** Durum Kod'larinin etiket ve aciklamalari istemcide cevrilir. */
export const FILO_VERIMLILIGI = {
  ToplamEkipman: 34,
  Dagilim: [
    { Kod: "calisan", Adet: 23, Oran: 67.65 },
    { Kod: "bosta", Adet: 6, Oran: 17.65 },
    { Kod: "bakimda", Adet: 3, Oran: 8.82 },
    { Kod: "pasif", Adet: 2, Oran: 5.88 },
  ],
  KullanimOrani: 45.19,
  CalismaSaati: 24674,
  AtilEkipman: 6,
};

/** Diger: true olan satir, ilk dort tip disindakilerin toplamidir. */
export const ENVANTER_OZETI = {
  ToplamEkipman: 34,
  Tipler: [
    { TipAdi: "Paletli Ekskavatör", Adet: 9, Oran: 26.47, Diger: false },
    { TipAdi: "Kaya & Damperli Kamyon", Adet: 9, Oran: 26.47, Diger: false },
    { TipAdi: "Lastikli Yükleyici", Adet: 6, Oran: 17.65, Diger: false },
    { TipAdi: "Paletli Dozer", Adet: 4, Oran: 11.76, Diger: false },
    { TipAdi: null, Adet: 6, Oran: 17.65, Diger: true },
  ],
};

const ariza = (Ad, Adet, OnarimSaati, KayitliMaliyet, Pay, SiklikGun) => ({ Ad, Adet, OnarimSaati, KayitliMaliyet, Pay, SiklikGun });

/** Ad: null, nedeni belirtilmemis kayitlardir. SiklikGun: null, tekrar araligi hesaplanamayan gruplardir. */
export const ARIZA_ANALIZI = {
  ToplamArizaSayisi: 64,
  ToplamOnarimSaati: 229.5,
  ToplamOnarimMaliyeti: 2262560,
  Tipler: [
    ariza("Motor", 16, 59.25, 628580, 25, 90.3),
    ariza("Aktarma", 14, 53.25, 490596, 21.88, null),
    ariza("Mekanik", 13, 43.5, 419753, 20.31, 80),
    ariza("Elektrik", 13, 39.75, 431162, 20.31, 75),
    ariza("Hidrolik", 8, 33.75, 292469, 12.5, null),
  ],
  Nedenler: [
    ariza("Soğutma sorunu", 16, 59.25, 628580, 25, 90.3),
    ariza(null, 14, 53.25, 490596, 21.88, null),
    ariza("Aşınma", 13, 43.5, 419753, 20.31, 80),
    ariza("Bağlantı temassızlığı", 13, 39.75, 431162, 20.31, 75),
    ariza("Sızdırmazlık kaybı", 8, 33.75, 292469, 12.5, null),
  ],
};

/** Ad: null, nedeni belirtilmemis duruslardir. Pay, donem ici sure payidir. */
export const DURUS_ANALIZI = {
  ToplamDurusSayisi: 77,
  ToplamDurusSaati: 3244.75,
  ToplamKayitliMaliyet: 261050,
  Nedenler: [
    { Ad: "Arıza kaynaklı", Adet: 41, Saat: 2096.17, KayitliMaliyet: 133025, Pay: 64.6 },
    { Ad: "Planlı bakım", Adet: 32, Saat: 1134.08, KayitliMaliyet: 121125, Pay: 34.95 },
    { Ad: "Operatör bekleme", Adet: 1, Saat: 6, KayitliMaliyet: 3600, Pay: 0.18 },
    { Ad: "Malzeme bekleme", Adet: 1, Saat: 4.5, KayitliMaliyet: 2700, Pay: 0.14 },
    { Ad: null, Adet: 1, Saat: 3, KayitliMaliyet: 0, Pay: 0.09 },
  ],
};

const ekipman = (
  EkipmanID,
  EkipmanKodu,
  EkipmanAdi,
  MarkaModel,
  GrupAdi,
  LokasyonAdi,
  Calisma,
  YakitMaliyeti,
  BakimOnarimMaliyeti,
  MalzemeMaliyeti,
  LastikMaliyeti,
  ToplamMaliyet,
  BirimMaliyet
) => ({
  EkipmanID,
  EkipmanKodu,
  EkipmanAdi,
  MarkaModel,
  GrupAdi,
  LokasyonAdi,
  SayacTipi: "saat",
  Calisma,
  YakitMaliyeti,
  BakimOnarimMaliyeti,
  MalzemeMaliyeti,
  LastikMaliyeti,
  ToplamMaliyet,
  BirimMaliyet,
});

/** Toplam maliyete gore ilk 5 ekipman. SayacTipi "saat" ya da "km"; BirimMaliyet buna gore saat ya da km basinadir. */
export const EN_MALIYETLI_EKIPMANLAR = {
  ToplamEkipmanSayisi: 34,
  Satirlar: [
    ekipman(11, "KMY-002", "CAT 745 Kaya Kamyonu", "CAT 745", "Kamyonlar", "Şantiye A — Kuzey Otoyolu", 949, 2011720, 103566, 62664, 75400, 2314050, 2438.41),
    ekipman(1, "EKS-001", "CAT 336 Paletli Ekskavatör", "CAT 336 Next Gen", "Ekskavatörler", "Şantiye A — Kuzey Otoyolu", 1037, 1821606, 182900, 204620, 0, 2248926, 2168.68),
    ekipman(25, "DZR-001", "CAT D8T Paletli Dozer", "CAT D8T", "Dozerler", "Şantiye A — Kuzey Otoyolu", 938, 1931437, 45249, 31920, 0, 2049806, 2185.29),
    ekipman(17, "KMY-008", "Komatsu HM400-5 Kaya Kamyonu", "Komatsu HM400-5", "Kamyonlar", "Şantiye B — Maden Sahası", 1038, 1492107, 169529, 78523, 75400, 1855359, 1787.44),
    ekipman(9, "EKS-009", "CAT 349 Büyük Ekskavatör", "CAT 349", "Ekskavatörler", "Şantiye B — Maden Sahası", 961, 1680676, 37238, 21504, 0, 1779218, 1851.42),
  ],
};

export const GRUP_MALIYETLERI = {
  Satirlar: [
    { GrupID: 1, GrupAdi: "Ekskavatörler", EkipmanSayisi: 9, ToplamGider: 13805264, Pay: 33.05 },
    { GrupID: 2, GrupAdi: "Kamyonlar", EkipmanSayisi: 8, ToplamGider: 9569531, Pay: 22.91 },
    { GrupID: 3, GrupAdi: "Yükleyiciler", EkipmanSayisi: 6, ToplamGider: 8474822, Pay: 20.29 },
    { GrupID: 4, GrupAdi: "Dozerler", EkipmanSayisi: 4, ToplamGider: 6145688, Pay: 14.71 },
    { GrupID: 5, GrupAdi: "Diğer Ekipmanlar", EkipmanSayisi: 5, ToplamGider: 3775025, Pay: 9.04 },
  ],
  Toplam: { EkipmanSayisi: 32, ToplamGider: 41770330, Pay: 100 },
};

/** KullanimOrani = fiili calisma saati / kullanilabilir saat x 100 (backend'de, grup toplamlari uzerinden). */
export const GRUP_KULLANIM_PERFORMANSI = {
  Satirlar: [
    { GrupID: 1, GrupAdi: "Ekskavatörler", EkipmanSayisi: 9, CalismaSaati: 8655, KullanimOrani: 45.79 },
    { GrupID: 2, GrupAdi: "Kamyonlar", EkipmanSayisi: 8, CalismaSaati: 2906, KullanimOrani: 46.13 },
    { GrupID: 3, GrupAdi: "Yükleyiciler", EkipmanSayisi: 6, CalismaSaati: 5663, KullanimOrani: 44.94 },
    { GrupID: 4, GrupAdi: "Dozerler", EkipmanSayisi: 4, CalismaSaati: 3679, KullanimOrani: 43.8 },
    { GrupID: 5, GrupAdi: "Diğer Ekipmanlar", EkipmanSayisi: 5, CalismaSaati: 3771, KullanimOrani: 44.89 },
  ],
  Toplam: { EkipmanSayisi: 32, CalismaSaati: 24674, KullanimOrani: 45.19 },
};

/** Filtredeki lokasyon listesi. */
export const LOKASYONLAR = [
  { LokasyonID: 1, LokasyonKodu: "LOK-01", LokasyonAdi: "Şantiye A — Kuzey Otoyolu" },
  { LokasyonID: 2, LokasyonKodu: "LOK-02", LokasyonAdi: "Şantiye B — Maden Sahası" },
  { LokasyonID: 3, LokasyonKodu: "LOK-03", LokasyonAdi: "Şantiye C — Liman Altyapı" },
  { LokasyonID: 4, LokasyonKodu: "LOK-04", LokasyonAdi: "Şantiye D — Baraj Projesi" },
  { LokasyonID: 5, LokasyonKodu: "LOK-05", LokasyonAdi: "Merkez Atölye & Park" },
  { LokasyonID: 6, LokasyonKodu: "LOK-06", LokasyonAdi: "Doğu Taş Ocağı" },
];

/**
 * Kullanicinin secebilecegi panel rolleri. Lokasyonlar null ise tum lokasyonlar; Perspektifler acik olan sekmelerdir.
 * Gercek uygulamada bu liste oturumdaki kullanicinin yetkilerinden gelir ve lokasyon kisiti backend'de de uygulanir.
 */
export const ROLLER = [
  { RolKodu: "yonetim", RolAdi: "Yönetim", Lokasyonlar: null, Perspektifler: ["yonetim", "operasyon", "depo"] },
  { RolKodu: "makineIkmal", RolAdi: "Makine İkmal Müdürü", Lokasyonlar: null, Perspektifler: ["yonetim", "operasyon", "depo"] },
  { RolKodu: "bakimOperasyon", RolAdi: "Bakım / Operasyon Yöneticisi", Lokasyonlar: [1, 2, 5], Perspektifler: ["yonetim", "operasyon"] },
  { RolKodu: "depoMalzeme", RolAdi: "Depo / Malzeme Yöneticisi", Lokasyonlar: [1, 3, 5], Perspektifler: ["yonetim", "depo"] },
  { RolKodu: "sistem", RolAdi: "Sistem Yöneticisi", Lokasyonlar: null, Perspektifler: ["yonetim", "operasyon", "depo"] },
];
