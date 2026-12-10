import dayjs from "dayjs";

/** Donem secicideki hazir donemler, gruplariyla. Etiketler `yonetimPaneli.donem.<id>` anahtarindan gelir. */
export const DONEM_GRUPLARI = [
  { grup: "hizliGunHafta", donemler: ["bugun", "dun", "buHafta", "gecenHafta"] },
  { grup: "aylikHareketli", donemler: ["buAy", "gecenAy", "son30Gun", "son3Ay", "son6Ay"] },
  { grup: "yillikOzel", donemler: ["buYil", "gecenYil", "ozel"] },
];

export const VARSAYILAN_DONEM = "son6Ay";

/** Haftanin Pazartesi gunu (dayjs'in hafta baslangici dile gore degistigi icin elle hesaplanir). */
const haftaBasi = (gun) => gun.subtract((gun.day() + 6) % 7, "day");

const gunSayisi = (baslangic, bitis) => bitis.diff(baslangic, "day") + 1;

/** Secili donemle ayni uzunlukta, hemen onceki donem. */
const hemenOncesi = (baslangic, bitis) => {
  const oncekiBitis = baslangic.subtract(1, "day");
  return [oncekiBitis.subtract(gunSayisi(baslangic, bitis) - 1, "day"), oncekiBitis];
};

/**
 * Hazir donemin tarih araligini ve karsilastirma donemini hesaplar (gun basi dayjs degerleri).
 * "ozel" donemde baslangic / bitis kullanicinin girdigi tarihlerdir.
 */
export const donemHesapla = (donem, ozelBaslangic = null, ozelBitis = null, bugun = dayjs().startOf("day")) => {
  let baslangic = bugun;
  let bitis = bugun;
  let onceki;

  switch (donem) {
    case "bugun":
      onceki = [bugun.subtract(1, "day"), bugun.subtract(1, "day")];
      break;
    case "dun":
      baslangic = bugun.subtract(1, "day");
      bitis = baslangic;
      onceki = [bugun.subtract(2, "day"), bugun.subtract(2, "day")];
      break;
    case "buHafta":
      baslangic = haftaBasi(bugun);
      onceki = [baslangic.subtract(7, "day"), bitis.subtract(7, "day")];
      break;
    case "gecenHafta":
      baslangic = haftaBasi(bugun).subtract(7, "day");
      bitis = baslangic.add(6, "day");
      onceki = [baslangic.subtract(7, "day"), bitis.subtract(7, "day")];
      break;
    case "buAy": {
      baslangic = bugun.startOf("month");
      const oncekiAy = bugun.subtract(1, "month").startOf("month");
      onceki = [oncekiAy, oncekiAy.date(Math.min(bugun.date(), oncekiAy.daysInMonth()))];
      break;
    }
    case "gecenAy":
      baslangic = bugun.subtract(1, "month").startOf("month");
      bitis = baslangic.endOf("month").startOf("day");
      onceki = [baslangic.subtract(1, "month"), baslangic.subtract(1, "month").endOf("month").startOf("day")];
      break;
    case "son30Gun":
      baslangic = bugun.subtract(29, "day");
      onceki = hemenOncesi(baslangic, bitis);
      break;
    case "son3Ay":
      baslangic = bugun.subtract(89, "day");
      onceki = hemenOncesi(baslangic, bitis);
      break;
    case "son6Ay":
      baslangic = bugun.subtract(5, "month").startOf("month");
      onceki = hemenOncesi(baslangic, bitis);
      break;
    case "buYil":
      baslangic = bugun.startOf("year");
      onceki = [baslangic.subtract(1, "year"), bugun.subtract(1, "year")];
      break;
    case "gecenYil":
      baslangic = bugun.subtract(1, "year").startOf("year");
      bitis = baslangic.endOf("year").startOf("day");
      onceki = [baslangic.subtract(1, "year"), bitis.subtract(1, "year")];
      break;
    default:
      baslangic = ozelBaslangic;
      bitis = ozelBitis;
      onceki = hemenOncesi(baslangic, bitis);
      break;
  }

  return { donem, baslangic, bitis, oncekiBaslangic: onceki[0], oncekiBitis: onceki[1], gunSayisi: gunSayisi(baslangic, bitis) };
};
