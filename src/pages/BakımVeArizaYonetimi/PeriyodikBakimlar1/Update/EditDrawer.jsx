import tr_TR from "antd/es/locale/tr_TR";
import { Button, Space, ConfigProvider, Modal, message, Spin } from "antd";
 
import React, { useEffect, useRef, useState, useTransition } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import AxiosInstance from "../../../../api/http";
import Footer from "./components/Footer";
import SecondTabs from "./components/SecondTabs/SecondTabs";
import MainTabs1 from "./components/MainTabs/MainTabs1";
import BoyutlandirilabilirDrawer from "../../../../utils/components/BoyutlandirilabilirDrawer";

const normalizePeriodSignatureValue = (value) => {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(normalizePeriodSignatureValue).join("");

  const stringValue = String(value).trim();
  const lowerValue = stringValue.toLowerCase();

  if (value === true || value === 1 || lowerValue === "true" || lowerValue === "1") return "true";
  if (value === false || value === 0 || lowerValue === "false" || lowerValue === "0") return "false";

  return stringValue.replace(/,/g, "");
};

const isEnabledPeriodValue = (value) => normalizePeriodSignatureValue(value) === "true";

const normalizeOtelemeKuraliValue = (value) => (Number(value) === 1 ? 1 : 0);

const createPeriodSignature = (source = {}) => {
  const tarihBazliIzle = isEnabledPeriodValue(source.PBK_TARIH_BAZLI_IZLE);
  const sayacBazliIzle = isEnabledPeriodValue(source.PBK_SAYAC_BAZLI_IZLE);
  const tarihPeriyot = normalizePeriodSignatureValue(source.PBK_TARIH_YINELEME_PERIYOT);

  const signature = {
    PBK_TARIH_BAZLI_IZLE: tarihBazliIzle,
    PBK_SAYAC_BAZLI_IZLE: sayacBazliIzle,
  };

  if (tarihBazliIzle) {
    signature.PBK_TARIH_YINELEME_PERIYOT = tarihPeriyot;
    signature.PBK_TARIH_YINELEME_SIKLIK = normalizePeriodSignatureValue(source.PBK_TARIH_YINELEME_SIKLIK);

    if (["AY2", "AY3", "YIL2"].includes(tarihPeriyot)) {
      signature.PBK_TARIH_AY_GUNLER = normalizePeriodSignatureValue(source.PBK_TARIH_AY_GUNLER);
    }

    if (["HAFTA", "AY3"].includes(tarihPeriyot)) {
      signature.PBK_TARIH_HAFTA_GUNLER = normalizePeriodSignatureValue(source.PBK_TARIH_HAFTA_GUNLER);
    }
  }

  if (sayacBazliIzle) {
    signature.PBK_SAYAC_YINELEME_SIKLIK = normalizePeriodSignatureValue(source.PBK_SAYAC_YINELEME_SIKLIK);
    signature.PBK_SAYAC_BIRIM_KOD_ID = normalizePeriodSignatureValue(source.PBK_SAYAC_BIRIM_KOD_ID);
  }

  return JSON.stringify(signature);
};

export default function EditDrawer({ selectedRow, onDrawerClose, drawerVisible, onRefresh }) {
  const { t } = useTranslation();
  const [startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [count, setCount] = useState();
  const originalPeriodSignatureRef = useRef(null);
  const showDrawer = () => {
    setOpen(true);
  };

  const showConfirmationModal = () => {
    Modal.confirm({
      title: "İptal etmek istediğinden emin misin?",
      content: "Kaydedilmemiş değişiklikler kaybolacaktır.",
      okText: "Evet",
      cancelText: "Hayır",
      onOk: () => {
        onDrawerClose(); // Close the drawer
        // onRefresh();
        reset();
      },
      onCancel: () => {
        // Do nothing, continue from where the user left off
      },
    });
  };

  const onClose = () => {
    // Kullanıcı "İptal" düğmesine tıkladığında Modal'ı göster
    showConfirmationModal();
  };

  // Drawer'ın kapatılma olayını ele al
  const handleDrawerClose = () => {
    // Kullanıcı çarpı işaretine veya dış alana tıkladığında Modal'ı göster
    showConfirmationModal();
  };

  // back-end'e gönderilecek veriler

  const methods = useForm({
    defaultValues: {
      bakimKodu: "",
      secilenBakimID: "",
      bakimTanimi: "",
      bakimAktif: true,
      bakimTipi: null,
      bakimTipiID: "",
      bakimGrubu: null,
      bakimGrubuID: "",
      bakimNedeni: null,
      bakimNedeniID: "",
      oncelikTanim: "",
      oncelikID: "",
      talimatTanim: "",
      talimatID: "",
      atolyeTanim: "",
      atolyeID: "",
      firmaTanim: "",
      firmaID: "",
      lokasyonTanim: "",
      lokasyonID: "",
      calismaSuresi: "",
      durusSuresi: "",
      personelSayisi: "",
      otonomBakim: false,
      periyot: "",
      periyotSiklik: "",
      maliyetlerMalzeme: "",
      maliyetlerIscilik: "",
      maliyetlerGenelGider: "",
      maliyetlerToplam: "",
      lojistikSuresi: "",
      seyahetSuresi: "",
      onaySuresi: "",
      beklemeSuresi: "",
      digerSuresi: "",
      ozelAlan1: "",
      ozelAlan2: "",
      ozelAlan3: "",
      ozelAlan4: "",
      ozelAlan5: "",
      ozelAlan6: null,
      ozelAlan6ID: "",
      ozelAlan7: null,
      ozelAlan7ID: "",
      ozelAlan8: null,
      ozelAlan8ID: "",
      ozelAlan9: "",
      ozelAlan10: "",
      aciklama: "",
      periyotID: "",
      periyotLabel: "",
      tarihSayacBakim: "a",
      activeTab: "GUN",
      ayGroup: 1,
      ayinGunleriSelect: [],
      baslangicGroup: 1,

      periyotBilgiDurum: null,

      // periyot bilgileri varsayilan degerleri
      sayacSayisi: 1,
      gunlukGun: 1,
      haftalik: 1,
      haftaninGunleri: "01", // add more fields as needed
      herAy: 1,
      yilGroup: 1,
      herYil: 1,
      PBK_OTELEME_KURALI: 0,
    },
  });

  const formatDateWithDayjs = (dateString) => {
    const formattedDate = dayjs(dateString);
    return formattedDate.isValid() ? formattedDate.format("YYYY-MM-DD") : "";
  };

  const formatTimeWithDayjs = (timeObj) => {
    const formattedTime = dayjs(timeObj);
    return formattedTime.isValid() ? formattedTime.format("HH:mm:ss") : "";
  };

  const { setValue, reset, watch } = methods;

  const askTargetDateUpdateConfirmation = () =>
    new Promise((resolve) => {
      Modal.confirm({
        title: t("periodicMaintenance.updateTargetDates.title"),
        content: t("periodicMaintenance.updateTargetDates.content"),
        okText: t("globalYes"),
        cancelText: t("globalNo"),
        onOk: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });

  //* export
  const onSubmit = async (data) => {
    const Body = {
      TB_PERIYODIK_BAKIM_ID: data.secilenBakimID,
      PBK_KOD: data.bakimKodu,
      PBK_TANIM: data.bakimTanimi,
      PBK_AKTIF: data.bakimAktif,
      PBK_TIP: data.bakimTipi,
      PBK_TIP_KOD_ID: data.bakimTipiID,
      PBK_GRUP: data.bakimGrubu,
      PBK_GRUP_KOD_ID: data.bakimGrubuID /*  PBK_NEDEN: data.bakimNedeni,
      PBK_NEDEN_KOD_ID: data.bakimNedeniID, */,
      PBK_ONCELIK: data.oncelikTanim,
      PBK_ONCELIK_ID: data.oncelikID,
      PBK_TALIMAT: data.talimatTanim,
      PBK_TALIMAT_ID: data.talimatID,
      PBK_ATOLYE: data.atolyeTanim,
      PBK_ATOLYE_ID: data.atolyeID,
      PBK_FIRMA: data.firmaTanim,
      PBK_FIRMA_ID: data.firmaID,
      PBK_LOKASYON: data.lokasyonTanim,
      PBK_LOKASYON_ID: data.lokasyonID,
      PBK_CALISMA_SURE: data.calismaSuresi,
      PBK_DURUS_SURE: data.durusSuresi,
      PBK_PERSONEL_SAYI: data.personelSayisi, // PBK_OTONOM_BAKIM: data.otonomBakim,
      // PBK_UYARI_PERIYOT: data.periyotID,
      // PBK_UYARI_SIKLIGI: data.periyotSiklik,
      PBK_TAKVIM_ID: 0,
      PBK_PERIYOT_LIMIT: 0,
      PBK_TARIH_HATIRLATICI: 0,
      PBK_TARIH_HATIRLATICI_SURE: 0,
      PBK_SAYAC_YINELEME_PERIYOT: null,
      PBK_SAYAC_HATIRLATICI: 0,
      PBK_SAYAC_HATIRLATICI_SURE: 0,

      PBK_MALZEME_MALIYET: data.maliyetlerMalzeme,
      PBK_ISCILIK_MALIYET: data.maliyetlerIscilik,
      PBK_GENEL_GIDER_MALIYET: data.maliyetlerGenelGider,
      PBK_TOPLAM_MALIYET: data.maliyetlerToplam,
      PBK_SURE_LOJISTIK: data.lojistikSuresi,
      PBK_SURE_SEYAHAT: data.seyahetSuresi,
      PBK_SURE_ONAY: data.onaySuresi,
      PBK_SURE_BEKLEME: data.beklemeSuresi,
      PBK_SURE_DIGER: data.digerSuresi,
      PBK_OZEL_ALAN_1: data.ozelAlan1,
      PBK_OZEL_ALAN_2: data.ozelAlan2,
      PBK_OZEL_ALAN_3: data.ozelAlan3,
      PBK_OZEL_ALAN_4: data.ozelAlan4,
      PBK_OZEL_ALAN_5: data.ozelAlan5,
      PBK_OZEL_ALAN_6: data.ozelAlan6,
      PBK_OZEL_ALAN_6_KOD_ID: data.ozelAlan6ID,
      PBK_OZEL_ALAN_7_KOD_ID: data.ozelAlan7ID,
      PBK_OZEL_ALAN_8_KOD_ID: data.ozelAlan8ID,
      PBK_OZEL_ALAN_9: data.ozelAlan9,
      PBK_OZEL_ALAN_10: data.ozelAlan10,
      PBK_ACIKLAMA: data.aciklama, // Initialize other fields to null or default values
      // PBK_TARIH_BAZLI_IZLE: false,
      // PBK_SAYAC_BAZLI_IZLE: false,
      PBK_TARIH_YINELEME_PERIYOT: null,
      PBK_TARIH_YINELEME_SIKLIK: null,
      PBK_TARIH_AY_GUNLER: null,
      PBK_TARIH_HAFTA_GUNLER: null,
      PBK_SAYAC_YINELEME_SIKLIK: null,
      PBK_SAYAC_BIRIM: null,
      PBK_SAYAC_BIRIM_KOD_ID: null,
      PBK_TARIH_BITIS_SEKLI: null,
      PBK_TEKRAR_SAYI: null,
      PBK_BITIS_DONEM1: null,
      PBK_BITIS_DONEM2: null,
      PBK_TARIH_BITIS: null,
      PBK_TARIH_BASLANGIC_TARIHI: null, //??
      PBK_OTELEME_KURALI: normalizeOtelemeKuraliValue(data.PBK_OTELEME_KURALI),
    };

    // Handle tarihSayacBakim and activeTab logic
    if (data.tarihSayacBakim == "b") {
      // Both date-based and counter-based tracking
      Body.PBK_TARIH_BAZLI_IZLE = true;
      Body.PBK_SAYAC_BAZLI_IZLE = true;
      if (data.activeTab == "GUN") {
        // Only counter-based tracking
        Body.PBK_TARIH_YINELEME_PERIYOT = "GUN";
        Body.PBK_TARIH_YINELEME_SIKLIK = data.gunlukGun;
      } else if (data.activeTab == "HAFTA") {
        Body.PBK_TARIH_YINELEME_PERIYOT = "HAFTA";
        Body.PBK_TARIH_YINELEME_SIKLIK = data.haftalik;
        Body.PBK_TARIH_HAFTA_GUNLER = data.haftaninGunleri;
      } else if (data.activeTab == "AY123") {
        if (data.ayGroup == 1) {
          Body.PBK_TARIH_YINELEME_PERIYOT = "AY1";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.herAy;
        } else if (data.ayGroup == 2) {
          Body.PBK_TARIH_YINELEME_PERIYOT = "AY2";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.ayinGunleriBir;
          Body.PBK_TARIH_AY_GUNLER = data.ayinGunleriSelect.join("");
        } else if (data.ayGroup == 3) {
          Body.PBK_TARIH_YINELEME_PERIYOT = "AY3";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.ayinHafatlariBir;
          Body.PBK_TARIH_AY_GUNLER = data.ayinHaftalariSelect;
          Body.PBK_TARIH_HAFTA_GUNLER = data.ayinHaftalarininGunuSelect;
        }
      } else if (data.activeTab == "YIL123") {
        if (data.yilGroup == 1) {
          Body.PBK_TARIH_YINELEME_PERIYOT = "YIL1";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.herYil;
        } else if (data.yilGroup == 2) {
          Body.PBK_TARIH_YINELEME_PERIYOT = "YIL2";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.yillikTekrarSayisi;
          Body.PBK_TARIH_AY_GUNLER = data.ayinGunleriSelect;
        }
      } else if (data.activeTab == "FIX") {
        Body.PBK_TARIH_YINELEME_PERIYOT = "FIX";
      }
    } else if (data.tarihSayacBakim == "a") {
      if (data.activeTab == "SAYAC") {
        // Only counter-based tracking
        Body.PBK_TARIH_BAZLI_IZLE = false;
        Body.PBK_SAYAC_BAZLI_IZLE = true;
      } else {
        // Only date-based tracking
        Body.PBK_TARIH_BAZLI_IZLE = true;
        Body.PBK_SAYAC_BAZLI_IZLE = false;
      }
    }

    // Set counter-based fields if applicable
    if (Body.PBK_SAYAC_BAZLI_IZLE) {
      Body.PBK_SAYAC_YINELEME_SIKLIK = data.sayacSayisi;
      Body.PBK_SAYAC_BIRIM = data.peryodikBakimBirim;
      Body.PBK_SAYAC_BIRIM_KOD_ID = data.peryodikBakimBirimID;
    }

    // Set date-based fields if applicable
    if (Body.PBK_TARIH_BAZLI_IZLE) {
      switch (data.activeTab) {
        case "GUN":
          Body.PBK_TARIH_YINELEME_PERIYOT = "GUN";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.gunlukGun;
          break;
        case "HAFTA":
          Body.PBK_TARIH_YINELEME_PERIYOT = "HAFTA";
          Body.PBK_TARIH_YINELEME_SIKLIK = data.haftalik;
          Body.PBK_TARIH_HAFTA_GUNLER = data.haftaninGunleri;
          break;
        case "AY123":
          if (data.ayGroup == 1) {
            Body.PBK_TARIH_YINELEME_PERIYOT = "AY1";
            Body.PBK_TARIH_YINELEME_SIKLIK = data.herAy;
          } else if (data.ayGroup == 2) {
            Body.PBK_TARIH_YINELEME_PERIYOT = "AY2";
            Body.PBK_TARIH_YINELEME_SIKLIK = data.ayinGunleriBir;
            Body.PBK_TARIH_AY_GUNLER = data.ayinGunleriSelect.join("");
          } else if (data.ayGroup == 3) {
            Body.PBK_TARIH_YINELEME_PERIYOT = "AY3";
            Body.PBK_TARIH_YINELEME_SIKLIK = data.ayinHafatlariBir;
            Body.PBK_TARIH_AY_GUNLER = data.ayinHaftalariSelect;
            Body.PBK_TARIH_HAFTA_GUNLER = data.ayinHaftalarininGunuSelect;
          }
          break;

        case "YIL123":
          if (data.yilGroup == 1) {
            Body.PBK_TARIH_YINELEME_PERIYOT = "YIL1";
            Body.PBK_TARIH_YINELEME_SIKLIK = data.herYil;
          } else if (data.yilGroup == 2) {
            Body.PBK_TARIH_YINELEME_PERIYOT = "YIL2";
            Body.PBK_TARIH_YINELEME_SIKLIK = data.yillikTekrarSayisi;
            Body.PBK_TARIH_AY_GUNLER = data.ayinGunleriSelect;
          }
          break;
        case "FIX":
          Body.PBK_TARIH_YINELEME_PERIYOT = "FIX";
          break;
        default:
          break;
      }
    }

    // Set PBK_TARIH_BITIS_SEKLI and related fields
    Body.PBK_TARIH_BITIS_SEKLI = data.baslangicGroup - 1; // Adjusting because baslangicGroup starts from 1

    if (Body.PBK_TARIH_BITIS_SEKLI == 1) {
      Body.PBK_TEKRAR_SAYI = data.tekrarlamaSayisi;
    } else if (Body.PBK_TARIH_BITIS_SEKLI == 2) {
      Body.PBK_BITIS_DONEM1 =
        (data.donemBaslangicGunleriSelect.length == 1 ? "0" + data.donemBaslangicGunleriSelect : data.donemBaslangicGunleriSelect) +
        (data.donemBaslangicAylariSelect.length == 1 ? "0" + data.donemBaslangicAylariSelect : data.donemBaslangicAylariSelect);
      Body.PBK_BITIS_DONEM2 =
        (data.donemBitisGunleriSelect.length == 1 ? "0" + data.donemBitisGunleriSelect : data.donemBitisGunleriSelect) +
        (data.donemBitisAylariSelect.length == 1 ? "0" + data.donemBitisAylariSelect : data.donemBitisAylariSelect);
    } else if (Body.PBK_TARIH_BITIS_SEKLI == 3) {
      Body.PBK_TARIH_BITIS = data.bakimBitisTarihi ? dayjs(data.bakimBitisTarihi).format("YYYY-MM-DD") : null;
    }

    // Set PBK_TARIH_BASLANGIC_TARIHI if available
    Body.PBK_TARIH_BASLANGIC_TARIHI = data.peryodikBakimBaslangicTarihi ? dayjs(data.peryodikBakimBaslangicTarihi).format("YYYY-MM-DD") : null;

    try {
      let hedefTarihleriGuncelle = false;
      const periodChanged = originalPeriodSignatureRef.current && originalPeriodSignatureRef.current !== createPeriodSignature(Body);

      if (periodChanged) {
        hedefTarihleriGuncelle = await askTargetDateUpdateConfirmation();
      }

      const response = await AxiosInstance.post(`PeriyodikBakimKaydetGuncelle?HedefTarihleriGuncelle=${hedefTarihleriGuncelle}`, Body);
      // Handle successful response here, e.g.:
      console.log("Data sent successfully:", response);
      if (response.status_code === 200 || response.status_code === 201) {
        message.success("Ekleme Başarılı.");
        onDrawerClose(); // Close the drawer
        onRefresh();
        methods.reset();
      } else if (response.status_code === 401) {
        message.error("Bu işlemi yapmaya yetkiniz bulunmamaktadır.");
      } else {
        message.error("Ekleme Başarısız.");
      }
    } catch (error) {
      // Handle errors here, e.g.:
      console.error("Error sending data:", error);
      message.error("Başarısız Olundu.");
    }
    console.log({ Body });
  };

  useEffect(() => {
    const handleDataFetchAndUpdate = async () => {
      if (drawerVisible && selectedRow) {
        setOpen(true); // İşlemler tamamlandıktan sonra drawer'ı aç
        setLoading(true); // Yükleme başladığında
        try {
          const response = await AxiosInstance.get(`PeriyodikBakimDetayByBakim?BakimId=${selectedRow.key}`);
          const item = response[0]; // Veri dizisinin ilk elemanını al
          originalPeriodSignatureRef.current = createPeriodSignature(item);
          // Form alanlarını set et
          setValue("secilenBakimID", selectedRow.key);
          setValue("bakimKodu", item.PBK_KOD);
          setValue("bakimTanimi", item.PBK_TANIM);
          setValue("bakimAktif", item.PBK_AKTIF);
          setValue("bakimTipi", item.PBK_TIP);
          setValue("bakimTipiID", item.PBK_TIP_KOD_ID);
          setValue("bakimGrubu", item.PBK_GRUP);
          setValue("bakimGrubuID", item.PBK_GRUP_KOD_ID);
          setValue("bakimNedeni", item.PBK_NEDEN);
          setValue("bakimNedeniID", item.PBK_NEDEN_KOD_ID);
          setValue("oncelikTanim", item.PBK_ONCELIK);
          setValue("oncelikID", item.PBK_ONCELIK_ID);
          setValue("talimatTanim", item.PBK_TALIMAT);
          setValue("talimatID", item.PBK_TALIMAT_ID);
          setValue("atolyeTanim", item.PBK_ATOLYE);
          setValue("atolyeID", item.PBK_ATOLYE_ID);
          setValue("firmaTanim", item.PBK_FIRMA);
          setValue("firmaID", item.PBK_FIRMA_ID);
          setValue("lokasyonTanim", item.PBK_LOKASYON);
          setValue("lokasyonID", item.PBK_LOKASYON_ID);
          setValue("calismaSuresi", item.PBK_CALISMA_SURE);
          setValue("durusSuresi", item.PBK_DURUS_SURE);
          setValue("personelSayisi", item.PBK_PERSONEL_SAYI);
          setValue("otonomBakim", item.PBK_OTONOM_BAKIM);
          setValue("periyotID", item.PBK_UYARI_PERIYOT);
          setValue("periyotSiklik", item.PBK_UYARI_SIKLIGI);
          setValue("maliyetlerMalzeme", item.PBK_MALZEME_MALIYET);
          setValue("maliyetlerIscilik", item.PBK_ISCILIK_MALIYET);
          setValue("maliyetlerGenelGider", item.PBK_GENEL_GIDER_MALIYET);
          setValue("maliyetlerToplam", item.PBK_TOPLAM_MALIYET);
          setValue("lojistikSuresi", item.PBK_SURE_LOJISTIK);
          setValue("seyahetSuresi", item.PBK_SURE_SEYAHAT);
          setValue("onaySuresi", item.PBK_SURE_ONAY);
          setValue("beklemeSuresi", item.PBK_SURE_BEKLEME);
          setValue("digerSuresi", item.PBK_SURE_DIGER);
          setValue("ozelAlan1", item.PBK_OZEL_ALAN_1);
          setValue("ozelAlan2", item.PBK_OZEL_ALAN_2);
          setValue("ozelAlan3", item.PBK_OZEL_ALAN_3);
          setValue("ozelAlan4", item.PBK_OZEL_ALAN_4);
          setValue("ozelAlan5", item.PBK_OZEL_ALAN_5);
          setValue("ozelAlan6", item.PBK_OZEL_ALAN_6);
          setValue("ozelAlan6ID", item.PBK_OZEL_ALAN_6_KOD_ID);
          setValue("ozelAlan7", item.PBK_OZEL_ALAN_7);
          setValue("ozelAlan7ID", item.PBK_OZEL_ALAN_7_KOD_ID);
          setValue("ozelAlan8", item.PBK_OZEL_ALAN_8);
          setValue("ozelAlan8ID", item.PBK_OZEL_ALAN_8_KOD_ID);
          setValue("ozelAlan9", item.PBK_OZEL_ALAN_9);
          setValue("ozelAlan10", item.PBK_OZEL_ALAN_10);
          setValue("aciklama", item.PBK_ACIKLAMA);
          setValue("PBK_OTELEME_KURALI", normalizeOtelemeKuraliValue(item.PBK_OTELEME_KURALI));
          if (item.PBK_TARIH_BAZLI_IZLE == true && item.PBK_SAYAC_BAZLI_IZLE == true) {
            setValue("tarihSayacBakim", "b");
            setValue("periyotBilgiDurum", 3);
            setValue("sayacSayisi", item.PBK_SAYAC_YINELEME_SIKLIK);
            setValue("peryodikBakimBirim", item.PBK_SAYAC_BIRIM);
            setValue("peryodikBakimBirimID", item.PBK_SAYAC_BIRIM_KOD_ID);
            if (item.PBK_TARIH_YINELEME_PERIYOT == "AY1" || item.PBK_TARIH_YINELEME_PERIYOT == "AY2" || item.PBK_TARIH_YINELEME_PERIYOT == "AY3") {
              setValue("activeTab", "AY123");
              if (item.PBK_TARIH_YINELEME_PERIYOT == "AY1") {
                setValue("ayGroup", 1);
                setValue("herAy", item.PBK_TARIH_YINELEME_SIKLIK);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "AY2") {
                setValue("ayGroup", 2);
                setValue("ayinGunleriBir", item.PBK_TARIH_YINELEME_SIKLIK);
                let ayinGunleri = item.PBK_TARIH_AY_GUNLER.match(/.{1,2}/g);
                setValue("ayinGunleriSelect", ayinGunleri);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "AY3") {
                setValue("ayGroup", 3);
                setValue("ayinHafatlariBir", item.PBK_TARIH_YINELEME_SIKLIK);
                let ayinGunleri = item.PBK_TARIH_AY_GUNLER.match(/.{1,2}/g);
                setValue("ayinHaftalariSelect", ayinGunleri);
                setValue("ayinHaftalarininGunuSelect", item.PBK_TARIH_HAFTA_GUNLER);
              }
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL1" || item.PBK_TARIH_YINELEME_PERIYOT == "YIL2") {
              setValue("activeTab", "YIL123");
              if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL1") {
                setValue("yilGroup", 1);
                setValue("herYil", item.PBK_TARIH_YINELEME_SIKLIK);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL2") {
                setValue("yilGroup", 2);
                setValue("yillikTekrarSayisi", item.PBK_TARIH_YINELEME_SIKLIK);
                let yilGunAy = item.PBK_TARIH_AY_GUNLER.toString();
                setValue("yilinAylariSelect", yilGunAy.slice(-2));
                setValue("ayinGunleriSelect", yilGunAy.slice(0, 2));
              }
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "GUN") {
              setValue("activeTab", "GUN");
              setValue("gunlukGun", item.PBK_TARIH_YINELEME_SIKLIK);
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "HAFTA") {
              setValue("activeTab", "HAFTA");
              setValue("haftalik", item.PBK_TARIH_YINELEME_SIKLIK);
              setValue("haftaninGunleri", item.PBK_TARIH_HAFTA_GUNLER);
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "FIX") {
              setValue("activeTab", "FIX");
            }
          } else if (item.PBK_TARIH_BAZLI_IZLE == true && item.PBK_SAYAC_BAZLI_IZLE == false) {
            setValue("tarihSayacBakim", "a");
            if (item.PBK_TARIH_YINELEME_PERIYOT == "AY1" || item.PBK_TARIH_YINELEME_PERIYOT == "AY2" || item.PBK_TARIH_YINELEME_PERIYOT == "AY3") {
              setValue("activeTab", "AY123");
              setValue("periyotBilgiDurum", 1);
              if (item.PBK_TARIH_YINELEME_PERIYOT == "AY1") {
                setValue("ayGroup", 1);
                setValue("herAy", item.PBK_TARIH_YINELEME_SIKLIK);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "AY2") {
                setValue("ayGroup", 2);
                setValue("ayinGunleriBir", item.PBK_TARIH_YINELEME_SIKLIK);
                let ayinGunleri = item.PBK_TARIH_AY_GUNLER.match(/.{1,2}/g);
                setValue("ayinGunleriSelect", ayinGunleri);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "AY3") {
                setValue("ayGroup", 3);
                setValue("ayinHafatlariBir", item.PBK_TARIH_YINELEME_SIKLIK);
                let ayinGunleri = item.PBK_TARIH_AY_GUNLER.match(/.{1,2}/g);
                setValue("ayinHaftalariSelect", ayinGunleri);
                setValue("ayinHaftalarininGunuSelect", item.PBK_TARIH_HAFTA_GUNLER);
              }
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL1" || item.PBK_TARIH_YINELEME_PERIYOT == "YIL2") {
              setValue("activeTab", "YIL123");
              setValue("periyotBilgiDurum", 1);
              if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL1") {
                setValue("yilGroup", 1);
                setValue("herYil", item.PBK_TARIH_YINELEME_SIKLIK);
              } else if (item.PBK_TARIH_YINELEME_PERIYOT == "YIL2") {
                setValue("yilGroup", 2);
                setValue("yillikTekrarSayisi", item.PBK_TARIH_YINELEME_SIKLIK);
                let yilGunAy = item.PBK_TARIH_AY_GUNLER.toString();
                setValue("yilinAylariSelect", yilGunAy.slice(-2));
                setValue("ayinGunleriSelect", yilGunAy.slice(0, 2));
              }
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "GUN") {
              setValue("activeTab", "GUN");
              setValue("periyotBilgiDurum", 1);
              setValue("gunlukGun", item.PBK_TARIH_YINELEME_SIKLIK);
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "HAFTA") {
              setValue("activeTab", "HAFTA");
              setValue("periyotBilgiDurum", 1);
              setValue("haftalik", item.PBK_TARIH_YINELEME_SIKLIK);
              setValue("haftaninGunleri", item.PBK_TARIH_HAFTA_GUNLER);
            } else if (item.PBK_TARIH_YINELEME_PERIYOT == "FIX") {
              setValue("activeTab", "FIX");
              setValue("periyotBilgiDurum", 1);
            }
          } else if (item.PBK_TARIH_BAZLI_IZLE == false && item.PBK_SAYAC_BAZLI_IZLE == 1) {
            setValue("tarihSayacBakim", "a");
            setValue("activeTab", "SAYAC");
            setValue("periyotBilgiDurum", 2);
            setValue("sayacSayisi", item.PBK_SAYAC_YINELEME_SIKLIK);
            setValue("peryodikBakimBirim", item.PBK_SAYAC_BIRIM);
            setValue("peryodikBakimBirimID", item.PBK_SAYAC_BIRIM_KOD_ID);
          }

          if (item.PBK_TARIH_BITIS_SEKLI == 0) {
            setValue("baslangicGroup", 1);
          } else if (item.PBK_TARIH_BITIS_SEKLI == 1) {
            setValue("baslangicGroup", 2);
            setValue("tekrarlamaSayisi", item.PBK_TEKRAR_SAYI);
          } else if (item.PBK_TARIH_BITIS_SEKLI == 2) {
            setValue("baslangicGroup", 3);
            let donem = item.PBK_BITIS_DONEM1.toString();
            setValue("donemBaslangicAylariSelect", donem.slice(-2));
            setValue("donemBaslangicGunleriSelect", donem.slice(0, 2));
            let bitisDonem = item.PBK_BITIS_DONEM2.toString();
            setValue("donemBitisAylariSelect", bitisDonem.slice(-2));
            setValue("donemBitisGunleriSelect", bitisDonem.slice(0, 2));
          } else if (item.PBK_TARIH_BITIS_SEKLI == 3) {
            setValue("baslangicGroup", 4);
            setValue("bakimBitisTarihi", item.PBK_TARIH_BITIS ? (dayjs(item.PBK_TARIH_BITIS).isValid() ? dayjs(item.PBK_TARIH_BITIS) : null) : null);
          }

          // add more fields as needed

          setLoading(false); // Yükleme tamamlandığında
        } catch (error) {
          console.error("Veri çekilirken hata oluştu:", error);
          setLoading(false); // Hata oluştuğunda
        }
      }
    };

    handleDataFetchAndUpdate();
  }, [selectedRow, setValue, drawerVisible]);

  useEffect(() => {
    if (!drawerVisible) {
      originalPeriodSignatureRef.current = null;
      reset(); // Drawer kapandığında formu sıfırla
    }
  }, [drawerVisible, reset]);

  const fetchCount = async () => {
    try {
      const response = await AxiosInstance.post(`PeriyodikBakimTabSayi?TB_PERIYODIK_BAKIM_ID=${selectedRow.key}`);
      setCount(response);
    } catch (error) {
      console.error("Error fetching  count:", error);
    }
  };

  useEffect(() => {
    if (selectedRow) {
      fetchCount();
    }
  }, [selectedRow]);

  return (
    <FormProvider {...methods}>
      <ConfigProvider locale={tr_TR}>
        <BoyutlandirilabilirDrawer
          genislikAnahtari="periyodikBakimGuncelle"
          width="1460px"
          title={`Periyodik Bakim Güncelle [${selectedRow?.PBK_KOD} - ${selectedRow?.PBK_TANIM}]`}
          placement={"right"}
          onClose={handleDrawerClose}
          open={drawerVisible}
          extra={
            <Space>
              <Button onClick={onClose}>İptal</Button>
              <Button
                type="submit"
                onClick={methods.handleSubmit(onSubmit)}
                style={{
                  backgroundColor: "#2bc770",
                  borderColor: "#2bc770",
                  color: "#ffffff",
                }}
              >
                Güncelle
              </Button>
            </Space>
          }
        >
          {loading ? (
            <Spin
              spinning={loading}
              size="large"
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: "100vh",
              }}
            >
              {/* İçerik yüklenirken gösterilecek alan */}
            </Spin>
          ) : (
            <form onSubmit={methods.handleSubmit(onSubmit)}>
              <MainTabs1 count={count} />
              {/*<SecondTabs />*/}
              <Footer />
            </form>
          )}
        </BoyutlandirilabilirDrawer>
      </ConfigProvider>
    </FormProvider>
  );
}
