/* Rend la musique seule d'une vidéo (musique.js + partition.js du dossier) en WAV 48 kHz stéréo,
   pour l'écouter ou la vérifier.
       node media/outils/ecouter-musique.mjs <dossier-video> [sortie.wav] */
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
const ICI = dirname(fileURLToPath(import.meta.url));
const DOSSIER = resolve(process.argv[2]);
const SORTIE = resolve(process.argv[3] ?? `${DOSSIER}/musique.wav`);
const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true });
const p = await b.newPage();
await p.goto("file://" + resolve(ICI, "encodeur.html"));
await p.addScriptTag({ path: resolve(ICI, "musique.js") });
await p.addScriptTag({ path: resolve(DOSSIER, "partition.js") });
const { b64, sr, n, analyse } = await p.evaluate(async () => {
  const buf = await window.composerMusique(window.PARTITION, 48000);
  const D = window.PARTITION.duree;
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = buf.length;
  const pcm = new Int16Array(n * 2);
  for (let i = 0; i < n; i++) { pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  const analyse = [];
  for (let s = 0; s < D; s += 5) {
    let e = 0, pk = 0, nan = 0; const a = s * 48000, z = Math.min(n, (s + 5) * 48000);
    for (let i = a; i < z; i++) { const v = (L[i] + R[i]) / 2; if (Number.isNaN(v)) nan++; e += v * v; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); }
    analyse.push(`${String(s).padStart(2)}-${s + 5}s  RMS ${(20 * Math.log10(Math.sqrt(e / (z - a)) + 1e-9)).toFixed(1)} dBFS  crête ${(20 * Math.log10(pk + 1e-9)).toFixed(1)}${nan ? "  NaN!" : ""}`);
  }
  const u8 = new Uint8Array(pcm.buffer); let bin = "";
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return { b64: btoa(bin), sr: buf.sampleRate, n, analyse };
});
await b.close();
const data = Buffer.from(b64, "base64");
const h = Buffer.alloc(44);
h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12); h.writeUInt32LE(16, 16);
h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34);
h.write("data", 36); h.writeUInt32LE(data.length, 40);
writeFileSync(SORTIE, Buffer.concat([h, data]));
console.log(`${SORTIE} : ${(n / sr).toFixed(1)} s`); console.log(analyse.join("\n"));
