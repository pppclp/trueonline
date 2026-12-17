import { thaiText } from './typography.js';
import { questions, followUps, answered, speedKeys, discoveryPage, hasSignal, speedFollowUps } from './discovery.js';
import { estimateSpeed, speedReason } from './commercial.js';

export function discoveryScreen(key, answers, { intro, actions, panel, button, icon, esc, bind, select, next, skip, done }) {
  const phraseDetails = detail => esc(detail).replace(/ได้ทุกที่|ได้ง่าย ๆ|ทุกห้อง|คนในครอบครัว/g, '<span class="discovery-phrase">$&</span>');
  function choices(name, question, compact = false) {
    return `<div class="${compact ? 'chips' : 'grid discovery-grid'}" role="group" aria-label="${esc(question.title)}">
      ${question.choices.map(option => {
        const picked = question.multiple ? hasSignal(answers, name, option.id) : answers[name] === option.id;
        const content = compact ? esc(option.label) : `${option.icon ? icon(option.icon) : ''}<span class="discovery-copy"><strong>${esc(option.label)}</strong>${option.detail ? `<span class="discovery-detail">${phraseDetails(option.detail)}</span>` : ''}</span>${picked ? `<span class="check">${icon('check', 'icon-inline')}</span>` : ''}`;
        return `<button type="button" class="${compact ? 'chip' : 'opt discovery-option'}${picked ? ' on' : ''}" aria-pressed="${picked}" ${bind(() => select(name, option.id))}>${content}</button>`;
      }).join('')}
    </div>`;
  }

  if (key === 'speed') {
    const total = speedKeys.filter(name => answered(answers[name])).length;
    const questionsHtml = speedKeys.map((name, index) => {
      if (index && !answered(answers[speedKeys[index - 1]])) return '';
      const q = questions[name];
      return `<div class="group"><h3>${q.icon ? icon(q.icon) : ''} ${thaiText(q.title, esc)}</h3>${q.detail ? `<p class="small">${q.detail}</p>` : ''}<div class="spacer"></div>${choices(name, q, !q.multiple)}</div>`;
    }).join('');
    const relevant = speedFollowUps(answers, estimateSpeed);
    const streaming = relevant.map((name, index) => {
      const q = followUps[name];
      const current = q.choices.find(option => option.id === answers[name]);
      if (index < relevant.length - 1 && current) return `<details class="sub discovery-follow">
        <summary>${thaiText(q.title, esc)} <span class="thai-phrase">· ${esc(current.label)}</span></summary><div class="spacer"></div>${choices(name, q, true)}</details>`;
      return `<div class="sub discovery-follow"><h3>${thaiText(q.title, esc)}</h3><div class="spacer"></div>${choices(name, q, true)}</div>`;
    }).join('');
    return panel(`<div class="discovery" data-question="speed">${intro('', 'บ้านคุณต้องใช้เน็ตเร็วแค่ไหน?', 'ค้นหาความเร็วที่เหมาะกับการใช้งานของคุณ')}<p class="label">ตอบแล้ว ${total}/3 ข้อ</p>${questionsHtml}${streaming}${actions(button('ดูความเร็วที่เหมาะกับฉัน', done, '', total < 3))}</div>`);
  }

  if (key === 'speed-result') {
    const { plan } = estimateSpeed(answers);
    return panel(`<div class="discovery" data-question="speed-result">
      ${intro('', 'นี่คือความเร็วที่เหมาะกับบ้านของคุณ')}
      <div class="center"><div class="stat">${plan.d} <span class="discovery-speed-unit">Mbps</span></div>
      <strong>ดาวน์โหลด ${plan.d} / อัปโหลด ${plan.u} Mbps</strong><p class="muted">${esc(speedReason(answers))}</p></div>
      ${actions(button('ปรับให้เหมาะกับไลฟ์สไตล์ของฉัน', next), button('ข้ามไปเลือกงบประมาณ', skip, 'secondary'))}</div>`);
  }

  const question = questions[key];
  const inheritedGame = key === 'entertainment' && !answers.entertainmentEdited && hasSignal(answers, 'entertainment', 'game');
  const contextual = inheritedGame ? '<p class="small discovery-context">เลือก “เล่นเกม” ให้จากคำตอบก่อนหน้า เปลี่ยนได้ตามต้องการ</p>' : '';
  const budget = key === 'budget';
  return panel(`<div class="discovery" data-question="${key}">
    ${intro('', question.title, question.detail)}
    ${contextual}${budget ? '<p class="small discovery-context">งบต่อเดือนรวม VAT</p>' : ''}
    ${choices(key, question, false)}
    ${actions(button(budget ? 'ค้นหาแพ็กเกจที่เหมาะกับฉัน' : 'ถัดไป', next, '', !answered(answers[key])), ...(!budget ? [button('ข้ามคำถามนี้', skip, 'ghost')] : []))}
    </div>`);
}

export const discoveryKeysByPage = Object.fromEntries(Object.entries(discoveryPage).map(([key, page]) => [page, key]));
