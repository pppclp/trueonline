import {catalog, eligibleForArea} from './data';

export const intents = [
  {id:'coverage', name:'ใช้เน็ตได้ดีทั่วบ้าน', icon:'wifi', note:'ห้องไกล สัญญาณอ่อน หรืออยากมีเน็ตสำรอง', question:'ที่บ้านเจอปัญหาแบบไหนบ่อยที่สุด?', options:[
    {id:'deadzone', name:'Wi-Fi ไปไม่ถึงบางห้อง', note:'เน้นกระจายสัญญาณไปจุดที่ใช้งาน', plans:['wifi7']},
    {id:'outage', name:'อยากให้เน็ตยังใช้ได้ตอนสายหลักขัดข้อง', note:'มองหาแพ็กที่มีระบบเน็ตสำรอง', plans:['dongle500','dongle1000','safe-backup']},
  ]},
  {id:'stream', name:'ดูหนังและซีรีส์', icon:'screen', note:'เลือกแพ็กที่รวมแอปที่คุณสนใจ', question:'ที่บ้านอยากดูอะไรเป็นหลัก?', options:[
    {id:'asian', name:'ซีรีส์เอเชียและรายการบนทีวี', note:'เทียบแพ็กที่มีแอปซีรีส์หรือกล่อง TrueID TV', plans:['asian','ent-hub','ent-all']},
    {id:'shows', name:'รายการและความบันเทิงจาก NOW ENT', note:'ดูแพ็กที่รวม NOW ENT ไว้ในค่ารายเดือน', plans:['voice500','ent-all','ent-hub','voice679','voice997']},
    {id:'many-apps', name:'อยากได้หลายแอปในแพ็กเดียว', note:'มองหาชุดที่รวมหลายแอปไว้ด้วยกัน', plans:['ent-all','ent-hub','asian']},
  ]},
  {id:'smart', name:'ดูแลบ้านและคนในบ้าน', icon:'person', note:'ดูกล้อง ปุ่มฉุกเฉิน หรือสั่งงานอุปกรณ์ด้วยเสียง', question:'อยากให้บ้านช่วยเรื่องไหนก่อน?', options:[
    {id:'camera', name:'อยากเปิดดูบ้านหรือสัตว์เลี้ยงจากมือถือ', note:'เทียบแพ็กกล้องที่มี Cloud ดูย้อนหลัง', plans:['safe-backup','safe-insure']},
    {id:'sos', name:'อยากมีปุ่มฉุกเฉินให้คนที่บ้าน', note:'แนะนำชุดที่รวมปุ่มฉุกเฉินและกล้อง', plans:['safe-sos']},
    {id:'voice', name:'อยากใช้เสียงสั่งงานอุปกรณ์ในบ้าน', note:'ดูแพ็กที่มาพร้อม TrueX Home Hub และเอมี่', plans:['home-hub','ent-hub']},
  ]},
  {id:'mobile', name:'อยากได้เน็ตมือถือด้วย', icon:'phone', note:'เน็ตบ้านพร้อมซิมในแพ็กเดียว', question:'เน็ตมือถือใช้ประมาณไหน?', options:[
    {id:'mobile40', name:'ใช้โซเชียลและดูวิดีโอบ้าง', note:'พิจารณาแพ็กพร้อมซิม 40 GB', plans:['combo40','combo50']},
    {id:'mobile50', name:'ใช้เน็ตนอกบ้านและโทรบ่อย', note:'เทียบซิม 50 GB กับ 40 GB ตามงบที่ตั้งไว้', plans:['combo50','combo40']},
  ]},
] as const;

export const budgets = [
  {id:'600',name:'ไม่เกิน 600 บาท',limit:600},
  {id:'700',name:'ไม่เกิน 700 บาท',limit:700},
  {id:'800',name:'ไม่เกิน 800 บาท',limit:800},
  {id:'any',name:'ขอดูแพ็กที่เหมาะก่อน',limit:Infinity},
] as const;

export type Answers={step:number;intent:string;preference:string;budget:string};
export const emptyAnswers:Answers={step:0,intent:'',preference:'',budget:''};
export function suggest(answers:Answers,areaId:string){
  const preference=intents.find(intent=>intent.id===answers.intent)?.options.find(option=>option.id===answers.preference);
  const ceiling=budgets.find(budget=>budget.id===answers.budget)?.limit??Infinity;
  const compatible=catalog.plans.filter(p=>eligibleForArea(p.id,areaId));
  const matches=(preference?.plans||[]).flatMap(id=>compatible.filter(plan=>plan.id===id));
  const withinBudget=matches.filter(plan=>plan.price<=ceiling);
  return {
    candidates:(withinBudget.length ? withinBudget : matches).slice(0,2),
    alternative:matches.length===0?compatible.filter(plan=>plan.id==='dongle500'):[],
    overBudget:matches.length>0&&withinBudget.length===0,
    preference,
    ceiling,
  };
}
