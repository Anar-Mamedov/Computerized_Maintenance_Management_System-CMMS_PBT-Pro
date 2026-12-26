/** Uzun tablolarda kartta gosterilen satir sayisi; tamami tam ekranda gorunur. */
const KARTTAKI_SATIR_SAYISI = 5;

export const gosterilecekSatirlar = (satirlar, tamEkranda) => (tamEkranda ? satirlar : satirlar.slice(0, KARTTAKI_SATIR_SAYISI));

/** Satirlari `alan` degerine gore buyukten kucuge siralar; gelen dizi degismez. */
export const buyuktenKucuge = (satirlar, alan) => [...satirlar].sort((a, b) => (b[alan] ?? 0) - (a[alan] ?? 0));
