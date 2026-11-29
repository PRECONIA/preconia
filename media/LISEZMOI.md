# Vidéos de démonstration PRECONIA

Motion design 1920×1080 à 30 i/s, avec une musique électro originale synthétisée (Web Audio : aucun échantillon,
aucun droit tiers). Rendu MP4 H.264 + AAC sans ffmpeg, avec Chrome (puppeteer-core) et WebCodecs.

| Dossier | Vidéo | Durée | Sur le site |
|---|---|---|---|
| `video-vph/` | PRECONIA Prescription VPH : parcours guidé, fiches officielles, moteurs de recherche | 1 min 56 | `public/videos/preconia-vph-demo.mp4` |
| `video-csar/` | PRECONIA Aide au codage CSAR : recherche, transcodage, composition | 1 min 15 | `public/videos/preconia-csar-demo.mp4` |

Chaque dossier contient `video.html` (l'animation, déterministe : `render(t)`) et `partition.js` (la musique).
Outils communs dans `outils/` :

- rendu master (14 Mbit/s) : `node media/outils/rendre.mjs media/video-vph media/video-vph/PRECONIA-VPH-explication.mp4`
- version web (5 Mbit/s) : `DEBIT=5000000 node media/outils/rendre.mjs media/video-vph public/videos/preconia-vph-demo.mp4`
- musique seule en WAV : `node media/outils/ecouter-musique.mjs media/video-vph`
- images fixes : `node media/outils/images-fixes.mjs "$PWD/media/video-vph/video.html" <dossier> 12 40 …`
- positions d'éléments (caler le curseur) : `node media/outils/mesurer.mjs media/video-vph 30 '#aTerminer'`
- contrôle de lecture d'un MP4 : `node media/outils/verifier.mjs <fichier.mp4> <dossier> 10 30`

Lecteur et invitation sur le site : `components/preconia/DemoVideo.tsx`. Les MP4 de travail sont ignorés par git
(le master dépasse la limite de 100 Mo de GitHub).
