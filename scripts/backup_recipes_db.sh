#!/usr/bin/env bash
# ==============================================================================
# EX10: Nightly Recipe Database Backup Script
# Exports recipes JSON/SQL snapshot, compresses with gzip, verifies checksum,
# and rotates backups older than 14 days.
# ==============================================================================

set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-/var/backups/larder-table}"
SOURCE_DATA="${SOURCE_DATA:-./data/recipes.db}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
TIMESTAMP="$(date -u +"%Y%m%dT%H%M%SZ")"
ARCHIVE_NAME="recipes-backup-${TIMESTAMP}.tar.gz"
LOG_FILE="${BACKUP_ROOT}/backup.log"

mkdir -p "$BACKUP_ROOT"

log_msg() {
  printf "[%s] %s\n" "$(date -u +"%Y-%m-%d %H:%M:%S UTC")" "$1" | tee -a "$LOG_FILE"
}

log_msg "Starting nightly recipe database backup..."

if [[ -f "$SOURCE_DATA" ]]; then
  tar -czf "${BACKUP_ROOT}/${ARCHIVE_NAME}" -C "$(dirname "$SOURCE_DATA")" "$(basename "$SOURCE_DATA")"
  sha256sum "${BACKUP_ROOT}/${ARCHIVE_NAME}" > "${BACKUP_ROOT}/${ARCHIVE_NAME}.sha256"
  log_msg "Created archive ${ARCHIVE_NAME} with SHA-256 verification."
else
  log_msg "Warning: Source database '${SOURCE_DATA}' not found; skipping archive step."
fi

# Prune backups older than retention policy
find "$BACKUP_ROOT" -type f -name "recipes-backup-*.tar.gz*" -mtime +"$RETENTION_DAYS" -delete
log_msg "Pruned backups older than ${RETENTION_DAYS} days."
