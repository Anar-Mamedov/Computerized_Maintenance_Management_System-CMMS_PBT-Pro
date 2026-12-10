import { t } from "i18next";
import AxiosInstance from "../../../api/http";

// ATS'deki Harita servisinin kopyası (ATS src/api/services/maps/vehicleStatusService.jsx).
// Backend araç takip firmasının cevabını (XML veya JSON) aynen döndürür; ayrıştırma burada yapılır.
// Desteklenen biçimler: Arvento XML (dtVehicleStatus), GetActualLocations SOAP DataSet (<Table> kayıtları) ve JSON.
const GPS_SERVIS_ADI = "arvento";
const ARAC_KONUM_UCU = `Map/GetMapServiceResponseByName?serviceName=${GPS_SERVIS_ADI}`;

const parseNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
};

// GPS konum bulamadığında 0/0 gönderiyor (adres de boş); bu kayıtlar haritaya çizilmez.
const parseCoordinates = (latitudeValue, longitudeValue) => {
  const latitude = parseNumber(latitudeValue);
  const longitude = parseNumber(longitudeValue);

  if (latitude === null || longitude === null || (latitude === 0 && longitude === 0)) {
    return null;
  }

  return { latitude, longitude };
};

const extractFieldMap = (node) => {
  const result = {};
  Array.from(node.children || []).forEach((child) => {
    result[child.localName] = (child.textContent || "").trim();
  });
  return result;
};

const normalizeVehicle = (fields, index) => {
  const konum = parseCoordinates(fields.Latitude, fields.Longitude);

  if (!konum) {
    return null;
  }

  const deviceNo = fields.Device_x0020_No || fields.DeviceNo || fields.Device || fields.Vehicle_x0020_No || fields.VehicleNo || `vehicle-${index + 1}`;

  return {
    id: `${deviceNo}-${index}`,
    deviceNo,
    plate: fields.Plate || fields.Vehicle_x0020_Plate || fields.VehiclePlate || deviceNo,
    address: fields.Address || "-",
    speed: parseNumber(fields.Speed) || 0,
    city: fields.City || "",
    town: fields.Town || "",
    utcDateTime: fields.GMT_x0020_Date_x002F_Time || fields.UTC_x0020_Date_x0020_Time || "",
    ...konum,
  };
};

// GetActualLocations cevabında her araç bir <Table> kaydıdır; alan adları küçük harflidir, data_time saat dilimiyle gelir.
const normalizeActualLocation = (fields, index) => {
  const konum = parseCoordinates(fields.latitude, fields.longitude);

  if (!konum) {
    return null;
  }

  const deviceNo = fields.device_id || `vehicle-${index + 1}`;

  return {
    id: `${deviceNo}-${index}`,
    deviceNo,
    plate: fields.vehicle || deviceNo,
    address: fields.address || "-",
    speed: parseNumber(fields.speed) || 0,
    city: fields.province || "",
    town: fields.district || "",
    utcDateTime: fields.data_time || "",
    ...konum,
  };
};

const getResponseText = (responseData) => {
  if (typeof responseData === "string") return responseData;
  if (responseData && typeof responseData === "object") {
    if (typeof responseData.xml === "string") return responseData.xml;
    if (typeof responseData.data === "string") return responseData.data;
  }
  return "";
};

const parseVehicleStatusResponse = (xmlText) => {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, "text/xml");

  const parseErrors = xmlDoc.getElementsByTagName("parsererror");
  if (parseErrors.length > 0) {
    throw new Error(t("haritalar.gecersizYanit"));
  }

  const faultNode = Array.from(xmlDoc.getElementsByTagName("*")).find((node) => node.localName === "faultstring");
  if (faultNode?.textContent) {
    throw new Error(faultNode.textContent.trim());
  }

  const allNodes = Array.from(xmlDoc.getElementsByTagName("*"));
  const vehicleNodes = allNodes.filter((node) => node.localName === "dtVehicleStatus" || node.localName === "VehicleStatus");

  if (vehicleNodes.length > 0) {
    return vehicleNodes.map((node, index) => normalizeVehicle(extractFieldMap(node), index)).filter(Boolean);
  }

  // Şemadaki <xs:element name="Table"> tanımının localName'i "element" olduğu için yalnızca veri kayıtları seçilir.
  const actualLocationNodes = allNodes.filter((node) => node.localName === "Table");

  if (actualLocationNodes.length > 0) {
    return actualLocationNodes.map((node, index) => normalizeActualLocation(extractFieldMap(node), index)).filter(Boolean);
  }

  const errorNode = allNodes.find((node) => node.localName === "Error" && (node.textContent || "").trim());
  if (errorNode) {
    throw new Error((errorNode.textContent || "").trim());
  }

  return [];
};

const parseVehicleStatusJsonResponse = (json) => {
  if (json && json.resultStatus !== undefined && json.resultStatus !== 0) {
    throw new Error(json.message || t("haritalar.gecersizYanit"));
  }

  let list = [];
  if (Array.isArray(json)) {
    list = json;
  } else if (json && Array.isArray(json.data)) {
    list = json.data;
  } else {
    return [];
  }

  return list
    .map((item, index) => {
      const konum = parseCoordinates(item.latitude ?? item.Latitude, item.longitude ?? item.Longitude);

      if (!konum) {
        return null;
      }

      const deviceNo =
        item.imei ||
        item.Imei ||
        item.deviceNo ||
        item.DeviceNo ||
        (item.vehicleID ? String(item.vehicleID) : null) ||
        (item.VehicleID ? String(item.VehicleID) : null) ||
        `vehicle-${index + 1}`;

      return {
        id: `${deviceNo}-${index}`,
        deviceNo,
        plate: item.plate || item.Plate || deviceNo,
        address: item.address || item.Address || item.tag || item.Tag || "-",
        speed: parseNumber(item.speed ?? item.Speed) || 0,
        city: item.city || item.City || "",
        town: item.town || item.Town || "",
        utcDateTime: item.locationDateTime || item.LocationDateTime || item.statusDateTime || item.StatusDateTime || item.deviceDateTime || item.DeviceDateTime || "",
        ...konum,
      };
    })
    .filter(Boolean);
};

const tryParseJson = (rawData) => {
  if (typeof rawData === "object" && rawData) {
    if ("resultStatus" in rawData || "data" in rawData) {
      return rawData;
    }
  }
  if (typeof rawData === "string") {
    const trimmed = rawData.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return null;
      }
    }
  }
  return null;
};

// PBT AxiosInstance yanıtın kendisini değil response.data'yı döndürür (src/api/http.jsx).
export const GetVehicleStatusService = async () => {
  let rawData;
  try {
    rawData = await AxiosInstance.get(ARAC_KONUM_UCU, { responseType: "text" });
  } catch (error) {
    if (error?.response?.status === 405) {
      rawData = await AxiosInstance.post(ARAC_KONUM_UCU, null, { responseType: "text" });
    } else {
      throw error;
    }
  }

  if (!rawData) throw new Error(t("haritalar.gecersizYanit"));

  const parsedJson = tryParseJson(rawData);
  if (parsedJson) {
    return parseVehicleStatusJsonResponse(parsedJson);
  }

  const xmlText = getResponseText(rawData);
  if (!xmlText) throw new Error(t("haritalar.gecersizYanit"));

  return parseVehicleStatusResponse(xmlText);
};
