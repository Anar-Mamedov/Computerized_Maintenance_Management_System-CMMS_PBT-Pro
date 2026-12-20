/**
 * Arama ve ad karşılaştırması için küçük harf. "ı" ile "i" bir sayılır: Türkçe kuralda "REFINERY" "refınery" olur ve
 * "refinery" araması İngilizce lokasyon adlarını bulamaz.
 */
export const kucukHarf = (metin) => metin.toLocaleLowerCase("tr").replaceAll("ı", "i");
export const icerir = (metin, aranan) => kucukHarf(metin).includes(kucukHarf(aranan.trim()));

/** Üst lokasyon kimliğine göre alt lokasyonlar; en üsttekiler `null` anahtarındadır. */
export function altLokasyonHaritasi(lokasyonlar) {
  const harita = new Map();
  lokasyonlar.forEach((lokasyon) => {
    const altlar = harita.get(lokasyon.ustId);
    if (altlar) altlar.push(lokasyon);
    else harita.set(lokasyon.ustId, [lokasyon]);
  });
  return harita;
}

/** Lokasyonun kendisi ve tüm alt lokasyonlarının kimlikleri. */
export function altAgacKimlikleri(lokasyonlar, lokasyonId) {
  const harita = altLokasyonHaritasi(lokasyonlar);
  const kimlikler = new Set([lokasyonId]);
  // Set'e gezinirken eklenen kimlikler de gezilir; böylece ağaç en alta kadar iner.
  kimlikler.forEach((id) => (harita.get(id) ?? []).forEach((alt) => kimlikler.add(alt.id)));
  return kimlikler;
}

/** Her lokasyonun, alt lokasyonları dahil kayıt adetleri: Map(lokasyonId -> { ekipman, personel, depo, tank, proje }). */
export function kayitAdetleri(lokasyonlar, kayitlar) {
  return new Map(
    lokasyonlar.map((lokasyon) => {
      const kimlikler = altAgacKimlikleri(lokasyonlar, lokasyon.id);
      const adet = (liste) => liste.filter((kayit) => kimlikler.has(kayit.lokasyonId)).length;
      return [
        lokasyon.id,
        {
          ekipman: adet(kayitlar.ekipmanlar),
          personel: adet(kayitlar.personeller),
          depo: adet(kayitlar.depolar),
          tank: adet(kayitlar.tanklar),
          proje: kayitlar.projeler.filter((proje) => proje.lokasyonIdleri.some((id) => kimlikler.has(id))).length,
        },
      ];
    })
  );
}

/** Depolarda birden çok kez geçebilen malzemelerin tekil sayısı. */
function tekilMalzemeSayisi(depolar) {
  const malzemeler = new Set();
  depolar.forEach(({ malzemeler: [ilk, son] }) => {
    for (let malzeme = ilk; malzeme <= son; malzeme++) malzemeler.add(malzeme);
  });
  return malzemeler.size;
}

const topla = (liste, alan) => liste.reduce((toplam, kayit) => toplam + kayit[alan], 0);

/** Detay penceresinin verisi: lokasyon ve alt lokasyonlarına bağlı kayıtlar. */
export function lokasyonDetayi(lokasyonlar, kayitlar, lokasyonId) {
  const kimlikler = altAgacKimlikleri(lokasyonlar, lokasyonId);
  const bagli = (liste) => liste.filter((kayit) => kimlikler.has(kayit.lokasyonId));
  const ekipmanKodlari = new Map(kayitlar.ekipmanlar.map((ekipman) => [ekipman.id, ekipman.kod]));
  const personeller = bagli(kayitlar.personeller).map((personel) => ({ ...personel, ekipmanKodlari: personel.ekipmanIdleri.map((id) => ekipmanKodlari.get(id)) }));
  const depolar = bagli(kayitlar.depolar).map((depo) => ({ ...depo, malzemeCesidi: depo.malzemeler[1] - depo.malzemeler[0] + 1 }));

  return {
    ekipmanlar: bagli(kayitlar.ekipmanlar),
    personeller,
    personelGruplari: kayitlar.personelGruplari
      .map((grup) => ({ ...grup, adet: personeller.filter((personel) => personel.grupId === grup.id).length }))
      .filter((grup) => grup.adet > 0),
    depolar,
    depoOzeti: { malzemeCesidi: tekilMalzemeSayisi(depolar), stokDegeri: topla(depolar, "stokDegeri"), kritik: topla(depolar, "kritik") },
    tanklar: bagli(kayitlar.tanklar),
    projeler: kayitlar.projeler.filter((proje) => proje.lokasyonIdleri.some((id) => kimlikler.has(id))),
    belgeler: bagli(kayitlar.belgeler),
  };
}

/** Lokasyonun kendisine (alt lokasyonları hariç) bağlı kayıt var mı; varsa silinemez. */
export function bagliKayitVar(kayitlar, lokasyonId) {
  const { ekipmanlar, personeller, depolar, tanklar, belgeler, projeler } = kayitlar;
  return (
    [ekipmanlar, personeller, depolar, tanklar, belgeler].some((liste) => liste.some((kayit) => kayit.lokasyonId === lokasyonId)) ||
    projeler.some((proje) => proje.lokasyonIdleri.includes(lokasyonId))
  );
}

/** Aramaya uyan lokasyonlar ve onlara giden üst lokasyonlar; arama yoksa `null`. */
function aramadaGorunenler(lokasyonlar, aranan) {
  if (aranan.trim() === "") return null;
  const kimlikleGetir = new Map(lokasyonlar.map((lokasyon) => [lokasyon.id, lokasyon]));
  const gorunenler = new Set();
  lokasyonlar
    .filter((lokasyon) => icerir(lokasyon.ad, aranan))
    .forEach((eslesen) => {
      for (let lokasyon = eslesen; lokasyon && !gorunenler.has(lokasyon.id); lokasyon = kimlikleGetir.get(lokasyon.ustId)) gorunenler.add(lokasyon.id);
    });
  return gorunenler;
}

/** Ağacı, tabloda göründüğü sırayla düz satır listesine çevirir. */
export function agacSatirlari(lokasyonlar, aranan, acikMi) {
  const harita = altLokasyonHaritasi(lokasyonlar);
  const gorunenler = aramadaGorunenler(lokasyonlar, aranan);
  const altlar = (ustId) => (harita.get(ustId) ?? []).filter((lokasyon) => !gorunenler || gorunenler.has(lokasyon.id));
  const satirlar = [];
  const ekle = (ustId, seviye) =>
    altlar(ustId).forEach((lokasyon) => {
      const acik = acikMi(lokasyon.id);
      satirlar.push({ lokasyon, seviye, altVar: altlar(lokasyon.id).length > 0, acik });
      if (acik) ekle(lokasyon.id, seviye + 1);
    });
  ekle(null, 0);
  return satirlar;
}

/** Tankın doluluk oranı (%), kalan kapasitesi ve durumu: normal, kritik, asildi (kapasite aşıldı) ya da tanimsiz. */
export function tankDurumu({ kapasite, mevcut, kritikMiktar }) {
  if (!kapasite) return { oran: null, kalan: null, durum: "tanimsiz" };
  const kritik = kritikMiktar !== null && mevcut <= kritikMiktar;
  const durum = mevcut > kapasite ? "asildi" : kritik ? "kritik" : "normal";
  return { oran: (mevcut / kapasite) * 100, kalan: Math.max(kapasite - mevcut, 0), durum };
}
