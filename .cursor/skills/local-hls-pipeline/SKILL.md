---
name: local-hls-pipeline
description: >-
  Encode local HLS with ffmpeg (lavfi or file inputs), place outputs under
  backend/storage/hls, verify manifests, and troubleshoot Nest/Next playback.
---

# Local HLS pipeline (video-streaming)

## When to use

- You need **demo segments** under `backend/storage/hls/lesson-*`.
- You have **source MP4s** at `videos/clip1.mp4`, `videos/clip2.mp4`, `videos/clip3.mp4` and want packaged HLS for the seeded lessons.
- Playback fails in the browser (404, MIME, CORS, or `manifestLoadError`).
- You are aligning **folder names** with Nest seed metadata.

## Steps

1. **Install ffmpeg** (macOS: `brew install ffmpeg`).
2. **Generate media** from the repo root (pick one path):

   **A — No source clips (lavfi test pattern):**

   ```bash
   chmod +x scripts/generate-demo-hls.sh
   ./scripts/generate-demo-hls.sh
   ```

   **B — Real clips in `videos/`:**

   ```bash
   chmod +x scripts/encode-from-videos.sh
   ./scripts/encode-from-videos.sh
   ```

3. **Verify files** exist:

   ```text
   backend/storage/hls/lesson-1/index.m3u8
   backend/storage/hls/lesson-1/seg000.ts
   ```

4. **Verify HTTP** with the API running:

   ```bash
   curl -I "http://localhost:4000/media/hls/lesson-1/index.m3u8"
   ```

   Expect `200` and `Content-Type: application/vnd.apple.mpegurl`.

5. **Run apps** (`backend` on 4000, `frontend` on 3000) and open the sample course.

## Troubleshooting

- **`manifestLoadError` / 404**: folder name must match `hlsFolder` in Nest seed (`lesson-1` … `lesson-3`).
- **Wrong MIME**: confirm Nest `HlsController` sets types for `.m3u8` / `.ts`.
- **CORS errors**: set `FRONTEND_ORIGIN` on Nest to match the Next origin; set `NEXT_PUBLIC_API_URL` on the client to the Nest base URL.
- **Empty player after encode**: hard-refresh the browser; confirm segments referenced by the playlist exist on disk.

## Production note (no code changes here)

Swap disk paths for **object storage + CDN**, keep the same separation: API for metadata, HTTP for segments, correct cache headers.
