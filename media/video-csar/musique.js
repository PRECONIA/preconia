/* Musique originale de la vidéo CSAR (électro, la mineur, 120 BPM), entièrement synthétisée avec
   Web Audio (OfflineAudioContext) : aucun échantillon, aucun droit d'auteur tiers.
   Structure calée sur les scènes de video.html :
     0–8 s     intro : nappes + arpège filtré, montée puis impact sur la révélation « CSAR » (3,4 s)
     8–34 s    groove A : grosse caisse « pompée », basse roulante, charleston, arpège avec écho
     34–60 s   groove B : + claps, arpège plus brillant
     60–68 s   break : la batterie s'arrête, montée et roulement de caisse claire
     68–75 s   impact sur le logo, dernier groove, fondu final
   + souffles aux changements de scène, frappe au clavier pendant les recherches, clics et
   carillon « Copié » dans la scène de composition.
   window.composerMusique(duree, frequence) → Promise<AudioBuffer> (stéréo). */

window.composerMusique = async function composerMusique(DUREE = 75, SR = 48000) {
  const ctx = new OfflineAudioContext(2, Math.ceil(DUREE * SR), SR);
  const BEAT = 0.5, BAR = 2, S16 = BEAT / 4;
  const dans = (t, plages) => plages.some(([a, b]) => t >= a && t < b);
  let graine = 7;
  const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);

  /* ---------------------------------------------------------------- bus et effets */
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, 0);
  master.gain.linearRampToValueAtTime(0.8, 0.5);
  master.gain.setValueAtTime(0.8, DUREE - 2.4);
  master.gain.linearRampToValueAtTime(0, DUREE - 0.05);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.18;
  master.connect(comp).connect(ctx.destination);

  const bruit = ctx.createBuffer(1, SR * 2, SR);
  { const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = alea() * 2 - 1; }
  const impulsion = (duree, pente) => {
    const b = ctx.createBuffer(2, Math.floor(SR * duree), SR);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (alea() * 2 - 1) * Math.pow(1 - i / d.length, pente); }
    return b;
  };
  const reverb = ctx.createConvolver(); reverb.buffer = impulsion(2.6, 2.4);
  const retourRev = ctx.createGain(); retourRev.gain.value = 0.32; reverb.connect(retourRev).connect(master);

  // écho « ping-pong » (croche pointée) pour l'arpège
  const echoIn = ctx.createGain(); echoIn.gain.value = 0.3;
  const dG = ctx.createDelay(1), dD = ctx.createDelay(1); dG.delayTime.value = 0.375; dD.delayTime.value = 0.375;
  const fb = ctx.createGain(); fb.gain.value = 0.38;
  const filtreEcho = ctx.createBiquadFilter(); filtreEcho.type = "lowpass"; filtreEcho.frequency.value = 3200;
  const panG = ctx.createStereoPanner(), panD = ctx.createStereoPanner(); panG.pan.value = -0.7; panD.pan.value = 0.7;
  echoIn.connect(dG); dG.connect(panG).connect(master); dG.connect(dD); dD.connect(panD).connect(master); dD.connect(filtreEcho).connect(fb).connect(dG);

  // bus « pompé » (compression de type sidechain sur la grosse caisse) pour nappes, basse, arpège
  const pompe = ctx.createGain(); pompe.connect(master); pompe.connect(reverb);
  const PLAGES_KICK = [[8, 60], [68, 73.5]];
  pompe.gain.setValueAtTime(1, 0);
  for (let t = 8; t < DUREE; t += BEAT) if (dans(t, PLAGES_KICK)) { pompe.gain.setValueAtTime(0.42, t); pompe.gain.setTargetAtTime(1, t + 0.02, 0.09); }

  /* ---------------------------------------------------------------- harmonie */
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12); // n = note MIDI
  const PROG = [
    { basse: 45, accord: [57, 60, 64], arp: [69, 72, 76, 81] }, // la m
    { basse: 41, accord: [57, 60, 65], arp: [65, 69, 72, 77] }, // fa
    { basse: 36, accord: [55, 60, 64], arp: [67, 72, 76, 79] }, // do
    { basse: 43, accord: [55, 59, 62], arp: [67, 71, 74, 79] }, // sol
  ];
  const accordA = (t) => PROG[Math.floor(t / BAR) % 4];

  /* ---------------------------------------------------------------- instruments */
  function nappe(t, notes, duree, vol = 0.035) {
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1500; f.Q.value = 0.4;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.35); g.gain.setValueAtTime(vol, t + duree - 0.15); g.gain.linearRampToValueAtTime(0, t + duree + 0.5);
    f.connect(g).connect(pompe);
    for (const n of notes) for (const [det, pan] of [[-8, -0.45], [8, 0.45]]) {
      const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(n); o.detune.value = det;
      const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(p).connect(f); o.start(t); o.stop(t + duree + 0.6);
    }
  }
  function basse(t, n, duree = 0.22, vol = 0.2) {
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 6;
    f.frequency.setValueAtTime(1700, t); f.frequency.exponentialRampToValueAtTime(380, t + 0.14);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t + duree);
    f.connect(g).connect(pompe);
    for (const [type, det] of [["sawtooth", -5], ["square", 5]]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(n); o.detune.value = det; o.connect(f); o.start(t); o.stop(t + duree + 0.02); }
    const sub = ctx.createOscillator(); sub.frequency.value = hz(n - 12); const gs = ctx.createGain(); gs.gain.setValueAtTime(vol * 0.9, t); gs.gain.exponentialRampToValueAtTime(0.0008, t + duree);
    sub.connect(gs).connect(pompe); sub.start(t); sub.stop(t + duree + 0.02);
  }
  const filtreArp = ctx.createBiquadFilter(); filtreArp.type = "lowpass"; filtreArp.Q.value = 3;
  const busArp = ctx.createGain(); busArp.gain.value = 1; filtreArp.connect(busArp); busArp.connect(pompe); busArp.connect(echoIn);
  [[0, 700], [7.5, 2400], [34, 4300], [46, 3000], [60, 1100], [67.8, 6500], [68.2, 3200], [DUREE, 1800]].forEach(([t, v], i) =>
    i === 0 ? filtreArp.frequency.setValueAtTime(v, t) : filtreArp.frequency.exponentialRampToValueAtTime(v, t));
  function arp(t, n, vol = 0.05) {
    const o = ctx.createOscillator(); o.type = "square"; o.frequency.value = hz(n);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0006, t + 0.16);
    o.connect(g).connect(filtreArp); o.start(t); o.stop(t + 0.18);
  }
  function kick(t, vol = 0.95) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.4);
    bruitCourt(t, 0.006, "highpass", 3000, 0.25);
  }
  function bruitCourt(t, duree, type, freq, vol, pan = 0, q = 0.7, dest = master) {
    const s = ctx.createBufferSource(); s.buffer = bruit; s.playbackRate.value = 0.8 + alea() * 0.4;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + duree);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    s.connect(f).connect(g).connect(p).connect(dest); s.start(t, alea()); s.stop(t + duree + 0.01);
  }
  const hat = (t, ouvert = false, vol = 0.09) => bruitCourt(t, ouvert ? 0.22 : 0.045, "highpass", 8200, vol, 0.25);
  function clap(t, vol = 0.32) {
    for (const d of [0, 0.011, 0.022]) bruitCourt(t + d, 0.02, "bandpass", 1300, vol, 0, 0.9);
    bruitCourt(t + 0.03, 0.2, "bandpass", 1150, vol * 0.75, 0, 0.8, master);
    bruitCourt(t + 0.03, 0.25, "bandpass", 1150, vol * 0.5, 0, 0.8, reverb);
  }
  function montee(a, b, vol = 0.22) {
    const s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.6; f.frequency.setValueAtTime(300, a); f.frequency.exponentialRampToValueAtTime(7000, b);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, b - 0.02); g.gain.linearRampToValueAtTime(0, b + 0.03);
    s.connect(f).connect(g).connect(master); g.connect(reverb); s.start(a); s.stop(b + 0.05);
    const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(110, a); o.frequency.exponentialRampToValueAtTime(880, b);
    const go = ctx.createGain(); go.gain.setValueAtTime(0.0001, a); go.gain.exponentialRampToValueAtTime(0.03, b - 0.02); go.gain.linearRampToValueAtTime(0, b + 0.03);
    const fo = ctx.createBiquadFilter(); fo.type = "lowpass"; fo.frequency.value = 2500;
    o.connect(fo).connect(go).connect(master); o.start(a); o.stop(b + 0.05);
  }
  function impact(t, vol = 0.85) {
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(80, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.3);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    o.connect(g).connect(master); o.start(t); o.stop(t + 1.7);
    bruitCourt(t, 0.7, "lowpass", 2400, 0.3, 0, 0.5, master);
    bruitCourt(t, 1.6, "lowpass", 3000, 0.35, 0, 0.5, reverb);
  }
  function souffle(fin, vol = 0.1) {
    const a = fin - 0.55, s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(700, a); f.frequency.exponentialRampToValueAtTime(5000, fin);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol, fin - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.25);
    const p = ctx.createStereoPanner(); p.pan.setValueAtTime(-0.6, a); p.pan.linearRampToValueAtTime(0.6, fin + 0.2);
    s.connect(f).connect(g).connect(p).connect(master); s.start(a); s.stop(fin + 0.3);
  }
  function clic(t, vol = 0.13) {
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.03);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.06);
  }
  function carillon(t) {
    [[88, 0], [93, 0.1]].forEach(([n, d]) => {
      const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = hz(n);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.07, t + d + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + d + 0.5);
      o.connect(g).connect(master); g.connect(reverb); o.start(t + d); o.stop(t + d + 0.55);
    });
  }
  const touche = (t) => bruitCourt(t, 0.012, "bandpass", 3200 + alea() * 1200, 0.07, alea() * 0.4 - 0.2, 1.5);

  /* ---------------------------------------------------------------- partition */
  for (let b = 0; b * BAR < DUREE - 0.5; b++) {
    const t0 = b * BAR, c = accordA(t0);
    nappe(t0, c.accord, BAR, t0 >= 60 && t0 < 68 ? 0.045 : 0.032);
    // basse : croches, octave sur les contretemps du 2e et du 4e temps
    if (dans(t0, [[8, 60], [68, 74]]))
      for (let k = 0; k < 8; k++) basse(t0 + k * BEAT / 2, c.basse + ([3, 7].includes(k) ? 12 : 0), 0.22, k % 2 ? 0.15 : 0.2);
    // arpège en doubles croches (motif montant puis descendant)
    const motif = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2];
    for (let k = 0; k < 16; k++) { const t = t0 + k * S16; if (t < DUREE - 1.2) arp(t, c.arp[motif[k]], t < 8 ? 0.035 : 0.05); }
  }
  for (let t = 8; t < DUREE; t += BEAT) {
    if (!dans(t, PLAGES_KICK)) continue;
    kick(t);
    hat(t + BEAT / 2, (Math.round(t / BEAT) % 8) === 7);
    if (dans(t, [[34, 46]])) hat(t + BEAT / 4, false, 0.05), hat(t + (3 * BEAT) / 4, false, 0.05);
    if (dans(t, [[34, 60], [68, 73.5]]) && Math.round(t / BEAT) % 2 === 1) clap(t);
  }
  // break 60–68 : roulement de caisse claire qui accélère
  for (let t = 64; t < 68; ) { const p = (t - 64) / 4; clap(t, 0.1 + 0.25 * p); t += p < 0.5 ? BEAT / 2 : p < 0.85 ? BEAT / 4 : BEAT / 8; }
  // montées et impacts
  montee(0.8, 3.4, 0.2); impact(3.4, 0.6);
  montee(62, 68, 0.26); impact(68, 0.9);
  // souffles aux changements de scène (sauf ceux couverts par un impact)
  [7, 17.5, 34, 46, 61].forEach((t) => souffle(t));
  // frappe au clavier (scène de recherche) — mêmes minutages que video.html
  [[18.9, 20.1, 12], [24.3, 25.5, 12], [28.6, 29.6, 7]].forEach(([a, b, n]) => { for (let k = 0; k < n; k++) touche(a + ((b - a) * (k + 0.5)) / n); });
  // clics (composition) et carillon « Copié »
  [49.7, 53.3, 56.1].forEach((t) => clic(t)); carillon(56.15);
  // dernier accord tenu
  nappe(72, PROG[0].accord.concat([69]), 2.6, 0.04);

  const rendu = await ctx.startRendering();
  // normalisation à -1 dBFS
  let crete = 0;
  for (let c = 0; c < 2; c++) { const d = rendu.getChannelData(c); for (let i = 0; i < d.length; i++) crete = Math.max(crete, Math.abs(d[i])); }
  const k = crete > 0 ? 0.89 / crete : 1;
  for (let c = 0; c < 2; c++) { const d = rendu.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; }
  return rendu;
};
