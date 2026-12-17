const storageKey = 'trueonline-motion-v1';
const played = new Set();
const tracking = new Map();
const seenShowcase = new Set();
let showcaseObserver;

function firstTime(key) {
  if (played.has(key)) return false;
  played.add(key);
  try {
    const keyWithPrefix = storageKey + ':' + key;
    if (sessionStorage.getItem(keyWithPrefix)) return false;
    sessionStorage.setItem(keyWithPrefix, '1');
  } catch { /* Keep the in-memory guard when storage is unavailable. */ }
  return true;
}

export function connectedHome() {
  return `<div class="motion-home-art">
    <img src="./home/connected-home.webp" alt="" width="160" height="110">
    <svg class="motion-home-symbol" aria-hidden="true" viewBox="0 0 168 112" fill="none" focusable="false">
      <defs><linearGradient id="motion-home-gradient" x1="0" x2="1" y1=".2" y2=".8">
        <stop stop-color="#0085c9"/><stop offset=".36" stop-color="#6353ba"/><stop offset=".7" stop-color="#cb198a"/><stop offset="1" stop-color="#f01449"/>
      </linearGradient></defs>
      <path class="motion-halo" d="M34 56a50 44 0 1 0 100 0 50 44 0 1 0-100 0Z" fill="#efe9fa"/>
      <g class="motion-waves" stroke="url(#motion-home-gradient)" stroke-width="3" stroke-linecap="round">
        <path class="motion-trace" pathLength="1" d="M56 31a43 43 0 0 1 56 0"/>
        <path class="motion-trace" pathLength="1" d="M64 39a31 31 0 0 1 40 0"/>
        <path class="motion-trace" pathLength="1" d="M73 46a17 17 0 0 1 22 0"/>
      </g>
      <g class="motion-network" stroke="url(#motion-home-gradient)" stroke-width="1.5" stroke-linecap="round">
        <path class="motion-trace" pathLength="1" d="M27 67 54 54 84 59 115 53 141 67 M43 84l16 8m50 0 16-8"/>
        <circle class="motion-node node-left" cx="27" cy="67" r="4" fill="#0085c9"/>
        <circle class="motion-node node-right" cx="141" cy="67" r="4" fill="#ed1760"/>
        <circle class="motion-node" cx="84" cy="59" r="3" fill="#8252bb"/>
      </g>
      <g class="motion-house" stroke="url(#motion-home-gradient)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M54 74 84 54l30 20" fill="#f8f1fc"/>
        <path d="M61 70v28h46V70L84 55Z" fill="#fff" stroke="none"/>
        <path class="motion-trace" pathLength="1" d="M60 74v24h48V74 M77 97V81h14v16"/>
      </g>
      <g class="motion-sparks" fill="url(#motion-home-gradient)">
        <path d="M123 37q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6ZM43 41q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z"/>
        <circle cx="132" cy="85" r="2"/><circle cx="36" cy="85" r="2"/>
      </g>
    </svg>
    <button type="button" class="motion-skip link" aria-label="ข้ามแอนิเมชัน" hidden>ข้าม</button>
  </div>`;
}

function snapshotChoices(root) {
  return new Map([...root.querySelectorAll('.discovery-option,.discovery .chip')].map(choice => [choice.textContent.trim(),choice.getAttribute('aria-pressed')]));
}

export function readMotion(root) {
  showcaseObserver?.disconnect();
  const read = selector => root.querySelector(selector)?.textContent.trim() || '';
  return {
    page: root.dataset.motionPage,
    heading: root.querySelector('.discovery .intro h2'),

    progress: Number.parseFloat(root.querySelector('.progress span')?.style.width),
    choices: snapshotChoices(root),
    price: read('.rec-continue strong'),
    speed: read('.rec-speed'),
    rewards: read('.reward-summary dl div:last-child dd'),
    services: new Map([...root.querySelectorAll('.rec-need')].map(card => [card.dataset.need, [...card.querySelectorAll('.rec-picked,.rec-inline-option.is-picked,.rec-camera-option.is-picked')].map(item=>item.textContent.trim()).join('|')])),

    columns: [...root.querySelectorAll('.comparison-speed')].map(cell => cell.textContent),
    dialog: root.querySelector('dialog[open]')?.id,
    ready: !!root.querySelector('.loc-verdict .result-icon:not(.warning)'),
    covered: !!root.querySelector('.loc-verdict')
  };
}

function signalReveal(root) {
  const figure = root.querySelector('.motion-home-art');
  const button = figure?.querySelector('.motion-skip');
  const emblem = figure?.querySelector('.motion-home-symbol');
  if (!emblem || !button) return;
  const finish = () => {
    root.classList.remove('motion-signature');
    if (document.activeElement === button) root.focus({preventScroll:true});
    button.hidden = true;
  };
  button.hidden = false;
  button.addEventListener('click', finish, {once:true});
  emblem.addEventListener('animationend', event => {
    if (event.target === emblem && event.animationName === 'motion-symbol-clock') finish();
  });
  root.classList.add('motion-signature');
}

function observeShowcase(root) {
  if (typeof IntersectionObserver !== 'function') return;
  showcaseObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      seenShowcase.add(node.dataset.need);
      node.classList.add('motion-showcase-in');
      showcaseObserver?.unobserve(node);
    }
  }, {threshold: .20});
  for (const node of root.querySelectorAll('.rec-need')) {
    if (!seenShowcase.has(node.dataset.need)) showcaseObserver.observe(node);
  }
}

function trackingMotion(root) {
  const panel = root.querySelector('.tracking-progress[data-motion-order]');
  if (!panel) return;
  const steps = [...panel.querySelectorAll('[data-step-state]')];
  const current = steps.map(step => [step.dataset.stepState, !!step.querySelector('.tracking-step-check')]);
  const id = panel.dataset.motionOrder;
  const old = tracking.get(id);
  tracking.set(id, current);
  if (!old) return;
  steps.forEach((step,index) => {
    if (!old[index]?.[1] && current[index][1]) step.classList.add('motion-step-complete');
    if (old[index]?.[0] !== 'current' && current[index][0] === 'current') step.classList.add('motion-step-current');
  });
}

export function applyMotion(root, previous, page, backward) {
  const changedPage = previous.page !== String(page);
  root.dataset.motionPage = String(page);
  root.classList.remove('motion-signature','motion-arrival','motion-home','motion-success','motion-tab');
  const reveal = page === 10 && firstTime('recommendation');
  const enterHome = page === 1 && firstTime('home');
  const order = root.querySelector('.reward-order-number strong')?.textContent.trim();
  const celebrate = page === 22 && order && firstTime('order:' + order);
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  if (changedPage && root.querySelector('.discovery')) {
    root.dataset.motionDirection = backward ? 'back' : 'next';
    root.classList.add('motion-arrival');
    const heading = root.querySelector('.discovery .intro h2');
    if (heading && previous.heading && typeof heading.animate === 'function') {
      const old = previous.heading.cloneNode(true);
      old.removeAttribute('id');
      old.setAttribute('aria-hidden','true');
      old.className = 'motion-question-out';
      const intro = heading.parentElement;
      intro.style.position = 'relative';
      Object.assign(old.style, {position:'absolute',inset:'0 0 auto',margin:0});
      old.addEventListener('animationend', () => old.remove(), {once:true});
      intro.append(old);
    }
  }
  if (enterHome) root.classList.add('motion-home');
  if (celebrate) root.classList.add('motion-success');
  if (reveal) signalReveal(root);

  if ((page === 23 || page === 36) && [23,36].includes(Number(previous.page)) && changedPage) root.classList.add('motion-tab');
  if (page === 23) trackingMotion(root);
  const rewardTotal = root.querySelector('.reward-summary dl div:last-child dd');
  if (rewardTotal && previous.rewards && rewardTotal.textContent.trim() !== previous.rewards && root.querySelector('.reward-milestone.is-new')) {
    root.querySelector('.reward-summary').classList.add('motion-unlocked-summary');
  }

  if (!changedPage && root.querySelector('.discovery')) {
    for (const choice of root.querySelectorAll('.discovery-option,.discovery .chip')) {
      const state = previous.choices.get(choice.textContent.trim());
      if (state !== undefined && state !== choice.getAttribute('aria-pressed')) choice.classList.add('motion-choice-changed');
    }
  }
  const bar = root.querySelector('.progress span');
  const width = Number.parseFloat(bar?.style.width);
  if (changedPage && Number.isFinite(previous.progress) && width > 0 && width !== previous.progress) {
    bar.animate?.([{transform:`scaleX(${previous.progress / width})`},{transform:'scaleX(1)'}], {duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  if (root.querySelector('.loc-verdict .result-icon:not(.warning)') && previous.covered && !previous.ready) {
    root.querySelector('.loc-verdict').classList.add('motion-coverage-ready');
  }
  if (page !== 10) return;
  observeShowcase(root);
  for (const card of root.querySelectorAll('.rec-need')) {
    const previousService = previous.services.get(card.dataset.need);
    const newService = [...card.querySelectorAll('.rec-picked,.rec-inline-option.is-picked,.rec-camera-option.is-picked')].map(item=>item.textContent.trim()).join('|');
    if (previousService !== undefined && previousService !== newService) card.classList.add('motion-service-change');
  }

  const dialog = root.querySelector('dialog[open]');
  if (dialog) {
    if (previous.dialog !== dialog.id) dialog.classList.add('motion-sheet-open');
    if (previous.dialog === dialog.id && dialog.id === 'rec-compare') {
      if (previous.columns.join() !== [...dialog.querySelectorAll('.comparison-speed')].map(cell=>cell.textContent).join()) {
        dialog.classList.add('motion-bars-change');
      }
      for (const [index,cell] of [...dialog.querySelectorAll('.comparison-speed')].entries()) {
        if (previous.columns[index] !== cell.textContent) cell.closest('.comparison-card')?.classList.add('motion-column-change');
      }
    }
  }
  for (const [key, selector] of [['price','.rec-continue strong'],['speed','.rec-speed']]) {
    const node = root.querySelector(selector);
    if (previous[key] && node && node.textContent.trim() !== previous[key]) node.classList.add('motion-number-change');
  }
}
