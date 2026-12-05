#!/usr/bin/env bash
# Installation initiale du VPS PRECONIA (Ubuntu 26.04 LTS, OVH). À lancer une fois, en root,
# depuis une copie du dossier deploy/ :
#
#   sudo bash deploy/installer-serveur.sh [nom-de-test]
#
# nom-de-test (facultatif) : nom d'hôte du VPS fourni par OVH (vps-xxxxxxxx.vps.ovh.net), servi en
# HTTPS avant la bascule du DNS pour tester toute la chaîne. À retirer ensuite (voir LISEZMOI.md).
#
# Le script est idempotent : il peut être relancé sans casse. Il ne stocke aucun secret.

set -euo pipefail

ICI="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
RACINE=/srv/preconia
NODE_MAJEUR=24
NOM_TEST="${1:-}"

[ "$(id -u)" -eq 0 ] || { echo "À lancer avec sudo." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive

etape() { printf '\n\033[1m▸ %s\033[0m\n' "$*"; }

# ---------------------------------------------------------------------------------------------
etape "Mises à jour du système et outils de base"
apt-get update -q
apt-get -y -q full-upgrade
apt-get -y -q install ca-certificates curl gnupg git ufw unattended-upgrades \
  debian-keyring debian-archive-keyring apt-transport-https

# ---------------------------------------------------------------------------------------------
etape "Mises à jour de sécurité automatiques (redémarrage à 4 h 30 si le noyau l'exige)"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
EOF
cat > /etc/apt/apt.conf.d/52preconia-unattended <<'EOF'
// Node.js (NodeSource) et Caddy sont aussi mis à jour automatiquement.
Unattended-Upgrade::Origins-Pattern {
  "site=deb.nodesource.com";
  "site=dl.cloudsmith.io";
};
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:30";
EOF

# ---------------------------------------------------------------------------------------------
etape "Accès SSH par clé uniquement (mot de passe et connexion root refusés)"
UTIL_SSH="${SUDO_USER:-ubuntu}"
CLES="$(getent passwd "$UTIL_SSH" | cut -d: -f6)/.ssh/authorized_keys"
if [ -s "$CLES" ]; then
  # « 01- » : sshd retient la PREMIÈRE valeur lue ; ce fichier passe avant 50-cloud-init.conf.
  cat > /etc/ssh/sshd_config.d/01-preconia.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin no
EOF
  sshd -t && systemctl try-reload-or-restart ssh
else
  echo "  ⚠ Aucune clé SSH trouvée pour $UTIL_SSH ($CLES) : connexion par mot de passe laissée active."
fi

# ---------------------------------------------------------------------------------------------
etape "Pare-feu : SSH, HTTP et HTTPS (dont HTTP/3) uniquement"
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw allow OpenSSH >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw allow 443/udp >/dev/null
ufw --force enable >/dev/null
ufw status verbose | sed -n '1,4p'

# ---------------------------------------------------------------------------------------------
etape "Conservation des journaux système : 5 semaines au plus (RGPD, voir /donnees-personnelles)"
# Les journaux système (SSH, pare-feu, erreurs TLS de Caddy) peuvent contenir des adresses IP.
# Fichiers rsyslog : rotation hebdomadaire, 4 archives (réglage Ubuntu, conservé tel quel pour ne
# pas bloquer les mises à jour) → 5 semaines au plus. Journal systemd : aligné sur cette durée.
install -d -m 0755 /etc/systemd/journald.conf.d
cat > /etc/systemd/journald.conf.d/60-preconia-conservation.conf <<'EOF'
[Journal]
MaxFileSec=1week
MaxRetentionSec=4week
EOF
systemctl restart systemd-journald
grep -hE '^\s*(weekly|rotate)' /etc/logrotate.d/rsyslog /etc/logrotate.d/ufw 2>/dev/null | sort | uniq -c | sed 's/^/  /'

# ---------------------------------------------------------------------------------------------
etape "Mémoire d'échange (2 Go) si absente"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
swapon --show

# ---------------------------------------------------------------------------------------------
etape "Node.js $NODE_MAJEUR (dépôt officiel NodeSource)"
install -d -m 0755 /etc/apt/keyrings
if [ ! -s /etc/apt/keyrings/nodesource.gpg ]; then
  curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
fi
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_${NODE_MAJEUR}.x nodistro main" \
  > /etc/apt/sources.list.d/nodesource.list

# ---------------------------------------------------------------------------------------------
etape "Caddy (dépôt officiel) : HTTPS automatique Let's Encrypt"
if [ ! -s /usr/share/keyrings/caddy-stable-archive-keyring.gpg ]; then
  curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
fi
curl -1sLf https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list

apt-get update -q
apt-get -y -q install nodejs caddy
echo "  node $(node -v) · npm $(npm -v) · $(caddy version | cut -d' ' -f1)"

# ---------------------------------------------------------------------------------------------
etape "Utilisateur système « preconia » et dossiers"
id preconia >/dev/null 2>&1 || useradd --system --home-dir "$RACINE" --shell /usr/sbin/nologin preconia
install -d -o preconia -g preconia "$RACINE" "$RACINE/releases"
install -d -o caddy -g caddy /var/log/caddy
# Créé d'avance au nom de caddy : sinon « caddy validate » (lancé en root) le créerait en root et
# le rechargement de Caddy échouerait (permission refusée).
touch /var/log/caddy/preconia.log && chown caddy:caddy /var/log/caddy/preconia.log

# ---------------------------------------------------------------------------------------------
etape "Service PRECONIA, configuration Caddy et commande de déploiement"
install -m 0644 "$ICI/preconia.service" /etc/systemd/system/preconia.service
install -m 0755 "$ICI/deployer.sh" /usr/local/bin/preconia-deployer
# Caddyfile principal : n'importe que les sites actifs de sites.d/. Le site preconia.fr est déposé à
# côté (preconia.caddy) et activé à la bascule du DNS par un lien dans sites.d/ (LISEZMOI.md).
cat > /etc/caddy/Caddyfile <<'EOF'
# Géré par deploy/installer-serveur.sh — sites actifs : /etc/caddy/sites.d/*.caddy
import /etc/caddy/sites.d/*.caddy
EOF
install -m 0644 "$ICI/Caddyfile" /etc/caddy/preconia.caddy
install -d /etc/caddy/sites.d
if [ -n "$NOM_TEST" ]; then
  cat > /etc/caddy/sites.d/test.caddy <<EOF
# Accès de test avant la bascule du DNS — à supprimer ensuite (rm puis systemctl reload caddy).
$NOM_TEST {
	encode zstd gzip
	reverse_proxy 127.0.0.1:3000
}
EOF
fi
systemctl daemon-reload
systemctl enable preconia >/dev/null 2>&1
caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
systemctl enable caddy >/dev/null 2>&1
systemctl reload-or-restart caddy

# ---------------------------------------------------------------------------------------------
etape "Premier déploiement"
/usr/local/bin/preconia-deployer

etape "Terminé"
echo "  Site servi en local sur 127.0.0.1:3000."
[ -n "$NOM_TEST" ] && echo "  Test HTTPS avant bascule : https://$NOM_TEST/"
echo "  preconia.fr s'active à la bascule du DNS : voir deploy/LISEZMOI.md."
exit 0
