import { referralCampaign as campaign } from './referral-campaign.js';

const number = new Intl.NumberFormat('th-TH');
const amount = value => number.format(value);
const support = 'ส่งต่อเน็ตบ้านที่ใช่ ให้คนที่คุณรัก';
const statuses = {
  submitted: ['paper', 'สมัครบริการแล้ว'],
  waiting: ['clock', 'รอติดตั้ง'],
  installed: ['check', 'ติดตั้งสำเร็จ'],
  failed: ['help', 'ไม่สำเร็จ']
};

async function copyToClipboard(value) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch { /* Use selection-based copy where clipboard access is restricted. */ }
  const active = document.activeElement;
  const field = document.createElement('textarea');
  field.value = value;
  field.readOnly = true;
  field.className = 'sr-only';
  document.body.append(field);
  field.select();
  field.setSelectionRange(0, value.length);
  try {
    return Boolean(document.execCommand?.('copy'));
  } catch {
    return false;
  } finally {
    field.remove();
    active?.focus();
  }
}

const giftArt = () => `<span class="reward-art" aria-hidden="true">
  <span class="reward-spark reward-spark-left"></span><span class="reward-spark reward-spark-right"></span>
  <span class="reward-box"><i class="reward-bow"></i><i class="reward-box-lid"></i><i class="reward-box-base"></i><i class="reward-ribbon"></i></span>
</span>`;

export function createReferralUI(service, { icon, esc, click, button, render, timeText }) {
  let friendsOpen = false;
  let lastCode = '';
  let lastUnlocked = 0;

  function invite(code, openDashboard) {
    const url = new URL('./', location.href);
    url.searchParams.set('ref', code);
    const link = url.href;
    const notify = text => {
      const toast = document.getElementById('referral-toast');
      if (toast) toast.textContent = text;
    };
    async function copy(value, feedback, inputId) {
      if (await copyToClipboard(value)) {
        notify(feedback);
        return;
      }
      const field = document.getElementById(inputId);
      if (!field) return;
      field.hidden = false;
      field.focus();
      if (field.select) field.select();
      else {
        const text = document.createRange();
        text.selectNodeContents(field);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(text);
      }
      notify('เลือกข้อความแล้ว ใช้คำสั่งคัดลอกของอุปกรณ์ได้เลย');
    }
    async function share() {
      try {
        const data = { title: campaign.title, text: support, url: link };
        if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
          await navigator.share(data);
          notify('แชร์ลิงก์แล้ว');
          return;
        }
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
      await copy(link, 'คัดลอกลิงก์แล้ว', 'referral-link');
    }

    return `<div class="reward-invite">
      <p id="referral-code-label" class="reward-code-label">รหัสเชิญเพื่อนของคุณ</p>
      <div class="reward-code-line">
        <strong id="referral-code" tabindex="-1" aria-labelledby="referral-code-label">${esc(code)}</strong>
        <button type="button" class="reward-copy" aria-label="คัดลอกรหัส" ${click(() => copy(code, 'คัดลอกรหัสแล้ว', 'referral-code'))}>${icon('copy')}</button>
      </div>
      ${button(icon('share') + 'แชร์ลิงก์ชวนเพื่อน', share, 'reward-share')}
      <input class="input reward-link-input" id="referral-link" type="url" aria-label="ลิงก์ชวนเพื่อน" value="${esc(link)}" readonly hidden>
      <div class="reward-invite-links">
        <button type="button" class="link" ${click(() => copy(link, 'คัดลอกลิงก์แล้ว', 'referral-link'))}>คัดลอกลิงก์</button>
        ${openDashboard ? `<button type="button" class="link" ${click(openDashboard)}>ดูสถานะการชวนเพื่อน</button>` : ''}
      </div>
      <p id="referral-toast" class="tracking-hint reward-toast" role="status" aria-live="polite"></p>
    </div>`;
  }

  function successCard(customerId, openDashboard) {
    return `<section class="reward-success-card" aria-labelledby="referral-title">
      ${giftArt()}
      <h2 id="referral-title">ชวนเพื่อนมาใช้ทรู</h2>
      <p>${support}</p>
      <p class="tracking-hint">ชวนเพื่อนติดตั้งเน็ตบ้านทรู รับส่วนลด ${amount(campaign.amountPerMonth)} บาท นาน ${campaign.monthsPerFriend} เดือน / คน · แคมเปญจำลอง</p>
      ${invite(service.referralCode(customerId), openDashboard)}
    </section>`;
  }

  function milestoneView(stats, previous) {
    const goals = campaign.milestones.filter(target => target <= (campaign.maxRewardedFriends ?? Infinity));
    const final = goals.at(-1);
    if (!final) return '';
    const percent = Math.min(100, 100 * stats.rewarded / final);
    const next = goals.find(target => target > stats.rewarded);
    const progressText = stats.installed <= final
      ? `ติดตั้งสำเร็จ ${amount(stats.installed)} จาก ${amount(final)} คน`
      : `ติดตั้งสำเร็จ ${amount(stats.installed)} คน`;
    return `<section class="reward-milestones" aria-labelledby="reward-milestone-title">
      <h2 id="reward-milestone-title">เส้นทางสะสมส่วนลด</h2>
      <ol class="reward-gifts" style="--reward-columns:${goals.length}">${goals.map(target => {
        const unlocked = target <= stats.rewarded;
        const fresh = unlocked && target > previous;
        return `<li class="reward-milestone${unlocked ? ' is-earned' : ''}${target === next ? ' is-next' : ''}${fresh ? ' is-new' : ''}">
          <span class="reward-milestone-icon" role="img" aria-label="คนที่ ${target} ${unlocked ? 'ได้รับสิทธิ์แล้ว' : target === next ? 'เป้าหมายถัดไป' : 'ยังไม่ถึงเป้าหมาย'}">
            ${icon('gift')}${unlocked ? icon('check', 'reward-earned-check') : ''}
          </span><strong>฿${amount(campaign.amountPerMonth * campaign.monthsPerFriend)}</strong></li>`;
      }).join('')}</ol>
      <div class="reward-meter" role="progressbar" aria-label="ความคืบหน้าการติดตั้งของเพื่อน" aria-valuenow="${Math.min(stats.rewarded, final)}" aria-valuemax="${final}" aria-valuetext="${esc(progressText)}"><span style="width:${percent}%"></span></div>
      <p class="tracking-hint">${progressText}${next === undefined ? ' · ครบเป้าหมายที่แสดงแล้ว' : ''}</p>
    </section>`;
  }

  function friendsView(stats) {
    const current = document.getElementById('referral-friends');
    if (current) friendsOpen = current.open;
    return `<details class="reward-friends" id="referral-friends"${friendsOpen ? ' open' : ''}>
      <summary>${icon('users')}<strong>ติดตามสถานะเพื่อนที่ชวน</strong><span>${amount(stats.applied)} คน</span>${icon('chevron')}</summary>
      ${stats.friends.length ? `<ul>${stats.friends.map(friend => {
        const [symbol, label] = statuses[friend.status];
        const reward = friend.reward;
        return `<li><span class="reward-friend-icon" data-status="${friend.status}">${icon(symbol)}</span>
          <div><strong>เพื่อนคนที่ ${friend.number}</strong><span class="reward-friend-status" data-status="${friend.status}">${label}</span>
          <small>อัปเดต ${esc(timeText(friend.updatedAt))}</small>
          ${reward.state !== 'none' ? `<small class="reward-friend-benefit">${reward.state === 'used' ? 'ใช้ส่วนลดแล้ว' : 'ได้รับสิทธิพิเศษ'} · ใช้แล้ว ${reward.usedMonths} จาก ${reward.months} เดือน</small>` : ''}
          ${campaign.demo && reward.state === 'earned' ? `<button type="button" class="link reward-use" ${click(() => {
            if (service.simulateDiscountMonth(friend.id)) render();
          })}>จำลองใช้ส่วนลด 1 เดือน</button>` : ''}</div></li>`;
      }).join('')}</ul>` : '<p class="tracking-hint">ยังไม่มีเพื่อนสมัครผ่านลิงก์ของคุณ</p>'}
    </details>`;
  }

  function terms() {
    return `<div class="reward-terms">
      <button type="button" class="link" ${click(() => {
        const dialog = document.getElementById('reward-terms-dialog');
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      })}>เงื่อนไขการรับสิทธิพิเศษ</button>
      <dialog id="reward-terms-dialog" class="reward-terms-dialog" aria-labelledby="reward-terms-title">
        <h2 id="reward-terms-title">เงื่อนไขการชวนเพื่อนและสิทธิพิเศษ</h2>
        <ul>
          <li>เพื่อนสมัครผ่านลิงก์ของคุณ และติดตั้งพร้อมเปิดใช้งานสำเร็จ จึงได้รับส่วนลด ${amount(campaign.amountPerMonth)} บาทต่อเดือน นาน ${campaign.monthsPerFriend} เดือนต่อเพื่อนหนึ่งคน</li>
          <li>นับเพื่อนแต่ละคนเพียงครั้งเดียว และไม่นับการชวนตัวเอง</li>
          <li>${campaign.maxRewardedFriends === null ? `สะสมสิทธิ์ต่อได้หลังครบ ${campaign.milestones.at(-1)} คน` : `สะสมได้สูงสุด ${amount(campaign.maxRewardedFriends)} สิทธิ์`}</li>
          ${campaign.demo ? '<li>แคมเปญจำลอง การติดตั้งและส่วนลดใช้ข้อมูลในเบราว์เซอร์นี้เพื่อทดลองใช้งาน</li>' : ''}
        </ul>
        ${button('ปิด', () => {
          const dialog = document.getElementById('reward-terms-dialog');
          if (typeof dialog.close === 'function') dialog.close();
          else dialog.removeAttribute('open');
        }, 'secondary')}
      </dialog>
    </div>`;
  }

  function dashboard() {
    const stats = service.referralPerformance();
    if (!stats) return '';
    const customerId = service.authorized();
    const code = service.referralCode(customerId);
    const previous = lastCode === code ? lastUnlocked : stats.rewarded;
    lastCode = code;
    lastUnlocked = stats.rewarded;
    return `<section class="reward-dashboard" aria-labelledby="reward-title">
      <div class="reward-hero"><div class="reward-hero-content">
        <p class="reward-demo">แคมเปญจำลอง</p>
        <h1 id="reward-title">${esc(campaign.title).replace('ยิ่งชวน ยิ่งคุ้ม', '<span class="reward-title-phrase">ยิ่งชวน ยิ่งคุ้ม</span>')}</h1>
        <p>รับส่วนลดค่าเน็ต ${amount(campaign.amountPerMonth)} บาท / เพื่อน 1 คน</p>
      </div>${giftArt()}</div>
      ${invite(code)}
      <section class="reward-summary" aria-label="ผลการชวนเพื่อน">
        <dl><div><dt>เพื่อนที่สมัครแล้ว</dt><dd>${amount(stats.applied)} <small>คน</small></dd></div>
        <div><dt>ติดตั้งสำเร็จ</dt><dd>${amount(stats.installed)} <small>คน</small></dd></div>
        <div><dt>ยอดส่วนลดสะสม</dt><dd>${amount(stats.amount)} <small>บาท</small></dd></div></dl>
        ${stats.earnedMonths ? `<p class="tracking-hint reward-months">สะสมสิทธิ์ ${amount(stats.earnedMonths)} เดือน · ${amount(campaign.amountPerMonth)} บาทต่อเดือน</p>` : ''}
      </section>
      ${milestoneView(stats, previous)}
      ${friendsView(stats)}
      ${terms()}
    </section>`;
  }

  return { successCard, dashboard };
}
