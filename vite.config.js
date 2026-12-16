import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const FIRMA_SERVISI_DEGISKENI = "VITE_FIRMA_SERVISI_URL";

const gecerliHttpAdresi = (deger) => {
  try {
    return ["http:", "https:"].includes(new URL(deger).protocol);
  } catch {
    return false;
  }
};

// Giriş ekranı firma adını bu servisten baseURL'e çevirir; adres boş derlenirse yeni cihazlarda giriş yapılamaz.
// Derleme bu yüzden durur: bozuk sürüm yayınlanmaz, yayındaki sürüm yerinde kalır.
const firmaServisiAdresiniDenetle = (mode) => {
  const adres = String(loadEnv(mode, process.cwd())[FIRMA_SERVISI_DEGISKENI] || "").trim();
  if (gecerliHttpAdresi(adres)) return;
  throw new Error(
    `${FIRMA_SERVISI_DEGISKENI} ${adres ? `geçerli bir http(s) adresi değil: "${adres}"` : "tanımlı değil"}. ` +
      "Bu adres olmadan firma adıyla giriş çalışmaz, derleme durduruldu. Tanımlandığı yerler: " +
      "GitHub Actions > repo Variables, Netlify > netlify.toml [build.environment], yerel derleme > .env."
  );
};

export default defineConfig(({ command, mode }) => {
  if (command === "build") firmaServisiAdresiniDenetle(mode);

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: true,
      port: 5173,
    },
    build: {
      chunkSizeWarningLimit: 1600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              return "vendor";
            }
          },
        },
      },
    },
  };
});
