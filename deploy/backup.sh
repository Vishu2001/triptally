#!/bin/sh
# Runs in the "backup" container. Saves the database (prices, fare history, requested places, votes, accounts) to
# deploy/backups every night at 03:45 India time, and keeps the last 14. That's just after the daily fare
# check, so Neon is awake anyway. The database is at Neon and the copies are here: losing either one loses nothing.
#
#   One right now:   docker compose exec backup sh /backup.sh now
#   Put one back:    gunzip -c backups/<file>.sql.gz | docker compose exec -T backup sh /backup.sh restore
#                    (into an empty database: make a new one at Neon and put its address in .env first)
set -eu
db="${DATABASE_URL#jdbc:}"

save() {
  file="/backups/triptally-$(date +%Y-%m-%d-%H%M)"
  # Into a temporary name first, so a failed dump never looks like a good backup.
  pg_dump --no-owner --no-privileges "$db" > "$file.part" || { rm -f "$file.part"; return 1; }
  gzip -c "$file.part" > "$file.sql.gz"
  rm "$file.part"
  ls -1t /backups/triptally-*.sql.gz | tail -n +15 | xargs -r rm --
  echo "Saved $file.sql.gz"
  [ -z "${PING_URL:-}" ] || wget -q -O /dev/null "$PING_URL" || echo "Couldn't reach BACKUP_PING_URL"
}

case "${1:-nightly}" in
  now) save ;;
  restore) psql -q -v ON_ERROR_STOP=1 "$db" ;;
  nightly)
    while true; do
      # Seconds until the next 03:45 (13500 s after midnight).
      now=$(( ($(date +%s) + 19800) % 86400 ))
      sleep $(( (13500 - now + 86400 - 1) % 86400 + 1 ))
      save || echo "Backup failed"
    done ;;
esac
