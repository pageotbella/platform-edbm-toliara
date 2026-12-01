#!/bin/sh
# Sauvegarde quotidienne : base PostgreSQL + fichiers téléversés, conservés BACKUP_DAYS jours.
# À lancer depuis la racine du dépôt sur le serveur, par exemple via cron :
#   30 2 * * * cd /opt/edbm && ./deploy/backup.sh >> /var/log/edbm-backup.log 2>&1
set -eu

DIR="${BACKUP_DIR:-/var/backups/edbm}"
DAYS="${BACKUP_DAYS:-14}"
STAMP="$(date +%Y-%m-%d_%H%M)"
COMPOSE="docker compose -f docker-compose.prod.yml"

mkdir -p "$DIR"
$COMPOSE exec -T db pg_dump -U edbm -d edbm --format=custom > "$DIR/db_$STAMP.dump"
$COMPOSE exec -T api tar -czf - -C /app uploads > "$DIR/uploads_$STAMP.tar.gz"
find "$DIR" -type f -mtime "+$DAYS" -delete
echo "$(date -Iseconds) sauvegarde OK : $DIR (*_$STAMP)"
