import axios from "axios";
import { setApiBaseURL } from "../../api/http";

// PBT Firma Servisi: giriş ekranında yazılan firma adını, o firmanın PBT backend adresine (baseURL) çevirir.
// Buradaki istekler düz axios ile atılır: AxiosInstance token / User-Id başlıklarını ekler ve 401'de /auth'a yönlendirir;
// firma servisine ve henüz kaydedilmemiş bir firma sunucusuna bunlar gitmemeli.
const firmaServisiURL = String(import.meta.env.VITE_FIRMA_SERVISI_URL || "").replace(/\/+$/, "");
const CIHAZ_KIMLIGI_ANAHTARI = "firmaServisiCihazKimligi";

/** Sorgunun neden yapıldığı; firma servisi panelindeki istatistikler bunu ayırır. */
export const SORGU_AMACI = {
  ILK_GIRIS: "ilkGiris", // Kullanıcı firma adını yazdı.
  YENILEME: "yenileme", // Giriş ekranı açılırken kayıtlı adres kontrol edildi.
};

// Rastgele UUID (v4). crypto.randomUUID yalnız HTTPS'te var; getRandomValues http'de de çalışır.
const yeniCihazKimligi = () => {
  const baytlar = window.crypto.getRandomValues(new Uint8Array(16));
  baytlar[6] = (baytlar[6] & 0x0f) | 0x40;
  baytlar[8] = (baytlar[8] & 0x3f) | 0x80;
  const onaltilik = Array.from(baytlar, (bayt) => bayt.toString(16).padStart(2, "0")).join("");
  return `${onaltilik.slice(0, 8)}-${onaltilik.slice(8, 12)}-${onaltilik.slice(12, 16)}-${onaltilik.slice(16, 20)}-${onaltilik.slice(20)}`;
};

/**
 * Bu tarayıcının anonim kimliği: ilk sorguda üretilir, localStorage'da kalır ("Firmayı Değiştir" silmez).
 * Kişisel bilgi içermez; panel "kaç farklı cihaz" sayısını bundan hesaplar.
 */
const cihazKimligi = () => {
  let kimlik = localStorage.getItem(CIHAZ_KIMLIGI_ANAHTARI);
  if (!kimlik) {
    kimlik = yeniCihazKimligi();
    localStorage.setItem(CIHAZ_KIMLIGI_ANAHTARI, kimlik);
  }
  return kimlik;
};

/**
 * Firma adına kayıtlı bağlantıyı döner: { firmaKodu, baseUrl }. Firma yoksa ya da pasifse null döner.
 * Servise ulaşılamazsa hata fırlatır. amac: SORGU_AMACI değerlerinden biri.
 */
export const firmaBaglantisiGetir = async (firmaAdi, amac) => {
  if (!firmaServisiURL) {
    throw new Error("VITE_FIRMA_SERVISI_URL tanımlı değil.");
  }

  try {
    // Amaç ve cihaz özel başlık yerine sorgu parametresiyle gider: CORS ön isteği (preflight) oluşmaz.
    const response = await axios.get(`${firmaServisiURL}/api/baglanti/${encodeURIComponent(firmaAdi)}`, {
      params: { amac, cihaz: cihazKimligi() },
    });
    return response.data?.baseUrl ? { firmaKodu: response.data.firmaKodu, baseUrl: response.data.baseUrl } : null;
  } catch (error) {
    if (error.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

/**
 * Firmanın PBT sunucusunu VeritabaniBaglantiKontrol ile doğrular. Çalışıyorsa { isEntraID } döner, veritabanı bağlantısı
 * yoksa null döner; sunucuya ulaşılamazsa hata fırlatır.
 */
export const firmaSunucusunuDogrula = async (baseURL) => {
  const response = await axios.get(`${baseURL}/api/VeritabaniBaglantiKontrol`);
  return response.data?.baglantiDurumu === true ? { isEntraID: response.data.isEntraID } : null;
};

/** Doğrulanmış bağlantıyı kaydeder ve API isteklerini o adrese yönlendirir. */
export const firmaBaglantisiniKaydet = ({ firmaKodu, baseUrl, isEntraID }) => {
  localStorage.setItem("baseURL", baseUrl);
  localStorage.setItem("isEntraID", JSON.stringify(isEntraID));
  localStorage.setItem("firmaKodu", firmaKodu);
  setApiBaseURL(baseUrl);
};

/** "Firmayı Değiştir": kayıtlı bağlantıyı siler; kullanıcı yeniden firma adı ekranını görür. */
export const firmaBaglantisiniTemizle = () => {
  localStorage.removeItem("baseURL");
  localStorage.removeItem("isEntraID");
  localStorage.removeItem("firmaKodu");
};

/**
 * Kayıtlı firmanın adresi panelde değiştiyse ve yeni sunucu çalışıyorsa yeni adresi kaydedip döner; aksi halde null.
 * Firma servise ulaşılamazsa, firma silinmiş/pasifse ya da yeni sunucu doğrulanamazsa kullanıcı kayıtlı adresle devam eder.
 * Firma adıyla değil eski bağlantı anahtarıyla kaydolmuş kullanıcıların firmaKodu yoktur; onlar için bir şey yapılmaz.
 */
export const kayitliFirmaAdresiniYenile = async () => {
  const firmaKodu = localStorage.getItem("firmaKodu");
  const kayitliBaseURL = localStorage.getItem("baseURL");
  if (!firmaKodu || !kayitliBaseURL) {
    return null;
  }

  try {
    const baglanti = await firmaBaglantisiGetir(firmaKodu, SORGU_AMACI.YENILEME);
    if (!baglanti || baglanti.baseUrl === kayitliBaseURL) {
      return null;
    }

    const sunucu = await firmaSunucusunuDogrula(baglanti.baseUrl);
    if (!sunucu) {
      console.error("Firmanın yeni adresi veritabanına bağlanamıyor, kayıtlı adresle devam ediliyor:", baglanti.baseUrl);
      return null;
    }

    firmaBaglantisiniKaydet({ ...baglanti, isEntraID: sunucu.isEntraID });
    return baglanti.baseUrl;
  } catch (error) {
    console.error("Kayıtlı firma adresi yenilenemedi, kayıtlı adresle devam ediliyor:", error);
    return null;
  }
};
