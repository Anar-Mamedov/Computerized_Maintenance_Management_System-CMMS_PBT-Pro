/*
 * Geçici sunum ekranının (PBT-83) demo verisi. API yoktur; tasarımdaki (omega-location-grove.lovable.app) veri üretecinin
 * birebir aktarımıdır. Rastgelelik sabit tohumla çalıştığı için her açılışta tasarımdaki aynı kayıtlar çıkar:
 * 248 ekipman, 386 personel, 8 depo, 5 tank, 3 proje, 8 belge. Üretim sırası değişirse kayıtlar da değişir.
 */

const lokasyon = (id, ad, ustId, tip, masrafMerkezi, yonetici) => ({
  id,
  ad,
  ustId,
  aktif: true,
  tip,
  masrafMerkezi,
  yonetici,
  bina: "",
  kat: "",
  malzemeDepo: "",
  eposta: "",
  aciklama: "",
});

export const LOKASYONLAR = [
  lokasyon("loc-global", "GLOBAL HEAVY CONSTRUCTION - DEMO", null, "Şirket", "MM-1000", "Selim Aydın"),
  lokasyon("loc-regional", "REGIONAL CONSTRUCTION OPERATIONS", "loc-global", "Bölge", "MM-1100", "Ayşe Korkmaz"),
  lokasyon("loc-wc", "WEST COAST REFINERY EXPANSION", "loc-regional", "Şantiye", "MM-1110", "Murat Yıldız"),
  lokasyon("loc-wc-civil", "WEST COAST - CIVIL & EARTHWORKS", "loc-wc", "Saha", "MM-1111", "Hakan Demir"),
  lokasyon("loc-wc-mech", "WEST COAST - MECHANICAL & HEAVY LIFTING", "loc-wc", "Saha", "MM-1112", "Emre Şahin"),
  lokasyon("loc-wc-roads", "WEST COAST - ROADS & UTILITIES", "loc-wc", "Saha", "MM-1113", "Zeynep Kaya"),
  lokasyon("loc-wc-tank", "WEST COAST - TANK FARM CONSTRUCTION", "loc-wc", "Saha", "MM-1114", "Burak Çelik"),
  lokasyon("loc-north", "NORTH CEMENT PLANT CONSTRUCTION", "loc-regional", "Şantiye", "MM-1120", "Deniz Arslan"),
  lokasyon("loc-central", "CENTRAL EQUIPMENT SERVICES", "loc-regional", "Atölye", "MM-1130", "Cem Öztürk"),
];

/** Ekran açıldığında alt lokasyonları görünen lokasyonlar. */
export const ACIK_LOKASYONLAR = ["loc-global", "loc-regional"];

export const LOKASYON_TIPLERI = ["Şirket", "Bölge", "Şantiye", "Saha", "Atölye", "Ofis"];

/** Tohumlu rastgele sayı üreteci (mulberry32): aynı tohum her zaman aynı diziyi verir. */
function rastgeleUretici(tohum) {
  let durum = tohum;
  return () => {
    durum = (durum + 1831565813) | 0;
    let deger = Math.imul(durum ^ (durum >>> 15), 1 | durum);
    deger = (deger + Math.imul(deger ^ (deger >>> 7), 61 | deger)) ^ deger;
    return ((deger ^ (deger >>> 14)) >>> 0) / 4294967296;
  };
}

function karistir(liste, rastgele) {
  const sonuc = [...liste];
  for (let i = sonuc.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [sonuc[i], sonuc[j]] = [sonuc[j], sonuc[i]];
  }
  return sonuc;
}

const sirayla = (liste, sira) => liste[sira % liste.length];

const EKIPMAN_MODELLERI = [
  { onEk: "EX", ad: "CAT 336 EKSKAVATÖR", birim: "sa" },
  { onEk: "WL", ad: "XCMG ZL50GN LODER", birim: "sa" },
  { onEk: "DZ", ad: "KOMATSU D155 DOZER", birim: "sa" },
  { onEk: "DT", ad: "VOLVO A40G DAMPER", birim: "sa" },
  { onEk: "GR", ad: "CAT 140 GREYDER", birim: "sa" },
  { onEk: "CR", ad: "LIEBHERR LTM 1100 MOBİL VİNÇ", birim: "sa" },
  { onEk: "TR", ad: "MERCEDES AROCS 4142 KAMYON", birim: "km" },
  { onEk: "MX", ad: "FORD CARGO 3542 MİKSER", birim: "km" },
  { onEk: "CP", ad: "BOMAG BW 213 SİLİNDİR", birim: "sa" },
  { onEk: "FL", ad: "MANITOU MT 1840 TELEHANDLER", birim: "sa" },
  { onEk: "GN", ad: "AKSA APD 550 JENERATÖR", birim: "sa" },
  { onEk: "PK", ad: "TOYOTA HILUX PİKAP", birim: "km" },
];

const DURUMLAR = ["calisiyor", "bosta", "bakimda", "arizali"];

const EKIPMAN_KOTALARI = [
  { lokasyonId: "loc-wc-civil", kota: { calisiyor: 36, bosta: 7, bakimda: 4, arizali: 1 } },
  { lokasyonId: "loc-wc-mech", kota: { calisiyor: 27, bosta: 5, bakimda: 3, arizali: 1 } },
  { lokasyonId: "loc-wc-roads", kota: { calisiyor: 23, bosta: 4, bakimda: 2, arizali: 1 } },
  { lokasyonId: "loc-wc-tank", kota: { calisiyor: 10, bosta: 2, bakimda: 1, arizali: 1 } },
  { lokasyonId: "loc-north", kota: { calisiyor: 72, bosta: 14, bakimda: 7, arizali: 3 } },
  { lokasyonId: "loc-central", kota: { calisiyor: 16, bosta: 4, bakimda: 3, arizali: 1 } },
];

/** Üretilmeyen, kodu ve sayacı elle verilmiş ekipmanlar; hepsi WEST COAST - CIVIL & EARTHWORKS lokasyonundadır. */
const SABIT_EKIPMAN_LOKASYONU = "loc-wc-civil";
const SABIT_EKIPMANLAR = [
  { kod: "EX-001", ad: "CAT 336 EKSKAVATÖR", durum: "calisiyor", sayac: 4982, sayacBirimi: "sa" },
  { kod: "WL-004", ad: "XCMG ZL50GN LODER", durum: "calisiyor", sayac: 6248, sayacBirimi: "sa" },
  { kod: "DZ-012", ad: "KOMATSU D155 DOZER", durum: "bakimda", sayac: 3571, sayacBirimi: "sa" },
  { kod: "DT-023", ad: "VOLVO A40G DAMPER", durum: "bosta", sayac: 2940, sayacBirimi: "sa" },
  { kod: "GR-008", ad: "CAT 140 GREYDER", durum: "calisiyor", sayac: 5120, sayacBirimi: "sa" },
];

function kodUretici(kullanilanKodlar) {
  const kodlar = new Set(kullanilanKodlar);
  const siradaki = new Map();
  return (onEk) => {
    let sira = siradaki.get(onEk) ?? 1;
    const kodYaz = () => `${onEk}-${String(sira).padStart(3, "0")}`;
    while (kodlar.has(kodYaz())) sira += 1;
    const kod = kodYaz();
    siradaki.set(onEk, sira + 1);
    kodlar.add(kod);
    return kod;
  };
}

function ekipmanlariUret() {
  const rastgele = rastgeleUretici(20261220);
  const kodUret = kodUretici(SABIT_EKIPMANLAR.map((ekipman) => ekipman.kod));
  const ekipmanlar = [];
  let modelSirasi = 0;

  EKIPMAN_KOTALARI.forEach(({ lokasyonId, kota }) => {
    const sabitler = lokasyonId === SABIT_EKIPMAN_LOKASYONU ? SABIT_EKIPMANLAR : [];
    sabitler.forEach((ekipman) => ekipmanlar.push({ ...ekipman, id: `eq-${ekipman.kod}`, lokasyonId }));

    const kalanDurumlar = DURUMLAR.flatMap((durum) => {
      const sabitAdedi = sabitler.filter((ekipman) => ekipman.durum === durum).length;
      return Array(kota[durum] - sabitAdedi).fill(durum);
    });

    karistir(kalanDurumlar, rastgele).forEach((durum) => {
      const model = sirayla(EKIPMAN_MODELLERI, modelSirasi++);
      const kod = kodUret(model.onEk);
      const sayacYok = rastgele() < 0.05;
      const sayacUret = () => (model.birim === "km" ? Math.round(20000 + rastgele() * 180000) : Math.round(600 + rastgele() * 9000));
      ekipmanlar.push({ id: `eq-${kod}`, kod, ad: model.ad, durum, sayac: sayacYok ? null : sayacUret(), sayacBirimi: model.birim, lokasyonId });
    });
  });

  return ekipmanlar;
}

const PERSONEL_GRUPLARI = [
  {
    id: "grp-operator",
    ad: "Operatör",
    gorevler: ["Ekskavatör Operatörü", "Loder Operatörü", "Dozer Operatörü", "Vinç Operatörü", "Greyder Operatörü", "Silindir Operatörü"],
    ekipmanBirimi: "sa",
  },
  { id: "grp-driver", ad: "Sürücü", gorevler: ["Damper Şoförü", "Kamyon Şoförü", "Mikser Şoförü", "Servis Şoförü"], ekipmanBirimi: "km" },
  { id: "grp-maintenance", ad: "Bakım Personeli", gorevler: ["Makine Teknisyeni", "Oto Elektrikçi", "Kaynakçı", "Yağcı"], ekipmanBirimi: null },
  { id: "grp-other", ad: "Diğer Personel", gorevler: ["Şantiye Şefi", "Puantör", "İSG Uzmanı", "Depo Sorumlusu"], ekipmanBirimi: null },
];

/** Adetler PERSONEL_GRUPLARI sırasındadır. */
const PERSONEL_ADETLERI = [
  { lokasyonId: "loc-wc-civil", adetler: [45, 22, 11, 7] },
  { lokasyonId: "loc-wc-mech", adetler: [27, 14, 7, 4] },
  { lokasyonId: "loc-wc-roads", adetler: [24, 12, 6, 4] },
  { lokasyonId: "loc-wc-tank", adetler: [16, 8, 4, 3] },
  { lokasyonId: "loc-north", adetler: [76, 38, 18, 12] },
  { lokasyonId: "loc-central", adetler: [8, 6, 12, 2] },
];

const ADLAR =
  "Ahmet Mehmet Mustafa Ali Hüseyin Hasan İbrahim İsmail Osman Yusuf Murat Ömer Ramazan Halil Süleyman Fatma Ayşe Emine Zeynep Elif Kemal Serkan Volkan Tolga Gökhan Onur Barış Uğur Sinan Erdem".split(
    " "
  );
const SOYADLAR =
  "Yılmaz Kaya Demir Çelik Şahin Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Çetin Kara Koç Kurt Özkan Şimşek Polat Korkmaz Erdoğan Güneş Aksoy Bulut Tekin Acar Güler Bozkurt".split(
    " "
  );

/** Operatörler saat, sürücüler km sayaçlı ekipmanlara sırayla bağlanır; her dokuz kişiden biri ikinci bir ekipman da alır. */
function bagliEkipmanlar(uygunEkipmanlar, sira) {
  if (sira >= uygunEkipmanlar.length) return [];
  const ikinciVar = sira % 9 === 4 && uygunEkipmanlar.length > 1;
  return ikinciVar ? [uygunEkipmanlar[sira].id, sirayla(uygunEkipmanlar, sira + 1).id] : [uygunEkipmanlar[sira].id];
}

function personelleriUret(ekipmanlar) {
  const personeller = [];
  PERSONEL_ADETLERI.forEach(({ lokasyonId, adetler }) => {
    const lokasyonEkipmanlari = ekipmanlar.filter((ekipman) => ekipman.lokasyonId === lokasyonId);
    PERSONEL_GRUPLARI.forEach((grup, grupSirasi) => {
      const uygunEkipmanlar = lokasyonEkipmanlari.filter((ekipman) => ekipman.sayacBirimi === grup.ekipmanBirimi);
      for (let i = 0; i < adetler[grupSirasi]; i++) {
        const no = personeller.length + 1;
        personeller.push({
          id: `per-${no}`,
          sicilNo: `P-${String(10000 + no * 7).padStart(5, "0")}`,
          ad: `${sirayla(ADLAR, no * 7)} ${sirayla(SOYADLAR, no * 11 + Math.floor(no / 30))}`,
          gorev: sirayla(grup.gorevler, i),
          grupId: grup.id,
          ekipmanIdleri: bagliEkipmanlar(uygunEkipmanlar, i),
          lokasyonId,
        });
      }
    });
  });
  return personeller;
}

/** `malzemeler`: depodaki ilk ve son malzeme numarası; aynı malzeme birden çok depoda bulunabilir. */
const DEPO_TANIMLARI = [
  { id: "dep-101", kod: "DP-101", ad: "İNŞAAT ANA DEPO", lokasyonId: "loc-wc-civil", malzemeler: [1, 420], stokDegeri: 3180000, kritik: 9 },
  { id: "dep-102", kod: "DP-102", ad: "MEKANİK YEDEK PARÇA DEPOSU", lokasyonId: "loc-wc-mech", malzemeler: [300, 620], stokDegeri: 2740000, kritik: 7 },
  { id: "dep-103", kod: "DP-103", ad: "YOL MALZEME DEPOSU", lokasyonId: "loc-wc-roads", malzemeler: [550, 800], stokDegeri: 1560000, kritik: 5 },
  { id: "dep-104", kod: "DP-104", ad: "TANK SAHASI SARF DEPOSU", lokasyonId: "loc-wc-tank", malzemeler: [760, 918], stokDegeri: 940000, kritik: 3 },
  { id: "dep-201", kod: "DP-201", ad: "ÇİMENTO SAHASI ANA DEPO", lokasyonId: "loc-north", malzemeler: [1, 380], stokDegeri: 4250000, kritik: 8 },
  { id: "dep-202", kod: "DP-202", ad: "ELEKTRİK MALZEME DEPOSU", lokasyonId: "loc-north", malzemeler: [350, 700], stokDegeri: 2100000, kritik: 6 },
  { id: "dep-203", kod: "DP-203", ad: "LASTİK VE YAĞ DEPOSU", lokasyonId: "loc-north", malzemeler: [900, 1100], stokDegeri: 1380000, kritik: 4 },
  { id: "dep-301", kod: "DP-301", ad: "YEDEK PARÇA MERKEZ DEPO", lokasyonId: "loc-central", malzemeler: [1, 260], stokDegeri: 1975000, kritik: 5 },
];

/** Son hareket ve belge tarihleri Türkiye saatiyledir. */
const TANKLAR = [
  {
    id: "tank-11",
    kod: "TAN00011",
    ad: "ANA YAKIT TANKI",
    yakitTipi: "Motorin",
    kapasite: 30000,
    mevcut: 21500,
    kritikMiktar: 5000,
    sonHareketTarihi: "2026-12-19T16:40",
    sonHareket: "Yakıt girişi · 8.000 Lt",
    lokasyonId: "loc-wc-civil",
  },
  {
    id: "tank-12",
    kod: "TAN00012",
    ad: "MOBİL YAKIT TANKI",
    yakitTipi: "Motorin",
    kapasite: 5000,
    mevcut: 900,
    kritikMiktar: 1000,
    sonHareketTarihi: "2026-12-20T08:15",
    sonHareket: "Ekipmana dolum · 320 Lt",
    lokasyonId: "loc-wc-mech",
  },
  {
    id: "tank-13",
    kod: "TAN00013",
    ad: "SAHA STOK TANKI",
    yakitTipi: "Motorin",
    kapasite: 120000,
    mevcut: 174269.4,
    kritikMiktar: 15000,
    sonHareketTarihi: "2026-12-18T12:05",
    sonHareket: "Yakıt girişi · 62.000 Lt",
    lokasyonId: "loc-wc-roads",
  },
  {
    id: "tank-21",
    kod: "TAN00021",
    ad: "ÇİMENTO SAHASI YAKIT TANKI",
    yakitTipi: "Motorin",
    kapasite: 50000,
    mevcut: 32750,
    kritikMiktar: 8000,
    sonHareketTarihi: "2026-12-19T18:20",
    sonHareket: "Ekipmana dolum · 410 Lt",
    lokasyonId: "loc-north",
  },
  {
    id: "tank-31",
    kod: "TAN00031",
    ad: "ATÖLYE BENZİN TANKI",
    yakitTipi: "Benzin",
    kapasite: null,
    mevcut: 4200,
    kritikMiktar: null,
    sonHareketTarihi: "2026-12-17T10:30",
    sonHareket: "Yakıt girişi · 2.000 Lt",
    lokasyonId: "loc-central",
  },
];

const PROJELER = [
  {
    id: "prj-1",
    kod: "PR-001",
    ad: "WEST COAST RAFİNERİ GENİŞLEME PROJESİ",
    durum: "Devam Ediyor",
    lokasyonIdleri: ["loc-wc-civil", "loc-wc-mech", "loc-wc-roads", "loc-wc-tank"],
  },
  { id: "prj-2", kod: "PR-002", ad: "NORTH ÇİMENTO FABRİKASI İNŞAATI", durum: "Devam Ediyor", lokasyonIdleri: ["loc-north"] },
  { id: "prj-3", kod: "PR-003", ad: "MERKEZİ EKİPMAN HİZMETLERİ", durum: "Planlama", lokasyonIdleri: ["loc-central"] },
];

const BELGELER = [
  { id: "doc-1", ad: "Şantiye Kuruluş İzni.pdf", tur: "PDF", boyutKb: 842, ekleyen: "Murat Yıldız", tarih: "2026-03-14", lokasyonId: "loc-wc" },
  { id: "doc-2", ad: "Saha Yerleşim Planı Rev.3.dwg", tur: "DWG", boyutKb: 5120, ekleyen: "Hakan Demir", tarih: "2026-06-02", lokasyonId: "loc-wc-civil" },
  { id: "doc-3", ad: "Hafriyat Döküm Sahası Tutanağı.pdf", tur: "PDF", boyutKb: 310, ekleyen: "Hakan Demir", tarih: "2026-09-21", lokasyonId: "loc-wc-civil" },
  { id: "doc-4", ad: "Ağır Kaldırma Planı.xlsx", tur: "XLSX", boyutKb: 196, ekleyen: "Emre Şahin", tarih: "2026-10-05", lokasyonId: "loc-wc-mech" },
  { id: "doc-5", ad: "Yol Güzergâh Onayı.pdf", tur: "PDF", boyutKb: 1280, ekleyen: "Zeynep Kaya", tarih: "2026-08-12", lokasyonId: "loc-wc-roads" },
  { id: "doc-6", ad: "ÇED Olumlu Belgesi.pdf", tur: "PDF", boyutKb: 2240, ekleyen: "Deniz Arslan", tarih: "2026-02-08", lokasyonId: "loc-north" },
  { id: "doc-7", ad: "Kira Sözleşmesi - Atölye.pdf", tur: "PDF", boyutKb: 654, ekleyen: "Cem Öztürk", tarih: "2026-01-19", lokasyonId: "loc-central" },
  { id: "doc-8", ad: "Bölge Organizasyon Şeması.pdf", tur: "PDF", boyutKb: 420, ekleyen: "Ayşe Korkmaz", tarih: "2026-11-03", lokasyonId: "loc-regional" },
];

const ekipmanlar = ekipmanlariUret();

/** Lokasyonlara bağlı tüm demo kayıtları. */
export const KAYITLAR = {
  ekipmanlar,
  personelGruplari: PERSONEL_GRUPLARI.map(({ id, ad }) => ({ id, ad })),
  personeller: personelleriUret(ekipmanlar),
  depolar: DEPO_TANIMLARI,
  tanklar: TANKLAR,
  projeler: PROJELER,
  belgeler: BELGELER,
};
