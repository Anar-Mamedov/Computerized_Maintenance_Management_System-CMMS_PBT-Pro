import { useMemo } from "react";
import dayjs from "dayjs";
import { useTranslation } from "react-i18next";
import useParaBirimi from "../../../../../hooks/useParaBirimi";
import { paraBirimiEkle } from "../../../../../utils/paraBirimi";
import { sabitOndalik, sayi, tutar, yuzde } from "../../formatlayicilar";

const BOS = "—";
const ISO_TARIH = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?$/;
const SAGA_YASLI_TIPLER = ["number", "currency", "percent"];

export const sagaYasliMi = (tip) => SAGA_YASLI_TIPLER.includes(tip);

/**
 * GetDrilldown degerlerini kolon tipine (text | link | number | currency | percent | date | badge) gore metne cevirir. Sayi ve
 * tarih kolonlarinda API metin de donebilir ("Kayıt Yok", "-", toplam satirindaki "Toplam"); bunlar oldugu gibi yazilir.
 */
export default function useDetayBicim() {
  const { i18n } = useTranslation();
  const dil = i18n.language;
  const paraBirimi = useParaBirimi();

  return useMemo(() => {
    const bicimler = {
      number: (deger) => sayi(deger, dil, 2),
      percent: (deger) => yuzde(deger, dil),
      currency: (deger) => (Number.isInteger(Number(deger)) ? tutar(deger, dil, paraBirimi) : paraBirimiEkle(sabitOndalik(deger, dil, 2), paraBirimi)),
    };

    const degerMetni = (deger, tip) => {
      if (deger === null || deger === undefined || deger === "") return BOS;
      // Bazi tarih alanlari (Kapanis Tarihi) "text" tipiyle geliyor; tip yerine degerin bicimine bakilir.
      if (ISO_TARIH.test(deger)) return dayjs(deger).format("L");
      return bicimler[tip] && Number.isFinite(Number(deger)) ? bicimler[tip](deger) : String(deger);
    };

    /** Ozet karti: { Label, Value, Unit, IsCurrency }. */
    const ozetMetni = ({ Value, Unit, IsCurrency }) => {
      if (IsCurrency) return degerMetni(Value, "currency");
      if (Unit === "%") return degerMetni(Value, "percent");
      const metin = degerMetni(Value, "number");
      return Unit && metin !== BOS ? `${metin} ${Unit}` : metin;
    };

    return { degerMetni, ozetMetni };
  }, [dil, paraBirimi]);
}
