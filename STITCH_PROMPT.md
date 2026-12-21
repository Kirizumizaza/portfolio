# Prompt สำหรับ Stitch AI (เก็บหลักฐานเปรียบเทียบก่อน–หลัง)

ใบงานกำหนดให้ต้องมีหลักฐาน **Prompt ที่ใช้** และภาพแคปหน้าจอ **รอบแรก vs รอบที่ปรับแก้แล้ว** แนะนำให้ทำตาม 2 รอบนี้ครับ

---

## รอบที่ 1 — Prompt ตั้งต้น (ก๊อปปี้ไปวางใน Stitch AI)

*(ก่อนวาง ให้เปลี่ยนข้อความใน `[...]` เป็นข้อมูลจริงของคุณให้หมด เพื่อไม่ให้ AI แต่งข้อมูลปลอม)*

```text
Design a clean, academic, mobile-first responsive portfolio website for a vocational high school student (ปวช.2) applying for a quota university/college admission.

Target Audience: Academic Admissions Committee / Quota Interviewer.
Tone & Visual Style: Polite, clean, trustworthy, uncluttered, high readability (strong text contrast). NO flashy gradients, NO neon colors, NO decorative clutter.

Strict Color Palette (maximum 3 colors, supporting Light & Dark modes):
- Light Mode (default): Background #F8FAFC (white cards), Text #0F172A, Accent #1D4ED8
- Dark Mode (optional toggle in header): Background #0F172A (elevated dark slate cards), Text #F8FAFC, Accent #60A5FA

Key Signature UX Features:
1. Segmented view-mode toggle in the sticky header: "ดูง่าย" (Simple / 10-second scan) and "ดูละเอียด" (Detailed view).
   - In "ดูง่าย" mode, all 6 required sections stay visible but concise and scannable.
   - In "ดูละเอียด" mode, sections expand with highlighted subjects table, skill usage notes, project problem/process/learnings, and certificate details.
2. Compact Sun/Moon icon button in the sticky header to switch between Light Mode (default for academic committees) and Dark Mode (high contrast in low-light viewing).

Required 6 Sections (Thai language only, NO Lorem Ipsum, NO fake data):
1. Hero Section: Formal portrait photo frame, full name "[ชื่อ-นามสกุลจริง]", grade & major "ปวช.2 สาขา[สาขาที่เรียน]", clear quota goal "[เป้าหมายยื่นโควต้า]", two action buttons ("ดูผลงานเด่น" and "ดาวน์โหลด PDF Portfolio"), and 3 summary stat cards (GPAX, project count, certificate count).
2. About Me & Academic Profile: Short bio (4–5 lines max), current GPAX "[0.00]", notable subjects, 3 key strengths relevant to the target major, and a 3-step learning timeline (ปวช.1 → ปวช.2 → เป้าหมายโควต้า) shown in "ดูละเอียด" mode.
3. Skills & Tools: Split clearly into Hard Skills and Soft Skills. Do NOT use percentage bars. Use honest level badges only: "เคยทำโปรเจกต์จริง", "ใช้งานได้ดี", "พื้นฐาน".
4. Projects / Portfolio: Category filter pills ("ทั้งหมด / งานเดี่ยว / งานกลุ่ม") with dynamic counts, plus 3 real project cards with image slots, project type badge (งานเดี่ยว / งานกลุ่ม), exact personal role, tools used, outcome, and a "ดูรายละเอียดผลงาน" button opening a modal with demo/source links.
5. Activities & Certificates: 3 certificate/activity cards with image slots (clickable to zoom), year, organizing body, and brief relevance note.
6. Contact: Polite email with a copy button, phone number, GitHub/portfolio link, and a scannable QR Code card linking to the live portfolio website (also visible when printing PDF).

Layout Requirement: Must work cleanly on both Desktop (1280px+) and Mobile (375px) with zero horizontal overflow.
```

> **สิ่งที่ต้องแคปเก็บไว้หลังรอบที่ 1:**
> 1. ภาพหน้าจอ Prompt รอบที่ 1
> 2. ภาพผลลัพธ์ UI รอบแรก (Desktop + Mobile)

---

## รอบที่ 2 — Prompt สั่งปรับปรุง UI (เพื่อให้เห็นการคิดวิเคราะห์จริง)

หลังดูผลรอบแรก ให้เลือกปรับแก้จริงอย่างน้อย 2–3 จุด เช่นตัวอย่างด้านล่าง (ปรับตามสิ่งที่ผลรอบแรกยังบกพร่องจริง):

```text
Please refine the previous design based on an academic admissions review:
1. Make the sticky header cleaner on 375px mobile screens so the brand name, the "ดูง่าย / ดูละเอียด" toggle, and the menu button fit on one row with zero wrapping or overflow.
2. Ensure all skill items use only horizontal label badges ("เคยทำโปรเจกต์จริง", "ใช้งานได้ดี", "พื้นฐาน") with zero progress bars or percentages.
3. Strengthen visual hierarchy in the Hero section so the interviewer understands name, major, quota goal, and GPAX within 10 seconds. Place the formal portrait above text on mobile and on the right side on desktop.
4. Keep strict 3-color discipline (#F8FAFC background, #0F172A text, #1D4ED8 accent) and increase spacing and text contrast inside project cards and certificate cards for easier reading.
```

> **สิ่งที่ต้องแคปเก็บไว้หลังรอบที่ 2:**
> 1. ภาพหน้าจอ Prompt รอบที่ 2
> 2. ภาพผลลัพธ์ UI รอบที่ปรับแก้แล้ว (Desktop + Mobile 375px)
> 3. จัดเรียงเทียบกัน **ก่อนแก้ vs หลังแก้** ในเอกสาร/สไลด์ส่งครู

---

## เช็กลิสต์ก่อนส่งงาน (กันหัก 5 คะแนน)
- [ ] ค้นหาคำว่า `[` ใน `index.html` ด้วย Ctrl+F ใน VS Code แล้วเปลี่ยนเป็นข้อมูลจริงจนไม่เหลือสักตัว
- [ ] ไม่มีชื่อ `John Doe`, ไม่มี `Lorem Ipsum`, ไม่มีภาษาอังกฤษมั่วๆ จาก AI
- [ ] ไม่มีหลอดเปอร์เซ็นต์ทักษะ (เช่น `HTML 95%`)
- [ ] รูปถ่ายหน้าตรง รูปผลงาน และเกียรติบัตรครบทุกใบใน `assets/` และแสดงผลไม่พัง
- [ ] เปิด DevTools ย่อจอเป็น **375px** แล้วไม่มีแถบเลื่อนแนวนอน ไม่มีข้อความทับกัน
- [ ] เตรียมไฟล์แคปหน้าจอ Prompt รอบแรก + รอบแก้ + เปรียบเทียบก่อน–หลังครบถ้วน
