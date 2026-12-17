import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin, message } from "antd";
import { useTranslation } from "react-i18next";
import TasarimModali from "../../ortak/components/TasarimModali";
import BosDurum from "../../ortak/components/BosDurum";
import useKayitDrawer from "../../ortak/useKayitDrawer";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { aktifSozlesmeliFirmalariGetir, hataMetni, kartSozlesmeleriniGetir } from "../../ortak/firmaSozlesmeServisi";
import { bos, tarihMetni, tutarMetni } from "../../ortak/bicim";
import FirmaDrawer from "../../FirmaTanimlari/Detay/FirmaDrawer";
import SozlesmeDrawer from "../../FirmaSozlesmeleri/Detay/SozlesmeDrawer";
import { KPI_KARTLARI } from "../analizGovdesi";

/**
 * KPI kartına tıklanınca açılan liste (doküman 4.3): Aktif Sözleşmeli Firma kartı GetAktifSozlesmeliFirmalar'ı,
 * diğer dört kart KartTipi ile GetKartSozlesmeList'i aynı filtreyle çağırır. Firma ve sözleşme adı, pencerenin üstünde
 * firma / sözleşme drawer'ını açar; orada kaydedilince hem bu liste hem analiz yenilenir.
 */
export default function KpiDetayModali({ kart, filtre, onKapat, onKayitDegisti }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useParaBirimi();
  const [durum, setDurum] = useState({ kayitlar: [], toplam: 0, yukleniyor: false });
  const firmaKarti = kart === "FIRMA";
  const [yenileme, setYenileme] = useState(0);
  const firmaDrawer = useKayitDrawer();
  const sozlesmeDrawer = useKayitDrawer();

  const kayitDegisti = () => {
    setYenileme((sayac) => sayac + 1);
    onKayitDegisti();
  };

  useEffect(() => {
    if (!kart) return undefined;
    let iptal = false;
    setDurum({ kayitlar: [], toplam: 0, yukleniyor: true });
    const cagri = firmaKarti ? aktifSozlesmeliFirmalariGetir(filtre) : kartSozlesmeleriniGetir({ ...filtre, KartTipi: kart });
    cagri
      .then((yanit) => !iptal && setDurum({ kayitlar: yanit.data || [], toplam: yanit.total ?? (yanit.data || []).length, yukleniyor: false }))
      .catch((hata) => {
        if (iptal) return;
        setDurum({ kayitlar: [], toplam: 0, yukleniyor: false });
        message.error(hataMetni(hata, t));
      });
    return () => {
      iptal = true;
    };
  }, [kart, filtre, firmaKarti, yenileme, t]);

  const firmaSatirlari = () => (
    <>
      <thead>
        <tr>
          <th>{t("firmaSozlesme.sozlesme.firma")}</th>
          <th>{t("firmaSozlesme.firma.firmaKodu")}</th>
          <th>{t("firmaSozlesme.firma.aktifSozlesme")}</th>
        </tr>
      </thead>
      <tbody>
        {durum.kayitlar.map((firma, sira) => (
          <tr key={`${firma.TB_CARI_ID}-${sira}`}>
            <td>
              <button
                type="button"
                className="fs-link-button"
                onClick={() => firmaDrawer.ac({ firmaId: firma.TB_CARI_ID, baslangicSekmesi: "sozlesmeler", yalnizAktifSozlesmeler: true })}
              >
                {firma.CAR_TANIM}
              </button>
            </td>
            <td>{bos(firma.CAR_KOD)}</td>
            <td>{firma.AKTIF_SOZLESME_SAYISI}</td>
          </tr>
        ))}
      </tbody>
    </>
  );

  const sozlesmeSatirlari = () => (
    <>
      <thead>
        <tr>
          <th>{t("firmaSozlesme.analiz.sozlesme")}</th>
          <th>{t("firmaSozlesme.sozlesme.firma")}</th>
          <th>{t("firmaSozlesme.analiz.bedel")}</th>
          <th>{t("firmaSozlesme.durum.baslik")}</th>
          <th>{t("firmaSozlesme.sozlesme.bitis")}</th>
        </tr>
      </thead>
      <tbody>
        {durum.kayitlar.map((sozlesme, sira) => (
          <tr key={`${sozlesme.TB_CARI_SOZLESME_ID}-${sira}`}>
            <td>
              <button type="button" className="fs-link-button" onClick={() => sozlesmeDrawer.ac({ sozlesmeId: sozlesme.TB_CARI_SOZLESME_ID })}>
                {sozlesme.CAS_TANIM}
              </button>
              <small>{bos(sozlesme.CAS_SOZLESME_NO)}</small>
            </td>
            <td>{bos(sozlesme.FIRMA_TANIM)}</td>
            <td className="fs-money-cell">
              {tutarMetni(sozlesme.CAS_SOZLESME_BEDELI, i18n.language)} <span>{paraBirimi}</span>
            </td>
            <td>
              <DurumRozeti deger={sozlesme.DURUM} />
            </td>
            <td>{tarihMetni(sozlesme.CAS_BITIS_TARIH, i18n.language)}</td>
          </tr>
        ))}
      </tbody>
    </>
  );

  return (
    <TasarimModali
      acik={Boolean(kart)}
      baslik={kart ? t(`firmaSozlesme.analiz.kart.${KPI_KARTLARI[kart]}`) : ""}
      aciklama={t("firmaSozlesme.analiz.kayitSayisi", { sayi: durum.toplam })}
      onKapat={onKapat}
    >
      <Spin spinning={durum.yukleniyor}>
        {!durum.yukleniyor && durum.kayitlar.length === 0 ? (
          <BosDurum baslik={t("firmaSozlesme.analiz.grupBos")} metin={t("firmaSozlesme.analiz.grupBosMetni")} />
        ) : (
          <div className="fs-drill-scroll">
            <table className="fs-drill-table">{firmaKarti ? firmaSatirlari() : sozlesmeSatirlari()}</table>
          </div>
        )}
      </Spin>
      {/* Drawer'lar pencerenin içinde durur; antd onları pencerenin üstünde açar. */}
      <FirmaDrawer key={`firma-${firmaDrawer.anahtar}`} acik={firmaDrawer.acik} {...firmaDrawer.secenekler} onKapat={firmaDrawer.kapat} onKaydedildi={kayitDegisti} />
      <SozlesmeDrawer key={`sozlesme-${sozlesmeDrawer.anahtar}`} acik={sozlesmeDrawer.acik} {...sozlesmeDrawer.secenekler} onKapat={sozlesmeDrawer.kapat} onKaydedildi={kayitDegisti} />
    </TasarimModali>
  );
}

KpiDetayModali.propTypes = {
  kart: PropTypes.oneOf([null, ...Object.keys(KPI_KARTLARI)]),
  filtre: PropTypes.object.isRequired,
  onKapat: PropTypes.func.isRequired,
  onKayitDegisti: PropTypes.func.isRequired,
};
