# Video Streaming Lab (Local-first)

โปรเจกต์ตัวอย่างสำหรับเรียนรู้ **Video Streaming Infrastructure** แบบแยกชั้นชัด: **metadata ทาง REST** กับ **การส่งวิดีโอแบบ HLS ผ่าน HTTP** โดยรันทั้งหมดบนเครื่อง ไม่บังคับใช้บริการ third-party ในโค้ด (ส่วนขยายไปคลาวด์อธิบายไว้ด้านล่าง)

## ภาพรวม

- **Frontend**: [Next.js 15](frontend/) (App Router) — UI แนว e-learning ตัวอย่าง 1 คอร์ส 3 บท
- **Backend**: [NestJS 11](backend/) — API คอร์ส/บท + เสิร์ฟไฟล์ HLS (`.m3u8`, `.ts`) พร้อม MIME และ CORS สำหรับ dev
- **วิดีโอ**: เก็บเป็นไฟล์ใต้ `backend/storage/hls/{lesson-folder}/` สร้างด้วย `ffmpeg` (ดูหัวข้อ Media)

## โครงสร้าง repository

```text
video-streaming/
  README.md                 # เอกสารหลัก (ไฟล์นี้)
  AGENTS.md                 # บทบาทย่อยของ agent สำหรับงานแยกส่วน
  videos/                   # ต้นทาง MP4 (clip1–3) — ดู videos/README; *.mp4 ถูก ignore จาก git
  scripts/
    generate-demo-hls.sh    # สร้างตัวอย่าง HLS แบบไม่ต้องมีไฟล์ต้นทาง (ใช้ lavfi)
    encode-from-videos.sh   # แปลง videos/clip{1,2,3}.mp4 → HLS ใต้ backend/storage/hls/
  backend/                  # NestJS — พอร์ตค่าเริ่มต้น 4000
  frontend/                 # Next.js — พอร์ตค่าเริ่มต้น 3000
  .cursor/
    rules/                  # กฎโปรเจกต์สำหรับ Cursor
    skills/
      local-hls-pipeline/   # Skill: pipeline วิดีโอในเครื่อง
```

**หมายเหตุเรื่อง path:** โฟลเดอร์ต้นทางคือ **`videos/` ที่ root ของ repo** (เช่น `video-streaming/videos/clip1.mp4`) ไม่ใช่ path แบบ root ของระบบปฏิบัติการอย่าง `/videos/` โดยอัตโนมัติ ถ้าต้องการเก็บไฟล์ที่อื่น สามารถสร้าง **symlink** ชื่อ `videos` ชี้ไปยังโฟลเดอร์นั้น หรือแก้ path ในสคริปต์ [`scripts/encode-from-videos.sh`](scripts/encode-from-videos.sh) ให้ตรงกับตำแหน่งจริงของคุณ

## สถาปัตยกรรมการสตรีม (Local)

1. **Encode ครั้งเดียว** (offline): แปลงเป็น HLS — manifest + segments อยู่บนดิสก์
2. **Origin ในเครื่อง**: Nest เสิร์ฟไฟล์เหล่านั้นที่เส้นทาง `/media/hls/...` พร้อม `Content-Type` ที่ถูกต้อง
3. **Client**: Next.js ใช้ **hls.js** (หรือ native HLS บน Safari) โหลด manifest แล้วดึง segment ตามลำดับ

แยกบทบาทแบบเดียวกับ production: **แอปไม่ embed วิดีโอเป็น blob ใน API** แต่ API บอกที่อยู่ของ manifest แล้วให้เบราว์เซอร์ดึงสื่อตรงจาก origin (ที่นี่คือ Nest บน localhost)

## แนวคิด HLS: manifest (`index.m3u8`) กับ segment (ชิ้นเล็กๆ)

ในแบบ **HLS (HTTP Live Streaming)** ที่โปรเจกต์นี้ใช้ วิดีโอถูกแบ่งเป็น **หลายไฟล์สั้นๆ** เรียกว่า **segment** (ที่นี่เป็นไฟล์ `.ts` ซึ่งหมายถึง **MPEG transport stream** — ไม่ใช่ไฟล์ TypeScript) เก็บคู่กับไฟล์ข้อความชื่อ **`index.m3u8`** ซึ่งเป็น **playlist / manifest** เสมือน **สารบัญ**:

- **`index.m3u8`** บอกลำดับและความยาวโดยประมาณของแต่ละ segment (เช่น `#EXTINF` ตามด้วยชื่อไฟล์ `seg000.ts`, `seg001.ts`, …) ไม่ได้เป็นข้อมูลพิกเซลวิดีโอเอง
- **ฝั่งเบราว์เซอร์** (ร่วมกับ **hls.js** บน Chrome/Firefox หรือ native HLS บน Safari) จะ **ดึง manifest ก่อน** แล้ว **ขอแต่ละ segment ทาง HTTP GET ตามลิสต์** มาต่อกันเล่น — เป็นแบบ **client ดึง (pull)** ตามที่ manifest บอก ไม่ใช่เซิร์ฟเวอร์ผลักทุกชิ้นให้เองตามลำดับเดียวกัน

ข้อดีในเชิงระบบ: **เริ่มเล่นกลางคลิปหรือ seek** ได้โดยโหลดเฉพาะ segment ใกล้จุดนั้น, **แคชที่ CDN** ทำกับไฟล์เล็กได้ง่าย, และถ้ามีหลายคุณภาพ (หลาย bitrate) จะมี **master playlist** ชี้ไป playlist ย่อยของแต่ละระดับ — ตัวอย่างใน repo นี้เป็น **ชุดเดียว (single rendition)** พอสำหรับการเรียนรู้

**หมายเหตุสำหรับนักพัฒนา:** โฟลเดอร์ `backend/storage/hls/` ถูก **ยกเว้นจากการคอมไพล์ TypeScript** ใน [`backend/tsconfig.json`](backend/tsconfig.json) เพื่อไม่ให้คอมไพเลอร์พยายามอ่านไฟล์ `.ts` ของวิดีโอเป็นโค้ด

## วางคลิปต้นทาง (MP4)

1. วางไฟล์ชื่อตามนี้ที่โฟลเดอร์ [`videos/`](videos/) (root ของ repo):
   - `clip1.mp4` → หลัง encode จะกลายเป็นบท **lesson-1**
   - `clip2.mp4` → **lesson-2**
   - `clip3.mp4` → **lesson-3**
2. ติดตั้ง `ffmpeg` ให้พร้อมใน PATH
3. จาก root ของ repo รัน:

```bash
chmod +x scripts/encode-from-videos.sh
./scripts/encode-from-videos.sh
```

ผลลัพธ์จะอยู่ที่ `backend/storage/hls/lesson-1/` … `lesson-3/` (ไฟล์ `index.m3u8` + `seg*.ts`) ซึ่งตรงกับ metadata ที่ Nest seed ไว้

ไฟล์ `*.mp4` ใน `videos/` ถูกระบุใน [`videos/.gitignore`](videos/.gitignore) เพื่อไม่ให้ commit คลิปขนาดใหญ่โดยไม่ตั้งใจ

## API contract (NestJS)

| Method | Path | คำอธิบาย |
|--------|------|----------|
| `GET` | `/api/courses/:courseId` | ข้อมูลคอร์ส + รายการ `lessonIds` |
| `GET` | `/api/courses/:courseId/lessons` | รายการบทพร้อม `manifestUrl` (path สัมพัทธ์) |
| `GET` | `/api/courses/:courseId/lessons/:lessonId` | รายละเอียดบทเดียว |

การเล่นวิดีโอ: นำ `manifestUrl` ไปต่อกับ `NEXT_PUBLIC_API_URL` (ค่าเริ่มต้น `http://localhost:4000`) ฝั่ง Next ทำให้เป็น URL แบบเต็มแล้วส่งให้ player

## ขั้นตอนรัน local

แนะนำลำดับดังนี้:

### ก) เตรียมสื่อ (เลือกอย่างใดอย่างหนึ่ง)

- **ใช้คลิป MP4 ของคุณ:** วาง `videos/clip1.mp4` … `clip3.mp4` แล้วรัน `./scripts/encode-from-videos.sh` (ดูหัวข้อ “วางคลิปต้นทาง” ด้านบน)
- **ไม่มีไฟล์ MP4:** รัน `./scripts/generate-demo-hls.sh` เพื่อสร้าง HLS จากสัญญาณจำลอง (`lavfi`) ลง `lesson-1` … `lesson-3`

### ข) Backend

```bash
cd backend
npm install
npm run start:dev
```

ตัวแปรสภาพแวดล้อม (ไม่บังคับ):

- `PORT` — ค่าเริ่มต้น `4000`
- `FRONTEND_ORIGIN` — ค่าเริ่มต้น `http://localhost:3000` (ใช้กับ CORS)

### ค) Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # ปรับ URL ได้ถ้า backend ไม่ได้อยู่ที่ 4000
npm run dev
```

เปิด `http://localhost:3000` แล้วเข้า **Open sample course**

## ffmpeg cookbook (ย่อ)

สคริปต์ `scripts/generate-demo-hls.sh` ใช้แหล่งสัญญาณจำลอง (`lavfi`) เพื่อไม่ต้องมีไฟล์ MP4 ต้นทาง

สคริปต์ `scripts/encode-from-videos.sh` อ่าน `videos/clip{1,2,3}.mp4` แล้วเข้ารหัสเป็น HLS ให้อัตโนมัติ

ถ้าต้องการรัน `ffmpeg` เองทีละบท (จาก root ของ repo) ตัวอย่างเทียบเท่ากับสคริปต์:

```bash
ffmpeg -i videos/clip1.mp4 -c:v libx264 -c:a aac \
  -hls_time 6 -hls_playlist_type vod -hls_list_size 0 \
  -hls_segment_filename "backend/storage/hls/lesson-1/seg%03d.ts" \
  backend/storage/hls/lesson-1/index.m3u8

ffmpeg -i videos/clip2.mp4 -c:v libx264 -c:a aac \
  -hls_time 6 -hls_playlist_type vod -hls_list_size 0 \
  -hls_segment_filename "backend/storage/hls/lesson-2/seg%03d.ts" \
  backend/storage/hls/lesson-2/index.m3u8

ffmpeg -i videos/clip3.mp4 -c:v libx264 -c:a aac \
  -hls_time 6 -hls_playlist_type vod -hls_list_size 0 \
  -hls_segment_filename "backend/storage/hls/lesson-3/seg%03d.ts" \
  backend/storage/hls/lesson-3/index.m3u8
```

ถ้ามีไฟล์ `input.mp4` แบบทั่วไปแล้วต้องการ HLS แบบ VOD:

```bash
ffmpeg -i input.mp4 -c:v libx264 -c:a aac \
  -hls_time 6 -hls_playlist_type vod -hls_list_size 0 \
  -hls_segment_filename "seg%03d.ts" index.m3u8
```

ปรับ `-hls_time`, codec, และขนาดบิตrate ตามเป้าหมายคุณภาพ/ขนาดไฟล์

## ถ้าไม่ต้องการ pre-process (ไม่แพ็ก HLS ล่วงหน้า) มีทางไหนได้บ้าง

โปรเจกต์นี้ใช้แบบ **VOD + HLS ที่แพ็กล่วงหน้า** เพื่อจำลอง production และทดสอบง่าย แต่ในระบบจริงมีทางเลือกที่ไม่ต้อง “เตรียมไฟล์ `.m3u8` + `.ts` บนดิสก์ก่อน” ในลักษณะเดียวกัน ดังนี้:

1. **Progressive MP4 + HTTP Range (`Accept-Ranges`)**  
   เสิร์ฟไฟล์ MP4 เดียว ให้เบราว์เซอร์ดึงเป็นช่วงๆ (seek ได้โดยไม่ต้องโหลดทั้งไฟล์ก่อน) โดยไม่ต้องแตกเป็น HLS segment — เหมาะกับงานง่าย แต่ไม่ได้ให้ **adaptive bitrate** แบบ OTT มาตรฐานเหมือน HLS/DASH หลาย profile

2. **On-the-fly packaging / transmux**  
   เมื่อมีคำขอ ให้เซิร์ฟเวอร์หรือ worker รัน `ffmpeg` (หรือไลบรารีระดับเดียวกัน) แปลง MP4 → fMP4 / HLS / DASH ระหว่างรัน — ผู้ใช้ไม่ต้อง “pre-upload” ชุด segment ล่วงหน้า แต่ระบบยังต้อง **ประมวลผล** ตอนรัน (โหลด CPU, latency, ความซับซ้อนสูงกว่าแพ็กไว้แล้วเสิร์ฟแบบ static)

3. **MPEG-DASH แบบ dynamic / LL-DASH**  
   แนวคิดใกล้เคียง HLS (manifest + เซกเมนต์) แต่โปรโตคอลต่าง; มักยังต้องมีกลไกสร้าง manifest/segment แบบไดนามิกหรือ semi-static

4. **WebRTC**  
   เหมาะกับ **live** และ latency ต่ำมาก สถาปัตยกรรมต่างจาก VOD ที่เป็นไฟล์ + HTTP segment

**สรุป:** “ไม่ pre-process” มักหมายถึง **ย้ายการ encode/package ไปทำตอนรัน** หรือ **ไม่ใช้ adaptive streaming** แต่ใช้ MP4 + Range แทน — ทั้งสองแบบมีข้อดีข้อเสียคนละอย่าง; repo นี้ยังคงโฟกัส HLS แบบแพ็กล่วงหน้าเพื่อการเรียนรู้ที่ชัดเจน

## Big-O และ maintainability (จุดที่ออกแบบในโค้ด)

- **Backend**: สร้าง `Map` สำหรับ course / lesson / โฟลเดอร์ HLS ตอน bootstrap — การค้นหา course หรือ lesson หลังนั้นเป็น **O(1)** amortized ต่อคำขอ แทนการวนซ้ำ nested ทุกครั้ง
- **Frontend**: รายการบทแสดงผลเป็น **O(n)** ต่อจำนวนบท (n เล็กมากในตัวอย่าง); แยก **Client Component** เฉพาะ player เพื่อลดขอบเขต hydration
- **ชื่อและขอบเขตโมดูล**: แยก `courses` กับ `media` ให้เหตุผลเรื่องการดูแลรักษาและการทดสอบ

## ความปลอดภัยแบบเรียนรู้ (ขั้นต่ำ)

- การเสิร์ฟไฟล์ HLS ตรวจสอบว่า `lessonFolder` ตรงกับ metadata ที่ seed ไว้ และใช้ `basename` กับชื่อไฟล์ segment เพื่อลดความเสี่ยง path traversal
- โปรเจกต์ตัวอย่าง **ไม่มี auth / signed URL / DRM**

## ขยายไป production & third-party (อธิบายเท่านั้น)

ลำดับทั่วไปเมื่อออกนอกเครื่อง:

1. **Object storage (เช่น S3)** เก็บ manifest + segments เป็นวัตถุคงที่ ตั้งค่า `Content-Type` เหมือนใน dev
2. **CDN (เช่น CloudFront)** วางไว้หน้า origin เพื่อลด latency และรองรับ concurrent สูง
3. **Transcoding (เช่น MediaConvert, Elastic Transcoder, หรือ ffmpeg บน worker)** สร้างหลาย rendition สำหรับ adaptive bitrate
4. **Signed URL / tokenized manifest** สำหรับคอนเทนต์ที่ต้องควบคุมสิทธิ์
5. **DRM** (Widevine / FairPlay / PlayReady) เมื่อมีข้อกำหนดด้านลิขสิทธิ์

โค้ดใน repo นี้ตั้งใจ **ไม่** import SDK ของผู้ให้บริการเหล่านั้น เพื่อให้โฟกัสการเรียนรู้ที่ชั้นโปรโตคอลและการแยก component

## ข้อจำกัดของตัวอย่าง

- ไม่มีผู้ใช้จริง, ไม่มี analytics, ไม่มี adaptive ladder หลายชั้นในไฟล์ที่ commit (สคริปต์สร้างแบบ single rendition)
- ไม่มีการ resume จากเซิร์ฟเวอร์ — progress bar บนหน้า lesson เป็นเพียงตัวบ่งชี้ตามลำดับบท

## การทดสอบ (backend)

```bash
cd backend
npm run test:e2e
```

ใช้ `watchman: false` ใน `test/jest-e2e.json` เพื่อลดปัญหาแวดล้อม sandbox บางเครื่อง
