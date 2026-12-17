import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Table, message } from "antd";
import { useTranslation } from "react-i18next";
import TasarimModali from "../../../ortak/components/TasarimModali";
import Sayfalama from "../../../ortak/components/Sayfalama";
import { SAYFA_BOYUTLARI } from "../../../ortak/sabitler";
import BosDurum from "../../../ortak/components/BosDurum";
import { firmaSozlesmeleriniGetir, hataMetni, sozlesmeListesiGetir, sozlesmeleriFirmayaBagla } from "../../../ortak/firmaSozlesmeServisi";
import useFirmaSozlesmeKolonlari from "./useFirmaSozlesmeKolonlari";

/**
 * "+ Sözleşme Ekle" penceresi (doküman 1.8, iki adım): firması boş olan ve bu firmada zaten bulunmayan
 * sözleşmeler (GetSozlesmeList SadeceBostaOlanlar + ExcludeIds) listelenir; seçilenler BaglaFirma ile bağlanır.
 */
export default function SozlesmeBaglaModali({ acik, firmaId, onKapat, onBaglandi }) {
  const { t } = useTranslation();
  const [haricIdler, setHaricIdler] = useState(null);
  const [sayfa, setSayfa] = useState(1);
  const [sayfaBoyutu, setSayfaBoyutu] = useState(SAYFA_BOYUTLARI[0]);
  const [durum, setDurum] = useState({ satirlar: [], toplam: 0, yukleniyor: false, hata: "" });
  const [seciliAnahtarlar, setSeciliAnahtarlar] = useState([]);
  const [baglaniyor, setBaglaniyor] = useState(false);
  const kolonlar = useFirmaSozlesmeKolonlari({ baglantili: false });

  // Pencere her açıldığında firmanın mevcut sözleşmeleri (ExcludeIds) yeniden alınır, seçim ve sayfa sıfırlanır.
  useEffect(() => {
    if (!acik) return undefined;
    let iptal = false;
    setHaricIdler(null);
    setSayfa(1);
    setSeciliAnahtarlar([]);
    firmaSozlesmeleriniGetir(firmaId, false)
      .then((yanit) => !iptal && setHaricIdler((yanit.data || []).map((satir) => satir.TB_CARI_SOZLESME_ID)))
      .catch(() => !iptal && setHaricIdler([]));
    return () => {
      iptal = true;
    };
  }, [acik, firmaId]);

  useEffect(() => {
    if (!acik || haricIdler === null) return undefined;
    let iptal = false;
    setDurum((onceki) => ({ ...onceki, yukleniyor: true }));
    sozlesmeListesiGetir({ SadeceBostaOlanlar: true, ExcludeIds: haricIdler, Page: sayfa, PageSize: sayfaBoyutu })
      .then((yanit) => !iptal && setDurum({ satirlar: yanit.data || [], toplam: yanit.pagination?.TotalRecords ?? 0, yukleniyor: false, hata: "" }))
      .catch((hata) => !iptal && setDurum({ satirlar: [], toplam: 0, yukleniyor: false, hata: hataMetni(hata, t) }));
    return () => {
      iptal = true;
    };
  }, [acik, haricIdler, sayfa, sayfaBoyutu, t]);

  const satirlar = useMemo(() => durum.satirlar.map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_CARI_SOZLESME_ID}-${sira}` })), [durum.satirlar]);
  const seciliIdler = satirlar.filter((satir) => seciliAnahtarlar.includes(satir.clientKey)).map((satir) => satir.TB_CARI_SOZLESME_ID);

  const bagla = async () => {
    setBaglaniyor(true);
    try {
      const sonuc = await sozlesmeleriFirmayaBagla(firmaId, seciliIdler);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      onBaglandi(seciliIdler.length);
    } catch (hata) {
      setDurum((onceki) => ({ ...onceki, hata: hataMetni(hata, t) }));
    } finally {
      setBaglaniyor(false);
    }
  };

  return (
    <TasarimModali acik={acik} baslik={t("firmaSozlesme.firma.sozlesmeEkle")} aciklama={t("firmaSozlesme.firma.sozlesmeEkleAciklama")} onKapat={onKapat}>
      {durum.hata && <div className="fs-error-message fs-form-error">{durum.hata}</div>}
      {!durum.yukleniyor && haricIdler !== null && satirlar.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.firma.bostaSozlesmeYok")} metin={t("firmaSozlesme.firma.bostaSozlesmeYokMetni")} />
      ) : (
        <div className="fs-surface">
          <Table
            className="fs-records-table fs-records-table--sik"
            rowKey="clientKey"
            columns={kolonlar}
            dataSource={satirlar}
            loading={durum.yukleniyor || haricIdler === null}
            pagination={false}
            tableLayout="fixed"
            scroll={{ x: 800 }}
            rowSelection={{ columnWidth: 36, selectedRowKeys: seciliAnahtarlar, onChange: setSeciliAnahtarlar }}
          />
          <Sayfalama
            sayfa={sayfa}
            sayfaBoyutu={sayfaBoyutu}
            toplam={durum.toplam}
            seciliSayisi={seciliIdler.length}
            onSayfa={(yeni) => {
              setSeciliAnahtarlar([]);
              setSayfa(yeni);
            }}
            onSayfaBoyutu={(boyut) => {
              setSeciliAnahtarlar([]);
              setSayfa(1);
              setSayfaBoyutu(boyut);
            }}
          />
        </div>
      )}
      <div className="fs-toolbar-actions fs-modal-footer">
        <button type="button" className="fs-button" onClick={onKapat}>
          {t("firmaSozlesme.vazgec")}
        </button>
        <button type="button" className="fs-button fs-primary" onClick={bagla} disabled={seciliIdler.length === 0 || baglaniyor}>
          {t("firmaSozlesme.firma.secilenleriBagla", { sayi: seciliIdler.length })}
        </button>
      </div>
    </TasarimModali>
  );
}

SozlesmeBaglaModali.propTypes = {
  acik: PropTypes.bool.isRequired,
  firmaId: PropTypes.number.isRequired,
  onKapat: PropTypes.func.isRequired,
  onBaglandi: PropTypes.func.isRequired,
};
