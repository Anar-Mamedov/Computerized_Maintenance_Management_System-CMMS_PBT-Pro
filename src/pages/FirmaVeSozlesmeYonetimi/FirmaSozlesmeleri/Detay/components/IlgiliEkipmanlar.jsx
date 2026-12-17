import React, { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Table, message } from "antd";
import { useTranslation } from "react-i18next";
import { LuPlus, LuTrash2 } from "react-icons/lu";
import MakineTablo from "../../../../../utils/components/Machina/MakineTablo";
import BosDurum from "../../../ortak/components/BosDurum";
import OnayModali from "../../../ortak/components/OnayModali";
import { bos } from "../../../ortak/bicim";
import { ekipmanEkle, ekipmanlariCikar, ekipmanlariGetir, hataMetni } from "../../../ortak/firmaSozlesmeServisi";

/**
 * İlgili Ekipmanlar sekmesi: sözleşmeye bağlı makineler. Ekleme genel ekipman seçim penceresiyle (çoklu seçim)
 * AddSozlesmeEkipman, çıkarma DeleteSozlesmeEkipman (TB_SOZLEME_MAKINE_ID listesi) ile yapılır.
 */
export default function IlgiliEkipmanlar({ sozlesmeId, onSayiDegisti }) {
  const { t } = useTranslation();
  const [satirlar, setSatirlar] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [seciciAcik, setSeciciAcik] = useState(false);
  const [seciliAnahtarlar, setSeciliAnahtarlar] = useState([]);
  const [cikarOnayi, setCikarOnayi] = useState(false);
  const [uyari, setUyari] = useState("");

  const getir = useCallback(async () => {
    setYukleniyor(true);
    try {
      const yanit = await ekipmanlariGetir(sozlesmeId);
      const liste = (yanit.data || []).map((satir, sira) => ({ ...satir, clientKey: `${satir.TB_SOZLEME_MAKINE_ID}-${sira}` }));
      setSatirlar(liste);
      setSeciliAnahtarlar([]);
      onSayiDegisti(liste.length);
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setYukleniyor(false);
    }
  }, [sozlesmeId, onSayiDegisti, t]);

  useEffect(() => {
    getir();
  }, [getir]);

  const ekle = async (secilenMakineler) => {
    setSeciciAcik(false);
    const makineIds = secilenMakineler.map((makine) => makine.TB_MAKINE_ID ?? makine.key).filter(Boolean);
    if (makineIds.length === 0) return;
    try {
      const sonuc = await ekipmanEkle(sozlesmeId, makineIds);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      setUyari("");
      await getir();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    }
  };

  const seciliIdler = satirlar.filter((satir) => seciliAnahtarlar.includes(satir.clientKey)).map((satir) => satir.TB_SOZLEME_MAKINE_ID);

  const cikar = async () => {
    try {
      const sonuc = await ekipmanlariCikar(seciliIdler);
      message.success(sonuc.status || t("firmaSozlesme.islemBasarili"));
      setUyari("");
      await getir();
    } catch (hata) {
      setUyari(hataMetni(hata, t));
    } finally {
      setCikarOnayi(false);
    }
  };

  const kolonlar = useMemo(
    () => [
      { key: "kod", width: 120, title: t("firmaSozlesme.sozlesme.ekipmanKodu"), render: (_, satir) => bos(satir.MKN_KOD) },
      { key: "tanim", width: 220, title: t("firmaSozlesme.sozlesme.ekipmanTanimi"), render: (_, satir) => bos(satir.MKN_TANIM) },
      { key: "lokasyon", width: 150, title: t("firmaSozlesme.lokasyon"), render: (_, satir) => bos(satir.LOKASYON) },
      { key: "atolye", width: 180, title: t("firmaSozlesme.sozlesme.atolye"), render: (_, satir) => bos(satir.ATOLYE) },
      { key: "seriNo", width: 140, title: t("firmaSozlesme.sozlesme.seriNo"), render: (_, satir) => bos(satir.MKN_SERI_NO) },
    ],
    [t]
  );

  return (
    <>
      <div className="fs-section-heading">
        <div>
          <h3>{t("firmaSozlesme.sozlesme.sekme.ekipmanlar")}</h3>
          <p>{t("firmaSozlesme.sozlesme.ekipmanlarAciklama")}</p>
        </div>
        <div className="fs-toolbar-actions">
          {seciliIdler.length > 0 && (
            <button type="button" className="fs-button fs-danger-button" onClick={() => setCikarOnayi(true)}>
              <LuTrash2 size={15} />
              {t("firmaSozlesme.sozlesme.secilenleriCikar", { sayi: seciliIdler.length })}
            </button>
          )}
          <button type="button" className="fs-button fs-primary" onClick={() => setSeciciAcik(true)}>
            <LuPlus size={15} />
            {t("firmaSozlesme.sozlesme.ekipmanEkle")}
          </button>
        </div>
      </div>
      {uyari && (
        <div role="alert" className="fs-error-message fs-form-error">
          {uyari}
        </div>
      )}
      {!yukleniyor && satirlar.length === 0 ? (
        <BosDurum baslik={t("firmaSozlesme.sozlesme.ekipmanYok")} metin={t("firmaSozlesme.sozlesme.ekipmanYokMetni")} />
      ) : (
        <Table
          className="fs-records-table fs-records-table--sik"
          rowKey="clientKey"
          columns={kolonlar}
          dataSource={satirlar}
          loading={yukleniyor}
          pagination={false}
          tableLayout="fixed"
          scroll={{ x: 846 }}
          rowSelection={{ columnWidth: 36, selectedRowKeys: seciliAnahtarlar, onChange: setSeciliAnahtarlar }}
        />
      )}
      <MakineTablo hideHeader suppressFormFields selectionType="checkbox" controlledOpen={seciciAcik} onControlledOk={ekle} onControlledCancel={() => setSeciciAcik(false)} />
      <OnayModali
        acik={cikarOnayi}
        baslik={t("firmaSozlesme.sozlesme.ekipmanCikarBaslik")}
        metin={t("firmaSozlesme.sozlesme.ekipmanCikarMetni", { sayi: seciliIdler.length })}
        onayMetni={t("firmaSozlesme.sozlesme.cikar")}
        onOnay={cikar}
        onKapat={() => setCikarOnayi(false)}
      />
    </>
  );
}

IlgiliEkipmanlar.propTypes = { sozlesmeId: PropTypes.number.isRequired, onSayiDegisti: PropTypes.func.isRequired };
