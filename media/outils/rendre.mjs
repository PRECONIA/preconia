/* Rendu de la vidéo en MP4 (H.264 1920×1080 30 i/s + AAC 48 kHz stéréo), sans ffmpeg :
   1. Chrome sans interface affiche video.html et fige chaque image avec render(t) ;
   2. chaque capture est encodée en H.264 par WebCodecs (VideoEncoder) dans un second onglet ;
   3. la musique (musique.js, synthèse Web Audio) est rendue puis encodée en AAC (AudioEncoder) ;
   4. image et son sont assemblés dans un MP4 (muxeur minimal ci-dessous), entrelacés par
      seconde et « moov » en tête : lecture progressive sur le web.

       node media/outils/rendre.mjs <dossier-video> [sortie.mp4] [fps] [secondes, pour un essai]
       DEBIT=5000000 node media/outils/rendre.mjs …     (débit vidéo ; 14 Mbit/s par défaut)
       SANS_SON=1 node media/outils/rendre.mjs …        (vidéo muette)

   Le dossier de la vidéo contient video.html (l'animation) et partition.js (la musique, jouée
   par musique.js). Durée : celle déclarée dans video.html (window.DUREE). Aucun accès réseau. */

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ICI = dirname(fileURLToPath(import.meta.url));
if (!process.argv[2]) throw new Error("usage : node media/outils/rendre.mjs <dossier-video> [sortie.mp4] [fps] [secondes]");
const DOSSIER = resolve(process.argv[2]);
const SORTIE = resolve(process.argv[3] ?? `${DOSSIER}/video.mp4`);
const FPS = Number(process.argv[4] ?? 30);
const W = 1920, H = 1080;
const DEBIT = Number(process.env.DEBIT ?? 14_000_000);
const SON = !process.env.SANS_SON;

const browser = await puppeteer.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--hide-scrollbars", "--force-color-profile=srgb"],
});
const anim = await browser.newPage();
await anim.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
await anim.goto("file://" + resolve(DOSSIER, "video.html") + "?capture", { waitUntil: "load" });
await anim.evaluate(() => document.fonts.ready);
const DUREE = await anim.evaluate(() => window.DUREE);
const LIMITE = process.argv[5] ? Number(process.argv[5]) : null; // essai : n'encode que les LIMITE premières secondes
const N = Math.round((LIMITE ?? DUREE) * FPS);

const enc = await browser.newPage();
await enc.goto("file://" + resolve(ICI, "encodeur.html")); // contexte sécurisé exigé par WebCodecs
if (SON) {
  await enc.addScriptTag({ path: resolve(ICI, "musique.js") });
  await enc.addScriptTag({ path: resolve(DOSSIER, "partition.js") });
}
const codec = await enc.evaluate(async (W, H, FPS, DEBIT) => {
  for (const codec of ["avc1.640028", "avc1.4d0028", "avc1.42e028"]) {
    const cfg = { codec, width: W, height: H, bitrate: DEBIT, framerate: FPS, avc: { format: "avc" }, latencyMode: "quality" };
    const ok = await VideoEncoder.isConfigSupported(cfg).catch(() => ({ supported: false }));
    if (!ok.supported) continue;
    window.__video = [];
    window.__avcC = null;
    window.__err = null;
    window.__encoder = new VideoEncoder({
      output: (chunk, meta) => {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        window.__video.push({ data, key: chunk.type === "key" });
        if (meta?.decoderConfig?.description && !window.__avcC) window.__avcC = new Uint8Array(meta.decoderConfig.description);
      },
      error: (e) => (window.__err = String(e)),
    });
    window.__encoder.configure(cfg);
    return codec;
  }
  return null;
}, W, H, FPS, DEBIT);
if (!codec) throw new Error("Encodeur H.264 indisponible dans ce Chrome");
console.log(`Vidéo ${codec} ${DEBIT / 1e6} Mbit/s, ${N} images (${(N / FPS).toFixed(1)} s à ${FPS} i/s)${SON ? " + musique AAC" : ""}`);

const debut = Date.now();
for (let i = 0; i < N; i++) {
  await anim.evaluate((t) => window.render(t), i / FPS);
  const jpg = await anim.screenshot({ type: "jpeg", quality: 93, encoding: "base64" });
  await enc.evaluate(
    async (b64, i, FPS) => {
      const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bmp = await createImageBitmap(new Blob([bin], { type: "image/jpeg" }));
      const frame = new VideoFrame(bmp, { timestamp: Math.round((i * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
      window.__encoder.encode(frame, { keyFrame: i % (FPS * 2) === 0 });
      frame.close();
      bmp.close();
      while (window.__encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
      if (window.__err) throw new Error(window.__err);
    },
    jpg, i, FPS,
  );
  if (i % 300 === 0) process.stdout.write(`  ${i}/${N} (${Math.round((Date.now() - debut) / 1000)} s)\n`);
}

const taille = await enc.evaluate(async (W, H, FPS, SON, DUREE_SON) => {
  await window.__encoder.flush();
  if (window.__err) throw new Error(window.__err);

  /* ------------------------------------------------ musique → AAC */
  const SR = 48000, PRIMING = 2112; // décalage mesuré de l'encodeur AAC : compensé en avançant la source
  const audio = [];
  let asc = null;
  if (SON) {
    const buf = await window.composerMusique({ ...window.PARTITION, duree: DUREE_SON }, SR);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let erreur = null;
    const aenc = new AudioEncoder({
      output: (c, m) => {
        const d = new Uint8Array(c.byteLength); c.copyTo(d); audio.push({ data: d, key: true });
        if (m?.decoderConfig?.description && !asc) asc = new Uint8Array(m.decoderConfig.description);
      },
      error: (e) => (erreur = e),
    });
    aenc.configure({ codec: "mp4a.40.2", sampleRate: SR, numberOfChannels: 2, bitrate: 192000 });
    for (let i = PRIMING; i < L.length; i += 1024) {
      const n = Math.min(1024, L.length - i), d = new Float32Array(n * 2);
      d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
      aenc.encode(new AudioData({ format: "f32-planar", sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(((i - PRIMING) * 1e6) / SR), data: d }));
    }
    await aenc.flush();
    if (erreur) throw erreur;
  }

  /* ------------------------------------------------ muxeur MP4 */
  const cat = (arrs) => { const n = arrs.reduce((s, a) => s + a.length, 0); const o = new Uint8Array(n); let k = 0; for (const a of arrs) { o.set(a, k); k += a.length; } return o; };
  const u8 = (v) => new Uint8Array([v & 255]);
  const u16 = (v) => new Uint8Array([(v >> 8) & 255, v & 255]);
  const u32 = (v) => new Uint8Array([(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
  const str = (s) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));
  const zeros = (n) => new Uint8Array(n);
  const box = (type, ...p) => { const b = cat(p); return cat([u32(b.length + 8), str(type), b]); };
  const full = (type, v, f, ...p) => box(type, u8(v), new Uint8Array([(f >> 16) & 255, (f >> 8) & 255, f & 255]), ...p);
  const descr = (tag, ...p) => { const b = cat(p); return cat([u8(tag), u8(b.length), b]); };
  const matrice = cat([u32(0x00010000), u32(0), u32(0), u32(0), u32(0x00010000), u32(0), u32(0), u32(0), u32(0x40000000)]);

  const pistes = [
    { id: 1, type: "vide", ts: FPS * 1000, delta: 1000, ech: window.__video },
    ...(SON ? [{ id: 2, type: "soun", ts: SR, delta: 1024, ech: audio }] : []),
  ];
  // entrelacement : un bloc par seconde et par piste
  const blocs = [];
  for (const p of pistes) { p.blocs = []; p.parBloc = []; }
  const finS = Math.ceil(Math.max(...pistes.map((p) => (p.ech.length * p.delta) / p.ts))) + 1;
  for (let s = 0; s < finS; s++)
    for (const p of pistes) {
      const a = Math.ceil((s * p.ts) / p.delta), z = Math.min(p.ech.length, Math.ceil(((s + 1) * p.ts) / p.delta));
      if (z <= a) continue;
      const b = { data: cat(p.ech.slice(a, z).map((e) => e.data)) };
      blocs.push(b); p.blocs.push(b); p.parBloc.push(z - a);
    }
  const dureeMs = (p) => Math.round((p.ech.length * p.delta * 1000) / p.ts);
  const stsc = (p) => {
    const e = []; p.parBloc.forEach((n, i) => { if (!e.length || e[e.length - 1][1] !== n) e.push([i + 1, n]); });
    return full("stsc", 0, 0, u32(e.length), ...e.flatMap(([f, n]) => [u32(f), u32(n), u32(1)]));
  };
  const avc1 = () => box("avc1", zeros(6), u16(1), u16(0), u16(0), zeros(12), u16(W), u16(H), u32(0x00480000), u32(0x00480000), u32(0), u16(1),
    cat([u8(8), str("PRECONIA"), zeros(23)]), u16(0x0018), u16(0xffff), box("avcC", window.__avcC));
  const mp4a = () => box("mp4a", zeros(6), u16(1), zeros(8), u16(2), u16(16), u16(0), u16(0), u32(SR * 65536),
    full("esds", 0, 0, descr(0x03, u16(2), u8(0), descr(0x04, u8(0x40), u8(0x15), zeros(3), u32(192000), u32(192000), descr(0x05, asc)), descr(0x06, u8(0x02)))));
  const trak = (p, offsets) => box("trak",
    full("tkhd", 0, 3, u32(0), u32(0), u32(p.id), u32(0), u32(dureeMs(p)), zeros(8), u16(0), u16(0), u16(p.type === "soun" ? 0x0100 : 0), u16(0), matrice,
      u32(p.type === "vide" ? W * 65536 : 0), u32(p.type === "vide" ? H * 65536 : 0)),
    box("mdia",
      full("mdhd", 0, 0, u32(0), u32(0), u32(p.ts), u32(p.ech.length * p.delta), u16(0x55c4), u16(0)),
      full("hdlr", 0, 0, u32(0), str(p.type), zeros(12), str(p.type === "vide" ? "VideoHandler" : "SoundHandler"), zeros(1)),
      box("minf",
        p.type === "vide" ? full("vmhd", 0, 1, u16(0), u16(0), u16(0), u16(0)) : full("smhd", 0, 0, u16(0), u16(0)),
        box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
        box("stbl",
          full("stsd", 0, 0, u32(1), p.type === "vide" ? avc1() : mp4a()),
          full("stts", 0, 0, u32(1), u32(p.ech.length), u32(p.delta)),
          ...(p.type === "vide" ? [full("stss", 0, 0, u32(p.ech.filter((e) => e.key).length), ...p.ech.flatMap((e, i) => (e.key ? [u32(i + 1)] : [])))] : []),
          stsc(p),
          full("stsz", 0, 0, u32(0), u32(p.ech.length), ...p.ech.map((e) => u32(e.data.length))),
          full("stco", 0, 0, u32(offsets.length), ...offsets.map(u32))))));
  const moov = (base) => {
    let k = base;
    const off = new Map(blocs.map((b) => { const o = k; k += b.data.length; return [b, o]; }));
    return box("moov",
      full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(Math.max(...pistes.map(dureeMs))), u32(0x00010000), u16(0x0100), zeros(10), matrice, zeros(24), u32(pistes.length + 1)),
      ...pistes.map((p) => trak(p, p.blocs.map((b) => off.get(b)))));
  };
  const ftyp = box("ftyp", str("isom"), u32(512), str("isom"), str("iso2"), str("avc1"), str("mp41"));
  const m0 = moov(0);
  const mdat = cat(blocs.map((b) => b.data));
  window.__mp4 = cat([ftyp, moov(ftyp.length + m0.length + 8), u32(mdat.length + 8), str("mdat"), mdat]);
  return window.__mp4.length;
}, W, H, FPS, SON, N / FPS);

const parts = [];
for (let k = 0; k < taille; k += 4_000_000) {
  const b64 = await enc.evaluate((k) => {
    const s = window.__mp4.subarray(k, k + 4_000_000);
    let bin = "";
    for (let i = 0; i < s.length; i += 0x8000) bin += String.fromCharCode(...s.subarray(i, i + 0x8000));
    return btoa(bin);
  }, k);
  parts.push(Buffer.from(b64, "base64"));
}
writeFileSync(SORTIE, Buffer.concat(parts));
await browser.close();
console.log(`${SORTIE} : ${(taille / 1e6).toFixed(1)} Mo, ${N} images, ${Math.round((Date.now() - debut) / 1000)} s de rendu`);
