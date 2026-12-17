import { thaiText } from './typography.js';
import { connectedHome } from './motion.js';
import { compareDefaults, comparisonView, packageImpact } from './package-comparison.js';
import { neighborhoodPicks } from './neighborhood.js';
import { addonAllowed, addonIssue, catalog, isPlanAvailable, orderTotals, packageOptions, planWithVat, selectedExtras, speedReason } from './commercial.js';
import { hasSignal, questions } from './discovery.js';

const byId = new Map(catalog.map(item => [item.id, item]));
const idsOf = items => items.map(item => item.id);
const entertainment = idsOf(catalog.filter(item => item.icon === 'tv'));
const protection = ['cam','pet','fire'];

function needGroups(state) {
  const a = state.discovery;
  const wants = id => hasSignal(a, 'living', id);
  const likes = id => hasSignal(a, 'entertainment', id);
  const inFamily = id => hasSignal(a, 'family', id);
  const uses = id => hasSignal(a, 'usage', id);
  const pet = inFamily('pet');
  const security = wants('security');
  const family = ['elder','child','student'].some(inFamily);
  const care = pet && (family || security) ? 'ดูแลบ้านและคนที่คุณรัก'
    : pet ? 'ดูแลสัตว์เลี้ยง แม้ไม่อยู่บ้าน' : security ? 'ดูแลบ้านได้จากทุกที่' : 'ดูแลคนที่คุณรัก';
  const films = likes('movies') || likes('tv');
  return [
    {id:'care', category:'ดูแลบ้านและคนที่คุณรัก', title:care, ids:protection,
      score:security ? 100 : pet ? 96 : family ? 65 : 0,
      why:[security && 'คุณอยากดูแลบ้านได้จากทุกที่', pet && 'บ้านคุณมีสัตว์เลี้ยง', family && 'บ้านคุณมีเด็กหรือผู้สูงอายุ'].filter(Boolean).join(' · '),
      text:'เลือกกล้องและความคุ้มครองให้เหมาะกับบ้าน'},
    {id:'mesh', category:'อินเทอร์เน็ตและการเชื่อมต่อ', title:'เน็ตแรง ทุกห้อง ทุกมุมบ้าน',
      ids:['mesh'], score:wants('wifi') ? 105 : 0, why:'คุณอยากให้สัญญาณเข้าถึงทุกห้อง'},
    {id:'hybrid', category:'อินเทอร์เน็ตและการเชื่อมต่อ', title:'ให้ทุกงานเดินหน้าต่อได้',
      ids:['hybrid'], score:wants('backup') ? 105 : uses('work') && wants('wifi') ? 81 : 0, why:wants('backup') ? 'คุณอยากมีเน็ตสำรองไว้ใช้งาน' : 'อีกทางเลือกสำหรับวันที่คุณต้องประชุมออนไลน์'},
    {id:'sim', category:'อินเทอร์เน็ตและการเชื่อมต่อ', title:'มีเน็ตเพิ่มสำหรับอุปกรณ์ของคุณ',
      ids:['sim'], score:wants('mobile') ? 99 : 0, why:'คุณอยากมีเน็ตเพิ่มสำหรับคนในบ้านหรืออุปกรณ์อื่น'},
    {id:'entertainment', category:'ความบันเทิง', title:'เปลี่ยนทุกคืนให้เป็นคืนพิเศษ', ids:entertainment,
      score:films || likes('sports') ? 94 : 0, why:likes('movies') ? 'คุณชอบดูหนังหรือซีรีส์' : likes('tv') ? 'คุณชอบดูรายการทีวี' : 'ตรวจสอบรายการกีฬากับเจ้าหน้าที่ก่อนเลือกแพ็ก',
      text:'เลือกแอปเดียว หลายแอป หรือแพ็กพร้อมกล่อง TrueID TV'},
    {id:'games', category:'เกม', title:'สนุกกับเกมได้มากกว่าเดิม', ids:['game','aigame'],
      score:likes('game') ? 90 : 0, why:'คุณสนใจเล่นเกม'},
    {id:'home', category:'บ้านอัจฉริยะ', title:'ให้บ้านช่วยจัดการเรื่องต่าง ๆ', ids:['hub'],
      score:wants('convenience') ? 93 : 0, why:'คุณอยากสั่งเปิด–ปิดไฟและแอร์ได้สะดวกขึ้น'},
    {id:'energy', category:'พลังงานและการประหยัดค่าไฟ', title:'เปลี่ยนแสงแดดเป็นความประหยัด', ids:['solar'],
      score:wants('energy') ? 95 : 0, why:'คุณสนใจลดค่าไฟ'}
  ];
}

const comparePrice = (item, term) => planWithVat(item, term);
const delta = (a, b, term) => Math.round((comparePrice(a, term) - comparePrice(b, term)) * 100) / 100;
const termLabel = item => item.term ? `สัญญา ${item.term} เดือน` : '';
const globalFlags = state => state.pricingNotice?.length ? state.pricingNotice : [];
const formatOrder = plan => `${plan.d}/${plan.u} Mbps`;

export function renderPackages(s, ui) {
  const { esc, b, icon, note, price, apply, choose, switchTerm, more, finish, totals, quantity, lead } = ui;
  const { recommended, alternatives, overBudget } = packageOptions(s);
  const choices = [recommended, ...alternatives].filter(Boolean);
  const selected = choices.find(item => item.id === s.pkg) || (s.pkg && ui.current());
  const canCompare = compareDefaults(s,{recommended,alternatives}).length >= 2;
  const nearby = neighborhoodPicks(s);
  const selectedProducts = selectedExtras(s);
  const showCheckout = Boolean(s.pkg && isPlanAvailable(s, s.pkg));
  const chosen = new Set(idsOf(selectedProducts));
  const groups = needGroups(s);
  const groupItems = group => group.ids.map(id => byId.get(id));
  const offered = group => groupItems(group).some(item => addonAllowed(s, item));
  const headings = [
    questions.people.choices[s.discovery.people]?.label && `ใช้งานพร้อมกัน ${questions.people.choices[s.discovery.people].label}`,
    hasSignal(s.discovery, 'usage', 'work') && 'ทำงานออนไลน์',
    hasSignal(s.discovery, 'entertainment', 'movies') && 'ดูหนังและซีรีส์',
    hasSignal(s.discovery, 'entertainment', 'sports') && 'เชียร์กีฬา',
    hasSignal(s.discovery, 'entertainment', 'game') && 'เล่นเกม',
    hasSignal(s.discovery, 'family', 'pet') && 'มีสัตว์เลี้ยง',
    hasSignal(s.discovery, 'living', 'wifi') && 'อยากให้ WiFi ทั่วบ้าน',
    hasSignal(s.discovery, 'living', 'energy') && 'อยากลดค่าไฟ',
  ].filter(Boolean).slice(0, 4);
  const amount = plan => `<strong class="price">${price(comparePrice(plan, s.contract))}</strong> <span class="rec-unit">บาท/เดือน</span>`;
  const sheet = (name, label, contents) => `<dialog class="rec-dialog ${name === 'compare' ? 'rec-comparison' : ''}" id="rec-${name}" aria-label="${esc(label)}">
    <div class="rec-dialog-header"><h3>${esc(label)}</h3>${b('ปิด', () => more(), 'ghost rec-close')}</div>${contents}</dialog>`;
  const planDetails = plan => `<p>เน็ตบ้าน ${formatOrder(plan)} · สัญญา ${s.contract} เดือน</p>
    <p>${price(plan[`p${s.contract}`])} บาท/เดือน ก่อน VAT · ${price(comparePrice(plan, s.contract))} บาท/เดือน รวม VAT</p>
    <p>ค่าแรกเข้าอ้างอิง ${orderTotals(s).initial.toLocaleString('th-TH')} บาท จ่ายครั้งเดียว โปรดตรวจสอบ VAT และอุปกรณ์กับเจ้าหน้าที่ก่อนสมัครจริง</p>`;

  const productDetails = (item, scope) => `<details data-rec-disclosure="${scope}-${item.id}">
    <summary>รายละเอียดและเงื่อนไข</summary>
    <p>${esc(item.details)} ${esc(termLabel(item))}</p>
    ${item.referenceGross ? `<p>My Plan แสดง ${price(item.referenceGross)} บาทรวม VAT ส่วนยอดทดลองใช้ VAT 7% จากราคาก่อนภาษี โปรดยืนยันราคาก่อนสมัครจริง</p>` : ''}
    </details>`;
  const solar = byId.get('solar');
  const solarAction = () => s.solarInterest ? b('ยกเลิกความสนใจ', lead, 'secondary')
    : b('สนใจ Solar Cell', () => more('solar'), 'secondary');
  const termCopy = item => item.term ? `สัญญา ${item.term} เดือน` : 'สมัครพร้อมแพ็กเน็ตบ้าน';
  const priceCopy = item => `<span class="rec-unit">${price(item.price)} บาท/เดือน</span> <small>ก่อน VAT</small>`;
  const productToggle = (item, scope) => {
    const active = chosen.has(item.id);
    const issue = addonIssue(s,item);
    return `<button type="button" id="${scope}-toggle-${item.id}" class="btn ${active ? 'secondary' : ''}"
      aria-label="${active ? 'นำ ' + esc(item.name) + ' ออก' : 'เพิ่ม ' + esc(item.name)}"
      ${ui.bindClick(() => apply(item.id))} ${issue && !active ? 'disabled' : ''}>${active ? 'นำออก' : '+ เพิ่ม'}</button>`;
  };
  const quantityControl = item => item.id === 'mesh' && chosen.has(item.id) ? `<label class="rec-quantity">
    จำนวนจุด <select aria-label="จำนวนจุด Mesh WiFi" id="rec-mesh-quantity" ${ui.bindQuantity(quantity)}>
    ${[1,2,3,4].map(n=>`<option value="${n}" ${selectedProducts.find(p=>p.id==='mesh')?.quantity===n?'selected':''}>${n}</option>`).join('')}</select></label>` : '';

  const option = (item, scope) => {
    const issue = addonIssue(s,item);
    return `<div class="rec-inline-option ${chosen.has(item.id) ? 'is-picked' : ''}">
      <div><strong>${chosen.has(item.id) ? icon('check','icon-inline')+' ' : ''}${esc(item.name)}</strong>
      <div>${priceCopy(item)}</div><p>${esc(item.desc)}</p>
      ${issue ? `<small class="rec-issue">${esc(issue)}</small>` : ''}</div>
      ${productToggle(item,scope)}${productDetails(item,scope)}</div>`;
  };

  const cameraOptions = (items, scope) => {
    const selectedCamera = selectedProducts.find(item=>item.group==='cam');
    const radio = (id,label,checked,change,disabled=false) => `<label class="rec-radio">
      <input id="${scope}-camera-${id}" type="radio" name="${scope}-camera" ${checked?'checked':''} ${disabled?'disabled':''}
      ${ui.bindChange(change)}><span>${label}</span></label>`;
    return `<fieldset class="rec-camera-choices">
      <legend>เลือกได้ 1 บริการ · สัญญา 24 เดือน</legend>
      ${items.map(item=>`<div class="rec-camera-option ${selectedCamera?.id===item.id?'is-picked':''}">
        ${radio(item.id,`<strong>${esc(item.name)}</strong>${priceCopy(item)}`,
          selectedCamera?.id===item.id,()=>{if(selectedCamera?.id!==item.id) apply(item.id);},Boolean(addonIssue(s,item)))}
        <p>${esc(item.desc)}</p>${productDetails(item,scope)}</div>`).join('')}
      ${radio('none','ไม่เพิ่มบริการ',!selectedCamera,()=>{if(selectedCamera) apply(selectedCamera.id);})}
    </fieldset>`;
  };

  const featuredItems = (group,items) => {
    if (group.id !== 'entertainment') return items.slice(0,3);
    const tv = hasSignal(s.discovery,'entertainment','tv');
    return [byId.get('trueidplus'),byId.get('viuiq'),byId.get(tv?'entbox':'asian')]
      .filter(item=>items.includes(item));
  };
  const needCard = (group, isPersonal, area) => {
    const items = groupItems(group).filter(item=>addonAllowed(s,item) || chosen.has(item.id));
    const selectedItems = items.filter(item=>chosen.has(item.id));
    const item = selectedItems[0] || items[0];
    const scope = area + '-' + group.id;
    const isSolar = item.kind === 'lead';
    const single = items.length === 1 && group.id !== 'care';
    const highlighted = featuredItems(group,items);
    const initial = area === 'browse' ? items : highlighted.length ? highlighted : items.slice(0,3);
    const remaining = items.filter(product=>!initial.includes(product));
    const selected = selectedItems.length > 0 || isSolar && s.solarInterest;
    const variant = isSolar ? 'rec-lead' : single ? 'rec-compact' : 'rec-feature';
    return `<article class="rec-need ${variant}${selected ? ' rec-selected' : ''}" data-need="${group.id}">
      <div class="rec-need-copy">
        <div class="rec-need-intro">
          <div class="rec-art">${item.image ? `<img src="${esc(item.image)}" alt="" loading="lazy">` : ''}</div>
          <div class="rec-need-heading">
            ${isPersonal && group.why ? `<small class="rec-why">${esc(group.why)}</small>` : ''}
            <h4>${esc(group.title)}</h4>
            ${single ? `<strong class="rec-product-name">${esc(item.name)}</strong>` : ''}
            <p>${esc(group.text || item.desc)}</p>
            ${group.id==='entertainment' && hasSignal(s.discovery,'entertainment','sports')
              ? '<small>รายการกีฬาและสิทธิ์รับชมต้องตรวจสอบกับเจ้าหน้าที่</small>' : ''}
          </div>
        </div>
        <div class="rec-need-actions">
          ${isSolar ? `${s.solarInterest ? `<p>${icon('check')} แจ้งความสนใจแล้ว</p>` : ''}${solarAction()}`
            : single ? `<p class="rec-from">${priceCopy(item)}</p>
              <small>${esc(termCopy(item))}${item.id==='mesh'?' · คิดราคาต่อจุด':''}</small>
              ${selected ? `<div class="rec-picked">${icon('check','icon-inline')} เพิ่มแล้ว ${quantityControl(item)}</div>` : ''}
              ${productToggle(item,scope)}${productDetails(item,scope)}`
            : group.id==='care' ? cameraOptions(items,scope)
            : `<div class="rec-feature-options">${initial.map(item=>option(item,scope)).join('')}</div>
              ${remaining.length ? `<details class="rec-extra-products" data-rec-disclosure="${scope}-more">
                <summary>ดูตัวเลือกเพิ่ม (${remaining.length})${remaining.some(product=>chosen.has(product.id)) ? ' · มีบริการที่เลือกแล้ว' : ''}</summary>
                ${remaining.map(item=>option(item,scope)).join('')}</details>` : ''}`}
        </div>
      </div></article>`;
  };
  const eligibleGroups = groups.filter(offered);
  const personalized = eligibleGroups.filter(group=>group.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
  const general = ['mesh','hybrid','sim'].map(id=>eligibleGroups.find(group=>group.id===id))
    .filter(group=>group && groupItems(group).some(item=>!addonIssue(s,item)));
  const featured = personalized.length ? personalized : general.length ? general :
    eligibleGroups.filter(group=>groupItems(group).some(item=>item.kind!=='lead' && !addonIssue(s,item))).slice(0,3);
  const solarGroup = eligibleGroups.find(group=>group.id==='energy' && (group.score>0 || s.solarInterest));
  const toShow = [...new Set([...featured,...(solarGroup ? [solarGroup] : [])])];
  const remainingGroups = eligibleGroups.filter(group=>!toShow.includes(group));
  const needGrid = (entries, area) => `<div class="rec-needs" data-count="${entries.length}">
    ${entries.map(group=>needCard(group,area==='showcase' && personalized.includes(group),area)).join('')}
  </div>`;
  return `<div class="rec-page">
    <section class="rec-reveal"><div><div class="intro"><h2>${thaiText('เจอเน็ตบ้านที่ใช่ สำหรับคุณแล้ว!', esc)}</h2>
      <p>คัดมาให้เหมาะกับไลฟ์สไตล์ของบ้านคุณ</p></div>
      ${headings.length ? `<ul class="rec-profile">${headings.map(text => `<li>${esc(text)}</li>`).join('')}</ul>` : ''}</div>
      ${connectedHome()}</section>
    ${recommended ? `<div class="rec-plan-grid"><section class="rec-package"><div class="rec-package-top">
      <span>${icon('wifi')} แพ็กเกจที่เหมาะกับคุณที่สุด</span>
      <div class="chips" aria-label="ระยะสัญญา">${[12, 24].map(term => ui.termButton(term, () => switchTerm(term))).join('')}</div>
      </div><div class="rec-package-body"><div><h3>TrueOnline Home Next</h3>
      <div class="rec-speed">${recommended.d}/${recommended.u} <small>Mbps</small></div>
      <small>ดาวน์โหลด / อัปโหลด</small><div class="rec-amount">${amount(recommended)}</div>
      <small>รวม VAT · สัญญา ${s.contract} เดือน</small>
      ${overBudget ? '<p class="rec-issue">ราคาสูงกว่างบที่คุณเลือก</p>' : ''}
      <div class="actions">${b(selected?.id === recommended.id ? 'เลือกแพ็กเกจนี้แล้ว' : 'เลือกแพ็กเกจนี้', () => choose(recommended.id), '')}
        ${b('ดูรายละเอียดแพ็กเกจ', () => more('details'), 'ghost')}</div></div>
      <div class="rec-reason"><h4>ทำไมแพ็กเกจนี้ถึงเหมาะกับคุณ?</h4><ul><li>${esc(speedReason(s.discovery))}</li>
      <li>${esc(hasSignal(s.discovery, 'usage', 'files') ? `อัปโหลด ${recommended.u} Mbps รองรับการส่งไฟล์และไลฟ์สดตามที่คำนวณ` :
        `รองรับความเร็วที่ประเมินได้ในราคาต่ำสุดของสัญญา ${s.contract} เดือน`)}</li></ul>
      ${s.coverage === 'available' ? '' : '<small>ยืนยันตัวเลือกอีกครั้งเมื่อเช็กพื้นที่ติดตั้ง</small>'}</div></div></section>
      <div class="rec-plan-side">${alternatives.length || canCompare ? `<section class="rec-alternatives" aria-labelledby="rec-alternatives-title">
      <div class="rec-alternatives-heading"><h3 id="rec-alternatives-title">แพ็กเกจทางเลือก</h3>
      ${canCompare ? `<button type="button" id="rec-compare-trigger" class="btn ghost rec-compare-trigger" aria-label="เปรียบเทียบแพ็กเกจ"
        ${ui.bindClick(()=>more('compare'))}>${icon('compare','icon-inline')} เปรียบเทียบ ${icon('chevron','icon-inline')}</button>` : ''}</div>
      ${alternatives.length ? `<div class="rec-options-grid">${alternatives.map(plan=>{
        const difference = delta(plan,recommended,s.contract);
        const picked = selected?.id===plan.id;
        return `<button type="button" id="rec-alternative-${plan.id}" class="rec-alternative-choice ${picked?'is-picked':''}" aria-pressed="${picked}"
          ${ui.bindClick(()=>choose(plan.id))}>
          <span class="rec-alt-indicator">${picked ? icon('check','icon-inline') : ''}</span>
          <span class="rec-alt-main"><strong>${formatOrder(plan)}</strong><span>${amount(plan)}</span>
          <small>${difference===0 ? 'ราคาเท่ากับแพ็กแนะนำ' : `<span class="rec-unit">${difference>0?'+':'−'}${price(Math.abs(difference))} บาท/เดือน</span> เทียบกับแพ็กแนะนำ`}</small></span>
          ${picked?'<small class="rec-alt-selected">เลือกแล้ว</small>':''}
          </button>`;
      }).join('')}</div>` : ''}</section>` : ''}
      ${nearby ? `<div class="rec-nearby">${b('อยากรู้ว่าเพื่อนบ้านนิยมใช้แพ็กเกจไหน?', () => more('nearby'), 'ghost')}</div>` : ''}
      ${selected && !choices.some(plan => plan.id === selected.id) ? `<p class="note">แพ็กเกจที่คุณเลือกไว้: ${formatOrder(selected)} · ${amount(selected)}</p>` : ''}</div></div>`
      : `<div class="note">ยังไม่พบแพ็กเกจที่เหมาะกับการใช้งานและพื้นที่ที่ระบุ ${b('ให้เจ้าหน้าที่แนะนำ', note, 'secondary')}</div>`}
    ${recommended ? `<section class="rec-lifestyle" id="package-extras">
      <div class="rec-showcase-heading"><h2>${thaiText('ให้บ้านคุณ เป็นได้มากกว่าเดิม', esc)}</h2>
        <p>${personalized.length ? 'บริการที่เราเลือกมาให้ จากไลฟ์สไตล์ของคุณ' : 'บริการเสริมที่เลือกเพิ่มกับแพ็กเกจนี้ได้'}</p>
        <small>เลือกเพิ่มได้ตามความต้องการ</small></div>
      ${toShow.length ? needGrid(toShow,'showcase') :
        '<p>ยังไม่มีบริการเสริมที่สมัครร่วมกับแพ็กเกจนี้ได้</p>'}
      ${remainingGroups.length ? `<details class="rec-browse" data-rec-disclosure="browse"><summary>ดูบริการเสริมอื่น ๆ</summary>
        ${needGrid(remainingGroups,'browse')}</details>` : ''}
      </section>
      ${globalFlags(s).length ? `<p class="note" role="status">นำ ${esc(globalFlags(s).join(', '))} ออกแล้ว เพราะใช้ร่วมกับตัวเลือกปัจจุบันไม่ได้</p>` : ''}
      ` : ''}
    ${showCheckout ? `<aside class="rec-summary" aria-label="สรุปราคาแพ็กเกจ">
      <div class="rec-checkout-inner">
        <div class="rec-continue">
          <small>ยอดรวม/เดือน</small>
          <strong aria-live="polite" aria-atomic="true">${price(orderTotals(s).total)} บาท</strong>
          <small>รวม VAT (ประมาณ)</small>
        </div>
        ${selectedProducts.length ? `<small class="rec-checkout-count">บริการเสริม ${selectedProducts.length} รายการ</small>` : ''}
        <button type="button" id="rec-price-trigger" class="btn ghost rec-checkout-details" aria-label="รายละเอียดราคา"
          aria-haspopup="dialog" aria-controls="rec-price" ${ui.bindClick(opener => more('price', opener))}>
          <span>รายละเอียดราคา</span>${icon('chevron','icon-inline')}
        </button>
        ${b('ดำเนินการต่อ', () => finish(s.pkg), 'rec-checkout-next')}
      </div></aside>${sheet('price','รายละเอียดราคา',totals(true))}` : ''}
    ${recommended ? sheet('details', 'รายละเอียดแพ็กเกจ', planDetails(recommended)) : ''}
    ${canCompare ? sheet('compare', 'เปรียบเทียบแพ็กเกจ', comparisonView(s,{recommended,alternatives},ui.comparison,ui)) : ''}
    ${nearby ? sheet('nearby','แพ็กเกจยอดนิยมใกล้บ้าน',`<p>ข้อมูลจำลอง · ${esc(nearby.scope)} · ${nearby.total} ครัวเรือน</p>
      <ul class="rec-nearby-picks">${nearby.picks.map(({name,percent}) => `<li><label>${esc(name)} <strong>${percent}%</strong></label><meter min="0" max="100" value="${percent}" aria-label="${esc(name)}"></meter></li>`).join('')}</ul>`) : ''}
    ${ui.packageChange ? sheet('impact','ตรวจสอบก่อนเปลี่ยนแพ็กเกจ',`<p>หากเปลี่ยนแพ็กเกจ รายการต่อไปนี้จะถูกนำออก</p>
      <ul>${packageImpact(s,ui.packageChange.id,ui.packageChange.term).map(item=>`<li>${esc(item.name)} · ${esc(item.reason)}</li>`).join('')}</ul>
      ${b('ยืนยันการเปลี่ยนแพ็กเกจ',()=>ui.requestSelection(ui.packageChange.id,ui.packageChange.term,true))}
      ${b('เก็บตัวเลือกเดิม',()=>more(),'secondary')}`) : ''}
    ${sheet('solar','สนใจติดตั้ง Solar Cell',`<p>${solar.details} ข้อมูลการแจ้งความสนใจนี้เป็นการทดลองและจะบันทึกกับคำสั่งซื้อตัวอย่าง</p>
      ${b('ยืนยันให้เจ้าหน้าที่แนะนำ (จำลอง)', () => { lead(); more(); }, '')}`)}
  </div>`;
}
