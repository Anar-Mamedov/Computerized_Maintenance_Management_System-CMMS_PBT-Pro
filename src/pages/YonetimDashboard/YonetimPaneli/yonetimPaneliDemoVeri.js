/*
 * Yonetim paneli detay (drilldown) pencereleri icin GECICI demo veri ureteci.
 * O-MEGA Dashboard 2.0 prototipindeki sabit tohumlu ureteclerin aynisidir: ayni tohum ve ayni cagri sirasiyla
 * ayni ekipman, sayac, yakit, is emri, malzeme, lastik, diger gider, ariza ve durus kayitlarini uretir; bu yuzden
 * panellerdeki toplamlarla (yonetimPaneliMock.js) birebir tutarlidir. Rastgele sayi cagrilarinin sirasi degistirilmemelidir.
 * Backend API'si hazir olunca bu dosya silinir.
 */

export const REFERANS_TARIHI = "2026-11-22";

/** Prototipin varsayilan donemi (Son 6 Ay); mock veri bu donem ve tum lokasyonlar icin dondurulur. */
export const DEMO_DONEM = { baslangic: "2026-06-01", bitis: "2026-11-22" };

export const LOKASYONLAR = [
  { id: "loc-1", code: "LOK-01", name: "Şantiye A — Kuzey Otoyolu" },
  { id: "loc-2", code: "LOK-02", name: "Şantiye B — Maden Sahası" },
  { id: "loc-3", code: "LOK-03", name: "Şantiye C — Liman Altyapı" },
  { id: "loc-4", code: "LOK-04", name: "Şantiye D — Baraj Projesi" },
  { id: "loc-5", code: "LOK-05", name: "Merkez Atölye & Park" },
  { id: "loc-6", code: "LOK-06", name: "Doğu Taş Ocağı" },
];

export const GRUPLAR = [
  { id: "grp-exc", name: "Ekskavatörler" },
  { id: "grp-trk", name: "Kamyonlar" },
  { id: "grp-ldr", name: "Yükleyiciler" },
  { id: "grp-doz", name: "Dozerler" },
  { id: "grp-oth", name: "Diğer Ekipmanlar" },
];

export const DEPOLAR = [
  { id: "wh-1", code: "DEP-01", name: "Şantiye A Saha Deposu", locationId: "loc-1" },
  { id: "wh-2", code: "DEP-02", name: "Maden Sahası Yedek Parça Deposu", locationId: "loc-2" },
  { id: "wh-3", code: "DEP-03", name: "Merkez Ana Depo", locationId: "loc-5" },
  { id: "wh-4", code: "DEP-04", name: "Liman & Baraj Bölge Deposu", locationId: "loc-3" },
];

// [id, kod, ad, kategori, birim, depo, mevcutStok, kritikSeviye, birimMaliyet, sonHareketTarihi]
export const MALZEMELER = [
  ["mat-01", "MLZ-1042", "Hidrolik Ana Pompa Keçe Takımı", "Hidrolik", "Takım", "wh-1", 2, 5, 14800, "2026-11-19"],
  ["mat-02", "MLZ-1088", "Yürüyüş Palet Baklası (36 Ton)", "Alt Takım", "Adet", "wh-1", 18, 12, 4650, "2026-11-21"],
  ["mat-03", "MLZ-1105", "Motor Yağı 15W-40 Ağır Hizmet (20L)", "Yağ & Sıvı", "Bidon", "wh-3", 6, 15, 3450, "2026-11-20"],
  ["mat-04", "MLZ-1140", "Yüksek Basınç Hidrolik Hortum 1.5m", "Hidrolik", "Adet", "wh-2", 4, 10, 2950, "2026-11-18"],
  ["mat-05", "MLZ-1192", "Kova Tırnağı & Pim Seti (CAT J460)", "Aşınma Parçası", "Set", "wh-1", 24, 10, 6200, "2026-11-22"],
  ["mat-06", "MLZ-1210", "Hava Filtresi Çift Kademeli", "Filtre", "Adet", "wh-3", 7, 12, 2150, "2026-11-17"],
  ["mat-07", "MLZ-1255", "Yakıt Su Ayırıcı Filtre", "Filtre", "Adet", "wh-4", 5, 10, 1680, "2026-11-16"],
  ["mat-08", "MLZ-1302", "Şanzıman Kavrama Balata Seti", "Güç Aktarım", "Set", "wh-2", 1, 3, 28500, "2026-11-14"],
  ["mat-09", "MLZ-1340", "Hidrolik Yağ ISO VG 46 (208L Varil)", "Yağ & Sıvı", "Varil", "wh-3", 11, 6, 19200, "2026-11-21"],
  ["mat-10", "MLZ-1385", "Turboşarj Revizyon Kiti", "Motor", "Takım", "wh-3", 3, 2, 34200, "2026-11-11"],
  ["mat-11", "MLZ-1420", "Fren Balata Takımı (Ağır Damper)", "Fren Sistemi", "Takım", "wh-4", 3, 8, 7900, "2026-11-15"],
  ["mat-12", "MLZ-1490", "Alternatör 24V 100A", "Elektrik", "Adet", "wh-1", 5, 3, 11400, "2026-11-13"],
].map(([id, code, name, category, unit, warehouseId, currentStock, criticalLevel, unitCost, lastMovementDate]) => ({
  id,
  code,
  name,
  category,
  unit,
  warehouseId,
  currentStock,
  criticalLevel,
  unitCost,
  lastMovementDate,
}));

const PE = "Paletli Ekskavatör";
const KDK = "Kaya & Damperli Kamyon";
const LY = "Lastikli Yükleyici";
const PD = "Paletli Dozer";
const GS = "Greyder & Silindir";
const ED = "Enerji & Destek";

// [id, kod, ad, marka, model, seriNo, yil, grup, tip, lokasyon, sayacTipi, durum, aktifKayit, sonCalisma, sonSayacTarihi, sonSayac, atilGun, sayacGecikmeGun, beklenenYakit (L/saat), operator]
export const EKIPMANLAR = [
  [
    "eq-01",
    "EKS-001",
    "CAT 336 Paletli Ekskavatör",
    "CAT",
    "336 Next Gen",
    "CAT0336X9012",
    2022,
    "grp-exc",
    PE,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    6480,
    0,
    0,
    29,
    "Ahmet Karahan",
  ],
  [
    "eq-02",
    "EKS-002",
    "Komatsu PC360LC-11",
    "Komatsu",
    "PC360LC-11",
    "KMT360B4421",
    2021,
    "grp-exc",
    PE,
    "loc-2",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-21",
    7820,
    0,
    1,
    28,
    "Mustafa Şahin",
  ],
  [
    "eq-03",
    "EKS-003",
    "Volvo EC380E Ekskavatör",
    "Volvo",
    "EC380E",
    "VLV380E7719",
    2023,
    "grp-exc",
    PE,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    4120,
    0,
    0,
    30,
    "Ramazan Öztürk",
  ],
  [
    "eq-04",
    "EKS-004",
    "Hitachi ZX350LC-6",
    "Hitachi",
    "ZX350LC-6",
    "HTC350L2208",
    2020,
    "grp-exc",
    PE,
    "loc-3",
    "hour",
    "working",
    true,
    "2026-11-21",
    "2026-11-21",
    8910,
    1,
    1,
    27,
    "İbrahim Kurt",
  ],
  [
    "eq-05",
    "EKS-005",
    "CAT 320 GC Ekskavatör",
    "CAT",
    "320 GC",
    "CAT0320G5510",
    2022,
    "grp-exc",
    PE,
    "loc-4",
    "hour",
    "idle",
    true,
    "2026-11-11",
    "2026-11-11",
    3540,
    11,
    11,
    19,
    "Ömer Faruk Yalçın",
  ],
  [
    "eq-06",
    "EKS-006",
    "Liebherr R945 Ekskavatör",
    "Liebherr",
    "R945",
    "LBR945K3104",
    2021,
    "grp-exc",
    PE,
    "loc-2",
    "hour",
    "maintenance",
    true,
    "2026-11-08",
    "2026-11-08",
    6115,
    14,
    14,
    33,
    "Selçuk Arslan",
  ],
  [
    "eq-07",
    "EKS-007",
    "Hyundai HX300SL",
    "Hyundai",
    "HX300SL",
    "HYN300S8821",
    2020,
    "grp-exc",
    PE,
    "loc-6",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-03",
    5980,
    0,
    19,
    25,
    "Bülent Korkmaz",
  ],
  [
    "eq-08",
    "EKS-008",
    "Doosan DX340LC-5",
    "Doosan",
    "DX340LC-5",
    "DSN340L1142",
    2019,
    "grp-exc",
    PE,
    "loc-5",
    "hour",
    "idle",
    true,
    "2026-11-05",
    "2026-11-05",
    9420,
    17,
    17,
    26,
    "Atanmadı",
  ],
  [
    "eq-09",
    "EKS-009",
    "CAT 349 Büyük Ekskavatör",
    "CAT",
    "349",
    "CAT0349H6602",
    2023,
    "grp-exc",
    PE,
    "loc-2",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    4890,
    0,
    0,
    38,
    "Cemal Güneş",
  ],
  [
    "eq-10",
    "KMY-001",
    "Volvo A40G Belden Kırma",
    "Volvo",
    "A40G",
    "VLV40G3301",
    2022,
    "grp-trk",
    KDK,
    "loc-2",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    5720,
    0,
    0,
    32,
    "Ercan Polat",
  ],
  [
    "eq-11",
    "KMY-002",
    "CAT 745 Kaya Kamyonu",
    "CAT",
    "745",
    "CAT745R7781",
    2021,
    "grp-trk",
    KDK,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    6940,
    0,
    0,
    35,
    "Murat Aksoy",
  ],
  [
    "eq-12",
    "KMY-003",
    "Mercedes Arocs 4145K (8x4)",
    "Mercedes-Benz",
    "Arocs 4145K",
    "WDB4145K0081",
    2023,
    "grp-trk",
    KDK,
    "loc-1",
    "km",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    142800,
    0,
    0,
    null,
    "İsmail Doğan",
  ],
  [
    "eq-13",
    "KMY-004",
    "Scania G450 XT Damper",
    "Scania",
    "G450 XT",
    "YS2G450X4419",
    2022,
    "grp-trk",
    KDK,
    "loc-3",
    "km",
    "working",
    true,
    "2026-11-21",
    "2026-11-21",
    168450,
    1,
    1,
    null,
    "Hasan Koç",
  ],
  [
    "eq-14",
    "KMY-005",
    "Mercedes Arocs 4142B",
    "Mercedes-Benz",
    "Arocs 4142B",
    "WDB4142B9120",
    2021,
    "grp-trk",
    KDK,
    "loc-4",
    "km",
    "working",
    true,
    "2026-11-22",
    "2026-11-01",
    194320,
    0,
    21,
    null,
    "Kadir Yavuz",
  ],
  [
    "eq-15",
    "KMY-006",
    "Ford Trucks 4142D Damper",
    "Ford Trucks",
    "4142D",
    "NM04142D6623",
    2020,
    "grp-trk",
    KDK,
    "loc-6",
    "km",
    "idle",
    true,
    "2026-11-10",
    "2026-11-10",
    221900,
    12,
    12,
    null,
    "Orhan Taş",
  ],
  [
    "eq-16",
    "KMY-007",
    "Volvo FMX 500 8x4",
    "Volvo",
    "FMX 500",
    "YV2FMX502210",
    2023,
    "grp-trk",
    KDK,
    "loc-1",
    "km",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    96400,
    0,
    0,
    null,
    "Adem Kılıç",
  ],
  [
    "eq-17",
    "KMY-008",
    "Komatsu HM400-5 Kaya Kamyonu",
    "Komatsu",
    "HM400-5",
    "KMT400H9081",
    2021,
    "grp-trk",
    KDK,
    "loc-2",
    "hour",
    "maintenance",
    true,
    "2026-11-13",
    "2026-11-13",
    6180,
    9,
    9,
    31,
    "Fatih Özkan",
  ],
  [
    "eq-18",
    "KMY-009",
    "Scania P410 Su Tankeri",
    "Scania",
    "P410",
    "YS2P410S7711",
    2019,
    "grp-trk",
    KDK,
    "loc-5",
    "km",
    "inactive",
    false,
    "2026-09-18",
    "2026-09-18",
    264100,
    65,
    65,
    null,
    "Atanmadı",
  ],
  [
    "eq-19",
    "YKL-001",
    "CAT 980M Lastikli Yükleyici",
    "CAT",
    "980M",
    "CAT980M4402",
    2022,
    "grp-ldr",
    LY,
    "loc-2",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    5910,
    0,
    0,
    26,
    "Tuncay Erdoğan",
  ],
  [
    "eq-20",
    "YKL-002",
    "Komatsu WA470-8",
    "Komatsu",
    "WA470-8",
    "KMT470W1190",
    2022,
    "grp-ldr",
    LY,
    "loc-6",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    4720,
    0,
    0,
    24,
    "Yılmaz Çetin",
  ],
  [
    "eq-21",
    "YKL-003",
    "Volvo L220H Yükleyici",
    "Volvo",
    "L220H",
    "VLV220H5532",
    2021,
    "grp-ldr",
    LY,
    "loc-3",
    "hour",
    "working",
    true,
    "2026-11-21",
    "2026-11-21",
    6410,
    1,
    1,
    27,
    "Ali Rıza Uslu",
  ],
  [
    "eq-22",
    "YKL-004",
    "CAT 966 GC Yükleyici",
    "CAT",
    "966 GC",
    "CAT966G7834",
    2023,
    "grp-ldr",
    LY,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    3290,
    0,
    0,
    22,
    "Recep Ünal",
  ],
  [
    "eq-23",
    "YKL-005",
    "Kawasaki 90ZV-2",
    "Kawasaki",
    "90ZV-2",
    "KWS90Z2211",
    2019,
    "grp-ldr",
    LY,
    "loc-4",
    "hour",
    "idle",
    true,
    "2026-11-09",
    "2026-11-02",
    8740,
    13,
    20,
    24,
    "Metin Şen",
  ],
  [
    "eq-24",
    "YKL-006",
    "Hitachi ZW310-6",
    "Hitachi",
    "ZW310-6",
    "HTC310Z8820",
    2020,
    "grp-ldr",
    LY,
    "loc-5",
    "hour",
    "idle",
    true,
    "2026-11-12",
    "2026-11-12",
    5340,
    10,
    10,
    23,
    "Atanmadı",
  ],
  [
    "eq-25",
    "DZR-001",
    "CAT D8T Paletli Dozer",
    "CAT",
    "D8T",
    "CAT0D8T9921",
    2021,
    "grp-doz",
    PD,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    6150,
    0,
    0,
    34,
    "Süleyman Bozkurt",
  ],
  [
    "eq-26",
    "DZR-002",
    "Komatsu D155AX-8",
    "Komatsu",
    "D155AX-8",
    "KMT155D4409",
    2022,
    "grp-doz",
    PD,
    "loc-2",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-21",
    5110,
    0,
    1,
    33,
    "Halil İbrahim Kaya",
  ],
  [
    "eq-27",
    "DZR-003",
    "Liebherr PR 756 Litronic",
    "Liebherr",
    "PR 756",
    "LBR756P6120",
    2020,
    "grp-doz",
    PD,
    "loc-4",
    "hour",
    "maintenance",
    true,
    "2026-11-04",
    "2026-11-04",
    7490,
    18,
    18,
    31,
    "Cengiz Alkan",
  ],
  [
    "eq-28",
    "DZR-004",
    "CAT D6N XL Dozer",
    "CAT",
    "D6N XL",
    "CAT0D6N3382",
    2022,
    "grp-doz",
    PD,
    "loc-3",
    "hour",
    "working",
    true,
    "2026-11-21",
    "2026-11-21",
    4080,
    1,
    1,
    22,
    "Dursun Yılmaz",
  ],
  [
    "eq-29",
    "GRD-001",
    "CAT 140M Motor Greyder",
    "CAT",
    "140M",
    "CAT140M1054",
    2021,
    "grp-oth",
    GS,
    "loc-1",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    4620,
    0,
    0,
    18,
    "Vedat Özdemir",
  ],
  [
    "eq-30",
    "SLD-001",
    "BOMAG BW 213 D-5 Silindir",
    "BOMAG",
    "BW 213 D-5",
    "BMG213D7720",
    2022,
    "grp-oth",
    GS,
    "loc-3",
    "hour",
    "working",
    true,
    "2026-11-21",
    "2026-11-21",
    3180,
    1,
    1,
    13,
    "Necati Kaplan",
  ],
  [
    "eq-31",
    "DLC-001",
    "Epiroc SmartROC T40 Delici",
    "Epiroc",
    "SmartROC T40",
    "EPR40T9004",
    2022,
    "grp-oth",
    "Delici & Kırıcı",
    "loc-6",
    "hour",
    "working",
    true,
    "2026-11-22",
    "2026-11-22",
    3890,
    0,
    0,
    24,
    "Gökhan Sarı",
  ],
  [
    "eq-32",
    "SLD-002",
    "Hamm 3412 Toprak Silindiri",
    "Hamm",
    "3412",
    "HMM3412X551",
    2020,
    "grp-oth",
    GS,
    "loc-4",
    "hour",
    "idle",
    true,
    "2026-11-06",
    "2026-10-30",
    4210,
    16,
    23,
    12,
    "Atanmadı",
  ],
  [
    "eq-33",
    "JNR-001",
    "Aksa APD 550C Saha Jeneratörü",
    "Aksa",
    "APD 550C",
    "AKS550C4091",
    2023,
    "grp-oth",
    ED,
    "loc-1",
    "none",
    "working",
    true,
    "2026-11-22",
    null,
    null,
    0,
    0,
    null,
    "Saha Elektrik Ekibi",
  ],
  [
    "eq-34",
    "KMP-001",
    "Atlas Copco XAS 186 Kompresör",
    "Atlas Copco",
    "XAS 186",
    "ATC186K3188",
    2021,
    "grp-oth",
    ED,
    "loc-5",
    "none",
    "inactive",
    false,
    "2026-10-02",
    null,
    null,
    51,
    0,
    null,
    "Atanmadı",
  ],
].map(
  ([
    id,
    code,
    name,
    brand,
    model,
    serialNo,
    year,
    groupId,
    typeName,
    locationId,
    meterType,
    status,
    isActiveRecord,
    lastWorkDate,
    lastMeterDate,
    lastMeterValue,
    idleDays,
    meterStaleDays,
    expectedFuelPerHour,
    operatorName,
  ]) => ({
    id,
    code,
    name,
    brand,
    model,
    serialNo,
    year,
    groupId,
    typeName,
    locationId,
    meterType,
    status,
    isActiveRecord,
    lastWorkDate,
    lastMeterDate,
    lastMeterValue,
    idleDays,
    meterStaleDays,
    expectedFuelPerHour,
    operatorName,
  })
);

// [id, sicil, adSoyad, gorev, ekip, lokasyon, devamDurumu, telefon]
export const PERSONELLER = [
  ["per-01", "PRS-101", "Hakan Demirci", "Saha Makine Şefi", "Şantiye A Yönetim", "loc-1", "Görevde", "0532 410 11 01"],
  ["per-02", "PRS-102", "Ahmet Karahan", "Ekskavatör Operatörü", "Hafriyat Ekibi A", "loc-1", "Görevde", "0532 410 11 02"],
  ["per-03", "PRS-103", "Ramazan Öztürk", "Ekskavatör Operatörü", "Hafriyat Ekibi A", "loc-1", "Görevde", "0532 410 11 03"],
  ["per-04", "PRS-104", "Murat Aksoy", "Kaya Kamyonu Operatörü", "Nakliye Ekibi A", "loc-1", "Görevde", "0532 410 11 04"],
  ["per-05", "PRS-105", "Süleyman Bozkurt", "Dozer Operatörü", "Tesviye Ekibi A", "loc-1", "Görevde", "0532 410 11 05"],
  ["per-06", "PRS-106", "Emre Kılınç", "Hidrolik Bakım Ustası", "Mobil Bakım 1", "loc-1", "Görevde", "0532 410 11 06"],
  ["per-07", "PRS-107", "Serkan Kaya", "Maden Makine Şefi", "Şantiye B Yönetim", "loc-2", "Görevde", "0533 512 22 01"],
  ["per-08", "PRS-108", "Mustafa Şahin", "Ekskavatör Operatörü", "Maden Kazı Ekibi", "loc-2", "Görevde", "0533 512 22 02"],
  ["per-09", "PRS-109", "Cemal Güneş", "Ağır Ekskavatör Operatörü", "Maden Kazı Ekibi", "loc-2", "Görevde", "0533 512 22 03"],
  ["per-10", "PRS-110", "Ercan Polat", "Belden Kırma Operatörü", "Maden Nakliye", "loc-2", "Görevde", "0533 512 22 04"],
  ["per-11", "PRS-111", "Tuncay Erdoğan", "Yükleyici Operatörü", "Maden Yükleme", "loc-2", "İzinli", "0533 512 22 05"],
  ["per-12", "PRS-112", "Mehmet Yıldırım", "Saha Operasyon Sorumlusu", "Şantiye C Yönetim", "loc-3", "Görevde", "0535 618 33 01"],
  ["per-13", "PRS-113", "İbrahim Kurt", "Ekskavatör Operatörü", "Liman Dolgu Ekibi", "loc-3", "Görevde", "0535 618 33 02"],
  ["per-14", "PRS-114", "Ali Rıza Uslu", "Yükleyici Operatörü", "Liman Dolgu Ekibi", "loc-3", "Görevde", "0535 618 33 03"],
  ["per-15", "PRS-115", "Hasan Koç", "Damper Şoförü", "Liman Nakliye", "loc-3", "Görevde", "0535 618 33 04"],
  ["per-16", "PRS-116", "Onur Aktaş", "Saha Bakım Mühendisi", "Şantiye D Yönetim", "loc-4", "Görevde", "0536 720 44 01"],
  ["per-17", "PRS-117", "Ömer Faruk Yalçın", "Ekskavatör Operatörü", "Baraj Kazı", "loc-4", "İzinli", "0536 720 44 02"],
  ["per-18", "PRS-118", "Cengiz Alkan", "Dozer Operatörü", "Baraj Dolgu", "loc-4", "Görevde", "0536 720 44 03"],
  ["per-19", "PRS-119", "Kemal Aydın", "Merkez Atölye Amiri", "Merkez Atölye", "loc-5", "Görevde", "0530 811 55 01"],
  ["per-20", "PRS-120", "Uğur Çolak", "Motor Revizyon Ustası", "Merkez Atölye", "loc-5", "Görevde", "0530 811 55 02"],
  ["per-21", "PRS-121", "Levent Toprak", "Depo & Stok Sorumlusu", "Merkez Depo", "loc-5", "Görevde", "0530 811 55 03"],
  ["per-22", "PRS-122", "Yusuf Çelik", "Ocak İşletme Şefi", "Taş Ocağı", "loc-6", "Görevde", "0538 905 66 01"],
  ["per-23", "PRS-123", "Gökhan Sarı", "Delici Operatörü", "Taş Ocağı", "loc-6", "Görevde", "0538 905 66 02"],
  ["per-24", "PRS-124", "Yılmaz Çetin", "Yükleyici Operatörü", "Taş Ocağı", "loc-6", "Raporlu", "0538 905 66 03"],
].map(([id, code, fullName, role, team, locationId, attendanceStatus, phone]) => ({ id, code, fullName, role, team, locationId, attendanceStatus, phone }));

export const DIGER_GIDER_TURLERI = [
  { id: "insurance", label: "Sigorta" },
  { id: "inspection", label: "Muayene" },
  { id: "penalty", label: "Trafik / İdari Cezalar" },
  { id: "special", label: "Diğer Özel Giderler" },
];

const ARIZA_KATEGORILERI = ["Hidrolik Basınç Kaybı", "Yürüyüş Motoru Sızıntısı", "Soğutma Sistemi Aşırı Isınma", "Elektrik & Sensör Arızası", "Şanzıman Basınç Düşüklüğü"];
const TEKNISYENLER = ["Emre Kılınç", "Uğur Çolak", "Selim Demir", "Orhan Güler", "Tolga Aydın"];
const YUKSEK_YAKITLI = new Set(["eq-01", "eq-02", "eq-11", "eq-25"]);
const TEKRARLAYAN_ARIZALI = new Set(["eq-01", "eq-06", "eq-17", "eq-27"]);

/** Sabit tohumlu dogrusal eslesik uretec (0 ile 1 arasi). */
const rastgeleUreteci = (tohum) => {
  let deger = tohum >>> 0;
  return () => {
    deger = (deger * 1664525 + 1013904223) >>> 0;
    return deger / 4294967296;
  };
};

const tarih = (yil, ay, gun) => {
  const d = new Date(Date.UTC(yil, ay - 1, gun));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
};

const ayinGunSayisi = (yil, ay) => new Date(Date.UTC(yil, ay, 0)).getUTCDate();

/** 2025 Ocak - 2026 Kasim (22'sine kadar) aylari. */
const aylar = () => {
  const liste = [];
  for (let ay = 1; ay <= 12; ay++) liste.push({ yil: 2025, ay, gunSayisi: ayinGunSayisi(2025, ay) });
  for (let ay = 1; ay <= 11; ay++) liste.push({ yil: 2026, ay, gunSayisi: ay === 11 ? 22 : ayinGunSayisi(2026, ay) });
  return liste;
};

const digerGiderleriUret = (ekipmanlar, aylarListesi) =>
  aylarListesi.flatMap(({ yil, ay }) =>
    ekipmanlar
      .filter((ekipman) => ekipman.isActiveRecord)
      .map((ekipman, sira) => {
        const tur = DIGER_GIDER_TURLERI[(ay + sira) % DIGER_GIDER_TURLERI.length];
        const gun = `${yil}-${String(ay).padStart(2, "0")}-12`;
        const sigorta = tur.id === "insurance";
        const id = `expense-${yil}-${ay}-${ekipman.id}`;
        return {
          id,
          expenseTypeId: tur.id,
          date: gun,
          coverageStart: sigorta ? gun : null,
          coverageEnd: sigorta ? `${yil + 1}-${String(ay).padStart(2, "0")}-11` : null,
          equipmentId: ekipman.id,
          locationId: ekipman.locationId,
          description: `${ekipman.code} ${tur.label} — temsili gider`,
          amount: sigorta ? 24000 : tur.id === "inspection" ? 3200 : tur.id === "penalty" ? 4500 : 1800,
          documentType: sigorta ? "Sigorta Poliçesi" : tur.id === "penalty" ? "Ceza Tutanağı" : "Gider Fişi",
          docNo: `GDR-${yil}-${String(ay).padStart(2, "0")}-${ekipman.code}`,
          dedupKey: `canonical:other:${id}`,
        };
      })
  );

const ARIZA_TIPLERI = ["Hidrolik", "Mekanik", "Elektrik", "Motor", "Aktarma"];
const ARIZA_NEDENLERI = ["Sızdırmazlık kaybı", "Aşınma", "Bağlantı temassızlığı", "Soğutma sorunu", null];

/** Is emirlerinden ariza detaylari (teknik tip, neden, fiili sure) ve durus kayitlari. */
const arizaVeDurusUret = (isEmirleri) => {
  const arizaDetaylari = [];
  const durusKayitlari = [];
  isEmirleri.forEach((isEmri, sira) => {
    const baslangic = `${isEmri.openDate}T08:00:00+03:00`;
    const dakika = 90 + (sira % 7) * 45;
    const bitis = new Date(new Date(baslangic).getTime() + dakika * 60000).toISOString();
    if (isEmri.type === "Arıza Onarımı") {
      arizaDetaylari.push({
        workOrderId: isEmri.id,
        faultType: ARIZA_TIPLERI[sira % ARIZA_TIPLERI.length] ?? "Mekanik",
        reason: ARIZA_NEDENLERI[sira % ARIZA_NEDENLERI.length] ?? null,
        subject: isEmri.summary,
        actualMinutes: sira % 13 === 0 ? null : dakika,
        actualStart: baslangic,
        actualEnd: isEmri.status === "Tamamlandı" ? bitis : null,
      });
    }
    if (sira % 3 !== 0) {
      const durusDakika = dakika + 120;
      const tamamlandi = isEmri.status === "Tamamlandı";
      durusKayitlari.push({
        id: `down-${isEmri.id}`,
        docNo: `DRS-${String(sira + 1).padStart(5, "0")}`,
        equipmentId: isEmri.equipmentId,
        locationId: isEmri.locationId,
        workOrderId: isEmri.id,
        reason: isEmri.type === "Arıza Onarımı" ? "Arıza kaynaklı" : "Planlı bakım",
        start: baslangic,
        end: tamamlandi ? new Date(new Date(baslangic).getTime() + durusDakika * 60000).toISOString() : null,
        durationMinutes: tamamlandi ? durusDakika : null,
        hourlyCost: 850,
        recordedCost: tamamlandi && sira % 4 !== 0 ? (durusDakika / 60) * 850 : null,
        planned: isEmri.type !== "Arıza Onarımı",
        description: `${isEmri.docNo} ile ilişkili temsili duruş`,
      });
    }
  });

  const kasimIsEmri = isEmirleri.find((isEmri) => isEmri.openDate.startsWith("2026-11"));
  if (kasimIsEmri) {
    const ortak = { equipmentId: kasimIsEmri.equipmentId, locationId: kasimIsEmri.locationId, workOrderId: null, hourlyCost: 600, planned: false };
    durusKayitlari.push(
      {
        ...ortak,
        id: "down-boundary",
        docNo: "DRS-DEMO-001",
        reason: "Operatör bekleme",
        start: "2026-10-31T22:00:00+03:00",
        end: "2026-11-01T04:00:00+03:00",
        durationMinutes: 360,
        recordedCost: 3600,
        description: "Dönem sınırını kesen temsili duruş",
      },
      {
        ...ortak,
        id: "down-overlap",
        docNo: "DRS-DEMO-002",
        reason: null,
        start: "2026-11-01T02:00:00+03:00",
        end: "2026-11-01T05:00:00+03:00",
        durationMinutes: 180,
        recordedCost: null,
        description: "Çakışma kontrolü için temsili duruş",
      },
      {
        ...ortak,
        id: "down-logistics",
        docNo: "DRS-DEMO-003",
        reason: "Malzeme bekleme",
        start: "2026-11-12T10:00:00+03:00",
        end: "2026-11-12T14:30:00+03:00",
        durationMinutes: 270,
        recordedCost: 2700,
        description: "Arıza olmayan temsili lojistik duruşu",
      },
      {
        ...ortak,
        id: "down-linked-extra",
        docNo: "DRS-DEMO-004",
        workOrderId: kasimIsEmri.id,
        reason: "Kontrol ve test",
        start: `${kasimIsEmri.openDate}T15:00:00+03:00`,
        end: `${kasimIsEmri.openDate}T16:00:00+03:00`,
        durationMinutes: 60,
        recordedCost: 600,
        description: "Aynı iş emrine bağlı ikinci temsili duruş",
      }
    );
  }
  return { arizaDetaylari, durusKayitlari };
};

const ACIK_IS_EMIRLERI = [
  {
    id: "wo-open-1",
    docNo: "IEM-2026-9901",
    eqId: "eq-01",
    type: "Periyodik Bakım",
    fault: "2.000 Saat Ağır Bakım",
    openDate: "2026-10-14",
    laborCost: 34500,
    summary: "CAT 336 geciken 2.000 saat periyodik bakım ve hidrolik valf kontrolü",
  },
  {
    id: "wo-open-2",
    docNo: "IEM-2026-9902",
    eqId: "eq-06",
    type: "Revizyon",
    fault: "Hidrolik Basınç Kaybı",
    openDate: "2026-10-08",
    laborCost: 62000,
    summary: "Ana pompa revizyonu ve saha test bekleme",
  },
  {
    id: "wo-open-3",
    docNo: "IEM-2026-9903",
    eqId: "eq-17",
    type: "Arıza Onarımı",
    fault: "Şanzıman Basınç Düşüklüğü",
    openDate: "2026-10-11",
    laborCost: 48000,
    summary: "Şanzıman tork konvertör parça temin süreci",
  },
  {
    id: "wo-open-4",
    docNo: "IEM-2026-9904",
    eqId: "eq-27",
    type: "Arıza Onarımı",
    fault: "Yürüyüş Motoru Sızıntısı",
    openDate: "2026-10-18",
    laborCost: 39000,
    summary: "Sol cer dişli ve yürüyüş keçesi onarımı",
  },
  {
    id: "wo-open-5",
    docNo: "IEM-2026-9905",
    eqId: "eq-02",
    type: "Periyodik Bakım",
    fault: "1.500 Saat Bakım",
    openDate: "2026-11-09",
    laborCost: 21500,
    summary: "Komatsu PC360 filtre ve hidrolik kontrol bakımı",
  },
];

export const BAKIM_PLANLARI = [
  {
    id: "ms-01",
    equipmentId: "eq-01",
    locationId: "loc-1",
    maintenanceType: "2.000 Saat Ağır Bakım",
    plannedDate: "2026-11-08",
    thresholdLabel: "6.400 saat eşiği (+80 saat)",
    overdueDays: 14,
    linkedWorkOrderId: "wo-open-1",
  },
  {
    id: "ms-02",
    equipmentId: "eq-02",
    locationId: "loc-2",
    maintenanceType: "1.500 Saat Periyodik Bakım",
    plannedDate: "2026-11-12",
    thresholdLabel: "7.750 saat eşiği (+70 saat)",
    overdueDays: 10,
    linkedWorkOrderId: "wo-open-5",
  },
  {
    id: "ms-03",
    equipmentId: "eq-06",
    locationId: "loc-2",
    maintenanceType: "Hidrolik Sistem Periyodik Revizyon",
    plannedDate: "2026-11-01",
    thresholdLabel: "6.000 saat eşiği (+115 saat)",
    overdueDays: 21,
    linkedWorkOrderId: "wo-open-2",
  },
  {
    id: "ms-04",
    equipmentId: "eq-17",
    locationId: "loc-2",
    maintenanceType: "1.000 Saat Şanzıman Bakımı",
    plannedDate: "2026-11-05",
    thresholdLabel: "6.100 saat eşiği (+80 saat)",
    overdueDays: 17,
    linkedWorkOrderId: "wo-open-3",
  },
  {
    id: "ms-05",
    equipmentId: "eq-27",
    locationId: "loc-4",
    maintenanceType: "Alt Takım & Cer Yağ Bakımı",
    plannedDate: "2026-11-03",
    thresholdLabel: "7.450 saat eşiği (+40 saat)",
    overdueDays: 19,
    linkedWorkOrderId: "wo-open-4",
  },
];

/** Tum demo veri setini uretir. Kayit alanlari prototiptekiyle aynidir (ic kullanim); disari detay servisi aracilugiyla acilir. */
const veriSetiniUret = () => {
  const rastgele = rastgeleUreteci(20261122);
  const yakitHareketleri = [];
  const isEmirleri = [];
  const malzemeHareketleri = [];
  const sayacKayitlari = [];
  const maliyetKayitlari = [];
  const anahtarlar = new Set();
  const ekipmanlarById = new Map(EKIPMANLAR.map((ekipman) => [ekipman.id, ekipman]));
  const lokasyonDeposu = new Map(DEPOLAR.map((depo) => [depo.locationId, depo]));
  const merkezDepo = DEPOLAR[2];
  let yakitNo = 1001;
  let isEmriNo = 4001;
  let malzemeNo = 7001;
  let sayacNo = 9001;

  const maliyetEkle = (kayit) => {
    if (anahtarlar.has(kayit.dedupKey)) return;
    anahtarlar.add(kayit.dedupKey);
    maliyetKayitlari.push(kayit);
  };
  const aylarListesi = aylar();

  for (const { yil, ay, gunSayisi } of aylarListesi) {
    const enflasyon = yil === 2026 ? 1.12 : 1;
    const birimFiyat = Number(((yil === 2026 ? 43.2 : 39.5) + (ay - 1) * 0.35).toFixed(2));

    for (const ekipman of EKIPMANLAR) {
      if (!ekipman.isActiveRecord && yil === 2026 && ay >= 10) continue;
      const anaEkipman = ekipman.id === "eq-01";
      const atilKasim = ekipman.idleDays >= 10 && yil === 2026 && ay === 11;
      const sonGun = atilKasim ? Math.max(1, 22 - ekipman.idleDays) : gunSayisi;
      const ortak = { equipmentId: ekipman.id, locationId: ekipman.locationId };

      if (ekipman.meterType !== "none") {
        const kayitSayisi = yil === 2026 && ay >= 9 ? 3 : 2;
        for (let sira = 0; sira < kayitSayisi; sira++) {
          let gun = Math.min(sonGun, Math.max(1, Math.round(((sira + 1) * sonGun) / kayitSayisi)));
          if (yil === 2026 && ay === 11 && !atilKasim && sira === kayitSayisi - 1) gun = ekipman.lastWorkDate === "2026-11-22" ? 22 : 21;
          const gunTarihi = tarih(yil, ay, gun);
          const artis =
            ekipman.meterType === "hour" ? Math.round((anaEkipman ? 72 : 48 + rastgele() * 34) * (gunSayisi / 30)) : Math.round((1350 + rastgele() * 850) * (gunSayisi / 30));
          const onceki = Math.max(100, (ekipman.lastMeterValue ?? 3000) - (2026 - yil) * 1800 - (11 - ay) * 160);
          sayacKayitlari.push({
            id: `mtr-${sayacNo}`,
            docNo: `SYC-${yil}-${sayacNo}`,
            date: gunTarihi,
            ...ortak,
            meterType: ekipman.meterType,
            prevValue: onceki,
            newValue: onceki + artis,
            delta: artis,
            operatorName: ekipman.operatorName,
          });
          sayacNo++;

          const hamLitre =
            ekipman.meterType === "hour"
              ? artis * (ekipman.expectedFuelPerHour ?? 22) * (YUKSEK_YAKITLI.has(ekipman.id) ? 1.32 : 0.94 + rastgele() * 0.12)
              : (artis / 100) * (36 + rastgele() * 6);
          const litre = Math.round(hamLitre);
          const tutar = Math.round(litre * birimFiyat);
          const id = `fl-${yakitNo}`;
          const fisNo = `YKT-${yil}-${yakitNo}`;
          const anahtar = `canonical:fuel:${id}`;
          const tank = ekipman.locationId === "loc-1" ? "Şantiye A Ana Tank (40.000L)" : ekipman.locationId === "loc-2" ? "Maden Saha Tankı 1" : "Bölge Mobil Tanker";
          yakitHareketleri.push({
            id,
            docNo: fisNo,
            date: gunTarihi,
            ...ortak,
            fuelType: "Motorin",
            tankName: tank,
            liters: litre,
            unitPrice: birimFiyat,
            totalAmount: tutar,
            meterAtFill: onceki + artis,
            dedupKey: anahtar,
          });
          maliyetEkle({
            id: `cost-${id}`,
            dedupKey: anahtar,
            category: "fuel",
            date: gunTarihi,
            ...ortak,
            equipmentGroupId: ekipman.groupId,
            amount: tutar,
            sourceType: "fuel_tx",
            sourceRecordId: id,
            docNo: fisNo,
            description: `${ekipman.code} Motorin ikmali (${litre} L)`,
          });
          yakitNo++;
        }
      } else {
        const gunTarihi = tarih(yil, ay, Math.min(sonGun, 18));
        const litre = Math.round(620 + rastgele() * 240);
        const tutar = Math.round(litre * birimFiyat);
        const id = `fl-${yakitNo}`;
        const fisNo = `YKT-${yil}-${yakitNo}`;
        const anahtar = `canonical:fuel:${id}`;
        yakitHareketleri.push({
          id,
          docNo: fisNo,
          date: gunTarihi,
          ...ortak,
          fuelType: "Motorin",
          tankName: "Şantiye A Ana Tank (40.000L)",
          liters: litre,
          unitPrice: birimFiyat,
          totalAmount: tutar,
          meterAtFill: null,
          dedupKey: anahtar,
        });
        maliyetEkle({
          id: `cost-${id}`,
          dedupKey: anahtar,
          category: "fuel",
          date: gunTarihi,
          ...ortak,
          equipmentGroupId: ekipman.groupId,
          amount: tutar,
          sourceType: "fuel_tx",
          sourceRecordId: id,
          docNo: fisNo,
          description: `${ekipman.code} Jeneratör yakıt ikmali (${litre} L)`,
        });
        yakitNo++;
      }

      const isEmriOlasiligi = anaEkipman || TEKRARLAYAN_ARIZALI.has(ekipman.id) ? 0.82 : 0.42;
      if (rastgele() < isEmriOlasiligi) {
        const gunTarihi = tarih(yil, ay, Math.min(sonGun, Math.max(2, Math.round(4 + rastgele() * (sonGun - 4)))));
        const id = `wo-${isEmriNo}`;
        const belgeNo = `IEM-${yil}-${isEmriNo}`;
        // Kisa devre degerlendirmesi prototipteki rastgele cagri sirasini korur.
        const tip = TEKRARLAYAN_ARIZALI.has(ekipman.id) && rastgele() < 0.72 ? "Arıza Onarımı" : rastgele() < 0.55 ? "Periyodik Bakım" : "Arıza Onarımı";
        const arizaKategorisi = TEKRARLAYAN_ARIZALI.has(ekipman.id) ? ARIZA_KATEGORILERI[0] : ARIZA_KATEGORILERI[Math.floor(rastgele() * ARIZA_KATEGORILERI.length)];
        const iscilik = Math.round((anaEkipman ? 26500 : 9500 + rastgele() * 19500) * enflasyon);
        const bagliMalzemeler = [];
        const malzemeSayisi = anaEkipman ? 2 : +(rastgele() < 0.7);
        const depo = lokasyonDeposu.get(ekipman.locationId) ?? merkezDepo;
        for (let sira = 0; sira < malzemeSayisi; sira++) {
          const malzeme = MALZEMELER[Math.floor(rastgele() * MALZEMELER.length)];
          const miktar = malzeme.unitCost > 15000 ? 1 : 1 + Math.floor(rastgele() * 3);
          const toplam = Math.round(miktar * malzeme.unitCost * enflasyon);
          const hareketId = `mm-${malzemeNo}`;
          const fisNo = `MCK-${yil}-${malzemeNo}`;
          const anahtar = `canonical:material:${hareketId}`;
          malzemeHareketleri.push({
            id: hareketId,
            docNo: fisNo,
            date: gunTarihi,
            materialId: malzeme.id,
            materialCode: malzeme.code,
            materialName: malzeme.name,
            unit: malzeme.unit,
            quantity: miktar,
            unitCost: Math.round(malzeme.unitCost * enflasyon),
            totalCost: toplam,
            warehouseId: depo.id,
            warehouseName: depo.name,
            ...ortak,
            workOrderId: id,
            workOrderDocNo: belgeNo,
            dedupKey: anahtar,
          });
          maliyetEkle({
            id: `cost-${hareketId}`,
            dedupKey: anahtar,
            category: "material",
            date: gunTarihi,
            ...ortak,
            equipmentGroupId: ekipman.groupId,
            amount: toplam,
            sourceType: "material_movement",
            sourceRecordId: hareketId,
            docNo: fisNo,
            description: `${malzeme.name} (${miktar} ${malzeme.unit}) — ${belgeNo}`,
          });
          bagliMalzemeler.push(hareketId);
          malzemeNo++;
        }
        const anahtar = `canonical:work_order_labor:${id}`;
        isEmirleri.push({
          id,
          docNo: belgeNo,
          ...ortak,
          type: tip,
          faultCategory: arizaKategorisi,
          status: "Tamamlandı",
          openDate: gunTarihi,
          closeDate: gunTarihi,
          workshop: ekipman.locationId === "loc-5" ? "Merkez Ana Atölye" : "Saha Mobil Atölye",
          technician: TEKNISYENLER[Math.floor(rastgele() * TEKNISYENLER.length)],
          laborAndServiceCost: iscilik,
          linkedMaterialMovementIds: bagliMalzemeler,
          summary: `${ekipman.code} ${tip === "Periyodik Bakım" ? "planlı servis ve yağ değişimi" : `${arizaKategorisi.toLowerCase()} müdahalesi`}`,
          dedupKey: anahtar,
        });
        maliyetEkle({
          id: `cost-${id}`,
          dedupKey: anahtar,
          category: "maintenance",
          date: gunTarihi,
          ...ortak,
          equipmentGroupId: ekipman.groupId,
          amount: iscilik,
          sourceType: "work_order",
          sourceRecordId: id,
          docNo: belgeNo,
          description: `${belgeNo} işçilik ve dış servis — ${arizaKategorisi}`,
        });
        isEmriNo++;
      }
    }
  }

  for (const acik of ACIK_IS_EMIRLERI) {
    const ekipman = ekipmanlarById.get(acik.eqId);
    const anahtar = `canonical:work_order_labor:${acik.id}`;
    isEmirleri.push({
      id: acik.id,
      docNo: acik.docNo,
      equipmentId: ekipman.id,
      locationId: ekipman.locationId,
      type: acik.type,
      faultCategory: acik.fault,
      status: acik.openDate <= "2026-10-20" ? "Açık" : "Devam Ediyor",
      openDate: acik.openDate,
      closeDate: null,
      workshop: "Merkez Ana Atölye",
      technician: "Emre Kılınç",
      laborAndServiceCost: acik.laborCost,
      linkedMaterialMovementIds: [],
      summary: acik.summary,
      dedupKey: anahtar,
    });
    maliyetEkle({
      id: `cost-${acik.id}`,
      dedupKey: anahtar,
      category: "maintenance",
      date: acik.openDate,
      equipmentId: ekipman.id,
      locationId: ekipman.locationId,
      equipmentGroupId: ekipman.groupId,
      amount: acik.laborCost,
      sourceType: "work_order",
      sourceRecordId: acik.id,
      docNo: acik.docNo,
      description: `${acik.docNo} — ${acik.fault}`,
    });
  }

  const ekHareketId = "mm-cat-9901";
  const ekAnahtar = `canonical:material:${ekHareketId}`;
  malzemeHareketleri.push({
    id: ekHareketId,
    docNo: "MCK-2026-9901",
    date: "2026-11-18",
    materialId: "mat-01",
    materialCode: "MLZ-1042",
    materialName: "Hidrolik Ana Pompa Keçe Takımı",
    unit: "Takım",
    quantity: 3,
    unitCost: 16500,
    totalCost: 49500,
    warehouseId: "wh-1",
    warehouseName: "Şantiye A Saha Deposu",
    equipmentId: "eq-01",
    locationId: "loc-1",
    workOrderId: "wo-open-1",
    workOrderDocNo: "IEM-2026-9901",
    dedupKey: ekAnahtar,
  });
  isEmirleri.find((isEmri) => isEmri.id === "wo-open-1").linkedMaterialMovementIds.push(ekHareketId);
  maliyetEkle({
    id: `cost-${ekHareketId}`,
    dedupKey: ekAnahtar,
    category: "material",
    date: "2026-11-18",
    equipmentId: "eq-01",
    locationId: "loc-1",
    equipmentGroupId: "grp-exc",
    amount: 49500,
    sourceType: "material_movement",
    sourceRecordId: ekHareketId,
    docNo: "MCK-2026-9901",
    description: "Hidrolik Ana Pompa Keçe Takımı (3 Takım) — IEM-2026-9901",
  });

  const lastikHareketleri = [];
  for (const { yil, ay } of aylarListesi) {
    EKIPMANLAR.forEach((ekipman, sira) => {
      if (!ekipman.isActiveRecord || !["grp-trk", "grp-ldr"].includes(ekipman.groupId)) return;
      const islem = ay % 3 === 0 ? "Değişim" : ay % 3 === 1 ? "Onarım" : "Kaplama";
      const adet = islem === "Değişim" ? 2 : 1;
      const birimGider = islem === "Değişim" ? (ekipman.groupId === "grp-ldr" ? 42000 : 14500) : islem === "Kaplama" ? 4800 : 1200;
      const servisGideri = islem === "Değişim" ? 1500 : 600;
      const id = `tire-${yil}-${ay}-${ekipman.id}`;
      const kayit = {
        id,
        docNo: `LST-${yil}-${String(ay).padStart(2, "0")}-${ekipman.code}`,
        date: tarih(yil, ay, 10 + (sira % 10)),
        equipmentId: ekipman.id,
        locationId: ekipman.locationId,
        operationType: islem,
        tireCode: `DEMO-LST-${ekipman.code}`,
        tireSize: ekipman.groupId === "grp-ldr" ? "26.5 R25" : "315/80 R22.5",
        quantity: adet,
        unitCost: birimGider,
        serviceCost: servisGideri,
        totalAmount: adet * birimGider + servisGideri,
        dedupKey: `canonical:tire:${id}`,
      };
      lastikHareketleri.push(kayit);
      maliyetEkle({
        id: `cost-${id}`,
        dedupKey: kayit.dedupKey,
        category: "tire",
        date: kayit.date,
        equipmentId: ekipman.id,
        locationId: ekipman.locationId,
        equipmentGroupId: ekipman.groupId,
        amount: kayit.totalAmount,
        sourceType: "tire_tx",
        sourceRecordId: id,
        docNo: kayit.docNo,
        description: `${ekipman.code} lastik ${islem.toLocaleLowerCase("tr-TR")} (${adet} adet) — temsili kayıt`,
      });
    });
  }

  const digerGiderler = digerGiderleriUret(EKIPMANLAR, aylarListesi);
  for (const gider of digerGiderler) {
    const ekipman = ekipmanlarById.get(gider.equipmentId);
    maliyetEkle({
      id: `cost-${gider.id}`,
      dedupKey: gider.dedupKey,
      category: "other",
      date: gider.date,
      equipmentId: gider.equipmentId,
      locationId: gider.locationId,
      equipmentGroupId: ekipman.groupId,
      amount: gider.amount,
      sourceType: "other_expense",
      sourceRecordId: gider.id,
      docNo: gider.docNo,
      description: gider.description,
    });
  }

  return {
    sayacKayitlari,
    yakitHareketleri,
    isEmirleri,
    malzemeHareketleri,
    maliyetKayitlari,
    lastikHareketleri,
    digerGiderler,
    ...arizaVeDurusUret(isEmirleri),
  };
};

let veriSeti = null;

/** Veri seti ilk kullanimda bir kez uretilir. */
export const demoVeriSeti = () => {
  if (!veriSeti) veriSeti = veriSetiniUret();
  return veriSeti;
};
