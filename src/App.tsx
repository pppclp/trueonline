import {useEffect,useRef,useState} from 'react';
import {marked} from 'marked';
import journey from '../JOURNEY.md?raw';
import Catalog from './Catalog';
import {catalog,selectionTotals,eligibleForArea} from './data';
import Coverage from './Coverage';
import {Identity,Appointments,Callback} from './Checkout';
import {Icon,Choice,InfoRow} from './ui';
import {currentRoute,loadDraft,saveDraft,emptyDraft,type Draft,type Page,type Route} from './navigation';
const titles:Record<Page,string>={start:'เริ่มต้น',coverage:'เช็กพื้นที่ติดตั้ง',catalog:'หาแพ็กแนะนำ',method:'เลือกวิธีสมัคร',eligibility:'ตรวจสิทธิ์ติดตั้ง',identity:'ยืนยันตัวตน',slots:'เลือกคิวติดตั้ง',callback:'นัดให้ติดต่อกลับ',complete:'สรุปรายการ',journey:'ผังหน้าจอและรายละเอียด'};
const money=(value:number)=>value.toLocaleString('th-TH',{maximumFractionDigits:2});
export default function App(){
 const [draft,setDraft]=useState<Draft>(loadDraft),[route,setRoute]=useState<Route>(currentRoute);
 const [contact,setContact]=useState({name:'',phone:'',window:''});
 const [notice,setNotice]=useState('');const mainRef=useRef<HTMLElement>(null);
 const plan=catalog.plans.find(x=>x.id===draft.planId),area=catalog.areas.find(x=>x.id===draft.areaId);
 const chosen=!!plan||draft.retailIds.length>0;
 const areaOK=!!area?.eligible&&!!plan&&eligibleForArea(plan.id,area.id);
 const slot=catalog.slots.find(x=>x.id===draft.slotId&&x.areaId===area?.id&&x.available);
 const totals=selectionTotals(draft.planId,draft.retailIds);
 const selectedRetail=catalog.retail.filter(x=>draft.retailIds.includes(x.id));
 const quotes=selectedRetail.filter(x=>x.quote);
 function patch(v:Partial<Draft>){setDraft(prev=>({...prev,...v}))}
 function navigate(page:Page,returnTo?:Route,replace=false){
  const state={homeMatch:true,returnTo,depth:(history.state?.depth||0)+(replace?0:1)};
  if(replace)history.replaceState(state,'','#'+page);else history.pushState(state,'','#'+page);
  setRoute({page,returnTo});
 }
 useEffect(()=>{if(!history.state?.homeMatch)history.replaceState({homeMatch:true,depth:0},'',location.href);
 const listener=()=>{setRoute(currentRoute());setNotice('')};window.addEventListener('popstate',listener);return()=>window.removeEventListener('popstate',listener)},[]);
 useEffect(()=>{saveDraft(draft)},[draft]);
 useEffect(()=>{window.scrollTo(0,0);mainRef.current?.focus({preventScroll:true});document.title=titles[route.page]+' · TrueOnline Home Next'},[route.page]);
 let page=route.page;
 if(page==='method'&&!chosen)page='catalog';
 if(['identity','slots','eligibility'].includes(page)&&!plan)page='catalog';
 if(['identity','slots'].includes(page)&&!areaOK)page='eligibility';
 if(page==='slots'&&!draft.verified)page='identity';
 if(page==='complete'&&(!draft.result||(draft.result==='self'&&(!slot||!areaOK||!draft.verified))))page='start';
 function back(){
  if(page==='catalog'&&draft.answers.step>0&&!route.returnTo){
   patch({answers:{...draft.answers,step:draft.answers.step-1}});
   window.scrollTo(0,0);
  }else if(history.state?.depth>0)history.back();else navigate('start',undefined,true);
 }
 function begin(next:Page){setNotice('');if(draft.result){setDraft({...emptyDraft});setContact({name:'',phone:'',window:''})}navigate(next)}
 function editArea(returnTo:Page){setNotice('');navigate('coverage',{page:returnTo,returnTo:page===returnTo?route.returnTo:undefined})}
 function editPlan(returnTo:Page){setNotice('');navigate('catalog',{page:returnTo,returnTo:page===returnTo?route.returnTo:undefined})}
 function confirmArea(id:string){
  const next=catalog.areas.find(x=>x.id===id);if(!next?.eligible)return;
  const changed=draft.areaId!==id;
  patch({areaId:id,slotId:changed?'':draft.slotId,result:''});
  if(plan&&!eligibleForArea(plan.id,id)){
   setNotice('พื้นที่นี้ยังติดตั้งแพ็กเดิมไม่ได้ เลือกแพ็กที่รองรับด้านล่าง ตัวเลือกเดิมจะเก็บไว้จนกว่าจะเลือกแพ็กใหม่');
   const destination=route.returnTo?.page==='catalog'?route.returnTo.returnTo:route.returnTo;
   navigate('catalog',destination);return;
  }
  setNotice(changed&&draft.slotId?'เปลี่ยนพื้นที่แล้ว กรุณาเลือกคิวของพื้นที่ใหม่':'');
  navigate(route.returnTo?.page||'catalog',route.returnTo?.returnTo);
 }
 function selectPlan(id:string,retail:string[]){
  patch({planId:id,retailIds:retail,result:''});
 }
 function continuePlan(){if(!chosen)return;if(plan&&area&&!eligibleForArea(plan.id,area.id)){setNotice('กรุณาเลือกแพ็กที่ติดตั้งได้ในพื้นที่นี้ หรือแก้ไขพื้นที่ติดตั้ง');return}
  setNotice('');const dest=route.returnTo?.page||'method';navigate(!plan&&dest==='eligibility'?'method':dest,route.returnTo?.returnTo);
 }
 function summary(editable:boolean){
 return <div className="summarybox"><InfoRow label="แพ็กที่เลือก" edit={editable?()=>editPlan(page):undefined}>{plan?.name||(chosen?'สินค้า TrueX ซื้อแยก':'ยังไม่ได้เลือกแพ็ก')}</InfoRow>
 {plan&&<><p className="muted">{plan.speed} Mbps · {plan.terms}</p><p className="brief">รวมในแพ็ก · {plan.included.join(' / ')}</p></>}
 {selectedRetail.some(x=>!x.quote)&&<p className="brief">ซื้อครั้งเดียว · {selectedRetail.filter(x=>!x.quote).map(x=>x.name).join(' / ')}</p>}
 {quotes.length>0&&<p className="brief">รอประเมินราคา · {quotes.map(x=>x.name).join(' / ')}</p>}
 <InfoRow label="พื้นที่ติดตั้ง" edit={editable?()=>editArea(page):undefined}>{area?.name||'ยังไม่ได้เช็กพื้นที่'}</InfoRow>
 {chosen&&<div className="sumprices"><div><small>รายเดือน ก่อน VAT</small><strong>{money(totals.monthly)} ฿</strong></div>{totals.once>0&&<div><small>ซื้อครั้งเดียว · ราคาเริ่มต้น</small><strong>{money(totals.once)} ฿</strong></div>}</div>}</div>
 }
 return <><header className="mast"><div className="frame nav"><a className="brand-link" href="#start" aria-label="TrueOnline Home Next · หน้าแรก" onClick={e=>{e.preventDefault();navigate('start')}}><img src="./home/home-next-logo.webp" width="689" height="285" alt="TrueOnline Home Next"/></a><span className="demoLabel">ทดลองสมัครบริการ</span></div></header>
 <main ref={mainRef} tabIndex={-1} className={'frame page page-'+page}>
 {page!=='start'&&<div className="pagetop"><button onClick={back} className="back"><Icon name="back"/>ย้อนกลับ</button><span>{titles[page]}</span></div>}
 {notice&&<div className="notice" role="status">{notice}</div>}
 {page==='start'&&<>
 <section className="welcome" aria-labelledby="welcome-title">
  <img className="home-next-logo" src="./home/home-next-logo.webp" width="689" height="285" alt="TrueOnline Home Next"/>
  <h1 id="welcome-title">หาแพ็กที่เข้ากับบ้านคุณ</h1>
  <p>ค้นหาที่อยู่หรือตอบคำถามสั้น ๆ เพื่อดูแพ็กที่ตรงกับบ้านคุณ</p>
 </section>
 <section className="entry" aria-label="เลือกทางเริ่มต้น"><div className="choices">
  <Choice accent icon="pin" title="เช็กพื้นที่ติดตั้ง" description="ค้นหาบ้านหรือคอนโด แล้วดูแพ็กที่ติดตั้งได้" onClick={()=>begin('coverage')}/>
  <Choice icon="box" title="หาแพ็กที่เหมาะกับบ้าน" description="ตอบคำถาม 3 ข้อ แล้วดูแพ็กพร้อมเหตุผล" onClick={()=>begin('catalog')}/>
 </div></section>
 </>}
 {page==='coverage'&&<Coverage areaId={draft.areaId} onConfirm={confirmArea} onHelp={id=>{patch({areaId:id,slotId:id===draft.areaId?draft.slotId:'',result:''});navigate('callback')}}/>}
 {page==='catalog'&&<>{area&&<div className="locationStrip"><Icon name="pin"/><span>{area.name}</span><button className="textbtn" onClick={()=>editArea('catalog')}>เปลี่ยนพื้นที่</button></div>}<Catalog answers={draft.answers} onAnswer={answers=>patch({answers})} planId={draft.planId} retailIds={draft.retailIds} areaId={draft.areaId} onChange={selectPlan} onContinue={continuePlan}/></>}
 {page==='method'&&<section className="split"><div><p className="eyebrow">ขั้นตอนถัดไป</p><h1>เลือกวิธีสมัครที่สะดวก</h1><p className="lead">รายการที่เลือกจะติดไปกับทั้งสองวิธี</p><div className="stack">{plan&&<Choice accent icon="person" title="สมัครและเลือกคิวด้วยตัวเอง" description="ตรวจสิทธิ์พื้นที่ ยืนยันตัวตน แล้วเลือกเวลาที่สะดวก" onClick={()=>navigate('eligibility')}/>}<Choice icon="phone" title="ให้เจ้าหน้าที่ช่วยสมัคร" description="ฝากเบอร์และช่วงเวลาที่สะดวกให้ติดต่อกลับ" onClick={()=>navigate('callback')}/></div></div>{summary(true)}</section>}
 {page==='eligibility'&&<section className="split"><div><p className="eyebrow">สมัครด้วยตัวเอง · 1 จาก 3</p><h1>ตรวจสิทธิ์พื้นที่ติดตั้ง</h1><p className="lead">ตรวจว่าแพ็กที่เลือกใช้ได้ที่บ้านนี้ ก่อนยืนยันตัวตน</p><div className={'statusBox '+(areaOK?'ok':'')}><Icon name={areaOK?'check':'pin'}/><div><b>{areaOK?'พื้นที่นี้ติดตั้งแพ็กที่เลือกได้':area?'แพ็กนี้ยังไม่รองรับที่อยู่นี้':'ยังไม่ได้ระบุจุดติดตั้ง'}</b><p>{area?.name||'เลือกตำแหน่งบ้านหรือค้นหาชื่อคอนโดเพื่อเช็กสิทธิ์'}</p></div></div>{areaOK?<button className="primary" onClick={()=>navigate(draft.verified?'slots':'identity')}>{draft.verified?'ยืนยันตัวตนแล้ว · เลือกคิวติดตั้ง':'ไปยืนยันตัวตน'}</button>:<button className="primary" onClick={()=>editArea('eligibility')}>เช็กพื้นที่ติดตั้ง</button>}<button className="textbtn helpbtn" onClick={()=>navigate('callback')}>ให้เจ้าหน้าที่ช่วยสมัคร</button><p className="fine">ผลพื้นที่ในต้นแบบใช้ข้อมูลตัวอย่าง</p></div>{summary(true)}</section>}
 {page==='identity'&&<Identity verified={draft.verified} onVerify={()=>{patch({verified:true});navigate('slots')}}/>}
 {page==='slots'&&<><div className="editstrip"><span>พื้นที่ติดตั้ง · {area?.name}</span><button className="textbtn" onClick={()=>editArea('eligibility')}>แก้ไขพื้นที่</button><button className="textbtn" onClick={()=>editPlan('eligibility')}>แก้ไขแพ็ก</button></div><Appointments areaId={draft.areaId} slotId={draft.slotId} onSelect={id=>patch({slotId:id,result:''})} onConfirm={()=>{if(slot&&areaOK&&draft.verified){patch({result:'self'});navigate('complete')}}}/><button className="textbtn" onClick={()=>navigate('callback')}>ให้เจ้าหน้าที่ช่วยนัดคิว</button></>}
 {page==='callback'&&<section className="split callback"><Callback contact={contact} onChange={setContact} onConfirm={()=>{patch({result:'assisted'});navigate('complete')}}/>{summary(true)}</section>}
 {page==='complete'&&<section className="split"><div><div className="successicon"><Icon name="check"/></div><p className="eyebrow">สรุปการทดลอง</p><h1>{draft.result==='self'?'เลือกคิวติดตั้งแล้ว':'บันทึกคำขอติดต่อกลับแล้ว'}</h1>{draft.result==='self'?<div className="statusBox"><Icon name="clock"/><div><b>{slot?.label}</b><p>{area?.name}</p></div></div>:<p className="lead">{contact.window?'ช่วงเวลาที่เลือก · '+contact.window:'เลือกให้เจ้าหน้าที่ช่วยสมัคร'}</p>}<p className="fine">รายการจำลองสำหรับทดสอบ โดยไม่มีการจองคิวช่างหรือส่งข้อมูลให้ฝ่ายขายจริง</p><button className="primary" onClick={()=>{setDraft({...emptyDraft});setContact({name:'',phone:'',window:''});setNotice('');navigate('start')}}>กลับหน้าเริ่มต้น</button></div>{summary(false)}</section>}
 {page==='journey'&&<div className="spec"><div className="docLinks"><a href="./TrueOnline_React_Source.zip" download>ดาวน์โหลดซอร์ส React + TypeScript + Vite</a></div><div className="journeyMap" aria-label="แผนผังเส้นทางสมัคร">
  <div className="mapRow"><div><strong>เช็กพื้นที่ติดตั้ง</strong><small>เลือกบ้านหรือคอนโด แล้วดูแพ็กที่รองรับ</small></div><div><strong>หาแพ็กที่เหมาะกับบ้าน</strong><small>ตอบคำถาม 3 ข้อ แล้วเลือกจากแพ็กแนะนำ</small></div></div>
  <div className="mapArrow" aria-hidden="true">↓</div><div className="mapJoin"><strong>ตรวจรายการที่เลือกและเลือกวิธีสมัคร</strong></div>
  <div className="mapArrow" aria-hidden="true">↓</div>
  <div className="mapRow"><div><strong>สมัครและเลือกคิวด้วยตัวเอง</strong><small>ตรวจสิทธิ์พื้นที่ → สแกนบัตรตัวอย่าง → เลือกคิว → สรุป</small></div><div><strong>ให้เจ้าหน้าที่ช่วยสมัคร</strong><small>ฝากเบอร์และช่วงเวลาที่สะดวก → สรุปคำขอ</small></div></div>
 </div><div dangerouslySetInnerHTML={{__html:marked.parse(journey) as string}}/></div>}
 </main><footer className="frame foot"><span>TrueOnline Home Next</span><nav><a href="#journey" onClick={e=>{e.preventDefault();navigate('journey')}}>ผังหน้าจอและวิธีใช้งาน</a><a href="./TrueOnline_React_Source.zip" download>ดาวน์โหลดซอร์ส</a></nav></footer></>
}
