/* Partition musicale de la vidéo CSAR (75 s), lue par media/outils/musique.js.
   La mineur, 120 BPM ; minutages calés sur les scènes de video.html. */
window.PARTITION = {
  duree: 75,
  progression: [
    { basse: 45, accord: [57, 60, 64], arp: [69, 72, 76, 81] }, // la m
    { basse: 41, accord: [57, 60, 65], arp: [65, 69, 72, 77] }, // fa
    { basse: 36, accord: [55, 60, 64], arp: [67, 72, 76, 79] }, // do
    { basse: 43, accord: [55, 59, 62], arp: [67, 71, 74, 79] }, // sol
  ],
  kick: [[8, 60], [68, 73.5]],
  basse: [[8, 60], [68, 74]],
  clap: [[34, 60], [68, 73.5]],
  hatsDoubles: [[34, 46]],
  filtreArp: [[0, 700], [7.5, 2400], [34, 4300], [46, 3000], [60, 1100], [67.8, 6500], [68.2, 3200], [75, 1800]],
  nappeForte: [[60, 68]],
  roulement: [64, 68],
  montees: [[0.8, 3.4, 0.2], [62, 68, 0.26]],
  impacts: [[3.4, 0.6], [68, 0.9]],
  souffles: [7, 17.5, 34, 46, 61],
  frappes: [[18.9, 20.1, 12], [24.3, 25.5, 12], [28.6, 29.6, 7]],
  clics: [49.7, 53.3, 56.1],
  carillons: [56.15],
  accordFinal: 72,
};
