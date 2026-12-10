import React, { useEffect, useState } from "react";
import { Select } from "antd";
import { LuFilter, LuInfo, LuList } from "react-icons/lu";
import DetayTablosu, { ARAC_DUGMESI } from "./DetayTablosu";
import { BaglantiDugmesi, CerceveliDugme, baslik, kapsamAl, seviye, seviyeler, useDetayBicim } from "./detayOrtak";
import { icerikPropTipleri } from "./icerikPropTipleri";

const VARSAYILAN_FILTRE = { LokasyonID: null, Durum: null, EnAzOran: null, EnCokOran: null, AtilEsikGun: 7, Arama: "" };
const DURUMLAR = ["calisiyor", "atil", "bakimda", "hesaplanamadi"];
const sayiyaCevir = (metin) => (metin === "" || metin === null || Number.isNaN(Number(metin)) ? null : Number(metin));

/**
 * Ekipman kullanim analizi (fiili calisma / kullanilabilir sure). Lokasyon, durum, oran araligi, atil esigi ve arama
 * filtreleri istege eklenir; satirlar ve ozet backend'den suzulmus gelir. Yazilan alanlar kisa bir gecikmeyle gonderilir.
 */
export function KullanimAnalizi({ seviye: aktif, veri, ilerle, arayuz, onArayuzDegisti, istekGuncelle, aktarim, bilgiAc }) {
  const b = useDetayBicim();
  const { t } = b;
  const { istek } = aktif;
  const filtre = { ...VARSAYILAN_FILTRE, ...istek.Filtreler };
  const [taslak, setTaslak] = useState({ enAz: filtre.EnAzOran ?? "", enCok: filtre.EnCokOran ?? "", atilEsik: filtre.AtilEsikGun });
  const atilListesi = aktif.Tur === "atilEkipmanlar";
  const { Ozet } = veri;

  const filtreGuncelle = (degisiklik) => istekGuncelle({ Filtreler: { ...filtre, ...degisiklik } });

  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      const yeni = {
        ...filtre,
        EnAzOran: sayiyaCevir(taslak.enAz),
        EnCokOran: sayiyaCevir(taslak.enCok),
        AtilEsikGun: Math.max(1, Number(taslak.atilEsik) || 1),
        Arama: arayuz.arama,
      };
      if (JSON.stringify(yeni) !== JSON.stringify(filtre)) istekGuncelle({ Filtreler: yeni });
    }, 300);
    return () => clearTimeout(zamanlayici);
  }, [taslak, arayuz.arama, filtre, istekGuncelle]);

  const sureDugmesi = (deger) => <BaglantiDugmesi alti>{deger === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.saat(deger)}</BaglantiDugmesi>;
  const planaGit = (s) => ilerle(seviye("calismaPlani", baslik("calismaPlani", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID, LokasyonID: s.LokasyonID }));
  const satiraGit = (s) =>
    ilerle(
      aktif.Tur === "ekipmanKullanimi"
        ? seviyeler.ekipmanKarti(s, true)
        : seviye("ekipmanKullanimi", `${s.EkipmanKodu} — ${s.EkipmanAdi}`, { EkipmanID: s.EkipmanID, LokasyonID: s.LokasyonID })
    );
  const durumMetni = (s) => t(`yonetimPaneli.detay.kullanimDurumu.${s.Durum}`);
  const nedenMetni = (s) => t(`yonetimPaneli.detay.hesaplanamamaNedeni.${s.HesaplanamamaNedeni}`);

  const kolonlar = [
    {
      anahtar: "kod",
      baslik: t("yonetimPaneli.detay.kolon.ekipmanKodu"),
      deger: (s) => s.EkipmanKodu,
      goster: (s) => <span className="font-mono font-semibold text-(--yp-marka)">{s.EkipmanKodu}</span>,
      siralamaDegeri: (s) => s.EkipmanKodu,
    },
    {
      anahtar: "ad",
      baslik: t("yonetimPaneli.detay.kolon.ekipmanAdiMarkaModel"),
      deger: (s) => `${s.EkipmanAdi} / ${s.Marka} / ${s.Model}`,
      goster: (s) => (
        <div className="min-w-48">
          <strong>{s.EkipmanAdi}</strong>
          <p className="text-(--yp-soluk)">
            {s.Marka} · {s.Model}
          </p>
        </div>
      ),
    },
    { anahtar: "lokasyon", baslik: t("yonetimPaneli.detay.kolon.lokasyon"), deger: (s) => s.LokasyonAdi },
    {
      anahtar: "planlanan",
      baslik: t("yonetimPaneli.detay.kolon.planlananSaat"),
      hiza: "sag",
      deger: (s) => (s.Planlanan === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.saat(s.Planlanan)),
      goster: (s) => sureDugmesi(s.Planlanan),
      siralamaDegeri: (s) => s.Planlanan ?? -1,
      tikla: planaGit,
    },
    {
      anahtar: "fiili",
      baslik: t("yonetimPaneli.detay.kolon.fiiliSaat"),
      hiza: "sag",
      deger: (s) => (s.Fiili === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.saat(s.Fiili)),
      goster: (s) => sureDugmesi(s.Fiili),
      siralamaDegeri: (s) => s.Fiili ?? -1,
      tikla: (s) => ilerle(seviye("sayacHareketleri", baslik("fiiliCalisma", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID, LokasyonID: s.LokasyonID })),
    },
    {
      anahtar: "kullanilmayan",
      baslik: t("yonetimPaneli.detay.kolon.kullanilmayanSaat"),
      hiza: "sag",
      deger: (s) => (s.Kullanilmayan === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.saat(s.Kullanilmayan)),
      goster: (s) => sureDugmesi(s.Kullanilmayan),
      siralamaDegeri: (s) => s.Kullanilmayan ?? -1,
      tikla: planaGit,
    },
    {
      anahtar: "oran",
      baslik: t("yonetimPaneli.detay.kolon.kullanimOrani"),
      hiza: "sag",
      deger: (s) => (s.Oran === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.yuzde(s.Oran)),
      goster: (s) => (
        <BaglantiDugmesi alti sinif="font-bold">
          {s.Oran === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.yuzde(s.Oran)}
        </BaglantiDugmesi>
      ),
      siralamaDegeri: (s) => s.Oran ?? -1,
      tikla: satiraGit,
    },
    {
      anahtar: "son",
      baslik: t("yonetimPaneli.detay.kolon.sonCalismaTarihi"),
      deger: (s) => b.tarih(s.SonCalismaTarihi),
      goster: (s) => (
        <BaglantiDugmesi alti disabled={!s.SonSayacKaydiID}>
          {b.tarih(s.SonCalismaTarihi)}
        </BaglantiDugmesi>
      ),
      siralamaDegeri: (s) => s.SonCalismaTarihi ?? "",
      tikla: (s) =>
        s.SonSayacKaydiID &&
        ilerle(
          seviye("kayit", baslik("sonCalismaKaydi", { kod: s.EkipmanKodu }), { KaynakTuru: "sayac", KaynakID: s.SonSayacKaydiID, EkipmanID: s.EkipmanID, LokasyonID: s.LokasyonID })
        ),
    },
    ...(atilListesi
      ? [
          {
            anahtar: "atilGun",
            baslik: t("yonetimPaneli.detay.kolon.calisilmayanGun"),
            deger: (s) => (s.AtilGun === null ? "—" : b.gun(s.AtilGun)),
            siralamaDegeri: (s) => s.AtilGun ?? -1,
          },
        ]
      : []),
    {
      anahtar: "durum",
      baslik: t("yonetimPaneli.detay.kolon.durumKapsam"),
      deger: (s) => (s.HesaplanamamaNedeni ? `${durumMetni(s)} / ${nedenMetni(s)}` : durumMetni(s)),
      goster: (s) => (
        <div className="min-w-44">
          <span>{durumMetni(s)}</span>
          {s.HesaplanamamaNedeni && <p className="mt-1 text-(--yp-uyari-on)">{t("yonetimPaneli.detay.hesaplanamadiNedeni", { neden: nedenMetni(s) })}</p>}
        </div>
      ),
    },
  ];

  const ozetDegerleri = [
    [t("yonetimPaneli.detay.kullanim.genelOran"), Ozet.GenelOran === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.yuzde(Ozet.GenelOran)],
    [t("yonetimPaneli.detay.kullanim.dahilEkipman"), b.sayi(Ozet.DahilSayisi)],
    [t("yonetimPaneli.detay.kullanim.toplamFiili"), b.saat(Ozet.ToplamFiili)],
    [t("yonetimPaneli.detay.kullanim.toplamPlanlanan"), b.saat(Ozet.ToplamPlanlanan)],
  ];
  const ozetDugmesi = "flex h-auto min-w-0 cursor-pointer flex-col items-start rounded-md p-0 text-left whitespace-normal hover:bg-(--yp-vurgu)";
  const sayiGirdisi = (etiket, alan, ek = {}) => (
    <label className="text-[11px] text-(--yp-soluk)">
      {etiket}
      <input
        type="number"
        aria-label={etiket}
        value={taslak[alan]}
        onChange={(olay) => setTaslak((onceki) => ({ ...onceki, [alan]: olay.target.value }))}
        className="block h-8 w-20 rounded-md border border-(--yp-input) bg-white px-2 text-xs text-(--yp-on) shadow-sm outline-none focus-visible:ring-1 focus-visible:ring-(--yp-marka)"
        {...ek}
      />
    </label>
  );

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto sm:overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-(--yp-soluk)">{t("yonetimPaneli.detay.kullanim.veriKaynagi")}</span>
        <button
          type="button"
          onClick={() => bilgiAc({ kod: "kpiKullanim", baslik: t("yonetimPaneli.kpi.kullanimOrani") })}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium text-(--yp-on) hover:bg-(--yp-vurgu)"
        >
          <LuInfo size={14} />
          {t("yonetimPaneli.menu.bilgi")}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 border-y border-(--yp-cizgi) py-3 sm:grid-cols-3">
        {ozetDegerleri.map(([etiket, deger]) => (
          <div key={etiket} className="min-w-0">
            <p className="text-[11px] text-(--yp-soluk)">{etiket}</p>
            <strong className="text-sm tabular-nums">{deger}</strong>
          </div>
        ))}
        <button
          type="button"
          className={ozetDugmesi}
          onClick={() =>
            ilerle(
              seviye("atilEkipmanlar", baslik("atilEkipmanlar"), {
                ...kapsamAl(istek, ["GrupID"]),
                ...(filtre.LokasyonID ? { LokasyonID: filtre.LokasyonID } : {}),
                Filtreler: { ...filtre, Durum: null, EnAzOran: null, EnCokOran: null, Arama: "" },
              })
            )
          }
        >
          <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.detay.kullanim.atilEkipman")}</span>
          <strong>{b.sayi(Ozet.AtilSayisi)}</strong>
        </button>
        <button
          type="button"
          className={ozetDugmesi}
          onClick={() =>
            ilerle(seviye("kullanimDisi", baslik("kullanimDisi"), { ...kapsamAl(istek, ["GrupID"]), ...(filtre.LokasyonID ? { LokasyonID: filtre.LokasyonID } : {}) }))
          }
        >
          <span className="text-[11px] text-(--yp-soluk)">{t("yonetimPaneli.detay.kullanim.hesaplanamayanEkipman")}</span>
          <strong>{b.sayi(Ozet.HesaplanamayanSayisi)}</strong>
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <LuFilter size={16} className="self-center text-(--yp-soluk)" />
        <Select
          aria-label={t("yonetimPaneli.detay.kullanim.lokasyonFiltresi")}
          value={filtre.LokasyonID ?? "all"}
          onChange={(deger) => filtreGuncelle({ LokasyonID: deger === "all" ? null : deger })}
          options={[{ value: "all", label: t("tumLokasyonlar") }, ...veri.Lokasyonlar.map((item) => ({ value: item.LokasyonID, label: item.LokasyonAdi }))]}
          popupMatchSelectWidth={false}
          rootClassName="yp-acilir"
          className="min-w-36 text-xs"
        />
        <Select
          aria-label={t("yonetimPaneli.detay.kullanim.durumFiltresi")}
          value={filtre.Durum ?? "all"}
          onChange={(deger) => filtreGuncelle({ Durum: deger === "all" ? null : deger })}
          options={[
            { value: "all", label: t("yonetimPaneli.detay.kullanim.tumDurumlar") },
            ...DURUMLAR.map((durum) => ({
              value: durum,
              label: t(durum === "hesaplanamadi" ? "yonetimPaneli.detay.hesaplanamadi" : `yonetimPaneli.detay.kullanimDurumu.${durum}`),
            })),
          ]}
          popupMatchSelectWidth={false}
          rootClassName="yp-acilir"
          className="min-w-36 text-xs"
        />
        {sayiGirdisi(t("yonetimPaneli.detay.kullanim.enAz"), "enAz", { min: 0, max: 100 })}
        {sayiGirdisi(t("yonetimPaneli.detay.kullanim.enCok"), "enCok", { min: 0, max: 100 })}
        {sayiGirdisi(t("yonetimPaneli.detay.kullanim.atilEsigi"), "atilEsik", { min: 1 })}
        <button type="button" className={ARAC_DUGMESI} onClick={() => onArayuzDegisti({ ...arayuz, tumVeriler: !arayuz.tumVeriler, sayfa: 1 })}>
          <LuList size={14} />
          {t(arayuz.tumVeriler ? "yonetimPaneli.detay.kullanim.sayfaliGorunum" : "yonetimPaneli.detay.kullanim.tumVerileriGor")}
        </button>
      </div>
      <div className="min-h-96 shrink-0 sm:min-h-0 sm:flex-1">
        <DetayTablosu
          satirlar={veri.Satirlar}
          satirAnahtari={(s) => s.EkipmanID}
          kolonlar={kolonlar}
          aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi} ${s.Marka} ${s.Model} ${s.LokasyonAdi}`}
          ozetEtiketi={t("yonetimPaneli.detay.kullanim.genelKullanim")}
          ozetDegeri={Ozet.GenelOran === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.yuzde(Ozet.GenelOran)}
          arayuz={arayuz}
          onArayuzDegisti={onArayuzDegisti}
          sayfaBoyutu={arayuz.tumVeriler ? Math.max(1, veri.Satirlar.length) : 12}
          aktarim={aktarim("kullanim_analizi", kolonlar, t("yonetimPaneli.detay.kullanim.raporNotu"))}
          onSatirTikla={satiraGit}
        />
      </div>
    </div>
  );
}

/** Ekipmanin calisma (kapasite) plani ile planlanan, fiili ve kullanilmayan sure. */
export function CalismaPlani({ seviye: aktif, veri, ilerle }) {
  const b = useDetayBicim();
  const { t } = b;
  const sure = (deger) => (deger === null ? t("yonetimPaneli.detay.hesaplanamadi") : b.saat(deger));

  return (
    <div className="space-y-4 overflow-auto text-xs">
      <div className="grid grid-cols-3 gap-3 border-b border-(--yp-cizgi) pb-3">
        {[
          [t("yonetimPaneli.detay.plan.planlanan"), sure(veri.Planlanan)],
          [t("yonetimPaneli.detay.plan.fiili"), sure(veri.Fiili)],
          [t("yonetimPaneli.detay.plan.kullanilmayan"), sure(veri.Kullanilmayan)],
        ].map(([etiket, deger]) => (
          <div key={etiket}>
            <p className="text-(--yp-soluk)">{etiket}</p>
            <strong>{deger}</strong>
          </div>
        ))}
      </div>
      <table className="w-full text-left">
        <thead className="bg-(--yp-yuzey)">
          <tr>
            {["planKaydi", "baslangic", "bitis", "gunlukKapasite", "veriKaynagi"].map((anahtar) => (
              <th key={anahtar} className="p-2">
                {t(`yonetimPaneli.detay.plan.${anahtar}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {veri.Planlar.map((plan) => (
            <tr key={plan.PlanID} className="border-b border-(--yp-cizgi)">
              <td className="p-2 font-mono">{plan.PlanID}</td>
              <td className="p-2">{b.tarih(plan.Baslangic)}</td>
              <td className="p-2">{b.tarih(plan.Bitis)}</td>
              <td className="p-2">{b.saat(plan.GunlukKapasite)}</td>
              <td className="p-2">{t(plan.Temsili ? "yonetimPaneli.detay.plan.temsiliPlan" : "yonetimPaneli.detay.plan.calismaPlani")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!veri.Planlar.length && <p>{t("yonetimPaneli.detay.plan.planYok")}</p>}
      <p className="text-(--yp-soluk)">{t("yonetimPaneli.detay.plan.not")}</p>
      <CerceveliDugme onClick={() => ilerle(seviye("sayacHareketleri", baslik("fiiliCalismaHareketleri"), kapsamAl(aktif.istek, ["EkipmanID", "LokasyonID"])))}>
        {t("yonetimPaneli.detay.plan.fiiliHareketler")}
      </CerceveliDugme>
    </div>
  );
}

/** Ekipman grubundaki saat sayacli ekipmanlarin gecerli calisma hareketleri. */
export function GrupCalismaSureleri({ veri, ilerle, arayuz, onArayuzDegisti, aktarim }) {
  const b = useDetayBicim();
  const { t } = b;
  const sayaclaraGit = (s) => ilerle(seviye("sayacHareketleri", baslik("gecerliSaat", { kod: s.EkipmanKodu }), { EkipmanID: s.EkipmanID, SadeceGecerli: true }));
  const kapsam = (s) => {
    if (s.Saat === null) return t("yonetimPaneli.detay.grupSaat.kayitYok");
    if (s.GecersizHareket) return t("yonetimPaneli.detay.grupSaat.gecersizDislandi", { adet: s.GecersizHareket });
    return t(s.AktifKayit ? "yonetimPaneli.detay.grupSaat.gecerli" : "yonetimPaneli.detay.grupSaat.pasifKayit");
  };
  const kolonlar = [
    {
      anahtar: "kod",
      baslik: t("yonetimPaneli.detay.kolon.ekipmanKodu"),
      deger: (s) => s.EkipmanKodu,
      goster: (s) => <strong className="font-mono text-(--yp-marka)">{s.EkipmanKodu}</strong>,
      siralamaDegeri: (s) => s.EkipmanKodu,
      tikla: (s) => ilerle(seviyeler.ekipmanKarti(s, true)),
    },
    { anahtar: "ad", baslik: t("yonetimPaneli.detay.kolon.ekipman"), deger: (s) => s.EkipmanAdi, siralamaDegeri: (s) => s.EkipmanAdi },
    {
      anahtar: "saat",
      baslik: t("yonetimPaneli.detay.kolon.calismaSuresi"),
      hiza: "sag",
      deger: (s) => (s.Saat === null ? b.veriYok : b.saat(s.Saat)),
      goster: (s) => <BaglantiDugmesi alti>{s.Saat === null ? b.veriYok : b.saat(s.Saat)}</BaglantiDugmesi>,
      siralamaDegeri: (s) => s.Saat ?? -1,
      tikla: sayaclaraGit,
    },
    {
      anahtar: "gecerli",
      baslik: t("yonetimPaneli.detay.kolon.gecerliHareket"),
      deger: (s) => b.sayi(s.GecerliHareket),
      siralamaDegeri: (s) => s.GecerliHareket,
      tikla: sayaclaraGit,
    },
    { anahtar: "kapsam", baslik: t("yonetimPaneli.detay.kolon.kapsam"), deger: kapsam },
  ];

  return (
    <DetayTablosu
      satirlar={veri.Satirlar}
      satirAnahtari={(s) => s.EkipmanID}
      kolonlar={kolonlar}
      aramaMetni={(s) => `${s.EkipmanKodu} ${s.EkipmanAdi}`}
      filtreSecenekleri={[
        { value: "gecerli", label: t("yonetimPaneli.detay.grupSaat.gecerliVar") },
        { value: "eksik", label: t("yonetimPaneli.detay.grupSaat.gecerliYok") },
      ]}
      filtreDegeri={(s) => (s.Saat === null ? "eksik" : "gecerli")}
      ozetEtiketi={t("yonetimPaneli.detay.ozet.toplamCalisma")}
      ozetDegeri={veri.ToplamSaat === null ? b.veriYok : b.saat(veri.ToplamSaat)}
      arayuz={arayuz}
      onArayuzDegisti={onArayuzDegisti}
      aktarim={aktarim("grup_calisma_sureleri", kolonlar)}
      onSatirTikla={sayaclaraGit}
    />
  );
}

KullanimAnalizi.propTypes = icerikPropTipleri;
CalismaPlani.propTypes = icerikPropTipleri;
GrupCalismaSureleri.propTypes = icerikPropTipleri;
