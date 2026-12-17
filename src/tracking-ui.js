import { canReschedule, daysUntil, stages } from './tracking-service.js';
import { createReferralUI } from './referral-ui.js';
import './referral.css';

const milestones = [
  ['paper', 'สมัครบริการสำเร็จ'],
  ['shield', 'ตรวจสอบข้อมูลเรียบร้อย'],
  ['calendarCheck', 'ยืนยันคิวติดตั้ง'],
  ['truck', 'ช่างกำลังเดินทาง'],
  ['wifi', 'ติดตั้งสำเร็จ พร้อมใช้งาน']
];
const statusInfo = {
  submitted: ['สมัครบริการสำเร็จ', 'เราได้รับคำสั่งซื้อของคุณแล้ว'],
  verified: ['ตรวจสอบข้อมูลเรียบร้อย', 'กำลังจัดคิวติดตั้งให้คุณ'],
  scheduled: ['ยืนยันวันนัดติดตั้งแล้ว', 'เตรียมจุดติดตั้งและปลั๊กไฟไว้ให้พร้อมในวันนัด'],
  en_route: ['ช่างกำลังเดินทาง', 'กรุณาเตรียมพื้นที่ติดตั้งและรอรับการติดต่อจากช่าง'],
  completed: ['ติดตั้งสำเร็จ พร้อมใช้งาน', 'คุณเริ่มใช้งานอินเทอร์เน็ตได้แล้ว'],
  pending: ['รอยืนยันคิว', 'ระบบจะแสดงวันและเวลาที่นี่เมื่อยืนยันคิวแล้ว'],
  rescheduled: ['เลื่อนนัดแล้ว', 'ตรวจสอบวันและเวลานัดใหม่ด้านบน'],
  failed: ['ติดตั้งไม่สำเร็จ', 'การติดตั้งในรอบนี้ยังไม่เสร็จสมบูรณ์'],
  cancelled: ['ยกเลิกคำสั่งซื้อ', 'คำสั่งซื้อนี้ถูกยกเลิกแล้ว']
};
const special = ['pending', 'failed', 'cancelled'];
const money = new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const stamp = new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dateLabel = new Intl.DateTimeFormat('th-TH', { timeZone: 'Asia/Bangkok', day: 'numeric', month: 'long', year: 'numeric' });
const dateText = date => date ? dateLabel.format(new Date(date + 'T12:00:00+07:00')) : 'รอยืนยันคิว';
const timeText = time => time ? stamp.format(time) + ' น.' : '';
const statusText = order => statusInfo[order.status][0];

function countdown(date) {
  const days = daysUntil(date);
  if (days === 0) return 'วันนี้ถึงวันติดตั้ง';
  return days > 0 ? `อีก ${days} วันถึงวันติดตั้ง` : '';
}

export function createTrackingUI(service, { icon, esc, bindAction, go, render, editAppointment, home }) {
  let kind = 'phone';
  let missing = false;
  let expiryTimer;
  let lookupDestination = 23;
  const label = () => kind === 'phone' ? 'เบอร์โทรศัพท์' : 'เลขบัตรประชาชน';
  const digits = () => kind === 'phone' ? 10 : 13;
  const click = callback => bindAction('click', callback);
  const submit = callback => bindAction('submit', callback);
  const button = (text, callback, style = '') =>
    `<button type="button" class="btn ${style}" ${click(callback)}>${text}</button>`;
  const message = (id, text) => {
    const output = document.getElementById(id);
    if (output) output.textContent = text;
  };
  const setError = (field, output, text) => {
    message(output, text);
    field.setAttribute('aria-invalid', String(Boolean(text)));
    if (text) field.focus();
  };
  const referral = createReferralUI(service, { icon, esc, click, button, render, timeText });

  function beginLookup(destination = 23) {
    lookupDestination = destination === 36 ? 36 : 23;
    service.beginLookup();
    kind = 'phone';
    missing = false;
    go(27);
  }

  function lookup() {
    const field = document.getElementById('track-identifier');
    const value = field.value.trim();
    if (!new RegExp(`^[0-9]{${digits()}}$`).test(value)) {
      setError(field, 'track-error', `กรอก${label()}ให้ครบ ${digits()} หลัก`);
      return;
    }
    if (service.lookup(kind, value)) go(28);
    else {
      missing = true;
      render();
    }
  }

  function lookupView() {
    return `<section class="tracking-shell tracking-lookup" aria-labelledby="track-title">
      <h1 id="track-title">ติดตามสถานะการติดตั้ง</h1>
      <p class="muted">ตรวจสอบวันนัดและความคืบหน้าการติดตั้งเน็ตบ้านของคุณ</p>
      <div class="tracking-surface">
        <div class="tracking-tabs" role="group" aria-label="เลือกวิธีค้นหา">
          ${[['phone', 'เบอร์โทรศัพท์'], ['citizen', 'เลขบัตรประชาชน']].map(([value, text]) => `<button type="button" aria-pressed="${kind === value}" ${click(() => { kind = value; missing = false; render(); })}>${text}</button>`).join('')}
        </div>
        <form ${submit(lookup)} autocomplete="off" novalidate>
          <label class="field" for="track-identifier">${label()}</label>
          <input class="input" id="track-identifier" type="text" inputmode="numeric" maxlength="${digits()}" autocomplete="off" aria-describedby="track-sample track-error" placeholder="${digits()} หลัก">
          <p class="tracking-hint" id="track-sample">ข้อมูลจำลอง · ใช้${label()}ตัวอย่าง <strong>${kind === 'phone' ? '0800000000' : '0000000000000'}</strong></p>
          <p id="track-error" class="tracking-error" aria-live="polite"></p>
          ${missing ? `<p role="status">ไม่พบคำสั่งซื้อจากข้อมูลนี้ ลองตรวจสอบตัวเลขอีกครั้ง</p>${button('ลองใหม่', () => { missing = false; render(); document.getElementById('track-identifier')?.focus(); })}` : '<button type="submit" class="btn">ตรวจสอบสถานะ</button>'}
        </form>
      </div>
    </section>`;
  }

  function verifyOtp(eventTarget) {
    const field = eventTarget.querySelector('input');
    const valid = /^[0-9]{6}$/.test(field.value.trim());
    const result = valid ? service.verifyOtp(field.value.trim()) : 'format';
    if (result === 'verified') {
      const orders = service.orders();
      if (orders.length === 1) service.selectOrder(orders[0].id);
      go(lookupDestination === 36 ? 36 : orders.length === 1 ? 23 : 29);
      return;
    }
    setError(field, 'track-error', {
      expired: 'รหัสหมดอายุแล้ว กรุณาส่งรหัสอีกครั้ง',
      locked: 'กรอกรหัสผิดหลายครั้ง กรุณาส่งรหัสอีกครั้ง',
      invalid: 'รหัส OTP ไม่ถูกต้อง',
      format: 'กรอกรหัส OTP ให้ครบ 6 หลัก'
    }[result]);
  }

  function otpView() {
    return `<section class="tracking-shell tracking-lookup" aria-labelledby="track-title">
      <h1 id="track-title">ยืนยันตัวตนด้วย OTP</h1>
      <p class="muted">ยืนยันด้วยเบอร์ที่ลงทะเบียนไว้ <strong>${esc(service.challengePhone())}</strong></p>
      <form class="tracking-surface" ${submit(verifyOtp)} autocomplete="off" novalidate>
        <label class="field" for="track-otp">รหัส OTP</label>
        <input class="input" id="track-otp" type="text" inputmode="numeric" maxlength="6" autocomplete="off" aria-describedby="track-demo-otp track-error">
        <p class="tracking-hint" id="track-demo-otp">รหัสทดลอง <strong>123456</strong> · ระบบจำลองการส่ง SMS</p>
        <p id="track-error" class="tracking-error" aria-live="polite"></p>
        <button type="submit" class="btn">ยืนยัน OTP</button>
        <button type="button" class="link" ${click(() => {
          const resent = service.resendOtp();
          message('track-notice', resent ? 'ส่งรหัสทดลองอีกครั้งแล้ว' : 'รอ 15 วินาทีก่อนขอรหัสใหม่');
          if (resent) message('track-error', '');
        })}>ส่งรหัสอีกครั้ง</button>
        <p id="track-notice" class="tracking-hint" role="status"></p>
      </form>
    </section>`;
  }

  function orderList() {
    return `<section class="tracking-shell tracking-lookup" aria-labelledby="track-title">
      <h1 id="track-title">เลือกคำสั่งซื้อ</h1><p class="muted">เลือกรายการที่ต้องการติดตาม</p>
      ${service.orders().length ? '' : '<p class="tracking-hint">ยังไม่มีคำสั่งซื้อในบัญชีทดลองนี้</p>'}
      <div class="tracking-orders">${service.orders().map(order => `<button type="button" class="tracking-order" ${click(() => { if (service.selectOrder(order.id)) go(23); })}>
        ${icon('paper')}<span><strong>${esc(order.id)}</strong><span>${esc(order.plan)} · ${esc(order.speed)}</span><small>สมัคร ${esc(timeText(order.submittedAt))}</small><small class="tracking-order-status">${statusText(order)}</small></span>${icon('chevron')}
      </button>`).join('')}</div>
    </section>`;
  }

  function orderSummary(order) {
    const rows = [
      ['เลขที่คำสั่งซื้อ', order.id],
      ['แพ็กเกจ', `${order.plan} · สัญญา ${order.contract} เดือน`],
      ['ความเร็ว', order.speed],
      ['ค่าบริการรายเดือน', `${money.format(order.monthly)} บาท รวม VAT`],
      ['ที่อยู่ติดตั้ง', order.address],
      ['วันและเวลานัด', [dateText(order.date), order.slot && order.slot + ' น.'].filter(Boolean).join(' · ')],
      ['อัปเดตล่าสุด', timeText(order.updatedAt)]
    ];
    return `<section class="tracking-surface tracking-summary" aria-label="ข้อมูลคำสั่งซื้อ">
      <h2>ข้อมูลคำสั่งซื้อ</h2><dl>${rows.filter(([, value]) => value).map(([key, value]) =>
        `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    </section>`;
  }

  function progress(order) {
    const paused = special.includes(order.status);
    const active = order.status === 'rescheduled' ? 2 : stages.indexOf(order.status);
    return `<section class="tracking-progress" data-motion-order="${esc(order.id)}" aria-labelledby="tracking-progress-title">
      <h2 id="tracking-progress-title">ความคืบหน้าการติดตั้ง</h2>
      <ol>${milestones.map(([symbol, name], i) => {
        const current = !paused && i === active;
        const done = (paused ? i <= order.stage : i < active) || (current && order.status === 'completed');
        const date = (done || current) && order.stageTimes[i] ? timeText(order.stageTimes[i]) : '';
        return `<li data-step-state="${current ? 'current' : done ? 'done' : 'upcoming'}"${current ? ' aria-current="step"' : ''}>
          <span class="tracking-step-icon">${icon(symbol)}${done ? icon('check', 'tracking-step-check') : ''}</span>
          <div><strong>${name}</strong>${date ? `<small>${esc(date)}</small>` : ''}</div>
        </li>`;
      }).join('')}</ol>
    </section>`;
  }

  function technician(order) {
    const tech = order.technician;
    if (order.status !== 'en_route' || !tech || !(tech.name || tech.eta || tech.contact)) return '';
    const contact = /^\+?[0-9]{9,15}$/.test(tech.contact || '') ? `<a class="link" href="tel:${esc(tech.contact)}">ติดต่อช่าง</a>` : '';
    return `<section class="tracking-surface tracking-technician">
      <h2>${icon('truck')} ข้อมูลช่าง</h2>
      ${tech.name ? `<p>${esc(tech.name)}</p>` : ''}
      ${tech.eta ? `<p>คาดว่าจะถึง ${esc(tech.eta)}</p>` : ''}${contact}
    </section>`;
  }

  function dashboard(order) {
    const [status, detail] = statusInfo[order.status];
    const activeDate = order.date && ['scheduled', 'rescheduled', 'en_route'].includes(order.status);
    const until = activeDate ? countdown(order.date) : '';
    return `<section class="tracking-shell" aria-labelledby="track-title">
      <h1 id="track-title">ติดตามสถานะการติดตั้ง</h1>
      <div class="tracking-appointment">
        <div><p>${activeDate ? 'วันนัดติดตั้งของคุณ' : 'สถานะคำสั่งซื้อของคุณ'}</p>
          <strong class="tracking-date">${activeDate ? esc(dateText(order.date)) : status}</strong>
          ${activeDate ? `<p class="tracking-time">${esc(order.slot)} น.</p>` : ''}</div>
        <span class="tracking-date-icon">${icon(activeDate ? 'calendarCheck' : 'clock')}</span>
        <div class="tracking-hero-status">${activeDate ? `<strong>${status}</strong>` : ''}${until ? `<span>${until}</span>` : ''}<p>${detail}</p></div>
      </div>
      ${progress(order)}${technician(order)}${orderSummary(order)}
      <p class="tracking-hint">สถานะและวันนัดเป็นข้อมูลจำลอง</p>
      ${service.canComplete(order) ? `<div class="reward-demo-update">${button('จำลองติดตั้งและเปิดใช้งาน', () => {
        if (service.completeInstallation()) render();
      }, 'secondary')}</div>` : ''}
      <div class="actions tracking-actions">
        ${canReschedule(order) ? button('เปลี่ยนวันนัดหมาย', () => editAppointment(order), 'secondary') : ''}
        ${service.orders().length > 1 ? button('ดูคำสั่งซื้ออื่น', () => go(29), 'secondary') : ''}
        ${button('กลับหน้าแรก', home, 'ghost')}
      </div>
    </section>`;
  }

  function openDashboard(order, page) {
    if (service.selectOrder(order.id)) go(page);
    else beginLookup(page);
  }

  function trackingTabs(page) {
    return `<div class="tracking-tabs unified-tracking-tabs" role="group" aria-label="มุมมองการติดตาม">
      ${[[23, 'calendarCheck', 'การติดตั้ง'], [36, 'gift', 'ชวนเพื่อน']].map(([target, symbol, text]) => `
        <button type="button" aria-pressed="${page === target}" ${click(() => { if (page !== target) go(target); })}>
          ${icon(symbol)}${text}
        </button>`).join('')}
      </div>`;
  }

  function success(order) {
    const appointment = [dateText(order.date), order.slot && order.slot + ' น.'].filter(Boolean).join(' · ');
    return `<section class="tracking-shell reward-success" aria-labelledby="track-title">
      <div class="tracking-success reward-confirmation">
        ${icon('check', 'largeicon')}<h1 id="track-title">สมัครบริการสำเร็จ!</h1>
        <p class="reward-order-number"><span class="muted">เลขที่คำสั่งซื้อ</span><strong>${esc(order.id)}</strong></p>
        <p><strong>${esc(order.plan)} · ${esc(order.speed)}</strong></p>
        <p>${esc(appointment)}</p>
        ${order.addons?.length ? `<p class="muted">${order.addons.map(item => esc(item.name) + (item.quantity > 1 ? ' × ' + item.quantity : '')).join(' · ')}</p>` : ''}
        ${order.solarInterest ? '<p class="muted">สนใจ Solar Cell · รอเจ้าหน้าที่แนะนำ (จำลอง)</p>' : ''}
        ${order.address ? `<p class="reward-confirmation-address muted">${esc(order.address)}</p>` : ''}
        <p class="tracking-hint">การสมัครจำลอง ไม่มีคำสั่งซื้อหรือการเรียกเก็บเงินจริง</p>
      </div>
      ${referral.successCard(order.customerId, () => openDashboard(order, 36))}
      <div class="actions tracking-actions">${button('ติดตามสถานะการติดตั้ง', () => openDashboard(order, 23))}
        ${button('กลับหน้าแรก', home, 'secondary')}</div>
    </section>`;
  }

  function watchSession(page, rescheduling) {
    clearTimeout(expiryTimer);
    const until = service.expiresAt();
    if (until && (page === 23 || page === 29 || page === 36 || rescheduling)) {
      expiryTimer = setTimeout(() => beginLookup(page === 36 ? 36 : 23), Math.max(0, until - Date.now()));
    }
  }

  return {
    beginLookup,
    success,
    watchSession,
    renderPage(page) {
      if (page === 27) return lookupView();
      if (page === 28) return otpView();
      if (page === 29) return orderList();
      if (!service.authorized()) return lookupView();
      const tabs = trackingTabs(page);
      if (page === 36) return `<div class="tracking-shell">${tabs}${referral.dashboard()}</div>`;
      const order = service.selectedOrder();
      return tabs + (order ? dashboard(order) : orderList());
    }
  };
}
