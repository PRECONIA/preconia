#!/usr/bin/env bash
# Mesure d'audience Umami sur le VPS PRECONIA (sans cookie, données en France) — à lancer en root,
# depuis une copie du dossier deploy/ :
#
#   sudo bash deploy/installer-umami.sh
#
# Installe PostgreSQL (accès local par socket, sans mot de passe : l'utilisateur système « umami »
# correspond au rôle PostgreSQL « umami »), construit Umami dans /srv/umami/releases/<version>,
# et lance le service sur 127.0.0.1:3001 — JAMAIS exposé tel quel : preconia.fr ne relaie que le
# script et le point de collecte (/_m/…), et le tableau de bord (stats.preconia.fr) n'est activé
# qu'après le changement du mot de passe administrateur par défaut (voir LISEZMOI.md).
# Idempotent : relancer avec une autre version met Umami à jour (migrations de base comprises).

set -euo pipefail

ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VERSION="${UMAMI_VERSION:-v3.5.1}"
PNPM_VERSION=12.3.4
RACINE=/srv/umami
ENV=/etc/umami/umami.env

[ "$(id -u)" -eq 0 ] || { echo "À lancer avec sudo." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive
etape() { printf '\n\033[1m▸ %s\033[0m\n' "$*"; }
en_umami() { sudo -u umami -H env NEXT_TELEMETRY_DISABLED=1 "$@"; }

# ---------------------------------------------------------------------------------------------
etape "PostgreSQL"
apt-get -y -q install postgresql >/dev/null
systemctl enable --now postgresql >/dev/null 2>&1
echo "  $(sudo -u postgres psql -tAc 'select version()' | cut -d, -f1)"

etape "Utilisateur système, rôle et base « umami »"
id umami >/dev/null 2>&1 || useradd --system --home-dir "$RACINE" --shell /usr/sbin/nologin umami
install -d -o umami -g umami "$RACINE" "$RACINE/releases"
sudo -u postgres psql -tAc "select 1 from pg_roles where rolname='umami'" | grep -q 1 || sudo -u postgres createuser umami
sudo -u postgres psql -tAc "select 1 from pg_database where datname='umami'" | grep -q 1 || sudo -u postgres createdb -O umami umami

# ---------------------------------------------------------------------------------------------
etape "Configuration (/etc/umami/umami.env, lisible par umami seulement)"
install -d -m 0750 -o root -g umami /etc/umami
if [ ! -s "$ENV" ]; then
  # APP_SECRET : aléatoire, généré ici et jamais affiché. umask restreint au seul sous-shell (sinon
  # il s'appliquerait à la suite du script, et pnpm s'installerait illisible pour « umami »).
  (
    umask 027
    cat > "$ENV" <<EOF
DATABASE_URL=postgresql://umami@localhost/umami?host=/var/run/postgresql
APP_SECRET=$(openssl rand -hex 32)
HOSTNAME=127.0.0.1
PORT=3001
DISABLE_TELEMETRY=1
DISABLE_UPDATES=1
EOF
  )
  chown root:umami "$ENV"
  chmod 0640 "$ENV"
fi

# ---------------------------------------------------------------------------------------------
etape "pnpm $PNPM_VERSION"
[ "$(pnpm -v 2>/dev/null || true)" = "$PNPM_VERSION" ] || npm install -g --silent "pnpm@$PNPM_VERSION"

# ---------------------------------------------------------------------------------------------
cible="$RACINE/releases/$VERSION"
if [ ! -f "$cible/.next/BUILD_ID" ]; then
  etape "Umami $VERSION : récupération et construction (quelques minutes)"
  rm -rf "$cible"
  en_umami git clone --quiet --depth 1 --branch "$VERSION" https://github.com/umami-software/umami.git "$cible"
  en_umami bash -c 'cd "$1" && set -a && . "$2" && set +a && pnpm install --frozen-lockfile --reporter=silent && pnpm build > build.log 2>&1 || { tail -n 40 build.log; exit 1; }' _ "$cible" "$ENV"
  grep -E "Database connection successful|migrations|Compiled" "$cible/build.log" | tail -n 4 || true
fi
ln -sfn "$cible" "$RACINE/current.tmp" && mv -Tf "$RACINE/current.tmp" "$RACINE/current"

# ---------------------------------------------------------------------------------------------
etape "Service umami"
install -m 0644 "$ICI/umami.service" /etc/systemd/system/umami.service
install -m 0644 "$ICI/stats.caddy" /etc/caddy/stats.caddy
install -m 0640 -o root -g umami "$ICI/umami-purge.sql" /etc/umami/purge.sql
install -m 0644 "$ICI/umami-purge.service" /etc/systemd/system/umami-purge.service
install -m 0644 "$ICI/umami-purge.timer" /etc/systemd/system/umami-purge.timer
systemctl daemon-reload
systemctl enable umami >/dev/null 2>&1
systemctl enable --now umami-purge.timer >/dev/null 2>&1
systemctl restart umami
for _ in $(seq 1 40); do curl -fs -o /dev/null http://127.0.0.1:3001/script.js && break; sleep 1; done
printf '  script.js : %s · tableau de bord : %s\n' \
  "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3001/script.js)" \
  "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3001/login)"

echo "  Purge des données de plus de 25 mois : $(systemctl is-enabled umami-purge.timer) (chaque nuit, umami-purge.timer)"

etape "Terminé"
echo "  Umami tourne sur 127.0.0.1:3001 (non exposé). Étape suivante : changer le mot de passe admin"
echo "  par un tunnel SSH, puis activer stats.preconia.fr (deploy/LISEZMOI.md)."
