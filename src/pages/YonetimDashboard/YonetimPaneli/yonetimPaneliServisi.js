import dayjs from "dayjs";
import {
  ARIZA_ANALIZI,
  AYLIK_MALIYETLER,
  DURUS_ANALIZI,
  EN_MALIYETLI_EKIPMANLAR,
  ENVANTER_OZETI,
  FILO_VERIMLILIGI,
  GRUP_KULLANIM_PERFORMANSI,
  GRUP_MALIYETLERI,
  KONTROL_OZETI,
  KPI,
  LOKASYON_PERFORMANSI,
  LOKASYONLAR,
  MALIYET_YILLARI,
  ROLLER,
  SON_GUNCELLEME,
} from "./yonetimPaneliMock";
import { detayYanitiUret } from "./yonetimPaneliDetayMock";

/*
 * Yonetim paneli veri servisi. Backend API'si henuz hazir degil; fonksiyonlar simdilik yonetimPaneliMock.js'deki
 * dummy veriyi API yaniti gibi dondurur ve filtreleri dikkate almaz. API hazir olunca yalnizca bu dosyadaki
 * govdeler AxiosInstance cagrisina cevrilir (istek alanlari asagida), ekran bilesenleri degismez.
 */

/** Gercek istek gecikmesini taklit eder; yukleniyor durumunun gorunmesi icin. */
const gecikmeyleDon = (veri) => new Promise((resolve) => setTimeout(() => resolve(veri), 300));

/** Filtre secenekleri: kullanicinin rolleri ve lokasyonlar. */
export const filtreSecenekleriGetir = () => gecikmeyleDon({ Roller: ROLLER, Lokasyonlar: LOKASYONLAR });

/**
 * Panelin tum bolumlerini getirir. Karsilastirma donemi ekranda secilen doneme gore belirlenip istekle gonderilir.
 * Istek: { RolKodu, LokasyonIds: number[], BaslangicTarihi, BitisTarihi, KarsilastirmaBaslangic, KarsilastirmaBitis } (tarihler "YYYY-MM-DD")
 */
export const yonetimPaneliGetir = ({ BitisTarihi }) => {
  const yil = dayjs(BitisTarihi).year();
  const maliyetYili = AYLIK_MALIYETLER[yil] ? yil : MALIYET_YILLARI[0];

  return gecikmeyleDon({
    SonGuncelleme: SON_GUNCELLEME,
    Kpi: KPI,
    AylikMaliyetler: { Yil: maliyetYili, Yillar: MALIYET_YILLARI, ...AYLIK_MALIYETLER[maliyetYili] },
    KontrolOzeti: KONTROL_OZETI,
    LokasyonPerformansi: LOKASYON_PERFORMANSI,
    FiloVerimliligi: FILO_VERIMLILIGI,
    EnvanterOzeti: ENVANTER_OZETI,
    ArizaAnalizi: ARIZA_ANALIZI,
    DurusAnalizi: DURUS_ANALIZI,
    EnMaliyetliEkipmanlar: EN_MALIYETLI_EKIPMANLAR,
    GrupMaliyetleri: GRUP_MALIYETLERI,
    GrupKullanimPerformansi: GRUP_KULLANIM_PERFORMANSI,
  });
};

/**
 * Donemsel Maliyet Analizi'nde yil degistirilince yalnizca o yilin aylik kirilimini getirir.
 * Istek: { LokasyonIds: number[], Yil: number }
 */
export const aylikMaliyetleriGetir = ({ Yil }) => gecikmeyleDon({ Yil, Yillar: MALIYET_YILLARI, ...(AYLIK_MALIYETLER[Yil] || { YilToplami: 0, Aylar: [] }) });

/**
 * Detay (drilldown) penceresinin bir seviyesini getirir. Her detay turu satirlarini ve toplamlarini hazir doner.
 * Istek: { Tur, LokasyonIds, BaslangicTarihi, BitisTarihi, KarsilastirmaBaslangic, KarsilastirmaBitis, ...seviye kapsami }
 * Seviye kapsami ture gore: LokasyonID, EkipmanID, GrupID, Kategori, GiderTuruID, DonemOverride { Baslangic, Bitis },
 * Kapsam (ariza/durus), Filtreler (kullanim analizi), KaynakTuru + KaynakID (kayit karti) vb.
 * Mock simdilik ust filtreyi (lokasyon/donem) dikkate almaz; panel verisiyle ayni demo donemini kullanir.
 */
export const detayGetir = (istek) =>
  new Promise((resolve, reject) => {
    try {
      const yanit = detayYanitiUret(istek);
      setTimeout(() => resolve(yanit), 250);
    } catch (hata) {
      reject(hata);
    }
  });
