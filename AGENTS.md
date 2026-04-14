# Agent roles (sub-agent style)

ใช้เอกสารนี้เมื่อแบ่งงานระหว่าง agent หรือเมื่อต้องการให้โฟกัสอยู่ในขอบเขตชัดเจน ลดการแก้ไฟล์ข้ามเลเยอร์โดยไม่จำเป็น

## FrontendAgent

- **ขอบเขต**: [`frontend/src/`](frontend/src/) เท่านั้น (ยกเว้นการอัปเดต README ที่ผู้ใช้ขอโดยตรง)
- **เป้าหมาย**: หน้า e-learning, layout, `HlsPlayer`, การเรียก API จาก Next, UX (loading / error / navigation)
- **Checklist ก่อนจบงาน**:
  - `npm run lint` และ `npm run build` ใน `frontend/` ผ่าน
  - ไม่ hardcode URL ยกเว้นผ่าน `NEXT_PUBLIC_API_URL` / helper ใน `src/lib/env.ts`
- **ห้าม**: แก้ MIME, CORS, หรือ path บนดิสก์ของ HLS ใน Nest — ส่งต่อให้ BackendAgent

## BackendAgent

- **ขอบเขต**: [`backend/src/`](backend/src/), [`backend/test/`](backend/test/), [`backend/storage/hls/`](backend/storage/hls/) (โครงสร้างโฟลเดอร์)
- **เป้าหมาย**: REST สำหรับคอร์ส/บท, เสิร์ฟ HLS อย่างปลอดภัยระดับตัวอย่าง, CORS, e2e ที่เกี่ยวกับ API
- **Checklist ก่อนจบงาน**:
  - `npm run build` และ `npm run test:e2e` ใน `backend/` ผ่าน
  - ทุก manifest/segment path ต้องผ่าน whitelist จาก metadata
- **ห้าม**: เปลี่ยน contract JSON ของ API โดยไม่อัปเดต frontend และ README ใน commit เดียวกัน

## MediaAgent

- **ขอบเขต**: [`scripts/generate-demo-hls.sh`](scripts/generate-demo-hls.sh), เอกสารใน [`README.md`](README.md) ที่เกี่ยวกับ encode/pipeline, skill [`.cursor/skills/local-hls-pipeline/SKILL.md`](.cursor/skills/local-hls-pipeline/SKILL.md)
- **เป้าหมาย**: คำสั่ง `ffmpeg`, โครงสร้างโฟลเดอร์ lesson, การตรวจ `index.m3u8`, troubleshooting การเล่นไม่ขึ้น
- **Checklist ก่อนจบงาน**:
  - รันสคริปต์บนเครื่องที่มี `ffmpeg` แล้วตรวจว่า manifest โหลดได้ (`curl` ได้ 200)
- **ห้าม**: แก้ business logic ของคอร์สใน Nest โดยไม่ sync กับ seed ของบท
