// Fotoğrafı içe aktarın
import React, { useEffect, useState } from "react";
import { Button, Divider, Form, Input, Space, Spin, Typography, theme } from "antd";
import { UserAddOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import backgroundImage from "../../assets/images/login.jpg";
import backgroundBaseURL from "../../assets/images/backgroundBaseURL.webp";
import LoginForm from "./components/LoginForm";
import logo from "../../assets/images/logo.svg";
import pbtLogo from "../../assets/images/logo.png";
import omegaLogo from "../../assets/images/omega-logo-turuncu.png";
import RegistrationForm from "./components/RegistrationForm";
import LanguageSelectbox from "../components/Language/LanguageSelectbox";
import AxiosInstance, { setApiBaseURL } from "../../api/http";
import { SORGU_AMACI, firmaBaglantisiGetir, firmaBaglantisiniKaydet, firmaSunucusunuDogrula, kayitliFirmaAdresiniYenile } from "./firmaServisi";
import "./Auth.css";

const { Text, Link } = Typography;

const hostname = window.location.hostname;
const isOmega = hostname === "omegaerp.net" || hostname === "www.omegaerp.net";
const brandName = isOmega ? "Omega" : "PBT PRO";
const brandSubtitleKey = isOmega ? "agirEkipmanSahaYonetimi" : "kurumsalVarlikBakimYonetimi";
// Ürün logosu ATS'deki gibi sabit; müşteri logosu backend'den (ResimGetirById?id=1) kartın altında gösterilir.
const productLogo = isOmega ? omegaLogo : pbtLogo;

export default function Auth() {
  const { t, i18n } = useTranslation();
  const { token: themeToken } = theme.useToken();
  const [target, setTarget] = React.useState("login"); // login veya register
  const [target1, setTarget1] = React.useState("login"); // login veya register
  const [baseURL, setBaseURL] = useState("");
  const [firmaAdi, setFirmaAdi] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false); // Yükleme durumunu takip eden durum değişkeni
  const [loadingImage, setLoadingImage] = useState(false); // Yükleme durumu için yeni bir state
  const [logoUrl, setLogoUrl] = useState(null); // logo URL'i için state
  const [backgroundImageUrl, setBackgroundImageUrl] = useState(null); // Arka plan resmi URL'i için state

  // Sayfa yüklendiğinde localStorage kontrolü yapılıyor
  useEffect(() => {
    const storedBaseURL = localStorage.getItem("baseURL");
    if (storedBaseURL) {
      setBaseURL(storedBaseURL);
      setApiBaseURL(storedBaseURL);
      setTarget("login"); // Eğer baseURL kayıtlıysa, direkt login ekranı
    } else {
      setTarget("initial"); // Eğer kayıtlı değilse, baseURL kaydetme ekranı
    }
  }, []);

  // Kayıtlı firmanın adresi panelde değiştiyse giriş ekranı açılırken yeni adrese geçilir (PBT Firma Servisi).
  useEffect(() => {
    let gecersiz = false;
    kayitliFirmaAdresiniYenile().then((yeniBaseURL) => {
      if (yeniBaseURL && !gecersiz) {
        setBaseURL(yeniBaseURL);
      }
    });
    return () => {
      gecersiz = true;
    };
  }, []);

  // Firmanın sunucusu eskisi gibi doğrulanır; bağlantı varsa kaydedilip giriş formuna geçilir.
  const firmaSunucusunaBaglan = async (baglanti) => {
    try {
      const sunucu = await firmaSunucusunuDogrula(baglanti.baseUrl);
      if (!sunucu) {
        console.error("Firma sunucusu veritabanına bağlanamıyor:", baglanti.baseUrl);
        setErrorMessage(t("firmaSunucusunaBaglanilamadi"));
        return;
      }

      firmaBaglantisiniKaydet({ ...baglanti, isEntraID: sunucu.isEntraID });
      setBaseURL(baglanti.baseUrl);
      setTarget("login");
      setTarget1("login");
    } catch (error) {
      console.error("Firma sunucusuna ulaşılamadı:", error);
      setErrorMessage(t("firmaSunucusunaBaglanilamadi"));
    }
  };

  // Kullanıcı bağlantı anahtarı yerine firma adını yazar; adres PBT Firma Servisi'nden alınır.
  const firmayiKaydet = async () => {
    const girilenFirmaAdi = firmaAdi.trim();
    if (!girilenFirmaAdi) {
      setErrorMessage(t("lutfenFirmaAdiniGirin"));
      return;
    }

    setLoading(true);
    setErrorMessage("");
    try {
      const baglanti = await firmaBaglantisiGetir(girilenFirmaAdi, SORGU_AMACI.ILK_GIRIS);
      if (baglanti) {
        await firmaSunucusunaBaglan(baglanti);
      } else {
        setErrorMessage(t("firmaBulunamadi"));
      }
    } catch (error) {
      console.error("Firma servisine ulaşılamadı:", error);
      setErrorMessage(t("firmaBilgisiAlinamadi"));
    } finally {
      setLoading(false);
    }
  };

  // Giriş arka planı backend'den (ResimGetirById?id=2); yoksa ATS'deki gibi varsayılan görsel beyaz perdeyle.
  const loginBackgroundImage = backgroundImageUrl ? `url(${backgroundImageUrl})` : `linear-gradient(rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.5)), url(${backgroundBaseURL})`;

  const formStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    position: "fixed",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "100%",
    height: "100%",
    zIndex: 1000,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
  };

  const formBackground = {
    backgroundImage: `url(${backgroundBaseURL})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    width: "100vw",
    height: "100vh",
  };

  // Resimleri yüklemek için useEffect
  useEffect(() => {
    if (!baseURL || target !== "login") {
      return;
    }

    let isMounted = true;
    setLoadingImage(true);

    const fetchImages = async () => {
      try {
        const responseLogo = await AxiosInstance.get(`ResimGetirById?id=1`, {
          responseType: "blob",
        });

        if (isMounted) {
          setLogoUrl((prev) => {
            if (prev) {
              URL.revokeObjectURL(prev);
            }
            return URL.createObjectURL(responseLogo);
          });
        }
      } catch (error) {
        console.error("Error fetching logo image:", error);
      }

      try {
        const responseBackground = await AxiosInstance.get(`ResimGetirById?id=2`, {
          responseType: "blob",
        });

        if (isMounted) {
          setBackgroundImageUrl((prev) => {
            if (prev) {
              URL.revokeObjectURL(prev);
            }
            return URL.createObjectURL(responseBackground);
          });
        }
      } catch (error) {
        console.error("Error fetching background image:", error);
      } finally {
        if (isMounted) {
          setLoadingImage(false);
        }
      }
    };

    fetchImages();

    return () => {
      isMounted = false;
    };
  }, [baseURL, target]);

  useEffect(() => {
    return () => {
      if (logoUrl) {
        URL.revokeObjectURL(logoUrl);
      }
      if (backgroundImageUrl) {
        URL.revokeObjectURL(backgroundImageUrl);
      }
    };
  }, [logoUrl, backgroundImageUrl]);

  const toggleTarget = () => {
    setTarget1(target1 === "login" ? "register" : "login");
  };

  // Formun gösterilmesini yönetir
  const renderForm = () => {
    if (target === "initial") {
      return (
        <div style={formBackground}>
          <div style={formStyle}>
            <div
              style={{
                backgroundColor: "white",
                padding: "70px 50px",
                borderRadius: "16px",
                boxShadow: "rgba(0, 0, 0, 0.2) 0px 0px 25px 3px",
              }}
            >
              <div
                style={{
                  width: "300px",
                  marginBottom: "15px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Text style={{ textAlign: "center" }}>{t("firmaAdiAciklama")}</Text>
              </div>

              <Form style={{ width: "300px" }} onFinish={firmayiKaydet}>
                <Input placeholder={t("firmaAdiniGirin")} value={firmaAdi} onChange={(e) => setFirmaAdi(e.target.value)} name="firmaAdi" autoComplete="organization" autoFocus />
                {errorMessage && (
                  <p
                    style={{
                      color: "red",
                      marginBottom: "-10px",
                      marginTop: "5px",
                    }}
                  >
                    {errorMessage}
                  </p>
                )}
                <Button type="primary" htmlType="submit" style={{ marginTop: 20, width: "100%" }} disabled={loading}>
                  {loading ? <Spin /> : t("kaydet")}
                </Button>
              </Form>
            </div>
          </div>
        </div>
      );
    } else if (target === "login") {
      return (
        <div className="auth-page">
          <div className="auth-background" style={{ backgroundImage: loadingImage ? "none" : loginBackgroundImage }}>
            {loadingImage && <Spin size="large" />}
          </div>

          <div
            className="auth-card"
            style={{
              "--auth-primary": themeToken.colorPrimary,
              "--auth-primary-hover": themeToken.colorPrimaryHover,
            }}
          >
            <div className="auth-card-header">
              <img src={productLogo} alt={brandName} className="auth-product-logo" />
              <LanguageSelectbox />
            </div>

            {/* lang: CSS uppercase dönüşümünün Türkçe/Azerbaycan "i -> İ" kuralını uygulaması için gerekli. */}
            <span className="auth-brand-subtitle" lang={i18n.language}>
              {t(brandSubtitleKey)}
            </span>

            {/* key: firma adresi yenilenirse form yeni sunucuya göre (Microsoft girişi vb.) baştan kurulur. */}
            {target1 === "login" ? <LoginForm key={baseURL} /> : <RegistrationForm />}

            {logoUrl && (
              <div className="auth-client-logo">
                <img src={logoUrl} alt={t("firmaLogosu")} />
              </div>
            )}

            <Divider className="auth-divider" />

            <div className="auth-card-footer">
              <span>
                © {new Date().getFullYear()} {brandName}
              </span>
              <span>
                <span className="auth-footer-brand">Orjin</span> {t("yazilimTeknolojisidir")}
              </span>
            </div>
          </div>
        </div>
      );
    }
  };

  return <div>{renderForm()}</div>;
}
