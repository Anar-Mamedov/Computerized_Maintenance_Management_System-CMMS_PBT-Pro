import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Table } from "antd";
import useAutoTableScroll, { TABLE_FILL_INNER } from "../../../Dashboard1/components/useAutoTableScroll";
import BosDurum from "./BosDurum";

// İlk ölçüme kadar kullanılan tahmini tablo alanı yüksekliği; sonra alan kartta kalan boşluğu doldurur.
const DOGAL_TABLO_YUKSEKLIGI = 480;
const SECIM_KOLONU_GENISLIGI = 40;

/**
 * Kutu tablodan genişse fazla genişlik veri kolonlarına oranla dağıtılır; seçim kolonu tasarımdaki gibi sabit kalır
 * (sabit tablo düzeninde tarayıcı fazlayı seçim kolonuna da paylaştırırdı).
 */
function kolonlariYay(kolonlar, hedefGenislik) {
  const dogal = kolonlar.reduce((toplam, kolon) => toplam + (kolon.width || 0), 0);
  const kullanilabilir = hedefGenislik - SECIM_KOLONU_GENISLIGI;
  if (!dogal || kullanilabilir <= dogal) return kolonlar;
  const genislikler = kolonlar.map((kolon) => Math.floor(((kolon.width || 0) * kullanilabilir) / dogal));
  genislikler[0] += kullanilabilir - genislikler.reduce((toplam, genislik) => toplam + genislik, 0);
  return kolonlar.map((kolon, sira) => ({ ...kolon, width: genislikler[sira] }));
}

/**
 * Liste ekranlarının tablosu (tasarımdaki records-table görünümü). Satıra tıklamak satırı seçer; ünvan / tanım
 * bağlantısı detayı açar. Geniş ekranda yalnızca gövde kayar (RULES.md kural 14, Ekipman Listesi deseni).
 */
export default function ListeTablosu({ kolonlar, satirlar, yukleniyor, seciliAnahtarlar, onSecimDegistir, govdeKayar, bosBaslik, bosMetin }) {
  const { containerRef, scrollY, wrapperStyle } = useAutoTableScroll(DOGAL_TABLO_YUKSEKLIGI, 0);
  const tabloKutusu = useRef(null);
  const disKutu = useRef(null);
  const [asgariYukseklik, setAsgariYukseklik] = useState(0);
  const [hedefGenislik, setHedefGenislik] = useState(0);
  const tabloKutusuRef = useCallback(
    (node) => {
      tabloKutusu.current = node;
      containerRef(node);
    },
    [containerRef]
  );

  // Ekran kısaldıkça tablo, başlık + ilk iki satır görünene kadar küçülür; daha kısa ekranda sayfa kayar.
  useLayoutEffect(() => {
    const kutu = tabloKutusu.current;
    if (!kutu) return undefined;
    const olc = () => {
      const baslik = kutu.querySelector(".ant-table-thead")?.offsetHeight ?? 0;
      const govde = kutu.querySelector(".ant-table-body");
      const yatayCubuk = govde ? govde.offsetHeight - govde.clientHeight : 0;
      const ilkIkiSatir = [...kutu.querySelectorAll(".ant-table-tbody > tr:not(.ant-table-measure-row)")].slice(0, 2);
      setAsgariYukseklik(ilkIkiSatir.reduce((toplam, satir) => toplam + satir.offsetHeight, baslik + yatayCubuk));
    };
    olc();
    const gozlemci = new ResizeObserver(olc);
    gozlemci.observe(kutu);
    return () => gozlemci.disconnect();
  }, [satirlar, kolonlar, govdeKayar]);

  // Tablonun sığacağı genişlik: kutu eksi (varsa) gövdenin dikey kaydırma çubuğu.
  useLayoutEffect(() => {
    const kutu = disKutu.current;
    if (!kutu) return undefined;
    const olc = () => {
      const govde = kutu.querySelector(".ant-table-body");
      const dikeyCubuk = govde ? govde.offsetWidth - govde.clientWidth : 0;
      setHedefGenislik(Math.max(0, kutu.clientWidth - dikeyCubuk));
    };
    olc();
    const gozlemci = new ResizeObserver(olc);
    gozlemci.observe(kutu);
    return () => gozlemci.disconnect();
    // Gövde (ve kaydırma çubuğu) veri geldikten sonra oluştuğu için satırlar değişince yeniden ölçülür.
  }, [govdeKayar, satirlar, yukleniyor]);

  const yayilmisKolonlar = useMemo(() => kolonlariYay(kolonlar, hedefGenislik), [kolonlar, hedefGenislik]);
  const tabloGenisligi = yayilmisKolonlar.reduce((toplam, kolon) => toplam + (kolon.width || 0), SECIM_KOLONU_GENISLIGI);

  const satiriSec = (anahtar) => onSecimDegistir(seciliAnahtarlar.includes(anahtar) ? seciliAnahtarlar.filter((secili) => secili !== anahtar) : [...seciliAnahtarlar, anahtar]);

  const tablo = (
    <Table
      className="fs-records-table"
      rowKey="clientKey"
      columns={yayilmisKolonlar}
      dataSource={satirlar}
      loading={yukleniyor}
      pagination={false}
      tableLayout="fixed"
      scroll={govdeKayar ? { x: tabloGenisligi, y: scrollY } : { x: tabloGenisligi }}
      sticky={!govdeKayar}
      rowSelection={{ columnWidth: SECIM_KOLONU_GENISLIGI, selectedRowKeys: seciliAnahtarlar, onChange: onSecimDegistir }}
      onRow={(satir) => ({
        onClick: (olay) => {
          // Seçim kutusu kendi değişikliğini yapar; bağlantı ve düğmeler satırı seçmez.
          if (olay.target.closest(".ant-table-selection-column, a, button")) return;
          satiriSec(satir.clientKey);
        },
      })}
      locale={{ emptyText: " " }}
    />
  );

  // Tasarımda kayıt yoksa tablo yerine yalnızca boş durum kutusu görünür.
  if (!yukleniyor && satirlar.length === 0) return <BosDurum baslik={bosBaslik} metin={bosMetin} />;

  return govdeKayar ? (
    <div ref={disKutu} style={{ ...wrapperStyle, flexBasis: 0, minHeight: asgariYukseklik }}>
      <div ref={tabloKutusuRef} style={TABLE_FILL_INNER}>
        {tablo}
      </div>
    </div>
  ) : (
    <div ref={disKutu}>{tablo}</div>
  );
}

ListeTablosu.propTypes = {
  kolonlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  satirlar: PropTypes.arrayOf(PropTypes.object).isRequired,
  yukleniyor: PropTypes.bool.isRequired,
  seciliAnahtarlar: PropTypes.arrayOf(PropTypes.string).isRequired,
  onSecimDegistir: PropTypes.func.isRequired,
  govdeKayar: PropTypes.bool.isRequired,
  bosBaslik: PropTypes.string.isRequired,
  bosMetin: PropTypes.string,
};
