# Vidéo « PRECONIA Aide au codage CSAR »

Motion design de 75 s (1920×1080, 30 i/s) aux couleurs du module CSAR, avec une musique électro originale
(`musique.js`, synthèse Web Audio : aucun échantillon, aucun droit tiers).

- `video.html` : l'animation. Ouverte dans un navigateur, elle se lit en boucle ; `video.html?t=30` fige l'image à 30 s.
  Tout est calculé par `render(t)` : modifier un texte ou un minutage se fait dans ce fichier.
- `musique.js` : la musique (la mineur, 120 BPM), calée sur les scènes ; `node ecouter-musique.mjs` la rend seule en WAV.
- `rendre.mjs` : rendu MP4 sans ffmpeg (Chrome + WebCodecs H.264 et AAC + muxeur MP4 intégré). `SANS_SON=1` pour une version muette.
  - master 14 Mbit/s : `node rendre.mjs`
  - version web 5 Mbit/s : `DEBIT=5000000 node rendre.mjs PRECONIA-CSAR-explication-web.mp4`
- `verifier.mjs` : contrôle de lecture (durée, dimensions, images décodées).
- `images-fixes.mjs` : captures fixes à des instants donnés (contrôle de mise en page).

Site : la version web est copiée dans `public/videos/preconia-csar-demo.mp4` (lecteur : `components/csar/CsarDemo.tsx`).

Exemples tirés de l'outil réel : recherche « fausse route » (3 actes), faute « dégluttition », ancien code NKR+010 → 07S07,
transcodages CER+223 → 07S10 et GLJ+050 → 04S08, composition 07S07 + QF.
