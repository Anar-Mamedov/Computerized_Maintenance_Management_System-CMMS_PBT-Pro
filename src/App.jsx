import { useEffect, useState, useRef, useMemo } from "react";
import { Route, Routes, Link, useLocation, Outlet, Navigate } from "react-router-dom";
import { Breadcrumb, Layout, Menu, theme, Button, Typography, Input, Modal } from "antd";
import {
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Draggable from "react-draggable";
// import Isemri from "./pages/DashboardAnalytics2/Isemri";
import IsEmri from "./pages/BakımVeArizaYonetimi/IsEmri/IsEmri";
import MakineTanim from "./pages/MakineEkipman/MakineTanim/MakineTanim";
import LokasyonTanim from "./pages/Yonetim/LokasyonTanimlari/LokasyonTanimlari";
import LokasyonlarDemo from "./pages/Yonetim/LokasyonlarDemo/LokasyonlarDemo"; // Geçici sunum ekranı (PBT-83), sunumdan sonra silinecek
import VardiyaTanim from "./pages/Yonetim/VardiyaTanimlari/VardiyaTanimlari";
import Dashboard from "./pages/Dashboard/Dashboard";
import BakimTanimlari from "./pages/BakımVeArizaYonetimi/BakimTanimlari/BakimTanimlari";
import ArizaTanimlari from "./pages/BakımVeArizaYonetimi/ArizaTanimlari/ArizaTanimlari";
import AtolyeTanimlari from "./pages/PersonelYonetimi/AtolyeTanimlari/AtolyeTanimlari";
import PersonelTanimlari from "./pages/PersonelYonetimi/PersonelTanimlari/PersonelTanimlari";
import IsTalepleri from "./pages/YardimMasasi/IsTalepleri/IsTalepleri";
import Hazirlaniyor from "./pages/Hazirlaniyor";
import Auth from "./pages/Auth/Auth";
import logo from "../src/assets/images/logoBeyaz.png";
import omegaLogo from "../src/assets/images/omega-logo.png";
import Headers from "./pages/Headers/Headers";
import { useRecoilState, useSetRecoilState } from "recoil";
import { userState } from "./state/userState";
import PlanlamaTakvimi from "./pages/BakımVeArizaYonetimi/PlanlamaTakvimi/PlanlamaTakvimi";
import OtomatikIsEmri from "./pages/BakımVeArizaYonetimi/OtomatikIsEmrileri/Index.jsx";
import PeriyodikBakimlar1 from "./pages/BakımVeArizaYonetimi/PeriyodikBakimlar1/PeryodikBakimlar";
import RaporYonetimi from "./pages/Rapor&Formlar/RaporYonetimi/RaporYonetimi.jsx";
import ProfilEkrani from "./pages/Headers/components/ProfilEkrani/ProfilEkrani.jsx";
import Analizler from "./pages/PersonelYonetimi/PersonelKPI/Analizler.jsx";
import Dashboard1 from "./pages/Dashboard1/Dashboard.jsx";
import { COLORS as DASHBOARD_COLORS } from "./pages/Dashboard1/components/theme";
import UserIdControl from "./pages/UserIdControl/UserIdControl.jsx";
import IsEmriTipleri from "./pages/Yonetim/IsEmriTipleri/IsEmriTipleri.jsx";
import KodYonetimi from "./pages/Yonetim/KodYonetimi/KodYonetimi.jsx";
import Breadcrumbs from "./Breadcrumbs"; // Import the Breadcrumbs component
import MudaheleSuresi from "./pages/Analizler/MudaheleAnalizi/MudaheleAnalizi.jsx";
import IsEmriAnalizi from "./pages/Analizler/IsEmriAnalizi/IsEmriAnalizi.jsx";
import { selectedMenuItemState, menuItemsState } from "./state/menuState";
import FloatButton from "./pages/components/FloatButton/index.jsx";
import RolTanimlari from "./pages/OnayIslemleri/RolTanimlari/RolTanimlari.jsx";
import OnayTanimlari from "./pages/OnayIslemleri/OnayTanimlari/OnayTanimlari.jsx";
import Onaylayicilar from "./pages/OnayIslemleri/Onaylayicilar/Onaylayicilar.jsx";
import EkipmanVeritabani from "./pages/MakineEkipman/EkipmanVeritabani/EkipmanVeritabani.jsx";
import SayacGuncelleme from "./pages/MakineEkipman/SayacGuncelleme/SayacGuncelleme.jsx";
import SayacHareketleri from "./pages/MakineEkipman/SayacHareketleri/SayacHareketleri.jsx";
import DurusTakibi from "./pages/MakineEkipman/DurusTakibi/DurusTakibi.jsx";
import IsTalebiKullanicilari from "./pages/YardimMasasi/IsTalebiKullanicilari/IsTalebiKullanicilari.jsx";
import KullaniciTanimlari from "./pages/Yonetim/KullaniciTanimlari/KullaniciTanimlari.jsx";
import RolTanimlari1 from "./pages/Yonetim/RolTanimlari/RolTanimlari.jsx";
import MalzemeTanimlari from "./pages/Malzeme&DepoYonetimi/MalzemeTanimlari/MalzemeTanimlari.jsx";
import MalzemeDepolari from "./pages/Malzeme&DepoYonetimi/MalzemeDepolari/MalzemeDepolari.jsx";
import MalzemeTalepleri from "./pages/SatinalmaYonetimi/MalzemeTalepleri/MalzemeTalepleri.jsx";
import SatinalmaSiparisleri from "./pages/SatinalmaYonetimi/SatinalmaSiparisleri/SatinalmaSiparisleri.jsx";
import FiyatTeklfileri from "./pages/SatinalmaYonetimi/FiyatTeklifleri/FiyatTeklifleri.jsx";
import DetarikciFirmalar from "./pages/SatinalmaYonetimi/FirmaTanimlari/FirmaTanimlari.jsx";
import SatinalmaDashboard from "./pages/SatinalmaYonetimi/Dashboard1/Dashboard.jsx";
import BakimKpi from "./pages/Analizler/BakimKpiAnalizi/BakimKpiAnalizi.jsx";
import YakitTanimlari from "./pages/YakitYonetimi/YakitTanimlari/YakitTanimlari.jsx";
import YakitGirisleri from "./pages/YakitYonetimi/YakitGirisleri/YakitGirisleri.jsx";
import YakitStoklari from "./pages/YakitYonetimi/YakitStoklari/YakitStoklari.jsx";
import YakitHareketleri from "./pages/YakitYonetimi/YakitHareketleri/YakitHareketleri.jsx";
import HizliYakitGirisi from "./pages/YakitYonetimi/HizliYakitGirisi/HizliYakitGirisi.jsx";
import YakitAnalizleri from "./pages/YakitYonetimi/YakitAnalizleri/YakitAnalizleri.jsx";
import YakitStokIslemleri from "./pages/YakitYonetimi/YakitStokIslemleri/YakitStokIslemleri.jsx";
import YoneticiDashboard from "./pages/YonetimDashboard/Dashboard.jsx";
import MakinePuantaj from "./pages/MakineEkipman/MakinePuantaj/MakinePuantaj.jsx";
import AylikMakinePuantaj from "./pages/MakineEkipman/MakinePuantaj/MakinePuantajAylik.jsx";
import YakitTuketimiAnalizi from "./pages/Analizler/YakitTuketimiAnalizi/YakitTuketimiAnalizi.jsx";
import StokSayimFisListe from "./pages/Malzeme&DepoYonetimi/StokSayim/StokSayimFisListe.jsx";
import DokumanYonetimi from "./pages/Yonetim/DokumanYonetimi/DokumanYonetimi.jsx";
import ResimYonetimi from "./pages/Yonetim/ResimYonetimi/ResimYonetimi.jsx";
import EkipmanAylikCalismaSureleri from "./pages/Yonetim/EkipmanAylikCalismaSureleri/EkipmanAylikCalismaSureleri.jsx";
import EkipmanTransferi from "./pages/MakineEkipman/EkipmanTransfer/EkipmanTransfer.jsx";
import ProjeTanimlari2 from "./pages/ProjeYonetimi/ProjeTanimlari.jsx";
import ProjeYonetimListe from "./pages/ProjeYonetimi/ProjeYonetimiListe.jsx";
import ProjeIlerleme from "./pages/ProjeYonetimi/ProjeIlerleme.jsx";
import OtomatikKodlar from "./pages/Yonetim/OtomatikKodlar/OtomatikKodlar.jsx";
import ServisOncelikleri from "./pages/Yonetim/ServisOncelikleri/ServisOncelikleri.jsx";
import PersonelIzinleri from "./pages/PersonelYonetimi/PersonelIzinYonetimi/PersonelIzinleriYonetimi.jsx";
import Amortisman from "./pages/MakineEkipman/Amortisman/Amortisman.jsx";
import FirmaSozlesmeleri from "./pages/FirmaVeSozlesmeYonetimi/FirmaSozlesmeleri/FirmaSozlesmeleri.jsx";
import FirmaTanimlari from "./pages/FirmaVeSozlesmeYonetimi/FirmaTanimlari/FirmaTanimlari.jsx";
import FirmaSozlesmeAnalizi from "./pages/FirmaVeSozlesmeYonetimi/FirmaSozlesmeAnalizi/FirmaSozlesmeAnalizi.jsx";
import IsEmriAnaliz from "./pages/Analizler/IsEmriAnaliz/IsEmriAnaliz.jsx";
import EkipmanAnaliz from "./pages/Analizler/EkipmanAnalizi/EkipmanAnaliz.jsx";
import ArizaAnaliz from "./pages/Analizler/ArizaAnalizi/ArizaAnaliz.jsx";
import PersonelCalismaPlani from "./pages/PersonelYonetimi/PersonelCalismaPlani/PersonelCalismaPlani.jsx";
import LastikIslemleri from "./pages/LastikYonetimi/LastikIslemleri/LastikIslemleri.jsx";
import LastikEnvanteri from "./pages/LastikYonetimi/LastikEnvanteri/LastikEnvanteri.jsx";
import LastikTanim from "./pages/LastikYonetimi/LastikTanim/LastikTanim.jsx";
import Axle from "./pages/LastikYonetimi/Axle/Axle.jsx";
import Haritalar from "./pages/Haritalar/Haritalar.jsx";
import AxiosInstance from "./api/http";

// Malzemeler

import GirisFisleri from "./pages/Malzeme&DepoYonetimi/GirisFisleri/GirisFisleri.jsx";
import CikisFisleri from "./pages/Malzeme&DepoYonetimi/CikisFisleri/CikisFisleri.jsx";
import TransferFisleri from "./pages/Malzeme&DepoYonetimi/TransferFisleri/TransferFisleri.jsx";

// Ayarlar
import Ayarlar from "./pages/Yonetim/Ayarlar/Ayarlar.jsx";
import HatirlaticiPanel from "./pages/Headers/components/HatirlaticiPanel.jsx";
import { t } from "i18next";
import { get } from "lodash";
// import Kurallar from "./pages/OnayIslemleri/Kurallar/Kurallar.jsx";

const { Text } = Typography;
const { TextArea } = Input;

const { Header, Content, Footer, Sider } = Layout;

import { rawItems } from "./menuItems";

// Bu modüller yalnızca yetki açıkça true ise gösterilir (false veya null/undefined ise gizlenir).
const STRICT_MODULE_PERMISSION_KEYS = ["KLL_WEB_LASTIK_MODUL", "KLL_WEB_HARITA"];

// Yetki filtresi bir gruptaki öğelerin hepsini gizleyince ayraç başta, sonda ya da başka bir ayraçla yan yana kalır; bunlar atılır.
function removeOrphanDividers(items) {
  const result = [];
  items.forEach((item) => {
    const previous = result[result.length - 1];
    if (item.type === "divider" && (!previous || previous.type === "divider")) {
      return;
    }
    result.push(item);
  });
  if (result[result.length - 1]?.type === "divider") {
    result.pop();
  }
  return result;
}

function filterItems(items, loginData, token) {
  // Token yoksa, hiçbir filtreleme yapmadan tüm öğeleri döndür
  if (!token) {
    return items;
  }

  // Token varsa, filtreleme işlemini gerçekleştir
  return items
    .filter((item) => {
      // Modül seviyesindeki yetkileri (grupları komple gizleme) kontrol et
      // menuItems.jsx içerisinde tanımlanan modulePermissionKey'e göre kontrol sağlanır.
      if (item.modulePermissionKey && loginData[item.modulePermissionKey] === false) {
        return false;
      }
      if (STRICT_MODULE_PERMISSION_KEYS.includes(item.modulePermissionKey) && loginData[item.modulePermissionKey] !== true) {
        return false;
      }
      return true;
    })
    .map((item) => {
      // "Ana Sayfa" için özel durumu kontrol et
      if (item.key === "" && item.label?.props?.children === "Ana Sayfa") {
        return item; // "Ana Sayfa" her zaman görünür
      }

      const filteredChildren = item.children
        ? removeOrphanDividers(
            filterItems(item.children, loginData, token).filter((child) => {
              const permissionKeyToUse = child.modulePermissionKey || child.key;
              return loginData[permissionKeyToUse] !== false;
            })
          )
        : [];
      return {
        ...item,
        children: filteredChildren.length > 0 ? filteredChildren : undefined,
      };
    })
    .filter((item) => {
      if (item.children) return true;
      if (item.key === "" && item.label?.props?.children === "Ana Sayfa") return true;

      const permissionKeyToUse = item.modulePermissionKey || item.key;
      return loginData[permissionKeyToUse] !== false;
    });
}

function flattenMenuItems(items) {
  const result = [];
  items.forEach((item) => {
    if (item.isClickable) {
      result.push({
        path: item.key ? `/${item.key}` : "/",
        label: item.labelText,
        key: item.key,
      });
    }
    if (item.children) {
      result.push(...flattenMenuItems(item.children));
    }
  });
  return result;
}


// const Option1Page = () => <div>Option 1 Content</div>;
// const BillPage = () => <div>Bill is a cat.</div>;
// Diğer sayfa bileşenlerinizi burada tanımlayın...

// diğer menüyü açtığımda diğer menüyü kapatıyor ve sayfa yüklendiğinde açık olan menüyü açık bırakıyor
// diğer menüyü açtığımda diğer menüyü kapatıyor ve sayfa yüklendiğinde açık olan menüyü açık bırakıyor sonu

export default function App() {
  const [user, setUser] = useRecoilState(userState);

  const loginData = useMemo(() => {
    return JSON.parse(localStorage.getItem("login")) || JSON.parse(sessionStorage.getItem("login")) || {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Domain'e göre kontrol
  const hostname = window.location.hostname;
  const isOmega = hostname === "omegaerp.net" || hostname === "www.omegaerp.net";
  const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";

  // Lisans kontrolü fonksiyonu
  const checkLicenseExpiry = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");

      // Token yoksa lisans kontrolü yapma
      if (!token) {
        return;
      }

      const response = await AxiosInstance.get("GetEndDate");

      if (response && response.length > 0) {
        const licenseEndDate = new Date(response[0].ISL_DONEM_BITIS);
        const currentDate = new Date();

        // Lisans süresi dolmuş mu kontrol et
        if (licenseEndDate < currentDate) {
          // Lisans süresi dolmuş, kullanıcı verilerini temizle
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
          localStorage.removeItem("user");
          sessionStorage.removeItem("user");
          localStorage.removeItem("login");
          sessionStorage.removeItem("login");

          // Auth sayfasına yönlendir
          window.location.href = "/auth";
        }
      }
    } catch (error) {
      console.error("Lisans kontrolü sırasında hata oluştu:", error);
    }
  };

  // localStorage'dan kullanıcı bilgilerini oku
  useEffect(() => {
    // Sayfa yüklendiğinde, kullanıcı bilgilerini localStorage'dan oku
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser)); // Recoil durumunu güncelle
    }

    // Lisans kontrolünü yap
    checkLicenseExpiry();
  }, [setUser]);
  // localStorage'dan kullanıcı bilgilerini oku son

  return (
    <>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <BaseLayout />
            </ProtectedRoute>
          }
        >
          {loginData?.KLL_WEB_DASHBOARD && <Route path="/" element={isOmega ? <YoneticiDashboard /> : <Dashboard1 />} />}
          
          {/* <Route path="/isemri" element={<Isemri />} /> */}
          {isLocalhost && <Route path="/omegaDash" element={<YoneticiDashboard />} />}
          <Route path="/yonetimDashboard" element={<YoneticiDashboard />} />
          <Route path="/isEmri1" element={<IsEmri />} />
          <Route path="/User" element={<ProfilEkrani />} />
          <Route path="/periyodikBakimlar" element={<PeriyodikBakimlar1 />} />
          <Route path="/otomatikIsEmirleri" element={<OtomatikIsEmri />} />
          <Route path="/raporYonetimi" element={<RaporYonetimi />} />
          <Route path="/analizler" element={<Analizler />} />
          <Route path="/planlamaTakvimi" element={<PlanlamaTakvimi />} />
          <Route path="/makine" element={<MakineTanim />} />
          <Route path="/ekipmanVeritabani" element={<EkipmanVeritabani />} />
          <Route path="/durusTakibi" element={<DurusTakibi />} />
          <Route path="/sayacGuncelleme" element={<SayacGuncelleme />} />
          <Route path="/sayacHareketleri" element={<SayacHareketleri />} />
          <Route path="/ekipmanTransferi" element={<EkipmanTransferi />} />
          <Route path="/personelIzinleri" element={<PersonelIzinleri />} />
          <Route path="/personelNobetleri" element={<Hazirlaniyor />} />
          <Route path="/personelCalismaPLani" element={<PersonelCalismaPlani />} />
          <Route path="/isTalebiKullanicilari" element={<IsTalebiKullanicilari />} />
          <Route path="/raporYonetimi" element={<Hazirlaniyor />} />
          <Route path="/formYonetimi" element={<Hazirlaniyor />} />
          <Route path="/kodYonetimi" element={<KodYonetimi />} />
          <Route path="/otomatikKodlar" element={<OtomatikKodlar />} />
          <Route path="/servisOncelikSeviyeleri" element={<ServisOncelikleri />} />
          <Route path="/isEmriTipleri" element={<IsEmriTipleri />} />
          <Route path="/projeTanimlari" element={<Hazirlaniyor />} />
          <Route path="/lokasyon" element={<LokasyonTanim />} />
          <Route path="/lokasyonlar" element={<LokasyonlarDemo />} />
          <Route path="/vardiyalar" element={<VardiyaTanim />} />
          <Route path="/ekipmanAylikCalismaSureleri" element={<EkipmanAylikCalismaSureleri />} />
          <Route path="/bakimTanimlari" element={<BakimTanimlari />} />
          <Route path="/arizaTanimlari" element={<ArizaTanimlari />} />
          <Route path="/atolye" element={<AtolyeTanimlari />} />
          <Route path="/personeltanimlari" element={<PersonelTanimlari />} />
          <Route path="/isTalepleri" element={<IsTalepleri />} />
          <Route path="/demo" element={<Dashboard />} />
          <Route path="/userid" element={<UserIdControl />} />
          <Route path="/mudaheleSuresi" element={<MudaheleSuresi />} />
          <Route path="/isEmriAnalizi" element={<IsEmriAnalizi />} />
          <Route path="/onayTanimlari" element={<OnayTanimlari />} />
          <Route path="/rolTanimlari" element={<RolTanimlari />} />
          <Route path="/onaylayicilar" element={<Onaylayicilar />} />
          <Route path="/kullaniciTanimlari" element={<KullaniciTanimlari />} />
          <Route path="/RolTanimlari1" element={<RolTanimlari1 />} />
          <Route path="/malzemeTanimi" element={<MalzemeTanimlari />} />
          <Route path="/malzemeDepolari" element={<MalzemeDepolari />} />
          <Route path="/malzemeGirisFisi" element={<GirisFisleri />} />
          <Route path="/malzemeCikisFisi" element={<CikisFisleri />} />
          <Route path="/malzemeTransferFisi" element={<TransferFisleri />} />
          <Route path="/stokSayimlari" element={<Hazirlaniyor />} />
          <Route path="/hizliMaliyetlendirme" element={<Hazirlaniyor />} />
          <Route path="/malzemeTransferOnayIslemleri" element={<Hazirlaniyor />} />
          <Route path="/satinalmaDashboard" element={<SatinalmaDashboard />} />
          <Route path="/bakimKpi" element={<BakimKpi />} />
          <Route path="/stokSayimlariFisListe" element={<StokSayimFisListe />} />
          <Route path="/dokumanYonetimi" element={<DokumanYonetimi />} />
          <Route path="/resimYonetimi" element={<ResimYonetimi />} />
          <Route path="/gunlukMakinePuantajGirisi" element={<MakinePuantaj />} />
          <Route path="/aylikMakinePuantajlari" element={<AylikMakinePuantaj />} />
          <Route path="/makinePuantajTakibi" element={<Hazirlaniyor />} />
          <Route path="/operasyonTakibi" element={<Hazirlaniyor />} />
          <Route path="/malzemeTalepleri" element={<MalzemeTalepleri />} />
          <Route path="/satinalmaSiparisleri" element={<SatinalmaSiparisleri />} />
          <Route path="/fiyatTeklifleri" element={<FiyatTeklfileri />} />
          <Route path="/tedarikciFirmalar" element={<DetarikciFirmalar />} />
          <Route path="/yakitTanimlari" element={<YakitTanimlari />} />
          <Route path="/yakitStoklari" element={<YakitStoklari />} />
          <Route path="/yakitGirisleri" element={<YakitGirisleri />} />
          <Route path="/yakitHareketleri" element={<YakitHareketleri />} />
          <Route path="/hizliYakitGirisi" element={<HizliYakitGirisi />} />
          <Route path="/yakitAnalizleri" element={<YakitAnalizleri />} />
          <Route path="/yakitStokIslemleri" element={<YakitStokIslemleri />} />
          <Route path="/yakitTuketimiAnalizi" element={<YakitTuketimiAnalizi />} />
          <Route path="/projeTanimlari2" element={<ProjeTanimlari2 />} />
          <Route path="/projeYonetimiListe" element={<ProjeYonetimListe />} />
          <Route path="/projeIlerleme" element={<ProjeIlerleme />} />
          <Route path="/amortisman" element={<Amortisman/>} />
          <Route path="/firmaSozlesme" element={<FirmaSozlesmeleri />} />
          <Route path="/firmaTanimlari" element={<FirmaTanimlari />} />
          <Route path="/firmaSozlesmeAnalizi" element={<FirmaSozlesmeAnalizi />} />
          <Route path="/isEmriAnaliz" element={<IsEmriAnaliz />} />
          <Route path="/ekipmanAnaliz" element={<EkipmanAnaliz />} />
          <Route path="/arizaAnaliz" element={<ArizaAnaliz />} />
          {loginData?.KLL_WEB_HARITA === true && <Route path="/haritalar" element={<Haritalar />} />}
          {loginData?.KLL_WEB_LASTIK_MODUL === true && (
            <>
              <Route path="/lastikIslemleri" element={<LastikIslemleri />} />
              <Route path="/lastikEnvanteri" element={<LastikEnvanteri />} />
              <Route path="/lastikTanimlari" element={<LastikTanim />} />
              <Route path="/aksTanimlari" element={<Axle />} />
            </>
          )}
          {/*<Route path="/kurallar" element={<Kurallar />} />*/}
        </Route>
      </Routes>
    </>
  );
}

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  // const token = sessionStorage.getItem("token");

  if (!token) {
    return <Navigate to={"/auth"} replace />;
  }

  return children;
};

const BaseLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileView, setMobileView] = useState(window.innerWidth < 768);
  const location = useLocation();
  // Domain'e göre logo seçimi ve Omega dashboard'u
  const hostname = window.location.hostname;
  const isOmega = hostname === "omegaerp.net" || hostname === "www.omegaerp.net";
  // Bu rotalarda icerik sarmalayicisi beyaz zemin ve padding vermez; Ekipman Listesi (/makine) kendi kartlarini cizer.
  // Omega dashboard'u (O-MEGA Dashboard 2.0: Omega'da "/", her ortamda /yonetimDashboard) da kendi zeminini ve boslugunu cizer.
  const layoutExcludedPaths = ["/isEmri1", "/makine", "/yonetimDashboard", "/omegaDash", "/firmaTanimlari", "/firmaSozlesme", "/firmaSozlesmeAnalizi", "/lokasyonlar"];
  const isLayoutExcluded = layoutExcludedPaths.includes(location.pathname) || (isOmega && location.pathname === "/");
  // Bu liste ekranlari kisa pencerede kendi icinde kayar (RULES.md kural 14); sarmalayici 360px'te kalirsa footer ekranin disina itilir.
  const kendiIcindeKayanListeler = ["/makine", "/ekipmanTransferi", "/sayacHareketleri", "/ekipmanVeritabani", "/yakitAnalizleri", "/yakitStokIslemleri", "/firmaTanimlari", "/firmaSozlesme"];
  const isKendiIcindeKayanListe = kendiIcindeKayanListeler.includes(location.pathname);
  const hasFixedDashboardHeader = location.pathname === "/omegaDash";
  // Dashboard ekraninda breadcrumb gosterilmez; bosalan alani icerik kaplar.
  const isDashboardRoute = location.pathname === "/";
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  const [hatirlaticiPinnable, setHatirlaticiPinnable] = useState(() => localStorage.getItem("hatirlatici_pinnable") === "true");
  const [hatirlaticiOpen, setHatirlaticiOpen] = useState(() => {
    return localStorage.getItem("hatirlatici_panel_open") === "true";
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const pinnable = localStorage.getItem("hatirlatici_pinnable") === "true";
      setHatirlaticiPinnable(pinnable);
      if (!pinnable) {
        setHatirlaticiOpen(false);
      }
    };
    window.addEventListener("storage", handleStorageChange);

    const handleCustomStorage = () => handleStorageChange();
    window.addEventListener("hatirlatici_pinnable_changed", handleCustomStorage);

    const handleToggleEvent = () => {
      const openState = localStorage.getItem("hatirlatici_panel_open") === "true";
      setHatirlaticiOpen(openState);
    };
    window.addEventListener("hatirlatici_panel_open_changed", handleToggleEvent);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("hatirlatici_pinnable_changed", handleCustomStorage);
      window.removeEventListener("hatirlatici_panel_open_changed", handleToggleEvent);
    };
  }, []);

  const handleHatirlaticiToggle = (openVal) => {
    setHatirlaticiOpen(openVal);
    localStorage.setItem("hatirlatici_panel_open", openVal.toString());
    window.dispatchEvent(new Event("hatirlatici_panel_open_changed"));
  };

  const currentLogo = isOmega ? omegaLogo : logo;

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  // Ekran boyutu değişikliklerini dinle
  window.addEventListener("resize", () => {
    setMobileView(window.innerWidth < 768);
  });

  const logoStyle = {
    marginTop: "20px", // Yukarıda 20 piksellik boşluk bırakın
    maxWidth: "100px", // Genişliği sabit tutun
    width: "80%", // Genişliği sabit tutun
    // marginBottom: "20px", // Aşağıda 20 piksellik boşluk bırakın
  };

  return (
    <>
      {isOmega && (
        <style>{`
          .ant-layout-sider-trigger {
            background: #0f1419 !important;
          }
          .ant-layout-sider-trigger svg {
            color: #e8eaed !important;
          }
          .ant-menu-dark .ant-menu-item:not(.ant-menu-item-selected):not(:hover) {
            color: #e8eaed !important;
          }
          .ant-menu-dark .ant-menu-submenu-title:not(:hover) {
            color: #e8eaed !important;
          }
        `}</style>
      )}
      <Layout style={{ minHeight: "100vh" }}>
        {(mobileView && (
          <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} breakpoint="lg" collapsedWidth="0.0000000000001">
            <div
              className="demo-logo-vertical"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "flex-end",
                marginBottom: "20px",
                columnGap: "5px",
              }}
            >
              <img src={currentLogo} alt="Logo" style={logoStyle} />
              <Text style={{ color: "white", marginTop: "11px" }}>v. 1.7.5</Text>
            </div>
            <MenuWrapper collapsed={collapsed} />
          </Sider>
        )) || (
          <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={setCollapsed}
            width={250} // Genişletilmiş durumda Sider'ın genişliği
            collapsedWidth={70} // Daraltılmış durumda Sider'ın genişliği
            breakpoint="lg" // breakpoint="lg" olduğunda collapsedWidth değerini kullanır
          >
            <div
              className="demo-logo-vertical"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                alignItems: "flex-end",
                marginBottom: "20px",
                columnGap: "5px",
              }}
            >
              <img src={currentLogo} alt="Logo" style={logoStyle} />
              <Text style={{ color: "white", marginTop: "11px" }}>v. 1.7.5</Text>
            </div>
            <MenuWrapper collapsed={collapsed} />
            <FloatButton /> {/*FloatButton ekranran görüntüsü alacak ve help deske göndericek*/}
          </Sider>
        )}

        <Layout>
          <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              display: "flex",
              alignItems: "center",
            }}
          >
            {mobileView && (
              <Button
                onClick={toggleCollapsed}
                style={{
                  padding: "0 24px",
                  width: "40px",
                  height: "40px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginLeft: "10px",
                }}
              >
                {collapsed ? <MenuUnfoldOutlined style={{ color: "#0066ff" }} /> : <MenuFoldOutlined style={{ color: "#0066ff" }} />}
              </Button>
            )}
            <Headers />
          </Header>
          {/* Dashboard rotasinda icerik alaninin tamami gri; beyaz widget kartlari zeminden ayrisir. */}
          <div style={{ display: "flex", flex: 1, overflow: "hidden", height: "calc(100vh - 112px)", background: isDashboardRoute ? DASHBOARD_COLORS.page : undefined }}>
            <Content
              style={{
                margin: mobileView ? "0 0px" : isDashboardRoute ? "0 8px" : "0 16px",
                flex: 1,
                // Dashboard rotasinda kaydirma yalnizca widget listesinin kendi icinde olur,
                // bu yuzden icerik alani kendi kaydirma cubugunu acmaz.
                overflow: hasFixedDashboardHeader || isDashboardRoute ? "hidden" : "auto",
              }}
            >
              {!isDashboardRoute && <Breadcrumbs />}
              <div
                style={{
                  // Dashboard rotasinda widget'lar zaten kendi cerceveli kartlarinda durdugu icin
                  // sayfa kenarlarinda genis bosluga gerek yok; bu yuzden daha dar bir padding kullanilir.
                  // Dashboard rotasinda alt padding yoktur; widget listesi footer'a bitisik biter.
                  padding: isLayoutExcluded ? 0 : isDashboardRoute ? (mobileView ? "12px 0px 0" : "12px 8px 0") : mobileView ? "24px 0px" : 24,
                  borderRadius: isLayoutExcluded ? 0 : "16px",
                  minHeight: isKendiIcindeKayanListe ? 0 : 360,
                  // Bu yukseklik sabit kalmali: MainDashboard kokundeki height:100% ve onun altindaki
                  // kaydirma alani yuzde zinciriyle buradan beslenir, kaldirilirsa liste kaydirilamaz olur.
                  // Dashboard'da 100px kullanilir; Header (64px) + Footer (42px) toplamindan bilerek 6px azdir,
                  // boylece widget alani footer'a tam bitisik biter. Footer yuksekligi degisirse bu deger de ayarlanmali.
                  height: isDashboardRoute ? "calc(100vh - 100px)" : "calc(100vh - 132px)",
                  background: isLayoutExcluded || isDashboardRoute ? "transparent" : colorBgContainer,
                }}
              >
                <Outlet />
              </div>
            </Content>
            {hatirlaticiPinnable && <HatirlaticiPanel open={hatirlaticiOpen} onClose={() => handleHatirlaticiToggle(false)} />}
          </div>

          <Footer style={{ textAlign: "center", padding: "10px 50px" }}>Orjin {new Date().getFullYear()} - Design & Develop by Orjin Team</Footer>
        </Layout>
      </Layout>
    </>
  );
};

// const items = filterItems(rawItems); // moved to inside MenuWrapper

// menuItems.jsx'teki getItem'ın eklediği, Ant Design Menu'nün tanımadığı alanlar; Menu'ye giderse DOM'a yazılır ve React uyarı verir
const MENU_CONFIG_FIELDS = ["isClickable", "labelText", "modulePermissionKey"];

// Ant Design Menu için gereksiz propları temizleyen fonksiyon
function cleanItemsForMenu(items) {
  return items.map((item) => {
    const cleanItem = { ...item };
    MENU_CONFIG_FIELDS.forEach((field) => delete cleanItem[field]);
    if (cleanItem.children) {
      cleanItem.children = cleanItemsForMenu(cleanItem.children);
    }
    return cleanItem;
  });
}

const normalizeMenuSearchText = (value = "") => {
  return value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
};

function filterMenuItemsBySearch(items, searchText) {
  const normalizedSearch = normalizeMenuSearchText(searchText);

  if (!normalizedSearch) {
    return items;
  }

  return items
    .map((item) => {
      const labelMatches = normalizeMenuSearchText(item.labelText).includes(normalizedSearch);

      if (labelMatches) {
        return item;
      }

      const filteredChildren = item.children ? filterMenuItemsBySearch(item.children, searchText) : [];

      if (filteredChildren.length > 0) {
        return {
          ...item,
          children: filteredChildren,
        };
      }

      return null;
    })
    .filter(Boolean);
}

const MenuWrapper = ({ collapsed }) => {
  const location = useLocation();
  const [disabled, setDisabled] = useState(true);
  const [open, setOpen] = useState(false);
  const [openKeys, setOpenKeys] = useState([]);
  const [menuSearchText, setMenuSearchText] = useState("");
  const [selectedMenuItem, setSelectedMenuItem] = useRecoilState(selectedMenuItemState);
  const setMenuItems = useSetRecoilState(menuItemsState);
  const [user] = useRecoilState(userState);

  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  const loginData = useMemo(() => {
    return JSON.parse(localStorage.getItem("login")) || JSON.parse(sessionStorage.getItem("login")) || {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const items = useMemo(() => {
    return filterItems(rawItems, loginData, token);
  }, [loginData, token]);

  const filteredMenuItems = useMemo(() => {
    return filterMenuItemsBySearch(items, menuSearchText);
  }, [items, menuSearchText]);

  const searchedOpenKeys = useMemo(() => {
    if (!menuSearchText.trim()) {
      return openKeys;
    }

    return filteredMenuItems.filter((item) => item.children?.length).map((item) => item.key);
  }, [filteredMenuItems, menuSearchText, openKeys]);

  const [bounds, setBounds] = useState({
    left: 0,
    top: 0,
    bottom: 0,
    right: 0,
  });
  const draggleRef = useRef(null);

  useEffect(() => {
    const currentPath = location.pathname.split("/")[1];
    const openKey = items.find((item) => item.children?.some((child) => `/${child.key}` === `/${currentPath}`))?.key;
    if (openKey) {
      setOpenKeys([openKey]);
    }
    setSelectedMenuItem(currentPath);
  }, [location, setSelectedMenuItem]);

  useEffect(() => {
    setMenuItems(flattenMenuItems(items));
  }, [setMenuItems, items]);

  const onOpenChange = (keys) => {
    const latestOpenKey = keys.find((key) => openKeys.indexOf(key) === -1);
    if (items.map((item) => item.key).indexOf(latestOpenKey) === -1) {
      setOpenKeys(keys);
    } else {
      setOpenKeys(latestOpenKey ? [latestOpenKey] : []);
    }
  };

  const showModal = () => {
    setOpen(true);
  };
  const handleOk = (e) => {
    console.log(e);
    setOpen(false);
  };
  const handleCancel = (e) => {
    console.log(e);
    setOpen(false);
  };

  const onStart = (_event, uiData) => {
    const { clientWidth, clientHeight } = window.document.documentElement;
    const targetRect = draggleRef.current?.getBoundingClientRect();
    if (!targetRect) {
      return;
    }
    setBounds({
      left: -targetRect.left + uiData.x,
      right: clientWidth - (targetRect.right - uiData.x),
      top: -targetRect.top + uiData.y,
      bottom: clientHeight - (targetRect.bottom - uiData.y),
    });
  };

  const handleMenuClick = (e) => {
    if (e.key === "Ayarlar") {
      showModal();
      // Optionally, prevent "Ayarlar" from being set as selected
      setSelectedMenuItem(selectedMenuItem); // Keep the previous selection
    } else {
      setSelectedMenuItem(e.key);
    }
  };

  // Ant Design Menu'ye göndermeden önce gereksiz propları temizle
  const cleanedItems = cleanItemsForMenu(filteredMenuItems);

  return (
    <div className="sidebar-menu-container" style={{ height: "calc(100vh - 115px)", overflow: "auto" }}>
      <style>{`
        /* Menu kaydirma cubugu ince ve gizlidir; fare menu alanina gelince gorunur (ATS ile ayni). */
        .sidebar-menu-container {
          scrollbar-width: thin;
          scrollbar-color: transparent transparent;
          transition: scrollbar-color 0.2s ease;
        }
        .sidebar-menu-container:hover {
          scrollbar-color: rgba(148, 163, 184, 0.35) transparent;
        }
        .sidebar-menu-container::-webkit-scrollbar {
          width: 6px;
        }
        .sidebar-menu-container::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-menu-container::-webkit-scrollbar-thumb {
          background-color: transparent;
          border-radius: 3px;
          transition: background-color 0.2s ease;
        }
        .sidebar-menu-container:hover::-webkit-scrollbar-thumb {
          background-color: rgba(148, 163, 184, 0.35);
        }
        .sidebar-menu-search input::placeholder {
          color: rgba(255, 255, 255, 0.45) !important;
          opacity: 1;
        }
        .sidebar-menu-search .ant-input {
          color: #ffffff !important;
          background: transparent !important;
        }
        .sidebar-menu-search .ant-input-prefix,
        .sidebar-menu-search .ant-input-clear-icon {
          color: rgba(255, 255, 255, 0.9) !important;
        }
        .sidebar-menu-search .ant-input-clear-icon:hover {
          color: #ffffff !important;
        }
      `}</style>
      {!collapsed && (
        <div style={{ padding: "0 8px 10px" }}>
          <Input
            className="sidebar-menu-search"
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Menüde ara"
            value={menuSearchText}
            onChange={(event) => setMenuSearchText(event.target.value)}
            style={{
              height: 36,
              borderRadius: 8,
              backgroundColor: "#101b2a",
              borderColor: "#243247",
              color: "#e8eaed",
            }}
          />
        </div>
      )}
      <Menu
        theme="dark"
        defaultSelectedKeys={[location.pathname.split("/")[1]]}
        selectedKeys={[selectedMenuItem]}
        mode="inline"
        items={cleanedItems}
        openKeys={searchedOpenKeys}
        onOpenChange={onOpenChange}
        onClick={handleMenuClick}
      />
      <Modal
        title={
          <div
            style={{
              width: "100%",
              cursor: "move",
            }}
            onMouseOver={() => {
              if (disabled) {
                setDisabled(false);
              }
            }}
            onMouseOut={() => {
              setDisabled(true);
            }}
            // fix eslintjsx-a11y/mouse-events-have-key-events
            // https://github.com/jsx-eslint/eslint-plugin-jsx-a11y/blob/master/docs/rules/mouse-events-have-key-events.md
            onFocus={() => {}}
            onBlur={() => {}}
            // end
          >
            <div style={{ fontSize: "20px" }}>{t("ayarlar")}</div>
          </div>
        }
        centered
        open={open}
        width={800}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={null} // Ok ve Cancel düğmelerini kaldırmak için
        modalRender={(modal) => (
          <Draggable disabled={disabled} bounds={bounds} nodeRef={draggleRef} onStart={(event, uiData) => onStart(event, uiData)}>
            <div ref={draggleRef}>{modal}</div>
          </Draggable>
        )}
      >
        <Ayarlar />
      </Modal>
    </div>
  );
};
