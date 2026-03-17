import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import basicSsl from "@vitejs/plugin-basic-ssl";
import fs from "fs";

const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5000";
const useHttps = process.env.VITE_USE_HTTPS === "true";
const httpsKeyPath = process.env.VITE_HTTPS_KEY_PATH;
const httpsCertPath = process.env.VITE_HTTPS_CERT_PATH;
const hasCustomHttpsCert = Boolean(
    useHttps &&
        httpsKeyPath &&
        httpsCertPath &&
        fs.existsSync(httpsKeyPath) &&
        fs.existsSync(httpsCertPath),
);
// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
    server: {
        host: "::",
        port: 8080,
        https: useHttps
            ? hasCustomHttpsCert
                ? {
                      key: fs.readFileSync(httpsKeyPath),
                      cert: fs.readFileSync(httpsCertPath),
                  }
                : true
            : false,
        proxy: {
            "/api": {
                target: proxyTarget,
                changeOrigin: true,
                secure: false,
            },
        },
        hmr: {
            overlay: false,
        },
    },
    plugins: [
        react(),
        useHttps && !hasCustomHttpsCert && basicSsl(),
        mode === "development" && componentTagger(),
    ].filter(Boolean),
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
}));
