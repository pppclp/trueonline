import { referralCampaign, referralEntries, referralPerformance } from './referral-campaign.js';

// Local demo service. Keep the lookup identifiers and entered OTP out of storage.
const ORDER_KEY = 'trueonline-demo-orders-v1';
const REFERRAL_KEY = 'trueonline-demo-referrals-v1';
const REWARD_USES_KEY = 'trueonline-demo-reward-uses-v1';
const TRACKING_KEY = 'trueonline-demo-tracking-v1';
const ATTRIBUTE_KEY = 'trueonline-demo-attribution-v1';
const FIXTURE_DATE_KEY = 'trueonline-demo-fixture-date-v1';
const SESSION_MS = 20 * 60 * 1000;
const OTP_MS = 2 * 60 * 1000;
const codePattern = /^TRUE[A-Z2-9]{6}$/;
const customers = [
  { id: 'demo-a', phone: '0800000000', citizen: '0000000000000', maskedPhone: '080-XXX-0000' },
  { id: 'demo-b', phone: '0810000001', citizen: '0000000000001', maskedPhone: '081-XXX-0001' },
  ...Array.from({ length: 6 }, (_, index) => {
    const digit = index + 2;
    return { id: 'demo-' + String.fromCharCode(99 + index), phone: `08${digit}000000${digit}`,
      citizen: `000000000000${digit}`, maskedPhone: `08${digit}-XXX-000${digit}` };
  })
];
export const demoPhones = customers.map(customer => customer.maskedPhone);
const stages = ['submitted', 'verified', 'scheduled', 'en_route', 'completed'];
const demoStatuses = [
  ['scheduled', 2, 2], ['en_route', 3, 0], ['completed', 4, -5],
  ['pending', 1, null], ['rescheduled', 2, 4], ['failed', 3, -2], ['cancelled', 1, null]
];

function read(storage, key, fallback) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function write(storage, key, value) {
  try { storage.setItem(key, JSON.stringify(value)); } catch { /* The open tab can still run the demo. */ }
}

const bangkokDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' });
export function dateInBangkok(timestamp = Date.now()) {
  const parts = Object.fromEntries(bangkokDate.formatToParts(timestamp).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
const calendarDay = date => Date.parse(`${date}T00:00:00Z`);
export function daysUntil(date, now = Date.now()) {
  return (calendarDay(date) - calendarDay(dateInBangkok(now))) / 86400000;
}
const offsetDate = (date, offset) => new Date(calendarDay(date) + offset * 86400000).toISOString().slice(0, 10);

export function createTrackingService(local, session, now = Date.now) {
  let localOrders = read(local, ORDER_KEY, []);
  let codes = read(local, REFERRAL_KEY, {});
  let auth = read(session, TRACKING_KEY, {});
  let attribution = read(session, ATTRIBUTE_KEY, '');
  let baseDate = read(local, FIXTURE_DATE_KEY, '');
  let challenge = null;
  let rewardUses = read(local, REWARD_USES_KEY, {});

  const persistAuth = value => {
    auth = value;
    write(session, TRACKING_KEY, auth);
  };
  const authorized = () => auth.until > now() ? auth.customerId : '';
  const savedOrders = () => read(local, ORDER_KEY, localOrders);
  const persistOrders = orders => {
    localOrders = orders;
    write(local, ORDER_KEY, localOrders);
  };

  function demoOrders(customerId) {
    if (!baseDate) {
      baseDate = read(local, FIXTURE_DATE_KEY, '') || dateInBangkok(now());
      write(local, FIXTURE_DATE_KEY, baseDate);
    }
    const sampleDates = demoStatuses.map(([status, stage, day], i) => {
      const submittedAt = Date.parse(`${offsetDate(baseDate, -12 + i)}T10:15:00+07:00`);
      const date = day === null ? '' : offsetDate(baseDate, day);
      const stageTimes = [submittedAt, submittedAt + 3600000, submittedAt + 7200000];
      if (stage >= 3) stageTimes.push(Date.parse(`${date}T08:20:00+07:00`));
      if (stage === 4) stageTimes.push(Date.parse(`${date}T10:40:00+07:00`));
      const speed = [500, 300, 1000, 500, 1000, 300, 500][i];
      return {
        id: `DEMO-TOL-${1001 + i}`, customerId: 'demo-a', status, stage, submittedAt,
        updatedAt: stageTimes[stage], stageTimes, date, slot: date ? '09:00–12:00' : '',
        plan: 'TrueOnline Home Next', speed: `${speed}/${Math.min(speed, 500)} Mbps`,
        contract: i % 2 === 0 ? 24 : 12, monthly: [533.93, 533.93, 640.93, 640.93, 640.93, 533.93, 533.93][i],
        address: ['ปุณณวิถี', 'คอนโดตัวอย่าง สามย่าน', 'บางนาเหนือ'][i % 3] + ' · พื้นที่ตัวอย่าง กรุงเทพมหานคร',
        technician: status === 'en_route' ? { eta: '09:30–10:00 น.' } : null
      };
    });
    if (customerId === 'demo-a') return sampleDates;
    if (customerId === 'demo-b') return [{ ...sampleDates[0], id: 'DEMO-TOL-2001', customerId, speed: '1000/1000 Mbps', monthly: 812.13 }];
    return [];
  }
  function orders() {
    const customerId = authorized();
    if (!customerId) return [];
    const saved = savedOrders().filter(order => order.customerId === customerId);
    const changed = new Set(saved.map(order => order.id));
    return [...saved, ...demoOrders(customerId).filter(order => !changed.has(order.id))];
  }
  function selectOrder(id) {
    const order = orders().find(item => item.id === id);
    if (order) persistAuth({ ...auth, orderId: order.id });
    return order;
  }
  function authorize(customerId, orderId = '') {
    persistAuth({ customerId, orderId, until: now() + SESSION_MS });
  }

  function referralCode(customerId) {
    codes = read(local, REFERRAL_KEY, codes);
    if (codes[customerId]) return codes[customerId];
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code;
    do {
      code = 'TRUE' + Array.from(crypto.getRandomValues(new Uint8Array(6)), value => alphabet[value & 31]).join('');
    } while (Object.values(codes).includes(code));
    codes = { ...codes, [customerId]: code };
    write(local, REFERRAL_KEY, codes);
    return code;
  }

  function validReferrals(stored) {
    const knownCodes = read(local, REFERRAL_KEY, codes);
    return referralEntries(stored.filter(order => order.referral !== knownCodes[order.customerId]));
  }

  function ownReferralPerformance() {
    const customerId = authorized();
    if (!customerId) return null;
    const code = referralCode(customerId);
    const uses = read(local, REWARD_USES_KEY, rewardUses)[customerId] || {};
    return referralPerformance(validReferrals(savedOrders()), code, uses);
  }

  return {
    beginLookup() {
      challenge = null;
      persistAuth({});
    },
    lookup(kind, value) {
      const customer = customers.find(item => item[kind] === value);
      if (!customer) return null;
      challenge = { customer, until: now() + OTP_MS, tries: 0, sentAt: now() };
      return customer.maskedPhone;
    },
    challengePhone: () => challenge?.customer.maskedPhone || '',
    resendOtp() {
      if (!challenge || now() - challenge.sentAt < 15000) return false;
      challenge = { ...challenge, until: now() + OTP_MS, tries: 0, sentAt: now() };
      return true;
    },
    verifyOtp(value) {
      if (!challenge || now() >= challenge.until) return 'expired';
      if (challenge.tries >= 5) return 'locked';
      if (value !== '123456') {
        challenge.tries++;
        return 'invalid';
      }
      authorize(challenge.customer.id);
      challenge = null;
      return 'verified';
    },
    orders,
    selectOrder,
    selectedOrder: () => orders().find(order => order.id === auth.orderId),
    authorized,
    expiresAt: () => authorized() ? auth.until : 0,
    orderForSuccess: id => savedOrders().find(order => order.id === id),
    recordOrder(input, verifiedAt) {
      const customer = customers[input.customerIndex] || customers[0];
      const stored = savedOrders();
      const existing = stored.find(order => order.id === input.id && order.customerId === customer.id);
      const ownCode = read(local, REFERRAL_KEY, codes)[customer.id];
      const previouslyReferred = validReferrals(stored).some(order => order.customerId === customer.id);
      const referral = attribution && attribution !== ownCode && !previouslyReferred ? attribution : '';
      const timestamp = now();
      const order = existing || {
        id: input.id || 'DEMO-' + crypto.randomUUID().slice(0, 10).toUpperCase(),
        customerId: customer.id,
        plan: input.plan, speed: input.speed, contract: input.contract, monthly: input.monthly,
        addons: input.addons || [], solarInterest: input.solarInterest === true,
        address: input.address, date: input.date, slot: input.slot, referral,
        status: 'scheduled', stage: 2, submittedAt: timestamp, updatedAt: timestamp,
        stageTimes: [timestamp, timestamp, timestamp]
      };
      if (!existing) {
        persistOrders([order, ...stored]);
        attribution = '';
        write(session, ATTRIBUTE_KEY, '');
      }
      if (verifiedAt && timestamp - verifiedAt < SESSION_MS) authorize(customer.id, order.id);
      return order;
    },
    reschedule(date, slot) {
      const order = orders().find(item => item.id === auth.orderId);
      if (!order || !canReschedule(order) || !date || daysUntil(date, now()) < 1 || !slot) return false;
      const timestamp = now();
      const edited = { ...order, date, slot, status: 'rescheduled', updatedAt: timestamp, stageTimes: [...order.stageTimes.slice(0, 2), timestamp] };
      persistOrders([edited, ...savedOrders().filter(item => item.id !== edited.id)]);
      return true;
    },
    captureReferral(raw) {
      const code = typeof raw === 'string' ? raw.toUpperCase() : '';
      if (codePattern.test(code)) {
        attribution = code;
        write(session, ATTRIBUTE_KEY, attribution);
      }
    },
    hasReferral: () => Boolean(attribution),
    referralCode,
    referralPerformance: ownReferralPerformance,
    canComplete(order) {
      return Boolean(order?.referral && order.customerId === authorized() && ['scheduled', 'rescheduled', 'en_route'].includes(order.status));
    },
    completeInstallation() {
      const order = this.selectedOrder();
      if (!referralCampaign.demo || !this.canComplete(order)) return false;
      const timestamp = now();
      const stageTimes = [...order.stageTimes.slice(0, 4)];
      if (stageTimes.length === 3) stageTimes.push(timestamp);
      persistOrders([{
        ...order, status: 'completed', stage: 4, updatedAt: timestamp, activatedAt: timestamp,
        stageTimes: [...stageTimes, timestamp], technician: null
      }, ...savedOrders().filter(item => item.id !== order.id)]);
      return true;
    },
    simulateDiscountMonth(id) {
      const customerId = authorized();
      const friend = ownReferralPerformance()?.friends.find(item => item.id === id);
      if (!referralCampaign.demo || !friend || friend.reward.state !== 'earned') return false;
      const stored = read(local, REWARD_USES_KEY, rewardUses);
      rewardUses = { ...stored, [customerId]: { ...stored[customerId], [id]: {
        months: friend.reward.usedMonths + 1, updatedAt: now()
      } } };
      write(local, REWARD_USES_KEY, rewardUses);
      return true;
    }
  };
}

export function canReschedule(order) {
  return ['scheduled', 'rescheduled'].includes(order.status);
}
export { stages };
export const referralStorageChanged = key => key === ORDER_KEY || key === REWARD_USES_KEY || key === null;
