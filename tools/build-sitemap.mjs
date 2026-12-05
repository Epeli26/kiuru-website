// Luo sitemap.xml hakukoneille. Aja projektin juuresta tuotteiden lisäämisen jälkeen:
//   node tools/build-sitemap.mjs
import { writeFileSync } from "node:fs";
import { products } from "../data/products.js";

const BASE = "https://epeli26.github.io/kiuru-website/";
const pages = [
  "", "korut.html", "kauppa.html", "ostamme-kultaa.html", "korukoulu.html", "myymala.html",
  "yhteystiedot.html", "ukk.html", "varausehdot.html", "tietosuoja.html", "sivukartta.html",
];
const urls = [
  ...pages.map((p) => BASE + p),
  ...products.map((p) => `${BASE}tuote.html?id=${encodeURIComponent(p.id)}`),
];
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.replace(/&/g, "&amp;")}</loc></url>`).join("\n")}
</urlset>
`;
writeFileSync(new URL("../sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml: ${urls.length} osoitetta`);
