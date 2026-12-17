import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Spin } from "antd";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import TasarimModali from "../../ortak/components/TasarimModali";
import BosDurum from "../../ortak/components/BosDurum";
import DurumRozeti from "../../ortak/components/DurumRozeti";
import useParaBirimi from "../../../../hooks/useParaBirimi";
import { aktifSozlesmeliFirmalariGetir, hataMetni, kartSozlesmeleriniGetir } from "../../ortak/firmaSozlesmeServisi";
import { bos, tarihMetni, tutarMetni } from "../../ortak/bicim";
import { firmaDetayYolu } from "../../FirmaTanimlari/firmaYollari";
import { sozlesmeDetayYolu } from "../../FirmaSozlesmeleri/sozlesmeYollari";
import { KPI_KARTLARI } from "../analizGovdesi";

/**
 * KPI kartına tıklanınca açılan liste (doküman 4.3): Aktif Sözleşmeli Firma kartı GetAktifSozlesmeliFirmalar'ı,
 * diğer dört kart KartTipi ile GetKartSozlesmeList'i aynı filtreyle çağırır.
 */
export default function KpiDetayModali({ kart, filtre, onKapat }) {
  const { t, i18n } = useTranslation();
  const paraBirimi = useParaBirimi();
  const [durum, setDurum] = useState({ kayitlar: [], toplam: 0, yukleniyor: false, hata: "" });
  const firmaKarti = kart === "FIRMA";

  useEffect(() => {
    if (!kart) return undefined;
    let iptal = false;
    setDurum({ kayitlar: [], toplam: 0, yukleniyor: true, hata: "" });
    const cagri = firmaKarti ? aktifSozlesmeliFirmalariGetir(filtre) : kartSozlesmeleriniGetir({ ...filtre, KartTipi: kart });
    cagri
      .then((yanit) => !iptal && setDurum({ kayitlar: yanit.data || [], toplam: yanit.total ?? (yanit.data || []).length, yukleniyor: false, hata: "" }))
      .catch((hata) => !iptal && setDurum({ kayitlar: [], toplam: 0, yukleniyor: false, hata: hataMetni(hata, t) }));
    return () => {
      iptal = true;
    };
  }, [kart, filtre, firmaKarti, t]);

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
              <Link to={firmaDetayYolu(firma.TB_CARI_ID, { sekme: "sozlesmeler", aktif: true })}>{firma.CAR_TANIM}</Link>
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
              <Link to={sozlesmeDetayYolu(sozlesme.TB_CARI_SOZLESME_ID)}>{sozlesme.CAS_TANIM}</Link>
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
      {durum.hata && <div className="fs-error-message fs-form-error">{durum.hata}</div>}
      <Spin spinning={durum.yukleniyor}>
        {!durum.yukleniyor && durum.kayitlar.length === 0 ? (
          <BosDurum baslik={t("firmaSozlesme.analiz.grupBos")} metin={t("firmaSozlesme.analiz.grupBosMetni")} />
        ) : (
          <div className="fs-drill-scroll">
            <table className="fs-drill-table">{firmaKarti ? firmaSatirlari() : sozlesmeSatirlari()}</table>
          </div>
        )}
      </Spin>
    </TasarimModali>
  );
}

KpiDetayModali.propTypes = {
  kart: PropTypes.oneOf([null, ...Object.keys(KPI_KARTLARI)]),
  filtre: PropTypes.object.isRequired,
  onKapat: PropTypes.func.isRequired,
};
