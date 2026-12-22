import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { message } from "antd";
import { useTranslation } from "react-i18next";
import IsEmriDrawer from "../../../../BakımVeArizaYonetimi/IsEmri/Update/EditDrawer";
import PeriyodikBakimDrawer from "../../../../BakımVeArizaYonetimi/PeriyodikBakimlar1/Update/EditDrawer";
import DurusModali from "../../../../MakineEkipman/DurusTakibi/Update/EditDrawer";
import EkipmanKarti from "../../../../MakineEkipman/MakineTanim/EkipmanListesi/EkipmanKarti/EkipmanKarti";
import HareketDetayiModali from "../../../../MakineEkipman/SayacHareketleri/components/HareketDetayiModali";
import "../../../../MakineEkipman/SayacHareketleri/sayacHareketleri.css";
import CikisFisiModali from "../../../../Malzeme&DepoYonetimi/CikisFisleri/Update/EditDrawer";
import MalzemeDrawer from "../../../../Malzeme&DepoYonetimi/MalzemeTanimlari/Update/EditDrawer";
import PersonelDrawer from "../../../../PersonelYonetimi/PersonelTanimlari/Update/EditDrawer";
import YakitDrawer from "../../../../YakitYonetimi/YakitGirisleri/Update/EditDrawer";
import { bakimSatiriGetir, personelSatiriGetir } from "../../yonetimPaneliServisi";

/**
 * Programin guncelleme ekranlari, kendi listelerindeki satirla (`selectedRow`) acilir. Cogu kaydi `key`'den kendisi yukler;
 * listesinden baska alan bekleyenlerde satiri `satirGetir` hazirlar.
 */
const GUNCELLEME_EKRANLARI = {
  "is-emri": { Ekran: IsEmriDrawer, satirGetir: ({ id, kod }) => ({ key: id, ISEMRI_NO: kod }) },
  yakit: { Ekran: YakitDrawer },
  stok: { Ekran: MalzemeDrawer },
  "stok-fis": { Ekran: CikisFisiModali },
  "stok-fis-detay": { Ekran: CikisFisiModali },
  durus: { Ekran: DurusModali, satirGetir: ({ id }) => ({ key: id, TB_MAKINE_DURUS_ID: id }) },
  "periyodik-bakim": { Ekran: PeriyodikBakimDrawer, satirGetir: ({ id }) => bakimSatiriGetir(id) },
  personel: { Ekran: PersonelDrawer, satirGetir: ({ id }) => personelSatiriGetir(id) },
};

function GuncellemeEkrani({ kayit, onKapat, onDegisti }) {
  const { t } = useTranslation();
  const [satir, setSatir] = useState(null);
  const { Ekran, satirGetir } = GUNCELLEME_EKRANLARI[kayit.tur];

  useEffect(() => {
    let iptal = false;
    Promise.resolve(satirGetir ? satirGetir(kayit) : { key: kayit.id })
      .then((sonuc) => {
        if (!sonuc) throw new Error(`${kayit.tur} kaydi bulunamadi: ${kayit.id}`);
        if (!iptal) setSatir(sonuc);
      })
      .catch((hata) => {
        if (iptal) return;
        console.error("Kayıt açılamadı:", hata);
        message.error(t("yonetimPaneli.detay.kayitAcilamadi"));
        onKapat();
      });
    return () => {
      iptal = true;
    };
  }, [kayit, satirGetir, onKapat, t]);

  return satir ? <Ekran selectedRow={satir} drawerVisible onDrawerClose={onKapat} onRefresh={onDegisti} /> : null;
}

const kayitSekli = PropTypes.shape({ tur: PropTypes.string.isRequired, id: PropTypes.number.isRequired, kod: PropTypes.string });

GuncellemeEkrani.propTypes = {
  kayit: kayitSekli.isRequired,
  onKapat: PropTypes.func.isRequired,
  onDegisti: PropTypes.func.isRequired,
};

/** Bu turdeki kaydin programda acilabilen bir ekrani var mi? */
export const kayitAcilabilirMi = (tur) => tur === "ekipman" || tur === "sayac" || tur in GUNCELLEME_EKRANLARI;

/** Detay tablosundaki mavi koda tiklaninca programdaki gercek kayit ekranini acar. Kayit degisirse `onDegisti` cagrilir. */
export default function KayitModali({ kayit, onKapat, onDegisti }) {
  if (kayit.tur === "ekipman") return <EkipmanKarti makineId={kayit.id} acik onKapat={onKapat} onKaydedildi={onDegisti} />;
  if (kayit.tur === "sayac") return <HareketDetayiModali readingId={kayit.id} onKapat={onKapat} />;
  return <GuncellemeEkrani kayit={kayit} onKapat={onKapat} onDegisti={onDegisti} />;
}

KayitModali.propTypes = {
  kayit: kayitSekli.isRequired,
  onKapat: PropTypes.func.isRequired,
  onDegisti: PropTypes.func.isRequired,
};
