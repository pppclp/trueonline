import { addonAllowed, catalog, estimateSpeed, isPlanAvailable, packageOptions, plans, planWithVat, priceFor, pricing, selectedExtras } from './commercial.js';
import { hasSignal } from './discovery.js';

const name = plan => `${plan.d}/${plan.u} Mbps`;
const pending = 'รอตรวจสอบรายละเอียด';

export function compareDefaults(state, recommendation) {
  const ordered = new Set([recommendation.recommended, ...recommendation.alternatives,
    ...plans.filter(plan => isPlanAvailable(state, plan.id))]);
  return [...ordered].filter(Boolean).slice(0, 2).map(plan => plan.id);
}

export function packageImpact(state, id, term) {
  const next = {...state, pkg:id, contract:term};
  const retained = new Set(selectedExtras(next).map(item => item.id));
  return selectedExtras(state).filter(item => !retained.has(item.id)).map(item => ({
    name:item.name,
    reason:item.term && item.term !== term ? `สมัครได้กับสัญญา ${item.term} เดือน` : 'ใช้ร่วมกับแพ็กเกจใหม่ไม่ได้'
  }));
}

function valueFor(alternative, recommended, term, price) {
  const difference = Math.round((planWithVat(alternative, term) - planWithVat(recommended, term)) * 100) / 100;
  const summary = difference === 0 ? 'ราคาเท่ากัน'
    : `${difference > 0 ? 'เพิ่ม' : 'ประหยัด'} ${price(Math.abs(difference))} บาท/เดือน`;
  return { difference, summary };
}

function speedExplanation(state, alternative, recommended) {
  const answers = state.discovery || {};
  const downloads = alternative.d - recommended.d;
  const uploads = alternative.u - recommended.u;
  const statements = [];
  if (downloads > 0 && hasSignal(answers, 'usage', 'game')) statements.push('ดาวน์โหลดเกมหรืออัปเดตไฟล์เกมขนาดใหญ่ได้เร็วขึ้น หากเซิร์ฟเวอร์และอุปกรณ์รองรับ');
  if (uploads > 0 && hasSignal(answers, 'usage', 'files')) statements.push('มีแบนด์วิดท์อัปโหลดเพิ่มสำหรับส่งไฟล์หรือไลฟ์');
  else if (uploads > 0 && hasSignal(answers, 'usage', 'work')) statements.push('มีแบนด์วิดท์อัปโหลดเพิ่มเมื่อต้องส่งไฟล์ระหว่างทำงาน');
  if (downloads > 0 && Number(answers.people) >= 2) statements.push('มีแบนด์วิดท์ดาวน์โหลดเพิ่มเมื่อหลายคนใช้งานพร้อมกัน');
  if (statements.length) return statements.slice(0, 2).join(' · ');
  if (downloads < 0 || uploads < 0) return 'ความเร็วสูงสุดด้านที่ระบุลดลง ลองเทียบกับความเร็วที่ต้องใช้พร้อมกันในบ้าน';
  return 'ความเร็วที่เพิ่มขึ้นมีประโยชน์กับไฟล์ขนาดใหญ่ โดยขึ้นกับอุปกรณ์และปลายทางที่เชื่อมต่อ';
}

function productStatus(state, item, plan, term, price) {
  if (plan.includes?.includes(item.id)) return 'รวมในแพ็กเกจ';
  if (!addonAllowed({...state, pkg:plan.id, contract:term}, item)) {
    return item.term && term !== item.term ? `สมัครเพิ่มได้กับสัญญา ${item.term} เดือน` : 'ไม่สามารถสมัครร่วมได้';
  }
  return `สมัครเพิ่ม ${price(item.price)} บาท/เดือน ก่อน VAT${item.requires?.includes('box') ? ' · ต้องมีแพ็กพร้อมกล่อง TrueID TV' : ''}`;
}

export function comparisonView(state, recommendation, model, ui) {
  const { icon, esc, b, price, bindChange, updateCompare, requestSelection } = ui;
  const term = model.term || state.contract;
  const available = plans.filter(plan => isPlanAvailable(state, plan.id));
  const liveRecommendation = packageOptions({...state, contract:term});
  const first = liveRecommendation.recommended || recommendation.recommended || available[0];
  if (!first) return '';
  const choices = available.filter(plan => plan !== first);
  const suggestedId = compareDefaults(state, liveRecommendation).find(id => id !== first.id);
  const second = choices.find(plan => plan.id === model.alternative)
    || choices.find(plan => plan.id === suggestedId) || choices[0];
  if (!second) return '';
  const columns = [first, second];
  const usage = estimateSpeed(state.discovery);
  const value = valueFor(second, first, term, price);
  const active = available.find(plan => plan.id === state.pkg);
  const card = (plan, index) => {
    const selected = active === plan && state.contract === term;
    const different = index === 1;
    return `<article class="comparison-card ${different ? '' : 'comparison-recommended'}">
      <span class="comparison-label">${different ? 'ทางเลือก' : 'แนะนำสำหรับคุณ'}</span>
      <h4 class="comparison-speed">${plan.d}/${plan.u} <small>Mbps</small></h4>
      <div class="comparison-price">${price(planWithVat(plan,term))}<small>บาท/เดือน · รวม VAT</small></div>
      <div class="comparison-delta">${different ? esc(value.summary) : 'ราคาอ้างอิง'}</div>
      ${b(selected ? `${icon('check','icon-inline')} เลือกแล้ว` : 'เลือกแพ็กเกจ', () => requestSelection(plan.id,term), different ? 'secondary' : '')}
      </article>`;
  };
  const speedScale = Math.max(...columns.flatMap(plan => [plan.d, plan.u]));
  const stats = [['d','ดาวน์โหลด'],['u','อัปโหลด']].map(([key,label]) => {
    const difference = second[key] - first[key];
    const ratio = Math.round(Math.abs(difference) / first[key] * 100);
    return {key,label,detail: difference === 0 ? `${label}เท่ากัน`
      : `${label}${difference > 0 ? 'เร็วขึ้น' : 'ลดลง'}ประมาณ ${ratio}%`};
  });
  const included = plan => (plan.includes || []).map(id => catalog.find(item => item.id === id)?.name || id);
  const equipment = columns.map(plan => [plan.router, ...included(plan)].filter(Boolean));
  const equipmentEqual = JSON.stringify(equipment[0]) === JSON.stringify(equipment[1]);
  const addOns = catalog.filter(item => item.kind !== 'lead');

  return `<div class="comparison-tools">
    <label>ระยะสัญญา <select id="compare-term" ${bindChange(value => updateCompare({term:Number(value)}))}>
      ${[12,24].map(value => `<option value="${value}" ${value===term?'selected':''}>${value} เดือน</option>`).join('')}
    </select></label>
    <label for="compare-alternative">แพ็กเกจทางเลือก
      <select id="compare-alternative" ${bindChange(id => updateCompare({alternative:id}))}>
        ${choices.map(plan=>`<option value="${plan.id}" ${plan===second?'selected':''}>${name(plan)}</option>`).join('')}
      </select>
    </label>
    </div>
    <div class="comparison-cards">${columns.map(card).join('')}</div>
    ${model.pending ? `<section class="comparison-impact" id="compare-impact" tabindex="-1" aria-live="polite"><strong>หากเปลี่ยนแพ็กเกจ รายการต่อไปนี้จะถูกนำออก</strong>
      <ul>${packageImpact(state,model.pending.id,term).map(item => `<li>${esc(item.name)} · ${esc(item.reason)}</li>`).join('')}</ul>
      ${b('ยืนยันการเปลี่ยนแพ็กเกจ',()=>requestSelection(model.pending.id,term,true))}
      ${b('เก็บตัวเลือกเดิม',()=>updateCompare({pending:null}),'secondary')}</section>` : ''}
    <section class="comparison-value">
      <h4>${value.difference < 0 ? 'ประหยัดเท่าไหร่ และต่างกันอย่างไร?' : value.difference > 0 ? 'จ่ายเพิ่มแล้วได้อะไร?' : 'ราคาเท่ากัน แล้วต่างกันอย่างไร?'}</h4>
      <strong>${esc(value.summary)}</strong>
      <ul>${stats.map(stat=>`<li>${stat.detail}</li>`).join('')}</ul>
      <p>${esc(speedExplanation(state,second,first))}</p>
      ${second.d < usage.download || second.u < usage.upload ? '<p class="comparison-limit">แพ็กเกจทางเลือกต่ำกว่าความเร็วที่ประเมินจากคำตอบของคุณ</p>' : ''}
    </section>
    <section class="comparison-visual">
      <h4>ความเร็วสูงสุด</h4>
      ${stats.map(({key,label})=>`<div class="comparison-metric"><strong>${label}</strong>
        <div class="comparison-bars">${columns.map((plan,index)=>`<div class="comparison-bar">
          <div><span>${index === 0 ? 'แพ็กแนะนำ' : 'ทางเลือก'}</span><strong>${plan[key].toLocaleString('en-US')} <small>Mbps</small></strong></div>
          <div class="comparison-track"><span style="width:${100*plan[key]/speedScale}%"></span></div></div>`).join('')}</div></div>`).join('')}
    </section>
    <section class="comparison-included">
      <h4>อุปกรณ์และสิทธิประโยชน์</h4>
      ${!equipment.some(values=>values.length) ? '<p>แค็ตตาล็อกยังไม่ยืนยันความต่างของเราเตอร์หรือสิทธิที่รวมในแพ็กเกจ มีบริการเสริมให้เลือกโดยมีค่าใช้จ่ายตามเงื่อนไข</p>'
        : equipmentEqual ? `<p>อุปกรณ์และสิทธิที่ยืนยันแล้วเหมือนกัน · ${esc(equipment[0].join(' · '))}</p>`
        : `<ul>${columns.map((plan,index)=>`<li><strong>${name(plan)}</strong> · ${esc(equipment[index].join(' · ') || pending)}</li>`).join('')}</ul>`}
    </section>
    <details class="comparison-details" data-rec-disclosure="compare-details">
      <summary>ดูรายละเอียดทั้งหมด</summary>
      <section><h4>ราคาและเงื่อนไขสัญญา</h4>
        <dl>${columns.map(plan=>`<div><dt>${name(plan)}</dt><dd>${price(priceFor(plan,term))} บาท/เดือน ก่อน VAT</dd></div>`).join('')}</dl>
        <p>ค่าแรกเข้าที่แสดงในแค็ตตาล็อก ${price(pricing.initialFee)} บาท จากปกติ ${price(pricing.regularInitialFee)} บาท</p>
        <p>สัญญา ${term} เดือน · ค่าติดตั้ง โปรโมชัน รุ่นอุปกรณ์ และเงื่อนไขยกเลิกก่อนครบสัญญา ${pending}</p>
      </section>
      <section><h4>บริการเสริมและเงื่อนไขอุปกรณ์</h4>
        <dl>${addOns.map(item=>{
          const statuses = columns.map(plan=>productStatus(state,item,plan,term,price));
          return `<div><dt>${esc(item.name)}</dt><dd>${statuses[0] === statuses[1] ? esc(statuses[0]) : `แพ็กแนะนำ · ${esc(statuses[0])}<br>ทางเลือก · ${esc(statuses[1])}`}</dd></div>`;
        }).join('')}</dl>
      </section>
    </details>
    <div class="comparison-selection">
      <span>${active ? `เลือกแล้ว · <strong>${name(active)}</strong>` : 'ยังไม่ได้เลือกแพ็กเกจ'}</span>
      ${active ? `<small>${price(planWithVat(active,state.contract))} บาท/เดือน รวม VAT · ${state.contract} เดือน</small>` : '<small>ราคาแพ็กเกจหลัก รวม VAT</small>'}
    </div>`;
}
