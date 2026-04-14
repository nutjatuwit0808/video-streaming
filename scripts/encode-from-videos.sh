#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VIDEOS="${ROOT}/videos"
HLS_ROOT="${ROOT}/backend/storage/hls"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is required. Install it (e.g. brew install ffmpeg) and re-run."
  exit 1
fi

require_file() {
  local f="$1"
  if [[ ! -f "$f" ]]; then
    echo "Missing file: $f"
    echo "Place clip1.mp4, clip2.mp4, and clip3.mp4 under ${VIDEOS}/ (see videos/README)."
    exit 1
  fi
}

encode_pair() {
  local input="$1"
  local lesson="$2"
  local out="${HLS_ROOT}/${lesson}"
  mkdir -p "${out}"
  echo "Encoding ${input} -> ${out}/"
  ffmpeg -y -hide_banner -loglevel error \
    -i "${input}" \
    -c:v libx264 -pix_fmt yuv420p -preset veryfast -profile:v baseline \
    -c:a aac -b:a 128k \
    -hls_time 6 -hls_playlist_type vod -hls_list_size 0 \
    -hls_segment_filename "${out}/seg%03d.ts" \
    "${out}/index.m3u8"
}

require_file "${VIDEOS}/clip1.mp4"
require_file "${VIDEOS}/clip2.mp4"
require_file "${VIDEOS}/clip3.mp4"

encode_pair "${VIDEOS}/clip1.mp4" "lesson-1"
encode_pair "${VIDEOS}/clip2.mp4" "lesson-2"
encode_pair "${VIDEOS}/clip3.mp4" "lesson-3"

echo "Done. HLS output is under ${HLS_ROOT}/lesson-{1,2,3}/. Start the backend and open the Next.js app."
