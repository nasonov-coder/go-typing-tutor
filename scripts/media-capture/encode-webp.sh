#!/usr/bin/env bash
# Convert the raw capture output in docs/media/ to WebP:
#   - 0*.png  ->  0*.webp        (still images, cwebp)
#   - demo.webm  ->  demo.webp   (animated, ffmpeg + img2webp)
#
# Deletes the source PNG/WebM files on success.
set -euo pipefail

cd "$(dirname "$0")/../.."
MEDIA=docs/media

command -v cwebp    >/dev/null || { echo "cwebp not found (install libwebp)"; exit 1; }
command -v img2webp >/dev/null || { echo "img2webp not found (install libwebp)"; exit 1; }
command -v ffmpeg   >/dev/null || { echo "ffmpeg not found"; exit 1; }

shopt -s nullglob
for f in "$MEDIA"/0*.png; do
  out="${f%.png}.webp"
  cwebp -quiet -q 82 "$f" -o "$out"
  echo "wrote $out"
  rm "$f"
done

if [[ -f "$MEDIA/demo.webm" ]]; then
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  ffmpeg -loglevel error -y -i "$MEDIA/demo.webm" \
    -vf "fps=12,scale=800:-1:flags=lanczos" \
    "$tmp/f_%04d.png"
  img2webp -quiet -loop 0 -min_size -d 83 -lossy -q 65 -m 6 \
    "$tmp"/f_*.png -o "$MEDIA/demo.webp"
  echo "wrote $MEDIA/demo.webp"
  rm "$MEDIA/demo.webm"
fi
