import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Checkbox, Table } from "antd";
import { useTranslation } from "react-i18next";
import { LuPlus } from "react-icons/lu";
import BosDurum from "../../../ortak/components/BosDurum";
import { firmaSozlesmeleriniGetir, hataMetni } from "../../../ortak/firmaSozlesmeServisi";
import useFirmaSozlesmeKolonlari from "./useFirmaSozlesmeKolonlari";
import SozlesmeBaglaModali from "./SozlesmeBaglaModali";

/**
 * Firma Sözleşmeleri sekmesi: firmaya bağlı sözleşmeler (GetFirmaSozlesmeList, "Yalnız aktif" filtresiyle) ve
 * "+ Sözleşme Ekle" ile firması boş olan sözleşmelerin bu firmaya bağlanması.
 */
export default function FirmaSozlesmeleri({ firmaId, firmaAktif, baslangictaYalnizAktif, onBaglandi }) {
  const { t } = useTranslation();
  const [yalnizAktif, setYalnizAktif] = useState(baslangictaYalnizAktif);
  const [durum, setDurum] = useState({ satirlar: [], yukleniyor: false, hata: "" });
  const [yenileme, setYenileme] = useState(0);
  const [modalAcik, setModalAcik] = useState(false);
  const kolonlar = useFirmaSozlesmeKolonlari();

  useEffect(() => {
    if (!firmaId) return undefined;
    let iptal = false;
    setDurum((onceki) => ({ ...onceki, yukleniyor: true }));
    firmaSozlesmeleriniGetir(firmaId, yalnizAktif)
      .then((yanit) => !iptal && setDurum({ satirlar: yanit.data || [], yukleniyor: false, hata: "" }))
      .catch((hata) => !iptal && setDurum({ satirlar: [], yukleniyor: false, hata: hataMetni(hata, t) }));
    return () => {
      iptal = true;
    };
  }, [firmaId, yalnizAktif, yenileme, t]);

  const satirlar = useMemo(() => durum.satirlar.map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_CARI_SOZLESME_ID}-${sira}` })), [durum.satirlar]);

  if (!firmaId) return <BosDurum baslik={t("firmaSozlesme.onceKaydedin")} metin={t("firmaSozlesme.onceKaydedinMetni")} />;

  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.firma.firmaSozlesmeleri")}</h3>
          <p>{t("firmaSozlesme.firma.firmaSozlesmeleriAciklama")}</p>
        </div>
        <div className="fs-toolbar-actions">
          <Checkbox className="fs-check-field" checked={yalnizAktif} onChange={(olay) => setYalnizAktif(olay.target.checked)}>
            {t("firmaSozlesme.firma.yalnizAktif")}
          </Checkbox>
          {firmaAktif && (
            <button type="button" className="fs-button fs-primary" onClick={() => setModalAcik(true)}>
              <LuPlus size={15} />
              {t("firmaSozlesme.firma.sozlesmeEkle")}
            </button>
          )}
        </div>
      </div>
      {durum.hata && <div className="fs-error-message fs-form-error">{durum.hata}</div>}
      {!durum.yukleniyor && satirlar.length === 0 ? (
        <BosDurum
          baslik={t("firmaSozlesme.firma.sozlesmeYok")}
          metin={yalnizAktif ? t("firmaSozlesme.firma.sozlesmeYokAktifMetni") : t("firmaSozlesme.firma.sozlesmeYokMetni")}
        />
      ) : (
        <Table className="fs-records-table" rowKey="clientKey" columns={kolonlar} dataSource={satirlar} loading={durum.yukleniyor} pagination={false} tableLayout="fixed" scroll={{ x: 800 }} />
      )}
      <SozlesmeBaglaModali
        acik={modalAcik}
        firmaId={firmaId}
        onKapat={() => setModalAcik(false)}
        onBaglandi={(sayi) => {
          setModalAcik(false);
          setYenileme((sayac) => sayac + 1);
          onBaglandi(sayi);
        }}
      />
    </>
  );
}

FirmaSozlesmeleri.propTypes = {
  firmaId: PropTypes.number,
  firmaAktif: PropTypes.bool.isRequired,
  baslangictaYalnizAktif: PropTypes.bool.isRequired,
  onBaglandi: PropTypes.func.isRequired,
};
