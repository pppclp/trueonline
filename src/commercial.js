import { hasSignal, questions } from './discovery.js';

// Monetary values are THB before VAT. Evidence and assumptions are in COMMERCIAL.md.
export const plans = [
  {id: '300', d: 300, u: 300, p12: 499, p24: 499},
  {id: '500', d: 500, u: 500, p12: 599, p24: 499},
  {id: '1000a', d: 1000, u: 500, p12: 699, p24: 599},
  {id: '1000b', d: 1000, u: 1000, p12: 859, p24: 759},
];

const cameraTerm = 'สัญญา 24 เดือน เลือกกล้องได้ 1 ตัวเมื่อสมัครครั้งแรก ครบสัญญากล้องเป็นของลูกค้า หากยกเลิกก่อนครบสัญญา มีค่าอุปกรณ์ 1,290 บาท';
export const catalog = [
  {id:'sim',name:'ซิมเน็ตเต็มสปีด 20GB',price:120,icon:'phone',term:0,image:'sim-true',desc:'เน็ตมือถือเต็มสปีด 20GB จำนวน 1 ซิม',details:'สมัครพร้อมแพ็กเน็ตบ้านสัญญา 12 หรือ 24 เดือน เลือกได้ 1 ซิมต่อการสมัคร'},
  {id:'mesh',name:'MESH WiFi',price:100,icon:'wifi',term:0,image:'mesh',desc:'เพิ่มจุดกระจายสัญญาณในบ้าน',details:'100 บาทต่อเดือนต่อจุด เลือกได้ 1–4 จุดเมื่อสมัครครั้งแรก สัญญา 12 หรือ 24 เดือน'},
  {id:'hybrid',name:'Hybrid Router',price:80,icon:'router',term:0,image:'hybrid-router-icon-20260628',desc:'เราเตอร์พร้อมอินเทอร์เน็ตสำรองผ่านเครือข่าย 4G',details:'เมื่ออินเทอร์เน็ตหลักมีปัญหา เราเตอร์จะสลับไปเครือข่ายสำรองอัตโนมัติ สำหรับสัญญา 12 หรือ 24 เดือน'},
  {id:'hub',name:'TrueX Home Hub พร้อมเอมี่',price:179,icon:'speaker',term:24,image:'smart-speaker-ami-20260518',desc:'ลำโพงอัจฉริยะสำหรับสั่งงานอุปกรณ์ที่รองรับ',details:'ราคาปกติอ้างอิง โปรดตรวจสอบสิทธิ์ ณ วันสมัคร สัญญา 24 เดือน ยกเลิกก่อนกำหนดมีค่าอุปกรณ์ 2,490 บาท'},
  {id:'cam',name:'CCTV พร้อม Cloud ย้อนหลัง 7 วัน',price:99,icon:'camera',term:24,group:'cam',image:'cctv-truex-icon-20261013',desc:'ดูภาพที่บ้านและดูภาพย้อนหลังได้ 7 วัน',details:cameraTerm},
  {id:'pet',name:'CCTV + AI Pet Care + ประกันสัตว์เลี้ยง',price:159,icon:'paw',term:24,group:'cam',image:'ai-pet-care-icon-20260628',desc:'กล้องพร้อม Cloud 7 วัน, AI ตรวจจับและแจ้งเตือนพฤติกรรมสัตว์เลี้ยง และ Blue Member โรงพยาบาลสัตว์ทองหล่อ',details:cameraTerm+' ประกันจากทิพยประกันภัย 24 เดือน ค่ารักษาจากอุบัติเหตุ 1,000 บาท/ปี ตามสิทธิ์และข้อยกเว้นในกรมธรรม์'},
  {id:'fire',name:'CCTV พร้อมประกันอัคคีภัย',price:179,icon:'shield',term:24,group:'cam',image:'cctv-truex-icon-20261013',desc:'ดูแลความปลอดภัยที่บ้าน พร้อมความคุ้มครองตามกรมธรรม์',details:cameraTerm+' รวม Cloud ย้อนหลัง 7 วัน คุ้มครอง 24 เดือน ต้องลงทะเบียนรับสิทธิ์หลังติดตั้ง ศึกษาวงเงิน เงื่อนไข และข้อยกเว้นก่อนสมัคร'},
  {id:'asian',services:['box','trueid','viu','iqiyi'],name:'Asian Combo พร้อมกล่อง TrueID TV',price:200,gross:214,icon:'tv',term:0,group:'ent',image:'trueid-box',desc:'TrueID, Viu และ iQIYI พร้อมกล่อง TrueID TV',details:'เลือก Asian Combo พร้อมกล่อง หรือ TrueVisions NOW ENT ได้หนึ่งรูปแบบ'},
  {id:'ent',services:['nowent'],name:'TrueVisions NOW ENT',price:99,referenceGross:105.97,icon:'tv',term:0,group:'ent',image:'true-now-ent',desc:'แพ็กความบันเทิง NOW ENT สำหรับรับชมผ่านแอป',details:'เลือก Asian Combo พร้อมกล่อง หรือ NOW ENT ได้หนึ่งรูปแบบ โปรดตรวจสอบรายการก่อนสมัคร'},
  {id:'entbox',services:['box','nowent'],name:'TrueVisions NOW ENT พร้อมกล่อง TrueID TV',price:180,gross:192.60,icon:'tv',term:0,group:'ent',image:'trueid-box',desc:'แพ็กความบันเทิง NOW ENT พร้อมกล่อง TrueID TV',details:'เลือก Asian Combo พร้อมกล่อง หรือ NOW ENT ได้หนึ่งรูปแบบ'},
  {id:'game',name:'TrueID Game Hub',price:185.98,gross:199,icon:'game',term:0,image:'trueid-gamehub',desc:'เล่นเกมผ่านระบบคลาวด์บนอุปกรณ์ที่รองรับ',details:'เกมและอุปกรณ์ที่รองรับขึ้นอยู่กับเงื่อนไขบริการ'},
  {id:'aigame',name:'AI Game TrueID TV Gen3',price:92.52,gross:99,icon:'game',term:0,requires:['box'],desc:'เกมและฟิตเนสแบบโต้ตอบผ่านทีวี รวม 6 แอป',details:'สมัครเพิ่มได้เมื่อเลือกแพ็กความบันเทิงพร้อมกล่อง TrueID TV ตามเงื่อนไข My Plan'},
  ...[
    ['trueviuiq','TrueID+ + Viu + iQIYI',129.91,139,['trueid','viu','iqiyi'],'true-id'],
    ['viuiqwetv','Viu + iQIYI + WeTV',148.60,159,['viu','iqiyi','wetv'],'viu'],
    ['viuiq','Viu + iQIYI',111.22,119,['viu','iqiyi'],'viu'],
    ['viuwetv','Viu + WeTV',111.22,119,['viu','wetv'],'viu'],
    ['iqwetv','iQIYI + WeTV',111.22,119,['iqiyi','wetv'],'iqiyi'],
    ['viu','Viu',73.83,79,['viu'],'viu'],
    ['iqiyi','iQIYI',92.52,99,['iqiyi'],'iqiyi'],
    ['wetv','WeTV',92.52,99,['wetv'],'wetv'],
    ['trueidplus','TrueID+',54.87,null,['trueid'],'true-id',59],
  ].map(([id,name,price,gross,services,image,referenceGross]) => ({id,name,price,gross,referenceGross,services,image,icon:'tv',term:0,desc:services.length === 1 ? 'ดูผ่านแอปเดียว' : 'ชุดแอปสำหรับดูหนังและซีรีส์',details:'เลือกได้เมื่อบริการในชุดไม่ซ้ำกับรายการที่เลือก ตรวจสอบรายการรับชมและเงื่อนไขกับผู้ให้บริการก่อนสมัคร'})),
  {id:'solar',name:'Solar Cell',kind:'lead',icon:'sun',image:'./home/solar-panels.svg',desc:'ลดค่าไฟในระยะยาว ด้วยพลังงานแสงอาทิตย์สำหรับบ้านคุณ',details:'ประเมินพื้นที่และขนาดระบบก่อนเสนอราคา'},
].map(item => ({...item, image: item.image?.startsWith('./') ? item.image : item.image ? './plan/'+item.image+'.webp' : ''}));

export const pricing = {vatPercent:7, initialFee:890, regularInitialFee:2000};
const headroom = 1.35;
const roundMoney = n => Math.round((n + Number.EPSILON) * 100) / 100;
export const priceFor = (plan, term) => term === 12 ? plan.p12 : plan.p24;
export const planWithVat = (plan, term) => {
  const price = priceFor(plan, term);
  return roundMoney(price + roundMoney(price * pricing.vatPercent / 100));
};

export function estimateSpeed(answers, streaming = {}) {
  const people = [1, 2, 4, 6, 8][answers.people] || 1;
  const devices = [5, 10, 20, 25, 10][answers.devices] || 5;
  const using = id => hasSignal(answers, 'usage', id);
  const meetings = using('work') || using('study') ? Math.max(1, Math.ceil(people * .45)) : 0;
  const transfers = using('files') ? Math.min(6, Math.max(1, Math.ceil(people * .75))) : 0;
  const streamingScreens = using('stream') ? ({one: 1, two: 2, three: 3}[streaming.screens ?? answers.screens] || Math.min(3, Math.ceil(people / 2))) : 0;
  const resolution = streaming.resolution ?? answers.resolution;
  const video = streamingScreens * (resolution === 'yes' ? 30 : resolution === 'no' ? 10 : 18);
  const baseline = people * (using('social') ? 10 : 7);
  const coreDown = (baseline + video + meetings * 8 + transfers * 43 + (using('game') ? 6 : 0)) * headroom;
  const upload = Math.ceil((people * 2 + meetings * 8 + transfers * 60 + (using('game') ? 4 : 0)) * headroom);
  // Devices cover background traffic. Their count alone cannot trigger an upgrade.
  const tier = plans.find(plan => plan.d >= Math.ceil(coreDown) && plan.u >= upload) || plans.at(-1);
  const background = Math.max(0, devices - people) * .45;
  const download = Math.ceil(Math.max(coreDown, Math.min(tier.d, coreDown + background)));
  return { download, upload, plan: tier };
}

export const bestPlan = state => estimateSpeed(state.discovery || {}).plan;

export function speedReason(answers) {
  const activities = [
    ['stream', 'ดูวิดีโอ'], ['work', 'ประชุมออนไลน์'], ['study', 'เรียนออนไลน์'],
    ['files', 'ไลฟ์สดหรือส่งไฟล์ขนาดใหญ่'], ['game', 'เล่นเกมออนไลน์'], ['social', 'ใช้งานทั่วไป']
  ].filter(([id]) => hasSignal(answers, 'usage', id)).map(([, label]) => label);
  const group = questions.people.choices[answers.people]?.label;
  if (activities[0] === 'ดูวิดีโอ' && answers.resolution === 'yes') activities[0] = 'ดูวิดีโอ 4K';
  const selectedActivities = activities.slice(0, 2);
  if (activities.length > 2 && hasSignal(answers, 'usage', 'files')) selectedActivities[1] = 'ไลฟ์สดหรือส่งไฟล์ขนาดใหญ่';
  const shortList = selectedActivities.join(' และ');
  const count = answers.people === '0' ? 'เมื่อใช้งานคนเดียว' : group ? `สำหรับบ้านที่ใช้เน็ตพร้อมกัน ${group}` : '';
  return shortList ? `เหมาะกับการ${shortList} ${count}` : count ? `เผื่อความเร็วไว้${count}` : 'ดูความเร็วที่รองรับการใช้งานทั่วไป';
}

const budgetCaps = {under500:499.99, '500to699':699.99, '700to999':999.99};
const currentPlan = state => plans.find(plan => plan.id === state.pkg) || packageOptions(state).recommended || bestPlan(state);
export const isPlanAvailable = (state, id) => state.coverage !== 'available' ||
  !Array.isArray(state.availablePlanIds) || state.availablePlanIds.includes(id);

export function addonAllowed(state, item) {
  if (!item || item.availability === 'unavailable') return false;
  const plan = currentPlan(state);
  return isPlanAvailable(state, plan.id) && (!item.term || item.term === state.contract) &&
    (!item.eligiblePlans || item.eligiblePlans.includes(plan.id)) &&
    (!plan.includes?.includes(item.id) || item.id === 'mesh' && plan.additionalMesh === true);
}

const incompatible = (a, b) => Boolean(a.group && a.group === b.group ||
  a.services?.some(service => b.services?.includes(service)));

const servicesFor = (state, products) => new Set([
  ...(currentPlan(state).services || []),
  ...products.flatMap(item => item.services || [])
]);

export function addonIssue(state, item) {
  if (!addonAllowed(state, item)) {
    if (currentPlan(state).includes?.includes(item.id)) return 'รวมในแพ็กเกจแล้ว';
    return item.term && item.term !== state.contract ? `สำหรับสัญญา ${item.term} เดือน` : 'ยังเพิ่มกับแพ็กเกจนี้ไม่ได้';
  }
  const other = selectedExtras(state).filter(product => product.id !== item.id);
  if (item.requires?.some(service => !servicesFor(state, other).has(service))) return 'เลือกแพ็กความบันเทิงพร้อมกล่อง TrueID TV ก่อน';
  if (item.services?.some(service => currentPlan(state).services?.includes(service)) ||
      other.some(product => incompatible(item, product) && !(item.group && item.group === product.group))) {
    return 'มีบริการซ้ำกับรายการที่เลือก';
  }
  return '';
}

export function toggleAddon(state, id) {
  const chosen = selectedExtras(state).map(item => item.id);
  if (chosen.includes(id)) return selectedExtras({...state, extras: chosen.filter(value => value !== id)}).map(item => item.id);
  const item = catalog.find(entry => entry.id === id);
  if (!item || item.kind === 'lead' || addonIssue(state, item)) return chosen;
  const next = chosen.filter(value => !item.group || catalog.find(entry => entry.id === value).group !== item.group);
  return selectedExtras({...state, extras: [...next, id]}).map(item => item.id);
}

export function selectedExtras(state) {
  let valid = [];
  for (const id of new Set(state.extras || [])) {
    const item = catalog.find(entry => entry.id === id);
    if (!addonAllowed(state, item) || item.kind === 'lead' ||
        item.services?.some(service => currentPlan(state).services?.includes(service))) continue;
    const withoutReplaced = valid.filter(entry => !item.group || item.group !== entry.group);
    if (withoutReplaced.some(entry => incompatible(item, entry))) continue;
    const quantity = id === 'mesh' ? Math.min(4, Math.max(1, Math.floor(Number(state.meshQuantity)) || 1)) : 1;
    valid = [...withoutReplaced, {...item, quantity, lineTotal:roundMoney(quantity * item.price)}];
  }
  const provided = servicesFor(state, valid);
  return valid.filter(item => !item.requires?.some(service => !provided.has(service)));
}

export function packageOptions(state) {
  const answers = state.discovery || {};
  const estimate = estimateSpeed(answers);
  const price = plan => planWithVat(plan, state.contract);
  const adequate = plans.filter(plan => isPlanAvailable(state, plan.id) && plan.d >= estimate.download && plan.u >= estimate.upload);
  const needsBandwidth = ['files', 'stream', 'work', 'game'].some(id => hasSignal(answers, 'usage', id));
  const score = plan => plan.d + plan.u;
  const recommended = [...adequate].sort((a, b) => price(a) - price(b) ||
    (needsBandwidth ? score(b) - score(a) : score(a) - score(b)))[0];
  if (!recommended) return { recommended, alternatives: [] };
  const faster = adequate.filter(plan => plan.id !== recommended.id && (plan.d > recommended.d || plan.u > recommended.u) &&
    plan.d >= recommended.d && plan.u >= recommended.u && price(plan) >= price(recommended))
    .sort((a, b) => price(a) - price(b) || score(a) - score(b))[0];
  return { recommended, alternatives: faster ? [faster] : [],
    overBudget: price(recommended) > (budgetCaps[answers.budget] ?? Infinity) };
}

export const addonWithVat = item => item.gross ?? roundMoney(item.price * (1 + pricing.vatPercent / 100));

export function monthlyTotal(state) {
  const plan = currentPlan(state);
  return roundMoney(selectedExtras(state).reduce((sum,item) => sum + item.lineTotal, priceFor(plan,state.contract)));
}

export function orderTotals(state) {
  const subtotal = monthlyTotal(state);
  const total = roundMoney(selectedExtras(state).reduce((sum,item) => sum + item.quantity * addonWithVat(item),
    planWithVat(currentPlan(state), state.contract)));
  return {subtotal, vat:roundMoney(total - subtotal), total, initial:pricing.initialFee};
}
