/* Vérifie qu'un MP4 se lit dans Chrome : durée, dimensions, et capture d'images décodées.
       node verifier.mjs fichier.mp4 dossier-sortie t1 t2 … */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
const [, , mp4, out, ...temps] = process.argv;
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage();
await page.goto("file://" + resolve(dirname(fileURLToPath(import.meta.url)), "encodeur.html"));
const info = await page.evaluate(async (src) => {
  const v = document.createElement("video"); v.muted = true; v.src = src; document.body.appendChild(v);
  await new Promise((ok, ko) => { v.onloadedmetadata = ok; v.onerror = () => ko(new Error("lecture impossible : " + (v.error && v.error.code))); });
  v.muted = true; await v.play(); await new Promise((r) => setTimeout(r, 1500)); v.pause();
  const flux = v.captureStream ? v.captureStream() : null;
  return { duree: v.duration, largeur: v.videoWidth, hauteur: v.videoHeight, pistesAudio: flux ? flux.getAudioTracks().length : "?", octetsAudioDecodes: v.webkitAudioDecodedByteCount, octetsVideoDecodes: v.webkitVideoDecodedByteCount };
}, "file://" + resolve(mp4));
console.log(info);
for (const t of temps) {
  const png = await page.evaluate(async (t) => {
    const v = document.querySelector("video"); v.currentTime = Number(t);
    await new Promise((ok) => (v.onseeked = ok));
    const c = document.createElement("canvas"); c.width = 1920; c.height = 1080; c.getContext("2d").drawImage(v, 0, 0, 1920, 1080);
    return c.toDataURL("image/jpeg", 0.85).split(",")[1];
  }, t);
  writeFileSync(`${out}/lu-${t}.jpg`, Buffer.from(png, "base64"));
}
await browser.close();
