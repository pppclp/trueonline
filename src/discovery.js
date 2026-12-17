const choice = (id, label, icon, detail) => ({ id, label, icon, detail });

export const questions = {
  people: {
    title: 'ปกติที่บ้านใช้เน็ตพร้อมกันกี่คน?',
    icon: 'users',
    choices: ['1 คน', '2 คน', '3–4 คน', '5–6 คน', '7 คนขึ้นไป'].map((label, i) => choice(String(i), label))
  },
  devices: {
    title: 'ที่บ้านมีอุปกรณ์เชื่อมต่อ WiFi ประมาณกี่เครื่อง?',
    detail: 'เช่น มือถือ คอมพิวเตอร์ ทีวี และกล้องวงจรปิด',
    icon: 'wifi',
    choices: ['1–5 เครื่อง', '6–10 เครื่อง', '11–20 เครื่อง', '21 เครื่องขึ้นไป', 'ไม่แน่ใจ'].map((label, i) => choice(String(i), label))
  },
  usage: {
    title: 'ปกติที่บ้านใช้เน็ตทำอะไรบ้าง?',
    detail: 'เลือกได้มากกว่า 1 ข้อ',
    multiple: true,
    choices: [
      choice('social', 'โซเชียล / ใช้งานทั่วไป', 'phone'),
      choice('stream', 'ดูหนัง / ซีรีส์ / YouTube', 'tv'),
      choice('game', 'เล่นเกมออนไลน์', 'game'),
      choice('work', 'ทำงาน / ประชุมออนไลน์', 'work'),
      choice('study', 'เรียนออนไลน์', 'paper'),
      choice('files', 'ไลฟ์สด / รับส่งไฟล์ขนาดใหญ่', 'wifi')
    ]
  },
  home: {
    title: 'บ้านของคุณเป็นแบบไหน?',
    choices: [
      choice('condo', 'คอนโด / อพาร์ตเมนต์', 'building'),
      choice('single', 'บ้านชั้นเดียว', 'home'),
      choice('town', 'ทาวน์โฮม / ทาวน์เฮาส์', 'home'),
      choice('multi', 'บ้านเดี่ยวหลายชั้น', 'home')
    ]
  },
  family: {
    title: 'บ้านนี้มีใครบ้าง?',
    detail: 'ให้เรารู้จักสมาชิกในบ้านคุณอีกนิด',
    multiple: true,
    choices: [
      choice('child', 'เด็กเล็ก', 'heart'), choice('student', 'เด็กวัยเรียน', 'users'),
      choice('elder', 'ผู้สูงอายุ', 'heart'), choice('pet', 'สัตว์เลี้ยง', 'paw')
    ]
  },
  entertainment: {
    title: 'ความสุขในวันพักผ่อนของคุณคืออะไร?',
    detail: 'เติมความสนุกให้ตรงกับสิ่งที่คุณชอบ',
    multiple: true,
    choices: [
      choice('movies', 'ดูหนัง / ซีรีส์', 'tv'), choice('sports', 'เชียร์กีฬา / ฟุตบอล', 'ball'),
      choice('game', 'เล่นเกม', 'game'), choice('tv', 'ดูรายการทีวี', 'tv')
    ]
  },
  living: {
    title: 'อยากให้ทุกวันของคุณดีขึ้นในเรื่องไหน?',
    detail: 'เติมความสะดวกสบายให้ชีวิตในแบบที่คุณต้องการ',
    multiple: true,
    choices: [
      choice('security', 'อุ่นใจแม้ไม่อยู่บ้าน', 'shield', 'ดูแลความปลอดภัยของบ้านได้ทุกที่'),
      choice('energy', 'ประหยัดค่าไฟ', 'sun', 'ลดค่าไฟในแต่ละเดือน'),
      choice('convenience', 'ใช้ชีวิตสะดวกขึ้น', 'home', 'สั่งเปิด–ปิดไฟและแอร์ได้ง่าย ๆ'),
      choice('wifi', 'เน็ตทั่วถึงทุกมุมบ้าน', 'wifi', 'ใช้งานได้ทุกห้อง'),
      choice('backup', 'ทำงานได้ไม่สะดุด', 'work', 'ไม่ต้องกังวลเมื่อเน็ตหลุด'),
      choice('mobile', 'อยากมีเน็ตเพิ่ม', 'phone', 'สำหรับมือถือ แท็บเล็ต หรือคนในครอบครัว')
    ]
  },
  budget: {
    title: 'อยากให้ค่าเน็ตบ้านอยู่ที่ประมาณเท่าไหร่ต่อเดือน?',
    detail: 'เราจะช่วยหาแพ็กเกจที่เหมาะกับงบของคุณ',
    choices: [
      choice('under500', 'ต่ำกว่า 500 บาท'), choice('500to699', '500–699 บาท'),
      choice('700to999', '700–999 บาท'), choice('1000plus', '1,000 บาทขึ้นไป'),
      choice('flex', 'ยืดหยุ่นได้ ถ้าคุ้มค่ากว่า')
    ]
  }
};

export const followUps = {
  screens: { title: 'ปกติดูวิดีโอพร้อมกันกี่หน้าจอ?', choices: [
    choice('one', '1 จอ'), choice('two', '2 จอ'), choice('three', '3 จอขึ้นไป'), choice('unknown', 'ไม่แน่ใจ')
  ] },
  resolution: { title: 'ปกติรับชมแบบ 4K หรือไม่?', choices: [
    choice('yes', 'ใช่'), choice('no', 'ไม่ใช่'), choice('unknown', 'ไม่แน่ใจ')
  ] }
};

export const speedKeys = ['people', 'devices', 'usage'];
export const lifestyleKeys = ['home', 'family', 'entertainment', 'living'];
export const discoveryPage = {
  home: 4, family: 6, entertainment: 5, living: 7, budget: 9
};

export function speedFollowUps(answers, estimateSpeed) {
  if (!speedComplete(answers) || !hasSignal(answers, 'usage', 'stream')) return [];
  const differsWithScreens = ['yes', 'no'].some(resolution =>
    estimateSpeed(answers, { screens: 'one', resolution }).plan.id !== estimateSpeed(answers, { screens: 'three', resolution }).plan.id);
  const keys = differsWithScreens ? ['screens'] : [];
  if ((!differsWithScreens || answers.screens) &&
      estimateSpeed(answers, { resolution: 'yes' }).plan.id !== estimateSpeed(answers, { resolution: 'no' }).plan.id) {
    keys.push('resolution');
  }
  return keys;
}


export const hasSignal = (answers, group, id) => answers[group]?.includes(id) === true;
export const answered = answer => Array.isArray(answer) ? answer.length > 0 : typeof answer === 'string' && answer.length > 0;
export const speedComplete = answers => speedKeys.every(key => answered(answers[key]));

export function changeAnswer(answers, key, value) {
  const question = questions[key] || followUps[key];
  if (!question?.choices.some(choice => choice.id === value)) return;
  if (!question.multiple) answers[key] = value;
  else {
    const selected = answers[key] || [];
    answers[key] = selected.includes(value) ? selected.filter(id => id !== value)
      : value === question.exclusive ? [value] : [...selected.filter(id => id !== question.exclusive), value];
  }
  if (key === 'usage') {
    if (!hasSignal(answers, 'usage', 'stream')) {
      delete answers.screens;
      delete answers.resolution;
    }
    if (!answers.entertainmentEdited) {
      if (hasSignal(answers, 'usage', 'game')) answers.entertainment = ['game'];
      else delete answers.entertainment;
    }
  }
  if (key === 'entertainment') answers.entertainmentEdited = true;
}

export function skipAnswer(answers, key) {
  delete answers[key];
  if (key === 'entertainment') answers.entertainmentEdited = true;
}

export function skipLifestyle(answers) {
  for (const key of lifestyleKeys) skipAnswer(answers, key);
}

export function restoreDiscovery(draft) {
  if (draft.discovery && typeof draft.discovery === 'object' && !Array.isArray(draft.discovery)) {
    return Object.fromEntries(Object.entries(draft.discovery).filter(([key]) =>
      key === 'entertainmentEdited' || Object.hasOwn(questions, key) || Object.hasOwn(followUps, key)
    ));
  }
  const answers = {};
  const { people, devices, tv, iot, game } = draft.speed || {};
  if (questions.people.choices[people]) answers.people = String(people);
  if (Number.isInteger(devices) && Number.isInteger(iot)) {
    const total = [2,4,7,10,14][devices] + [10,20,30,50,60][iot];
    answers.devices = total <= 20 ? '2' : '3';
  }
  const usage = new Set((draft.activities || []).map(value => ({
    'ดูหนังและซีรีส์': 'stream', 'เล่นเกมออนไลน์': 'game', 'ทำงานที่บ้าน (WFH)': 'work',
    'เรียนออนไลน์': 'study', 'ใช้โซเชียลและอินเทอร์เน็ตทั่วไป': 'social'
  })[value]).filter(Boolean));
  if (tv > 0) {
    usage.add('stream');
    answers.screens = tv === 1 ? 'one' : tv === 2 ? 'two' : 'three';
    if (draft.uhd) answers.resolution = { มี: 'yes', ไม่มี: 'no', 'ไม่แน่ใจ': 'unknown' }[draft.uhd];
  }
  if (game > 0) usage.add('game');
  if (usage.size) answers.usage = [...usage];
  if (usage.has('game')) answers.entertainment = ['game'];
  const home = { คอนโด: 'condo', ทาวน์โฮม: 'town', บ้านชั้นเดียว: 'single', บ้านหลายชั้น: 'multi' }[draft.home];
  if (home) answers.home = home;
  answers.family = (draft.family || []).map(value => ({
    เด็กเล็ก: 'child', เด็กวัยเรียน: 'student', 'คุณพ่อคุณแม่หรือผู้สูงอายุ': 'elder', สัตว์เลี้ยง: 'pet'
  })[value]).filter(Boolean);
  answers.living = [];
  if (draft.signal === 'บางห้องสัญญาณอ่อน' || draft.signal === 'อยากให้ครอบคลุมหลายชั้น') answers.living.push('wifi');
  if (draft.reliability === 'ต้องการเน็ตสำรอง') answers.living.push('backup');
  if (draft.needs?.includes('ดูแลความปลอดภัยของบ้าน')) answers.living.push('security');
  if (draft.needs?.includes('ควบคุมเครื่องใช้ไฟฟ้า') || draft.needs?.includes('เพิ่มความสะดวกด้วยบ้านอัจฉริยะ')) answers.living.push('convenience');
  if (draft.mobile?.length && !draft.mobile.includes('มีเน็ตมือถือเพียงพอแล้ว')) answers.living.push('mobile');
  if (draft.content === 'ซีรีส์เอเชีย' || draft.content === 'หนังและซีรีส์หลากหลาย') {
    answers.entertainment = [...(answers.entertainment || []), 'movies'];
  }
  if (draft.activities?.includes('ดูกีฬา')) answers.entertainment = [...(answers.entertainment || []), 'sports'];
  if (draft.content === 'รายการทีวี') answers.entertainment = [...(answers.entertainment || []), 'tv'];
  answers.entertainmentEdited = (answers.entertainment || []).some(id => id !== 'game');
  answers.budget = ({ 'ไม่เกิน 500 บาท': 'under500', '501–700 บาท': '500to699', '701–1,000 บาท': '700to999', 'มากกว่า 1,000 บาท': '1000plus', 'ยังไม่แน่ใจ': 'flex' })[draft.budget];
  return answers;
}
