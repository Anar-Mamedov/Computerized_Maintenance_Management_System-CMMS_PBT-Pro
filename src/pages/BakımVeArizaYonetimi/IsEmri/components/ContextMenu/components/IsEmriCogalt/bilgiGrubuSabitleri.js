// Genel Bilgiler her zaman kopyalanır; istek gövdesinde karşılığı yoktur, ekranda işaretli ve pasif durur.
export const GENEL_BILGILER_ETIKETI = "workOrder.duplicate.groups.general";

// Diğer gruplar POST IsEmriCogalt gövdesindeki bool alanlara birebir karşılık gelir (sıra ekrandaki sıradır).
export const BILGI_GRUPLARI = [
  { alan: "detayBilgiler", etiket: "workOrder.duplicate.groups.detail" },
  { alan: "kontrolListesi", etiket: "workOrder.duplicate.groups.checklist" },
  { alan: "malzemeler", etiket: "workOrder.duplicate.groups.materials" },
  { alan: "personelAtamalari", etiket: "workOrder.duplicate.groups.personnel" },
  { alan: "ozelAlanlar", etiket: "workOrder.duplicate.groups.customFields" },
  { alan: "notlar", etiket: "workOrder.duplicate.groups.notes" },
  { alan: "ekliBelgeler", etiket: "workOrder.duplicate.groups.attachments" },
  { alan: "resimler", etiket: "workOrder.duplicate.groups.images" },
];

export const BILGI_GRUBU_ALANLARI = BILGI_GRUPLARI.map(({ alan }) => alan);

// Genel Bilgiler dahil toplam grup sayısı.
export const TOPLAM_BILGI_GRUBU = BILGI_GRUPLARI.length + 1;

export const VARSAYILAN_SECIMLER = {
  detayBilgiler: true,
  kontrolListesi: true,
  malzemeler: true,
  personelAtamalari: false,
  ozelAlanlar: false,
  notlar: false,
  ekliBelgeler: false,
  resimler: false,
};

export const EN_AZ_KOPYA = 1;
export const EN_FAZLA_KOPYA = 50;
