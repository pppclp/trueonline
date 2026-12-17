import {useEffect,useRef,useState} from 'react';
import {catalog,eligibleForArea,selectionTotals,type Plan} from './data';
import {budgets, intents, suggest, type Answers} from './recommendations';
import {Icon,StepHeading} from './ui';
import './catalog.css';

type Props={
  answers:Answers;
  onAnswer:(value:Answers)=>void;
  planId:string;
  retailIds:string[];
  areaId:string;
  onChange:(planId:string,retailIds:string[])=>void;
  onContinue:()=>void;
};
const groupLabels:Record<string,string>={Entertainment:'ความบันเทิง','Smart Home':'บ้านอัจฉริยะ',Connectivity:'การเชื่อมต่อ'};
const format=(value:number)=>value.toLocaleString('th-TH');

function PlanCard({plan,active,available,recommended,onSelect}:{plan:Plan;active:boolean;available:boolean;recommended?:boolean;onSelect:()=>void}){
  return <article className={'planCard'+(active?' selected':'')+(!available?' unavailable':'')}>
    <div className="planProduct"><img src={'./plan/'+plan.image+'.webp'} alt="" loading="lazy"/><span>{recommended?'แนะนำสำหรับบ้านคุณ':groupLabels[plan.category]}</span></div>
    <h3>{plan.name}{plan.variant&&<small className="variant">{plan.variant}</small>}</h3>
    <p className="planSpeed">{plan.speed} <small>Mbps</small></p>
    <div className="planPrice">{format(plan.price)} <small>บาท / เดือน</small></div>
    <ul>{plan.included.map(item=><li key={item}>{item}</li>)}</ul>
    <details><summary>รายละเอียดและเงื่อนไข</summary><p>{plan.terms}</p></details>
    <button className={active?'primary':'secondary'} disabled={!available} aria-pressed={active} onClick={onSelect}>
      {!available?'พื้นที่นี้ยังไม่รองรับ':active?'เลือกแพ็กนี้แล้ว':'เลือกแพ็กนี้'}
    </button>
  </article>;
}

function ProductRow({name,description,price,image,checked,onToggle}:{name:string;description:string;price:string;image?:string;checked:boolean;onToggle:()=>void}){
  return <label className={'productRow'+(checked?' selected':'')}>
    <input type="checkbox" checked={checked} onChange={onToggle}/>
    {image&&<img src={image} alt="" loading="lazy"/>}
    <span className="productCopy"><strong>{name}</strong><small>{description}</small></span>
    <strong className="productPrice">{price}</strong>
  </label>;
}

export default function Catalog({answers,onAnswer,planId,retailIds,areaId,onChange,onContinue}:Props){
  const {step,intent,preference,budget}=answers;
  const goal=intents.find(item=>item.id===intent);
  const match=suggest(answers,areaId);
  const plan=catalog.plans.find(item=>item.id===planId);
  const total=selectionTotals(planId,retailIds);
  const selectedRetail=catalog.retail.filter(item=>retailIds.includes(item.id));
  const quotes=selectedRetail.filter(item=>item.quote);
  const canContinue=(Boolean(plan)||selectedRetail.length>0)&&(!plan||eligibleForArea(plan.id,areaId));
  const [showAll,setShowAll]=useState(false);
  const view=useRef<HTMLDivElement>(null);

  useEffect(()=>{view.current?.focus({preventScroll:true});},[step]);
  function move(next:number){
    onAnswer({...answers,step:next});
    window.scrollTo(0,0);
  }
  const current=budgets.find(option=>option.id===budget);
  const available=match.candidates.length?match.candidates:match.alternative;
  const other=catalog.plans.filter(item=>!available.includes(item)&&eligibleForArea(item.id,areaId));
  const action=step===0?'เลือกว่าต้องการอะไร':step===1?'เลือกสิ่งที่อยากให้ช่วย':'งบต่อเดือน';

  if(step<3)return <div className="guide" ref={view} tabIndex={-1}>
    <div className="guideProgress" aria-label={'ขั้น '+(step+1)+' จาก 3'}><span>{action}</span><span>{step+1} / 3</span></div>
    <div className="guideTrack" aria-hidden="true">{[0,1,2].map(n=><i className={n<=step?'done':''} key={n}/>)}</div>
    {step===0&&<>
      <StepHeading step={1} title="อยากให้เน็ตบ้านช่วยเรื่องไหนที่สุด?" level={1}/>
      <p className="lead">เลือกเรื่องที่สำคัญกับบ้านคุณที่สุดหนึ่งข้อ</p>
      <div className="guideOptions">{intents.map(item=><button key={item.id} className="guideOption" aria-pressed={intent===item.id} onClick={()=>onAnswer({...answers,intent:item.id,preference:intent===item.id?preference:''})}>
        <span className="guideIcon"><Icon name={item.icon}/></span><span><strong>{item.name}</strong><small>{item.note}</small></span>
      </button>)}</div>
    </>}
    {step===1&&goal&&<>
      <StepHeading step={2} title={goal.question} level={1}/>
      <p className="lead">เรื่องที่เลือก · {goal.name}</p>
      <div className="guideOptions">{goal.options.map(option=><button key={option.id} className="guideOption" aria-pressed={preference===option.id} onClick={()=>onAnswer({...answers,preference:option.id})}>
        <span><strong>{option.name}</strong></span>
      </button>)}</div>
      {match.preference&&<div className="guideTip" role="status">{match.preference.note}</div>}
    </>}
    {step===2&&<>
      <StepHeading step={3} title="อยากจ่ายค่าเน็ตเดือนละประมาณเท่าไร?" level={1}/>
      <p className="lead">เลือกงบก่อน VAT หรือให้เราแนะนำตามความต้องการได้เลย</p>
      <div className="guideOptions">{budgets.map(option=><button key={option.id} className="guideOption" aria-pressed={budget===option.id} onClick={()=>onAnswer({...answers,budget:option.id})}>
        <span><strong>{option.name}</strong></span>
      </button>)}</div>
    </>}
    <div className="guideActions">
      {step>0&&<button className="secondary" onClick={()=>move(step-1)}>ข้อก่อนหน้า</button>}
      <button className="primary" disabled={step===0?!intent:step===1?!preference:!budget} onClick={()=>move(step+1)}>{step===2?'ดูแพ็กที่แนะนำ':'ถัดไป'}</button>
    </div>
  </div>;

  return <div className="catalog" ref={view} tabIndex={-1}>
    <div className="recommendTop">
      <div><h1 className="gradientText">แพ็กที่เหมาะกับบ้านคุณ</h1><p className="lead">{match.preference?.name}{current&&<span> · {current.name}</span>}</p></div>
      <button className="textbtn" onClick={()=>move(0)}>แก้คำตอบ</button>
    </div>
    {match.overBudget&&<p className="notice">แพ็กที่ตรงกับความต้องการมีราคาสูงกว่างบที่เลือก ดูราคาเพื่อเทียบหรือแก้คำตอบได้</p>}
    {match.candidates.length>0&&match.preference&&<div className="guideTip"><strong>เหตุผลที่แนะนำ</strong><p>{match.preference.note}</p></div>}
    {match.candidates.length===0&&<p className="notice">พื้นที่ที่เลือกยังไม่มีแพ็กที่ตรงกับตัวเลือกนี้{available.length?' แสดงแพ็กเน็ตที่ติดตั้งได้ให้พิจารณา':''}</p>}
    <div className="planGrid recommendationGrid">{available.map((item,index)=><PlanCard key={item.id} plan={item} active={item.id===planId} available recommended={index===0&&match.candidates.length>0} onSelect={()=>onChange(item.id,retailIds)}/>)}</div>
    {other.length>0&&<div className="otherPlans"><button className="textbtn" aria-expanded={showAll} onClick={()=>setShowAll(!showAll)}>{showAll?'ซ่อนแพ็กอื่น':'เปรียบเทียบแพ็กอื่น'}</button>
    {showAll&&<div className="planGrid">{other.map(item=><PlanCard key={item.id} plan={item} active={item.id===planId} available onSelect={()=>onChange(item.id,retailIds)}/>)}</div>}</div>}
    <p className="fine">ราคาอ้างอิงแคมเปญ พ.ย. 2569 · ยอดรายเดือนก่อน VAT</p>
    <details className="retailDisclosure" open={retailIds.length>0||undefined}>
      <summary>เพิ่มอุปกรณ์ TrueX หรือสนใจโซลาร์</summary>
      <p className="muted">ซื้ออุปกรณ์ครั้งเดียวได้ หรือขอให้ทีมประเมินโซลาร์แยก</p>
      <div className="productList">{catalog.retail.map(item=><ProductRow key={item.id} name={item.name} description={item.description}
        price={item.quote?(item.id==='solar'?'ประเมินแยก':'สอบถามราคา'):'เริ่ม '+format(item.price)+' ฿'}
        image={item.id==='solar'?'./home/solar-panels.svg':item.image?'./plan/'+item.image+'.webp':undefined}
        checked={retailIds.includes(item.id)} onToggle={()=>onChange(planId,retailIds.includes(item.id)?retailIds.filter(id=>id!==item.id):[...retailIds,item.id])}/>)}</div>
    </details>
    <section className="cart" aria-label="ยอดที่เลือก">
      <div><strong>{plan?.name||(selectedRetail.length?'สินค้าและบริการที่เลือก':'เลือกแพ็กเพื่อดำเนินการต่อ')}</strong>{plan&&<p>{format(total.monthly)} บาท / เดือน</p>}
      {total.once>0&&<p>ซื้อครั้งเดียว เริ่ม {format(total.once)} บาท</p>}
      {quotes.length>0&&<p>รอประเมินราคา · {quotes.map(item=>item.name).join(' · ')}</p>}
      {plan&&<button className="textbtn" onClick={()=>onChange('',retailIds)}>นำแพ็กเน็ตออก</button>}</div>
      <button className="primary" disabled={!canContinue} onClick={onContinue}>เลือกวิธีสมัคร</button>
    </section>
  </div>;
}
