import axios from "axios";
import { setApiBaseURL } from "../../api/http";

// PBT Firma Servisi: giriş ekranında yazılan firma adını, o firmanın PBT backend adresine (baseURL) çevirir.
// Buradaki istekler düz axios ile atılır: AxiosInstance token / User-Id başlıklarını ekler ve 401'de /auth'a yönlendirir;
// firma servisine ve henüz kaydedilmemiş bir firma sunucusuna bunlar gitmemeli.
const firmaServisiURL = String(import.meta.env.VITE_FIRMA_SERVISI_URL || "").replace(/\/+$/, "");

/**
 * Firma adına kayıtlı bağlantıyı döner: { firmaKodu, baseUrl }. Firma yoksa ya da pasifse null döner.
 * Servise ulaşılamazsa hata fırlatır.
 */
export const firmaBaglantisiGetir = async (firmaAdi) => {
  if (!firmaServisiURL) {
    throw new Error("VITE_FIRMA_SERVISI_URL tanımlı değil.");
  }

  try {
    const response = await axios.get(`${firmaServisiURL}/api/baglanti/${encodeURIComponent(firmaAdi)}`);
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
