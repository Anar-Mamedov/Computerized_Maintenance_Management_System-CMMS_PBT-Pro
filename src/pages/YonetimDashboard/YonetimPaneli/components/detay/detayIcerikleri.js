import { DigerGiderTurleri, EkipmanMaliyetKirilimi, MaliyetHareketleri, MaliyetKategorileri, TumEkipmanMaliyetleri } from "./MaliyetDetaylari";
import { IsEmirleri, MalzemeHareketleri, PersonelListesi, SayacHareketleri, YakitHareketleri } from "./HareketDetaylari";
import { BakimiGecikenler, EkipmanListesi, KritikStoklar, TekrarlayanArizalar, YuksekYakitTuketenler } from "./KontrolDetaylari";
import { CalismaPlani, GrupCalismaSureleri, KullanimAnalizi } from "./KullanimDetaylari";
import { ArizaDurusDetayi } from "./ArizaDurusDetaylari";
import { KayitKarti } from "./KayitKartlari";

/** Detay seviyesi turu -> icerik bileseni. Turler detay servisindeki turlerle aynidir. */
export const DETAY_ICERIKLERI = {
  maliyetKategorileri: MaliyetKategorileri,
  ekipmanMaliyetKirilimi: EkipmanMaliyetKirilimi,
  tumEkipmanMaliyetleri: TumEkipmanMaliyetleri,
  maliyetHareketleri: MaliyetHareketleri,
  digerGiderTurleri: DigerGiderTurleri,
  yakitHareketleri: YakitHareketleri,
  isEmirleri: IsEmirleri,
  acikIsEmirleri: IsEmirleri,
  malzemeHareketleri: MalzemeHareketleri,
  sayacHareketleri: SayacHareketleri,
  personelListesi: PersonelListesi,
  ekipmanListesi: EkipmanListesi,
  calismayanEkipmanlar: EkipmanListesi,
  sayaciGuncellenmeyenler: EkipmanListesi,
  bakimiGecikenler: BakimiGecikenler,
  tekrarlayanArizalar: TekrarlayanArizalar,
  yuksekYakitTuketenler: YuksekYakitTuketenler,
  kritikStoklar: KritikStoklar,
  kullanimAnalizi: KullanimAnalizi,
  kullanimDisi: KullanimAnalizi,
  ekipmanKullanimi: KullanimAnalizi,
  atilEkipmanlar: KullanimAnalizi,
  calismaPlani: CalismaPlani,
  grupCalismaSureleri: GrupCalismaSureleri,
  arizaKayitlari: ArizaDurusDetayi,
  arizaMaliyetleri: ArizaDurusDetayi,
  arizaEkipmanlari: ArizaDurusDetayi,
  durusKayitlari: ArizaDurusDetayi,
  durusEkipmanlari: ArizaDurusDetayi,
  digerGiderHareketi: KayitKarti,
  kayit: KayitKarti,
};
