#!/usr/bin/env bash
# Déploiement de PRECONIA sur le VPS — installé en /usr/local/bin/preconia-deployer.
#
#   sudo preconia-deployer                 dernière version de main (GitHub)
#   sudo preconia-deployer <commit>        une version précise
#   sudo preconia-deployer --retour        revient à la version précédente, sans reconstruire
#   … --prechauffer                        (en plus) génère ensuite toutes les pages du sitemap en
#                                          tâche de fond, pour que Google et les visiteurs les
#                                          trouvent déjà prêtes (journal : /srv/preconia/prechauffage.log)
#
# Chaque version est construite dans son propre dossier (releases/<date>) : le site en ligne n'est
# touché qu'à la bascule du lien « current », après un build réussi, et on revient automatiquement
# à la version précédente si la nouvelle ne répond pas. Les 3 dernières versions sont conservées.

set -euo pipefail

RACINE=/srv/preconia
DEPOT=https://github.com/PRECONIA/preconia.git
GARDER=3
LOCAL=http://127.0.0.1:3000

[ "$(id -u)" -eq 0 ] || { echo "À lancer avec sudo." >&2; exit 1; }
exec 9>/run/preconia-deployer.lock
flock -n 9 || { echo "Un déploiement est déjà en cours." >&2; exit 1; }

REF=main
RETOUR=
PRECHAUFFER=
for a in "$@"; do
  case "$a" in
    --retour) RETOUR=1 ;;
    --prechauffer) PRECHAUFFER=1 ;;
    -*) echo "Option inconnue : $a" >&2; exit 2 ;;
    *) REF="$a" ;;
  esac
done

etape() { printf '\n\033[1m▸ %s\033[0m\n' "$*"; }
en_preconia() { sudo -u preconia -H env NEXT_TELEMETRY_DISABLED=1 "$@"; }
basculer() { ln -sfn "$1" "$RACINE/current.tmp" && mv -Tf "$RACINE/current.tmp" "$RACINE/current"; }

repond() {
  for _ in $(seq 1 40); do
    curl -fs -o /dev/null --max-time 20 "$LOCAL/preconia" && return 0
    sleep 1
  done
  return 1
}

controle() {
  local ko=0 code chemin attendu
  # « / » redirige (308) vers /preconia, comme sur Vercel ; tout le reste doit répondre 200.
  for chemin in / /preconia /aide-codage /aide-codage/cim-10 /aide-codage/ccam /aide-codage/lpp \
                /aide-codage/ngap /aide-codage-csar /scores /sitemap.xml /robots.txt; do
    attendu=200
    [ "$chemin" = / ] && attendu=308
    code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "$LOCAL$chemin") || code=000
    printf '  %s %s\n' "$code" "$chemin"
    [ "$code" = "$attendu" ] || ko=1
  done
  return $ko
}

# Version en ligne avant ce déploiement (vide au tout premier) : cible du lien, sans -f, pour ne
# jamais prendre le chemin du lien lui-même pour une version.
ancienne="$(readlink "$RACINE/current" 2>/dev/null || true)"
case "$ancienne" in "$RACINE"/releases/*) [ -d "$ancienne" ] || ancienne= ;; *) ancienne= ;; esac

# --- Retour arrière ---------------------------------------------------------------------------
if [ -n "$RETOUR" ]; then
  precedente="$(ls -1dt "$RACINE"/releases/*/ 2>/dev/null | sed 's:/$::' | grep -vxF "$ancienne" | head -1 || true)"
  [ -n "$precedente" ] || { echo "Aucune version précédente disponible." >&2; exit 1; }
  etape "Retour à $(basename "$precedente")"
  basculer "$precedente"
  systemctl restart preconia
  repond && controle
  exit $?
fi

# --- Construction d'une nouvelle version ------------------------------------------------------
cible="$RACINE/releases/$(date +%Y%m%d-%H%M%S)"
nettoyer_echec() { echo "✗ Échec : le site en ligne n'a pas été touché." >&2; rm -rf "$cible"; }
trap nettoyer_echec ERR

etape "Récupération de $REF"
en_preconia git clone --quiet --filter=blob:none --no-checkout "$DEPOT" "$cible"
en_preconia git -C "$cible" checkout --quiet "$REF"
echo "  $(en_preconia git -C "$cible" log -1 --format='%h %s' | cut -c1-100)"

etape "Installation des dépendances"
en_preconia bash -c 'cd "$1" && npm ci --no-audit --no-fund --loglevel=error' _ "$cible"

etape "Construction (next build)"
if ! en_preconia bash -c 'cd "$1" && npm run build > build.log 2>&1' _ "$cible"; then
  tail -n 40 "$cible/build.log" >&2
  false
fi
grep -E "Compiled|Generating static pages .*\(([0-9]+)/\1\)" "$cible/build.log" | tail -n 2 || true

trap - ERR

# --- Bascule ----------------------------------------------------------------------------------
etape "Mise en ligne"
basculer "$cible"
systemctl restart preconia
if ! repond || ! controle; then
  echo "✗ La nouvelle version ne répond pas correctement." >&2
  if [ -n "$ancienne" ] && [ -d "$ancienne" ]; then
    echo "  Retour automatique à $(basename "$ancienne")." >&2
    basculer "$ancienne"
    systemctl restart preconia
  fi
  exit 1
fi
echo "  En ligne : $(basename "$cible")"

# --- Ménage : on garde les GARDER versions les plus récentes (jamais celle en ligne) ------------
ls -1dt "$RACINE"/releases/*/ | sed 's:/$::' | tail -n +$((GARDER + 1)) | while read -r vieille; do
  [ "$vieille" = "$cible" ] || rm -rf "$vieille"
done

# --- Préchauffage facultatif ------------------------------------------------------------------
if [ -n "$PRECHAUFFER" ]; then
  etape "Préchauffage de toutes les pages du sitemap (tâche de fond)"
  en_preconia bash -c 'cd "$1" && nohup node --no-warnings scripts/verifier-urls.mjs "$2" < /dev/null > "$3" 2>&1 &' \
    _ "$cible" "$LOCAL" "$RACINE/prechauffage.log"
  echo "  Suivi : tail -f $RACINE/prechauffage.log"
fi
