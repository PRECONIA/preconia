/* Positions (centres) d'éléments à un instant donné, pour caler le curseur d'une vidéo.
       node media/outils/mesurer.mjs <dossier-video> <t> <sélecteur CSS> [<sélecteur> …] */
import { resolve } from "node:path";
import puppeteer from "puppeteer-core";
const [, , dossier, t, ...sel] = process.argv;
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1920, height: 1080 });
await p.goto("file://" + resolve(dossier, "video.html") + "?capture", { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate((t, sel) => { window.render(Number(t)); return sel.map((s) => { const e = document.querySelector(s); if (!e) return `${s} : introuvable`; const r = e.getBoundingClientRect(); return `${s} : centre (${Math.round(r.x + r.width / 2)}, ${Math.round(r.y + r.height / 2)})`; }).join("\n"); }, t, sel));
await b.close();
