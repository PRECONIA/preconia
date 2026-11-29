/* Partition musicale de la vidéo VPH (116 s), lue par media/outils/musique.js.
   Mi mineur, 120 BPM (mi m – do – sol – ré) ; minutages calés sur les scènes de video.html. */
window.PARTITION = {
  duree: 116,
  progression: [
    { basse: 40, accord: [55, 59, 64], arp: [64, 67, 71, 76] }, // mi m
    { basse: 36, accord: [55, 60, 64], arp: [64, 67, 72, 76] }, // do
    { basse: 43, accord: [55, 59, 62], arp: [62, 67, 71, 74] }, // sol
    { basse: 38, accord: [54, 57, 62], arp: [62, 66, 69, 74] }, // ré
  ],
  kick: [[8, 100], [108, 114.5]],
  basse: [[8, 100], [108, 115]],
  clap: [[52, 100], [108, 114.5]],
  hatsDoubles: [[72, 100]],
  filtreArp: [[0, 700], [7.5, 2400], [37.5, 3400], [52, 4300], [72, 4800], [100, 1100], [107.8, 6500], [108.2, 3200], [116, 1800]],
  nappeForte: [[100, 108]],
  roulement: [104, 108],
  montees: [[0.8, 3.4, 0.2], [102, 108, 0.26]],
  impacts: [[3.4, 0.6], [108, 0.9]],
  souffles: [8, 16, 37.5, 52, 72, 100],
  frappes: [
    [74.3, 76.1, 23], // « repose jambe électrique »
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [59.6 + k * 0.82, 59.6 + k * 0.82 + 0.7, 9]), // remplissage de la fiche
  ],
  clics: [19.6, 22.0, 24.8, 27.4, 30.0, 32.0, 35.0, 47.5, 57.6, 68.6, 85.6, 90.2],
  carillons: [32.15, 47.55],
  accordFinal: 113,
};
