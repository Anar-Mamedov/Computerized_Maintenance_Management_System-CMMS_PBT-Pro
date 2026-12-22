import React from "react";
import PropTypes from "prop-types";
import { Select } from "antd";
import { useTranslation } from "react-i18next";
import { LuFilter, LuInfo, LuList } from "react-icons/lu";
import { CerceveliDugme } from "./detayOrtak";
import useDetayBicim from "./useDetayBicim";
import useGecikmeliGirdi from "./useGecikmeliGirdi";

/** Backend'in bosta / atil sayarken kullandigi varsayilan esik; kutu bosken ipucu olarak gosterilir. */
const VARSAYILAN_ATIL_ESIGI = 7;

/** OperasyonelDurum degeri -> ceviri anahtari (`yonetimPaneli.detay.kullanimDurumu.<ad>`). */
const DURUMLAR = { CALISAN: "calisiyor", BOSTA: "atil", BAKIMDA: "bakimda" };

/** Tiklaninca listeyi suzen ozet kartlari: API etiketi -> FilterParams alani. Biri secilince digeri birakilir. */
const SUZEN_KARTLAR = { "Boşta / Atıl Ekipman": "SadeceBostaAtil", "Hesaplanamayan Ekipman": "SadeceHesaplanamayan" };

const sayiyaCevir = (metin) => (metin === "" || Number.isNaN(Number(metin)) ? null : Number(metin));

function SayiGirdisi({ etiket, deger, onDegisti, enAz, enCok, ipucu }) {
  const [taslak, degistir] = useGecikmeliGirdi(deger ?? "", (metin) => onDegisti(sayiyaCevir(metin)));
  return (
    <label className="text-[11px] text-(--yp-soluk)">
      {etiket}
      <input
        type="number"
        aria-label={etiket}
        value={taslak}
        placeholder={ipucu}
        min={enAz}
        max={enCok}
        onChange={(olay) => degistir(olay.target.value)}
        className="block h-8 w-20 rounded-md border border-(--yp-input) bg-white px-2 text-xs text-(--yp-on) shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-(--yp-marka)"
      />
    </label>
  );
}

SayiGirdisi.propTypes = {
  etiket: PropTypes.string.isRequired,
  deger: PropTypes.number,
  onDegisti: PropTypes.func.isRequired,
  enAz: PropTypes.number,
  enCok: PropTypes.number,
  ipucu: PropTypes.string,
};

/**
 * EKIPMAN_KULLANIM_ANALIZI seviyesinin ozeti ve filtreleri. Secimler FilterParams'a yazilir, liste sunucuda suzulur.
 * Lokasyon secenekleri, seviye belirli lokasyonlar icin acildiysa onlarla sinirlidir. Atil esigi yazilirsa liste, en az o kadar
 * gundur calismayan ekipmanlarla sinirlanir; bosaltilinca butun liste doner.
 */
export default function KullanimFiltreleri({ veri, seviye, lokasyonlar, onFiltreDegisti, onArayuzDegisti, onBilgiAc }) {
  const { t } = useTranslation();
  const { ozetMetni } = useDetayBicim();
  const kapsam = seviye.eylem.FilterParams?.LokasyonIds ?? [];
  const filtre = { ...seviye.eylem.FilterParams, ...seviye.filtreler };
  const lokasyonSecenekleri = lokasyonlar.filter((item) => !kapsam.length || kapsam.includes(item.LokasyonID));
  const seciliLokasyonlar = seviye.filtreler.LokasyonIds ?? [];
  const { tumVeriler } = seviye.arayuz;
  const kartlar = veri.SummaryCards ?? [];

  const kartaTikla = (alan) => onFiltreDegisti({ ...Object.fromEntries(Object.values(SUZEN_KARTLAR).map((item) => [item, null])), [alan]: filtre[alan] ? null : true });

  return (
    <>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="min-w-0 text-(--yp-soluk)">{veri.InfoBanner}</span>
        <button
          type="button"
          onClick={() => onBilgiAc({ kod: "kpiKullanim", baslik: t("yonetimPaneli.kpi.kullanimOrani") })}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium text-(--yp-on) hover:bg-(--yp-vurgu)"
        >
          <LuInfo size={14} />
          {t("yonetimPaneli.menu.bilgi")}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 border-y border-(--yp-cizgi) py-3 sm:grid-cols-3">
        {[...kartlar.filter((kart) => !SUZEN_KARTLAR[kart.Label]), ...kartlar.filter((kart) => SUZEN_KARTLAR[kart.Label])].map((kart) => {
          const alan = SUZEN_KARTLAR[kart.Label];
          if (!alan) {
            return (
              <div key={kart.Label} className="min-w-0">
                <p className="text-[11px] text-(--yp-soluk)">{kart.Label}</p>
                <strong className="text-sm tabular-nums">{ozetMetni(kart)}</strong>
              </div>
            );
          }
          return (
            <button
              key={kart.Label}
              type="button"
              aria-pressed={Boolean(filtre[alan])}
              onClick={() => kartaTikla(alan)}
              className={`flex h-auto min-w-0 cursor-pointer flex-col items-start rounded-md p-0 text-left whitespace-normal hover:bg-(--yp-vurgu) ${filtre[alan] ? "bg-(--yp-marka-soft)" : ""}`}
            >
              <span className="text-[11px] text-(--yp-soluk)">{kart.Label}</span>
              <strong>{ozetMetni(kart)}</strong>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <LuFilter size={16} className="self-center text-(--yp-soluk)" />
        <Select
          aria-label={t("yonetimPaneli.detay.kullanim.lokasyonFiltresi")}
          value={seciliLokasyonlar.length === 1 ? seciliLokasyonlar[0] : "all"}
          onChange={(deger) => onFiltreDegisti({ LokasyonIds: deger === "all" ? kapsam : [deger] })}
          options={[{ value: "all", label: t("tumLokasyonlar") }, ...lokasyonSecenekleri.map((item) => ({ value: item.LokasyonID, label: item.LokasyonAdi }))]}
          popupMatchSelectWidth={false}
          rootClassName="yp-acilir"
          className="min-w-36 text-xs"
        />
        <Select
          aria-label={t("yonetimPaneli.detay.kullanim.durumFiltresi")}
          value={filtre.OperasyonelDurum ?? "all"}
          onChange={(deger) => onFiltreDegisti({ OperasyonelDurum: deger === "all" ? null : deger })}
          options={[
            { value: "all", label: t("yonetimPaneli.detay.kullanim.tumDurumlar") },
            ...Object.entries(DURUMLAR).map(([value, ad]) => ({ value, label: t(`yonetimPaneli.detay.kullanimDurumu.${ad}`) })),
          ]}
          popupMatchSelectWidth={false}
          rootClassName="yp-acilir"
          className="min-w-36 text-xs"
        />
        <SayiGirdisi
          etiket={t("yonetimPaneli.detay.kullanim.enAz")}
          deger={filtre.MinKullanimYuzde}
          onDegisti={(MinKullanimYuzde) => onFiltreDegisti({ MinKullanimYuzde })}
          enAz={0}
          enCok={100}
        />
        <SayiGirdisi
          etiket={t("yonetimPaneli.detay.kullanim.enCok")}
          deger={filtre.MaxKullanimYuzde}
          onDegisti={(MaxKullanimYuzde) => onFiltreDegisti({ MaxKullanimYuzde })}
          enAz={0}
          enCok={100}
        />
        <SayiGirdisi
          etiket={t("yonetimPaneli.detay.kullanim.atilEsigi")}
          deger={filtre.AtilEsikGun}
          onDegisti={(gun) => onFiltreDegisti({ AtilEsikGun: gun === null ? null : Math.max(1, Math.round(gun)) })}
          enAz={1}
          ipucu={String(VARSAYILAN_ATIL_ESIGI)}
        />
        <CerceveliDugme onClick={() => onArayuzDegisti({ tumVeriler: !tumVeriler, sayfa: 1 })}>
          <LuList size={14} />
          {t(tumVeriler ? "yonetimPaneli.detay.kullanim.sayfaliGorunum" : "yonetimPaneli.detay.kullanim.tumVerileriGor")}
        </CerceveliDugme>
      </div>
    </>
  );
}

KullanimFiltreleri.propTypes = {
  veri: PropTypes.shape({ InfoBanner: PropTypes.string, SummaryCards: PropTypes.arrayOf(PropTypes.object) }).isRequired,
  seviye: PropTypes.shape({ eylem: PropTypes.object.isRequired, filtreler: PropTypes.object.isRequired, arayuz: PropTypes.object.isRequired }).isRequired,
  lokasyonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  onFiltreDegisti: PropTypes.func.isRequired,
  onArayuzDegisti: PropTypes.func.isRequired,
  onBilgiAc: PropTypes.func.isRequired,
};
