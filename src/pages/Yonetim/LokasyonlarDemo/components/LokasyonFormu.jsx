import React, { useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Drawer, Select, Switch } from "antd";
import { useTranslation } from "react-i18next";
import { KAYITLAR, LOKASYON_TIPLERI } from "../veri/demoVeri";
import { altAgacKimlikleri, kucukHarf } from "../veri/lokasyonHesaplari";
import { useAnaRenk } from "../tema";
import Dugme from "./Dugme";
import { AsagiOkIkonu, KapatIkonu, OnayIkonu } from "./ikonlar";

const GIRIS_SINIFI =
  "w-full rounded-md border border-(--ld-input) bg-transparent px-3 text-sm shadow-sm transition-colors focus-visible:ring-1 focus-visible:ring-(--ld-ana) focus-visible:outline-hidden";
const EPOSTA_KURALI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Seçim kutularında "seçilmedi" seçeneğinin değeri. */
const YOK = "";

const DRAWER_STILLERI = { body: { padding: 0 }, mask: { background: "rgba(0, 0, 0, 0.8)" } };

const bosLokasyon = (ustId) => ({
  ad: "",
  ustId,
  aktif: true,
  tip: "Saha",
  masrafMerkezi: "",
  yonetici: "",
  bina: "",
  kat: "",
  malzemeDepo: "",
  eposta: "",
  aciklama: "",
});

function Alan({ etiket, zorunlu = false, hata, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-xs font-semibold text-(--ld-soluk)">
        {etiket} {zorunlu && <span className="text-(--ld-ana)">*</span>}
      </label>
      {children}
      {hata && (
        <p role="alert" className="mt-1 text-xs text-(--ld-tehlike)">
          {hata}
        </p>
      )}
    </div>
  );
}

Alan.propTypes = {
  etiket: PropTypes.string.isRequired,
  zorunlu: PropTypes.bool,
  hata: PropTypes.string,
  htmlFor: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

function Secim({ id, deger, secenekler, onDegisti }) {
  return (
    <Select
      id={id}
      className="ld-secim w-full"
      popupClassName="ld-tokenlar ld-secim-acilir"
      value={deger}
      onChange={onDegisti}
      options={secenekler}
      suffixIcon={<AsagiOkIkonu className="h-4 w-4 text-(--ld-on) opacity-50" />}
      menuItemSelectedIcon={<OnayIkonu className="h-4 w-4" />}
    />
  );
}

Secim.propTypes = {
  id: PropTypes.string.isRequired,
  deger: PropTypes.string.isRequired,
  secenekler: PropTypes.arrayOf(PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })).isRequired,
  onDegisti: PropTypes.func.isRequired,
};

function FormIcerigi({ lokasyonlar, lokasyon, ustId, onKaydet, onKapat }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(lokasyon ?? bosLokasyon(ustId));
  const [hatalar, setHatalar] = useState({});

  /** Bir lokasyon kendisinin ya da alt lokasyonunun altına taşınamaz. */
  const ustLokasyonSecenekleri = useMemo(() => {
    const haric = lokasyon ? altAgacKimlikleri(lokasyonlar, lokasyon.id) : new Set();
    const uygunlar = lokasyonlar.filter(({ id }) => !haric.has(id)).map(({ id, ad }) => ({ value: id, label: ad }));
    return [{ value: YOK, label: t("lokasyonlarDemo.form.anaLokasyonYok") }, ...uygunlar];
  }, [lokasyonlar, lokasyon, t]);

  const depoSecenekleri = [{ value: YOK, label: t("lokasyonlarDemo.form.secilmedi") }, ...KAYITLAR.depolar.map(({ id, kod, ad }) => ({ value: id, label: `${kod} - ${ad}` }))];

  const degistir = (alan, deger) => setForm((onceki) => ({ ...onceki, [alan]: deger }));

  const metinGirisi = (alan, maxLength, tip = "text") => (
    <input
      id={`ld-${alan}`}
      type={tip}
      value={form[alan]}
      onChange={(olay) => degistir(alan, olay.target.value)}
      aria-invalid={Boolean(hatalar[alan])}
      maxLength={maxLength}
      className={`h-9 py-1 ${GIRIS_SINIFI}`}
    />
  );

  const hatalariBul = (ad, eposta) => {
    const bulunan = {};
    const ayniAdli = lokasyonlar.some((diger) => diger.id !== lokasyon?.id && diger.ustId === form.ustId && kucukHarf(diger.ad) === kucukHarf(ad));
    if (ad === "") bulunan.ad = t("lokasyonlarDemo.form.adZorunlu");
    else if (ayniAdli) bulunan.ad = t("lokasyonlarDemo.form.ayniAd");
    if (eposta !== "" && !EPOSTA_KURALI.test(eposta)) bulunan.eposta = t("lokasyonlarDemo.form.epostaGecersiz");
    return bulunan;
  };

  const gonder = (olay) => {
    olay.preventDefault();
    const ad = form.ad.trim();
    const eposta = form.eposta.trim();
    const bulunan = hatalariBul(ad, eposta);
    setHatalar(bulunan);
    if (Object.keys(bulunan).length === 0) onKaydet({ ...form, ad, eposta });
  };

  return (
    <div className="flex h-full flex-col border-l">
      <div className="relative flex flex-col gap-2 border-b px-6 py-4">
        <h2 className="text-base font-semibold">{t(lokasyon ? "lokasyonlarDemo.kaydiGuncelle" : "lokasyonlarDemo.form.yeniLokasyon")}</h2>
        <p className="text-xs text-(--ld-soluk)">{t(lokasyon ? "lokasyonlarDemo.form.guncelleAciklama" : "lokasyonlarDemo.form.yeniAciklama")}</p>
        <button
          type="button"
          onClick={onKapat}
          aria-label={t("lokasyonlarDemo.kapat")}
          className="absolute top-4 right-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-(--ld-ana) focus-visible:ring-offset-2 focus-visible:outline-hidden"
        >
          <KapatIkonu className="h-4 w-4" />
        </button>
      </div>
      <form onSubmit={gonder} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <Alan etiket={t("lokasyonlarDemo.lokasyonTanimi")} zorunlu hata={hatalar.ad} htmlFor="ld-ad">
            {metinGirisi("ad", 120)}
          </Alan>
          <div className="flex items-center justify-between rounded-md border px-3 py-2">
            <label htmlFor="ld-aktif" className="font-semibold">
              {t("lokasyonlarDemo.aktif")}
            </label>
            <Switch id="ld-aktif" checked={form.aktif} onChange={(deger) => degistir("aktif", deger)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Alan etiket={t("lokasyonlarDemo.form.tip")} htmlFor="ld-tip">
              <Secim id="ld-tip" deger={form.tip} secenekler={LOKASYON_TIPLERI.map((tip) => ({ value: tip, label: tip }))} onDegisti={(deger) => degistir("tip", deger)} />
            </Alan>
            <Alan etiket={t("lokasyonlarDemo.form.masrafMerkezi")} htmlFor="ld-masrafMerkezi">
              {metinGirisi("masrafMerkezi", 40)}
            </Alan>
          </div>
          <Alan etiket={t("lokasyonlarDemo.form.yonetici")} htmlFor="ld-yonetici">
            {metinGirisi("yonetici", 80)}
          </Alan>
          <Alan etiket={t("lokasyonlarDemo.form.anaLokasyon")} htmlFor="ld-ustId">
            <Secim id="ld-ustId" deger={form.ustId ?? YOK} secenekler={ustLokasyonSecenekleri} onDegisti={(deger) => degistir("ustId", deger === YOK ? null : deger)} />
          </Alan>
          <div className="grid grid-cols-2 gap-3">
            <Alan etiket={t("lokasyonlarDemo.form.bina")} htmlFor="ld-bina">
              {metinGirisi("bina", 60)}
            </Alan>
            <Alan etiket={t("lokasyonlarDemo.form.kat")} htmlFor="ld-kat">
              {metinGirisi("kat", 20)}
            </Alan>
          </div>
          <Alan etiket={t("lokasyonlarDemo.form.malzemeDepo")} htmlFor="ld-malzemeDepo">
            <Secim id="ld-malzemeDepo" deger={form.malzemeDepo} secenekler={depoSecenekleri} onDegisti={(deger) => degistir("malzemeDepo", deger)} />
          </Alan>
          <Alan etiket={t("lokasyonlarDemo.form.eposta")} hata={hatalar.eposta} htmlFor="ld-eposta">
            {metinGirisi("eposta", 120, "email")}
          </Alan>
          <Alan etiket={t("lokasyonlarDemo.form.aciklama")} htmlFor="ld-aciklama">
            <textarea
              id="ld-aciklama"
              rows={3}
              value={form.aciklama}
              onChange={(olay) => degistir("aciklama", olay.target.value)}
              maxLength={500}
              className={`flex min-h-[60px] py-2 ${GIRIS_SINIFI}`}
            />
          </Alan>
        </div>
        <div className="flex shrink-0 justify-end gap-2 border-t px-6 py-3">
          <Dugme tur="cerceveli" onClick={onKapat}>
            {t("lokasyonlarDemo.iptal")}
          </Dugme>
          <Dugme submit>{t(lokasyon ? "lokasyonlarDemo.form.guncelle" : "lokasyonlarDemo.form.kaydet")}</Dugme>
        </div>
      </form>
    </div>
  );
}

FormIcerigi.propTypes = {
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  lokasyon: PropTypes.object,
  ustId: PropTypes.string,
  onKaydet: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};

/** Sağdan açılan ekleme / güncelleme formu. `lokasyonId` verilirse o kaydı günceller, yoksa `ustId` altına yeni kayıt açar. */
export default function LokasyonFormu({ acik, lokasyonlar, lokasyonId = null, ustId = null, onKaydet, onKapat }) {
  const anaRenk = useAnaRenk();
  return (
    <Drawer rootClassName="ld-tokenlar" rootStyle={anaRenk} styles={DRAWER_STILLERI} width="min(448px, 100%)" closable={false} destroyOnClose open={acik} onClose={onKapat}>
      <FormIcerigi lokasyonlar={lokasyonlar} lokasyon={lokasyonlar.find(({ id }) => id === lokasyonId)} ustId={ustId} onKaydet={onKaydet} onKapat={onKapat} />
    </Drawer>
  );
}

LokasyonFormu.propTypes = {
  acik: PropTypes.bool.isRequired,
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  lokasyonId: PropTypes.string,
  ustId: PropTypes.string,
  onKaydet: PropTypes.func.isRequired,
  onKapat: PropTypes.func.isRequired,
};
