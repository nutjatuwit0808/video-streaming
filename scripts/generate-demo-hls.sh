#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
HLS_ROOT="${ROOT}/backend/storage/hls"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is required. Install it (e.g. brew install ffmpeg) and re-run."
  exit 1
fi

encode_lesson() {
  local name="$1"
  local out="${HLS_ROOT}/${name}"
  mkdir -p "${out}"
  echo "Encoding ${name} -> ${out}"
  ffmpeg -y -hide_banner -loglevel error \
    -f lavfi -i "testsrc=duration=6:size=640x360:rate=30" \
    -f lavfi -i "sine=frequency=880:duration=6" \
    -c:v libx264 -pix_fmt yuv420p -preset veryfast -profile:v baseline \
    -c:a aac -b:a 96k \
    -hls_time 2 -hls_playlist_type vod -hls_list_size 0 \
    -hls_segment_filename "${out}/seg%03d.ts" \
    "${out}/index.m3u8"
}

encode_lesson "lesson-1"
encode_lesson "lesson-2"
encode_lesson "lesson-3"

echo "Done. Start backend and open the Next.js app to play the lessons."
