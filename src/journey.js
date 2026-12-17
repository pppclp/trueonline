import { readMotion, applyMotion } from './motion.js';
import { icon } from './icons.js';
import './icons.css';
import { renderLocation, installLocation } from './location.js';
import { canReschedule, createTrackingService, demoPhones, referralStorageChanged } from './tracking-service.js';
import { createTrackingUI } from './tracking-ui.js';
import './tracking.css';
import { plans, catalog, bestPlan, isPlanAvailable, estimateSpeed, selectedExtras, packageOptions, orderTotals, toggleAddon } from './commercial.js';
import { changeAnswer, speedFollowUps, restoreDiscovery, skipAnswer, skipLifestyle, speedComplete } from './discovery.js';
import { discoveryScreen, discoveryKeysByPage } from './discovery-ui.js';
import { renderPackages } from './package-ui.js';
import { packageImpact } from './package-comparison.js';
import './package.css';
import './discovery.css';
import './motion.css';
import './shopping.css';
import './typography.css';
import './responsive.css';
import { observeCheckout } from './checkout-bar.js';
import './checkout-bar.css';
import { thaiText } from './typography.js';

const $ = id => document.getElementById(id),
  esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
const init = () => ({
  page: 1,
  history: [],
  route: '',
  discovery: {},
  callbackTopic: '',
  pkg: '',
  contract: 24,
  address: '',
  query: '',
  postal: '',
  detail: '',
  pinX: 50,
  pinY: 50,
  coverage: '',
  scenario: 'available',
  extras: [],
  solarInterest: false,
  pricingNotice: [],
  privilege: false,
  otp: false,
  idType: '',
  scanned: false,
  eligible: 'yes',
  date: '',
  slot: '',
  terms: false,
  callbackDate: '',
  callbackTime: '',
  order: '',
  tracking: 2,
  all: false,
  reschedule: false,
  paused: false
});
const draftKey = 'trueonline-home-next-journey-v10';
const pageHashes = ['start', 'speed', 'speed-result', 'home', 'lifestyle', 'family', 'protection', null, 'preferences', 'packages', 'coverage', 'location', 'availability', 'addons', 'summary', 'method', 'otp', 'identity', 'eligibility', 'slots', 'review', 'confirmation', 'tracking', 'callback', 'callback-confirmation', 'callback-status', 'tracking-lookup', 'tracking-otp', 'tracking-orders', 'tracking-reschedule', null, null, null, null, null, 'referrals'];
// Legacy links and browser history entries are redirected, never rendered.
const retiredQuestionHashes = new Map([
  ['follow-security', 8], ['follow-movies', 31], ['follow-energy', 32],
  ['follow-convenience', 33], ['follow-pet', 34], ['follow-elder', 35]
]);
const retiredQuestionPages = new Set(retiredQuestionHashes.values());
const s = init();
const tracking = createTrackingService(window.localStorage, window.sessionStorage);
let trackingBooking = null;
const routeUrl = new URL(location.href);
if (routeUrl.searchParams.has('ref')) {
  tracking.captureReferral(routeUrl.searchParams.get('ref'));
  routeUrl.searchParams.delete('ref');
  history.replaceState(history.state, '', routeUrl);
}
try {
  const restored = JSON.parse(sessionStorage.getItem(draftKey));
  if (restored && Array.isArray(restored.extras)) {
    Object.assign(s, restored, { discovery: restoreDiscovery(restored) });
    s.history = (s.history || []).filter(page => !retiredQuestionPages.has(page) && page !== 14);
    for (const key of ['speed', 'uhd', 'home', 'signal', 'floors', 'activities', 'content', 'work', 'gaming', 'reliability', 'family', 'needs', 'mobile', 'value', 'budget', 'discoveryFollowUps', 'priceExpanded']) delete s[key];
  }
} catch {/* Some browsers disable session storage. */}
s.checking = false;
let visit = s.visit || crypto.randomUUID();
let packageSheet = '';
let packageTrigger = '';
let comparison = {};
let packageChange = null;
let paintedDepth = 0;
let disconnectCheckout;
const save = () => {
  try {
    // Keep personal free text and device coordinates in memory only.
    const draft = {
      ...s,
      visit
    };
    for (const key of ['detail', 'query', 'address', 'point', 'geo', 'lat', 'lng', 'latitude', 'longitude', 'coordinates', 'mapCenter']) delete draft[key];
    if (s.address && !s.sampleAddress) {
      delete draft.postal;
      draft.coverage = '';
      draft.pinConfirmed = false;
      draft.date = '';
      draft.slot = '';
    } else if (s.sampleAddress) {
      draft.address = s.sampleAddress;
    }
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
  } catch {/* The live tab still works with storage disabled. */}
};
function allowedPage(page) {
  if (!Number.isInteger(page) || page < 1 || page > pageHashes.length) return 1;
  if (retiredQuestionPages.has(page)) return 9;
  if (page === 14) return 10;
  if (page === 3 && !speedComplete(s.discovery)) return 2;
  if (page === 28 && !tracking.challengePhone()) return 27;
  if ([23, 29, 30, 36].includes(page)) {
    if (!tracking.authorized()) return 27;
    const order = tracking.selectedOrder();
    if (page === 23 && !order) return 29;
    if (page === 30 && (!order || !canReschedule(order))) return 23;
    return page;
  }
  if (page === 22 && s.order && tracking.orderForSuccess(s.order)) return 22;
  if (page === 12) return 11;
  if (page === 13 && !s.coverage && !s.checking) return 11;
  if (page >= 14 && page <= 23) {
    if (!s.pkg) return 10;
    if (s.coverage !== 'available') return 11;
  }
  if (page >= 18 && page <= 23 && !s.otp) return 17;
  if (page >= 19 && page <= 23 && !s.scanned) return 18;
  if (page >= 20 && page <= 23 && s.eligible !== 'yes') return 19;
  if (page >= 21 && page <= 23 && (!s.date || !s.slot)) return 20;
  if ((page === 22 || page === 23) && !s.order) return 21;
  if ((page === 25 || page === 26) && !s.callbackConfirmed) return 24;
  return page;
}
function pageFromHash() {
  const hash = location.hash.slice(1);
  const aliases = {
    catalog: 2,
    mobile: 9,
    complete: s.order ? 22 : 1
  };
  return pageHashes.indexOf(hash) + 1 || retiredQuestionHashes.get(hash) || aliases[hash] || 1;
}
function paintPage() {
  const previousDepth = paintedDepth;
  paintedDepth = history.state?.visit === visit ? history.state.depth || 0 : 0;
  render(paintedDepth < previousDepth);
  const app = $('app');
  app.classList.remove('page-enter');
  void app.offsetWidth;
  app.classList.add('page-enter');
  app.focus({
    preventScroll: true
  });
  window.scrollTo(0, 0);
}
function navigatePage(request, replace = false) {
  const page = allowedPage(request);
  const depth = history.state?.visit === visit ? history.state.depth || 0 : 0;
  if (page !== 10) { packageSheet = ''; packageChange = null; comparison = {}; }
  s.page = page;
  if (page < 24 || page > 26) s.callbackTopic = '';
  s.paused = false;
  history[replace ? 'replaceState' : 'pushState']({
    visit,
    depth: replace ? depth : depth + 1
  }, '', '#' + pageHashes[page - 1]);
  paintPage();
}
const go = page => navigatePage(page);
function back() {
  if (history.state?.visit === visit && history.state.depth > 0) history.back();else navigatePage(1, true);
}
function restart() {
  for (const key of Object.keys(s)) delete s[key];
  Object.assign(s, init());
  visit = crypto.randomUUID();
  navigatePage(1, true);
}
function syncRoute() {
  const requested = pageFromHash();
  const page = allowedPage(requested);
  const depth = history.state?.visit === visit ? history.state.depth || 0 : 0;
  if (page !== 10) { packageSheet = ''; packageChange = null; comparison = {}; }
  s.page = page;
  if (s.extras.length && selectedExtras(s).length !== s.extras.length) reconcileExtras(s.extras);
  if (page === 11 && !s.route) s.route = 'location';
  history.replaceState({
    visit,
    depth
  }, '', '#' + pageHashes[page - 1]);
  paintPage();
}
window.addEventListener('popstate', () => {
  s.paused = false;
  const depth = history.state?.visit === visit ? history.state.depth || 0 : 0;
  if (depth > 0 && depth < paintedDepth && retiredQuestionPages.has(pageFromHash())) return history.back();
  syncRoute();
});
const set = (k, v) => {
  if (k === 'idType' && s[k] !== v) s.scanned = false;
  s[k] = v;
  render();
};
const toggle = (k, v, none) => {
  let a = s[k];
  s[k] = a.includes(v) ? a.filter(x => x !== v) : v === none ? [v] : [...a.filter(x => x !== none), v];
  render();
};
const fmt = n => Number(n).toLocaleString('th-TH', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const current = () => plans.find(plan => plan.id === s.pkg) || bestPlan(s);
const activeExtras = () => selectedExtras(s);
function reconcileExtras(before, removedByUser = []) {
  s.extras = selectedExtras(s).map(item => item.id);
  const removed = before.filter(id => !s.extras.includes(id) && !removedByUser.includes(id));
  s.pricingNotice = removed.map(id => catalog.find(item => item.id === id)?.name).filter(Boolean);
}
function add(id) {
  const before = s.extras;
  if (!s.pkg) s.pkg = packageOptions(s).recommended?.id || '';
  s.extras = toggleAddon(s, id);
  const item = catalog.find(item => item.id === id);
  const expected = before.filter(value => value === id || item.group && catalog.find(entry => entry.id === value)?.group === item.group);
  reconcileExtras(before, expected);
  s.terms = false;
  render();
}
function showPackageSheet(name = '', opener = document.activeElement) {
  const active = $('app').querySelector('dialog[open]');
  if (active?.id === 'rec-' + name) return;
  if (name === 'compare') comparison = {};
  if (!active && name) {
    packageTrigger = {id: opener?.id, text: opener?.textContent.trim()};
  }
  active?.close();
  packageSheet = name;
  if (name) {
    const dialog = $('rec-' + name);
    dialog?.classList.add('motion-sheet-open');
    dialog?.showModal();
  }
  else if (packageTrigger) {
    const trigger = packageTrigger.id ? $(packageTrigger.id) : null;
    (trigger || [...$('app').querySelectorAll('button')].find(button =>
      button.textContent.trim() === packageTrigger.text && !button.closest('dialog')
    ))?.focus({preventScroll: true});
  }
}
function toggleSolarInterest() {
  s.solarInterest = !s.solarInterest;
  s.terms = false;
  render();
}
function changeQuantity(value) {
  s.meshQuantity = Math.min(4, Math.max(1, Number(value) || 1));
  s.terms = false;
  render();
}
const b = (t, onClick, cls = '', disabled = false) => `<button type="button" class="btn ${cls}" ${bindAction('click', onClick)} ${disabled ? 'disabled' : ''}>${t}</button>`;
const actions = (...a) => `<div class="actions">${a.join('')}</div>`;
const intro = (k, t, d = '') => `<div class="intro">${/^(SELF-SERVICE|ASSISTED SALES) · /.test(k) ? `<div class="eyebrow">${k.replace("SELF-SERVICE", "สมัครบริการ").replace("ASSISTED SALES", "ติดต่อกลับ")}</div>` : ''}<h2>${thaiText(t, esc)}</h2>${d ? `<p>${d}</p>` : ''}</div>`;
const panel = (html, n = true) => `<section class="panel ${n ? 'narrow' : ''}">${html}</section>`;
const opts = (k, vs, multi = false, none = '', icons = []) => `<div class="grid">${vs.map((v, i) => `<button class="opt ${(multi ? s[k].includes(v) : s[k] === v) ? 'on' : ''}" aria-pressed="${multi ? s[k].includes(v) : s[k] === v}" ${bindAction('click', () => multi ? toggle(k, v, none) : set(k, v))}>${icons[i] ? icon(icons[i]) : ''}<strong>${esc(v)}</strong>${(multi ? s[k].includes(v) : s[k] === v) ? `<span class="check">${icon('check', 'icon-inline')}</span>` : ''}</button>`).join('')}</div>`;
function setDiscovery(key, value) {
  changeAnswer(s.discovery, key, value);
  if (['people', 'devices', 'usage', 'screens'].includes(key)) {
    const active = speedFollowUps(s.discovery, estimateSpeed);
    for (const question of ['screens', 'resolution']) {
      if (!active.includes(question)) delete s.discovery[question];
    }
  }
  render();
}
const discoveryNext = { home: 6, family: 5, entertainment: 7, living: 9, budget: 10 };

function renderDiscovery(key) {
  return discoveryScreen(key, s.discovery, {
    intro, actions, panel, button: b, icon, esc, bind: callback => bindAction('click', callback),
    select: setDiscovery,
    next: () => key === 'speed-result' ? go(4) : go(discoveryNext[key]),
    skip: () => {
      if (key === 'speed-result') {
        skipLifestyle(s.discovery);
        go(9);
      } else {
        skipAnswer(s.discovery, key);
        go(discoveryNext[key]);
      }
    },
    done: () => go(3)
  });
}

function handleCoverageReady() {
  if (!s.pkg) return go(2);
  if (!isPlanAvailable(s, s.pkg)) {
    s.pkg = '';
    s.terms = false;
    reconcileExtras(s.extras);
    return go(10);
  }
  if (s.reviewEdit === 11) return afterEdit(15);
  go(15);
}

function journeyProgress(page) {
  const questionsInOrder = [2, 3, 4, 6, 5, 7, 9, 10];
  const locationFirst = s.route === 'location';
  const order = locationFirst ? [11, 13, ...questionsInOrder] : [...questionsInOrder, 11, 13];
  const index = order.indexOf(page);
  if (index >= 0) return Math.round((index + 1) / order.length * 64);
  return page >= 17 ? Math.min(100, 70 + (page - 16) * 5) : 65 + (page - 14) * 2;
}

const resetAddress = () => {
  s.coverage = '';
  s.date = '';
  s.slot = '';
  s.order = '';
  go(11);
};
function applyPackage(id, term) {
  if (!isPlanAvailable(s, id)) return;
  if (s.pkg !== id || s.contract !== term) {
    s.privilege = false;
    s.terms = false;
    s.pkg = id;
    s.contract = term;
    reconcileExtras(s.extras);
  }
  render();
}

function selectPackage(id, term = s.contract, confirmed = false) {
  if (!isPlanAvailable(s, id)) return;
  if (!confirmed && packageImpact(s,id,term).length) {
    if (packageSheet === 'compare') updateCompare({pending:{id}});
    else {
      packageChange = {id,term};
      render();
      showPackageSheet('impact');
    }
    return;
  }
  packageChange = null;
  if (['compare','impact'].includes(packageSheet)) showPackageSheet();
  applyPackage(id,term);
}
const choosePlan = id => selectPackage(id);

function updateCompare(change) {
  comparison = {...comparison, pending:null, ...change};
  render();
}

function continuePackage(fallbackId) {
  if (!s.pkg) choosePlan(fallbackId);
  if (!isPlanAvailable(s, s.pkg)) return;
  if (s.coverage !== 'available' || !s.pinConfirmed) return go(11);
  afterEdit(15);
}
const contract = value => selectPackage(s.pkg || packageOptions({...s,contract:value}).recommended?.id || bestPlan(s).id, value);
const day = (offset = 0) => {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dateThai = v => v ? new Date(v + 'T12:00:00').toLocaleDateString('th-TH', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
}) : 'ยังไม่ได้เลือก';
let otpExpiry = 0;
function sendOtp() {
  otpExpiry = Date.now() + 120000;
  render();
  $('otpstatus').textContent = 'ส่งรหัสตัวอย่างแล้ว ใช้รหัส 123456 ภายใน 2 นาที';
  $('otp').focus();
}
function verifyOtp() {
  const error = $('err');
  if (!otpExpiry) error.textContent = 'กรุณาส่งรหัสทดลองก่อนยืนยัน';else if (Date.now() > otpExpiry) error.textContent = 'รหัสหมดอายุแล้ว กรุณาส่งรหัสอีกครั้ง';else if ($('otp').value !== '123456') error.textContent = 'รหัสไม่ถูกต้อง กรุณาใส่รหัสทดลอง 123456';else {
    s.otp = true;
    s.signupVerifiedAt = Date.now();
    otpExpiry = 0;
    go(18);
  }
}
function changePhone(index) {
  s.phoneIndex = Number(index);
  s.otp = false;
  s.signupVerifiedAt = 0;
  otpExpiry = 0;
  render();
}
function scanIdentity() {
  s.scanned = true;
  s.demoName = 'คุณลูกค้า ทดสอบ';
  render();
}
function confirmCallback() {
  const date = s.callbackDate || day();
  if (date < day() || !s.callbackTime) return;
  s.callbackDate = date;
  s.callbackConfirmed = true;
  go(25);
}
function editReview(target) {
  s.reviewEdit = target;
  if (target === 11) resetAddress();else go(target);
}
function afterEdit(fallback) {
  if (s.reviewEdit === 11 && fallback === 15) {
    s.reviewEdit = 0;
    return go(20);
  }
  if (!s.reviewEdit) return go(fallback);
  s.reviewEdit = 0;
  go(21);
}
function totals(grouped = false) {
  const amounts = orderTotals(s),
    plan = s.pkg ? current() : packageOptions(s).recommended || current();
  return `${grouped ? '<h4 class="rec-price-group">ค่าบริการรายเดือน</h4>' : ''}<div class="row line"><span>เน็ตบ้าน ${plan.d}/${plan.u} Mbps · สัญญา ${s.contract} เดือน</span><strong>${fmt(plan['p' + s.contract])} บาท</strong></div>
    ${activeExtras().map(c => `<div class="row line"><span>${esc(c.name)}${c.quantity > 1 ? ' × ' + c.quantity : ''}</span><strong>${fmt(c.lineTotal)} บาท</strong></div>`).join('')}
    <div class="row line"><span>รวมก่อน VAT</span><strong>${fmt(amounts.subtotal)} บาท</strong></div>
    <div class="row line"><span>VAT (ประมาณ)</span><strong>${fmt(amounts.vat)} บาท</strong></div>
    <div class="row line"><strong>ค่าบริการรายเดือนรวม VAT (ประมาณ)</strong><span class="price">${fmt(amounts.total)} บาท</span></div>
    ${grouped ? '<h4 class="rec-price-group">ค่าใช้จ่ายครั้งเดียว</h4>' : ''}
    <div class="row line"><span>ค่าแรกเข้า${grouped ? '' : ' (ครั้งเดียว)'}</span><strong>${fmt(amounts.initial)} บาท</strong></div>
    ${s.solarInterest ? '<p class="note">สนใจ Solar Cell · รอเจ้าหน้าที่แนะนำ (จำลอง)</p>' : ''}`;
}
const viewActions = [];
function bindAction(eventType, callback) {
  const index = viewActions.push(callback) - 1;
  return `data-action-${eventType}="${index}"`;
}
for (const type of ['click', 'change', 'submit']) {
  $('app').addEventListener(type, event => {
    const target = event.target.closest(`[data-action-${type}]`);
    if (!target || target.disabled || !$('app').contains(target)) return;
    if (type === 'submit') event.preventDefault();
    const callback = viewActions[Number(target.getAttribute(`data-action-${type}`))];
    if (callback) callback(target);
  });
}
function render(backward = false) {
  const app = $('app');
  const previousMotion = readMotion(app);
  disconnectCheckout?.();
  disconnectCheckout = undefined;
  viewActions.length = 0;
  let html = '',
    p = s.page;
  trackingUI.watchSession(p, p === 30);
  save();
  if (s.paused) {
    $('app').innerHTML = panel(intro('SAVE & RESUME', 'พักการทดลองไว้ก่อน', 'ข้อมูลตัวอย่างยังอยู่ในแท็บนี้ ไม่ใช่ข้อมูลลูกค้าจริง') + actions(b('กลับไปทำต่อ', () => {
      s.paused = false;
      render();
    }), b('เริ่มใหม่', () => {
      restart();
    }, 'secondary')));
    return;
  }
  let nav = [22, 23, 27, 28, 29, 30, 36].includes(p) ? `<div class="tracking-nav"><button type="button" class="link" ${bindAction('click', back)}>${icon('back', 'icon-inline')} ย้อนกลับ</button></div>` : p === 1 ? '' : `<div class="nav"><button class="link" ${bindAction('click', () => {
    back();
  })}>${icon('back', 'icon-inline')} ย้อนกลับ</button><button class="link" ${bindAction('click', () => {
    s.paused = true;
    render();
  })}>พักไว้ก่อน</button></div><div class="progress" aria-label="ความคืบหน้า"><span style="width:${journeyProgress(p)}%"></span></div>`;
  switch (p) {
    case 1:
      html = `<div class="hero"><img class="home-next-logo" src="./home/home-next-logo.webp" width="689" height="285" alt="TrueOnline Home Next"><h1><span>มากกว่าเน็ตบ้าน</span> <span>คือชีวิตในแบบคุณ</span></h1><p>${thaiText('ค้นหาแพ็กเกจและบริการที่เหมาะกับทุกไลฟ์สไตล์ในบ้านคุณ', esc)}</p></div><div class="grid entrygrid"><button class="entry" ${bindAction('click', () => {
        s.route = 'speed';
        go(2);
      })}>${icon('wifi')}<h3>ช่วยฉันหาแพ็กเกจที่ใช่</h3><p class="muted">${thaiText('ยังไม่แน่ใจว่าควรใช้เน็ตเร็วเท่าไหร่ หรือเลือกแพ็กเกจแบบไหนดี', esc)}</p><span class="cta">เริ่มค้นหาแพ็กเกจ ${icon('arrow')}</span></button><button class="entry" ${bindAction('click', () => {
        s.route = 'location';
        go(11);
      })}>${icon('pin')}<h3>เช็กพื้นที่ติดตั้งก่อน</h3><p class="muted">${thaiText('ตรวจสอบว่าบ้านของคุณพร้อมติดตั้งเน็ตบ้านทรูหรือไม่', esc)}</p><span class="cta">เช็กพื้นที่ติดตั้ง ${icon('arrow')}</span></button></div>
        <button type="button" class="tracking-entry" ${bindAction('click', trackingUI.beginLookup)}>${icon('calendarCheck')}<span>สมัครแล้ว? ติดตามสถานะการติดตั้ง</span>${icon('chevron')}</button>`;
      break;
    case 2:
      html = renderDiscovery('speed');
      break;
    case 3:
      html = renderDiscovery('speed-result');
      break;
    case 4: case 5: case 6: case 7: case 9:
      html = renderDiscovery(discoveryKeysByPage[p]);
      break;
    case 10:
      html = renderPackages(s, {
        esc, b, icon, totals, current, price: fmt, choose: choosePlan, apply: add, switchTerm: contract,
        comparison, updateCompare, requestSelection:selectPackage, packageChange,
        bindClick: onClick => bindAction('click', onClick),
        bindChange: change => bindAction('change', element => change(element.value, element)),
        quantity: changeQuantity, more: showPackageSheet, finish: continuePackage, lead: toggleSolarInterest,
        note: () => go(24),
        termButton: (term, onClick) => `<button type="button" class="chip ${s.contract === term ? 'on' : ''}" aria-pressed="${s.contract === term}" ${bindAction('click', onClick)}>${term} เดือน</button>`,
        bindQuantity: change => bindAction('change', element => change(element.value))
      });
      break;
    case 11:
    case 13:
      html = renderLocation(p, {
        s,
        go,
        save,
        render,
        icon,
        intro,
        panel,
        esc
      });
      break;
    case 15:
      html = panel(intro('PACKAGE & PRIVILEGE', 'ตรวจสอบสิทธิพิเศษและราคาของคุณ') + `<div class="note"><strong>สิทธิพิเศษสำหรับลูกค้ามือถือ</strong><p>${s.privilege ? 'ผลจำลอง: ไม่พบส่วนลดเพิ่มเติม' : 'ตรวจสอบสิทธิ์ได้หากต้องการ ไม่บังคับ'}</p>${b(s.privilege ? 'ตรวจสอบแล้ว' : 'ทดลองตรวจสอบสิทธิ์', () => {
        s.privilege = true;
        render();
      }, 'secondary')}</div>${totals()}` + actions(b('แก้ไขแพ็กเกจ', () => {
        go(10);
      }, 'secondary'), b('แก้ไขบริการเสริม', () => {
        go(10);
        $('package-extras')?.scrollIntoView();
      }, 'secondary'), b('ดำเนินการต่อ', () => {
        go(16);
      })));
      break;
    case 16:
      html = panel(intro('APPLICATION METHOD', 'คุณสะดวกสมัครแบบไหน?') + `<button class="entry address-result" style="min-height:0" ${bindAction('click', () => {
        go(s.otp ? 18 : 17);
      })}>${icon('phone')}<h3>สมัครด้วยตัวเอง</h3><p>ยืนยันตัวตน เลือกวันติดตั้ง และสมัครออนไลน์</p></button><button class="entry address-result" style="min-height:0" ${bindAction('click', () => {
        go(24);
      })}>${icon('clock')}<h3>ให้เจ้าหน้าที่ติดต่อกลับ</h3><p>เลือกเวลาที่สะดวก ให้เราช่วยดูแลการสมัครของคุณ</p></button>`);
      break;
    case 17:
      html = panel(intro('SELF-SERVICE · 1/7', 'ยืนยันเบอร์มือถือของคุณ') + `<label class="field">เบอร์มือถือสำหรับทดลอง<select class="input" ${bindAction('change', element => {
        changePhone(element.value);
      })}>${demoPhones.slice(0, tracking.hasReferral() ? demoPhones.length : Math.max(2, (s.phoneIndex ?? 0) + 1)).map((phone, i) => `<option value="${i}" ${i === (s.phoneIndex || 0) ? 'selected' : ''}>${phone}</option>`).join('')}</select></label>
    <p class="note">ใช้รหัสทดลอง 123456 ระบบจำลองการส่ง SMS</p>
    ${b(otpExpiry ? 'ส่งรหัสอีกครั้ง' : 'ส่ง OTP จำลอง', () => {
        sendOtp();
      }, 'secondary')}
    <div id="otpstatus" role="status"></div>
    <label class="field">รหัส OTP<input id="otp" class="input" inputmode="numeric" maxlength="6" placeholder="กรอกรหัส 6 หลัก" autocomplete="off"></label>
    <div class="error" role="alert" id="err"></div>` + actions(b('ยืนยันเบอร์มือถือ', () => {
        verifyOtp();
      }), b('ให้เจ้าหน้าที่ช่วยสมัคร', () => {
        go(24);
      }, 'secondary')));
      break;
    case 18:
      html = panel(intro('SELF-SERVICE · 2/7', 'ยืนยันตัวตนเพื่อสมัครบริการ', 'เลือกเอกสารเพื่อทดลองสแกนและตรวจข้อมูลตัวอย่าง') + opts('idType', ['บัตรประชาชน', 'หนังสือเดินทาง (Passport)']) + `<div class="note center">${icon('card', 'largeicon')}<p>${s.scanned ? 'อ่านข้อมูลตัวอย่างสำเร็จ' : 'วางเอกสารตัวอย่างให้อยู่ในกรอบ'}</p>
    ${b(s.scanned ? 'สแกนอีกครั้ง' : 'ทดลองสแกนเอกสาร', () => {
        scanIdentity();
      }, 'secondary', !s.idType)}</div>` + (s.scanned ? `<label class="field">ชื่อที่อ่านได้จากเอกสารตัวอย่าง<select class="input" ${bindAction('change', element => {
        set('demoName', element.value);
      })}>${['คุณลูกค้า ทดสอบ', 'คุณลูกค้า ตัวอย่าง'].map(n => `<option ${s.demoName === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : '') + actions(b('ยืนยันตัวตน', () => {
        go(19);
      }, '', !s.scanned || !s.idType), b('ให้เจ้าหน้าที่ช่วยสมัคร', () => {
        go(24);
      }, 'ghost')));
      break;
    case 19:
      {
        let q = new URLSearchParams(location.search).get('eligibility');
        s.eligible = ['yes', 'review', 'no'].includes(q) ? q : 'yes';
        html = panel(intro('SELF-SERVICE · 3/7', 'ตรวจสอบสิทธิ์สมัครบริการ') + `<div class="center"><div class="result-icon ${s.eligible === 'yes' ? '' : 'warning'}">${icon(s.eligible === 'yes' ? 'check' : 'shield')}</div><h3>${s.eligible === 'yes' ? 'คุณสามารถสมัครบริการได้' : 'ขอให้เจ้าหน้าที่ช่วยตรวจสอบเพิ่มเติม'}</h3><small>ผลสำหรับทดลอง ยังไม่ยืนยันการให้บริการจริง</small></div>` + actions(s.eligible === 'yes' ? b(s.reviewEdit === 18 ? 'กลับไปตรวจสอบข้อมูล' : 'เลือกวันติดตั้ง', () => {
          afterEdit(20);
        }) : b('ให้เจ้าหน้าที่ช่วยตรวจสอบ', () => {
          go(24);
        })));
        break;
      }
    case 20:
    case 30:
      {
        const selected = p === 30 ? tracking.selectedOrder() : null;
        if (p === 30 && !selected) { html = trackingUI.renderPage(27); break; }
        const booking = selected
          ? (trackingBooking?.id === selected.id ? trackingBooking : (trackingBooking = { id: selected.id, date: selected.date, slot: selected.slot }))
          : s;
        const dates = [1, 2, 3, 4, 5].map(day);
        const slots = ['09:00–12:00', '13:00–16:00', '16:00–18:00'];
        const slotOptions = selected ? `<div class="grid">${slots.map(time =>
          `<button type="button" class="opt ${booking.slot === time ? 'on' : ''}" aria-pressed="${booking.slot === time}" ${bindAction('click', () => {
            booking.slot = time;
            render();
          })}>${time}</button>`).join('')}</div>` : opts('slot', slots);
        html = panel(intro(selected ? '' : 'SELF-SERVICE · 4/7', selected ? 'เปลี่ยนวันนัดติดตั้ง' : 'สะดวกให้ช่างเข้าติดตั้งวันไหน?', 'เลือกคิวติดตั้งจากข้อมูลจำลอง') + `<p>${esc(selected ? selected.address : [s.address, s.postal].filter(Boolean).join(' · '))}</p><div class="group"><h3>เลือกวัน</h3><div class="grid">${dates.map((d, i) => `<button class="opt ${booking.date === d ? 'on' : ''}" ${bindAction('click', () => {
          booking.date = d;
          booking.slot = '';
          render();
        })}>${dateThai(d)}${i === 0 ? '<span class="tag">คิวเร็วที่สุด</span>' : ''}</button>`).join('')}</div><label class="field">หรือเลือกวันอื่น<input class="input" type="date" min="${day(1)}" value="${esc(booking.date)}" ${bindAction('change', element => {
          booking.date = element.value;
          booking.slot = '';
          render();
        })}></label></div><h3>เลือกเวลา</h3>${slotOptions}` + actions(b(selected ? 'ยืนยันวันนัดใหม่' : 'เลือกวันและเวลานี้', () => {
          if (selected) {
            if (!tracking.reschedule(booking.date, booking.slot)) return go(23);
            trackingBooking = null;
            go(23);
          } else afterEdit(21);
        }, '', !booking.date || booking.date < day(1) || !booking.slot), b('ไม่พบเวลาที่สะดวก', () => {
          go(24);
        }, 'ghost')));
        break;
      }
    case 21:
      html = panel(intro('SELF-SERVICE · 5/7', 'ตรวจสอบข้อมูลก่อนสมัคร') + `<div class="line row"><div><strong>ข้อมูลลูกค้า</strong><p>${esc(s.demoName || 'คุณลูกค้า ทดสอบ')} · ${demoPhones[s.phoneIndex || 0]}</p></div><button class="link" ${bindAction('click', () => {
        editReview(18);
      })}>แก้ไข</button></div><div class="line row"><div><strong>ที่อยู่ติดตั้ง</strong><p>${esc(s.address)} · ${esc(s.postal)} ${esc(s.detail)}</p></div><button class="link" ${bindAction('click', () => {
        editReview(11);
      })}>แก้ไข</button></div><div class="line row"><div><strong>วันติดตั้ง</strong><p>${dateThai(s.date)} · ${esc(s.slot)}</p></div><button class="link" ${bindAction('click', () => {
        editReview(20);
      })}>แก้ไข</button></div>${totals()}<div class="row"><button class="link" ${bindAction('click', () => {
        editReview(10);
      })}>แก้ไขแพ็กเกจ</button><button class="link" ${bindAction('click', () => {
        editReview(10);
        $('package-extras')?.scrollIntoView();
      })}>แก้ไขบริการเสริม</button></div><label class="checkline"><input type="checkbox" ${s.terms ? 'checked' : ''} ${bindAction('change', element => {
        s.terms = element.checked;
        render();
      })}><span>รับทราบว่านี่เป็นการทดลอง ไม่ใช่การสมัครหรือชำระเงินจริง</span></label><label class="checkline"><input type="checkbox" ${s.marketing ? 'checked' : ''} ${bindAction('change', element => {
        s.marketing = element.checked;
        save();
      })}><span>สนใจรับข่าวสาร (ไม่บังคับ)</span></label>` + actions(b('ยืนยันสมัครบริการ (จำลอง)', () => {
        s.order = registerDemoOrder().id;
        go(22);
      }, '', !s.terms || !s.date || !s.slot || s.coverage !== 'available' || !s.otp || !s.scanned || s.eligible !== 'yes')));
      break;
    case 22:
      html = trackingUI.success(tracking.orderForSuccess(s.order) || registerDemoOrder());
      break;
    case 23:
    case 27:
    case 28:
    case 29:
    case 36:
      html = trackingUI.renderPage(p);
      break;
    case 24:
      html = panel(intro('ASSISTED SALES · 1/3', 'ให้เราติดต่อคุณเวลาไหนดี?', 'เลือกวันและช่วงเวลาที่สะดวก') + (s.callbackTopic ? `<p class="note">เรื่องที่สนใจ · ${esc(s.callbackTopic)}</p>` : '') + `<label class="field">วันที่ติดต่อกลับ<input type="date" class="input" min="${day()}" value="${esc(s.callbackDate || day())}" ${bindAction('change', element => {
        s.callbackDate = element.value;
        render();
      })}></label><div class="spacer"></div>${opts('callbackTime', ['09:00–12:00', '12:00–15:00', '15:00–18:00', 'เวลาใดก็ได้'])}<small>ไม่มีการส่งคำขอจริง</small>` + actions(b('ยืนยันคำขอติดต่อกลับ', () => {
        confirmCallback();
      }, '', !s.callbackTime || s.callbackDate && s.callbackDate < day())));
      break;
    case 25:
      html = panel(`<div class="center">${icon('check', 'largeicon')}<div class="eyebrow">ติดต่อกลับ · 2/3</div><h2>ได้รับคำขอของคุณแล้ว</h2><p>${dateThai(s.callbackDate)} · ${esc(s.callbackTime)}</p>${s.callbackTopic ? `<p>${esc(s.callbackTopic)}</p>` : ''}<p>${s.pkg ? 'แพ็กเกจ ' + current().d + '/' + current().u + ' Mbps' : ''}</p><p>เจ้าหน้าที่จะติดต่อกลับตามช่วงเวลาที่คุณเลือก หรือตามความพร้อมในการให้บริการ</p><div class="note">ยืนยันคำขอจำลองเท่านั้น</div></div>` + actions(b('กลับหน้าแรก', () => {
        restart();
      }), b('ดูสถานะการติดต่อกลับ', () => {
        go(26);
      }, 'secondary')));
      break;
    case 26:
      html = panel(`<div class="center">${icon('phone', 'largeicon')}<div class="eyebrow">ติดต่อกลับ · 3/3</div><h2>${thaiText('รับการติดต่อจากเจ้าหน้าที่', esc)}</h2><p>พูดคุยเกี่ยวกับแพ็กเกจหรือจุดติดตั้งที่สนใจ</p><div class="note">สถานะตัวอย่าง · ไม่มีเจ้าหน้าที่โทรจริง</div></div>` + actions(b('กลับหน้าแรก', () => {
        restart();
      })));
      break;
  }
  const previous = document.activeElement;
  const actionText = previous?.closest('button')?.textContent;
  const currentFocus = previous?.id;
  const oldSheet = $('app').querySelector('dialog[open]');
  const sheetScroll = oldSheet?.scrollTop || 0;
  const expanded = new Set([...$('app').querySelectorAll('details[data-rec-disclosure][open]')]
    .map(details => details.dataset.recDisclosure));
  $('app').innerHTML = nav + html;
  if (p === 10) {
    disconnectCheckout = observeCheckout(app.querySelector('.rec-summary'));
    for (const details of $('app').querySelectorAll('details[data-rec-disclosure]')) {
      details.open = expanded.has(details.dataset.recDisclosure);
    }
    const dialog = $('rec-' + packageSheet);
    if (dialog?.showModal) {
      dialog.showModal();
      dialog.scrollTop = sheetScroll;
      if (comparison.pending) $('compare-impact')?.focus();
      if (currentFocus && dialog.contains($(currentFocus))) $(currentFocus)?.focus({preventScroll:true});
    }
    $('app').querySelectorAll('.rec-dialog').forEach(dialog => {
      dialog.addEventListener('cancel', event => { event.preventDefault(); showPackageSheet(); });
    });
  }
  installLocation({
    s,
    go,
    save,
    continueAvailable: handleCoverageReady,
    render,
    icon,
    intro,
    panel,
    esc
  });
  if (!(packageSheet && p === 10)) {
    const focus = currentFocus ? $(currentFocus) : actionText ? [...$('app').querySelectorAll('button')].find(button => button.textContent === actionText) : null;
    focus?.focus({preventScroll: true});
  }
  applyMotion(app, previousMotion, p, backward === true);
  document.title = ($('app').querySelector('h1,h2')?.textContent || 'เลือกแพ็กและนัดติดตั้ง') + ' · TrueOnline Home Next';
  save();
}
function registerDemoOrder() {
  const plan = current();
  return tracking.recordOrder({
    id: s.order,
    customerIndex: s.phoneIndex || 0,
    plan: 'TrueOnline Home Next',
    speed: `${plan.d}/${plan.u} Mbps`,
    contract: s.contract,
    monthly: orderTotals(s).total,
    addons: activeExtras().map(({id, name, quantity, lineTotal}) => ({id, name, quantity, lineTotal})),
    solarInterest: s.solarInterest,
    address: s.sampleAddress || 'จุดติดตั้งที่เลือกบนแผนผังตัวอย่าง',
    date: s.date,
    slot: s.slot
  }, s.signupVerifiedAt);
}

const trackingUI = createTrackingUI(tracking, {
  icon, esc, bindAction, go, render, home: restart,
  editAppointment(order) {
    trackingBooking = { id: order.id, date: order.date, slot: order.slot };
    go(30);
  }
});

Object.assign(window, {
  $,
  s,
  icon,
  render,
  go,
  back,
  restart,
  save,
  set,
  toggle,
  add,
  changeQuantity,
  choosePlan,
  contract,
  resetAddress,
  day,
  sendOtp,
  verifyOtp,
  changePhone,
  scanIdentity,
  confirmCallback,
  editReview,
  afterEdit
});
window.addEventListener('storage', event => {
  if (s.page === 36 && referralStorageChanged(event.key)) render();
});
syncRoute();
