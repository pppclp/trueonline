# TrueOnline Home Next

ฉบับตรวจของโปรเจกต์ trueonline-home-finder-pin ใช้ React และ TypeScript สำหรับโครงหน้า และ Vite สำหรับพัฒนาและสร้างไฟล์เผยแพร่

## เริ่มต้น

ใช้ Node.js 22 ขึ้นไป

```sh
npm ci
npm run dev
```

`npm run build` ตรวจ TypeScript และสร้างเว็บไซต์ใน `dist/` พร้อมซอร์สโค้ด `dist/TrueOnline_React_Source.zip` รัน `npm run preview` เพื่อตรวจไฟล์ที่สร้างแล้ว

## จุดแก้ไข

- `src/main.tsx` จัดการส่วนหัว โลโก้ และโครงหน้าร่วม
- `src/journey.js` จัดการหน้าจอ การนำทาง สถานะระหว่างขั้นตอน และธุรกรรมจำลอง
- `src/commercial.js` เก็บแพ็กเกจ บริการเสริม เงื่อนไข ราคา และหลักการแนะนำ
- `src/location.js` และ `src/location-adapter.js` จัดการค้นหา แผนผัง และผลการเช็กพื้นที่ตัวอย่าง
- `src/journey.css` และ `src/location-journey.css` กำหนดรูปแบบบนมือถือและเดสก์ท็อป

`/trueonline/#start` เปิดหน้าแรก และ `/trueonline/#coverage` เปิดหน้าเช็กพื้นที่โดยตรง สถานะการทดลองเก็บใน session ของแท็บตามความเหมาะสม

ระบบใช้ที่อยู่และสถานะครอบคลุมแบบสาธิต การส่ง OTP การตรวจเอกสาร การตรวจสิทธิ์ การจองคิว การสั่งซื้อ และการติดต่อกลับเป็นการทดลองภายในเบราว์เซอร์ เงื่อนไขสุดท้ายต้องยืนยันกับผู้ให้บริการเมื่อต่อระบบจริง

## GitHub Pages

This export uses TrueOnline Site version 23 (source commit `5e3c2c0af52fe438b9bee82a91a0005fc53e70e2`). Use sample inputs only. The current-location button simulates a position at the Sam Yan demo location. No GPS permission or backend is needed. Demo state can persist in browser storage.

After running `npm run dev` or `npm run preview`, open the displayed server URL at `/trueonline/`. Vite sets the project path in `vite.config.ts`.

1. Choose **GitHub Actions** in **Settings → Pages**.
2. Under **Actions**, select **Deploy prototype to GitHub Pages** and run the workflow on `main`.
3. Check [the home page](https://pppclp.github.io/trueonline/) and [coverage](https://pppclp.github.io/trueonline/#coverage).

The workflow is manual. Review asset permissions and visibility before publishing. Pages can be public even for private repositories. The footer provides a downloadable source ZIP generated with every build.
