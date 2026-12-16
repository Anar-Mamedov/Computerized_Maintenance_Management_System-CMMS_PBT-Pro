import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import AxiosInstance from "../../../../../../../../api/http";

const sayi = (deger) => Number(deger) || 0;
const kurusaYuvarla = (deger) => Math.round(deger * 100) / 100;
const satirlar = (cevap) => (Array.isArray(cevap) ? cevap : Array.isArray(cevap?.data) ? cevap.data : []);

/**
 * Personel / Malzeme sekmesindeki satırların maliyet toplamı. Maliyetler sekmesindeki İşçilik ve Malzeme
 * maliyeti bu toplamdan gelir: satır eklenip silindiği anda, iş emri kaydedilmeden güncellenir.
 */
export const maliyetToplami = (liste, alanAdi) => kurusaYuvarla(liste.reduce((toplam, satir) => toplam + sayi(satir[alanAdi]), 0));

/**
 * İş emri formunun her zaman açık kısmında (SecondTabs) çağrılır; sekmeler ilk açılışta yüklenmediği için
 * Maliyetler sekmesi hiç açılmadan kaydedilse de değerler güncel gider.
 * - İş emri açılınca işçilik ve malzeme maliyeti kayıtlı başlık değerinden değil satırlardan alınır: backend
 *   personel / malzeme silinince başlıktaki toplamı (ISM_MALIYET_PERSONEL, ISM_MALIYET_MLZ) güncellemiyor.
 * - Toplam maliyet = malzeme + işçilik + dış servis + genel giderler + KDV - indirim (boş alan 0 sayılır).
 */
export function useIsEmriMaliyetleri() {
  const { watch, setValue } = useFormContext();
  const secilenIsEmriID = watch("secilenIsEmriID");
  const [malzeme, iscilik, disServis, genelGiderler, indirim, kdv] = watch([
    "malzemeMaliyetiGercek",
    "iscilikMaliyetiGercek",
    "maliyet",
    "genelGiderlerGercek",
    "indirimGercek",
    "kdvGercek",
  ]);

  useEffect(() => {
    if (!secilenIsEmriID) return undefined;
    let iptal = false;
    Promise.all([AxiosInstance.get(`IsEmriPersonelList?isemriID=${secilenIsEmriID}`), AxiosInstance.get(`GetIsEmriMalzemeler?isEmriId=${secilenIsEmriID}`)])
      .then(([personeller, malzemeler]) => {
        if (iptal) return;
        setValue("iscilikMaliyetiGercek", maliyetToplami(satirlar(personeller), "IDK_MALIYET"));
        setValue("malzemeMaliyetiGercek", maliyetToplami(satirlar(malzemeler), "Tutar"));
      })
      .catch((hata) => console.error("İş emri maliyet toplamları alınamadı:", hata));
    return () => {
      iptal = true;
    };
  }, [secilenIsEmriID, setValue]);

  useEffect(() => {
    const toplam = sayi(malzeme) + sayi(iscilik) + sayi(disServis) + sayi(genelGiderler) + sayi(kdv) - sayi(indirim);
    setValue("toplamMaliyetGercek", kurusaYuvarla(toplam));
  }, [malzeme, iscilik, disServis, genelGiderler, indirim, kdv, setValue]);
}
