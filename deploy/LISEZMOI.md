# Hébergement de PRECONIA sur VPS OVH

Depuis décembre 2026, preconia.fr est servi par un VPS OVH situé à Gravelines (GRA8, France), sous Ubuntu 26.04 LTS.
Il remplace Vercel, qui avait mis le site en pause le 04/12/2026 : son offre gratuite plafonne les écritures de cache et les requêtes.

- `vps-22609223.vps.ovh.net` — IPv4 `51.210.104.100` — IPv6 `2001:41d0:305:2100::b9fb`
- Connexion : `ssh ubuntu@51.210.104.100`, par clé uniquement.

## Architecture

```
Internet ──443──▶ Caddy (HTTPS Let's Encrypt, zstd/gzip, HSTS, www → preconia.fr)
                    └──▶ 127.0.0.1:3000  next start  (service systemd « preconia », utilisateur preconia)
                                          /srv/preconia/current → releases/<date>
```

- Chaque version est construite dans son propre dossier, `/srv/preconia/releases/<date>`.
  Le lien `current` ne bascule qu'après un build réussi. Les 3 dernières versions sont gardées.
- Les pages générées à la demande (fiches CIM-10, CCAM, LPP) sont mises en cache sur le disque, dans la version en ligne.
  Ici, aucune facturation à l'écriture ni à la requête.
- Le serveur ne stocke aucune donnée.
  Le code est sur GitHub, et le serveur se reconstruit à l'identique avec `installer-serveur.sh`.
  Quand les comptes utilisateurs arriveront, il faudra une sauvegarde chiffrée quotidienne hors du VPS (Object Storage OVH).

| Fichier | Rôle | Sur le serveur |
|---|---|---|
| `installer-serveur.sh` | installation initiale (idempotente) | lancé une fois |
| `preconia.service` | service Next.js durci | `/etc/systemd/system/` |
| `Caddyfile` | site preconia.fr et www | `/etc/caddy/preconia.caddy`, activé à la bascule |
| `deployer.sh` | déploiement, retour arrière | `/usr/local/bin/preconia-deployer` |
| `umami-purge.sql`, `.service`, `.timer` | purge des statistiques de plus de 25 mois | `/etc/umami/`, `/etc/systemd/system/` |
| `../scripts/verifier-urls.mjs` | contrôle des 27 787 adresses du sitemap, des redirections, du 404 | — |

## Installation initiale (une fois)

```bash
scp -r deploy ubuntu@51.210.104.100:/tmp/
ssh ubuntu@51.210.104.100 'sudo bash /tmp/deploy/installer-serveur.sh vps-22609223.vps.ovh.net'
```

Ce que fait le script :
- met le système à jour et active les mises à jour de sécurité automatiques (redémarrage à 4 h 30 si nécessaire) ;
- n'autorise plus la connexion SSH que par clé ;
- configure le pare-feu (22, 80, 443) et crée 2 Go de swap ;
- installe Node 24 et Caddy depuis leurs dépôts officiels, puis crée l'utilisateur `preconia` ;
- installe le service et lance un premier déploiement.

L'argument facultatif sert de nom de test : il est servi en HTTPS avant la bascule.

## Bascule du DNS (preconia.fr quitte Vercel)

1. Vérifier le serveur avant la bascule, en s'y connectant en SSH : `node --no-warnings scripts/verifier-urls.mjs http://127.0.0.1:3000`, lancé depuis `/srv/preconia/current`.
   Le contrôle doit afficher « Tout est conforme ».
2. Activer le site dans Caddy :
   `sudo ln -sf /etc/caddy/preconia.caddy /etc/caddy/sites.d/preconia.caddy && sudo systemctl reload caddy`
3. Dans la zone DNS OVH de preconia.fr :
   - `A` sur `@` : remplacer `216.198.79.1` (Vercel) par `51.210.104.100` ;
   - ajouter `AAAA` sur `@` : `2001:41d0:305:2100::b9fb`, **seulement si l'IPv6 du VPS répond depuis l'extérieur**.
     Sinon, Let's Encrypt et les visiteurs en IPv6 échoueraient ;
   - `www` : remplacer le `CNAME cname.vercel-dns.com.` par `A 51.210.104.100`, plus `AAAA 2001:41d0:305:2100::b9fb` à la même condition ;
   - pendant la bascule, TTL à 300 s ; le remonter ensuite à 3600 s.
4. Dès que le DNS répond la nouvelle adresse, Caddy obtient les certificats en moins d'une minute
   (vérification : `dig +short preconia.fr`).
5. Contrôle final depuis l'extérieur : `node scripts/verifier-urls.mjs` (base https://preconia.fr par défaut).
   Il ajoute la vérification http → https et www → preconia.fr.
6. Supprimer l'accès de test : `sudo rm /etc/caddy/sites.d/test.caddy && sudo systemctl reload caddy`.

Search Console : rien à faire. Le domaine ne change pas, donc pas d'outil « changement d'adresse ».

## Déployer une nouvelle version

Après un push sur `main` :

```bash
ssh ubuntu@51.210.104.100 'sudo preconia-deployer'                  # dernière version de main
ssh ubuntu@51.210.104.100 'sudo preconia-deployer --prechauffer'    # … et génère toutes les pages en tâche de fond
ssh ubuntu@51.210.104.100 'sudo preconia-deployer --retour'         # revenir à la version précédente
```

Si la nouvelle version ne répond pas, le script revient seul à la précédente.
Un échec de build ne touche jamais le site en ligne.

## Mesure d'audience (Umami)

Umami 3 est installé par `installer-umami.sh`, avec sa base PostgreSQL locale.
- **Pas de cookie, pas d'adresse IP conservée** : pas de bandeau de consentement (conditions d'exemption de la CNIL).
  Le site le décrit sur `/donnees-personnelles`, qui offre aussi l'opposition ; le registre est dans `docs/rgpd/`.
- **Conservation : 25 mois au plus.** `umami-purge.timer` lance chaque nuit `umami-purge.sql` (copié en `/etc/umami/purge.sql`).
  Vérification : `systemctl list-timers umami-purge.timer`.
- **Service** `umami`, sur `127.0.0.1:3001`.
- **Configuration** : `/etc/umami/umami.env`. Accès à la base par socket, sans mot de passe. Le secret de l'application est généré sur place et n'est jamais affiché.
- **Collecte** : preconia.fr ne relaie vers Umami que `/_m/script.js` et `/_m/api/send` (voir `Caddyfile`).
- **Tableau de bord** : `https://stats.preconia.fr`, non indexé. Il demande l'entrée DNS `stats CNAME preconia.fr.`.

Mise en service :
1. Ouvrir un tunnel depuis le Mac, `ssh -N -L 3001:127.0.0.1:3001 ubuntu@51.210.104.100`, puis aller sur http://localhost:3001.
   L'utilisateur se connecte avec le compte par défaut d'Umami et **change le mot de passe** (*Settings > Profile*).
2. Toujours dans Umami, *Settings > Websites > Add website* : nom PRECONIA, domaine `preconia.fr`.
   Reporter l'identifiant obtenu dans `UMAMI_SITE` (`app/layout.tsx`), puis publier.
3. Activer le tableau de bord public :
   `sudo ln -sf /etc/caddy/stats.caddy /etc/caddy/sites.d/stats.caddy && sudo systemctl reload caddy`

Mise à jour d'Umami : `sudo UMAMI_VERSION=vX.Y.Z bash deploy/installer-umami.sh`. Les migrations de la base sont appliquées au build.

## Surveillance

- Service : `systemctl status preconia` ; journaux : `journalctl -u preconia -f`.
- Accès : `/var/log/caddy/preconia.log` (JSON), un fichier par jour. Les adresses IP sont conservées 14 jours au plus (RGPD).
- Journaux système (SSH, pare-feu) : 5 semaines au plus (rsyslog hebdomadaire, 4 archives ; journald réglé par `installer-serveur.sh`).
- Ces durées sont annoncées sur `/donnees-personnelles` et dans `lib/editeur.ts` : les modifier ensemble.
- Mises à jour automatiques : `/var/log/unattended-upgrades/`.
