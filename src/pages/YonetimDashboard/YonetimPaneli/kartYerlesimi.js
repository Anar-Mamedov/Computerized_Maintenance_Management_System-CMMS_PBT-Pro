// Yonetim perspektifindeki kartlarin varsayilan duzeni ve yerlesim hesaplari. Izgara 60 kolondur: ceyrek, ucte bir ve yari ile
// KPI kartlarinin beste birlik genisligi ayni izgaraya oturur.

export const TOPLAM_KOLON = 60;

/** Boyutlandirirken genisligin oturdugu adimlar: on ikide birin ve beste birin katlari. */
const GENISLIK_ADIMLARI = Array.from({ length: TOPLAM_KOLON }, (_, sira) => sira + 1).filter((kolon) => kolon % 5 === 0 || kolon % 12 === 0);
const YUKSEKLIK_ADIMI = 20;
const EN_COK_YUKSEKLIK = 1200;

/** Kartlar arasi bosluk (px); yalnizca KPI kartlarindan olusan satirlar daha siktir. */
const KPI_BOSLUGU = 14;
const PANEL_BOSLUGU = 20;

// KPI karti varsayilan genisliginden dar olunca 1300 px ekranda tutar sigmiyor; bu yuzden yalnizca buyutulebilir.
const KPI = { kpi: true, genislik: 12, enAzGenislik: 12, enAzYukseklik: 140 };
const PANEL = { kpi: false, genislik: 30, enAzGenislik: 15, enAzYukseklik: 200 };

/** Kartlar varsayilan siralariyla; `genislik` 60 kolonluk izgaradaki varsayilan genisliktir. Varsayilan yukseklik icerikten gelir. */
export const KARTLAR = {
  kpiOperasyonelGider: KPI,
  kpiYakit: KPI,
  kpiCalismaSuresi: KPI,
  kpiAktif: KPI,
  kpiKullanim: KPI,
  maliyet: { ...PANEL, genislik: 35 },
  kontrol: { ...PANEL, genislik: 25 },
  lokasyon: { ...PANEL, genislik: 60 },
  filo: PANEL,
  envanter: PANEL,
  ariza: PANEL,
  durus: PANEL,
  ekipman: { ...PANEL, genislik: 60 },
  grupMaliyet: PANEL,
  grupKullanim: PANEL,
};

export const VARSAYILAN_SIRA = Object.keys(KARTLAR);

const sinirla = (deger, enAz, enCok) => Math.min(Math.max(deger, enAz), enCok);
const toplamGenislik = (satir) => satir.reduce((toplam, kart) => toplam + kart.genislik, 0);

/**
 * Kartlari sirayla satirlara dizer; satira sigmayan kart alttaki satira gecer (CSS grid ile ayni kural). Her kart icin satirini,
 * satirdaki baslangic kolonunu, satirin kart araligini ve satirda elle yukseklik verilmis kart olup olmadigini dondurur.
 */
export const kartlariDiz = (sira, genislikBul, yukseklikler) => {
  const satirlar = [];
  sira.forEach((anahtar) => {
    const genislik = genislikBul(anahtar);
    const sonSatir = satirlar.at(-1);
    const baslangic = sonSatir ? toplamGenislik(sonSatir) : 0;
    if (sonSatir && baslangic + genislik <= TOPLAM_KOLON) sonSatir.push({ anahtar, genislik, baslangic });
    else satirlar.push([{ anahtar, genislik, baslangic: 0 }]);
  });

  return satirlar.flatMap((satir, satirNo) => {
    const bosluk = satir.every((kart) => KARTLAR[kart.anahtar].kpi) ? KPI_BOSLUGU : PANEL_BOSLUGU;
    const satirdaYukseklikVar = satir.some((kart) => Boolean(yukseklikler[kart.anahtar]));
    return satir.map((kart) => ({ ...kart, satir: satirNo, bosluk, satirdaYukseklikVar }));
  });
};

/**
 * Kartin sag kenari cekilince olusan genislikler. Sagindaki kart, satiri dolu tutacak kadar buyur ya da kuculur; en az
 * genisliginin altina inecekse kendi genisligini korur ve alttaki satira gecer.
 */
export const genisligiUygula = (dizilim, kart, istenen) => {
  const enCok = TOPLAM_KOLON - kart.baslangic;
  const adimlar = [...GENISLIK_ADIMLARI.filter((adim) => adim >= KARTLAR[kart.anahtar].enAzGenislik && adim < enCok), enCok];
  const genislik = adimlar.reduce((enYakin, adim) => (Math.abs(adim - istenen) < Math.abs(enYakin - istenen) ? adim : enYakin));

  const satir = dizilim.filter((diger) => diger.satir === kart.satir);
  const komsu = satir.find((diger) => diger.baslangic === kart.baslangic + kart.genislik);
  if (!komsu) return { [kart.anahtar]: genislik };

  const eskiToplam = toplamGenislik(satir);
  const yeniToplam = eskiToplam - kart.genislik + genislik;
  const hedefToplam = eskiToplam === TOPLAM_KOLON ? TOPLAM_KOLON : Math.min(yeniToplam, TOPLAM_KOLON);
  const komsuGenisligi = komsu.genislik + hedefToplam - yeniToplam;
  const sigar = komsuGenisligi >= KARTLAR[komsu.anahtar].enAzGenislik;
  return { [kart.anahtar]: genislik, [komsu.anahtar]: sigar ? komsuGenisligi : komsu.genislik };
};

/** Piksel yuksekligini adima yuvarlar ve kartin sinirlari icinde tutar. */
export const yuksekligeOturt = (anahtar, piksel) => sinirla(Math.round(piksel / YUKSEKLIK_ADIMI) * YUKSEKLIK_ADIMI, KARTLAR[anahtar].enAzYukseklik, EN_COK_YUKSEKLIK);

const bilinenOlculer = (olculer, gecerli) => Object.fromEntries(Object.entries(olculer ?? {}).filter(([anahtar, deger]) => KARTLAR[anahtar] && gecerli(anahtar, deger)));

/** Tarayicidaki kaydi dogrular: olmayan kartlari ve gecersiz olculeri atar, kayitta olmayan yeni kartlari sona ekler. */
export const yerlesimiDogrula = (kayit) => {
  const kayitliSira = Array.isArray(kayit?.sira) ? [...new Set(kayit.sira)].filter((anahtar) => KARTLAR[anahtar]) : [];
  return {
    sira: [...kayitliSira, ...VARSAYILAN_SIRA.filter((anahtar) => !kayitliSira.includes(anahtar))],
    genislikler: bilinenOlculer(kayit?.genislikler, (anahtar, deger) => Number.isInteger(deger) && deger >= KARTLAR[anahtar].enAzGenislik && deger <= TOPLAM_KOLON),
    yukseklikler: bilinenOlculer(kayit?.yukseklikler, (anahtar, deger) => Number.isFinite(deger) && deger === yuksekligeOturt(anahtar, deger)),
  };
};
