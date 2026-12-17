export type Plan = {
  id: string
  name: string
  price: number
  speed: string
  category: string
  included: string[]
  terms: string
  image: string
  variant?: string
  features: string[]
}
export type Retail = {id: string; name: string; price: number; description: string; image?: string; quote?: boolean}
export type Area = {id: string; name: string; type: 'home'|'condo'; eligible: boolean; blockedPlans: string[]}
export type Slot = {id: string; areaId: string; label: string; available: boolean}
const router = 'hybrid-router-icon-20260628'
const camera = 'cctv-truex-icon-20261013'
const hub = 'smart-speaker-ami-20260518'
const cloud = 'กล้อง TrueX Smart Camera 5Pro AI พร้อม Cloud ดูย้อนหลัง 7 วัน'
const snapshot = 'อ้างอิงเอกสารแคมเปญเดือนพฤศจิกายน 2569'
function bundle(id: string, name: string, price: number, speed: string, category: string, included: string[], image: string, terms = snapshot, variant?: string, features: string[] = []): Plan {
  return {id, name, price, speed, category, included, image, terms, variant, features}
}
export const plans: Plan[] = [
  bundle('asian', 'Asian Series', 600, '500/500', 'Entertainment', ['กล่องทรูไอดี ทีวี Gen 2', 'สิทธิ์ความบันเทิงตามตัวเลือกในแคมเปญ 24 เดือน'], 'trueid-box'),
  bundle('ent-all', 'All Entertainment App', 659, '500/500', 'Entertainment', ['Viu', 'WeTV', 'NOW ENT', 'iQIYI'], 'true-now-ent'),
  bundle('ent-hub', 'TrueX Home Hub + Asian Series', 659, '500/500', 'Entertainment', ['ลำโพงอัจฉริยะ TrueX Home Hub', 'NOW ENT และเลือก 1 แอปจาก Viu, iQIYI หรือ WeTV'], hub, snapshot, undefined, ['hub']),
  bundle('voice500', 'TrueOnline × NOW ENT', 600, '500/500', 'Entertainment', ['กล่อง TrueID TV Gen 2', 'NOW ENT 24 เดือน'], 'trueid-box'),
  bundle('voice679', 'TrueOnline × NOW ENT', 679, '679/500', 'Entertainment', ['กล่อง TrueID TV Gen 2', 'NOW ENT'], 'trueid-box'),
  bundle('voice997', 'TrueOnline × NOW ENT', 997, '997/500', 'Entertainment', ['กล้อง TrueX', 'NOW ENT'], camera),
  bundle('home-hub', 'TrueX Home Hub', 618, '500/500', 'Smart Home', ['ลำโพงอัจฉริยะ TrueX Home Hub', 'หลอดไฟอัจฉริยะตามแคมเปญ'], hub, snapshot, undefined, ['hub','bulb']),
  bundle('safe-backup', 'Home Safety', 579, '500/500 หรือ 300/300', 'Smart Home', [cloud, 'Hybrid Router และ Dongle สำหรับเน็ตสำรอง'], camera, 'ความเร็วขึ้นอยู่กับสิทธิ์พื้นที่ติดตั้ง', 'ชุดเน็ตสำรอง', ['cam']),
  bundle('safe-sos', 'Home Safety', 579, '500/500 หรือ 300/300', 'Smart Home', [cloud, 'เราเตอร์ Wi-Fi 6, Zigbee Gateway และปุ่มแจ้งเตือนฉุกเฉิน'], camera, 'ความเร็วขึ้นอยู่กับสิทธิ์พื้นที่ติดตั้ง', 'ชุดปุ่มฉุกเฉิน', ['cam']),
  bundle('safe-insure', 'Home Safety + ประกัน', 678, '500/500 หรือ 300/300', 'Smart Home', [cloud, 'ประกันภัยที่อยู่อาศัย'], 'insurance', 'ราคาลูกค้าใหม่ 678 บาท/เดือน ลูกค้ากลุ่ม Replacement ตามแคมเปญ 600 บาท/เดือน', 'สำหรับลูกค้าใหม่', ['cam']),
  bundle('dongle500', 'Dongle', 599, '500/500', 'Connectivity', ['เราเตอร์ 2 ระบบ พร้อมเน็ตสำรอง'], router),
  bundle('dongle1000', 'Dongle', 699, '1000/500', 'Connectivity', ['เราเตอร์ 2 ระบบ พร้อมเน็ตสำรอง'], router),
  bundle('combo40', 'Combo Max', 699, '500/500', 'Connectivity', ['ซิมเน็ตเต็มสปีด 40 GB โทร 100 นาที', 'สิทธิ์ความบันเทิงตามแคมเปญ'], 'sim-true', snapshot, 'ซิม 40 GB'),
  bundle('combo50', 'Combo Max', 799, '500/500', 'Connectivity', ['ซิมเน็ตเต็มสปีด 50 GB โทร 250 นาที', 'สิทธิ์ความบันเทิงตามแคมเปญ'], 'sim-true', snapshot, 'ซิม 50 GB'),
  bundle('wifi7', 'Wi-Fi 7 + Mesh', 799, '1000/1000', 'Connectivity', ['True Gigatex Fiber Router Wi-Fi 7', 'Mesh Wi-Fi 1 จุด'], 'mesh'),
]
export const retail: Retail[] = [
  {id:'bulb', name:'หลอดไฟอัจฉริยะ TrueX', price:199, description:'ราคาอ้างอิงจากมูลค่าหลอดไฟในแคมเปญ ยืนยันราคาซื้อแยกกับเจ้าหน้าที่'},
  {id:'retail-cam', name:'TrueX Smart Camera 5 Pro AI', price:990, description:'ซื้อเฉพาะตัวกล้อง · ราคาเริ่มต้นอ้างอิง True Store', image:camera},
  {id:'retail-plug', name:'ปลั๊กอัจฉริยะ TrueX', price:0, description:'ขอรายละเอียดรุ่นและราคาซื้อขาด', quote:true},
  {id:'solar', name:'โซลาร์เซลล์สำหรับบ้าน', price:0, description:'นัดให้ผู้เชี่ยวชาญประเมินพื้นที่และเสนอราคา', quote:true},
]
export const areas: Area[] = [
  {id:'home-punnawithi',name:'ปุณณวิถี • กรุงเทพฯ',type:'home',eligible:true,blockedPlans:[]},
  {id:'home-ladprao',name:'ลาดพร้าว • กรุงเทพฯ',type:'home',eligible:true,blockedPlans:[]},
  {id:'condo-rama9',name:'คอนโดตัวอย่าง พระราม 9',type:'condo',eligible:true,blockedPlans:[]},
  {id:'condo-samyan',name:'คอนโดตัวอย่าง สามย่าน',type:'condo',eligible:true,blockedPlans:['wifi7','dongle1000']},
  {id:'home-limits',name:'บางบัวทอง • นนทบุรี',type:'home',eligible:true,blockedPlans:['wifi7','dongle1000']},
  {id:'condo-waitlist',name:'คอนโดตัวอย่าง รอขยายพื้นที่',type:'condo',eligible:false,blockedPlans:[]},
]
export const callbackWindows = ['09.00–12.00 น.','13.00–16.00 น.','16.00–18.00 น.']
const todayBangkok = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())
const firstDay = Date.parse(todayBangkok + 'T12:00:00+07:00')
const thaiDate = new Intl.DateTimeFormat('th-TH', {timeZone:'Asia/Bangkok',weekday:'short',day:'numeric',month:'short'})
const scheduleWindows = ['09.00–12.00 น.','13.00–16.00 น.']
export const slots: Slot[] = areas.filter(a=>a.eligible).flatMap(area => [1,2,3].flatMap(offset => {
  const date = new Date(firstDay + offset * 86400000)
  return scheduleWindows.map((time, index) => ({
    id: area.id + '-' + date.toISOString().slice(0,10) + '-' + index,
    areaId: area.id, label: thaiDate.format(date) + ' • ' + time, available: !(index === 0 && offset === 1),
  }))
}))
export const catalog = {plans, retail, areas, slots, callbackWindows, snapshot:'ตัวอย่างแพ็กเกจจากแคมเปญ พ.ย. 2569', currency:'THB'}
export function eligibleForArea(planId: string, areaId: string) {
  const area = areas.find(item=>item.id===areaId)
  return !area || (area.eligible && !area.blockedPlans.includes(planId))
}
export function selectionTotals(planId: string, retailIds: string[]) {
  const plan=plans.find(item=>item.id===planId);
  const once=retail.filter(item=>!item.quote&&retailIds.includes(item.id)).reduce((sum,item)=>sum+item.price,0);
  return {monthly:plan?.price??0,once};
}
