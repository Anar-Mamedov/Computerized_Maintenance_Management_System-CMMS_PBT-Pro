/*
 * Yonetim paneli detay (drilldown) pencereleri icin GECICI sorgu katmani. Backend'in detay uclarinin yapacagi isi
 * yonetimPaneliDemoVeri.js'teki kayitlar uzerinde taklit eder: her detay turu icin satirlari, toplamlari ve ozetleri
 * hazir dondurur; ekran hesap yapmaz. Panel verisi (yonetimPaneliMock.js) gibi ust filtreden bagimsizdir: lokasyon ve
 * donem olarak tum lokasyonlar ve DEMO_DONEM kullanilir. Yalnizca seviyenin kendi kapsami (LokasyonID, EkipmanID,
 * GrupID, DonemOverride vb.) uygulanir; boylece panelde gorulen rakamla acilan detayin toplami tutarlidir.
 * Backend API'si hazir olunca bu dosya silinir.
 */
import {
  BAKIM_PLANLARI,
  DEMO_DONEM,
  DEPOLAR,
  DIGER_GIDER_TURLERI,
  EKIPMANLAR,
  GRUPLAR,
  LOKASYONLAR,
  MALZEMELER,
  PERSONELLER,
  REFERANS_TARIHI,
  demoVeriSeti,
} from "./yonetimPaneliDemoVeri";

/** Kontrol ozeti esikleri (prototipteki demo degerleri). */
const ESIKLER = { atilGun: 7, tekrarlayanAriza: 3, yakitSapmaYuzde: 20, sayacGecikmeGun: 14, acikIsEmriGun: 30 };

/** Acik duruslarin hesaplandigi an. */
const HESAP_ANI = "2026-11-22T22:35:00+03:00";

/** Demo kayitlarin saha saat dilimi; API zamanlari saha saati olarak (bolge bilgisi olmadan) doner. */
const SAHA_SAAT_FARKI_MS = 3 * 36e5;
const sahaSaati = (iso) => (iso ? new Date(Date.parse(iso) + SAHA_SAAT_FARKI_MS).toISOString().slice(0, 19) : null);

const KATEGORI_KODLARI = { fuel: "yakit", maintenance: "bakimOnarim", material: "malzeme", tire: "lastik", other: "diger" };
const DEMO_KATEGORILERI = Object.fromEntries(Object.entries(KATEGORI_KODLARI).map(([demo, kod]) => [kod, demo]));
const KATEGORI_SIRASI = ["fuel", "maintenance", "material", "tire", "other"];
const KAYNAK_TURLERI = { fuel_tx: "yakit", work_order: "isEmri", material_movement: "malzemeCikisi", tire_tx: "lastik", other_expense: "digerGider" };
const EKIPMAN_DURUMLARI = { working: "calisan", idle: "bosta", maintenance: "bakimda", inactive: "pasif" };
const DEMO_EKIPMAN_DURUMLARI = Object.fromEntries(Object.entries(EKIPMAN_DURUMLARI).map(([demo, kod]) => [kod, demo]));
const SAYAC_TIPLERI = { hour: "saat", km: "km", none: null };
const TAMAMLANDI = "Tamamlandı";
const ARIZA_ONARIMI = "Arıza Onarımı";

const lokasyonlar = new Map(LOKASYONLAR.map((item) => [item.id, item]));
const ekipmanlar = new Map(EKIPMANLAR.map((item) => [item.id, item]));
const gruplar = new Map(GRUPLAR.map((item) => [item.id, item]));
const depolar = new Map(DEPOLAR.map((item) => [item.id, item]));
const giderTurleri = new Map(DIGER_GIDER_TURLERI.map((item) => [item.id, item]));

// API'de lokasyon, ekipman, grup, malzeme ve personel sayisal ID ile tasinir; kayit ID'leri (fis, is emri vb.) opaktir.
const sayisalId = (id) => Number(String(id).replace(/\D/g, ""));
const lokasyonKimligi = (no) => `loc-${no}`;
const ekipmanKimligi = (no) => `eq-${String(no).padStart(2, "0")}`;
const grupNo = (id) => GRUPLAR.findIndex((item) => item.id === id) + 1;
const grupKimligi = (no) => GRUPLAR[no - 1]?.id ?? null;

const topla = (liste, alan) => liste.reduce((toplam, item) => toplam + ((typeof alan === "function" ? alan(item) : item[alan]) ?? 0), 0);
const tarihMs = (tarih) => Date.parse(`${tarih}T00:00:00Z`);
/** Iki tarih arasindaki gun sayisi (her iki gun dahil, en az 1). */
const gunSayisi = (baslangic, bitis) => Math.max(1, Math.round((tarihMs(bitis) - tarihMs(baslangic)) / 864e5) + 1);
const tarihSirala = (alan) => (a, b) => b[alan].localeCompare(a[alan]);
const gecerliSayi = (deger) => deger !== null && deger !== undefined && Number.isFinite(deger) && deger >= 0;

const ekipmanAlanlari = (id) => {
  const ekipman = ekipmanlar.get(id);
  return { EkipmanID: sayisalId(id), EkipmanKodu: ekipman?.code ?? id, EkipmanAdi: ekipman?.name ?? null };
};
const lokasyonAdi = (id) => lokasyonlar.get(id)?.name ?? null;

/** Istekteki seviye kapsami: donem, lokasyon, ekipman ve grup. */
const kapsamOlustur = (istek) => ({
  baslangic: istek.DonemOverride?.Baslangic ?? DEMO_DONEM.baslangic,
  bitis: istek.DonemOverride?.Bitis ?? DEMO_DONEM.bitis,
  lokasyonIds: istek.LokasyonID ? [lokasyonKimligi(istek.LokasyonID)] : [],
  ekipmanId: istek.EkipmanID ? ekipmanKimligi(istek.EkipmanID) : null,
  grupId: istek.GrupID ? grupKimligi(istek.GrupID) : null,
});
const lokasyonUygun = (kapsam, id) => !kapsam.lokasyonIds.length || kapsam.lokasyonIds.includes(id);
const donemde = (kapsam, tarih) => tarih >= kapsam.baslangic && tarih <= kapsam.bitis;

let tekilMaliyetler = null;
/** Ayni kaynak belge birden fazla kategoride gelirse tek kez sayilir (oncelik: diger > lastik > digerleri). */
const kanonikMaliyetler = () => {
  if (tekilMaliyetler) return tekilMaliyetler;
  const oncelik = (kategori) => (kategori === "other" ? 2 : kategori === "tire" ? 1 : 0);
  const harita = new Map();
  for (const kayit of demoVeriSeti().maliyetKayitlari) {
    const mevcut = harita.get(kayit.dedupKey);
    if (!mevcut || oncelik(kayit.category) > oncelik(mevcut.category)) harita.set(kayit.dedupKey, kayit);
  }
  tekilMaliyetler = [...harita.values()];
  return tekilMaliyetler;
};

const digerGiderTuru = (kaynakId) => demoVeriSeti().digerGiderler.find((item) => item.id === kaynakId)?.expenseTypeId ?? null;

const maliyetleriSuz = (kapsam, { kategori, giderTuruId } = {}) =>
  kanonikMaliyetler().filter(
    (item) =>
      lokasyonUygun(kapsam, item.locationId) &&
      donemde(kapsam, item.date) &&
      (!kategori || item.category === kategori) &&
      (!kapsam.ekipmanId || item.equipmentId === kapsam.ekipmanId) &&
      (!kapsam.grupId || item.equipmentGroupId === kapsam.grupId) &&
      (!giderTuruId || digerGiderTuru(item.sourceRecordId) === giderTuruId)
  );

const maliyetSatiri = (item) => {
  const giderTuruId = item.category === "other" ? digerGiderTuru(item.sourceRecordId) : null;
  return {
    KayitID: item.id,
    Tarih: item.date,
    BelgeNo: item.docNo,
    Kategori: KATEGORI_KODLARI[item.category],
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonID: sayisalId(item.locationId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    Aciklama: item.description,
    Tutar: item.amount,
    KaynakTuru: KAYNAK_TURLERI[item.sourceType],
    KaynakID: item.sourceRecordId,
    GiderTuruID: giderTuruId,
    GiderTuruAdi: giderTuruId ? (giderTurleri.get(giderTuruId)?.label ?? null) : null,
  };
};

const maliyetKategorileri = (kapsam) => {
  const kayitlar = maliyetleriSuz(kapsam);
  const toplam = topla(kayitlar, "amount");
  return {
    Satirlar: KATEGORI_SIRASI.map((kategori) => {
      const liste = kayitlar.filter((item) => item.category === kategori);
      const tutar = topla(liste, "amount");
      return {
        Kategori: KATEGORI_KODLARI[kategori],
        EkipmanSayisi: new Set(liste.map((item) => item.equipmentId)).size,
        HareketSayisi: liste.length,
        Tutar: tutar,
        Pay: toplam > 0 ? (tutar / toplam) * 100 : 0,
      };
    }),
    ToplamHareket: kayitlar.length,
    ToplamTutar: toplam,
  };
};

const ekipmanMaliyetKirilimi = (kapsam, istek) => {
  const kayitlar = maliyetleriSuz({ ...kapsam, ekipmanId: null }, { kategori: DEMO_KATEGORILERI[istek.Kategori], giderTuruId: istek.GiderTuruID });
  const harita = new Map();
  for (const item of kayitlar) {
    const satir = harita.get(item.equipmentId) ?? { id: item.equipmentId, HareketSayisi: 0, Tutar: 0 };
    satir.HareketSayisi += 1;
    satir.Tutar += item.amount;
    harita.set(item.equipmentId, satir);
  }
  const Satirlar = [...harita.values()]
    .map(({ id, HareketSayisi, Tutar }) => ({ ...ekipmanAlanlari(id), LokasyonAdi: lokasyonAdi(ekipmanlar.get(id)?.locationId), HareketSayisi, Tutar }))
    .sort((a, b) => b.Tutar - a.Tutar);
  return { Satirlar, ToplamHareket: kayitlar.length, ToplamTutar: topla(Satirlar, "Tutar") };
};

const maliyetHareketleri = (kapsam, istek) => {
  const kayitlar = maliyetleriSuz(kapsam, { kategori: DEMO_KATEGORILERI[istek.Kategori], giderTuruId: istek.GiderTuruID }).sort(tarihSirala("date"));
  return { Satirlar: kayitlar.map(maliyetSatiri), ToplamTutar: topla(kayitlar, "amount") };
};

const digerGiderTurleri = (kapsam, istek) => {
  const kayitlar = maliyetleriSuz(kapsam, { kategori: "other", giderTuruId: istek.GiderTuruID });
  const Satirlar = DIGER_GIDER_TURLERI.filter((tur) => !istek.GiderTuruID || tur.id === istek.GiderTuruID).map((tur) => {
    const liste = kayitlar.filter((item) => digerGiderTuru(item.sourceRecordId) === tur.id);
    return { GiderTuruID: tur.id, GiderTuruAdi: tur.label, HareketSayisi: liste.length, Tutar: topla(liste, "amount") };
  });
  return { Satirlar, ToplamTutar: topla(kayitlar, "amount") };
};

/** Ekipman bazinda maliyet ve birim maliyet (en maliyetli ekipmanlar panelinin tam listesi). */
const ekipmanMaliyetleri = (kapsam) => {
  const kayitlar = maliyetleriSuz({ ...kapsam, ekipmanId: null, grupId: null });
  const sayaclar = demoVeriSeti().sayacKayitlari.filter((item) => lokasyonUygun(kapsam, item.locationId) && donemde(kapsam, item.date));
  return EKIPMANLAR.filter((ekipman) => lokasyonUygun(kapsam, ekipman.locationId))
    .map((ekipman) => {
      const tutarlar = Object.fromEntries(KATEGORI_SIRASI.map((kategori) => [kategori, 0]));
      kayitlar.filter((item) => item.equipmentId === ekipman.id).forEach((item) => (tutarlar[item.category] += item.amount));
      const toplam = topla(KATEGORI_SIRASI, (kategori) => tutarlar[kategori]);
      const calisma = topla(
        sayaclar.filter((item) => item.equipmentId === ekipman.id),
        "delta"
      );
      const birimTuru = calisma > 0 ? SAYAC_TIPLERI[ekipman.meterType] : null;
      return {
        ...ekipmanAlanlari(ekipman.id),
        MarkaModel: `${ekipman.brand} ${ekipman.model}`,
        GrupID: grupNo(ekipman.groupId),
        GrupAdi: gruplar.get(ekipman.groupId)?.name ?? null,
        LokasyonAdi: lokasyonAdi(ekipman.locationId),
        Yakit: tutarlar.fuel,
        BakimOnarim: tutarlar.maintenance,
        Malzeme: tutarlar.material,
        Lastik: tutarlar.tire,
        Diger: tutarlar.other,
        Toplam: toplam,
        BirimMaliyet: birimTuru ? toplam / calisma : null,
        BirimTuru: birimTuru,
      };
    })
    .sort((a, b) => b.Toplam - a.Toplam);
};

const tumEkipmanMaliyetleri = (kapsam) => {
  const Satirlar = ekipmanMaliyetleri(kapsam);
  return { Satirlar, ToplamTutar: topla(Satirlar, "Toplam"), Gruplar: GRUPLAR.map((grup, sira) => ({ GrupID: sira + 1, GrupAdi: grup.name })) };
};

const yakitHareketleri = (kapsam) => {
  const tekil = new Map();
  demoVeriSeti().yakitHareketleri.forEach((item) => tekil.has(item.dedupKey) || tekil.set(item.dedupKey, item));
  const hareketler = [...tekil.values()]
    .filter((item) => lokasyonUygun(kapsam, item.locationId) && donemde(kapsam, item.date) && (!kapsam.ekipmanId || item.equipmentId === kapsam.ekipmanId))
    .sort(tarihSirala("date"));
  // Tutar, kanonik maliyet kaydindan alinir (yakit hareketi maliyete donusmemisse null).
  const maliyetler = maliyetleriSuz({ ...kapsam, grupId: null }, { kategori: "fuel" });
  const tutarlar = new Map();
  maliyetler.forEach((item) => tutarlar.set(item.sourceRecordId, (tutarlar.get(item.sourceRecordId) ?? 0) + item.amount));
  return {
    Satirlar: hareketler.map((item) => ({
      KayitID: item.id,
      Tarih: item.date,
      BelgeNo: item.docNo,
      ...ekipmanAlanlari(item.equipmentId),
      LokasyonAdi: lokasyonAdi(item.locationId),
      YakitTuru: item.fuelType,
      TankAdi: item.tankName,
      Litre: item.liters,
      BirimFiyat: item.unitPrice,
      Tutar: tutarlar.get(item.id) ?? null,
    })),
    ToplamLitre: topla(hareketler, "liters"),
    ToplamTutar: topla(maliyetler, "amount"),
  };
};

const isEmirleri = (kapsam, acikOlanlar) => {
  const liste = demoVeriSeti()
    .isEmirleri.filter((item) => {
      if (!lokasyonUygun(kapsam, item.locationId) || (kapsam.ekipmanId && item.equipmentId !== kapsam.ekipmanId)) return false;
      return acikOlanlar ? item.status !== TAMAMLANDI && gunSayisi(item.openDate, REFERANS_TARIHI) >= ESIKLER.acikIsEmriGun : donemde(kapsam, item.openDate);
    })
    .sort(tarihSirala("openDate"));
  return {
    Satirlar: liste.map((item) => ({
      KayitID: item.id,
      BelgeNo: item.docNo,
      ...ekipmanAlanlari(item.equipmentId),
      Tip: item.type,
      ArizaKategorisi: item.faultCategory,
      Ozet: item.summary,
      AcilisTarihi: item.openDate,
      Durum: item.status,
      GecenGun: gunSayisi(item.openDate, REFERANS_TARIHI),
      IscilikServis: item.laborAndServiceCost,
    })),
    ToplamTutar: topla(liste, "laborAndServiceCost"),
    Tipler: [ARIZA_ONARIMI, "Periyodik Bakım", "Revizyon"],
  };
};

const malzemeHareketleri = (kapsam) => {
  const liste = demoVeriSeti()
    .malzemeHareketleri.filter((item) => lokasyonUygun(kapsam, item.locationId) && donemde(kapsam, item.date) && (!kapsam.ekipmanId || item.equipmentId === kapsam.ekipmanId))
    .sort(tarihSirala("date"));
  return {
    Satirlar: liste.map((item) => ({
      KayitID: item.id,
      Tarih: item.date,
      BelgeNo: item.docNo,
      MalzemeKodu: item.materialCode,
      MalzemeAdi: item.materialName,
      Miktar: item.quantity,
      Birim: item.unit,
      BirimMaliyet: item.unitCost,
      Tutar: item.totalCost,
      DepoAdi: item.warehouseName,
      IsEmriNo: item.workOrderDocNo,
      ...ekipmanAlanlari(item.equipmentId),
    })),
    ToplamTutar: topla(liste, "totalCost"),
  };
};

/** Saat sayaci hareketinin tutarli olup olmadigi (yeni - onceki = calisma). */
const gecerliSaatHareketi = (item) =>
  item.meterType === "hour" &&
  [item.prevValue, item.newValue, item.delta].every(Number.isFinite) &&
  item.delta >= 0 &&
  Math.abs(item.newValue - item.prevValue - item.delta) < 0.01;

const sayacHareketleri = (kapsam, istek) => {
  const liste = demoVeriSeti()
    .sayacKayitlari.filter(
      (item) =>
        lokasyonUygun(kapsam, item.locationId) &&
        donemde(kapsam, item.date) &&
        (!kapsam.ekipmanId || item.equipmentId === kapsam.ekipmanId) &&
        (!istek.SadeceGecerli || gecerliSaatHareketi(item)) &&
        (kapsam.ekipmanId || item.meterType === "hour")
    )
    .sort(tarihSirala("date"));
  return {
    Satirlar: liste.map((item) => ({
      KayitID: item.id,
      Tarih: item.date,
      BelgeNo: item.docNo,
      ...ekipmanAlanlari(item.equipmentId),
      LokasyonAdi: lokasyonAdi(item.locationId),
      Onceki: item.prevValue,
      Yeni: item.newValue,
      Calisma: item.delta,
      SayacTipi: SAYAC_TIPLERI[item.meterType],
      Operator: item.operatorName,
    })),
    ToplamCalisma: topla(liste, "delta"),
    Birim: liste[0]?.meterType === "km" ? "km" : "saat",
  };
};

const personelListesi = (kapsam) => ({
  Satirlar: PERSONELLER.filter((item) => lokasyonUygun(kapsam, item.locationId)).map((item) => ({
    PersonelID: sayisalId(item.id),
    Sicil: item.code,
    AdSoyad: item.fullName,
    Gorev: item.role,
    Ekip: item.team,
    LokasyonAdi: lokasyonAdi(item.locationId),
    DevamDurumu: item.attendanceStatus,
  })),
  DevamDurumlari: ["Görevde", "İzinli", "Raporlu"],
});

const isEmriNo = (id) => demoVeriSeti().isEmirleri.find((item) => item.id === id)?.docNo ?? null;

const bakimiGecikenler = (kapsam) => ({
  Satirlar: BAKIM_PLANLARI.filter((item) => lokasyonUygun(kapsam, item.locationId)).map((item) => ({
    KayitID: item.id,
    ...ekipmanAlanlari(item.equipmentId),
    BakimTipi: item.maintenanceType,
    PlanlananTarih: item.plannedDate,
    EsikAciklamasi: item.thresholdLabel,
    GecikmeGun: item.overdueDays,
    IsEmriNo: isEmriNo(item.linkedWorkOrderId),
  })),
});

const tekrarlayanArizalar = (kapsam) => {
  const harita = new Map();
  for (const item of demoVeriSeti().isEmirleri) {
    if (item.type !== ARIZA_ONARIMI || !lokasyonUygun(kapsam, item.locationId) || !donemde(kapsam, item.openDate)) continue;
    const mevcut = harita.get(item.equipmentId);
    if (!mevcut) {
      harita.set(item.equipmentId, { ekipmanId: item.equipmentId, adet: 1, ariza: item.faultCategory, tarih: item.openDate, isEmriId: item.id, isEmriNo: item.docNo });
    } else {
      mevcut.adet += 1;
      if (item.openDate > mevcut.tarih) Object.assign(mevcut, { tarih: item.openDate, isEmriId: item.id, isEmriNo: item.docNo, ariza: item.faultCategory });
    }
  }
  return {
    Satirlar: [...harita.values()]
      .filter((item) => item.adet >= ESIKLER.tekrarlayanAriza)
      .sort((a, b) => b.adet - a.adet)
      .map((item) => ({
        ...ekipmanAlanlari(item.ekipmanId),
        ArizaSayisi: item.adet,
        ArizaTuru: item.ariza,
        SonIsEmriID: item.isEmriId,
        SonIsEmriNo: item.isEmriNo,
        SonArizaTarihi: item.tarih,
      })),
  };
};

const yuksekYakitTuketenler = (kapsam) => {
  const { sayacKayitlari, yakitHareketleri: yakitlar } = demoVeriSeti();
  return {
    Satirlar: EKIPMANLAR.filter((item) => lokasyonUygun(kapsam, item.locationId) && item.meterType === "hour" && item.expectedFuelPerHour)
      .map((ekipman) => {
        const saat = topla(
          sayacKayitlari.filter((item) => item.equipmentId === ekipman.id && item.meterType === "hour" && donemde(kapsam, item.date)),
          "delta"
        );
        const litre = topla(
          yakitlar.filter((item) => item.equipmentId === ekipman.id && donemde(kapsam, item.date)),
          "liters"
        );
        const gercek = saat > 0 ? litre / saat : 0;
        const referans = ekipman.expectedFuelPerHour;
        return { ...ekipmanAlanlari(ekipman.id), GercekTuketim: gercek, Referans: referans, SapmaYuzde: ((gercek - referans) / referans) * 100, DonemLitre: litre };
      })
      .filter((item) => item.GercekTuketim > 0 && item.SapmaYuzde >= ESIKLER.yakitSapmaYuzde)
      .sort((a, b) => b.SapmaYuzde - a.SapmaYuzde),
  };
};

const kritikStoklar = (kapsam) => {
  const depoIds = new Set(DEPOLAR.filter((item) => lokasyonUygun(kapsam, item.locationId)).map((item) => item.id));
  return {
    Satirlar: MALZEMELER.filter((item) => depoIds.has(item.warehouseId) && item.currentStock <= item.criticalLevel).map((item) => ({
      MalzemeID: sayisalId(item.id),
      MalzemeKodu: item.code,
      MalzemeAdi: item.name,
      DepoAdi: depolar.get(item.warehouseId)?.name ?? null,
      MevcutStok: item.currentStock,
      KritikSeviye: item.criticalLevel,
      Birim: item.unit,
      SonHareketTarihi: item.lastMovementDate,
    })),
  };
};

/** Envanter ozetindeki ilk dort ekipman tipi; "Diger" bunlarin disindakileri kapsar. */
const enCokTipler = () => {
  const sayilar = new Map();
  EKIPMANLAR.forEach((item) => sayilar.set(item.typeName, (sayilar.get(item.typeName) ?? 0) + 1));
  return new Set(
    [...sayilar.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tip]) => tip)
  );
};

/** Ekipman listesi; Tur'e gore aktif, 7+ gun calismayan veya sayaci guncellenmeyen ekipmanlar. */
const ekipmanListesi = (kapsam, istek) => {
  const durum = istek.Durum ? DEMO_EKIPMAN_DURUMLARI[istek.Durum] : null;
  const anaTipler = istek.DigerTipler ? enCokTipler() : null;
  const liste = EKIPMANLAR.filter((item) => {
    if (!lokasyonUygun(kapsam, item.locationId) || (kapsam.grupId && item.groupId !== kapsam.grupId) || (durum && item.status !== durum)) return false;
    if (anaTipler && anaTipler.has(item.typeName)) return false;
    if (istek.TipAdi && item.typeName !== istek.TipAdi) return false;
    if (istek.Tur === "calismayanEkipmanlar") return item.isActiveRecord && item.idleDays >= ESIKLER.atilGun;
    if (istek.Tur === "sayaciGuncellenmeyenler") return item.isActiveRecord && item.meterType !== "none" && item.meterStaleDays >= ESIKLER.sayacGecikmeGun;
    return !istek.SadeceAktif || item.isActiveRecord;
  });
  return {
    Satirlar: liste.map((item) => ({
      ...ekipmanAlanlari(item.id),
      Marka: item.brand,
      Model: item.model,
      GrupAdi: gruplar.get(item.groupId)?.name ?? null,
      LokasyonAdi: lokasyonAdi(item.locationId),
      SonCalismaTarihi: item.lastWorkDate,
      SonSayacTarihi: item.lastMeterDate,
      Durum: EKIPMAN_DURUMLARI[item.status],
      AtilGun: item.idleDays,
      SayacGecikmeGun: item.meterStaleDays,
      SonSayac: item.lastMeterValue,
      SayacTipi: SAYAC_TIPLERI[item.meterType],
    })),
  };
};

/** Calisma planlarindan donemdeki kullanilabilir saat; plan eksik, cakisan ya da gecersizse null. */
const planlananSaat = (planlar, baslangic, bitis) => {
  const kesisen = planlar.filter((item) => item.start <= bitis && item.end >= baslangic);
  if (!kesisen.length || kesisen.some((item) => !Number.isFinite(item.dailyHours) || item.dailyHours < 0)) return null;
  const sirali = [...kesisen].sort((a, b) => a.start.localeCompare(b.start));
  if (sirali.some((item, sira) => sira > 0 && item.start <= sirali[sira - 1].end)) return null;
  let siradaki = baslangic;
  let saat = 0;
  for (const plan of sirali) {
    const ilk = plan.start > baslangic ? plan.start : baslangic;
    const son = plan.end < bitis ? plan.end : bitis;
    if (ilk > siradaki) return null;
    saat += gunSayisi(ilk, son) * plan.dailyHours;
    siradaki = new Date(tarihMs(son) + 864e5).toISOString().slice(0, 10);
  }
  return siradaki > bitis ? saat : null;
};

/** Temsili calisma planlari: her ekipman icin donem boyunca gunluk 12 saat kapasite. */
const CALISMA_PLANLARI = EKIPMANLAR.map((item) => ({
  id: `plan-${item.id}`,
  equipmentId: item.id,
  locationId: item.locationId,
  start: "2025-01-01",
  end: REFERANS_TARIHI,
  dailyHours: 12,
}));

/** Ekipman bazinda kullanim orani (fiili saat / kullanilabilir saat); hesaplanamayanlar neden koduyla doner. */
const kullanimSatirlari = (kapsam, atilEsikGun = ESIKLER.atilGun) => {
  const baslangic = kapsam.baslangic;
  const bitis = kapsam.bitis < REFERANS_TARIHI ? kapsam.bitis : REFERANS_TARIHI;
  const { sayacKayitlari } = demoVeriSeti();
  return EKIPMANLAR.filter((item) => item.isActiveRecord && lokasyonUygun(kapsam, item.locationId) && (!kapsam.grupId || item.groupId === kapsam.grupId)).map((ekipman) => {
    const kayitlar = sayacKayitlari.filter((item) => item.equipmentId === ekipman.id && lokasyonUygun(kapsam, item.locationId) && item.date >= baslangic && item.date <= bitis);
    const son = sayacKayitlari.filter((item) => item.equipmentId === ekipman.id && item.date <= bitis && item.delta > 0).sort(tarihSirala("date"))[0];
    const atilGun = son ? Math.max(0, gunSayisi(son.date, bitis) - 1) : null;
    const planlar = CALISMA_PLANLARI.filter((item) => item.equipmentId === ekipman.id && item.locationId === ekipman.locationId);
    const planlanan = baslangic <= bitis ? planlananSaat(planlar, baslangic, bitis) : null;
    const tutarli = kayitlar.every(gecerliSaatHareketi);
    const fiili = ekipman.meterType === "hour" && kayitlar.length && tutarli ? topla(kayitlar, "delta") : null;
    let neden = null;
    if (ekipman.meterType === "km") neden = "kmBirimi";
    else if (ekipman.meterType !== "hour") neden = "sayacYok";
    else if (ekipman.lastMeterValue === null) neden = "eksikSayac";
    else if (planlanan === null) neden = "planEksik";
    else if (planlanan === 0) neden = "planSifir";
    else if (!kayitlar.length) neden = "kayitYok";
    else if (!tutarli) neden = "guvenilmezKayit";
    else if (fiili !== null && fiili > planlanan) neden = "fiiliAsiyor";
    const oran = !neden && fiili !== null && planlanan > 0 ? (fiili / planlanan) * 100 : null;
    const atil = ekipman.status !== "maintenance" && atilGun !== null && atilGun >= atilEsikGun;
    return {
      ...ekipmanAlanlari(ekipman.id),
      Marka: ekipman.brand,
      Model: ekipman.model,
      LokasyonID: sayisalId(ekipman.locationId),
      LokasyonAdi: lokasyonAdi(ekipman.locationId),
      Planlanan: planlanan,
      Fiili: fiili,
      Kullanilmayan: oran !== null ? planlanan - fiili : null,
      Oran: oran,
      HesaplanamamaNedeni: neden,
      SonCalismaTarihi: son?.date ?? null,
      SonSayacKaydiID: son?.id ?? null,
      AtilGun: atilGun,
      Atil: atil,
      Durum: ekipman.status === "maintenance" ? "bakimda" : atil ? "atil" : "calisiyor",
    };
  });
};

/** Kullanim analizi ekranlari; ekrandaki lokasyon/durum/oran/atil esigi filtreleri ve arama burada uygulanir. */
const kullanimAnalizi = (kapsam, istek) => {
  const filtre = istek.Filtreler ?? {};
  const seviyeKapsami = { ...kapsam, lokasyonIds: filtre.LokasyonID ? [lokasyonKimligi(filtre.LokasyonID)] : kapsam.lokasyonIds };
  const arama = (filtre.Arama ?? "").trim().toLocaleLowerCase("tr");
  const enAz = filtre.EnAzOran ?? null;
  const enCok = filtre.EnCokOran ?? null;
  const Satirlar = kullanimSatirlari(seviyeKapsami, filtre.AtilEsikGun ?? ESIKLER.atilGun).filter((item) => {
    if (arama && !`${item.EkipmanKodu} ${item.EkipmanAdi} ${item.Marka} ${item.Model} ${item.LokasyonAdi}`.toLocaleLowerCase("tr").includes(arama)) return false;
    if (kapsam.ekipmanId && item.EkipmanID !== sayisalId(kapsam.ekipmanId)) return false;
    if (istek.Tur === "kullanimDisi" && !item.HesaplanamamaNedeni) return false;
    if (istek.Tur === "atilEkipmanlar" && !item.Atil) return false;
    if (filtre.Durum && (filtre.Durum === "hesaplanamadi" ? !item.HesaplanamamaNedeni : item.Durum !== filtre.Durum)) return false;
    if (enAz !== null && (item.Oran === null || item.Oran < enAz)) return false;
    return enCok === null || (item.Oran !== null && item.Oran <= enCok);
  });
  const dahil = Satirlar.filter((item) => item.Oran !== null);
  const fiili = topla(dahil, "Fiili");
  const planlanan = topla(dahil, "Planlanan");
  return {
    Satirlar,
    Ozet: {
      GenelOran: planlanan > 0 ? (fiili / planlanan) * 100 : null,
      DahilSayisi: dahil.length,
      ToplamFiili: fiili,
      ToplamPlanlanan: planlanan,
      HesaplanamayanSayisi: Satirlar.length - dahil.length,
      AtilSayisi: Satirlar.filter((item) => item.Atil).length,
    },
    Lokasyonlar: LOKASYONLAR.filter((item) => lokasyonUygun(kapsam, item.id)).map((item) => ({ LokasyonID: sayisalId(item.id), LokasyonAdi: item.name })),
  };
};

const calismaPlani = (kapsam) => {
  const satir = kullanimSatirlari({ ...kapsam, grupId: null }).find((item) => item.EkipmanID === sayisalId(kapsam.ekipmanId));
  return {
    Planlanan: satir?.Planlanan ?? null,
    Fiili: satir?.Fiili ?? null,
    Kullanilmayan: satir?.Kullanilmayan ?? null,
    Planlar: CALISMA_PLANLARI.filter(
      (item) => item.equipmentId === kapsam.ekipmanId && lokasyonUygun(kapsam, item.locationId) && item.start <= kapsam.bitis && item.end >= kapsam.baslangic
    ).map((item) => ({ PlanID: item.id, Baslangic: item.start, Bitis: item.end, GunlukKapasite: item.dailyHours, Temsili: true })),
  };
};

const grupCalismaSureleri = (kapsam) => {
  const { sayacKayitlari } = demoVeriSeti();
  const Satirlar = EKIPMANLAR.filter((item) => item.meterType === "hour" && (!kapsam.grupId || item.groupId === kapsam.grupId)).flatMap((ekipman) => {
    const kayitlar = sayacKayitlari.filter((item) => item.equipmentId === ekipman.id && lokasyonUygun(kapsam, item.locationId) && donemde(kapsam, item.date));
    const gecerli = kayitlar.filter(gecerliSaatHareketi);
    if (!gecerli.length && !lokasyonUygun(kapsam, ekipman.locationId)) return [];
    return [
      {
        ...ekipmanAlanlari(ekipman.id),
        Saat: gecerli.length ? topla(gecerli, "delta") : null,
        GecerliHareket: gecerli.length,
        GecersizHareket: kayitlar.length - gecerli.length,
        AktifKayit: ekipman.isActiveRecord,
      },
    ];
  });
  return { Satirlar, ToplamSaat: Satirlar.some((item) => item.Saat !== null) ? topla(Satirlar, (item) => item.Saat ?? 0) : null };
};

/** Ariza onarimi is emirleri: fiili sure, onarim maliyeti, ayni ekipman/tip/nedende tekrar ve onceki arizaya gore aralik. */
const arizaSatirlari = (kapsam, tekrarGun = 30) => {
  const { arizaDetaylari, malzemeHareketleri: malzemeler, isEmirleri: emirler } = demoVeriSeti();
  const detaylar = new Map(arizaDetaylari.map((item) => [item.workOrderId, item]));
  const malzemeIsEmri = new Map(malzemeler.map((item) => [item.id, item.workOrderId]));
  const maliyetler = kanonikMaliyetler();
  const arizalar = [...new Map(emirler.filter((item) => item.type === ARIZA_ONARIMI).map((item) => [item.id, item])).values()];
  const kapsamdakiler = arizalar.filter((item) => lokasyonUygun(kapsam, item.locationId) && donemde(kapsam, item.openDate));
  const tipi = (item) => detaylar.get(item.id)?.faultType ?? item.faultCategory;
  const nedeni = (item) => detaylar.get(item.id)?.reason?.trim() || null;
  const oncedir = (a, b) => a.openDate < b.openDate || (a.openDate === b.openDate && a.id < b.id);
  return kapsamdakiler.map((isEmri) => {
    const detay = detaylar.get(isEmri.id);
    const kaynaklar = maliyetler.filter(
      (item) =>
        gecerliSayi(item.amount) &&
        ((item.sourceType === "work_order" && item.sourceRecordId === isEmri.id && item.category === "maintenance") ||
          (item.sourceType === "material_movement" && malzemeIsEmri.get(item.sourceRecordId) === isEmri.id && item.category === "material"))
    );
    const tip = tipi(isEmri);
    const neden = nedeni(isEmri);
    const ayniAriza = (item) => item.id !== isEmri.id && item.equipmentId === isEmri.equipmentId && tipi(item) === tip && nedeni(item) === neden && oncedir(item, isEmri);
    const onceki = neden ? kapsamdakiler.filter(ayniAriza).sort((a, b) => b.openDate.localeCompare(a.openDate) || b.id.localeCompare(a.id))[0] : undefined;
    const aralik = onceki ? (tarihMs(isEmri.openDate) - tarihMs(onceki.openDate)) / 864e5 : null;
    const tekrar =
      !!neden && arizalar.some((item) => ayniAriza(item) && lokasyonUygun(kapsam, item.locationId) && (tarihMs(isEmri.openDate) - tarihMs(item.openDate)) / 864e5 <= tekrarGun);
    return {
      kayit: isEmri,
      kaynaklar,
      IsEmriID: isEmri.id,
      IsEmriNo: isEmri.docNo,
      ...ekipmanAlanlari(isEmri.equipmentId),
      ArizaTipi: tip,
      Neden: neden,
      Konu: detay?.subject ?? isEmri.summary,
      DuzenlenmeTarihi: isEmri.openDate,
      Durum: isEmri.status,
      OnarimSaati: gecerliSayi(detay?.actualMinutes) ? detay.actualMinutes / 60 : null,
      SureKaynagi: detay ? "temsili" : null,
      TakvimSaati: isEmri.closeDate ? (tarihMs(isEmri.closeDate) - tarihMs(isEmri.openDate)) / 36e5 : null,
      Maliyet: topla(kaynaklar, "amount"),
      Tekrar: tekrar,
      AralikGun: aralik !== null && Number.isFinite(aralik) && aralik >= 0 ? aralik : null,
      OncekiIsEmriID: onceki?.id ?? null,
      OncekiIsEmriNo: onceki?.docNo ?? null,
      OncekiTarih: onceki?.openDate ?? null,
    };
  });
};

/** Duruslarin donemle kesisen kismi: sure, kayitli maliyetin donem payi ve kayitli maliyet yoksa tahmini maliyet. */
const durusSatirlari = (kapsam) => {
  const donemBas = Date.parse(`${kapsam.baslangic}T00:00:00+03:00`);
  const donemBit = Date.parse(`${kapsam.bitis}T00:00:00+03:00`) + 864e5;
  const hesapAni = Date.parse(HESAP_ANI);
  return [...new Map(demoVeriSeti().durusKayitlari.map((item) => [item.id, item])).values()].flatMap((kayit) => {
    if (!lokasyonUygun(kapsam, kayit.locationId)) return [];
    const bas = Date.parse(kayit.start);
    const bit = kayit.end ? Date.parse(kayit.end) : hesapAni;
    if (!Number.isFinite(bas) || !Number.isFinite(bit) || bit <= bas) return [];
    const ilk = Math.max(bas, donemBas);
    const son = Math.min(bit, donemBit);
    if (son <= ilk) return [];
    const saat = (son - ilk) / 36e5;
    return [
      {
        kayit,
        aralik: [ilk, son],
        DurusID: kayit.id,
        BelgeNo: kayit.docNo,
        ...ekipmanAlanlari(kayit.equipmentId),
        Neden: kayit.reason?.trim() || null,
        Baslangic: sahaSaati(kayit.start),
        Bitis: sahaSaati(kayit.end),
        Saat: saat,
        Planli: kayit.planned,
        KayitliMaliyet: gecerliSayi(kayit.recordedCost) ? (kayit.recordedCost * (son - ilk)) / (bit - bas) : null,
        TahminiMaliyet: !gecerliSayi(kayit.recordedCost) && gecerliSayi(kayit.hourlyCost) ? saat * kayit.hourlyCost : null,
        IsEmriID: kayit.workOrderId,
        IsEmriNo: kayit.workOrderId ? isEmriNo(kayit.workOrderId) : null,
      },
    ];
  });
};

/** Ayni ekipmandaki cakisan duruslar birlestirilerek toplam saat. */
const tekilDurusSaati = (satirlar) => {
  const ekipmanAraliklari = new Map();
  satirlar.forEach((item) => ekipmanAraliklari.set(item.EkipmanID, [...(ekipmanAraliklari.get(item.EkipmanID) ?? []), item.aralik]));
  let toplam = 0;
  ekipmanAraliklari.forEach((araliklar) => {
    araliklar.sort((a, b) => a[0] - b[0]);
    let bas = 0;
    let bit = 0;
    araliklar.forEach(([ilk, son]) => {
      if (ilk > bit) {
        toplam += bit - bas;
        bas = ilk;
        bit = son;
      } else bit = Math.max(bit, son);
    });
    toplam += bit - bas;
  });
  return toplam / 36e5;
};

const ortalamaAralik = (satirlar) => {
  const araliklar = satirlar.filter((item) => item.AralikGun !== null).map((item) => item.AralikGun);
  return araliklar.length ? topla(araliklar, (item) => item) / araliklar.length : null;
};

/** Satirdaki ic hesap alanlari (kaynak kayit, maliyet kaynaklari, zaman araligi) yanita konmaz. */
const IC_ALANLAR = new Set(["kayit", "kaynaklar", "aralik"]);
const disaAc = (satir) => Object.fromEntries(Object.entries(satir).filter(([alan]) => !IC_ALANLAR.has(alan)));

/** Ariza ve durus analizi detaylari. Kapsam: { GrupTuru: "tip"|"neden", Grup (varsa filtre; null nedeni belirtilmemis), TekrarGun, IsEmriID, AltKume }. */
const arizaDurusDetayi = (kapsam, istek) => {
  const k = istek.Kapsam ?? {};
  const grupVar = Object.prototype.hasOwnProperty.call(k, "Grup");
  if (["arizaKayitlari", "arizaMaliyetleri", "arizaEkipmanlari"].includes(istek.Tur)) {
    const satirlar = arizaSatirlari(kapsam, k.TekrarGun ?? 30).filter(
      (item) =>
        (!grupVar || (k.GrupTuru === "neden" ? item.Neden : item.ArizaTipi) === k.Grup) &&
        (!kapsam.ekipmanId || item.EkipmanID === sayisalId(kapsam.ekipmanId)) &&
        (!k.IsEmriID || item.IsEmriID === k.IsEmriID) &&
        (k.AltKume !== "tekrar" || item.Tekrar) &&
        (k.AltKume !== "eksik" || item.Neden === null) &&
        (k.AltKume !== "gecerli" || (item.Durum === TAMAMLANDI && item.OnarimSaati !== null))
    );
    if (istek.Tur === "arizaMaliyetleri") {
      const kaynaklar = [...new Map(satirlar.flatMap((item) => item.kaynaklar).map((item) => [item.dedupKey, item])).values()];
      return {
        Satirlar: kaynaklar.map((item) => ({
          KayitID: item.dedupKey,
          BelgeNo: item.docNo,
          Tarih: item.date,
          ...ekipmanAlanlari(item.equipmentId),
          Kategori: KATEGORI_KODLARI[item.category],
          Tutar: item.amount,
          KaynakTuru: KAYNAK_TURLERI[item.sourceType],
          KaynakID: item.sourceRecordId,
          Aciklama: item.description,
        })),
        ToplamTutar: topla(kaynaklar, "amount"),
      };
    }
    if (istek.Tur === "arizaEkipmanlari") return ekipmanOlaylari(satirlar);
    const Satirlar = (istek.Aralik ? satirlar.filter((item) => item.AralikGun !== null).sort(tarihSirala("DuzenlenmeTarihi")) : satirlar).map(disaAc);
    return {
      Satirlar,
      Ozet: { ToplamSaat: topla(satirlar, (item) => item.OnarimSaati ?? 0), ToplamMaliyet: topla(satirlar, "Maliyet"), OrtalamaAralikGun: ortalamaAralik(satirlar) },
    };
  }
  const satirlar = durusSatirlari(kapsam).filter(
    (item) =>
      (!grupVar || item.Neden === k.Grup) &&
      (!kapsam.ekipmanId || item.EkipmanID === sayisalId(kapsam.ekipmanId)) &&
      (!k.IsEmriID || item.IsEmriID === k.IsEmriID) &&
      (k.AltKume !== "planli" || item.Planli) &&
      (k.AltKume !== "plansiz" || !item.Planli) &&
      (k.AltKume !== "tahmini" || item.TahminiMaliyet !== null)
  );
  if (istek.Tur === "durusEkipmanlari") return ekipmanOlaylari(satirlar);
  return {
    Satirlar: satirlar.map(disaAc),
    Ozet: {
      ToplamSaat: topla(satirlar, "Saat"),
      TekilSaat: tekilDurusSaati(satirlar),
      ToplamKayitli: topla(satirlar, (item) => item.KayitliMaliyet ?? 0),
      ToplamTahmini: topla(satirlar, (item) => item.TahminiMaliyet ?? 0),
      HesapAni: sahaSaati(HESAP_ANI),
    },
  };
};

const ekipmanOlaylari = (satirlar) => ({
  Satirlar: EKIPMANLAR.filter((ekipman) => satirlar.some((item) => item.EkipmanID === sayisalId(ekipman.id))).map((ekipman) => ({
    ...ekipmanAlanlari(ekipman.id),
    OlaySayisi: satirlar.filter((item) => item.EkipmanID === sayisalId(ekipman.id)).length,
  })),
});

/* ---------------------------------- Kaynak kayit kartlari ---------------------------------- */

const ekipmanKarti = (id) => {
  const item = ekipmanlar.get(ekipmanKimligi(id));
  if (!item) return null;
  return {
    ...ekipmanAlanlari(item.id),
    Durum: EKIPMAN_DURUMLARI[item.status],
    Marka: item.brand,
    Model: item.model,
    SeriNo: item.serialNo,
    Yil: item.year,
    GrupAdi: gruplar.get(item.groupId)?.name ?? null,
    TipAdi: item.typeName,
    LokasyonID: sayisalId(item.locationId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    Operator: item.operatorName,
    SonSayac: item.lastMeterValue,
    SayacTipi: SAYAC_TIPLERI[item.meterType],
    SonSayacTarihi: item.lastMeterDate,
    SonCalismaTarihi: item.lastWorkDate,
    AtilGun: item.idleDays,
  };
};

const yakitFisi = (id) => {
  const item = demoVeriSeti().yakitHareketleri.find((kayit) => kayit.id === id);
  if (!item) return null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    YakitTuru: item.fuelType,
    Tarih: item.date,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    TankAdi: item.tankName,
    Litre: item.liters,
    BirimFiyat: item.unitPrice,
    Tutar: item.totalAmount,
    DolumSayaci: item.meterAtFill,
    SayacTipi: SAYAC_TIPLERI[ekipmanlar.get(item.equipmentId)?.meterType] ?? null,
    TekillestirmeAnahtari: item.dedupKey,
  };
};

const isEmriKarti = (id) => {
  const veri = demoVeriSeti();
  const item = veri.isEmirleri.find((kayit) => kayit.id === id);
  if (!item) return null;
  const malzemeler = veri.malzemeHareketleri.filter((kayit) => kayit.workOrderId === item.id);
  const detay = veri.arizaDetaylari.find((kayit) => kayit.workOrderId === item.id);
  // Ariza is emrinde, is emri duzenlenme gunu kapsamindaki ariza satiri (CSV / yazdir ozeti icin).
  const ariza = detay
    ? arizaSatirlari({ baslangic: item.openDate, bitis: item.openDate, lokasyonIds: [], ekipmanId: null, grupId: null }).find((kayit) => kayit.IsEmriID === item.id)
    : null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    Tip: item.type,
    Durum: item.status,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonID: sayisalId(item.locationId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    ArizaKategorisi: item.faultCategory,
    AcilisTarihi: item.openDate,
    KapanisTarihi: item.closeDate,
    Atolye: item.workshop,
    Teknisyen: item.technician,
    IscilikServis: item.laborAndServiceCost,
    MalzemeTutari: topla(malzemeler, "totalCost"),
    Ozet: item.summary,
    TekillestirmeAnahtari: item.dedupKey,
    Malzemeler: malzemeler.map((kayit) => ({
      KayitID: kayit.id,
      BelgeNo: kayit.docNo,
      MalzemeAdi: kayit.materialName,
      Miktar: kayit.quantity,
      Birim: kayit.unit,
      DepoAdi: kayit.warehouseName,
      Tarih: kayit.date,
      Tutar: kayit.totalCost,
      EkipmanID: sayisalId(kayit.equipmentId),
      LokasyonID: sayisalId(kayit.locationId),
    })),
    ArizaDetayi: detay
      ? {
          ArizaTipi: detay.faultType,
          Neden: detay.reason?.trim() || null,
          Konu: detay.subject,
          OnarimSaati: detay.actualMinutes === null ? null : detay.actualMinutes / 60,
          SureKaynagi: "temsili",
          FiiliBaslangic: sahaSaati(detay.actualStart),
          FiiliBitis: sahaSaati(detay.actualEnd),
        }
      : null,
    ArizaOzeti: ariza
      ? {
          Konu: ariza.Konu,
          ArizaTipi: ariza.ArizaTipi,
          Neden: ariza.Neden,
          OnarimSaati: ariza.OnarimSaati,
          TakvimSaati: ariza.TakvimSaati,
          Maliyet: ariza.Maliyet,
          Kaynaklar: ariza.kaynaklar.map((kayit) => ({ BelgeNo: kayit.docNo, Tarih: kayit.date, Tutar: kayit.amount })),
        }
      : null,
    Duruslar: veri.durusKayitlari.filter((kayit) => kayit.workOrderId === item.id).map((kayit) => ({ DurusID: kayit.id, BelgeNo: kayit.docNo, Planli: kayit.planned })),
  };
};

const malzemeCikisi = (id) => {
  const item = demoVeriSeti().malzemeHareketleri.find((kayit) => kayit.id === id);
  if (!item) return null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    MalzemeKodu: item.materialCode,
    MalzemeAdi: item.materialName,
    Tarih: item.date,
    DepoAdi: item.warehouseName,
    Miktar: item.quantity,
    Birim: item.unit,
    BirimMaliyet: item.unitCost,
    Tutar: item.totalCost,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonID: sayisalId(item.locationId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    IsEmriID: item.workOrderId,
    IsEmriNo: item.workOrderDocNo,
    TekillestirmeAnahtari: item.dedupKey,
  };
};

const bakimPlani = (id) => {
  const item = BAKIM_PLANLARI.find((kayit) => kayit.id === id);
  if (!item) return null;
  const isEmri = demoVeriSeti().isEmirleri.find((kayit) => kayit.id === item.linkedWorkOrderId);
  return {
    KayitID: item.id,
    BakimTipi: item.maintenanceType,
    GecikmeGun: item.overdueDays,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    PlanlananTarih: item.plannedDate,
    EsikAciklamasi: item.thresholdLabel,
    IsEmri: isEmri
      ? {
          IsEmriID: isEmri.id,
          BelgeNo: isEmri.docNo,
          Durum: isEmri.status,
          ArizaKategorisi: isEmri.faultCategory,
          EkipmanID: sayisalId(isEmri.equipmentId),
          LokasyonID: sayisalId(isEmri.locationId),
        }
      : null,
  };
};

const sayacKaydi = (id) => {
  const item = demoVeriSeti().sayacKayitlari.find((kayit) => kayit.id === id);
  if (!item) return null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    Tarih: item.date,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    Onceki: item.prevValue,
    Yeni: item.newValue,
    Calisma: item.delta,
    SayacTipi: SAYAC_TIPLERI[item.meterType],
    Operator: item.operatorName,
  };
};

const personelKarti = (id) => {
  const item = PERSONELLER.find((kayit) => sayisalId(kayit.id) === id);
  if (!item) return null;
  return {
    PersonelID: id,
    Sicil: item.code,
    AdSoyad: item.fullName,
    Gorev: item.role,
    Ekip: item.team,
    LokasyonAdi: lokasyonAdi(item.locationId),
    Aktif: true,
    DevamDurumu: item.attendanceStatus,
    Telefon: item.phone,
  };
};

const malzemeKarti = (id) => {
  const item = MALZEMELER.find((kayit) => sayisalId(kayit.id) === id);
  if (!item) return null;
  return {
    MalzemeID: id,
    MalzemeKodu: item.code,
    MalzemeAdi: item.name,
    Kategori: item.category,
    DepoAdi: depolar.get(item.warehouseId)?.name ?? null,
    MevcutStok: item.currentStock,
    KritikSeviye: item.criticalLevel,
    Birim: item.unit,
    BirimMaliyet: item.unitCost,
    SonHareketTarihi: item.lastMovementDate,
  };
};

const lastikIslemi = (id) => {
  const item = demoVeriSeti().lastikHareketleri.find((kayit) => kayit.id === id);
  if (!item) return null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    Tarih: item.date,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    IslemTuru: item.operationType,
    LastikKodu: item.tireCode,
    LastikEbati: item.tireSize,
    Adet: item.quantity,
    BirimGider: item.unitCost,
    ServisGideri: item.serviceCost,
    Tutar: item.totalAmount,
    TekillestirmeAnahtari: item.dedupKey,
    Temsili: true,
  };
};

const digerGider = (id) => {
  const item = demoVeriSeti().digerGiderler.find((kayit) => kayit.id === id);
  if (!item) return null;
  return {
    KayitID: item.id,
    BelgeNo: item.docNo,
    Tarih: item.date,
    MaliyetTarihi: item.date,
    GiderTuruID: item.expenseTypeId,
    GiderTuruAdi: giderTurleri.get(item.expenseTypeId)?.label ?? item.expenseTypeId,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonID: sayisalId(item.locationId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    Tutar: item.amount,
    BelgeTipi: item.documentType,
    KapsamBaslangic: item.coverageStart,
    KapsamBitis: item.coverageEnd,
    Aciklama: item.description,
    Temsili: true,
  };
};

const durusKaydi = (kapsam, id) => {
  const item = demoVeriSeti().durusKayitlari.find((kayit) => kayit.id === id);
  if (!item) return null;
  const donemIci = durusSatirlari({ ...kapsam, lokasyonIds: [] }).find((kayit) => kayit.DurusID === id);
  return {
    DurusID: item.id,
    BelgeNo: item.docNo,
    ...ekipmanAlanlari(item.equipmentId),
    LokasyonAdi: lokasyonAdi(item.locationId),
    Neden: item.reason?.trim() || null,
    Baslangic: sahaSaati(item.start),
    Bitis: sahaSaati(item.end),
    SureDakika: item.durationMinutes,
    DonemIciSaat: donemIci?.Saat ?? null,
    SaatlikMaliyet: item.hourlyCost,
    KayitliMaliyet: item.recordedCost,
    DonemIciKayitli: donemIci?.KayitliMaliyet ?? null,
    TahminiMaliyet: donemIci?.TahminiMaliyet ?? null,
    Planli: item.planned,
    Aciklama: item.description,
    IsEmriID: item.workOrderId,
    IsEmriNo: item.workOrderId ? isEmriNo(item.workOrderId) : null,
    HesapAni: sahaSaati(HESAP_ANI),
  };
};

const KAYIT_KARTLARI = {
  ekipman: (kapsam, id) => ekipmanKarti(id),
  yakit: (kapsam, id) => yakitFisi(id),
  isEmri: (kapsam, id) => isEmriKarti(id),
  malzemeCikisi: (kapsam, id) => malzemeCikisi(id),
  bakimPlani: (kapsam, id) => bakimPlani(id),
  sayac: (kapsam, id) => sayacKaydi(id),
  personel: (kapsam, id) => personelKarti(id),
  malzeme: (kapsam, id) => malzemeKarti(id),
  lastik: (kapsam, id) => lastikIslemi(id),
  digerGider: (kapsam, id) => digerGider(id),
  durus: durusKaydi,
};

const DETAY_TURLERI = {
  maliyetKategorileri,
  ekipmanMaliyetKirilimi,
  tumEkipmanMaliyetleri,
  maliyetHareketleri,
  digerGiderTurleri,
  yakitHareketleri,
  isEmirleri: (kapsam) => isEmirleri(kapsam, false),
  acikIsEmirleri: (kapsam) => isEmirleri(kapsam, true),
  malzemeHareketleri,
  sayacHareketleri,
  personelListesi,
  ekipmanListesi,
  calismayanEkipmanlar: ekipmanListesi,
  sayaciGuncellenmeyenler: ekipmanListesi,
  bakimiGecikenler,
  tekrarlayanArizalar,
  yuksekYakitTuketenler,
  kritikStoklar,
  kullanimAnalizi,
  kullanimDisi: kullanimAnalizi,
  ekipmanKullanimi: kullanimAnalizi,
  atilEkipmanlar: kullanimAnalizi,
  calismaPlani,
  grupCalismaSureleri,
  arizaKayitlari: arizaDurusDetayi,
  arizaMaliyetleri: arizaDurusDetayi,
  arizaEkipmanlari: arizaDurusDetayi,
  durusKayitlari: arizaDurusDetayi,
  durusEkipmanlari: arizaDurusDetayi,
  digerGiderHareketi: (kapsam, istek) => ({ Kayit: digerGider(istek.KaynakID) }),
  kayit: (kapsam, istek) => ({ Kayit: KAYIT_KARTLARI[istek.KaynakTuru]?.(kapsam, istek.KaynakID) ?? null }),
};

/** Detay isteginin yaniti. Bilinmeyen tur icin hata firlatir (servis katmaninda reddedilmis istek olur). */
export const detayYanitiUret = (istek) => {
  const uret = DETAY_TURLERI[istek.Tur];
  if (!uret) throw new Error(`Bilinmeyen detay türü: ${istek.Tur}`);
  return uret(kapsamOlustur(istek), istek);
};
