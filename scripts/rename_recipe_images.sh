#!/usr/bin/env bash
# ==============================================================================
# EX9: Batch Rename Recipe Image Files
# Normalizes filenames in a recipe assets directory to lowercase kebab-case
# with sequential zero-padded index prefixes (e.g., recipe-001-saffron-risotto.jpg).
# Supports --dry-run mode to preview changes safely before renaming.
# ==============================================================================

set -euo pipefail

TARGET_DIR="${1:-./src/assets/images}"
DRY_RUN="${2:-}"
PREFIX="recipe"
COUNTER=1

if [[ ! -d "$TARGET_DIR" ]]; then
  echo "Error: Directory '$TARGET_DIR' does not exist." >&2
  exit 1
fi

slugify() {
  local input="$1"
  echo "$input" \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g' \
    | sed -E 's/^-+|-+$//g'
}

echo "Scanning recipe images in: $TARGET_DIR"
[[ "$DRY_RUN" == "--dry-run" ]] && echo "[DRY RUN] No files will be modified."

shopt -s nullglob
for filepath in "$TARGET_DIR"/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}; do
  [[ -e "$filepath" ]] || continue

  filename="$(basename "$filepath")"
  extension="${filename##*.}"
  extension_lc="$(echo "$extension" | tr '[:upper:]' '[:lower:]')"
  stem="${filename%.*}"
  clean_slug="$(slugify "$stem")"
  padded_index="$(printf "%03d" "$COUNTER")"

  # Avoid double-prefixing if already normalized
  if [[ "$clean_slug" == ${PREFIX}-[0-9][0-9][0-9]-* ]]; then
    new_name="${clean_slug}.${extension_lc}"
  else
    new_name="${PREFIX}-${padded_index}-${clean_slug}.${extension_lc}"
  fi

  dest_path="${TARGET_DIR}/${new_name}"

  if [[ "$filepath" != "$dest_path" ]]; then
    if [[ "$DRY_RUN" == "--dry-run" ]]; then
      echo "  WOULD RENAME: $filename -> $new_name"
    else
      mv -n -- "$filepath" "$dest_path"
      echo "  RENAMED: $filename -> $new_name"
    fi
  else
    echo "  SKIPPED (already normalized): $filename"
  fi

  COUNTER=$((COUNTER + 1))
done

echo "Batch normalization complete. Processed $((COUNTER - 1)) files."
