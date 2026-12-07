import React, { createContext, useContext, useState, useEffect } from "react";
import AxiosInstance from "./api/http";

// Context'i oluştur
const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

let activeRequest = null;

export const AppProvider = ({ children }) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null); // Yeni durum
  const [userData1, setUserData1] = useState(null);
  const [isButtonClicked, setIsButtonClicked] = useState(false);
  
  const [activeCurrency, setActiveCurrency] = useState(null);

  const fetchActiveCurrency = async () => {
    if (activeRequest) {
      try {
        const response = await activeRequest;
        const currencyData = response?.data || response;
        setActiveCurrency(currencyData);
      } catch (err) {
        // Ignored here, handled by the main initiator try-catch block
      }
      return;
    }

    try {
      activeRequest = AxiosInstance.get("GetActiveCurrencyInfo");
      const response = await activeRequest;
      const currencyData = response?.data || response;
      // Ekranlardaki sembol bu veriden useParaBirimi hook'u ile çözülür (src/hooks/useParaBirimi.js).
      setActiveCurrency(currencyData);
    } catch (error) {
      console.error("Error fetching active currency info:", error);
    } finally {
      activeRequest = null;
    }
  };

  useEffect(() => {
    fetchActiveCurrency();

    const handleFocus = () => {
      fetchActiveCurrency();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Rapor için eklenmiş state'ler
  const [reportLoading, setReportLoading] = useState(false);
  const [reportData, setReportData] = useState({
    initialColumns: [],
    columns: [],
    tableData: [],
    originalData: [],
    columnFilters: {},
    selectedRow: null,
    kullaniciRaporu: {},
    filters: [],
    requestInProgress: false, // API isteği takibi için yeni flag
  });

  // Report verilerini güncellemek için fonksiyon
  const updateReportData = (newData) => {
    setReportData((prev) => ({
      ...prev,
      ...newData,
    }));
  };

  // Paylaşılacak değerler
  const value = {
    isModalVisible,
    setIsModalVisible,
    isLoading,
    setIsLoading,
    selectedOption, // Eklenen yeni durum
    setSelectedOption, // Yeni durumu güncelleyecek fonksiyon
    userData1,
    setUserData1,
    isButtonClicked,
    setIsButtonClicked,

    // Rapor için eklenen state ve fonksiyonlar
    reportLoading,
    setReportLoading,
    reportData,
    updateReportData,
    activeCurrency,
    fetchActiveCurrency,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
