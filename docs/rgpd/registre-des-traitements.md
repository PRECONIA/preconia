# Registre des activités de traitement — PRECONIA

Ce registre est tenu en application de l'article 30 du RGPD. Les traitements décrits ici sont continus (journalisation, mesure d'audience). L'exemption prévue à l'article 30.5 pour les structures de moins de 250 personnes ne s'applique donc pas.

L'information des personnes est publiée sur <https://preconia.fr/donnees-personnelles>. Les mentions légales sont sur <https://preconia.fr/mentions-legales>. Les deux pages tirent leurs informations de `lib/editeur.ts`.

**Règle :** tout nouveau traitement (comptes utilisateurs, lettre d'information, nouveau prestataire, nouveau service tiers) doit être ajouté ici **avant** sa mise en ligne. Ensuite, la page « Données personnelles » est mise à jour et `MAJ_DONNEES_PERSONNELLES` est avancée.

| | |
|---|---|
| Responsable du traitement | Dr Thomas BREDEL, éditeur de PRECONIA |
| Contact | preconia@outlook.fr — formulaire https://preconia.fr/contact |
| Délégué à la protection des données | aucun : désignation non obligatoire (art. 37) |
| Dernière mise à jour | 05/12/2026 |

## Ce qui n'est PAS traité

- **Données de santé et données patient** : aucune. Les saisies (parcours VPH, scores, recherches de codes, fiches PDF) sont traitées dans le navigateur. Elles ne sont jamais envoyées au serveur et ne sont pas conservées.
  Il n'y a donc pas d'hébergement de données de santé (HDS) ni d'analyse d'impact (AIPD).
- **Comptes utilisateurs, cookies, publicité** : aucun. Pas non plus de service tiers chargé par les pages : polices, vidéos et scripts sont servis par preconia.fr.

## T1 — Journaux techniques du serveur

| | |
|---|---|
| Finalité | Fonctionnement, sécurité et disponibilité du site (erreurs, abus, attaques) |
| Base légale | Intérêt légitime (art. 6.1.f) |
| Personnes concernées | Visiteurs du site ; personnes tentant d'accéder au serveur |
| Données | **Journal d'accès Caddy** : IP, date, requête, code, taille, user-agent, référent.<br>**Journaux système** (SSH, pare-feu, erreurs TLS) : IP, date, événement. |
| Destinataires | Éditeur ; OVH SAS (sous-traitant, hébergement) |
| Transferts hors UE | Aucun (serveur à Gravelines, France) |
| Conservation | **Journal d'accès** : 14 jours au plus (`deploy/Caddyfile` : fichier quotidien, archives supprimées après 12 jours).<br>**Journaux système** : 5 semaines au plus (rsyslog hebdomadaire, 4 archives ; journald `MaxRetentionSec=4week`, `MaxFileSec=1week`, via `deploy/installer-serveur.sh`). |
| Sécurité | HTTPS imposé (HSTS) ; SSH par clé uniquement ; pare-feu ; mises à jour de sécurité automatiques ; journaux lisibles par root et caddy seulement |

## T2 — Mesure d'audience (Umami, auto-hébergé)

| | |
|---|---|
| Finalité | Statistiques de fréquentation, pour le seul compte de l'éditeur |
| Base légale | Intérêt légitime (art. 6.1.f).<br>Exemption de consentement de l'art. 82 de la loi Informatique et Libertés, selon les conditions CNIL : finalité limitée, statistiques anonymes, pas de recoupement, pas de tiers, pas de suivi inter-sites, conservation de 25 mois au plus. |
| Personnes concernées | Visiteurs du site, sauf opposition ou « Do Not Track » |
| Données | Page vue (sans `?…` ni `#…`), titre, référent ; navigateur, système, appareil, écran, langue.<br>Pays, région et ville déduits de l'IP, puis IP écartée (aucune IP stockée).<br>Identifiant de session : `uuid(site, IP, user-agent, sel mensuel)`, clé `APP_SECRET`, non stocké sur le terminal. |
| Destinataires | Éditeur seul ; OVH SAS (sous-traitant, hébergement) |
| Transferts hors UE | Aucun |
| Conservation | 25 mois au plus : purge quotidienne via `deploy/umami-purge.sql` et `umami-purge.timer` |
| Opposition | Bouton sur /donnees-personnelles (clé `umami.disabled` du stockage local, lue par le script) ; « Do Not Track » respecté |
| Sécurité | Base PostgreSQL locale (socket, pas d'accès réseau) ; tableau de bord stats.preconia.fr protégé par mot de passe et non indexé |

## T3 — Messages de contact

| | |
|---|---|
| Finalité | Répondre aux questions, suggestions et signalements |
| Base légale | Intérêt légitime (art. 6.1.f) |
| Personnes concernées | Personnes qui écrivent à l'éditeur |
| Données | Nom, e-mail, sujet, message (le formulaire prépare un courriel envoyé par la messagerie du visiteur) |
| Destinataires | Éditeur ; Microsoft Ireland Operations Limited (Outlook.com) |
| Transferts hors UE | Possibles vers les États-Unis (Microsoft). Base : décision d'adéquation UE–États-Unis du 10/07/2023 (Data Privacy Framework). |
| Conservation | Durée du traitement de la demande, puis **3 ans au plus après le dernier échange** : suppression manuelle **chaque année** dans la boîte preconia@outlook.fr |
| Sécurité | Compte de messagerie protégé (mot de passe fort et double authentification recommandés) |

## T4 — Réglages conservés dans le navigateur

Ce traitement est purement local : rien n'est transmis.

| | |
|---|---|
| Finalité | Favoris de l'aide au codage (`preconia-codage-favoris`) ; refus de la mesure d'audience (`umami.disabled`) |
| Base légale | Traceurs exemptés de consentement : strictement nécessaires au service demandé, ou conservant le choix de l'utilisateur (art. 82, lignes directrices CNIL 2020-091) |
| Conservation | Jusqu'à suppression par l'utilisateur |

## Tâches périodiques de l'éditeur

- **Chaque année** : supprimer de la boîte de contact les échanges de plus de 3 ans ; relire ce registre et la page « Données personnelles ».
- **À chaque évolution** (comptes, nouveau prestataire, nouvelle fonctionnalité envoyant des données au serveur) : mettre à jour ce registre, puis la page publique.
- **Violation de données** : la notifier à la CNIL dans les 72 heures si elle présente un risque (art. 33). La documenter dans ce dossier, même sans notification.
