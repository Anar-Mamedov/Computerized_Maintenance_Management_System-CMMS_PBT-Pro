import React, { useMemo, useState } from "react";
import { ConfigProvider, Dropdown, message } from "antd";
import { useTranslation } from "react-i18next";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "@fontsource/manrope/800.css";
import "./lokasyonlarDemo.css";
import AramaKutusu from "./components/AramaKutusu";
import BosDurum from "./components/BosDurum";
import LokasyonDetayi from "./components/LokasyonDetayi";
import LokasyonFormu from "./components/LokasyonFormu";
import LokasyonSatiri from "./components/LokasyonSatiri";
import SecimKutusu from "./components/SecimKutusu";
import SilmeOnayi from "./components/SilmeOnayi";
import { ArtiIkonu, CopIkonu, DaraltIkonu, GenisletIkonu, IndirIkonu, KalemIkonu, KlasorEkleIkonu, UcNoktaIkonu } from "./components/ikonlar";
import { lokasyonlariIndir } from "./csvAktar";
import { SAYI_KOLONLARI } from "./kolonlar";
import { TEMA, useAnaRenk } from "./tema";
import { ACIK_LOKASYONLAR, KAYITLAR, LOKASYONLAR } from "./veri/demoVeri";
import { agacSatirlari, altLokasyonHaritasi, bagliKayitVar, kayitAdetleri } from "./veri/lokasyonHesaplari";

/** Set'in, verilen kimliği eklenmiş ya da çıkarılmış kopyası. */
const kimlikAyarla = (kume, id, ekle) => {
  const yeni = new Set(kume);
  if (ekle) yeni.add(id);
  else yeni.delete(id);
  return yeni;
};

/**
 * GEÇİCİ sunum ekranı (PBT-83): omega-location-grove.lovable.app tasarımının birebir aktarımı. API kullanmaz; ekleme,
 * güncelleme ve silme yalnız bu ekranın belleğinde kalır, sayfa yenilenince demo verisi geri gelir. Gerçek ekran
 * LokasyonTanimlari'dır. Silmek için: bu klasör, App.jsx'teki /lokasyonlar rotası ve zemin ayarı, menuItems.jsx'teki
 * "Lokasyonlar" satırı ve çeviri dosyalarındaki lokasyonlarDemo.* anahtarları.
 */
export default function LokasyonlarDemo() {
  const { t } = useTranslation();
  const anaRenk = useAnaRenk();
  const [lokasyonlar, setLokasyonlar] = useState(LOKASYONLAR);
  const [arama, setArama] = useState("");
  const [acikIdler, setAcikIdler] = useState(() => new Set(ACIK_LOKASYONLAR));
  // Aramada eşleşen dallar açık gelir; burada yalnız kullanıcının kapattıkları tutulur.
  const [aramadaKapaliIdler, setAramadaKapaliIdler] = useState(() => new Set());
  const [seciliIdler, setSeciliIdler] = useState(() => new Set());
  const [form, setForm] = useState({ acik: false });
  const [detay, setDetay] = useState({ acik: false, sekme: "ekipman" });
  const [silme, setSilme] = useState({ acik: false, idler: [], adlar: [] });

  const aramaVar = arama.trim() !== "";
  const adetler = useMemo(() => kayitAdetleri(lokasyonlar, KAYITLAR), [lokasyonlar]);
  const satirlar = useMemo(
    () => agacSatirlari(lokasyonlar, arama, (id) => (aramaVar ? !aramadaKapaliIdler.has(id) : acikIdler.has(id))),
    [lokasyonlar, arama, aramaVar, aramadaKapaliIdler, acikIdler]
  );
  const gorunenSeciliAdedi = satirlar.filter(({ lokasyon }) => seciliIdler.has(lokasyon.id)).length;
  const hepsiSecili = satirlar.length > 0 && gorunenSeciliAdedi === satirlar.length;

  const formuKapat = () => setForm((onceki) => ({ ...onceki, acik: false }));
  const silmeyiKapat = () => setSilme((onceki) => ({ ...onceki, acik: false }));

  const acKapat = (id, acik) => {
    if (aramaVar) setAramadaKapaliIdler((onceki) => kimlikAyarla(onceki, id, acik));
    else setAcikIdler((onceki) => kimlikAyarla(onceki, id, !acik));
  };

  const tumunuGenislet = () => (aramaVar ? setAramadaKapaliIdler(new Set()) : setAcikIdler(new Set(lokasyonlar.map(({ id }) => id))));
  const tumunuDaralt = () => (aramaVar ? setAramadaKapaliIdler(new Set(lokasyonlar.map(({ id }) => id))) : setAcikIdler(new Set()));

  const gorunenleriSec = (secilsin) => setSeciliIdler((onceki) => satirlar.reduce((kume, { lokasyon }) => kimlikAyarla(kume, lokasyon.id, secilsin), onceki));

  const kaydet = (kayit) => {
    if (form.lokasyonId) {
      setLokasyonlar((onceki) => onceki.map((lokasyon) => (lokasyon.id === form.lokasyonId ? kayit : lokasyon)));
      message.success(t("lokasyonlarDemo.mesaj.guncellendi", { ad: kayit.ad }));
    } else {
      setLokasyonlar((onceki) => [...onceki, { ...kayit, id: `loc-${Date.now().toString(36)}` }]);
      if (kayit.ustId) setAcikIdler((onceki) => kimlikAyarla(onceki, kayit.ustId, true));
      message.success(t("lokasyonlarDemo.mesaj.kaydedildi", { ad: kayit.ad }));
    }
    formuKapat();
  };

  const silmeyiBaslat = (idler) => {
    const altlar = altLokasyonHaritasi(lokasyonlar);
    const silinemez = (id) => (altlar.get(id) ?? []).some((alt) => !idler.includes(alt.id)) || bagliKayitVar(KAYITLAR, id);
    const silinemeyenler = lokasyonlar.filter(({ id }) => idler.includes(id) && silinemez(id)).map(({ ad }) => ad);
    if (silinemeyenler.length > 0) message.error(t("lokasyonlarDemo.mesaj.silinemez", { adlar: silinemeyenler.join(", ") }));
    else setSilme({ acik: true, idler, adlar: lokasyonlar.filter(({ id }) => idler.includes(id)).map(({ ad }) => ad) });
  };

  const sil = () => {
    const kalir = (id) => !silme.idler.includes(id);
    setLokasyonlar((onceki) => onceki.filter(({ id }) => kalir(id)));
    setSeciliIdler((onceki) => new Set([...onceki].filter(kalir)));
    message.success(t("lokasyonlarDemo.mesaj.silindi", { adet: silme.idler.length }));
    silmeyiKapat();
  };

  const disaAktar = () =>
    lokasyonlariIndir({
      lokasyonlar: seciliIdler.size > 0 ? lokasyonlar.filter(({ id }) => seciliIdler.has(id)) : lokasyonlar,
      tumLokasyonlar: lokasyonlar,
      adetler,
      basliklar: [t("lokasyonlarDemo.lokasyonTanimi"), t("lokasyonlarDemo.ustLokasyon"), ...SAYI_KOLONLARI.map((kolon) => t(`lokasyonlarDemo.kolon.${kolon}`))],
    });

  /** Yeşil işlem düğmesinin (seçili kayıtlar) ve satır sağ tık menüsünün ortak öğeleri; tasarımda ikon boyları farklıdır. */
  const menuOgeleri = (idler, ikonSinifi) => {
    const tekId = idler.length === 1 ? idler[0] : null;
    return [
      {
        key: "guncelle",
        label: t("lokasyonlarDemo.kaydiGuncelle"),
        icon: <KalemIkonu className={ikonSinifi} />,
        disabled: !tekId,
        onClick: () => setForm({ acik: true, lokasyonId: tekId }),
      },
      {
        key: "altLokasyon",
        label: t("lokasyonlarDemo.menu.altLokasyonEkle"),
        icon: <KlasorEkleIkonu className={ikonSinifi} />,
        disabled: !tekId,
        onClick: () => setForm({ acik: true, ustId: tekId }),
      },
      {
        key: "sil",
        label: idler.length > 1 ? t("lokasyonlarDemo.menu.secilenleriSil", { adet: idler.length }) : t("lokasyonlarDemo.sil.sil"),
        icon: <CopIkonu className={ikonSinifi} />,
        disabled: idler.length === 0,
        danger: true,
        onClick: () => silmeyiBaslat(idler),
      },
      { type: "divider" },
      { key: "genislet", label: t("lokasyonlarDemo.menu.tumunuGenislet"), icon: <GenisletIkonu className={ikonSinifi} />, onClick: tumunuGenislet },
      { key: "daralt", label: t("lokasyonlarDemo.menu.tumunuDaralt"), icon: <DaraltIkonu className={ikonSinifi} />, onClick: tumunuDaralt },
      { type: "divider" },
      {
        key: "disaAktar",
        label: t(seciliIdler.size > 0 ? "lokasyonlarDemo.menu.secilenleriAktar" : "lokasyonlarDemo.menu.listeyiAktar"),
        icon: <IndirIkonu className={ikonSinifi} />,
        onClick: disaAktar,
      },
    ];
  };

  return (
    <ConfigProvider theme={TEMA}>
      <div className="ld-tokenlar pb-6" style={anaRenk}>
        <h1 className="sr-only">{t("lokasyonlarDemo.baslik")}</h1>
        <section className="rounded-lg border bg-(--ld-kart) p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <AramaKutusu
              deger={arama}
              onDegisti={(metin) => {
                setArama(metin);
                setAramadaKapaliIdler(new Set());
              }}
              ipucu={t("lokasyonlarDemo.aramaYap")}
              className="w-full max-w-64"
            />
            <div className="flex shrink-0 items-center gap-2">
              <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items: menuOgeleri([...seciliIdler], "h-4 w-4") }} overlayClassName="ld-tokenlar ld-menu">
                <button
                  type="button"
                  aria-label={t("lokasyonlarDemo.menu.baslik")}
                  className="grid h-9 w-9 place-items-center rounded-md bg-(--ld-basari-dolu) text-(--ld-ana-on) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ld-ana)"
                >
                  <UcNoktaIkonu className="h-4 w-4" />
                </button>
              </Dropdown>
              <button
                type="button"
                onClick={() => setForm({ acik: true })}
                className="flex h-9 items-center gap-1.5 rounded-md bg-(--ld-ana) px-4 font-bold text-(--ld-ana-on) hover:bg-(--ld-ana)/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ld-ana)"
              >
                <ArtiIkonu className="h-4 w-4" />
                {t("lokasyonlarDemo.ekle")}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead>
                <tr className="bg-(--ld-muted) text-xs font-bold">
                  <th className="w-10 py-3 pl-3 text-left">
                    <SecimKutusu
                      secili={hepsiSecili}
                      kismi={gorunenSeciliAdedi > 0 && !hepsiSecili}
                      disabled={satirlar.length === 0}
                      etiket={t("lokasyonlarDemo.tumunuSec")}
                      onDegisti={gorunenleriSec}
                    />
                  </th>
                  <th className="px-2 py-3 text-left">{t("lokasyonlarDemo.lokasyonTanimi")}</th>
                  {SAYI_KOLONLARI.map((kolon) => (
                    <th key={kolon} className="w-24 px-4 py-3 text-right whitespace-nowrap">
                      {t(`lokasyonlarDemo.kolon.${kolon}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {satirlar.map((satir) => {
                  const { id } = satir.lokasyon;
                  const secili = seciliIdler.has(id);
                  return (
                    <LokasyonSatiri
                      key={id}
                      satir={satir}
                      adetler={adetler.get(id)}
                      secili={secili}
                      menuOgeleri={menuOgeleri(secili ? [...seciliIdler] : [id], "h-3.5 w-3.5")}
                      onMenuAcildi={() => !secili && setSeciliIdler(new Set([id]))}
                      onSec={(secilsin) => setSeciliIdler((onceki) => kimlikAyarla(onceki, id, secilsin))}
                      onAcKapat={() => acKapat(id, satir.acik)}
                      onGuncelle={() => setForm({ acik: true, lokasyonId: id })}
                      onDetay={(sekme) => setDetay({ acik: true, lokasyonId: id, sekme })}
                    />
                  );
                })}
              </tbody>
            </table>
            {satirlar.length === 0 && <BosDurum mesaj={aramaVar ? t("lokasyonlarDemo.bulunamadi", { aranan: arama.trim() }) : t("lokasyonlarDemo.lokasyonYok")} />}
          </div>
          {seciliIdler.size > 0 && <p className="mt-3 text-xs text-(--ld-soluk)">{t("lokasyonlarDemo.secildi", { adet: seciliIdler.size })}</p>}
        </section>
      </div>

      <LokasyonFormu acik={form.acik} lokasyonlar={lokasyonlar} lokasyonId={form.lokasyonId} ustId={form.ustId} onKaydet={kaydet} onKapat={formuKapat} />
      <LokasyonDetayi
        acik={detay.acik}
        lokasyonlar={lokasyonlar}
        lokasyonId={detay.lokasyonId}
        sekme={detay.sekme}
        onSekme={(sekme) => setDetay((onceki) => ({ ...onceki, sekme }))}
        onKapat={() => setDetay((onceki) => ({ ...onceki, acik: false }))}
      />
      <SilmeOnayi acik={silme.acik} adlar={silme.adlar} onSil={sil} onKapat={silmeyiKapat} />
    </ConfigProvider>
  );
}
